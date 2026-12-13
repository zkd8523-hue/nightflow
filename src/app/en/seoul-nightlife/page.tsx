import type { Metadata } from "next";
import Link from "next/link";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { createClient } from "@/lib/supabase/server";
import { fetchMenuClubIds, isBookable } from "@/lib/clubs/bookable";
import { bookingFloor, clubFloor, formatWon, wonCompact } from "@/lib/clubs/tablePricing";
import { clubSlug } from "@/lib/clubs/slug";

// 클럽 목록·가격이 DB에서 오므로 1시간마다 다시 만든다. ⚠️ route segment(여기)에 있어야 동작.
export const revalidate = 3600;

// 2026-12-14 개편(사용자 선택 A안 「동네 비교」).
// 배경: "seoul nightlife" 25위권. 상위 가이드(The DJ Diaries 등)는 맨 위에서 취향을 고르게 하고,
// 동네마다 실제 클럽 이름과 가격을 준다. 예전 페이지는 동네 4줄 + 비용 4줄뿐이었고,
// 강남 테이블을 ₩750K로 적어 다른 페이지(₩1.4M)와 어긋났다.
// 가격은 전부 tablePricing.ts의 하한에서 가져온다 — 숫자를 본문에 박지 않는다.

const GANGNAM_FLOOR = bookingFloor("강남");
const HONGDAE_FLOOR = bookingFloor("홍대");
const ITAEWON_FLOOR = bookingFloor("이태원");
const DM_SEOUL_ID = "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7";
const DM_FLOOR = clubFloor(DM_SEOUL_ID, "강남");

type AreaKey = "hongdae" | "itaewon" | "gangnam";

const AREAS: {
  key: AreaKey;
  ko: string;
  name: string;
  headline: string;
  body: string;
  facts: string[];
  floor: number;
  floorNote?: string;
  // 이 순서로 앞에 세운다(운영자 고정 순서). 나머지는 지역 대표 → 리뷰 많은 순.
  pinned?: string[];
}[] = [
  {
    key: "hongdae",
    ko: "홍대",
    name: "Hongdae",
    headline: "Hongdae — young, loud, hip-hop",
    body: "The university district. Hip-hop and K-pop, a crowd in their 20s, and the easiest door in Seoul — most clubs take walk-ins.",
    facts: ["Walk-in entry ₩10,000–30,000", "Busiest Fri–Sat"],
    floor: HONGDAE_FLOOR,
  },
  {
    key: "itaewon",
    ko: "이태원",
    name: "Itaewon",
    headline: "Itaewon — international, English OK",
    body: "The most mixed crowd in Seoul — locals, expats and travelers. House, R&B and hip-hop, and staff who speak English.",
    facts: ["Walk-in entry ₩30,000–40,000", "Runs late into the morning"],
    floor: ITAEWON_FLOOR,
  },
  {
    key: "gangnam",
    ko: "강남",
    name: "Gangnam",
    headline: "Gangnam — the look and the bottle",
    body: "Big EDM rooms, a polished crowd and table culture. The door is strict on dress, and a table is the surest way in on a busy night.",
    facts: ["Strict door — no shorts or slides", "Tables fill first on Fri–Sat"],
    floor: GANGNAM_FLOOR,
    floorNote: `DM SEOUL from ${wonCompact(DM_FLOOR, "en")}`,
    pinned: ["Club Ace", "DM SEOUL", "Lion Super Club"],
  },
];

type ClubTile = { id: string; name: string; thumb: string | null; href: string };

