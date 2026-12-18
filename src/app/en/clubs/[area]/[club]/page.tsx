import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { MapPin, Clock, Ticket, Shirt, Star, ExternalLink, ChevronLeft, Instagram } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { clubSlug, canonicalAreaSlug } from "@/lib/clubs/slug";
import { translateClubMeta } from "@/lib/utils/clubMetaI18n";
import { clubFeatureLabels } from "@/lib/clubs/tagLabelsI18n";
import { getGoogleReviewsUrl } from "@/lib/utils/clubReviews";
import { SaveClubButton } from "@/components/clubs/SaveClubButton";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { ForeignShell, type ForeignSidebarCta } from "@/components/foreign/ForeignShell";
import { SeeBookableStickyButton, bookableListHref, seeBookableLabels } from "@/components/foreign/SeeBookableCta";
import { localizeReviews } from "@/lib/clubs/reviewI18n";
import { isBookable, fetchMenuClubIds } from "@/lib/clubs/bookable";
import { BookingComingSoon } from "@/components/foreign/BookingComingSoon";
import { fetchTablePricing, tableFrom, trimAtSentence } from "@/lib/clubs/tablePricing";
import { bookingSeoBits, bookingFaqs, bookingJsonLdFragment } from "@/lib/seo/clubBookingSeo";
import { ClubBookingSection } from "@/components/foreign/ClubBookingSection";
import { GuestReviewsSection } from "@/components/foreign/GuestReviews";
import { fetchGuestReviews } from "@/lib/foreign/guestReviews";
import { BookPopup } from "@/components/foreign/BookPopup";
import { CopyAddressButton } from "@/components/foreign/CopyAddressButton";
import { getKrwRates } from "@/lib/utils/currency";
import { isRatingShown } from "@/lib/clubs/ratingDisplay";
import { DmSpotlight } from "@/components/foreign/DmSpotlight";
import { DM_SEOUL_ID } from "@/lib/clubs/gangnamPicks";
import { ClubStickyBar } from "@/components/foreign/StickyReveal";
import { IgSlowNote, InstagramQuickAsk } from "@/components/foreign/ClubChatButtons";
import { clubAbout, CLUB_ABOUT_TITLE, CLUB_ABOUT_CHECKED } from "@/lib/clubs/clubAbout";

// 클럽 개별 페이지 — 외국인 롱테일 SEO의 핵심.
//
// 배경(2026-08-09 감사): /en 에는 지역 페이지까지만 있고 클럽 상세는 시트(모달)라
// "Hongdae B1 opening hours", "Waikiki entrance fee" 같은 클럽명+속성 검색에 걸릴 URL이
// 아예 없었다. 영업시간(99%)·입장료(63%)·구글평점(91%) 데이터를 다 갖고도 크롤러에겐
// 안 보이는 상태였음(시트는 클릭해야 마운트되므로 초기 HTML에 없음).
//
// 그래서 이 페이지는 모든 정보를 서버 렌더링하고, 같은 정보를 JSON-LD(NightClub/FAQPage)로
// 한 번 더 준다 — 구글이 "영업시간/위치/리뷰" 질의에 직접 답으로 쓸 수 있는 형태.

const AREA_EN: Record<string, string> = {
  gangnam: "Gangnam",
  hongdae: "Hongdae",
  itaewon: "Itaewon",
  busan: "Busan",
};

const SELECT =
  "id, name, name_en, area, address, thumbnail_url, operating_hours, entry_fee_detail, " +
  "google_rating, google_review_count, google_reviews, instagram, dresscode, tags, drink_menu_url, " +
  // 예약 SEO(2026-09-10): 좌표(geo)·테이블 차지·메뉴 갱신일 — ClubBookingSection/JSON-LD Offer용
  "latitude, longitude, table_charge_weekday, table_charge_weekend, drink_menu_updated_at, " +
  "foreign_booking_agreed, area_pick, open_dows, partners:club_partners(md_id)";

