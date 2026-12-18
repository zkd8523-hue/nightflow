import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { ClubPriceSummary } from "@/lib/clubs/tablePricing";
import { formatWon, clubFloor, CLUB_MIN_SPEND_OVERRIDE, representativeItems, itemsToReachFloor } from "@/lib/clubs/tablePricing";
import { clubTagline, clubAltHint } from "@/lib/clubs/clubTagline";
import { clubAbout } from "@/lib/clubs/clubAbout";
import type { SeoLang } from "@/lib/seo/clubBookingSeo";
import type { KrwRates } from "@/lib/utils/currency";
import { approxLocal, displayItem } from "@/lib/foreign/premiumMenu";
import { MIN_SHOWN_RATING } from "@/lib/clubs/ratingDisplay";
import { ClubChatButtons } from "@/components/foreign/ClubChatButtons";
import { GuestReviewsSection } from "@/components/foreign/GuestReviews";
import type { GuestReview } from "@/lib/foreign/guestReviewsShared";

// 외국어 클럽 상세의 "예약" 블록(서버 컴포넌트). 4개 언어 페이지가 공유한다.
//
// 왜 필요했나(2026-09-10 해외 SEO 감사): 해외 자연유입 79세션 중 클럽 상세 직접 진입이
// 압도적 1위인데, ① 예약 가능 클럽 페이지에 "얼마부터인지"가 없어 예약 의도 검색어에서
// 지고, ② 유입 상위(sinkhole·b1·aura·hive…)가 대부분 예약 불가 클럽이라 "Not bookable yet"
// 한 줄 + 이름 칩만 보고 나갔다. 여기서 두 경우를 각각 채운다.
//   - 예약 가능: 최저소비(큰 숫자) + 세트/단품 실명 3개 표 + 3단계 절차 + 보장 + CTA + 이웃 카드
//   - 예약 불가: 같은 지역에서 지금 잡을 수 있는 클럽을 "가격 포함 카드"로, 바로 예약 링크
//
// 가격 앵커(크리틱 1·2차 반영): 큰 숫자는 "1탁 최저소비", 그 아래 "메뉴는 ₩X부터"로 개념을
// 분리한다. "2~3개면 최저소비 도달" 문장은 itemsToReachFloor ≤ 3일 때만(₩40,000 세트가 있는
// 클럽에선 거짓이었다). 세트가 없는 클럽(강남 단품 위주)은 최저 단품 3개를 대신 보여준다.
// 숫자는 전부 tablePricing(폼 카드와 같은 규칙)에서 오므로 폼에 들어가 보면 같은 금액이다.

export type AltClub = {
  id: string;
  name: string;
  href: string;
  bookHref: string;
  rating: number | null;
  reviewCount: number | null;
  from: number | null;
  /** 작은 사진(clubs.thumbnail_url) — 다른 클럽 카드용(사용자 12-14) */
  thumb?: string | null;
};

type Props = {
  lang: SeoLang;
  clubId?: string;
  name: string;
  areaLabel: string;
  areaKo: string;
  /** /{lang}/clubs/{areaSlug}#table-prices 링크용 */
  areaSlug: string;
  bookable: boolean;
  pricing: ClubPriceSummary | null | undefined;
  tableChargeWeekday?: number | null;
  tableChargeWeekend?: number | null;
  bookHref: string;
  alternatives: AltClub[];
  rates?: KrwRates;
  /** 그 언어로 옮긴 영업시간 문구(translateClubMeta) — 요약 문장용 */
  hours?: string | null;
  /** 영업 요일(0=일). hours가 없을 때만 요약 문장에 쓴다 */
  openDows?: number[] | null;
  /** NightFlow 예약 손님 리뷰(전체) — 버튼 위 한 줄 인용용 */
  guestReviews?: GuestReview[];
};


