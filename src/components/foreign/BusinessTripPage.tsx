// 출장·팀 회식 손님용 영어 페이지(2026-12-11). /en/business-trip-seoul
// 실제 큰 금액 예약은 출장 온 팀·회식이었다(Teams·ChatGPT 경유). 그 손님이 첫 화면에서 "어디·얼마·버튼"만 보고
// 바로 요청하게 만든다. 설명·질문은 접어 둔다(SEO보다 UX 먼저 — 크롤러용 문장은 접힘 안으로).
// SeasonGuide 첫 화면 카드(크리스마스)를 복사해 왔다. 공용 틀을 고치지 않아 다른 시즌 페이지는 그대로다.
//
// 지키는 것: VIP 표현 X, 입장·자리 보장 표현 X, 룸살롱 예약 안 함을 분명히, 영수증은 "클럽 카드 영수증"까지만.

import Link from "next/link";
import type { Metadata } from "next";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { RealTablePrices, fetchRealTablePrices, realTablePricesJsonLd } from "@/components/foreign/RealTablePrices";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { createClient } from "@/lib/supabase/server";
import { formatWon } from "@/lib/clubs/tablePricing";
import { TAG_LABEL_I18N } from "@/lib/clubs/tagLabelsI18n";
import { getKrwRates, krwTo, langToCurrency } from "@/lib/utils/currency";

const BASE = "https://nightflow.kr";
const SLUG = "business-trip-seoul";
const URL_ = `${BASE}/en/${SLUG}`;
const BOOK = "/flags/new?lang=en";

// 접대·출장은 강남(운영자 결정 2026-12-11). Club Ace = 강남 추천, DM SEOUL = 외국인 우선 클럽(강남 낮은 가격대).
// 예약 가능 목록에 없으면 조용히 빠진다.
const PICK_IDS = [
  "35de296e-5fdc-435b-baf2-1c7c05538687", // Club Ace (강남)
  "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7", // DM SEOUL (강남)
];
// 인당 금액 기준 인원 — 실제 출장 단체 4~10명
const SIZES = [6, 10];

const TITLE = "Seoul Business Trip Nightlife — Book a Table for Your Team or Clients (2026)";
const DESC =
  "In Seoul for work and taking your team or clients out after dinner? Book a Gangnam club table in English — real menu prices, about ₩140,000 each for 10 people in Gangnam, final price in writing before the night, no deposit.";

export const businessTripMetadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  keywords: [
    "Seoul business trip nightlife", "where to take clients in Seoul", "client entertainment Seoul",
    "Gangnam team night out", "company dinner after party Seoul", "Seoul corporate group club table",
    "Gangnam club table price per person",
  ],
  alternates: { canonical: URL_, languages: { "en-US": URL_, "x-default": URL_ } },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: URL_,
    locale: "en_US",
    type: "website",
    images: [{
      url: `${BASE}/api/og?title=${encodeURIComponent("Seoul business trip nights")}&sub=${encodeURIComponent("Team & client tables in Gangnam — price per person")}&lang=en`,
      width: 1200, height: 630,
    }],
  },
};

const NIGHT = [
  { t: "Dinner", d: "Korean BBQ or a private room — 7 to 10 pm" },
  { t: "2nd round", d: "A bar or karaoke while clubs fill up" },
  { t: "Club · 11 pm+", d: "Your table, under your name" },
];

const FAQS = [
  { q: "How much is a club table for a work group?", a: "Most Gangnam tables start at ₩1,400,000 (a few clubs, like DM SEOUL, from ₩550,000), shared by the group and filled from the club's menu (bottles and mixers) — about ₩235,000 each for 6 or ₩140,000 each for 10 at ₩1,400,000." },
  { q: "Company card and receipt?", a: "You pay the club directly by card, so you get the club's card receipt. If your company needs a particular invoice, tell us when you request and we'll ask the club before the night — what they can issue depends on the club." },
  { q: "Is a club right for clients?", a: "It's loud and social — great for a team or a client who wants a big night, less so for a serious talk. Many groups do dinner and a quieter bar first, then a table if they want to keep going." },
  { q: "Is this a room salon?", a: "No. We book tables at regular nightclubs only — not room salons or hostess bars." },
  { q: "What to wear after work?", a: "Smart office clothes are usually fine. No shorts, tank tops, slides or sportswear in Gangnam. Everyone 19+ (born 2007 or earlier) with a physical passport." },
  { q: "Same day?", a: "You can request the same day — the earlier the better. Fridays, Saturdays and December fill first. We confirm the table and final price in writing before you commit." },
];

