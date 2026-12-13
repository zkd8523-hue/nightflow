import { listEnBlogPosts } from "@/lib/enBlog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchMenuClubIds, isBookable } from "@/lib/clubs/bookable";
import { fetchTablePricing, bookingFloor, wonCompact } from "@/lib/clubs/tablePricing";
import { getKrwRates } from "@/lib/utils/currency";
import { AreaTablePrices } from "@/components/foreign/AreaTablePrices";
import { MarketFaq, marketFaqJsonLd, type MarketArea } from "@/components/foreign/MarketFaq";
import { SeasonalBanner } from "@/components/foreign/SeasonalBanner";
import { GangnamPickCards } from "@/components/foreign/GangnamPickCards";
import { AreaProfile } from "@/components/foreign/AreaProfile";
import { ClubsClient } from "../ClubsClient";
import { clubSlug } from "@/lib/clubs/slug";
import { localizeReviews } from "@/lib/clubs/reviewI18n";
import { isRatingShown, shownReviews } from "@/lib/clubs/ratingDisplay";
import { DmSpotlight } from "@/components/foreign/DmSpotlight";

// 동네별 단독 페이지 — 외국인 SEO 핵심 라우트.
// "Gangnam club booking", "Hongdae nightclub", "Itaewon club" 등
// 각 동네 키워드 검색에 정확히 매칭되도록 설계.

type AreaSlug = "gangnam" | "hongdae" | "itaewon" | "busan" | "apgujeong";

const AREA_CONFIG: Record<
  AreaSlug,
  {
    koreanArea: string;
    en: string;
    title: string;
    description: string;
    intro: string;
    vibe: string;
    topClubsNote: string;
    keywords: string[];
  }