type ClubRow = {
  id: string;
  partners?: { md_id: string }[] | null;
  /** 콜드 DM 승인 플래그(Migration 666) — isBookable의 has_md 대체 축 */
  foreign_booking_agreed?: boolean | null;
  /** 지역별 추천 1곳(Mig 670) — 대안 카드에서 예약 가능한 이웃 중 맨 앞 */
  area_pick?: boolean | null;
  name: string;
  name_en: string | null;
  area: string;
  address: string | null;
  thumbnail_url: string | null;
  operating_hours: string | null;
  entry_fee_detail: string | null;
  /** 영업 요일(0=일) — 예약 블록 요약 문장용(2026-10-20) */
  open_dows?: number[] | null;
  google_rating: number | null;
  google_review_count: number | null;
  google_reviews: { author_name: string | null; rating: number | null; text: string | null; relative_time: string | null }[] | null;
  instagram: string | null;
  dresscode: string | null;
  tags: string[] | null;
  drink_menu_url: string | null;
  latitude: number | null;
  longitude: number | null;
  table_charge_weekday: number | null;
  table_charge_weekend: number | null;
  drink_menu_updated_at: string | null;
};

/** 슬러그로 클럽 찾기. 슬러그는 name_en 파생이라 DB에서 직접 못 걸러 지역 단위로 받아 매칭. */
// React cache — generateMetadata와 페이지 본문이 같은 요청 안에서 두 번 부르던 걸 한 번으로.
const findClub = cache(async (areaSlug: string, clubParam: string) => {
  const areaEn = AREA_EN[areaSlug];
  if (!areaEn) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("clubs")
    .select(SELECT)
    .is("deleted_at", null)
    .eq("status", "approved")
    .eq("is_test", false)
    .eq("hidden_from_guide", false);

  const rows = (data ?? []) as unknown as ClubRow[];
  const club = rows.find(
    (c) => c.name_en?.trim() && clubSlug(c.name_en) === clubParam.toLowerCase()
  );
  if (!club) return null;

  // 주대(club_menu_items)가 등록된 클럽 집합 — MD와 함께 "즉시 예약 가능" 판정에 쓴다.
  // 이웃 클럽 배지에도 필요하므로 한 번만 조회해 Set으로 돌린다.
  // ⚠️ club_menu_items 생 select는 PostgREST 1,000행 컷에 걸린다(현재 1,048행) — RPC로 club_id만.
  const menuIds = await fetchMenuClubIds(supabase);

  const bookableRaw = isBookable({
    name: club.name,
    has_md: (club.partners?.length ?? 0) > 0,
    agreed: !!club.foreign_booking_agreed,
    has_menu: menuIds.has(club.id),
  });

  // 같은 지역의 다른 클럽 — 내부 링크(거미줄)용. 크롤러가 한 페이지에서 이웃으로 퍼져나감.
  // 예약 가능한 이웃을 앞으로 — 이 페이지에서 예약이 안 될 때 대안으로 보내는 자리다.
  const siblingsAll = rows
    .filter((c) => c.id !== club.id && c.area === club.area && c.name_en?.trim())
    .map((c) => ({
      ...c,
      bookable: isBookable({ name: c.name, has_md: (c.partners?.length ?? 0) > 0, agreed: !!c.foreign_booking_agreed, has_menu: menuIds.has(c.id) }),
    }))
    .sort(
      (a, b) =>
        Number(b.bookable) - Number(a.bookable) ||
        // 지역 추천(PICK)을 예약 가능한 이웃 중 맨 앞으로 — 목록의 PICK 정렬과 같은 순서
        Number(!!b.area_pick) - Number(!!a.area_pick) ||
        (b.google_review_count ?? 0) - (a.google_review_count ?? 0),
    );
  const siblingsRaw = siblingsAll.slice(0, 8);

  // 가격 요약(예약 SEO) — 이 클럽 + 메뉴 있는 이웃(대안 카드용)을 한 쿼리로.
  const pricing = await fetchTablePricing(supabase, [
    club.id,
    ...siblingsAll.filter((sib) => sib.bookable).map((sib) => sib.id),
  ]);
  // "예약 가능" = 메뉴 등록 && 활성 항목에 실제 가격이 있음. 항목이 전부 비활성인 클럽이
  // 스티키바에선 "Book"·본문에선 "isn't bookable yet"로 갈리던 문제를 여기서 한 번에 막는다.
  const bookable = bookableRaw && tableFrom(club.area, pricing.get(club.id), club.id) != null;
  const siblings = siblingsRaw.map((sib) => ({ ...sib, bookable: sib.bookable && tableFrom(sib.area, pricing.get(sib.id), sib.id) != null }));
  // 첫 화면 안내("이 지역 N곳은 예약 가능")용 — 8곳 컷 전 전체에서, 페이지와 같은 규칙(메뉴+가격)으로 센다.
  const bookableSiblingCount = siblingsAll.filter((sib) => sib.bookable && tableFrom(sib.area, pricing.get(sib.id), sib.id) != null).length;

  return { club, siblings, bookable, pricing, bookableSiblingCount };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string; club: string }>;
}): Promise<Metadata> {
  const { area, club: clubParam } = await params;
  const found = await findClub(area, clubParam);
  if (!found) return {};
  const { club, bookable, pricing } = found;

  const name = club.name_en!.trim();
  const areaEn = AREA_EN[area] ?? club.area;
  const hours = club.operating_hours ? translateClubMeta(club.operating_hours, "en") : null;
  const fee = club.entry_fee_detail ? translateClubMeta(club.entry_fee_detail, "en") : null;

  // 설명에 실제 영업시간·입장료를 넣는다 — 검색 스니펫이 곧 질문의 답이 되도록.
  const url = `https://nightflow.kr/en/clubs/${area}/${clubParam}`;
  // 예약 가능 + 가격이 있으면 title이 "Book a Table from ₩X"로 바뀐다(예약 의도 검색어 CTR).
  const seo = bookingSeoBits({ lang: "en", name, areaLabel: areaEn, areaKo: club.area, bookable, pricing: pricing.get(club.id), clubId: club.id });

  const descBits = [
    // 가격 문장이 있으면 소개 문장은 뺀다 — 160자 컷에 영업시간·입장료가 잘려 클럽마다 같은 설명이 됐다(2026-12-14)
    seo.descPrice ? null : `${name} is a nightclub in ${areaEn}${area === "busan" ? "" : ", Seoul"}.`,
    // 비예약: "근처는 된다"를 평점 문장보다 앞에 — 뒤에 두면 160자 컷에 잘려 안 보였다(크리틱 2차)
    bookable ? null : seo.descAlt,
    // 원문 "22:00 OPEN"이 그대로 와서 "Open Daily 22:00 OPEN."이 났었다 — 끝의 OPEN을 뗀다
    hours ? `Open ${hours.replace(/\s*\bOPEN\b\.?\s*$/i, "")}.` : null,
    // translateClubMeta가 이미 "Entry ₩20,000"·"Free entry"로 주는 경우가 있어 "Entry Free entry"가 났었다
    fee ? (/\bentry\b/i.test(fee) ? `${fee}.` : `Entry ${fee}.`) : null,
    isRatingShown(club.google_rating) ? `Rated ${club.google_rating.toFixed(1)} on Google (${club.google_review_count ?? 0} reviews).` : null,
  ].filter(Boolean);

  // 롱테일 거미줄 — 이름 단독부터 이름+속성까지 폭넓게.
  const keywords = [
    name,
    ...(area === "busan" ? [] : [`${name} Seoul`]),
    `${name} ${areaEn}`,
    `${name} club`,
    `${name} nightclub`,
    `${name} entrance fee`,
    `${name} entry fee`,
    `${name} cover charge`,
    `${name} opening hours`,
    `${name} hours`,
    `${name} address`,
    `${name} location`,
    `${name} reviews`,
    `${name} dress code`,
    ...(bookable ? [`${name} table price`] : []),
    ...(bookable ? [`${name} bottle service`] : []),
    ...(bookable ? [`${name} reservation`] : []),
    ...(bookable ? [`${name} booking`] : []),
    `${areaEn} club`,
    `${areaEn} nightclub`,
    `Seoul nightclub`,
    club.name, // 한글 등록명 — 한국어 병기 검색 대응
  ];

  return {
    // absolute — 레이아웃 접미사(" — NightFlow Korea")까지 붙으면 90자를 넘어 검색결과에서 잘린다
    title: { absolute: seo.title },
    // 구글 표시 ~155자 — 가격 문장이 앞이라 그 안에서 끝나게 160자.
    description: trimAtSentence([seo.descPrice, ...descBits].filter(Boolean).join(" "), 160),
    keywords: [...keywords, ...seo.keywords],
    alternates: {
      canonical: url,
      languages: {
        "en-US": url,
        "ja-JP": `https://nightflow.kr/ja/clubs/${area}/${clubParam}`,
        "zh-CN": `https://nightflow.kr/zh/clubs/${area}/${clubParam}`,
        "zh-TW": `https://nightflow.kr/zh-tw/clubs/${area}/${clubParam}`,
        "ko-KR": `https://nightflow.kr/clubs/${club.id}`,
        "x-default": url,
      },
    },
    openGraph: {
      title: `${name} — ${areaEn} Club${area === "busan" ? "" : ", Seoul"}`,
      // 공유 카드에도 가격 훅(크리틱 3차)
      description: trimAtSentence([seo.descPrice, ...descBits].filter(Boolean).join(" "), 200),
      url,
      locale: "en_US",
      type: "website",
      images: [{ url: club.thumbnail_url || "/og-image-v2.png", width: 1200, height: 630 }],
    },
  };
}

