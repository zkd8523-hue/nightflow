import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchMenuClubIds, isBookable } from "@/lib/clubs/bookable";
import { fetchTablePricing, bookingFloor, wonCompact } from "@/lib/clubs/tablePricing";
import { getKrwRates } from "@/lib/utils/currency";
import { AreaTablePrices } from "@/components/foreign/AreaTablePrices";
import { MarketFaq, marketFaqJsonLd, type MarketArea } from "@/components/foreign/MarketFaq";
import { SeasonalBanner } from "@/components/foreign/SeasonalBanner";
import { GangnamPickCards } from "@/components/foreign/GangnamPickCards";
import { AreaProfile } from "@/components/foreign/AreaProfile";
import { ClubsClient } from "../../../en/clubs/ClubsClient";
import { clubSlug } from "@/lib/clubs/slug";
import { localizeReviews } from "@/lib/clubs/reviewI18n";
import { isRatingShown, shownReviews } from "@/lib/clubs/ratingDisplay";
import { DmSpotlight } from "@/components/foreign/DmSpotlight";

type AreaSlug = "gangnam" | "hongdae" | "itaewon" | "busan" | "apgujeong";

const AREA_CONFIG: Record<
  AreaSlug,
  {
    koreanArea: string;
    zh: string;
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
    zh: "江南",
    title:
      "江南夜店预订 2026 — VIP 包间、狎鸥亭 & 清潭包间 (首尔)",
    description:
      "首尔江南最佳夜店和 VIP 包间预订。EDM 夜店、嘻哈、狎鸥亭 & 清潭高端包间。真实价格，VIP 包间，无中介，无需韩语。",
    intro:
      "江南是首尔的高端夜生活区，云集大型 EDM 夜店、嘻哈场所以及狎鸥亭、清潭的韩国顶级 VIP 包间。NightFlow 让您无需韩语即可预订江南夜店包间 — 真实价格，无中介。",
    vibe:
      "江南夜店以高能 EDM、时尚人群和奢华瓶装服务著称。通过 NightFlow 预订，多数夜店每桌 ₩1,400,000 起（DM SEOUL ₩550,000 起）。狎鸥亭和清潭云集首尔最独家的包间，提供香槟服务。",
    topClubsNote:
      "江南顶级夜店包括 Club ACE (新沙，原 Race)、Massive、Club Pop、Mirabaud、Core Lounge (狎鸥亭 EDM)、Club Arzu (清潭高端) 和 DM Seoul (狎鸥亭嘻哈包间)。",
    keywords: [
      "江南夜店",
      "江南夜店预订",
      "江南VIP包间",
      "江南包间",
      "江南EDM夜店",
      "韩国最好的江南夜店",
      "狎鸥亭包间",
      "狎鸥亭夜店",
      "清潭包间",
      "新沙夜店",
      "Club ACE 首尔",
      "首尔VIP包间",
      "韩国VIP包间",
      "首尔夜店预订",
      "韩国夜店预订",
      "Gangnam",
      "Gangnam club",
      "Gangnam Seoul",
      "Gangnam 夜店",
    ],
  },
  hongdae: {
    koreanArea: "홍대",
    zh: "弘大",
    title:
      "弘大夜店预订 2026 — 嘻哈、K-POP & 外国人友好 (首尔)",
    description:
      "首尔弘大最佳嘻哈和 K-POP 夜店预订，靠近弘益大学。外国人友好，英文 OK，真实价格，无中介。提交请求后，NightFlow 直接联系夜店为您申请座位。",
    intro:
      "弘大是首尔的嘻哈和 K-POP 夜生活区，云集靠近弘益大学的外国人友好夜店。这是旅客最容易入门的地区 — 大多数夜店接受 walk-in，但通过 NightFlow 预订 VIP 包间和 guest list 可获得更好的座位，通常不用排一般的队。",
    vibe:
      "弘大夜店主打嘻哈、K-POP 和 EDM。人群偏年轻 (20 出头)，国际化程度高，入场费通常 ₩10,000–30,000 (女性多数场所免费)。酒吧饮品 ₩10,000–15,000。比江南便宜很多。",
    topClubsNote:
      "弘大顶级夜店包括 Club Dokkaebi (高端嘻哈)、Sabotage、Attention、Club Purple (嘻哈，新手友好)、NB2 (K-POP，K-POP 旅客最爱)、Awesome Red 等。",
    keywords: [
      "弘大夜店",
      "弘大夜店预订",
      "弘大酒吧",
      "弘大嘻哈夜店",
      "弘大K-POP夜店",
      "弘大派对",
      "韩国最好的弘大夜店",
      "弘益大学夜店",
      "弘大外国人夜店",
      "Club Dokkaebi",
      "NB2 首尔",
      "首尔夜店预订",
      "韩国夜店预订",
      "Hongdae",
      "Hongdae club",
      "Hongdae Seoul",
      "Hongdae 夜店",
    ],
  },
  itaewon: {
    koreanArea: "이태원",
    zh: "梨泰院",
    title:
      "梨泰院夜店预订 2026 — 国际化、英语友好夜生活 (首尔)",
    description:
      "首尔梨泰院最佳国际化夜店预订。House、EDM、嘻哈、Disco。英语友好，外国人友好的人群。真实价格，VIP 包间，无中介。",
    intro:
      "梨泰院是首尔的国际化夜生活区，外国旅客比例最高。音乐风格涵盖 House、EDM、Disco、R&B 和嘻哈。大多数员工会说英语，对不会韩语的旅客最为友好。",
    vibe:
      "梨泰院夜店国际化、规模较小，以音乐为重点 (House、Groove、R&B)。入场费通常 ₩30,000–40,000。人群是首尔最多元化的 — 本地人、外籍人士、旅客都在这里相聚。夜晚气氛延续到清晨。",
    topClubsNote:
      "梨泰院顶级夜店包括 Soap Seoul (2026 年重开，House 和 Groove 音乐)、Cakeshop (传奇地下场所) 以及梨泰院路上的各种国际酒吧和夜店。",
    keywords: [
      "梨泰院夜店",
      "梨泰院夜店预订",
      "梨泰院酒吧",
      "梨泰院夜生活",
      "梨泰院外国人夜店",
      "梨泰院英语夜店",
      "Soap Seoul",
      "Cakeshop 首尔",
      "梨泰院House夜店",
      "首尔夜店预订",
      "韩国夜店预订",
      "Itaewon",
      "Itaewon club",
      "Itaewon Seoul",
      "Itaewon 夜店",
    ],
  },
  apgujeong: {
    koreanArea: "강남",
    zh: "狎鸥亭",
    title:
      "狎鸥亭包间预订 2026 — 清潭高端 VIP 包间 (首尔)",
    description:
      "预订首尔狎鸥亭 & 清潭高端 VIP 包间。香槟服务、高端套餐、独家人群。真实价格，无中介，无需韩语。",
    intro:
      "狎鸥亭和清潭云集首尔最独家的 VIP 包间。香槟文化、高端瓶装服务、时尚人群。NightFlow 让外国旅客无需韩国本地朋友即可预订狎鸥亭顶级包间 — 韩国本地人的价格，韩国本地人的服务。",
    vibe:
      "狎鸥亭包间高端、私密、精选。每桌 ₩1,400,000 起（DM SEOUL ₩550,000 起）。人群是高端 20–30 多岁，常见时尚/演艺圈人士。音乐根据场所不同涵盖 EDM、嘻哈包间和 House。着装要求严格的 smart-casual 起步。",
    topClubsNote:
      "狎鸥亭 & 清潭顶级包间包括 Core Lounge (狎鸥亭 EDM，2026 年开业)、Club Arzu (清潭高端嘻哈)、DM Seoul (狎鸥亭嘻哈包间)、Lion (清潭超高端明星场所)。",
    keywords: [
      "狎鸥亭包间",
      "狎鸥亭包间预订",
      "狎鸥亭夜店",
      "清潭包间",
      "清潭夜店",
      "清潭VIP",
      "首尔VIP包间",
      "首尔香槟包间",
      "Core Lounge 首尔",
      "Club Arzu",
      "DM Seoul",
      "狎鸥亭高端夜店",
      "韩国VIP包间",
      "韩国夜店预订",
      "Apgujeong",
      "Apgujeong club",
      "Cheongdam",
      "Apgujeong 夜店",
    ],
  },
  busan: {
    koreanArea: "부산",
    zh: "釜山",
    title:
      "釜山夜店预订 2026 — 海云台、西面夜生活指南 (韩国)",
    description:
      "预订釜山最佳夜店。海云台海滩夜店、西面市区夜生活。真实价格，VIP 包间，无中介。韩国第二大城市的夜生活轻松搞定。",
    intro:
      "釜山是韩国第二大城市，夜生活蓬勃发展，主要集中在海云台 (海滩区) 和西面 (市中心)。在游览首尔以外的韩国时越来越受旅客欢迎。",
    vibe:
      "釜山夜店比首尔更轻松 — 海云台是海滩氛围，西面是市中心活力。入场费 ₩15,000–30,000。人群主要是本地人，夏季海滩季节会有一些游客。",
    topClubsNote:
      "釜山夜店场景集中在海云台 (海滩前夜店，夏季高峰) 和西面 (全年市区夜生活)。",
    keywords: [
      "釜山夜店",
      "釜山夜店预订",
      "釜山夜生活",
      "海云台夜店",
      "西面夜店",
      "釜山海滩夜店",
      "韩国最好的釜山夜店",
      "釜山海云台夜生活",
      "韩国第二大城市夜生活",
      "釜山VIP包间",
      "韩国夜店预订",
      "Busan",
      "Busan club",
      "Busan Korea",
      "Busan 夜店",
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
  const description = `卡座预订每桌最低消费${wonCompact(floor, "zh")}起，真实酒单价格，无中介费。${config.description}`;

  return {
    title: config.title,
    description,
    keywords: config.keywords,
    alternates: {
      canonical: `https://nightflow.kr/zh/clubs/${area}`,
      languages: {
        "en-US": `https://nightflow.kr/en/clubs/${area}`,
        "zh-CN": `https://nightflow.kr/zh/clubs/${area}`,
        "zh-Hans": `https://nightflow.kr/zh/clubs/${area}`,
        "zh-TW": `https://nightflow.kr/zh-tw/clubs/${area}`,
        "zh-HK": `https://nightflow.kr/zh-tw/clubs/${area}`,
        "zh-Hant": `https://nightflow.kr/zh-tw/clubs/${area}`,
        "ja-JP": `https://nightflow.kr/ja/clubs/${area}`,
        "x-default": `https://nightflow.kr/en/clubs/${area}`,
      },
    },
    openGraph: {
      title: config.title,
      description,
      url: `https://nightflow.kr/zh/clubs/${area}`,
      locale: "zh_CN",
      type: "website",
      images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
    },
  };
}

export default async function ZhClubsAreaPage({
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
    // 번역문으로 치환, 번역 없는 리뷰는 뺀다(reviewI18n)
    google_reviews: shownReviews(localizeReviews(c.google_reviews, "zh")),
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
      href: `/zh/clubs/${area}/${clubSlug(c.name_en!)}`,
      bookHref: `/flags/new?lang=zh&area=${encodeURIComponent(c.area)}&club=${c.id}`,
      areaKo: c.area,
      rating: c.google_rating,
      reviewCount: c.google_review_count,
      pricing: areaPricing.get(c.id),
    }));

  // Schema.org — Place + ItemList (Google: 별점·리스트 노출). en 버전(clubs/[area]/page.tsx)엔
  // 있는데 ja/zh/zh-tw엔 통째로 빠져 있었다 — 콘텐츠는 동일하게 현지화됐는데 구조화 데이터만
  // en 전용이라, 검색결과 리치 스니펫이 3개 언어에서 안 뜨는 격차였다.
  // 지역별 FAQ 조합 키. AREA_CONFIG 슬러그 중 MarketArea에 없는 것(예: 부산 외 지방)은 공통 세트로.
  const marketArea = (["gangnam", "hongdae", "itaewon", "apgujeong", "busan"] as const).includes(area as MarketArea) ? (area as MarketArea) : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      marketFaqJsonLd("zh", marketArea, config.zh, `https://nightflow.kr/zh/clubs/${area}`),
      {
        "@type": "ItemList",
        "@id": `https://nightflow.kr/zh/clubs/${area}/#itemlist`,
        name: `${config.zh}夜店 — 首尔夜店预订`,
        description: config.intro,
        numberOfItems: clubCount,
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
                ? { "@type": "PostalAddress", addressLocality: area.charAt(0).toUpperCase() + area.slice(1), addressCountry: "KR" }
                : undefined,
              aggregateRating: isRatingShown(c.google_rating)
                ? {
                    "@type": "AggregateRating",
                    ratingValue: c.google_rating,
                    reviewCount: c.google_review_count ?? 1,
                  }
                : undefined,
              url: slug
                ? `https://nightflow.kr/zh/clubs/${area}/${slug}`
                : `https://nightflow.kr/clubs/${c.id}`,
            },
          };
        }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/zh" },
          { "@type": "ListItem", position: 2, name: "首尔夜店", item: "https://nightflow.kr/zh/clubs" },
          {
            "@type": "ListItem",
            position: 3,
            name: `${config.zh}夜店`,
            item: `https://nightflow.kr/zh/clubs/${area}`,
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
          {config.zh}夜店预订 — 首尔 {config.zh} {clubCount} 家夜店 ({config.koreanArea})
        </h1>
        <p>{config.intro}</p>

        <h2>{config.zh}夜生活氛围 &amp; 价格</h2>
        <p>{config.vibe}</p>

        <h2>{config.zh}顶级夜店</h2>
        <p>{config.topClubsNote}</p>

        <h2>NightFlow 上的所有 {config.zh} 夜店 ({clubCount})</h2>
        <ul>
          {clubList.map((c) => {
            const nameEn = c.name_en?.trim();
            const slug = nameEn ? clubSlug(nameEn) : null;
            const label = `${nameEn || c.name} — ${config.zh}夜店${isRatingShown(c.google_rating) ? ` (${c.google_rating}★)` : ""}`;
            return (
              <li key={c.id}>
                {slug ? <Link href={`/zh/clubs/${area}/${slug}`}>{label}</Link> : label}
              </li>
            );
          })}
        </ul>

        <h2>如何通过 NightFlow 预订 {config.zh} 夜店</h2>
        <p>
          选好想去的{config.zh}夜店(或者只告诉我们预算和喜好)，填写日期、人数和预算。NightFlow 会直接联系{config.zh}夜店，为您申请预算内最好的座位 — 真实价格，无中介加价。无需韩语，无中介费，无押金。到场后直接付款给夜店。
        </p>

        <h2>为什么通过 NightFlow 预订 {config.zh} 夜店</h2>
        <ul>
          <li>英语/中文友好 — NightFlow 直接为您联系{config.zh}夜店。</li>
          <li>真实价格 — 价格透明公开，无中介加价。</li>
          <li>{config.zh}夜店 VIP 包间 — 瓶装服务、黄金座位，通常不用排一般的队。</li>
          <li>零平台费 — 直接付款给 {config.zh} 夜店。</li>
          <li>提交请求免费，无需押金。计划变更可随时取消。</li>
        </ul>
      </div>
      {/* 시즌 진입점(할로윈 등) — 노출 창 밖이면 null */}
      <SeasonalBanner lang="zh" areaSlug={area} />
      <ClubsClient clubs={clubList} lang="zh" areaProfile={<AreaProfile slug={area} lang="zh" />} afterHowItWorks={area === "gangnam" ? <GangnamPickCards lang="zh" rates={fxSnapshot.rates} /> : undefined} areaSlug={area} areaName={config.zh} />

      {/* 지역 단위 가격 비교 — "itaewon bottle service price"류 클럽명 없는 가격 검색의 랜딩.
          숫자는 클럽 상세·폼과 같은 tablePricing 규칙. */}
      <AreaTablePrices lang="zh" areaLabel={config.zh} rows={priceRows} rates={fxSnapshot.rates} />

      {/* 나라별 검색 특성 FAQ(顔審査·被擋·门票·face control) — 지역명 넣어 렌더. 스키마는 위 @graph. */}
      <div className="px-4 py-6 max-w-2xl mx-auto">
        <MarketFaq lang="zh" area={marketArea} areaLabel={config.zh} />
      </div>

      <nav className="max-w-lg lg:max-w-[1000px] mx-auto px-4 lg:px-8 pb-10 pt-2 lg:pt-8">
        <h2 className="text-[15px] font-black text-foreground mb-2">
          {config.zh}夜店 — 营业时间・入场费・点评
        </h2>
        <div className="flex flex-wrap gap-2">
          {clubList.map((c) => {
            const nameEn = c.name_en?.trim();
            const slug = nameEn ? clubSlug(nameEn) : null;
            if (!slug) return null;
            return (
              <Link
                key={c.id}
                href={`/zh/clubs/${area}/${slug}`}
                className="px-3 py-1.5 rounded-full bg-muted border border-border text-[13px] font-bold text-foreground hover:text-brand-amber transition-colors"
              >
                {nameEn}
              </Link>
            );
          })}
        </div>
      </nav>
      {config.koreanArea === "강남" && <DmSpotlight lang="zh" placement="gangnam_club_list" />}
    </>
  );
}