> = {
  gangnam: {
    koreanArea: "강남",
    en: "Gangnam",
    title:
      "Gangnam Clubs 2026: Best Nightclubs for Foreigners & Table Prices",
    description:
      "Book Gangnam's best nightclubs and VIP lounges in Seoul. EDM clubs, hip-hop venues, Apgujeong & Cheongdam high-end lounges. Real prices, VIP tables, no broker, no Korean needed.",
    intro:
      "Gangnam is Seoul's upscale nightlife district, home to large EDM clubs, hip-hop venues, and Korea's top VIP lounges in Apgujeong and Cheongdam. NightFlow lets you book Gangnam club tables without speaking Korean — real prices, no broker.",
    vibe:
      "Gangnam clubs are known for high-energy EDM, polished crowds, and luxury bottle service. Through NightFlow, tables start at ₩1,400,000 per table at most clubs (DM SEOUL from ₩550,000). Apgujeong and Cheongdam host Seoul's most exclusive lounges with champagne service.",
    topClubsNote:
      "Top Gangnam clubs include Club ACE (Sinsa, formerly Race), Massive, Club Pop, Mirabaud, Core Lounge (Apgujeong, EDM), Club Arzu (Cheongdam, high-end), and DM Seoul (Apgujeong, hip-hop lounge).",
    keywords: [
      "Gangnam club",
      "Gangnam club booking",
      "Gangnam nightclub",
      "Gangnam VIP table",
      "Gangnam lounge",
      "Gangnam EDM club",
      "best Gangnam club",
      "Apgujeong lounge",
      "Apgujeong club",
      "Cheongdam lounge",
      "Sinsa club",
      "Club ACE Seoul",
      "Seoul VIP lounge",
      "Korea VIP table",
      "Seoul club booking",
      "Korea club booking",
      "Korean club",
      "Korean clubs",
      "Korean nightlife",
      "Korean nightclub",
      "Korean bar",
    ],
  },
  hongdae: {
    koreanArea: "홍대",
    en: "Hongdae",
    title:
      "Hongdae Clubs 2026: Best Nightclubs for Foreigners & Prices",
    description:
      "Book Hongdae's best hip-hop and K-pop nightclubs near Hongik University. Foreigner-friendly, English OK, real prices, no broker. Book with NightFlow and we request your table.",
    intro:
      "Hongdae is Seoul's hip-hop and K-pop nightlife district, packed with foreigner-friendly nightclubs near Hongik University. It's the easiest entry point for travelers — most clubs accept walk-ins, but VIP tables and guest access through NightFlow get you better seats, usually without the general queue.",
    vibe:
      "Hongdae clubs play hip-hop, K-pop, and EDM. Crowd is younger (20s), more international, and entry fees are typically ₩10,000–30,000 (free for ladies at many venues). Bar drinks ₩10,000–15,000. Way cheaper than Gangnam.",
    topClubsNote:
      "Top Hongdae clubs include Club Dokkaebi (premium hip-hop), Sabotage, Attention, Club Purple (hip-hop, beginner-friendly), NB2 (K-pop, hip-hop, K-pop tourist favorite), Awesome Red, and more.",
    keywords: [
      "Hongdae club",
      "Hongdae club booking",
      "Hongdae nightclub",
      "Hongdae nightlife",
      "Hongdae bar",
      "Hongdae hip hop club",
      "Hongdae K-pop club",
      "best Hongdae club",
      "Hongik University club",
      "Hongdae foreigner club",
      "Club Dokkaebi",
      "NB2 Seoul",
      "Seoul club booking",
      "Korea club booking",
      "Korean club",
      "Korean clubs",
      "Korean nightlife",
      "Korean nightclub",
      "Korean bar",
    ],
  },
  itaewon: {
    koreanArea: "이태원",
    en: "Itaewon",
    title:
      "Itaewon Club Booking 2026 — International Clubs, English-Friendly Nightlife (Seoul)",
    description:
      "Book Itaewon's best international nightclubs in Seoul. House, EDM, hip-hop, disco. English-friendly, foreign-friendly crowd. Real prices, VIP tables, no broker.",
    intro:
      "Itaewon is Seoul's international nightlife district with the highest concentration of foreign visitors. Music spans house, EDM, disco, R&B, and hip-hop. Most staff speak English, making it the easiest district for travelers who don't speak Korean.",
    vibe:
      "Itaewon clubs are international, smaller-scale, and music-focused (house, groove, R&B). Entry typically ₩30,000–40,000. Crowd is the most diverse in Seoul — locals, expats, tourists all mix here. Late-night vibe stretches into early morning.",
    topClubsNote:
      "Top Itaewon clubs include Soap Seoul (reopened 2026, house and groove), Cakeshop (legendary underground), and various international bars and clubs along Itaewon-ro.",
    keywords: [
      "Itaewon club",
      "Itaewon club booking",
      "Itaewon nightclub",
      "Itaewon nightlife",
      "Itaewon bar",
      "best Itaewon club",
      "Itaewon foreigner club",
      "Itaewon English club",
      "Soap Seoul",
      "Cakeshop Seoul",
      "Itaewon house club",
      "Seoul club booking",
      "Korea club booking",
      "Korean club",
      "Korean clubs",
      "Korean nightlife",
      "Korean nightclub",
      "Korean bar",
    ],
  },
  apgujeong: {
    koreanArea: "강남",
    en: "Apgujeong",
    title:
      "Apgujeong Lounge Booking 2026 — Cheongdam High-End VIP Lounges (Seoul)",
    description:
      "Book Apgujeong & Cheongdam high-end VIP lounges in Seoul. Champagne service, premium bottles, exclusive crowds. Real prices, no broker, no Korean needed.",
    intro:
      "Apgujeong and Cheongdam host Seoul's most exclusive VIP lounges. Champagne culture, premium bottle service, fashion-forward crowds. NightFlow makes Apgujeong lounge booking accessible to foreign travelers — book the same lounges Koreans book at the same prices.",
    vibe:
      "Apgujeong lounges are high-end, intimate, and curated. Tables start at ₩1,400,000 per table (DM SEOUL from ₩550,000). Crowd is upscale 20s–30s, often industry/fashion. Music spans EDM, hip-hop lounge, and house depending on the venue. Dress code is strict smart-casual minimum.",
    topClubsNote:
      "Top Apgujeong & Cheongdam lounges include Core Lounge (Apgujeong, EDM, opened 2026), Club Arzu (Cheongdam, high-end hip-hop), DM Seoul (Apgujeong, hip-hop lounge), and Lion (Cheongdam, ultra high-end celebrity venue).",
    keywords: [
      "Apgujeong lounge",
      "Apgujeong lounge booking",
      "Apgujeong club",
      "Cheongdam lounge",
      "Cheongdam club",
      "Cheongdam VIP",
      "Seoul VIP lounge",
      "Seoul champagne lounge",
      "Core Lounge Seoul",
      "Club Arzu",
      "DM Seoul",
      "Apgujeong high-end club",
      "Korea VIP lounge",
      "Korea club booking",
      "Korean club",
      "Korean clubs",
      "Korean nightlife",
      "Korean nightclub",
      "Korean bar",
    ],
  },
  busan: {
    koreanArea: "부산",
    en: "Busan",
    title:
      "Busan Club Booking 2026 — Haeundae, Seomyeon Nightclubs Guide (Korea)",
    description:
      "Book Busan's best nightclubs. Haeundae beach clubs, Seomyeon nightlife. Real prices, VIP tables, no broker. Korea's second-largest city nightlife made easy.",
    intro:
      "Busan is Korea's second-largest city, with a growing nightclub scene focused around Haeundae (beach area) and Seomyeon (downtown). Increasingly popular among travelers visiting Korea beyond Seoul.",
    vibe:
      "Busan clubs are more relaxed than Seoul — beach vibes in Haeundae, downtown energy in Seomyeon. Entry fees ₩15,000–30,000. Crowd is mostly local with some tourists during summer beach season.",
    topClubsNote:
      "Busan club scene is concentrated in Haeundae (beach front clubs, summer peak) and Seomyeon (year-round downtown nightlife).",
    keywords: [
      "Busan club",
      "Busan club booking",
      "Busan nightclub",
      "Busan nightlife",
      "Haeundae club",
      "Seomyeon club",
      "Busan beach club",
      "best Busan club",
      "Busan Haeundae nightlife",
      "Korea second city nightlife",
      "Busan VIP table",
      "Korea club booking",
      "Korean club",
      "Korean clubs",
      "Korean nightlife",
      "Korean nightclub",
      "Korean bar",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(AREA_CONFIG).map((area) => ({ area }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ area: string }>;
}): Promise<Metadata> {
  const { area } = await params;
  const config = AREA_CONFIG[area as AreaSlug];
  if (!config) return {};
  // 지역 가격표(AreaTablePrices)에 맞춘 랭킹 신호 — 지역 하한은 정적이라 조회 없이 넣는다
  const floor = bookingFloor(config.koreanArea);
  // 가격 문장을 앞에 — SERP 표시 폭(전각 ~78자) 안에 들어오게(크리틱 3차)
  const description = `Table bookings from ${wonCompact(floor, "en")} minimum spend per table — real menu prices, no broker fee. ${config.description}`;

  return {
    title: config.title,
    description,
    keywords: config.keywords,
    alternates: {
      canonical: `https://nightflow.kr/en/clubs/${area}`,
      languages: {
        "en-US": `https://nightflow.kr/en/clubs/${area}`,
        "zh-CN": `https://nightflow.kr/zh/clubs/${area}`,
        "zh-TW": `https://nightflow.kr/zh-tw/clubs/${area}`,
        "ja-JP": `https://nightflow.kr/ja/clubs/${area}`,
        "x-default": `https://nightflow.kr/en/clubs/${area}`,
      },
    },
    openGraph: {
      title: config.title,
      description,
      url: `https://nightflow.kr/en/clubs/${area}`,
      locale: "en_US",
      type: "website",
      images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
    },
  };
}

export default async function EnClubsAreaPage({
  params,
}: {
  params: Promise<{ area: string }>;
}) {
  const { area } = await params;
  const config = AREA_CONFIG[area as AreaSlug];
  if (!config) notFound();

  const supabase = await createClient();
  const { data: clubs } = await supabase
    .from("clubs")
    .select(
      "id, name, name_en, area, address, thumbnail_url, drink_menu_url, drink_menu_updated_at, drink_menu_urls, floor_plan_url, floor_plan_urls, operating_hours, entry_fee_detail, google_rating, google_review_count, instagram, dresscode, tags, google_reviews, featured_rank, tagline_ko, tagline_en, tagline_ja, tagline_zh, tagline_zh_tw, foreign_booking_agreed, area_pick, pick_reason_ko, pick_reason_en, pick_reason_ja, pick_reason_zh, pick_reason_zh_tw, partners:club_partners(md_id)"
    )
    .is("deleted_at", null)
    .not("name", "ilike", "%운영자%")
    .eq("is_test", false)
    .eq("hidden_from_guide", false)
    .eq("area", config.koreanArea)
    .order("google_review_count", { ascending: false, nullsFirst: false });

  const menuIds = await fetchMenuClubIds(supabase);
  const clubList = (clubs ?? []).map((c) => ({
    ...c,
    // 숨김 대상(연락처 홍보·날짜만) 제거 — reviewI18n
    google_reviews: shownReviews(localizeReviews(c.google_reviews, "en")),
    has_md: (c.partners?.length ?? 0) > 0,
    agreed: !!c.foreign_booking_agreed,
    // 주대까지 있어야 실제로 예약을 잡아줄 수 있다 — 배지·정렬의 기준.
    has_menu: menuIds.has(c.id),
  }));
  const clubCount = clubList.length;

  // 지역 가격 비교 표(2026-09-10) — 예약 가능한 클럽만, 한 쿼리. 지역당 최대 10곳이라 1,000행 안전.
  const bookableClubs = clubList.filter((c) => isBookable({ name: c.name, has_md: c.has_md, agreed: c.agreed, has_menu: c.has_menu }));
  const [areaPricing, fxSnapshot] = await Promise.all([
    fetchTablePricing(supabase, bookableClubs.map((c) => c.id)),
    getKrwRates(),
  ]);
  const priceRows = bookableClubs
    .filter((c) => c.name_en?.trim())
    .map((c) => ({
      id: c.id,
      name: c.name_en!.trim(),
      href: `/en/clubs/${area}/${clubSlug(c.name_en!)}`,
      bookHref: `/flags/new?lang=en&area=${encodeURIComponent(c.area)}&club=${c.id}`,
      areaKo: c.area,
      rating: c.google_rating,
      reviewCount: c.google_review_count,
      pricing: areaPricing.get(c.id),
    }));

  // Schema.org — Place + ItemList (Google: 별점·리스트 노출)
  // 외국인이 "Hongdae clubs" 검색 시 클럽 목록 카드로 노출.
  // 지역별 FAQ 조합 키. AREA_CONFIG 슬러그 중 MarketArea에 없는 것(예: 부산 외 지방)은 공통 세트로.
  const marketArea = (["gangnam", "hongdae", "itaewon", "apgujeong", "busan"] as const).includes(area as MarketArea) ? (area as MarketArea) : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      marketFaqJsonLd("en", marketArea, config.en, `https://nightflow.kr/en/clubs/${area}`),
      {
        "@type": "ItemList",
        "@id": `https://nightflow.kr/en/clubs/${area}/#itemlist`,
        name: `${config.en} Clubs — Seoul Club Booking`,
        description: config.intro,
        numberOfItems: clubCount,
        // 전체를 싣는다(예전엔 상위 10개만) — 홍대 30곳 중 20곳이 구조화 데이터에서 빠져 있었음.
        // name은 영문명, url은 영어 클럽 페이지로 — 한국어 페이지를 가리키면 영어 검색 결과에서
        // 한국어 제목이 노출돼 클릭률이 떨어진다.
        itemListElement: clubList.map((c, i) => {
          const nameEn = c.name_en?.trim();
          const slug = nameEn ? clubSlug(nameEn) : null;
          return {
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "NightClub",
              name: nameEn || c.name,
              alternateName: nameEn ? c.name : undefined,
              address: c.address
                ? { "@type": "PostalAddress", addressLocality: config.en, addressCountry: "KR" }
                : undefined,
              aggregateRating: isRatingShown(c.google_rating)
                ? {
                    "@type": "AggregateRating",
                    ratingValue: c.google_rating,
                    reviewCount: c.google_review_count ?? 1,
                  }
                : undefined,
              url: slug
                ? `https://nightflow.kr/en/clubs/${area}/${slug}`
                : `https://nightflow.kr/clubs/${c.id}`,
            },
          };
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "NightFlow",
            item: "https://nightflow.kr/en",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Seoul Clubs",
            item: "https://nightflow.kr/en/clubs",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: `${config.en} Clubs`,
            item: `https://nightflow.kr/en/clubs/${area}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="sr-only">
        <h1>
          {config.en} Club Booking — {clubCount} Nightclubs in {config.en},
          Seoul ({config.koreanArea})
        </h1>
        <p>{config.intro}</p>

        <h2>{config.en} Nightlife Vibe &amp; Prices</h2>
        <p>{config.vibe}</p>

        <h2>Top {config.en} Clubs</h2>
        <p>{config.topClubsNote}</p>

        {/* 클럽 개별 페이지로 가는 크롤 경로. 예전엔 평문이라 링크가 없었고 30개로 잘려 있었음 —
            링크가 없으면 개별 페이지가 sitemap에만 존재하는 고아가 된다. */}
        <h2>All {config.en} Clubs on NightFlow ({clubCount})</h2>
        <ul>
          {clubList.map((c) => {
            const nameEn = c.name_en?.trim();
            const slug = nameEn ? clubSlug(nameEn) : null;
            const label = `${nameEn || c.name} — ${config.en} club${isRatingShown(c.google_rating) ? ` (${c.google_rating}★)` : ""}`;
            return (
              <li key={c.id}>
                {slug ? (
                  <Link href={`/en/clubs/${area}/${slug}`}>{label}</Link>
                ) : (
                  label
                )}
              </li>
            );
          })}
        </ul>

        <h2>How to Book a {config.en} Club Through NightFlow</h2>
        <p>
          Pick your {config.en} club (or just tell us your vibe) — date, party
          size, and budget. We contact the club directly and request the best
          table for your budget — real price, no broker markup. No Korean
          required, no broker fees, no deposit. You pay the {config.en} Korean
          club directly when you arrive — same prices Koreans pay, no tourist
          tax. NightFlow makes {config.en} Korean nightlife accessible to
          foreign travelers and English speakers.
        </p>

        <h2>Why Book {config.en} Clubs Through NightFlow</h2>
        <ul>
          <li>
            English-friendly — we contact {config.en} clubs directly on your
            behalf, no need to speak Korean.
          </li>
          <li>
            Real prices — the same price Koreans pay, no broker markup.
          </li>
          <li>
            VIP table access at {config.en} clubs — bottle service, prime
            seating, usually no general queue.
          </li>
          <li>
            Zero platform fee — you pay the {config.en} club directly.
          </li>
          <li>
            Free to request, no deposit. Cancel anytime if plans change.
          </li>
        </ul>
      </div>
      {/* 시즌 진입점(할로윈 등) — 노출 창 밖이면 null */}
      <SeasonalBanner lang="en" areaSlug={area} />
      <ClubsClient clubs={clubList} lang="en" areaProfile={<AreaProfile slug={area} lang="en" />} afterHowItWorks={area === "gangnam" ? <GangnamPickCards lang="en" rates={fxSnapshot.rates} /> : undefined} areaSlug={area} areaName={config.en} />

      {/* 지역 단위 가격 비교 — "itaewon bottle service price"류 클럽명 없는 가격 검색의 랜딩.
          숫자는 클럽 상세·폼과 같은 tablePricing 규칙. */}
      <AreaTablePrices lang="en" areaLabel={config.en} rows={priceRows} rates={fxSnapshot.rates} />

      {/* 나라별 검색 특성 FAQ(顔審査·被擋·门票·face control) — 지역명 넣어 렌더. 스키마는 위 @graph. */}
      <div className="px-4 py-6 max-w-2xl mx-auto">
        <MarketFaq lang="en" area={marketArea} areaLabel={config.en} />
      </div>

      {/* 클럽별 상세 페이지 인덱스 — 눈에 보이는 내부 링크.
          숨은(sr-only) 링크만으로는 크롤러가 가중치를 낮게 보고, 유저에게도
          "각 클럽의 영업시간·입장료 페이지가 따로 있다"는 발견 경로가 된다. */}
      <nav className="max-w-lg lg:max-w-[1000px] mx-auto px-4 lg:px-8 pb-10 pt-2 lg:pt-8">
        <h2 className="text-[15px] font-black text-foreground mb-2">
          {config.en} clubs — hours, entry fee & reviews
        </h2>
        <div className="flex flex-wrap gap-2">
          {clubList.map((c) => {
            const nameEn = c.name_en?.trim();
            const slug = nameEn ? clubSlug(nameEn) : null;
            if (!slug) return null;
            return (
              <Link
                key={c.id}
                href={`/en/clubs/${area}/${slug}`}
                className="px-3 py-1.5 rounded-full bg-muted border border-border text-[13px] font-bold text-foreground hover:text-brand-amber transition-colors"
              >
                {nameEn}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* 영어 블로그 글 — 이 지역(서울 동네면 서울 글, 부산이면 부산 글)로 가는 내부 링크(2026-10-04) */}
      {(() => {
        const city = area === "busan" ? "Busan" : "Seoul";
        const guides = listEnBlogPosts().filter((p) => p.area === city);
        if (!guides.length) return null;
        return (
          <nav className="max-w-lg lg:max-w-[1000px] mx-auto px-4 lg:px-8 pb-12">
            <h2 className="text-[15px] font-black text-foreground mb-2">{city} guides</h2>
            <ul className="space-y-1.5 text-[14px]">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/en/blog/${g.slug}`} className="text-muted-foreground hover:text-brand-amber underline underline-offset-2">
                    {g.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        );
      })()}
      {config.koreanArea === "강남" && <DmSpotlight lang="en" placement="gangnam_club_list" />}
    </>
  );
}
