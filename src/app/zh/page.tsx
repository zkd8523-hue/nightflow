import type { Metadata } from "next";
import { createServerClient } from "@supabase/ssr";
import { hideTestData } from "@/lib/utils/testData";
import { EnHomeClient, type RecentBooking } from "../en/EnHomeClient";
import { orderForeignHome } from "@/lib/clubs/foreignSort";
import { fetchMenuClubIds } from "@/lib/clubs/bookable";
import { localizeReviews } from "@/lib/clubs/reviewI18n";
import { shownReviews } from "@/lib/clubs/ratingDisplay";

export const revalidate = 30;

export const metadata: Metadata = {
  title: {
    absolute:
      "韩国夜店预订 — 江南·弘大·梨泰院 VIP 包间 (NightFlow 首尔)",
  },
  description:
    "首尔最佳夜店预订 — 江南·弘大·梨泰院·狎鸥亭。真实价格，VIP 包间，无中介，无需韩语。选好夜店，我们直接为您预订。轻松搞定韩国夜生活。",
  keywords: [
    // 韩国 country-level
    "韩国夜店",
    "韩国夜店预订",
    "韩国夜生活",
    "韩国夜场",
    "韩国酒吧",
    "韩国包间预订",
    "韩国VIP桌",
    // 首尔 city-level
    "首尔夜店",
    "首尔夜店预订",
    "首尔夜生活",
    "首尔夜场",
    "首尔VIP桌",
    "首尔包间",
    "首尔派对",
    // 江南
    "江南夜店",
    "江南夜店预订",
    "江南VIP桌",
    "江南夜生活",
    "江南包间",
    // 弘大
    "弘大夜店",
    "弘大夜店预订",
    "弘大派对",
    "弘大酒吧",
    // 梨泰院
    "梨泰院夜店",
    "梨泰院夜生活",
    "梨泰院酒吧",
    // 狎鸥亭/清潭
    "狎鸥亭夜店",
    "清潭夜店",
    "狎鸥亭包间",
    // 釜山
    "釜山夜店",
    "釜山夜生活",
    // 推荐
    "韩国最好的夜店",
    "首尔最好的夜店",
    "韩国夜店推荐",
    "首尔夜店推荐",
    "首尔旅游夜店",
    "韩国旅游夜生活",
    // K-POP
    "韩国K-POP夜店",
    "首尔K-POP夜店",
    // Brand
    "NightFlow",
    "NightFlow 韩国",
    "NightFlow 首尔",
  ],
  alternates: {
    canonical: "https://nightflow.kr/zh",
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
    title: "韩国夜店预订 — NightFlow 首尔",
    description:
      "首尔最佳夜店预订 — 江南·弘大·梨泰院。真实价格，VIP 包间，无中介，无需韩语。",
    url: "https://nightflow.kr/zh",
    siteName: "NightFlow",
    locale: "zh_CN",
    type: "website",
    images: [
      {
        url: "/og-image-v2.png",
        width: 1200,
        height: 630,
        alt: "NightFlow — 韩国夜店预订",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "韩国夜店预订 — NightFlow 首尔",
    description: "首尔最佳夜店预订 — 江南·弘大·梨泰院。无中介，无需韩语。",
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

export default async function ZhHomePage() {
  const supabase = createAnonClient();
  const nowIso = new Date().toISOString();

  const { data: puzzlesRaw } = await hideTestData(
    supabase
      .from("puzzles")
      .select(
        "id, area, event_date, budget_per_person, total_budget, target_count, current_count, target_male, target_female, status, gender_pref, notes, leader:public_user_profiles!puzzles_leader_id_fkey!inner(id, display_name, country_code, is_test)"
      )
      .in("status", ["open", "selecting"])
      .gt("expires_at", nowIso)
      .order("created_at", { ascending: false })
      .limit(30),
    "users"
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

  // 강남·홍대 클럽 (지역 섹션 "Spots competing for you"용) — /en 홈과 동일 로직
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
  // 히어로 신뢰 문구용 — /en과 동일(Migration 638·664). 예전엔 이 세 언어에만 빠져 있었다.
  const { data: openRequestCount } = await supabase.rpc("count_open_foreign_requests");
  const { data: recentBookingsRaw } = await supabase.rpc("recent_foreign_bookings", { p_limit: 3 });
  const recentBookings = (recentBookingsRaw ?? []) as RecentBooking[];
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
        // 번역문으로 치환, 번역 없는 리뷰는 뺀다(reviewI18n)
        google_reviews: shownReviews(localizeReviews(c.google_reviews, "zh")),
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

  // Schema.org JSON-LD — 中国/华语区搜索结果中的丰富展示
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://nightflow.kr/#organization",
        name: "NightFlow",
        alternateName: ["나플"],
        url: "https://nightflow.kr/zh",
        logo: "https://nightflow.kr/og-flag-square.png",
        description:
          "韩国夜店预订平台，专为外国旅客打造。轻松预订首尔江南·弘大·梨泰院顶级夜店的 VIP 包间，无需韩语。",
        sameAs: ["https://www.instagram.com/nightflow.kr/"],
        areaServed: { "@type": "Country", name: "South Korea" },
      },
      {
        "@type": "WebSite",
        "@id": "https://nightflow.kr/zh/#website",
        url: "https://nightflow.kr/zh",
        name: "NightFlow — 韩国夜店预订",
        inLanguage: "zh-CN",
        publisher: { "@id": "https://nightflow.kr/#organization" },
      },
      {
        "@type": "Service",
        "@id": "https://nightflow.kr/zh/#service",
        name: "首尔夜店预订服务",
        provider: { "@id": "https://nightflow.kr/#organization" },
        areaServed: [
          { "@type": "City", name: "首尔" },
          { "@type": "City", name: "釜山" },
        ],
        description:
          "首尔顶级夜店 VIP 包间预订（江南·弘大·梨泰院·狎鸥亭）。无需韩语，真实价格，无中介。",
        serviceType: "Club Reservation",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* SEO 用 SSR sr-only 内容 — Google·百度等搜索引擎可读取 */}
      <div className="sr-only">
        <h2>
          韩国夜店预订 — 江南·弘大·梨泰院 VIP 包间 (NightFlow 首尔)
        </h2>
        <p>
          NightFlow 是专为外国旅客打造的韩国夜店预订平台。无需韩语，即可轻松预订首尔江南、弘大、梨泰院、狎鸥亭的顶级夜店 VIP 包间。真实价格，无中介，无隐藏费用。选好想去的夜店（或者只告诉我们您的预算和喜好），NightFlow 会直接联系夜店为您申请桌位。轻松享受韩国夜生活，无论是 K-POP 夜店、酒吧、嘻哈夜店还是高端 VIP 包间，NightFlow 全程中文线上沟通（夜店现场工作人员以韩语为主）。
        </p>

        <h2>弘大夜店预订 — 嘻哈 &amp; 外国人友好</h2>
        <p>
          弘大是首尔的嘻哈夜店区，靠近弘益大学，外国旅客友好。代表性夜店包括 Club Dokkaebi (高端嘻哈)、Sabotage、Attention、Club Purple、NB2 (K-POP 嘻哈)、Awesome Red。弘大夜店是旅客最容易入门的选择 — 大多数夜店接受 walk-in，但通过 NightFlow 预订 VIP 包间可获得更好的座位，通常不用排一般的队。
        </p>

        <h2>江南夜店预订 — 大型 EDM &amp; VIP 包间</h2>
        <p>
          江南是首尔的高端夜店区，云集大型 EDM 夜店和奢华包房。代表性夜店包括 Club ACE (新沙，原 Race)、Massive、Club Pop、Mirabaud。江南夜店通常需要预订 VIP 包间 — 每桌 ₩1,400,000 起（DM SEOUL ₩550,000 起）。包瓶服务、EDM 黄金座位、私密 VIP 包房 — 通过 NightFlow 全程无需韩语即可预订。
        </p>

        <h2>梨泰院夜店预订 — 国际化 &amp; 英语友好</h2>
        <p>
          梨泰院是首尔国际化夜生活区，外国旅客比例最高。英语友好的梨泰院夜店包括 Soap Seoul (2026 年重开，House 和 Groove 音乐)、Cakeshop 等。梨泰院夜店在旅客中尤其受欢迎，因为大部分员工会说英语，音乐风格涵盖 House、EDM、Disco、R&amp;B、嘻哈。
        </p>

        <h2>狎鸥亭 &amp; 清潭 VIP 包间</h2>
        <p>
          狎鸥亭和清潭云集首尔最高端的 VIP 包间，提供香槟服务和高端套餐。代表性场所包括 Core Lounge (EDM，2026 年开业)、Club Arzu (高端)、DM Seoul (嘻哈包间)。每桌 ₩1,400,000 起（DM SEOUL ₩550,000 起）。NightFlow 让外国旅客无需韩国本地朋友即可预订 VIP 包间。
        </p>

        <h2>NightFlow 韩国夜店预订流程</h2>
        <p>
          选好想去的夜店 — 江南 Club ACE、弘大 Club Dokkaebi、梨泰院 Soap Seoul、狎鸥亭 Core Lounge 等 — 填写日期、人数、预算即可。不确定去哪家？告诉我们您的喜好，我们来推荐。NightFlow 会直接联系夜店，为您申请最适合预算的桌位。无需韩语，无需 MD 联系人，无中介费。
        </p>

        <h2>首尔夜生活实时动态</h2>
        <p>
          目前有 {flagCount} 位旅客正在计划首尔（江南、弘大、梨泰院、狎鸥亭）的夜生活。选好夜店，我们直接为您预订 — 大多数请求一天内就有回复。
        </p>

        <h2>通过 NightFlow 预订韩国夜店的优势</h2>
        <ul>
          <li>
            无需韩语 — 我们用韩语联系江南、弘大、梨泰院的夜店，再用中文/英文在线回复您。
          </li>
          <li>
            真实价格 — 无中介加价，无隐藏费用。
          </li>
          <li>
            申请预算内最好的桌位 — 瓶装服务、黄金位置，通常不用排一般的队。
          </li>
          <li>
            零平台费 — 直接付款给夜店，NightFlow 不收取任何费用。
          </li>
          <li>
            提交请求免费，无手续费，无需押金。
          </li>
        </ul>

        <h2>按地区浏览韩国夜店</h2>
        <ul>
          <li>
            <a href="/zh/clubs/gangnam">
              江南夜店 — EDM、嘻哈、狎鸥亭 &amp; 清潭 VIP 包间
            </a>
          </li>
          <li>
            <a href="/zh/clubs/hongdae">
              弘大夜店 — 嘻哈、K-POP、外国人友好
            </a>
          </li>
          <li>
            <a href="/zh/clubs/itaewon">
              梨泰院夜店 — 国际化、英语友好
            </a>
          </li>
          <li>
            <a href="/zh/clubs/apgujeong">
              狎鸥亭 &amp; 清潭包间 — 高端 VIP、香槟服务
            </a>
          </li>
          <li>
            <a href="/zh/clubs/busan">
              釜山夜店 — 海云台海滩 &amp; 西面市区
            </a>
          </li>
        </ul>

        <h2>按预订类型浏览</h2>
        <ul>
          <li>
            <a href="/zh/vip-tables">
              首尔 VIP 包间预订 — 江南、狎鸥亭瓶装服务
            </a>
          </li>
          <li>
            <a href="/zh/guests">
              首尔夜店 Guest List — 外国游客须知
            </a>
          </li>
          <li>
            <a href="/zh/kpop-clubs">
              首尔 K-POP 夜店 — K-POP 粉丝必去
            </a>
          </li>
          <li>
            <a href="/zh/faq">
              首尔夜店预订 FAQ — 价格、着装要求、中介问题
            </a>
          </li>
        </ul>
      </div>
      <EnHomeClient flags={flags} clubs={clubs} initialLang="zh" openRequestCount={openRequestCount ?? null} recentBookings={recentBookings} />
    </>
  );
}
