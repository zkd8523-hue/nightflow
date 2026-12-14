'use client';

import { trackEvent as trackMixpanel, identifyUser as identifyMixpanel, resetAnalytics } from "@/lib/analytics";
import { trackUserEvent } from "@/lib/analytics/userEvents";

/**
 * GA4 및 Mixpanel 통합 이벤트 추적을 위한 유틸리티 함수
 */
/**
 * 현재 유저의 언어 트랙(ko/en/ja/zh) 감지.
 * 우선순위: URL 경로 세그먼트(/en, /ja, /zh) > ?lang= 쿼리 > "ko"
 * 외국인 이탈퍼널 분석 시 이 lang 속성 하나로 트랙 전체 필터 가능.
 */
const detectLang = (): 'ko' | 'en' | 'ja' | 'zh' | 'zh-tw' => {
  if (typeof window === 'undefined') return 'ko';
  const path = window.location.pathname;
  if (path.startsWith('/en/') || path === '/en') return 'en';
  if (path.startsWith('/ja/') || path === '/ja') return 'ja';
  // zh-tw를 zh보다 먼저 판정 (/zh-tw는 /zh startsWith에도 매칭됨)
  if (path.startsWith('/zh-tw/') || path === '/zh-tw') return 'zh-tw';
  if (path.startsWith('/zh/') || path === '/zh') return 'zh';
  const q = new URLSearchParams(window.location.search).get('lang');
  if (q === 'en' || q === 'ja' || q === 'zh' || q === 'zh-tw') return q;
  return 'ko';
};

/**
 * Google Ads 전환으로 보낼 이벤트 목록.
 *
 * 모든 이벤트를 전환으로 쏘면 전환 개념이 오염되고 입찰 최적화가 망가지므로,
 * 실제 비즈니스 목표에 해당하는 이벤트만 여기 등록한다.
 * 현재는 외국인 컨시어지 요청 제출(= 리드) 하나뿐.
 */
const ADS_CONVERSION_LABELS: Record<string, string | undefined> = {
  foreign_request_submitted: process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL,
};