export default async function EnClubDetailPage({
  params,
}: {
  params: Promise<{ area: string; club: string }>;
}) {
  const { area, club: clubParam } = await params;
  const found = await findClub(area, clubParam);
  if (!found) notFound();
  const { club, siblings, bookable, pricing, bookableSiblingCount } = found;
  // 예약 불가 페이지에서 "아래에서 고르세요"라고 안내하므로, 실제로 고를 게
  // 있는지 먼저 본다 — 예약 가능한 이웃이 0곳이면 그 문구가 거짓이 된다.
  const bookableSiblings = siblings.filter((s) => s.bookable);

  // apgujeong 등 별칭 경로로 들어오면 정본으로 보냄 (중복 콘텐츠 방지)
  const canonical = canonicalAreaSlug(club.area);
  if (canonical && canonical !== area) {
    permanentRedirect(`/en/clubs/${canonical}/${clubParam}`);
  }

  const name = club.name_en!.trim();
  const areaEn = AREA_EN[area] ?? club.area;
  const hours = club.operating_hours ? translateClubMeta(club.operating_hours, "en") : null;
  const fee = club.entry_fee_detail ? translateClubMeta(club.entry_fee_detail, "en") : null;
  const dress = club.dresscode ? translateClubMeta(club.dresscode, "en") : null;
  // 부산 클럽을 "Busan, Seoul"로 적던 버그(크리틱 1차)
  const cityEn = area === "busan" ? "Busan" : "Seoul";
  const features = clubFeatureLabels(club.tags, "en");
  // 평점 높은 순 — 구글이 주는 순서는 뒤죽박죽이라 첫 리뷰가 1점이면 바로 이탈한다.
  // 숨김 대상(연락처 홍보·날짜만) 제거 — reviewI18n
  const reviews = localizeReviews(club.google_reviews, "en")
    .filter((r) => r.text?.trim())
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .filter((r) => (r.rating ?? 0) >= 4 && !/[가-힣]|\p{Extended_Pictographic}/u.test(r.text ?? ""))
    .slice(0, 3);
  const googleUrl = getGoogleReviewsUrl({ name: club.name, address: club.address, area: club.area }, "en");
  const url = `https://nightflow.kr/en/clubs/${area}/${clubParam}`;
  const bookHref = `/flags/new?lang=en&area=${encodeURIComponent(club.area)}&club=${club.id}`;

  // ── 예약 SEO(2026-09-10): 실가격·Offer·대안 카드. 숫자는 폼 카드와 같은 규칙(tablePricing). ──
  const seoInput = { lang: "en" as const, name, areaLabel: areaEn, areaKo: club.area, bookable, pricing: pricing.get(club.id), clubId: club.id };
  const seoBits = bookingSeoBits(seoInput);
  // 데스크톱은 하단 바를 숨기고 사이드바 버튼이 이 페이지의 예약 버튼이 된다. 가격은 뺀다(폭 207px에서 두 줄).
  const listHref = bookableListHref("en", club.area);
  const saveClub = { id: club.id, name: club.name, name_en: club.name_en, area: club.area, thumbnail_url: club.thumbnail_url };
  const sidebarCta: ForeignSidebarCta = bookable
    ? { href: bookHref, label: seoBits.ctaShort, kind: "club_book", below: <SaveClubButton variant="sidebar" club={saveClub} lang="en" /> }
    : bookableSiblingCount > 0
      ? { href: listHref, label: seeBookableLabels("en").main, kind: "see_bookable", below: <SaveClubButton variant="sidebar" club={saveClub} lang="en" nameInLabel={name} /> }
      : { kind: "default", below: <SaveClubButton variant="sidebar" club={saveClub} lang="en" /> };
  const fxRates = (await getKrwRates()).rates;
  const guestReviews = await fetchGuestReviews();
  const altClubs = bookableSiblings.map((s) => ({
    id: s.id,
    name: s.name_en!.trim(),
    href: `/en/clubs/${area}/${clubSlug(s.name_en!)}`,
    bookHref: `/flags/new?lang=en&area=${encodeURIComponent(s.area)}&club=${s.id}`,
    rating: s.google_rating,
    reviewCount: s.google_review_count,
    from: tableFrom(s.area, pricing.get(s.id), s.id),
    thumb: s.thumbnail_url,
  }));

  // FAQ는 실제 데이터가 있는 항목만 만든다 — 빈 답을 넣으면 구조화 데이터 품질만 떨어짐.
  const faqs = [
    hours && { q: `What time does ${name} open?`, a: `${name} in ${areaEn} operates ${hours}.` },
    fee && { q: `How much is the entry fee at ${name}?`, a: /^entry\b/i.test(fee) ? `${name}: ${fee}.` : `Entry at ${name} is ${fee}.` },
    // 한글이 섞인 드레스코드("크록스 X" 등)는 번역이 안 된 원문이라 FAQ·JSON-LD에서 뺀다(크리틱 2차)
    dress && !/[가-힣]/.test(dress) && { q: `What is the dress code at ${name}?`, a: `${name} dress code: ${dress}.` },
    club.address && { q: `Where is ${name} located?`, a: `${name} is in ${areaEn}${area === "busan" ? ", Busan" : ", Seoul"}. Tap "Copy address for taxi" on this page to show the Korean address to your driver.` },
    // ⚠️ 예약 중개가 가능한 클럽에만 넣는다. 담당 MD나 주대가 없으면 실제로 잡아줄 수
    // 없는데 구조화 데이터로 "예, 잡아드립니다"를 선언하면 검색결과가 거짓말이 된다.
    bookable
      ? { q: `Can I book a table at ${name} in English?`, a: `Yes. NightFlow confirms your table with ${name} in Korean and sends you the details in writing — you deal only in English.` }
      : null,
  ].filter(Boolean) as { q: string; a: string }[];
  // 예약 가능 + 가격 있을 때만 "얼마부터/어떻게 예약" Q&A가 붙는다(거짓 선언 방지 원칙 동일).
  faqs.push(...bookingFaqs(seoInput));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NightClub",
        "@id": `${url}#nightclub`,
        name,
        alternateName: club.name,
        url,
        image: club.thumbnail_url || undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: club.address || undefined,
          addressLocality: areaEn,
          addressRegion: area === "busan" ? "Busan" : "Seoul",
          addressCountry: "KR",
        },
        // 원본이 자유 텍스트라 openingHours(문자열)로 준다 — openingHoursSpecification은
        // 요일·시각 구조가 정확해야 해서, 파싱 실패 시 오히려 잘못된 정보를 심게 됨.
        openingHours: hours || undefined,
        // aggregateRating·review는 넣지 않는다(2026-09-10): 구글 리뷰를 자사 마크업으로 재선언하면
        // 리뷰 스니펫 가이드("사용자에게서 직접 수집") 위반 → 수동조치 시 makesOffer까지 무시된다.
        sameAs: club.instagram ? [`https://instagram.com/${club.instagram.replace(/^@/, "")}`] : undefined,
        // geo(항상) + priceRange·AggregateOffer·ReserveAction(예약 가능 시) — 지도·가격·예약 리치결과 후보
        ...bookingJsonLdFragment({ input: seoInput, url, bookUrl: `https://nightflow.kr${bookHref}`, latitude: club.latitude, longitude: club.longitude }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: `${area === "busan" ? "Korea" : "Seoul"} Clubs`, item: "https://nightflow.kr/en/clubs" },
          { "@type": "ListItem", position: 2, name: `${areaEn} Clubs`, item: `https://nightflow.kr/en/clubs/${area}` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  // 인스타는 값이 링크라 fact()와 따로 만든다 — 클럽의 최신 소식(라인업·휴무)은
  // 거의 인스타에만 올라오는데, 지금까지 JSON-LD(sameAs)에만 있고 화면엔 없었다.
  const igRow = (handle: string) => (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <span className="shrink-0 mt-0.5 text-muted-foreground"><Instagram className="w-4 h-4" /></span>
      <div className="min-w-0">
        <dt className="text-[12px] font-bold text-muted-foreground">Instagram</dt>
        <dd className="text-[15px] break-all">
          <a
            href={`https://instagram.com/${handle}`}
            target="_blank"
            rel="noopener noreferrer"
            data-nf-track="outbound_instagram"
            className="text-foreground hover:underline inline-flex items-center gap-1"
          >
            @{handle}
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
          <IgSlowNote lang="en" />
        </dd>
        <InstagramQuickAsk lang="en" clubName={name} />
      </div>
    </div>
  );

  const fact = (icon: React.ReactNode, label: string, value: string) => (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
      <span className="shrink-0 mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <dt className="text-[12px] font-bold text-muted-foreground">{label}</dt>
        <dd className="text-[15px] text-foreground break-keep">{value}</dd>
      </div>
    </div>
  );

  return (
    // 하단 sticky 예약바에 안 가리도록 실제 콘텐츠 높이만큼 여백 확보 (pb-safe: 아이폰 홈 인디케이터).
    <ForeignShell lang="en" sidebarCta={sidebarCta}>
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* SEO 유입 계측 — 이 페이지들은 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker
        kind="club"
        lang="en"
        meta={{ club_id: club.id, club_name: club.name, area: club.area }}
      />

      {/* 상단 헤더 — 클럽 하나만 보고 이탈하지 않게, 홈/다른 클럽으로 돌아갈 진입점을 항상 노출.
          클럽 상세가 시트였을 때는 "닫기"만 하면 원래 목록이었는데, 페이지가 되면서
          브레드크럼(아래)만으론 "여기서 더 둘러볼 수 있다"는 게 눈에 안 띔. */}
      <header className="sticky top-0 z-10 px-4 py-3 flex items-center justify-between bg-background/95 backdrop-blur-sm border-b border-border">
        <Link href="/en" data-nf-track="header_home" className="flex items-center gap-1 -ml-1 px-2 py-1.5 rounded-lg hover:bg-muted transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span className="text-[15px] font-black tracking-tight">NightFlow</span>
        </Link>
      </header>

      <div className="max-w-lg lg:max-w-[900px] mx-auto px-4 lg:px-8 py-6 lg:py-10 space-y-8">
        {/* 브레드크럼 — 크롤러 경로이자 유저 탈출구 */}
        <nav className="flex items-center gap-1.5 text-[12px] text-muted-foreground flex-wrap">
          <Link href="/en/clubs" data-nf-track="breadcrumb_index" className="hover:text-foreground">{`${area === "busan" ? "Korea" : "Seoul"} Clubs`}</Link>
          <span>/</span>
          <Link href={`/en/clubs/${area}`} data-nf-track="breadcrumb_area" className="hover:text-foreground">{areaEn}</Link>
          <span>/</span>
          <span className="text-foreground font-bold">{name}</span>
        </nav>

        <header className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight">{name}</h1>
          <p className="text-muted-foreground text-[14px]">
            Nightclub in {areaEn}{cityEn === "Busan" ? "" : ", Seoul"}
          </p>
          {isRatingShown(club.google_rating) && (
            <a href={googleUrl} target="_blank" rel="noopener noreferrer" data-nf-track="outbound_google_rating"
              className="inline-flex items-center gap-1.5 text-[14px] text-brand-amber">
              <Star className="w-4 h-4 fill-current" />
              {club.google_rating.toFixed(1)}
              <span className="text-muted-foreground">
                · {(club.google_review_count ?? 0).toLocaleString()} Google reviews
              </span>
            </a>
          )}
        </header>

        {club.thumbnail_url && (
          <div className={`relative w-full ${bookable ? "h-40" : "h-28"} rounded-2xl overflow-hidden`}>
            <Image src={club.thumbnail_url} alt={`${name} — ${areaEn} nightclub${area === "busan" ? "" : " in Seoul"}`} fill
              className="object-cover" sizes="(max-width: 640px) 100vw, 512px" priority />
          </div>
        )}

        {/* 이 클럽은 어떤 곳 — 사진 바로 아래, 예약 카드 위(사용자 12-14: 어떤 곳인지 먼저). clubAbout.ts */}
        {(() => {
          const about = clubAbout(club.id, "en");
          if (!about) return null;
          return (
            <section className="space-y-2">
              <h2 className="text-[18px] font-black">{CLUB_ABOUT_TITLE["en"](name)}</h2>
              {about.map((p, i) => (
                <p key={i} className="text-[14px] text-foreground/85 leading-relaxed break-keep">{p}</p>
              ))}
              <p className="text-[11px] text-muted-foreground">{CLUB_ABOUT_CHECKED["en"]}</p>
            </section>
          );
        })()}

        {/* 예약 가능: 예약 카드를 첫 화면 안(사진 바로 아래)으로 — 2026-10-25 리디자인 1단계 */}
        {bookable && (
          <ClubBookingSection
            lang="en"
            clubId={club.id}
            hours={hours}
            openDows={club.open_dows ?? null}
            name={name}
            areaLabel={areaEn}
            areaKo={club.area}
            areaSlug={area}
            bookable={bookable}
            pricing={pricing.get(club.id)}
            tableChargeWeekday={club.table_charge_weekday}
            tableChargeWeekend={club.table_charge_weekend}
            bookHref={bookHref}
            alternatives={altClubs}
            rates={fxRates}
            guestReviews={guestReviews}
          />
        )}
        {/* 질문별 페이지(2026-12-14)로 가는 내부 링크 — 크롤러가 가격 페이지를 찾는 길 */}
        {bookable && (
          <Link href={`/en/clubs/${area}/${clubSlug(name)}/table-price`} className="block text-[13px] font-bold text-brand-amber hover:underline">
            {name} table price per person &amp; menu →
          </Link>
        )}

        {/* 핵심 정보 — 검색 질의에 그대로 대응하는 항목들 */}
        <section>
          <h2 className="text-[18px] font-black mb-1">{name} — hours, entry fee & location</h2>
          <dl className="rounded-2xl bg-card border border-border px-4">
            {hours && fact(<Clock className="w-4 h-4" />, "Opening hours", hours)}
            {fee && fact(<Ticket className="w-4 h-4" />, "Entry fee", fee)}
            {club.address && (
              <div className="flex items-start gap-3 py-3 border-b border-border last:border-0">
                <span className="shrink-0 mt-0.5 text-muted-foreground"><MapPin className="w-4 h-4" /></span>
                <div className="min-w-0">
                  <dt className="text-[12px] font-bold text-muted-foreground">Location</dt>
                  <dd className="text-[15px] text-foreground break-keep">{areaEn}{area === "busan" ? "" : ", Seoul"}</dd>
                  <CopyAddressButton address={club.address} lang="en" />
                </div>
              </div>
            )}
            {dress && fact(<Shirt className="w-4 h-4" />, "Dress code", dress)}
            {club.instagram?.trim() && igRow(club.instagram.trim().replace(/^@/, ""))}
          </dl>
        </section>

        {/* 예약 불가: 영업시간(검색해서 온 답) 바로 아래에 "이 지역에서 잡아 드릴 수 있는 테이블" */}
        {!bookable && (
          <ClubBookingSection
            lang="en"
            clubId={club.id}
            hours={hours}
            openDows={club.open_dows ?? null}
            name={name}
            areaLabel={areaEn}
            areaKo={club.area}
            areaSlug={area}
            bookable={bookable}
            pricing={pricing.get(club.id)}
            tableChargeWeekday={club.table_charge_weekday}
            tableChargeWeekend={club.table_charge_weekend}
            bookHref={bookHref}
            alternatives={altClubs}
            rates={fxRates}
            guestReviews={guestReviews}
          />
        )}
        {/* NightFlow 예약 손님 리뷰 — 클럽 무관 전체(2026-12-15). 대안 클럽 카드 바로 아래(맨 아래는 아무도 안 봄) */}
        {!bookable && <GuestReviewsSection lang="en" reviews={guestReviews} />}

        {features.length > 0 && (
          <section>
            <h2 className="text-[18px] font-black mb-2">Music & venue type</h2>
            <div className="flex flex-wrap gap-2">
              {features.map((f) => (
                <span key={f} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[13px] font-bold">
                  {f}
                </span>
              ))}
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <details className="group">
            <summary className="cursor-pointer list-none flex items-center justify-between rounded-2xl bg-card border border-border px-4 py-3.5 text-[15px] font-black">What people say about {name}<span className="text-muted-foreground transition-transform group-open:rotate-180">▾</span></summary>
            <div className="space-y-2 mt-2">
              {reviews.map((r, i) => (
                <blockquote key={i} className="p-3 rounded-xl bg-card border border-border">
                  <p className="text-[13px] text-foreground leading-relaxed">{r.text}</p>
                  <footer className="text-[11px] text-muted-foreground mt-1.5">
                    — {!r.author_name || /[가-힣]/.test(r.author_name) ? "Google user" : r.author_name}
                    {r.relative_time && <>, {r.relative_time}</>}
                  </footer>
                </blockquote>
              ))}
            </div>
            <a href={googleUrl} target="_blank" rel="noopener noreferrer" data-nf-track="outbound_google_reviews"
              className="inline-flex items-center gap-1 mt-2 text-[12px] text-brand-amber">
              More reviews on Google <ExternalLink className="w-3 h-3" />
            </a>
          </details>
        )}


        {/* FAQ — 화면에도 보여준다. JSON-LD만 있고 본문에 없으면 구글이 신뢰하지 않음. */}
        {faqs.length > 0 && (
          <details className="group">
            <summary className="cursor-pointer list-none flex items-center justify-between rounded-2xl bg-card border border-border px-4 py-3.5 text-[15px] font-black">{name} FAQ<span className="text-muted-foreground transition-transform group-open:rotate-180">▾</span></summary>
            <div className="space-y-3 mt-3 px-1">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="text-[14px] font-bold text-foreground">{f.q}</h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed break-keep mt-0.5">{f.a}</p>
                </div>
              ))}
            </div>
          </details>
        )}

      </div>

      {/* 예약(8) : 찜(2) — ForeignClubDetailPanel의 하단 sticky CTA와 같은 패턴·비율. 모바일 전용(lg는 사이드바). */}
      <ClubStickyBar reveal={bookable}>
        <div className="flex items-stretch gap-2 w-full max-w-lg lg:max-w-[900px] mx-auto">
          {bookable ? (
            <Link rel="nofollow" href={bookHref}
              data-nf-track="book_cta_sticky"
              className="flex-[8] min-w-0 flex items-center justify-center py-3.5 rounded-xl bg-amber-500 text-black font-black text-[15px] hover:bg-amber-400 transition-colors">
              {seoBits.ctaShort}
            </Link>
          ) : bookableSiblingCount > 0 ? (
            // 비예약 — 특정 클럽 이름 대신 이 지역 예약 가능 목록으로(목록 기본 탭이 Bookable).
            // "Book Groove & Spot instead · from ₩500k"는 JEJE 페이지에 남의 이름이 뜨고 모바일에서 잘렸다(2026-09-26).
            <SeeBookableStickyButton lang="en" href={listHref} className="flex-[8] min-w-0" />
          ) : (
            <div className="flex-[8] min-w-0">
              <BookingComingSoon lang="en" />
            </div>
          )}
          <SaveClubButton
            variant="cta"
            className="flex-[2] min-w-0"
            club={{ id: club.id, name: club.name, name_en: club.name_en, area: club.area, thumbnail_url: club.thumbnail_url }}
            lang="en"
          />
        </div>
      </ClubStickyBar>
      {/* 예약 유도 팝업(3초 뒤 1회). 예약 안 되는 클럽은 같은 지역 폼으로 — 폼이 예약 가능한 클럽을 추천한다. */}
      {/* 강남은 DM SEOUL 팝업(2026-12-04, DM 자기 페이지 제외), 그 외 지역은 컨시어지 팝업. 숨김 키 공유라 둘 중 하나만 뜬다. */}
      {club.area === "강남" ? (
        club.id !== DM_SEOUL_ID && <DmSpotlight lang="en" placement="gangnam_club_detail" fromClubId={club.id} />
      ) : bookable && (
        // 예약 안 되는 클럽엔 팝업을 띄우지 않는다 — 371명 중 80%가 닫고 2.7%만 눌렀다(2026-12-18).
        <BookPopup lang="en" clubId={club.id} bookable={bookable} href={bookHref} />
      )}
    </div>
    </ForeignShell>
  );
}