// 예약 가능한 클럽만(폼과 같은 isBookable 기준). 실패하면 클럽 줄 없이 그린다 — 가이드가 DB 때문에 깨지면 안 된다.
async function fetchAreaClubs(): Promise<Record<AreaKey, ClubTile[]>> {
  const empty: Record<AreaKey, ClubTile[]> = { hongdae: [], itaewon: [], gangnam: [] };
  try {
    const supabase = await createClient();
    const [menuIds, { data }] = await Promise.all([
      fetchMenuClubIds(supabase),
      supabase
        .from("clubs")
        .select("id, name, name_en, area, thumbnail_url, area_pick, featured_rank, google_review_count, foreign_booking_agreed, partners:club_partners(md_id)")
        .is("deleted_at", null)
        .eq("is_test", false)
        .eq("hidden_from_guide", false)
        .in("area", AREAS.map((a) => a.ko)),
    ]);
    for (const a of AREAS) {
      const rows = (data ?? [])
        .filter((c) => c.area === a.ko && c.name_en?.trim())
        .filter((c) =>
          isBookable({
            name: c.name,
            has_md: ((c.partners as { md_id: string }[] | null)?.length ?? 0) > 0,
            agreed: !!c.foreign_booking_agreed,
            has_menu: menuIds.has(c.id),
          })
        )
        // 하한이 지역 표시보다 높은 클럽(+82 ₩2.5M 등)은 "from" 문구와 어긋나므로 대표 3곳에서 뺀다.
        .filter((c) => clubFloor(c.id, a.ko) <= a.floor)
        .sort((x, y) => {
          const px = a.pinned?.indexOf(x.name_en!.trim()) ?? -1;
          const py = a.pinned?.indexOf(y.name_en!.trim()) ?? -1;
          if (px !== py) return (px < 0 ? 99 : px) - (py < 0 ? 99 : py);
          if (!!x.area_pick !== !!y.area_pick) return x.area_pick ? -1 : 1;
          const fx = x.featured_rank ?? 999;
          const fy = y.featured_rank ?? 999;
          if (fx !== fy) return fx - fy;
          return (y.google_review_count ?? 0) - (x.google_review_count ?? 0);
        });
      empty[a.key] = rows.slice(0, 3).map((c) => ({
        id: c.id,
        name: c.name_en!.trim(),
        thumb: c.thumbnail_url ?? null,
        href: `/en/clubs/${a.key}/${clubSlug(c.name_en!)}`,
      }));
    }
  } catch {
    // 클럽 줄 없이 렌더
  }
  return empty;
}

const TITLE = "Seoul Nightlife 2026: Which Area, Which Club, What It Costs";
const DESCRIPTION = `Hongdae, Itaewon or Gangnam? Seoul nightlife by district for foreign travelers — the vibe, real clubs you can book, walk-in entry and table prices (from ${wonCompact(HONGDAE_FLOOR, "en")} in Hongdae, ${wonCompact(GANGNAM_FLOOR, "en")} in Gangnam).`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "Seoul nightlife",
    "Seoul nightlife guide",
    "Seoul nightlife for foreigners",
    "Seoul nightlife 2026",
    "where do foreigners party in Seoul",
    "Hongdae vs Itaewon",
    "Hongdae vs Gangnam",
    "Korea nightlife",
    "Seoul clubbing",
    "best area for nightlife in Seoul",
    "Gangnam nightlife",
    "Hongdae nightlife",
    "Itaewon nightlife",
    "Seoul club prices",
  ],
  alternates: {
    canonical: "https://nightflow.kr/en/seoul-nightlife",
    languages: {
      "en-US": "https://nightflow.kr/en/seoul-nightlife",
      "zh-CN": "https://nightflow.kr/zh/seoul-nightlife",
      "zh-TW": "https://nightflow.kr/zh-tw/seoul-nightlife",
      "ja-JP": "https://nightflow.kr/ja/seoul-nightlife",
      "x-default": "https://nightflow.kr/en/seoul-nightlife",
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://nightflow.kr/en/seoul-nightlife",
    locale: "en_US",
    type: "article",
    images: [{ url: "https://nightflow.kr/api/og?title=Seoul+Nightlife+2026&sub=Which+Area%2C+Which+Club%2C+What+It+Costs&lang=en", width: 1200, height: 630 }],
  },
};

const FAQ = [
  {
    q: "Where do foreigners party in Seoul?",
    a: "Itaewon has the most international crowd and the most English. Hongdae is the easiest walk-in scene and the cheapest. Gangnam is where the big EDM clubs and table service are.",
  },
  {
    q: "Do I need a table, or can I just walk in?",
    a: "In Hongdae and Itaewon you can usually pay the cover and walk in. In Gangnam the door is stricter on busy nights, and a table is the surest way in. A table is never required.",
  },
  {
    q: "How old do I have to be, and what ID do I need?",
    a: `Clubs are 19+ by Korean year: in ${new Date().getFullYear()} that means born ${new Date().getFullYear() - 19} or earlier. Bring your physical passport — photos and copies are usually refused.`,
  },
  {
    q: "Can I book on the same day?",
    a: "Yes. Same-day requests work; Friday and Saturday tables fill first, so earlier in the day is better.",
  },
];