const T = {
  en: {
    h2: (n: string) => `Book a table at ${n}`,
    minSpend: (a: string) => `Minimum spend per table (${a})`,
    define: "",
    tablesFrom: "Tables from",
    setsTitle: "Starting sets",
    itemsTitle: "Starting bottles",
    charge: "Table charge",
    chargeWd: "weekday",
    chargeWe: "weekend",
    steps: ["Pick your date, group size and bottles from the club's menu.", "We confirm everything with the club in Korean.", "You get the final price in writing. Pay the club on the night."],
    cta: () => `Request a table`,
    onMenu: (names: string) => `On the menu: ${names}`,
    bottles: (n: number) => `About ${n} bottle${n === 1 ? "" : "s"}`,
    trustLine: "Final price confirmed in writing before the night · Pay the club directly",
    howItWorks: "How booking works",
    allFrom: (p: string) => `All from ${p}`,
    moreH3: (a: string) => `Other ${a} clubs you can book`,
    notP: (n: string, _a: string) => `We don't handle tables at ${n} yet. See which Seoul clubs we can book for you right now.`,
    pickH2: (n: string) => `We don't book tables at ${n}`,
    pickP: (a: string) => `Want a table in ${a}? This is our pick.`,
    pickCta: (n: string) => `See tables at ${n}`,
    pickMore: (a: string) => `More clubs in ${a}`,
    altFrom: "from",
    altBook: "Request",
    altDetails: "Details",
    reviews: "reviews",
    seeAll: (a: string) => `Compare all ${a} table prices`,
    summary: (n: string, a: string, price: string, when: string | null) =>
      `${n} is a club in ${a}. Tables start at ${price} per table, filled from the club's printed menu.${when ? ` ${when}.` : ""} Foreign visitors can book it in English through NightFlow: send your date and group size, get the final price in writing before the night, and pay the club on the night.`,
    hoursLine: (h: string) => `Hours: ${h}`,
    daysLine: (d: string) => `Open ${d}`,
    dows: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    daily: "daily",
  },
  ja: {
    h2: (n: string) => `${n}のテーブル予約`,
    minSpend: (a: string) => `1卓あたり最低予約金額（${a}）`,
    define: "",
    tablesFrom: "テーブル料金",
    setsTitle: "メニューのセット",
    itemsTitle: "メニューのボトル",
    charge: "テーブルチャージ",
    chargeWd: "平日",
    chargeWe: "週末",
    steps: ["日程・人数を選び、クラブのメニューからボトルを選択。", "NightFlowがクラブに韓国語で確認。", "最終金額を文面でお知らせ。当日クラブでお支払い。"],
    cta: () => `テーブルをリクエスト`,
    onMenu: (names: string) => `メニュー：${names}`,
    bottles: (n: number) => `ボトル約${n}本分`,
    trustLine: "最終金額は当日前に書面で確定 · お支払いはクラブへ直接",
    howItWorks: "予約の流れ",
    allFrom: (p: string) => `すべて${p}〜`,
    moreH3: (a: string) => `${a}で予約できる他のクラブ`,
    notP: (n: string, _a: string) => `${n}のテーブルはまだお取り扱いしていません。今すぐ予約できるクラブをご覧ください。`,
    pickH2: (n: string) => `${n}のテーブルは予約を承っていません`,
    pickP: (a: string) => `${a}でテーブルをお探しなら、こちらがおすすめです。`,
    pickCta: (n: string) => `${n}のテーブルを見る`,
    pickMore: (a: string) => `${a}のほかのクラブ`,
    altFrom: "",
    altBook: "リクエスト",
    altDetails: "詳細",
    reviews: "件",
    seeAll: (a: string) => `${a}のテーブル料金をすべて比較`,
    summary: (n: string, a: string, price: string, when: string | null) =>
      `${n}は${a}のクラブです。テーブルは1卓${price}から、クラブの実際のメニューで組みます。${when ? `${when}。` : ""}NightFlowならオンラインで日本語で予約できます — 日程と人数を送ると、当日前に最終金額を文面でお知らせし、お支払いは当日クラブで。`,
    hoursLine: (h: string) => `営業時間：${h}`,
    daysLine: (d: string) => `営業日：${d}`,
    dows: ["日", "月", "火", "水", "木", "金", "土"],
    daily: "毎日",
  },
  zh: {
    h2: (n: string) => `预订${n}的卡座`,
    minSpend: (a: string) => `每桌最低消费（${a}）`,
    define: "",
    tablesFrom: "卡座价格",
    setsTitle: "入门套餐",
    itemsTitle: "入门酒水",
    charge: "台费",
    chargeWd: "平日",
    chargeWe: "周末",
    steps: ["选择日期、人数，从夜店酒单选酒。", "我们用韩语向夜店确认所有细节。", "书面告知最终价格。当晚在夜店付款。"],
    cta: () => `申请卡座`,
    onMenu: (names: string) => `酒单：${names}`,
    bottles: (n: number) => `约${n}瓶酒`,
    trustLine: "当晚前书面确认最终价格 · 直接向夜店付款",
    howItWorks: "预订流程",
    allFrom: (p: string) => `均 ${p} 起`,
    moreH3: (a: string) => `${a}其他可预订的夜店`,
    notP: (n: string, _a: string) => `我们目前还不能代订${n}的卡座。看看现在可以预订的夜店。`,
    pickH2: (n: string) => `${n}暂不支持代订卡座`,
    pickP: (a: string) => `想在${a}订卡座？推荐这家。`,
    pickCta: (n: string) => `查看${n}的卡座`,
    pickMore: (a: string) => `${a}其他夜店`,
    altFrom: "",
    altBook: "申请",
    altDetails: "详情",
    reviews: "条评价",
    seeAll: (a: string) => `比较${a}全部卡座价格`,
    summary: (n: string, a: string, price: string, when: string | null) =>
      `${n}是${a}的夜店。卡座每桌${price}起，按夜店实际酒单组合。${when ? `${when}。` : ""}通过NightFlow可以在线上用中文预订：发来日期和人数，到店前以书面确认最终价格，当晚在夜店付款。`,
    hoursLine: (h: string) => `营业时间：${h}`,
    daysLine: (d: string) => `营业日：${d}`,
    dows: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    daily: "每天",
  },
  "zh-tw": {
    h2: (n: string) => `在${n}訂包廂`,
    minSpend: (a: string) => `每桌低消(${a})`,
    // 包廂=오픈 부스임을 첫 등장에서 한 번 정의(룸으로 오해 방지). 대만 어휘 근거는 clubBookingSeo.ts 상단.
    define: "包廂是舞池旁的開放式桌位(有沙發和自己的桌子),不是密閉房間。",
    tablesFrom: "包廂價格",
    setsTitle: "入門套餐",
    itemsTitle: "入門酒水",
    charge: "包廂費",
    chargeWd: "平日",
    chargeWe: "週末",
    steps: ["選擇日期、人數,從夜店酒單選酒。", "我們用韓語向夜店確認所有細節。", "書面告知最終價格。當晚在夜店付款。"],
    cta: () => `申請包廂`,
    onMenu: (names: string) => `酒單：${names}`,
    bottles: (n: number) => `約${n}瓶酒`,
    trustLine: "當晚前書面確認最終價格 · 直接向夜店付款",
    howItWorks: "訂位流程",
    allFrom: (p: string) => `皆 ${p} 起`,
    moreH3: (a: string) => `${a}其他可訂包廂的夜店`,
    notP: (n: string, _a: string) => `我們目前還不能代訂${n}的包廂。看看現在可以訂包廂的夜店。`,
    pickH2: (n: string) => `${n}目前無法代訂包廂`,
    pickP: (a: string) => `想在${a}訂包廂？推薦這家。`,
    pickCta: (n: string) => `查看${n}的包廂`,
    pickMore: (a: string) => `${a}其他夜店`,
    altFrom: "",
    altBook: "申請",
    altDetails: "詳情",
    reviews: "則評論",
    seeAll: (a: string) => `比較${a}全部包廂價格`,
    summary: (n: string, a: string, price: string, when: string | null) =>
      `${n}是${a}的夜店。包廂每桌${price}起，依夜店實際酒單組合。${when ? `${when}。` : ""}透過NightFlow可以在線上用中文訂位：傳來日期和人數，到店前以書面確認最終價格，當晚在夜店付款。`,
    hoursLine: (h: string) => `營業時間：${h}`,
    daysLine: (d: string) => `營業日：${d}`,
    dows: ["週日", "週一", "週二", "週三", "週四", "週五", "週六"],
    daily: "每天",
  },
} as const;

