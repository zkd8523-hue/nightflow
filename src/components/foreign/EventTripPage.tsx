// COEX 행사 참가자용 영어 페이지 공용 틀(2026-12-14). /en/{slug} — 설정은 src/lib/foreign/eventTrips.ts.
// 외국 업계 팀이 COEX에 몰리는 주마다 "행사명 + nightlife" 검색을 잡는다. 큰 금액 예약은 출장 팀·접대였다.
// BusinessTripPage를 복사해 왔다(출장 페이지는 그대로). 첫 화면 = 어디·얼마·버튼, 설명·질문은 접어 둔다.
// 지키는 것: 주최와 무관한 독립 서비스임을 질문 첫 줄에(로고·공식 표현 X), VIP 표현 X, 입장·자리 보장 표현 X.

import Link from "next/link";
import type { Metadata } from "next";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { RealTablePrices, fetchRealTablePrices, realTablePricesJsonLd } from "@/components/foreign/RealTablePrices";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { createClient } from "@/lib/supabase/server";
import { formatWon } from "@/lib/clubs/tablePricing";
import { TAG_LABEL_I18N } from "@/lib/clubs/tagLabelsI18n";
import { getKrwRates, krwTo, langToCurrency } from "@/lib/utils/currency";
import { EVENT_TRIPS, getEventTrip, type EventTrip } from "@/lib/foreign/eventTrips";

const BASE = "https://nightflow.kr";

// 접대·출장은 강남(운영자 결정 2026-12-11). Club Ace = 강남 추천, DM SEOUL = 외국인 우선 클럽(강남 낮은 가격대).
// 예약 가능 목록에 없으면 조용히 빠진다.
const PICK_IDS = [
  "35de296e-5fdc-435b-baf2-1c7c05538687", // Club Ace (강남)
  "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7", // DM SEOUL (강남)
];
// 인당 금액 기준 인원 — 실제 출장 단체 4~10명
const SIZES = [6, 10];

function texts(e: EventTrip) {
  const url = `${BASE}/en/${e.slug}`;
  const book = e.presetDate ? `/flags/new?lang=en&date=${e.presetDate}` : "/flags/new?lang=en";
  const title = e.dates
    ? `${e.name} Nightlife — Team & Client Club Tables in Gangnam (${e.dates.replace(", 2027", "")}, COEX)`
    : "COEX Nightlife — Club Tables in Gangnam After a Trade Show or Conference";
  const desc = e.dates
    ? `At ${e.name} (${e.dates}, COEX) and taking your team or customers out after dinner? Book a Gangnam club table in English — real menu prices, about ₩140,000 each for 10 people, final price in writing before the night, no deposit.`
    : "At a trade show or conference at COEX and taking your team or customers out after dinner? Book a Gangnam club table in English — real menu prices, about ₩140,000 each for 10 people, final price in writing before the night, no deposit.";
  const h1 = e.dates ? `After ${e.name}: your team's table in Gangnam` : "After a day at COEX: your team's table in Gangnam";
  const sub = e.dates
    ? `${e.dates} at COEX. A club table for your team or customers after the show dinner, booked in English.`
    : "In Seoul for a trade show or conference? A club table for your team or customers after dinner, booked in English.";
  const faqs = [
    ...(e.organizer
      ? [{ q: `Is NightFlow part of ${e.name}?`, a: `No. NightFlow is an independent club table booking service in Seoul. We are not affiliated with ${e.organizer}.` }]
      : []),
    ...(e.datesLong
      ? [{ q: `Which nights are ${e.name}?`, a: `The show runs ${e.datesLong} at COEX.${e.dateNote ? ` ${e.dateNote}` : ""} Pick any of those nights on the form — Friday is usually the busiest club night.` }]
      : [{ q: "Which nights are best?", a: "Fridays and Saturdays are the busiest club nights in Gangnam. Most trade shows at COEX end on a Friday, so a Friday table after the last show day is the classic team night." }]),
    { q: "How far are the clubs from COEX?", a: "COEX is in Gangnam. Club Ace and DM SEOUL are a short taxi ride west, in the Sinsa–Apgujeong area. Taxis are easy to find after the show." },
    { q: "How much is a club table for a work group?", a: "Most Gangnam tables start at ₩1,400,000 (a few clubs, like DM SEOUL, from ₩550,000), shared by the group and filled from the club's menu (bottles and mixers) — about ₩233,000 each for 6 or ₩140,000 each for 10 at ₩1,400,000." },
    { q: "Company card and receipt?", a: "You pay the club directly by card, so you get the club's card receipt. If your company needs a particular invoice, tell us when you request and we'll ask the club before the night — what they can issue depends on the club." },
    { q: "Can I request now?", a: "Yes. Request any time — we check with the club and send the table and final price in writing before you commit. Nothing to pay now." },
    { q: "Is this a room salon?", a: "No. We book tables at regular nightclubs only — not room salons or hostess bars." },
    { q: "What to wear after the show?", a: "Smart office clothes are usually fine. No shorts, tank tops, slides or sportswear in Gangnam. Everyone 19+ (born 2008 or earlier in 2027) with a physical passport." },
  ];
  return { url, book, title, desc, h1, sub, faqs };
}