export default async function EnSeoulNightlifePage() {
  const clubs = await fetchAreaClubs();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: TITLE,
        description: DESCRIPTION,
        image: ["https://nightflow.kr/og-image-v2.png"],
        datePublished: "2026-01-01T00:00:00+09:00",
        dateModified: "2026-12-14T00:00:00+09:00",
        author: { "@type": "Organization", name: "NightFlow", url: "https://nightflow.kr/en" },
        publisher: { "@type": "Organization", name: "NightFlow", logo: { "@type": "ImageObject", url: "https://nightflow.kr/og-image-v2.png" } },
        mainEntityOfPage: { "@type": "WebPage", "@id": "https://nightflow.kr/en/seoul-nightlife" },
        inLanguage: "en-US",
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/en" },
          { "@type": "ListItem", position: 2, name: "Seoul Nightlife", item: "https://nightflow.kr/en/seoul-nightlife" },
        ],
      },
    ],
  };

  const chips: { label: string; href: string }[] = [
    { label: "Hip-hop · young crowd", href: "#hongdae" },
    { label: "International · English OK", href: "#itaewon" },
    { label: "Big EDM rooms · tables", href: "#gangnam" },
    { label: "Not clubbing · bars & food", href: "#not-clubbing" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="info" lang="en" meta={{ page: "seoul-nightlife" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <style>{"html{scroll-behavior:smooth}"}</style>
      <div className="max-w-2xl mx-auto px-5 py-12 space-y-12">
        <header className="space-y-3">
          <Link href="/en" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[30px] font-black tracking-tight leading-[1.15]">
            Seoul Nightlife 2026: Which Area, Which Club, What It Costs
          </h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">
            Seoul nightlife is three different scenes in three neighborhoods. Pick the one that fits your night — prices below are checked against the clubs&apos; own menus.
          </p>
        </header>

        {/* 1. 취향 고르기 — 각 동네 섹션으로 점프 */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-black">What kind of night do you want?</h2>
          <div className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <a key={c.href} href={c.href} className="rounded-full border border-border bg-card px-3.5 py-2 text-[13px] font-bold hover:border-foreground/40 transition-colors">
                {c.label}
              </a>
            ))}
          </div>
        </section>

        {/* 2. 한눈에 비교 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">Hongdae vs Itaewon vs Gangnam</h2>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-[13px]">
              <thead className="bg-card text-muted-foreground">
                <tr>
                  <th className="p-3 text-left font-bold"></th>
                  <th className="p-3 text-left font-bold">Hongdae</th>
                  <th className="p-3 text-left font-bold">Itaewon</th>
                  <th className="p-3 text-left font-bold">Gangnam</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { k: "Vibe", v: ["Young, hip-hop, K-pop", "Global, English OK", "Premium EDM"] },
                  { k: "Walk-in", v: ["₩10–30K cover", "₩30–40K cover", "Strict door"] },
                  { k: "Table from", v: [HONGDAE_FLOOR, ITAEWON_FLOOR, GANGNAM_FLOOR].map((n) => wonCompact(n, "en")), money: true },
                ].map((r) => (
                  <tr key={r.k} className="border-t border-border">
                    <td className="p-3 align-top text-muted-foreground whitespace-nowrap">{r.k}</td>
                    {r.v.map((v, i) => (
                      <td key={i} className={`p-3 align-top ${r.money ? "font-black text-emerald-500" : ""}`}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-muted-foreground">
            Table price is the minimum spend for the whole table, filled with bottles from the club&apos;s menu — not per person. DM SEOUL in Gangnam starts at {formatWon(DM_FLOOR)}.
          </p>
        </section>

        {/* 3. 동네별 — 실제 예약 가능한 클럽 3곳 */}
        {AREAS.map((a) => (
          <section key={a.key} id={a.key} className="space-y-3 scroll-mt-6">
            <h2 className="text-[20px] font-black">{a.headline}</h2>
            <p className="text-[14px] text-foreground/80 leading-relaxed">{a.body}</p>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
                <span className="text-muted-foreground">{a.facts.join(" · ")}</span>
                <span className="font-black text-emerald-500">
                  Table from {formatWon(a.floor)}
                  {a.floorNote ? <span className="ml-1 font-semibold text-muted-foreground">({a.floorNote})</span> : null}
                </span>
              </div>
              {clubs[a.key].length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {clubs[a.key].map((c) => (
                    <Link key={c.id} href={c.href} className="group rounded-xl bg-background/60 p-2 hover:bg-background transition-colors">
                      {c.thumb ? (
                        <img src={c.thumb} alt={c.name} width={160} height={100} loading="lazy" className="h-[72px] w-full rounded-lg object-cover bg-black" />
                      ) : (
                        <div className="h-[72px] w-full rounded-lg bg-black/40" />
                      )}
                      <p className="mt-1.5 truncate text-[12px] font-bold group-hover:underline">{c.name}</p>
                    </Link>
                  ))}
                </div>
              )}
              <Link href={`/en/clubs/${a.key}`} className="inline-block text-[13px] font-bold text-amber-500 hover:underline">
                All {a.name} clubs and prices →
              </Link>
            </div>
          </section>
        ))}

        {/* 4. 클럽 말고 */}
        <section id="not-clubbing" className="space-y-3 scroll-mt-6">
          <h2 className="text-[20px] font-black">Not clubbing? Bars, food and night views</h2>
          <div className="grid gap-2">
            {[
              { label: "Night routes — Hongdae, Itaewon and more", href: "/en/night-activities/night-routes" },
              { label: "Night tours, food tours and shows", href: "/en/night-activities" },
              { label: "Room salon vs club — what you can actually book", href: "/en/room-salon-vs-club" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-[13px] font-bold hover:border-foreground/40 transition-colors">
                {l.label}
                <span className="text-amber-500">→</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. 가기 전에 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">Before you go</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card text-[13px]">
            {[
              { t: "Age & ID", d: `19+ by Korean year (born ${new Date().getFullYear() - 19} or earlier). Physical passport.`, href: "/en/club-entry-rules" },
              { t: "Dress code", d: "Gangnam is strict; Hongdae and Itaewon are relaxed.", href: "/en/dress-code" },
              { t: "Opening hours", d: "Clubs fill up after 11:30 PM and run until morning.", href: "/en/club-hours" },
              { t: "Getting home", d: "Last trains, late taxis and the 1330 helpline.", href: "/en/night-activities/getting-around" },
            ].map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-background/40">
                  <span>
                    <span className="block font-bold">{r.t}</span>
                    <span className="block text-muted-foreground">{r.d}</span>
                  </span>
                  <span className="text-amber-500">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. FAQ — "관련 질문"에 나오는 질문들 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">Questions people ask</h2>
          <div className="divide-y divide-border">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-3">
                <summary className="cursor-pointer list-none text-[14px] font-bold">{f.q}</summary>
                <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. 예약 */}
        <section className="space-y-2">
          <Link rel="nofollow" data-nf-track="book_cta" href="/flags/new?lang=en" className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base text-center hover:opacity-90 transition-colors">
            Book a table — free to request
          </Link>
          <p className="text-center text-[12px] text-muted-foreground">No deposit · pay the club on the night · same-day requests OK</p>
        </section>

        <section className="space-y-2 pt-2">
          <h2 className="text-[16px] font-black">More guides</h2>
          <ul className="space-y-1 text-[13px] text-muted-foreground">
            <li><Link className="hover:text-foreground" href="/en/vip-tables">Seoul club table prices, club by club →</Link></li>
            <li><Link className="hover:text-foreground" href="/en/club-prices">Entry, drinks and bottle prices →</Link></li>
            <li><Link className="hover:text-foreground" href="/en/kpop-clubs">K-pop clubs in Seoul →</Link></li>
            <li><Link className="hover:text-foreground" href="/en/hiphop-clubs">Hip-hop clubs in Seoul →</Link></li>
            <li><Link className="hover:text-foreground" href="/en/faq">Seoul club FAQ →</Link></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
