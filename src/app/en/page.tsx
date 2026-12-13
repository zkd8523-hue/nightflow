import type { Metadata } from "next";
import { createServerClient } from "@supabase/ssr";
import { EnHomeClient, type RecentBooking } from "./EnHomeClient";
import { orderForeignHome } from "@/lib/clubs/foreignSort";
import { fetchMenuClubIds } from "@/lib/clubs/bookable";
import { localizeReviews } from "@/lib/clubs/reviewI18n";
import { shownReviews } from "@/lib/clubs/ratingDisplay";

export const revalidate = 30;

export const metadata: Metadata = {
  // absolute = root layout의 "%s | 나플" template 무시. 한글 노출 차단.
  title: {
    absolute:
      "Korea Club Booking — Gangnam, Hongdae, Itaewon VIP Tables (NightFlow Seoul)",
  },
  description:
    "Book Korea's best clubs in Seoul — Gangnam, Hongdae, Itaewon, Apgujeong. Real prices, VIP tables, no broker, no Korean needed. Pick a club, we'll help you book it. Korea nightlife made easy for travelers.",
  keywords: [
    // Country-level (검색량 큼)
    "Korea club",
    "Korea club booking",
    "Korea nightclub",
    "Korea nightlife",
    "Korea clubbing",
    "South Korea club",
    "South Korea nightlife",
    "clubs in Korea",
    // "Korean" 형용사 패턴 (검색량 ↑↑↑)
    "Korean club",
    "Korean clubs",
    "Korean nightclub",
    "Korean nightlife",
    "Korean bar",
    "Korean party",
    "Korean clubbing",
    "K-pop club",
    "K-pop nightclub",
    "Korean VIP table",
    "Korean DJ",
    "Korean rave",
    // 추천 키워드 (외국인 일반 검색)
    "best clubs in Korea",
    "best clubs in Seoul",
    "Korea club recommendation",
    "Seoul club recommendation",
    "top Seoul clubs",
    "top Korea clubs",
    "best nightclubs Seoul",
    "where to club in Seoul",
    "Korea travel club",
    "Seoul tourist clubs",
    // Seoul-level
    "Seoul club",
    "Seoul club booking",
    "Seoul nightclub",
    "Seoul nightlife",
    "Seoul VIP table",
    "Seoul party",
    "Seoul club guide",
    // Hongdae 단독
    "Hongdae club",
    "Hongdae club booking",
    "Hongdae nightclub",
    "Hongdae nightlife",
    "Hongdae bar",
    "Hongdae hip hop club",
    "best Hongdae club",
    // Gangnam 단독
    "Gangnam club",
    "Gangnam club booking",
    "Gangnam nightclub",
    "Gangnam VIP table",
    "Gangnam lounge",
    "best Gangnam club",
    // Itaewon 단독
    "Itaewon club",
    "Itaewon club booking",
    "Itaewon nightlife",
    "Itaewon nightclub",
    "best Itaewon club",
    // Apgujeong / Cheongdam 라운지
    "Apgujeong lounge",
    "Cheongdam lounge",
    "Seoul VIP lounge",
    // 지방 도시 (Busan / Daegu / Gwangju)
    "Busan club",
    "Busan nightclub",
    "Busan nightlife",
    "Busan club booking",
    "Daegu club",
    "Daegu nightlife",
    "Gwangju club",
    "Gwangju nightlife",
    "Incheon club",
    // Brand
    "NightFlow",
    "NightFlow Korea",
  ],
  alternates: {
    canonical: "https://nightflow.kr/en",
    languages: {
        "ko-KR": "https://nightflow.kr/",
        "en-US": "https://nightflow.kr/en",
        "zh-CN": "https://nightflow.kr/zh",
        "zh-TW": "https://nightflow.kr/zh-tw",
        "ja-JP": "https://nightflow.kr/ja",
        "x-default": "https://nightflow.kr/",
    },
  },
  openGraph: {
    title: "NightFlow — Seoul Club Booking for Travelers",
    description:
      "Book the best clubs in Seoul without speaking Korean. Real prices, VIP tables, no broker.",
    url: "https://nightflow.kr/en",
    siteName: "NightFlow",
    locale: "en_US",
    type: "website",
    images: [{ url: "https://nightflow.kr/api/og?title=Korea+Club+Booking&sub=Gangnam%2C+Hongdae%2C+Itaewon+VIP+Tables+%E2%80%94+No+Korean+Needed&lang=en", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NightFlow — Seoul Club Booking for Travelers",
    description:
      "Book the best clubs in Seoul without speaking Korean. Real prices, VIP tables, no broker.",
    images: ["/og-image-v2.png"],
  },
};

function createAnonClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  );
}