export function eventTripMetadata(slug: string): Metadata {
  const e = getEventTrip(slug);
  const t = texts(e);
  return {
    title: { absolute: t.title },
    description: t.desc,
    keywords: [...e.keywords, "Gangnam club table price per person", "client entertainment Seoul"],
    alternates: { canonical: t.url, languages: { "en-US": t.url, "x-default": t.url } },
    openGraph: {
      title: t.title,
      description: t.desc,
      url: t.url,
      locale: "en_US",
      type: "website",
      images: [{
        url: `${BASE}/api/og?title=${encodeURIComponent(`${e.name} nights`)}&sub=${encodeURIComponent(`${e.dates ? `${e.dates.replace(", 2027", "")} · ` : ""}team & client tables in Gangnam`)}&lang=en`,
        width: 1200, height: 630,
      }],
    },
  };
}

const NIGHT = [
  { t: "Show ends", d: "Halls close around 5 pm — dinner from 7 near COEX or in Gangnam" },
  { t: "2nd round", d: "A bar or karaoke while clubs fill up" },
  { t: "Club · 11 pm+", d: "Your table, under your name" },
];

export async function EventTripPage({ slug }: { slug: string }) {
  const e = getEventTrip(slug);
  const { url: URL_, book: BOOK, title: TITLE, desc: DESC, h1, sub, faqs: FAQS } = texts(e);
  const SLUG = e.slug;
  const others = EVENT_TRIPS.filter((x) => x.slug !== e.slug);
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
        about: { "@type": "Thing", name: `Club tables in Gangnam for ${e.name} attendees` } },
      ...(priceLd ? [priceLd] : []),
      { "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "NightFlow", item: `${BASE}/en` },
        { "@type": "ListItem", position: 2, name: `${e.name} nights`, item: URL_ },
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
          <h1 className="text-[28px] font-black tracking-tight leading-[1.15] break-keep">{h1}</h1>
          <p className="text-[14px] text-muted-foreground break-keep">{sub}</p>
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
          <h2 className="text-[17px] font-black">How a show-week night goes</h2>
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
          <li><Link className="hover:text-foreground" href="/en/business-trip-seoul">Business trip nights in Seoul →</Link></li>
          {others.map((x) => (
            <li key={x.slug}><Link className="hover:text-foreground" href={`/en/${x.slug}`}>{x.dates ? `${x.name} · ${x.dates.replace(", 2027", "")}` : "Nights near COEX"} →</Link></li>
          ))}
          <li><Link className="hover:text-foreground" href="/en/gangnam-table-budget">Gangnam table budgets →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/room-salon-vs-club">Room salon vs club table →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/club-entry-rules">Dress code &amp; entry rules →</Link></li>
        </ul>
      </div>
      <StickyBookBar className="lg:hidden" href={BOOK} label="Request a table" />
    </div>
  );
}