export async function BusinessTripPage() {
  const rows = await fetchRealTablePrices("en");
  const picks = PICK_IDS.map((id) => rows.find((r) => r.id === id)).filter((r): r is (typeof rows)[number] => !!r);

  const supabase = await createClient();
  const [{ data }, fx] = await Promise.all([
    supabase.from("clubs").select("id, thumbnail_url, tags").in("id", picks.map((r) => r.id)),
    getKrwRates(),
  ]);
  const meta = new Map(
    (data ?? []).map((d) => [
      d.id as string,
      {
        thumb: (d.thumbnail_url as string | null) ?? null,
        genres: ((d.tags as string[] | null) ?? [])
          .filter((t) => t.startsWith("genre:"))
          .map((t) => TAG_LABEL_I18N[t.slice(6)]?.en ?? null)
          .filter((x): x is string => !!x)
          .slice(0, 2),
      },
    ]),
  );
  const cur = langToCurrency("en");
  const usd = (won: number) => (cur && fx.rates ? krwTo(won, cur, fx.rates) : null);
  const each = (won: number, n: number) => formatWon(Math.round(won / n / 1000) * 1000);

  const priceLd = realTablePricesJsonLd(rows, "en", URL_);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${URL_}#page`, url: URL_, name: TITLE, description: DESC, inLanguage: "en",
        about: { "@type": "Thing", name: "Taking your team or clients out in Seoul on a business trip" } },
      ...(priceLd ? [priceLd] : []),
      { "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "NightFlow", item: `${BASE}/en` },
        { "@type": "ListItem", position: 2, name: "Business trip nights", item: URL_ },
      ] },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-0">
      <ForeignPageTracker kind="info" lang="en" meta={{ page: SLUG }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-2xl mx-auto px-5 pt-8 pb-16 space-y-8">
        <header className="space-y-2">
          <Link href="/en" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[28px] font-black tracking-tight leading-[1.15] break-keep">Your team&apos;s night out in Gangnam</h1>
          <p className="text-[14px] text-muted-foreground break-keep">Where most business hotels are. A club table for your team or clients after dinner, booked in English.</p>
        </header>

        {/* 첫 화면 = 클럽 카드. id="book-cta"가 화면 위로 지나가면 하단 고정 바가 뜬다. */}
        <section id="book-cta" className="space-y-3">
          {picks.map((r) => {
            const m = meta.get(r.id);
            const d = usd(r.from);
            return (
              <div key={r.id} className="rounded-2xl bg-card border border-border p-3.5 space-y-3">
                <div className="flex gap-3.5">
                  {m?.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.thumb} alt={r.name} width={88} height={88} loading="eager" className="w-[88px] h-[88px] rounded-xl object-cover shrink-0 bg-black" />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {r.href ? (
                      <Link href={r.href} className="text-[17px] font-black leading-tight hover:text-brand-amber">{r.name}</Link>
                    ) : (
                      <p className="text-[17px] font-black leading-tight">{r.name}</p>
                    )}
                    <p className="text-[12px] font-bold text-brand-amber mt-0.5">{[r.areaLabel, ...(m?.genres ?? [])].join(" · ")}</p>
                    <p className="text-[19px] font-black tabular-nums leading-tight mt-2">
                      {formatWon(r.from)}
                      {d && <span className="ml-1.5 text-[12px] font-bold text-muted-foreground">≈ {d}</span>}
                    </p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">
                      per table · {SIZES.map((n) => `${each(r.from, n)} each for ${n}`).join(" · ")}
                    </p>
                  </div>
                </div>
                <Link rel="nofollow" data-nf-track="book_cta_pick" data-nf-label={r.name}
                  href={`${BOOK}&club=${r.id}`}
                  className="block rounded-xl bg-inverse text-inverse-foreground py-3 font-black text-[14px] text-center hover:opacity-90 transition-opacity">
                  Request a table here
                </Link>
              </div>
            );
          })}
          <Link rel="nofollow" data-nf-track="book_cta" href={BOOK} className="inline-block text-[13px] font-bold text-brand-amber hover:underline">
            Another club or area →
          </Link>
        </section>

        <ul className="grid grid-cols-3 gap-2 text-center">
          {["No deposit", "Price in writing first", "Card receipt from the club"].map((x) => (
            <li key={x} className="rounded-xl border border-border px-2 py-2.5 text-[12px] font-bold leading-snug break-keep">{x}</li>
          ))}
        </ul>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">How a Korean work night goes</h2>
          <ol className="grid grid-cols-3 gap-2">
            {NIGHT.map((s, i) => (
              <li key={s.t} className="rounded-xl bg-card border border-border p-3">
                <p className="text-[11px] font-black text-brand-amber">{i + 1}</p>
                <p className="text-[13px] font-black mt-0.5">{s.t}</p>
                <p className="text-[11px] text-muted-foreground leading-snug mt-1 break-keep">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        <details className="group rounded-2xl border border-border bg-card">
          <summary className="cursor-pointer list-none px-4 py-3.5 flex items-center justify-between text-[15px] font-black">
            All club table prices
            <span className="text-muted-foreground group-open:rotate-180 transition-transform">⌄</span>
          </summary>
          <div className="px-3 pb-4">
            <RealTablePrices lang="en" rows={rows} midAd={false} />
          </div>
        </details>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">Questions</h2>
          <div className="rounded-2xl border border-border bg-card divide-y divide-border">
            {FAQS.map((f) => (
              <details key={f.q} className="group">
                <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3 text-[14px] font-bold">
                  {f.q}
                  <span className="text-muted-foreground shrink-0 group-open:rotate-180 transition-transform">⌄</span>
                </summary>
                <p className="px-4 pb-3.5 text-[13px] text-muted-foreground leading-relaxed break-keep">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <ul className="space-y-2 text-[13px] text-muted-foreground">
          <li><Link className="hover:text-foreground" href="/en/gangnam-table-budget">Gangnam table budgets →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/room-salon-vs-club">Room salon vs club table →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/club-entry-rules">Dress code &amp; entry rules →</Link></li>
        </ul>
      </div>
      <StickyBookBar className="lg:hidden" href={BOOK} label="Request a table" />
    </div>
  );
}