export default async function EnHomePage() {
  const supabase = createAnonClient();
  const nowIso = new Date().toISOString();

  // 신뢰 문구("5 requests on-going right now")용 실시간 카운트. foreign_requests는
  // RLS가 본인 것·admin만 SELECT 허용이라(Migration 454) anon으로 전체 개수를 못 센다 —
  // 행을 노출하지 않는 count_open_foreign_requests() RPC(Migration 638)로 우회한다.
  const { data: openRequestCount } = await supabase.rpc(
    "count_open_foreign_requests"
  );
  // 히어로 소셜프루프 — 실제 확정 예약(익명, Migration 664). 없으면 위 카운트로 폴백.
  const { data: recentBookingsRaw } = await supabase.rpc("recent_foreign_bookings", { p_limit: 3 });
  const recentBookings = (recentBookingsRaw ?? []) as RecentBooking[];

  // 깃발 캐러셀 = "🇰🇷 한국인이 올린 깃발" 소셜 프루프.
  // 테스트 유저(is_test) 제외 + 한국인(country_code NULL)만 — 외국인 본인 깃발은 My flags에 별도.
  const { data: puzzlesRaw } = await supabase
    .from("puzzles")
    .select(
      "id, area, event_date, budget_per_person, total_budget, target_count, current_count, target_male, target_female, status, gender_pref, notes, leader:public_user_profiles!puzzles_leader_id_fkey!inner(id, display_name, country_code, is_test)"
    )
    .in("status", ["open", "selecting"])
    .gt("expires_at", nowIso)
    .eq("public_user_profiles.is_test", false)
    .is("public_user_profiles.country_code", null)
    .order("created_at", { ascending: false })
    .limit(30);

  // 지역 섹션용 클럽. 부산 추가(2026-09-06): 홈 지역 칩에 Busan을 넣었는데
  // 이 쿼리가 서울 3구만 가져와 "No clubs match these filters"가 떴다.
  // /en/clubs 와 동일한 필터: 삭제·운영자·테스트 클럽 제외 + 썸네일 있는 것만 + 이름 중복 제거
  const { data: clubsRaw } = await supabase
    .from("clubs")
    .select("id, name, name_en, area, thumbnail_url, address, drink_menu_url, drink_menu_updated_at, drink_menu_urls, floor_plan_url, floor_plan_urls, operating_hours, entry_fee_detail, google_rating, google_review_count, instagram, dresscode, tags, google_reviews, featured_rank, tagline_ko, tagline_en, tagline_ja, tagline_zh, tagline_zh_tw, foreign_booking_agreed, area_pick, pick_reason_ko, pick_reason_en, pick_reason_ja, pick_reason_zh, pick_reason_zh_tw, partners:club_partners(md_id)")
    .in("area", ["강남", "홍대", "이태원", "부산"])
    .is("deleted_at", null)
    .not("name", "ilike", "%운영자%")
    .eq("is_test", false)
    .eq("hidden_from_guide", false)
    .not("thumbnail_url", "is", null)
    .neq("thumbnail_url", "")
    .order("google_review_count", { ascending: false, nullsFirst: false })
    .limit(80);
  // 주대가 등록된 클럽 — MD와 함께 "즉시 예약 가능" 판정에 쓴다(배지·정렬).
  const menuIds = await fetchMenuClubIds(supabase);
  const seenClubNames = new Set<string>();
  // 목록 "Recommend"와 동일 로직으로 통일: 지역별 MD보유→리뷰순 + featured_rank 고정위치.
  const clubs = orderForeignHome(
    (clubsRaw ?? [])
      .filter((c) => {
        const key = c.name.trim().toLowerCase();
        if (seenClubNames.has(key)) return false;
        seenClubNames.add(key);
        return true;
      })
      .map((c) => ({
        id: c.id,
        name: c.name,
        name_en: c.name_en,
        area: c.area,
        thumbnail_url: c.thumbnail_url,
        address: c.address,
        drink_menu_url: c.drink_menu_url,
        drink_menu_updated_at: c.drink_menu_updated_at,
        drink_menu_urls: c.drink_menu_urls,
        floor_plan_url: c.floor_plan_url,
        floor_plan_urls: c.floor_plan_urls,
        operating_hours: c.operating_hours,
        entry_fee_detail: c.entry_fee_detail,
        google_rating: c.google_rating,
        instagram: c.instagram,
        dresscode: c.dresscode,
        tags: c.tags,
        // 숨김 대상(연락처 홍보·날짜만) 제거 — reviewI18n
        google_reviews: shownReviews(localizeReviews(c.google_reviews, "en")),
        featured_rank: c.featured_rank,
        area_pick: (c as { area_pick?: boolean | null }).area_pick ?? false,
        pick_reason_ko: (c as { pick_reason_ko?: string | null }).pick_reason_ko ?? null,
        pick_reason_en: (c as { pick_reason_en?: string | null }).pick_reason_en ?? null,
        pick_reason_ja: (c as { pick_reason_ja?: string | null }).pick_reason_ja ?? null,
        pick_reason_zh: (c as { pick_reason_zh?: string | null }).pick_reason_zh ?? null,
        pick_reason_zh_tw: (c as { pick_reason_zh_tw?: string | null }).pick_reason_zh_tw ?? null,
        google_review_count: c.google_review_count,
        tagline_ko: c.tagline_ko,
        tagline_en: c.tagline_en,
        tagline_ja: c.tagline_ja,
        tagline_zh: c.tagline_zh,
        tagline_zh_tw: c.tagline_zh_tw,
        has_md: (((c as { partners?: unknown[] }).partners?.length) ?? 0) > 0,
        agreed: !!(c as { foreign_booking_agreed?: boolean }).foreign_booking_agreed,
        has_menu: menuIds.has((c as { id: string }).id),
      }))
  );

  const puzzles = puzzlesRaw ?? [];
  let offerCountMap: Record<string, number> = {};

  if (puzzles.length > 0) {
    const ids = puzzles.map((p) => p.id);
    const { data: offerRows } = await supabase
      .from("puzzle_offers")
      .select("puzzle_id")
      .in("puzzle_id", ids)
      .eq("status", "pending")
      .limit(1000);
    if (offerRows) {
      offerRows.forEach((r: { puzzle_id: string }) => {
        offerCountMap[r.puzzle_id] = (offerCountMap[r.puzzle_id] || 0) + 1;
      });
    }
  }

  const flags = puzzles.map((p) => ({
    id: p.id,
    area: p.area,
    event_date: p.event_date,
    budget_per_person: p.budget_per_person,
    total_budget: p.total_budget,
    target_count: p.target_count,
    current_count: p.current_count,
    target_male: p.target_male,
    target_female: p.target_female,
    status: p.status,
    gender_pref: p.gender_pref,
    notes: p.notes,
    leader: Array.isArray(p.leader) ? p.leader[0] ?? null : (p.leader as { display_name: string | null; name: string | null; country_code: string | null } | null) ?? null,
    offerCount: offerCountMap[p.id] ?? 0,
  }));

  const flagCount = flags.length;

  // Schema.org JSON-LD — 외국인 검색 결과 풍부 노출(별점·FAQ·검색박스).
  // Google "Korea club booking" 검색 시 우리 페이지가 일반 결과보다 큰 카드로 표시됨.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://nightflow.kr/#organization",
        name: "NightFlow",
        alternateName: ["나플", "나이트플로우"],
        url: "https://nightflow.kr/en",
        logo: "https://nightflow.kr/og-flag-square.png",
        description:
          "Korea club booking platform for foreign travelers. Book VIP tables at Seoul's best clubs in Gangnam, Hongdae, Itaewon without speaking Korean.",
        sameAs: ["https://www.instagram.com/nightflow.kr/"],
        areaServed: { "@type": "Country", name: "South Korea" },
      },
      {
        "@type": "WebSite",
        "@id": "https://nightflow.kr/en/#website",
        url: "https://nightflow.kr/en",
        name: "NightFlow — Korea Club Booking",
        alternateName: ["NightFlow Seoul", "NightFlow Korea"],
        inLanguage: "en-US",
        publisher: { "@id": "https://nightflow.kr/#organization" },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: "https://nightflow.kr/en/clubs?q={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Service",
        "@id": "https://nightflow.kr/en/#service",
        name: "Seoul Club Booking Service",
        provider: { "@id": "https://nightflow.kr/#organization" },
        areaServed: [
          { "@type": "City", name: "Seoul" },
          { "@type": "City", name: "Busan" },
        ],
        description:
          "Book VIP tables at top Seoul clubs (Gangnam, Hongdae, Itaewon, Apgujeong) without speaking Korean. Real prices, no broker, English-friendly.",
        serviceType: "Club Reservation",
      },
    ],
  };

  // SEO용 SSR sr-only 콘텐츠 — EnHomeClient는 client-side 렌더링이라 본문이 비어 보이는 문제 보완.
  // 시각엔 안 보이지만 구글봇은 영어 키워드·동네별 클럽 정보를 읽음.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">
        <h2>
          Korea Club Booking — Gangnam, Hongdae, Itaewon VIP Tables (NightFlow
          Seoul)
        </h2>
        <p>
          NightFlow is a Korean club booking platform for foreign travelers and
          tourists visiting Seoul. Book VIP tables at the best Korean clubs in
          Gangnam, Hongdae, Itaewon, and Apgujeong without speaking Korean.
          Real prices, no broker, no hidden fees. Pick a club (or just tell us
          your budget and vibe) and NightFlow contacts the club directly to
          request your table. Korean nightlife made easy. Whether you&apos;re looking for a
          Korean bar, a K-pop club, a hip-hop nightclub, or a high-end VIP
          lounge, NightFlow handles the booking in English.
        </p>

        <h2>Hongdae Club Booking — Hip-Hop &amp; Foreigner-Friendly</h2>
        <p>
          Hongdae is Seoul&apos;s hip-hop club district, packed with
          foreigner-friendly nightclubs and bars near Hongik University. Top
          Hongdae clubs include Club Dokkaebi (premium hip-hop), Sabotage,
          Attention, Club Purple, NB2 (K-pop, hip-hop), and Awesome Red. Hongdae
          club booking is the easiest entry point for travelers — most clubs
          accept walk-ins, but VIP tables and guest list access through
          NightFlow get you better seats, usually without the general queue.
        </p>

        <h2>Gangnam Club Booking — Large EDM &amp; VIP Tables</h2>
        <p>
          Gangnam is Seoul&apos;s upscale club district, home to large EDM
          nightclubs and luxury lounges. Top Gangnam clubs include Club ACE
          (Sinsa, ex-Race), Massive, Club Pop, and Mirabaud. Gangnam club
          booking is essential for VIP tables since tables start at
          ₩1,400,000 (DM SEOUL ₩550,000). Bottle service, prime EDM dance floor seats, and private
          VIP lounges — all bookable through NightFlow without speaking Korean.
        </p>

        <h2>Itaewon Club Booking — International &amp; English-Friendly</h2>
        <p>
          Itaewon is Seoul&apos;s international nightlife district with the
          highest concentration of foreign visitors. English-friendly Itaewon
          clubs include Soap Seoul (reopened 2026, house and groove music),
          Cakeshop, and more. Itaewon club booking is especially popular among
          travelers because most staff speak English and music spans house, EDM,
          disco, R&amp;B, and hip-hop.
        </p>

        <h2>Best Korean Clubs Recommendation by District</h2>
        <p>
          Wondering where to club in Korea? Here&apos;s the best Korean clubs
          recommendation by district. For Hongdae hip-hop and foreigner-friendly
          Korean nightlife, try Club Dokkaebi or NB2. For Gangnam EDM nightclubs
          and VIP tables, Club ACE leads the Korean scene. For Itaewon
          international crowd and English-friendly Korean bars, Soap Seoul is
          the top recommendation. For Apgujeong high-end Korean VIP lounges,
          Core Lounge and Club Arzu top the list. NightFlow lets you compare
          and book the best Korean clubs in Seoul without speaking Korean.
        </p>

        <h2>Apgujeong &amp; Cheongdam VIP Lounges</h2>
        <p>
          Apgujeong and Cheongdam host Seoul&apos;s high-end VIP lounges with
          champagne service and premium bottle packages. Top venues include
          Core Lounge (EDM, opened 2026), Club Arzu (high-end), and DM Seoul
          (hip-hop lounge). Tables start at ₩1,400,000 (DM SEOUL ₩550,000). NightFlow
          makes VIP lounge booking accessible to foreign travelers without
          requiring a Korean host or local connections.
        </p>

        <h2>Korea Beyond Seoul — Busan, Daegu, Gwangju Clubs</h2>
        <p>
          NightFlow also covers nightlife outside Seoul. Busan club booking is
          increasingly popular among travelers visiting Korea&apos;s second
          city — Haeundae and Seomyeon are the main club districts. Daegu and
          Gwangju have smaller scenes but solid local clubs. Tell us which
          city you&apos;re headed to and we&apos;ll connect you directly with
          local clubs.
        </p>

        <h2>How NightFlow Korea Club Booking Works</h2>
        <p>
          Pick the club you want — including Club ACE in Gangnam, Club
          Dokkaebi in Hongdae, Soap Seoul in Itaewon, Core Lounge in
          Apgujeong, and many more — along with your date, group size, and
          budget. Not sure which club? Just tell us your vibe and we&apos;ll
          recommend one. NightFlow contacts the club directly and requests
          the best table for your budget. No Korean needed, no MD contacts
          needed, no broker fees.
        </p>

        <h2>Live Seoul Nightlife Activity</h2>
        <p>
          {flagCount} people are planning nights out in Seoul right now
          (Gangnam, Hongdae, Itaewon, Apgujeong). Pick a club and we&apos;ll
          help you book it — most requests get a reply within a day.
        </p>

        <h2>Browse Korea Clubs by District</h2>
        <ul>
          <li>
            <a href="/en/clubs/gangnam">
              Gangnam clubs — EDM, hip-hop, Apgujeong &amp; Cheongdam lounges
            </a>
          </li>
          <li>
            <a href="/en/clubs/hongdae">
              Hongdae clubs — Hip-hop, K-pop, foreigner-friendly
            </a>
          </li>
          <li>
            <a href="/en/clubs/itaewon">
              Itaewon clubs — International, English-friendly
            </a>
          </li>
          <li>
            <a href="/en/clubs/apgujeong">
              Apgujeong &amp; Cheongdam lounges — High-end VIP, champagne
              service
            </a>
          </li>
          <li>
            <a href="/en/clubs/busan">
              Busan clubs — Haeundae beach &amp; Seomyeon downtown
            </a>
          </li>
        </ul>
        <h2>Quick Links by Booking Type</h2>
        <ul>
          <li>
            <a href="/en/vip-tables">
              Seoul VIP Table Booking — Gangnam, Apgujeong bottle service
            </a>
          </li>
          <li>
            <a href="/en/guests">
              Seoul Club Guest List — how it works for visitors
            </a>
          </li>
          <li>
            <a href="/en/kpop-clubs">
              K-Pop Clubs in Seoul — Where K-pop fans actually go
            </a>
          </li>
          <li>
            <a href="/en/faq">
              Seoul Club Booking FAQ — Prices, dress codes, broker problems
            </a>
          </li>
        </ul>

        <h2>Why Book Korea Clubs Through NightFlow</h2>
        <ul>
          <li>
            No Korean required — we contact Gangnam, Hongdae, and Itaewon
            clubs on your behalf, in English.
          </li>
          <li>
            Real prices — no broker markup, no hidden fees.
          </li>
          <li>
            Book the best table for your budget — bottle service, prime
            locations, usually no general queue.
          </li>
          <li>
            Zero platform fee — you pay the club directly, nothing to NightFlow.
          </li>
          <li>
            Free to submit a request, no fees, no deposit required.
          </li>
          <li>
            Covers all Seoul nightlife districts — Gangnam, Hongdae, Itaewon,
            Apgujeong, Cheongdam, Sinsa.
          </li>
        </ul>
      </div>
      <EnHomeClient
        flags={flags}
        clubs={clubs}
        initialLang="en"
        openRequestCount={openRequestCount ?? null}
        recentBookings={recentBookings}
      />
    </>
  );
}