// 손님 통화를 먼저(유효숫자 2자리 "≈ US$1,000"), 원화는 작게 — 외화 끝자리(US$1,049)는 계산기처럼 보인다(2026-10-24 하이엔드 점검).
function localFirst(n: number, lang: SeoLang, rates?: KrwRates): string | null {
  return rates ? approxLocal(n, lang, rates) : null;
}
/** 문장 안에 넣는 금액 — "₩1,400,000 (≈ US$1,000)" */
function wonInline(n: number, lang: SeoLang, rates?: KrwRates): string {
  const l = localFirst(n, lang, rates);
  return l ? `${formatWon(n)} (${l})` : formatWon(n);
}


// noBook: 예약 가능 클럽 페이지에서는 다른 클럽 Request 버튼을 뺀다 — 이 클럽 예약 버튼과 경쟁(90일 클릭 9회뿐, 2026-12-14).
function AltCards({ alts, lang, rates, hidePrice = false, noBook = false }: { alts: AltClub[]; lang: SeoLang; rates?: KrwRates; hidePrice?: boolean; noBook?: boolean }) {
  const t = T[lang];
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {alts.map((a) => (
        <li key={a.id} className="rounded-xl bg-muted/40 border border-border p-3 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link href={a.href} data-nf-track="alt_club_details" className="flex items-center gap-2.5 min-w-0 text-[14px] font-black text-foreground hover:text-brand-amber leading-tight">
              {a.thumb ? (
                <span className="relative shrink-0 w-10 h-10 rounded-lg overflow-hidden bg-muted">
                  <Image src={a.thumb} alt="" fill sizes="40px" className="object-cover" />
                </span>
              ) : null}
              <span className="truncate">{a.name}</span>
            </Link>
            {a.rating != null && a.rating >= MIN_SHOWN_RATING && (
              <span className="shrink-0 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <Star className="w-3 h-3 fill-current text-brand-amber" />{a.rating.toFixed(1)}
                {a.reviewCount ? <span>· {a.reviewCount.toLocaleString()} {t.reviews}</span> : null}
              </span>
            )}
          </div>
          {!hidePrice && (
          <p className="text-[13px] font-bold text-brand-amber tabular-nums">
            {t.altFrom ? `${t.altFrom} ` : ""}{localFirst(a.from!, lang, rates) ?? formatWon(a.from!)}{t.altFrom ? "" : "~"}
            {localFirst(a.from!, lang, rates) && <span className="ml-1 text-[11px] font-normal text-muted-foreground">{formatWon(a.from!)}</span>}
          </p>
          )}
          <div className="flex gap-2 mt-auto">
            {!noBook && <Link rel="nofollow" href={a.bookHref} data-nf-track="alt_club_book"
              className="flex-1 text-center py-2 rounded-lg border border-amber-500/70 text-brand-amber text-[12px] font-black hover:bg-amber-500/10">
              {t.altBook}
            </Link>}
            <Link href={a.href} data-nf-track="alt_club_details"
              className={`${noBook ? "flex-1 text-center " : ""}px-3 py-2 rounded-lg bg-muted border border-border text-[12px] font-bold text-foreground hover:text-brand-amber`}>
              {t.altDetails}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

// 예약 안 되는 클럽 — 지역 추천(area_pick, 관리자 PICK) 1곳만 크게. 4곳을 나란히 두니 4%만 눌렀다(2026-12-18).
// alts[0]이 추천이다: 페이지가 area_pick → 구글 리뷰 많은 순으로 정렬해 넘긴다.
function AltPick({ name, areaLabel, alts, lang, rates }: { name: string; areaLabel: string; alts: AltClub[]; lang: SeoLang; rates?: KrwRates }) {
  const t = T[lang];
  const [pick, ...rest] = alts;
  const local = localFirst(pick.from!, lang, rates);
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-[18px] font-black break-keep">{t.pickH2(name)}</h2>
        <p className="text-[14px] text-muted-foreground mt-1 break-keep">{t.pickP(areaLabel)}</p>
      </div>
      {/* 사진은 왼쪽 정사각 — 가로 배너로 두면 버튼이 첫 화면(390×844) 밖으로 밀린다 */}
      <Link href={pick.href} data-nf-track="alt_pick_cta" className="block rounded-2xl bg-card border border-amber-500/40 p-4">
        <span className="flex items-center gap-3.5">
          {pick.thumb && (
            <span className="relative block shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-muted">
              <Image src={pick.thumb} alt="" fill sizes="80px" className="object-cover" />
            </span>
          )}
          <span className="block min-w-0">
            <span className="block text-[19px] font-black text-foreground leading-tight">{pick.name}</span>
            {pick.rating != null && pick.rating >= MIN_SHOWN_RATING && (
              <span className="mt-1 flex items-center gap-1 text-[13px] text-muted-foreground">
                <Star className="w-3.5 h-3.5 fill-current text-brand-amber" />{pick.rating.toFixed(1)}
                {pick.reviewCount ? <span>· {pick.reviewCount.toLocaleString()} {t.reviews}</span> : null}
              </span>
            )}
            <span className="block mt-1 text-[15px] font-bold text-brand-amber tabular-nums">
              {t.altFrom ? `${t.altFrom} ` : ""}{local ?? formatWon(pick.from!)}{t.altFrom ? "" : "~"}
              {local && <span className="ml-1.5 text-[13px] font-normal text-muted-foreground">{formatWon(pick.from!)}</span>}
            </span>
          </span>
        </span>
        <span className="mt-3 block rounded-xl bg-amber-500 py-3.5 text-center text-[15px] font-black text-black">{t.pickCta(pick.name)} →</span>
      </Link>
      {rest.length > 0 && (
        <details className="rounded-2xl bg-card border border-border px-4 py-3">
          <summary className="cursor-pointer text-[14px] font-bold text-foreground">{t.pickMore(areaLabel)}</summary>
          <div className="mt-3"><AltCards alts={rest} lang={lang} rates={rates} /></div>
        </details>
      )}
    </section>
  );
}

export function ClubBookingSection({
  lang, clubId, name, areaLabel, areaKo, areaSlug, bookable, pricing, tableChargeWeekday, tableChargeWeekend,
  bookHref, alternatives, rates, hours, openDows, guestReviews,
}: Props) {
  const t = T[lang];
  const floorOverride = clubId ? CLUB_MIN_SPEND_OVERRIDE[clubId] : undefined;
  const floor = clubFloor(clubId, areaKo);
  const lowestBaseForFrom = pricing?.lowestSet ?? pricing?.lowestItem ?? null;
  const from = bookable ? (lowestBaseForFrom != null ? Math.max(floor, lowestBaseForFrom) : null) : null;
  const alts = alternatives.filter((a) => a.from != null).slice(0, 4);
  // 「Compare all … table prices」 링크는 뺐다(2026-12-14 사용자) — 90일 30명 눌러 예약 요청 0건.
  const sameAltFrom = alts.length > 1 && alts.every((a) => a.from === alts[0].from);

  if (bookable && from != null) {
    const lowestBase = pricing?.lowestSet ?? pricing?.lowestItem ?? null;
    // 최저 항목이 하한보다 싸면 "최저소비"로, 아니면 그냥 "테이블 가격"으로 부른다.
    const anchoredByFloor = lowestBase != null && lowestBase < floor;
    // 하한의 20% 미만 저가 항목은 테이블 예약 대표가가 아니라 제외(2026-09-10).
    // 3개까지만 — 이건 요약이고 전체 메뉴는 폼에서 본다.
    const repMin = floor * 0.2;
    const repSets = (floorOverride != null
      ? (pricing?.topSets ?? []).filter((i) => i.price >= repMin)
      : representativeItems(areaKo, pricing?.topSets)
    ).slice(0, 3);
    const repItems = (floorOverride != null
      ? (pricing?.topItems ?? []).filter((i) => i.price >= repMin)
      : representativeItems(areaKo, pricing?.topItems)
    ).slice(0, 3);
    const rows = repSets.length ? repSets : repItems;
    const bottleCount = itemsToReachFloor(areaKo, pricing, clubId);
    const rowsTitle = repSets.length ? t.setsTitle : t.itemsTitle;
    const dowsText = openDows && openDows.length
      ? openDows.length === 7 ? t.daily : [...openDows].sort((a, b) => a - b).map((d) => t.dows[d]).join("·")
      : null;
    const tagline = clubTagline(clubId, lang);
    const altHint = clubAltHint(clubId, lang);
    const whenLine = hours ? t.hoursLine(hours) : dowsText ? t.daysLine(dowsText) : null;
    const chargeText = [
      tableChargeWeekday ? `${t.chargeWd} ${formatWon(tableChargeWeekday)}` : null,
      tableChargeWeekend ? `${t.chargeWe} ${formatWon(tableChargeWeekend)}` : null,
    ].filter(Boolean).join(" · ");

    return (
      <section className="rounded-2xl bg-card border border-border p-5 space-y-4">
        {/* 2026-10-24 간소화(운영자: "텍스트가 너무 많다, 아무도 다 읽고 예약하지 않는다").
            같은 말이 반복됐다 — 가격 8번, "서면 확정" 3번, "보증금 없음·현장 결제" 2번, "메뉴로 채움" 4번.
            보이는 건 가격·병 시작가·안심 한 줄·버튼만. 요약 문장(AI 인용용, 2026-10-20)·3단계·병 표는
            "예약 방법" 접힘 안으로 — 접혀 있어도 HTML에 그대로 있어 검색엔진·AI는 계속 읽는다. */}
        <div>
          <h2 className="text-[18px] font-black">{t.h2(name)}</h2>
          {/* 바로 위 "About" 문단이 있는 클럽은 한 줄 소개가 같은 말 반복이라 숨긴다(2026-12-15 운영자: 노이즈).
              접힘 안 요약 문장에는 그대로 둔다(검색·AI용). */}
          {tagline && !(clubId && clubAbout(clubId, lang)) && <p className="text-[13px] text-foreground/90 mt-1 break-keep">{tagline}</p>}
          <p className="text-[12px] font-bold text-muted-foreground mt-2">
            {anchoredByFloor ? t.minSpend(areaLabel) : t.tablesFrom}
          </p>
          <p className="text-[24px] font-black text-brand-amber tabular-nums leading-tight">
            {localFirst(from, lang, rates) ?? formatWon(from)}
            {localFirst(from, lang, rates) && <span className="ml-2 text-[13px] font-bold text-muted-foreground">{formatWon(from)}</span>}
          </p>
          {/* 병 시작가(₩350,000)는 뺐다 — 140만원 테이블 바로 밑에서 기준가처럼 읽혔다. 금액은 접힘 안 표에. */}
          {/* 병 이름 나열(Deep Ice + Mixer…)은 외국인이 모른다(2026-12-15 운영자) → "약 N병"만.
              N = 최저소비 ÷ 가장 싼 세트/단품(itemsToReachFloor). 이름·가격은 접힘 안 표에 그대로. */}
          {bottleCount != null && (
            <p className="text-[13px] text-muted-foreground mt-1.5 break-keep">{t.bottles(bottleCount)}</p>
          )}
          {chargeText && (
            <p className="text-[12px] text-muted-foreground mt-1 break-keep">{t.charge}: {chargeText}</p>
          )}
        </div>

        <Link id="book-cta" rel="nofollow" href={bookHref} data-nf-track="book_cta_inline"
          className="block w-full text-center py-3 rounded-xl bg-amber-500 text-black font-black text-[14px] hover:bg-amber-400 transition-colors">
          {t.cta()}
        </Link>
        <p className="text-[12px] text-muted-foreground text-center -mt-2 break-keep">{t.trustLine}</p>
        {/* 폼 대신 사람에게 바로 묻기 — WhatsApp·이메일(2026-12-14) */}
        <ClubChatButtons lang={lang} clubName={name} />
        {/* 예약 손님 후기 — 문의 버튼 바로 아래(2026-12-15 운영자). 버튼 위 한 줄 인용은 같은 문장이
            두 번 나와서 뺐다(홈 패널은 한 줄 인용 유지). */}
        {guestReviews && guestReviews.length > 0 && <GuestReviewsSection lang={lang} reviews={guestReviews} inCard />}
        {altHint && (
          <Link href={`/${lang}/clubs/${areaSlug}/${altHint.slug}`} className="block text-center text-[13px] font-bold text-brand-amber hover:underline break-keep">
            {altHint.text}
          </Link>
        )}

        <details className="group rounded-xl border border-border">
          <summary className="cursor-pointer list-none px-3.5 py-2.5 text-[13px] font-bold text-foreground flex items-center justify-between">
            {t.howItWorks}
            <span className="text-muted-foreground transition-transform group-open:rotate-180">▾</span>
          </summary>
          <div className="px-3.5 pb-3.5 space-y-3">
            <p className="text-[13px] text-muted-foreground leading-relaxed break-keep">
              {tagline ? `${tagline} ` : ""}{t.summary(name, areaLabel, wonInline(from, lang, rates), whenLine)}
            </p>
            <ol className="space-y-1.5">
              {t.steps.map((st, i) => (
                <li key={i} className="flex gap-2.5 text-[13px] text-foreground leading-relaxed break-keep">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-brand-amber text-black text-[11px] font-black flex items-center justify-center mt-0.5">{i + 1}</span>
                  <span>{st}</span>
                </li>
              ))}
            </ol>
            {rows.length > 0 && (
              <div>
                <h3 className="text-[12px] font-bold text-muted-foreground mb-1.5">{rowsTitle}</h3>
                <table className="w-full text-[13px]">
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i} className="border-b border-border last:border-0">
                        <td className="py-1.5 pr-2 text-foreground">
                          {displayItem(r.name)}{r.label ? <span className="text-muted-foreground"> · {r.label}</span> : null}
                        </td>
                        <td className="py-1.5 text-right font-black tabular-nums whitespace-nowrap">{formatWon(r.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </details>

        {alts.length > 0 && (
          <div className="pt-3 border-t border-border">
            {/* 대안 카드 가격이 전부 같으면(강남은 모두 지역 하한) 카드마다 반복하지 않고 제목 옆에 한 번만. */}
            <h3 className="text-[13px] font-black text-foreground mb-2">
              {t.moreH3(areaLabel)}
              {sameAltFrom && <span className="ml-1.5 text-[12px] font-bold text-brand-amber">· {t.allFrom(localFirst(alts[0].from!, lang, rates) ?? formatWon(alts[0].from!))}</span>}
            </h3>
            <AltCards alts={alts} lang={lang} rates={rates} hidePrice={sameAltFrom} noBook />
          </div>
        )}
      </section>
    );
  }

  // 예약 불가 — 이 지역 추천 1곳을 크게. 추천할 곳이 없으면 안내 문장만.
  if (alts.length > 0) return <AltPick name={name} areaLabel={areaLabel} alts={alts} lang={lang} rates={rates} />;
  return (
    <section className="rounded-2xl bg-card border border-border p-5">
      <p className="text-[13px] text-muted-foreground leading-relaxed break-keep">{t.notP(name, areaLabel)}</p>
    </section>
  );
}