export const trackEvent = (eventName: string, params: Record<string, unknown> = {}) => {
  try {
    // 모든 이벤트에 lang 자동 부착 (외국인 이탈퍼널 필터용).
    // 호출부에서 명시적으로 lang을 넘겼으면 그걸 우선.
    const enriched = { lang: detectLang(), ...params };

    // 1. GA4 추적
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', eventName, {
        ...enriched,
        timestamp: new Date().toISOString(),
      });

      // 1-1. Google Ads 전환 (전환 목록에 등록된 이벤트만)
      //      GA4와 같은 gtag를 쓰지만 send_to로 Ads 계정에 별도 전송된다.
      const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
      const conversionLabel = ADS_CONVERSION_LABELS[eventName];
      if (adsId && conversionLabel) {
        window.gtag('event', 'conversion', {
          send_to: `${adsId}/${conversionLabel}`,
        });
      }
    }

    // 2. Mixpanel 추적
    trackMixpanel(eventName, enriched);

    // 3. user_events 테이블 raw 저장 (Claude가 SQL로 유저 여정 조회하는 용도)
    //    fire-and-forget. Supabase 통신 실패해도 GA4·Mixpanel엔 이미 감.
    void trackUserEvent(eventName, enriched);

    // 개발 모드 로그 확인
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Analytics Event] ${eventName}:`, enriched);
    }
  } catch (e) {
    // 분석 툴 에러가 메인 로직을 중단시키지 않도록 방어
    console.warn(`[Analytics Error] Failed to track ${eventName}`, e);
  }
};

/**
 * 특정 경매 상세 조회를 추적하는 도우미 함수
 */
export const trackViewAuction = (params: {
  id: string;
  clubName: string;
  area: string;
  listingType: string;
  price: number;
}) => {
  trackEvent('view_auction', {
    auction_id: params.id,
    club_name: params.clubName,
    area: params.area,
    listing_type: params.listingType,
    value: params.price,
    currency: 'KRW',
  });
};

/**
 * 카카오톡 공유를 추적하는 도우미 함수
 */
export const trackShareKakao = (params: {
  id: string;
  clubName: string;
  listingType: string;
}) => {
  trackEvent('share_kakao', {
    auction_id: params.id,
    club_name: params.clubName,
    listing_type: params.listingType,
    method: 'kakao_share',
  });
};

/**
 * 입찰 행동을 추적하는 도우미 함수
 */
export const trackBid = (action: 'start' | 'complete', params: {
  id: string;
  clubName: string;
  amount?: number;
  [key: string]: unknown;
}) => {
  const { id, clubName, amount, ...rest } = params;
  const eventName = action === 'start' ? 'begin_bid' : 'complete_bid';
  trackEvent(eventName, {
    auction_id: id,
    club_name: clubName,
    value: amount,
    currency: 'KRW',
    ...rest,
  });
};

/**
 * 조각(share) 매물 관련 이벤트 추적 도우미
 *
 * 이벤트 명세:
 * - share_tab_view: 홈 "파티" 탭 진입
 * - clubdirect_tab_view: 홈/더보기 "클럽 다이렉트" 탭 진입
 * - share_listing_created: MD가 조각 매물 등록 완료
 * - share_card_click: 홈/리스트에서 조각 카드 클릭
 * - share_view: 조각 상세 진입
 * - share_join_attempt: 참여하기 버튼 클릭 (RPC 호출 직전)
 * - share_join_success: 좌석 점유 성공
 * - share_join_fail: 좌석 점유 실패 (error 코드 포함)
 * - share_cancel: 참여 취소 (성공)
 * - share_gender_gate_open: 성별 게이트 시트 노출
 * - share_gender_set: 성별 저장 완료
 * - share_kakao_open: 카카오 오픈채팅 입장 클릭
 * - share_full_reached: 모집 마감(만석) 도달 (옵션)
 */
export const trackShareEvent = (
  eventName:
    | 'share_tab_view'
    | 'clubdirect_tab_view'
    | 'share_listing_created'
    | 'share_card_click'
    | 'share_view'
    | 'share_join_attempt'
    | 'share_join_success'
    | 'share_join_fail'
    | 'share_cancel'
    | 'share_gender_gate_open'
    | 'share_gender_set'
    | 'share_kakao_open'
    | 'share_full_reached'
    | 'share_card_share_click',
  params: {
    auction_id?: string;
    club_id?: string | null;
    club_name?: string;
    area?: string | null;
    price_per_seat?: number;
    total_seats?: number;
    seats_filled?: number;
    seats_left?: number;
    [key: string]: unknown;
  } = {},
) => {
  trackEvent(eventName, {
    listing_type: 'share',
    ...params,
  });
};

/**
 * 외국인 트랙(/en, /ja, /zh) 이탈퍼널 이벤트.
 *
 * 퍼널 단계 (SEO 랜딩 → 깃발 제출):
 *   1. foreign_clubs_view          — /{lang}/clubs 또는 /{lang}/clubs/{area} 랜딩
 *   2. foreign_club_card_click     — 지역 카드(썸네일) 탭 → 시트 오픈
 *   3. foreign_book_at_club_click  — 시트 안 "🚩 예약하기" CTA 탭 → /flags/new 이동
 *   3'. foreign_plant_flag_click   — 하단 CTA "🚩 Plant your flag" 탭 → /flags/new 이동
 *   4. foreign_login_view          — 로그인 페이지 노출 (redirect=/flags/new 로 왔을 때)
 *   5. foreign_login_success       — 로그인 성공 (auth/callback 이후)
 *   6. puzzle_form_view (기존)     — /flags/new 폼 노출 (lang 자동 첨부)
 *   7. puzzle_created (기존)       — 깃발 등록 완료 (lang 자동 첨부)
 *
 * 이탈률 = 1 - (다음 단계 이벤트 수 / 현재 단계 이벤트 수), lang별 group by.
 * 상세 분석 SOP: .claude/plans/foreign-funnel-analysis-sop.md
 */
export const trackForeignEvent = (
  eventName:
    | 'foreign_clubs_view'
    | 'foreign_club_card_click'
    | 'foreign_book_at_club_click'
    | 'foreign_plant_flag_click'
    | 'foreign_login_view'
    | 'foreign_login_success'
    | 'foreign_request_form_view'
    | 'foreign_request_submitted'
    // 메뉴 담기 대신 'MD 추천 받기' 우회를 고름(2026-09-15). params: budget, min_budget
    | 'foreign_form_md_recommend'
    // 외국인 폼 클럽·예산 단계 계측(2026-10-02) — 모바일 65명 중 19명만 클럽을 골랐는데
    // 추천 목록에서 뭘 보다 나갔는지 기록이 없었다.
    // shortlist_view: Step 2 노출. params: count, area, top_club_id
    | 'foreign_shortlist_view'
    // shortlist_select: 카드 탭으로 선택 이동. params: club_id, rank
    | 'foreign_shortlist_select'
    // club_detail_open/close: 상세 시트. params: club_id, source(shortlist·browse·saved·step6), close에는 ms·chose
    | 'foreign_club_detail_open'
    | 'foreign_club_detail_close'
    // club_pick_for_me: "클럽이 알아서 골라주세요". params: area
    | 'foreign_club_pick_for_me'
    // budget_sheet_open / pick_drinks_myself: 예산 시트(기본) → 메뉴판(보조). params: club_id, club_pick
    | 'foreign_budget_sheet_open'
    | 'foreign_pick_drinks_myself'
    // chat_click: WhatsApp·인스타·이메일 바로 문의. params: channel(whatsapp·instagram·email), source(form·home), step
    | 'foreign_chat_click'
    // contact_open: 헤더·모서리 "contact us" 눌러 문의 창 열림(2026-12-11). params: source(header·floating), path
    //   창 안 선택은 foreign_chat_click(source=contact_panel, channel=whatsapp·instagram·email·request_form)
    | 'foreign_contact_open'
    // contact_faq_open: 문의 창에서 FAQ 질문 펼침. params: faq_id, category, path
    //   답 아래 "테이블 요청" 클릭은 foreign_chat_click(source=contact_faq, channel=request_form, faq_id)
    | 'foreign_contact_faq_open'
    | 'foreign_contact_faq_cat'   // 문의 창 큰 분류 선택 {category}
    | 'foreign_contact_hide'      // 떠 있는 문의 버튼 × 눌러 숨김(세션 동안) — 거슬림 신호
    | 'foreign_contact_move'      // 떠 있는 문의 버튼 드래그로 이동 {side}
    // group_share: 신청 완료 화면 '일행에게 보내기'(2026-12-14). params: channel(native·whatsapp·copy), club_id, group_size
    | 'foreign_group_share'
    | 'foreign_menu_closed'
    | 'foreign_menu_done'
    // next_open_night_click: 그날 여는 곳이 없을 때 '가까운 여는 날' 버튼. params: from, to, count, area
    | 'foreign_next_open_night_click'
    // 한국인 예약 폼 제출(KoreanBookingForm). ai_referral_sources.booking_count가 이걸 센다.
    | 'booking_request_submitted'
    // 한국인 폼에서 술 담기 대신 '클럽 추천 세트'(예산만)를 고름(2026-09-26). params: club_id, budget
    | 'booking_md_recommend'
    // 한국인 예약 폼 단계 계측(2026-10-22). params: club_id, logged_in (+ date / reason / md_recommend)
    | 'booking_form_open'
    | 'booking_date_selected'
    | 'booking_menu_open'
    | 'booking_step2_view'
    | 'booking_submit_blocked'
    // 한국 클럽 상세 예약 불가 → "예약 가능한 클럽 보기" 클릭(2026-09-26). params: club_id, club_name, area
    | 'club_detail_see_bookable_click'
    // 라인업·공연 계측(2026-09-27) — 인스타 라인업 자동 수집(Apify)을 계속 돌릴지 판단 근거.
    // 그 전까지 이 화면들엔 이벤트가 0개라 라인업만 보고 나간 방문은 user_events에 안 남았다.
    // lineup_page_view: LineupPageTracker. params: page_kind(lineups_home·event_detail·dj_profile 등), area·club_id·slug, upcoming
    | 'lineup_page_view'
    // 라인업·공연 진입 클릭. params: source(bottom_nav·header_menu·guest_menu·home_ticker·djcup_result), target(lineups|events)
    | 'lineup_nav_click'
    // 클럽 상세 DJ LINE UP 띠 → 예정 라인업 시트. params: club_id, lineups
    | 'club_lineup_sheet_open'
    // DJ 음악 미리듣기 열림(링크는 discover-dj-links가 채움). params: dj_name, provider, variant, auto(처음부터 펼쳐짐 — 프로필 시트·발견 카드·DJ컵)
    | 'dj_preview_open'
    | 'foreign_club_saved'
    | 'foreign_saved_club_added'
    // SEO 정적 페이지 (클럽 개별 328p / 실용정보 16p) — ForeignPageTracker가 발동
    | 'foreign_club_page_view'
    | 'foreign_club_page_scroll'
    | 'foreign_club_page_click'
    | 'foreign_guide_page_view'
    | 'foreign_guide_page_scroll'
    | 'foreign_guide_page_click'
    // 정보 페이지 (faq / vip-tables / kpop-clubs / hiphop-clubs / seoul-nightlife / guide)
    // — 기존 kind가 club·guide 둘뿐이라 이 6종이 계측에서 통째로 빠져 있었다(2026-09-06).
    | 'foreign_info_page_view'
    | 'foreign_info_page_scroll'
    | 'foreign_info_page_click'
    // 이탈 지점 — 페이지를 떠나는 순간의 스크롤 깊이·체류시간. 기존 이벤트는 전부
    // "진입·클릭·스크롤 도달" 같은 긍정 행동뿐이라 "어디서 나갔나"를 못 봤다.
    | 'foreign_page_exit'
    // 사이드바 CTA — 모든 외국어 페이지 공통 컴포넌트(ForeignShell)라 노출량이 가장
    // 큰데 클릭 추적이 아예 없었다.
    | 'foreign_sidebar_cta_click'
    | 'foreign_sidebar_saved_club_click'
    // 예약 불가 클럽 시트의 "예약 가능한 클럽 보기"(2026-09-26). source: home | list
    | 'foreign_see_bookable_click'
    // 시트의 "Open full page ↗"(2026-09-26). 카드→시트 퍼널(foreign_club_card_click)과 섞이지 않게 별도.
    | 'foreign_open_full_page_click'
    // 외국어 홈 진입 (Admin 인사이트가 이 이름들로 집계)
    | 'en_home_view'
    | 'ja_home_view'
    | 'zh_home_view'
    | 'zh_tw_home_view'
    // 게이트 통과 후 폼 필드 단위 진행 — 통과자의 73%(26명 중 19명, 2026-09
    // 실측)가 그 자리에서 이탈하는데 어느 입력에서 막혔는지 못 봤다. field는
    // 'date' | 'club' | 'club_preset' | 'menu' | 'name' | 'contact' 중 하나.
    // club_preset = 클럽 페이지 CTA(?club=)로 미리 담긴 클럽을 그대로 둔 경우 — 손님이 고른 'club'과 분리(2026-09-26).
    | 'foreign_form_field_completed'
    // 제출 시도했지만 검증 실패로 막힌 지점. reason은 handleSubmit의 각 분기명.
    | 'foreign_form_submit_blocked',
  params: {
    area?: string | null;
    club_id?: string;
    club_name?: string;
    source?: string;
    target?: string;
    scroll_depth?: number;
    path?: string;
    [key: string]: unknown;
  } = {},
) => {
  trackEvent(eventName, {
    funnel: 'foreign',
    ...params,
  });
};

/**
 * 안드로이드 앱 다운로드(Play Store) CTA 클릭을 추적하는 도우미 함수.
 * GA4에서 event_name = 'app_download_click', location으로 노출 위치 구분.
 *
 * location:
 * - 'banner': 하단 플로팅 배너
 * - 'footer': 푸터 상시 버튼
 * - 'flag_created_sheet': 깃발 꽂은 직후 1회성 팝업
 * - 'login_sheet': 로그인 직후 1회성 팝업 (Migration 551)
 */
export const trackAppDownloadClick = (
  location: 'banner' | 'footer' | 'flag_created_sheet' | 'party_created_sheet' | 'party_joined_sheet' | 'login_sheet' | 'booking_submitted' | 'app_page',
  params: Record<string, unknown> = {},
) => {
  trackEvent('app_download_click', {
    platform: 'android',
    store: 'play_store',
    location,
    ...params,
  });
};

/**
 * 유저를 식별하기 위한 함수 (ID와 프로퍼티 설정)
 */
export const identifyUser = (userId: string, params: Record<string, unknown> = {}) => {
  // 1. GA4 User ID 설정
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID!, {
      'user_id': userId,
    });
  }

  // 2. Mixpanel 유저 식별 및 프로퍼티 설정
  identifyMixpanel(userId, params);

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Analytics Identify] ${userId}:`, params);
  }
};

/**
 * 로그아웃 시 유저 식별 정보를 초기화하는 함수
 */
export const resetUser = () => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('set', 'user_id', null);
  }

  resetAnalytics();

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Analytics Reset] User identity cleared`);
  }
};
