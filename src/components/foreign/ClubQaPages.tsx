// 질문별 영어 페이지 화면(2026-12-14) — 데이터는 src/lib/foreign/clubQa.ts
//   TablePricePage : /en/clubs/{area}/{club}/table-price  — "{Club} table price" 한 질문
//   ComparePage    : /en/compare/{a}-vs-{b}               — "{A} vs {B}" 한 질문
// 규칙: 첫 화면 = 답 + 예약 버튼(UX 먼저), 설명은 아래·질문은 접어 둔다. 디자인은 BusinessTripPage 카드 복사.
// 지키는 것: VIP 표현 X, 입장·자리 보장 표현 X, 없는 데이터는 줄째로 뺀다, 가격은 원화 + 달러 병기.

import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { formatWon } from "@/lib/clubs/tablePricing";
import { getKrwRates, krwTo, langToCurrency } from "@/lib/utils/currency";
import { findPair, findQaClub, loadPairs, loadQaClubs, type QaClub } from "@/lib/foreign/clubQa";

const BASE = "https://nightflow.kr";
const SIZES = [4, 6, 8, 10];
const YEAR = 2027;

const each = (won: number, n: number) => formatWon(Math.round(won / n / 1000) * 1000);

async function usdFn() {
  const fx = await getKrwRates();
  const cur = langToCurrency("en");
  return (won: number) => (cur && fx.rates ? krwTo(won, cur, fx.rates) : null);
}

function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section className="space-y-2">
      <h2 className="text-[17px] font-black">Questions</h2>
      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {faqs.map((f) => (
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
  );
}

const HOW =
  "A table is booked against a minimum spend for the whole group, filled with bottles and mixers from the club's own menu. You pay the club directly at the venue by card or cash — no deposit, and NightFlow adds no fee to the guest.";

/* ───────────────────────── 테이블 가격 ───────────────────────── */

function priceTexts(c: QaClub) {
  const url = `${BASE}${c.href}/table-price`;
  const title = `${c.name} Table Price ${YEAR} — Minimum Spend ${formatWon(c.from)}, Per Person & Menu | NightFlow`;
  const desc = `A table at ${c.name} (${c.areaLabel}, Seoul) starts at ${formatWon(c.from)} minimum spend for the whole group — about ${each(c.from, 6)} each for 6 or ${each(c.from, 10)} each for 10. Real menu prices${c.openNights ? `, open ${c.openNights}` : ""}. Book in English, no deposit.`;
  const faqs = [
    { q: `How much is a table at ${c.name}?`, a: `${formatWon(c.from)} minimum spend for the whole table, filled from the club's menu.${c.tableCharge ? ` The club also adds a table charge of ${formatWon(c.tableCharge)}.` : ""} ${HOW}` },
    { q: `How much is it per person?`, a: `${SIZES.map((n) => `${each(c.from, n)} each for ${n}`).join(", ")} at the ${formatWon(c.from)} minimum. A bigger budget just means more or better bottles.` },
    ...(c.openNights ? [{ q: `Which nights is ${c.name} open?`, a: `${c.openNights}${c.hours ? ` (${c.hours})` : ""}. Fridays and Saturdays fill first.` }] : []),
    ...(c.entry ? [{ q: `Is there an entry fee with a table?`, a: `Walk-in entry: ${c.entry}. Ask about entry for your group when you request a table.` }] : []),
    { q: "Who can go?", a: "Everyone 19+ (in 2027: born 2008 or earlier) with a physical passport. Foreigners are welcome." },
  ];
  return { url, title, desc, faqs };
}

export async function tablePriceMetadata(area: string, club: string): Promise<Metadata> {
  const c = await findQaClub(area, club);
  if (!c) return {};
  const t = priceTexts(c);
  return {
    title: { absolute: t.title },
    description: t.desc,
    keywords: [`${c.name} table price`, `${c.name} minimum spend`, `${c.name} bottle price`, `${c.name} table booking`, `${c.name} price per person`],
    alternates: { canonical: t.url, languages: { "en-US": t.url, "x-default": t.url } },
    openGraph: { title: t.title, description: t.desc, url: t.url, locale: "en_US", type: "website",
      images: [{ url: `${BASE}/api/og?title=${encodeURIComponent(`${c.name} table price`)}&sub=${encodeURIComponent(`From ${formatWon(c.from)} · ${c.areaLabel}`)}&lang=en`, width: 1200, height: 630 }] },
  };
}

export async function TablePricePage({ area, club }: { area: string; club: string }) {
  const c = await findQaClub(area, club);
  if (!c) notFound();
  const t = priceTexts(c);
  const usd = await usdFn();
  const pairs = (await loadPairs()).filter((p) => p.a.id === c.id || p.b.id === c.id);
  const fromUsd = usd(c.from);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${t.url}#page`, url: t.url, name: t.title, description: t.desc, inLanguage: "en" },
      { "@type": "Offer", name: `Table at ${c.name}`, price: c.from, priceCurrency: "KRW", url: t.url,
        seller: { "@type": "Organization", name: "NightFlow", url: `${BASE}/en` },
        itemOffered: { "@type": "Service", name: `${c.name} table booking`, areaServed: `${c.areaLabel}, Seoul` } },
      { "@type": "FAQPage", mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "NightFlow", item: `${BASE}/en` },
        { "@type": "ListItem", position: 2, name: c.name, item: `${BASE}${c.href}` },
        { "@type": "ListItem", position: 3, name: "Table price", item: t.url },
      ] },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-0">
      <ForeignPageTracker kind="info" lang="en" meta={{ page: "table-price", club: c.slug }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-16 space-y-8">
        <header className="space-y-2">
          <Link href={c.href} className="text-[12px] text-muted-foreground hover:text-foreground">← {c.name}</Link>
          <h1 className="text-[28px] font-black tracking-tight leading-[1.15] break-keep">{c.name} table price</h1>
          <p className="text-[14px] text-muted-foreground break-keep">{c.areaLabel}, Seoul{c.genres.length ? ` · ${c.genres.join(" · ")}` : ""}{c.openNights ? ` · open ${c.openNights}` : ""}</p>
        </header>

        <section id="book-cta" className="rounded-2xl bg-card border border-border p-4 space-y-3">
          <p className="text-[12px] font-bold text-brand-amber">Minimum spend for the whole table</p>
          <p className="text-[30px] font-black tabular-nums leading-none">
            {formatWon(c.from)}
            {fromUsd && <span className="ml-2 text-[14px] font-bold text-muted-foreground">≈ {fromUsd}</span>}
          </p>
          <ul className="grid grid-cols-4 gap-1.5 text-center">
            {SIZES.map((n) => (
              <li key={n} className="rounded-xl border border-border py-2">
                <p className="text-[11px] text-muted-foreground">{n} people</p>
                <p className="text-[13px] font-black tabular-nums">{each(c.from, n)}</p>
              </li>
            ))}
          </ul>
          {c.tableCharge ? <p className="text-[12px] text-muted-foreground">+ {formatWon(c.tableCharge)} table charge by the club</p> : null}
          <Link rel="nofollow" data-nf-track="book_cta_pick" data-nf-label={c.name} href={c.bookHref}
            className="block rounded-xl bg-inverse text-inverse-foreground py-3 font-black text-[14px] text-center hover:opacity-90 transition-opacity">
            Request a table at {c.name}
          </Link>
          <p className="text-[12px] text-muted-foreground text-center">No deposit · price in writing before the night · pay the club</p>
        </section>

        {c.menu.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-[17px] font-black">Menu items toward the {formatWon(c.from)} minimum</h2>
            <ul className="rounded-2xl border border-border bg-card divide-y divide-border">
              {c.menu.map((m) => (
                <li key={`${m.name}-${m.price}`} className="px-4 py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold break-keep">{m.name}{m.label ? ` · ${m.label}` : ""}</p>
                    {m.description && <p className="text-[12px] text-muted-foreground break-keep">{m.description}</p>}
                    {/* 35만 원 병 한 줄만 보면 "140만 원 = 병 1개"로 읽힌다 — 몇 개면 최소 금액인지 같이 */}
                    {m.price < c.from && (
                      <p className="text-[12px] font-bold text-brand-amber">×{Math.ceil(c.from / m.price)} reaches the minimum</p>
                    )}
                  </div>
                  <p className="text-[14px] font-black tabular-nums shrink-0">{formatWon(m.price)}</p>
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-muted-foreground">From {c.name}&apos;s own menu. Weekend prices can be higher.</p>
          </section>
        )}

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">How a table works</h2>
          <p className="text-[14px] text-muted-foreground leading-relaxed break-keep">{HOW}</p>
        </section>

        <Faq faqs={t.faqs} />

        <ul className="space-y-2 text-[13px] text-muted-foreground">
          <li><Link className="hover:text-foreground" href={c.href}>{c.name} — hours, entry &amp; location →</Link></li>
          {pairs.map((p) => {
            const other = p.a.id === c.id ? p.b : p.a;
            return <li key={p.slug}><Link className="hover:text-foreground" href={`/en/compare/${p.slug}`}>{c.name} vs {other.name} →</Link></li>;
          })}
          <li><Link className="hover:text-foreground" href="/en/vip-tables">All Seoul club table prices →</Link></li>
        </ul>
      </div>
      <StickyBookBar className="lg:hidden" href={c.bookHref} label={`Request a table · ${formatWon(c.from)}`} />
    </div>
  );
}

/* ───────────────────────── 비교 ───────────────────────── */

function compareTexts(a: QaClub, b: QaClub, slug: string) {
  const url = `${BASE}/en/compare/${slug}`;
  const cheaper = a.from === b.from ? null : a.from < b.from ? a : b;
  const title = `${a.name} vs ${b.name} — Table Price, Music & Nights (${YEAR}) | NightFlow`;
  const desc = `${a.name} vs ${b.name} in ${a.areaLabel}, Seoul: table minimum ${formatWon(a.from)} vs ${formatWon(b.from)}${cheaper ? ` (${cheaper.name} is cheaper)` : " (same minimum)"}, open nights, entry and music side by side. Book either in English, no deposit.`;
  const faqs = [
    { q: `Which is cheaper, ${a.name} or ${b.name}?`, a: cheaper
      ? `${cheaper.name}: its table minimum is ${formatWon(cheaper.from)} vs ${formatWon((cheaper === a ? b : a).from)} — ${formatWon(Math.abs(a.from - b.from))} less for the whole table.`
      : `Both start at ${formatWon(a.from)} minimum spend for the table. Compare the menus below to see what each buys.` },
    ...(a.openNights && b.openNights ? [{ q: "Which nights are they open?", a: `${a.name}: ${a.openNights}. ${b.name}: ${b.openNights}.` }] : []),
    { q: "Can I book both through NightFlow?", a: `Yes. Send a request for either club — NightFlow checks with the club and emails the table and final price before the night. ${HOW}` },
    { q: "Who can go?", a: "Everyone 19+ (in 2027: born 2008 or earlier) with a physical passport." },
  ];
  return { url, title, desc, faqs, cheaper };
}

export async function compareMetadata(slug: string): Promise<Metadata> {
  const p = await findPair(slug);
  if (!p) return {};
  const t = compareTexts(p.a, p.b, p.slug);
  return {
    title: { absolute: t.title },
    description: t.desc,
    keywords: [`${p.a.name} vs ${p.b.name}`, `${p.b.name} vs ${p.a.name}`, `${p.a.name} or ${p.b.name}`, `best club ${p.a.areaLabel}`, `${p.a.areaLabel} club table price`],
    alternates: { canonical: t.url, languages: { "en-US": t.url, "x-default": t.url } },
    openGraph: { title: t.title, description: t.desc, url: t.url, locale: "en_US", type: "website",
      images: [{ url: `${BASE}/api/og?title=${encodeURIComponent(`${p.a.name} vs ${p.b.name}`)}&sub=${encodeURIComponent(`${p.a.areaLabel} · table price side by side`)}&lang=en`, width: 1200, height: 630 }] },
  };
}

export async function ComparePage({ slug }: { slug: string }) {
  const p = await findPair(slug);
  if (!p) notFound();
  const { a, b } = p;
  const t = compareTexts(a, b, p.slug);
  const usd = await usdFn();

  const rows: { label: string; a: string | null; b: string | null }[] = [
    { label: "Table minimum", a: formatWon(a.from), b: formatWon(b.from) },
    { label: "Each for 6", a: each(a.from, 6), b: each(b.from, 6) },
    { label: "Each for 10", a: each(a.from, 10), b: each(b.from, 10) },
    { label: "Table charge", a: a.tableCharge ? formatWon(a.tableCharge) : null, b: b.tableCharge ? formatWon(b.tableCharge) : null },
    { label: "Open", a: a.openNights, b: b.openNights },
    { label: "Walk-in entry", a: a.entry, b: b.entry },
    { label: "Music", a: a.genres.join(", ") || null, b: b.genres.join(", ") || null },
    { label: "Cheapest set", a: a.menu[0] ? `${a.menu[0].name} · ${formatWon(a.menu[0].price)}` : null, b: b.menu[0] ? `${b.menu[0].name} · ${formatWon(b.menu[0].price)}` : null },
  ].filter((r) => r.a || r.b);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${t.url}#page`, url: t.url, name: t.title, description: t.desc, inLanguage: "en" },
      { "@type": "FAQPage", mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "NightFlow", item: `${BASE}/en` },
        { "@type": "ListItem", position: 2, name: `${a.name} vs ${b.name}`, item: t.url },
      ] },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-0">
      <ForeignPageTracker kind="info" lang="en" meta={{ page: "compare", pair: p.slug }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-16 space-y-8">
        <header className="space-y-2">
          <Link href="/en/vip-tables" className="text-[12px] text-muted-foreground hover:text-foreground">← All club table prices</Link>
          <h1 className="text-[28px] font-black tracking-tight leading-[1.15] break-keep">{a.name} vs {b.name}</h1>
          <p className="text-[14px] text-muted-foreground break-keep">
            {a.areaLabel}, Seoul. {t.cheaper ? `${t.cheaper.name} is ${formatWon(Math.abs(a.from - b.from))} cheaper for the table.` : `Same table minimum — ${formatWon(a.from)}.`}
          </p>
        </header>

        <section id="book-cta" className="grid grid-cols-2 gap-2.5">
          {[a, b].map((c) => {
            const d = usd(c.from);
            return (
              <div key={c.id} className="rounded-2xl bg-card border border-border p-3 flex flex-col gap-2">
                {c.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.thumb} alt={c.name} width={160} height={96} loading="eager" className="w-full h-24 rounded-xl object-cover bg-black" />
                ) : null}
                <Link href={c.href} className="text-[15px] font-black leading-tight hover:text-brand-amber">{c.name}</Link>
                <p className="text-[18px] font-black tabular-nums leading-tight">{formatWon(c.from)}</p>
                {d && <p className="text-[11px] font-bold text-muted-foreground -mt-1.5">≈ {d}</p>}
                <Link rel="nofollow" data-nf-track="book_cta_pick" data-nf-label={c.name} href={c.bookHref}
                  className="mt-auto block rounded-xl bg-inverse text-inverse-foreground py-2.5 font-black text-[13px] text-center hover:opacity-90 transition-opacity">
                  Request {c.name}
                </Link>
              </div>
            );
          })}
        </section>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">Side by side</h2>
          <div className="rounded-2xl border border-border bg-card divide-y divide-border text-[13px]">
            <div className="grid grid-cols-[1fr_1.2fr_1.2fr] gap-2 px-3 py-2.5 font-black">
              <span />
              <span>{a.name}</span>
              <span>{b.name}</span>
            </div>
            {rows.map((r) => (
              <div key={r.label} className="grid grid-cols-[1fr_1.2fr_1.2fr] gap-2 px-3 py-2.5">
                <span className="text-muted-foreground">{r.label}</span>
                <span className="font-bold break-keep">{r.a ?? "—"}</span>
                <span className="font-bold break-keep">{r.b ?? "—"}</span>
              </div>
            ))}
          </div>
          <p className="text-[12px] text-muted-foreground">Prices from each club&apos;s own menu. Weekend prices can be higher.</p>
        </section>

        <Faq faqs={t.faqs} />

        <ul className="space-y-2 text-[13px] text-muted-foreground">
          <li><Link className="hover:text-foreground" href={`${a.href}/table-price`}>{a.name} table price →</Link></li>
          <li><Link className="hover:text-foreground" href={`${b.href}/table-price`}>{b.name} table price →</Link></li>
          <li><Link className="hover:text-foreground" href={`/en/clubs/${a.areaSlug}`}>All {a.areaLabel} clubs →</Link></li>
        </ul>
      </div>
      <StickyBookBar className="lg:hidden" href="/flags/new?lang=en" label="Request a table" />
    </div>
  );
}

/* ───────────────────────── 가격 지수 ─────────────────────────
   /en/seoul-club-table-price-index (2026-12-14) — ChatGPT·기자·블로거가 "서울 클럽 테이블 얼마"를
   인용할 원본. /en/vip-tables(23곳 목록)와 달리 지역별 대표 숫자(중간값·최저·최고)·기준 월·계산 방법·
   인용 문구·CSV를 준다. 대상은 NightFlow로 예약 가능한 클럽만(메뉴판 가격이 있는 곳). */

export const INDEX_PATH = "/en/seoul-club-table-price-index";

const median = (xs: number[]) => {
  const s = [...xs].sort((p, q) => p - q);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

function indexMonth() {
  return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "Asia/Seoul" });
}

export async function loadIndex() {
  const order = ["gangnam", "hongdae", "itaewon"];
  const rank = (c: QaClub) => { const i = order.indexOf(c.areaSlug); return i < 0 ? 99 : i; };
  const clubs = (await loadQaClubs()).slice().sort((p, q) => rank(p) - rank(q) || p.from - q.from);
  const areas = order
    .map((slug) => {
      const cs = clubs.filter((c) => c.areaSlug === slug);
      if (!cs.length) return null;
      const xs = cs.map((c) => c.from);
      return { slug, label: cs[0].areaLabel, count: cs.length, low: Math.min(...xs), median: median(xs), high: Math.max(...xs), cheapest: cs.reduce((m, c) => (c.from < m.from ? c : m)) };
    })
    .filter((a): a is NonNullable<typeof a> => !!a);
  // 전체 중간값은 안 쓴다 — 지역 가격대가 3배 차이라 섞으면 실제로 없는 가격(₩525,000)이 나오고 강남을 싸 보이게 한다.
  const all = clubs.map((c) => c.from);
  return { clubs, areas, month: indexMonth(), overallLow: all.length ? Math.min(...all) : 0 };
}

function indexTexts(d: Awaited<ReturnType<typeof loadIndex>>) {
  const url = `${BASE}${INDEX_PATH}`;
  const g = d.areas.find((a) => a.slug === "gangnam");
  const title = `Seoul Club Table Price Index — ${d.month} | NightFlow`;
  const desc = `How much is a club table in Seoul? ${d.month}: ${d.areas.map((a) => `${a.label} median ${formatWon(a.median)}`).join(", ")} minimum spend for the whole table, from ${d.clubs.length} clubs' own menus. Price per person, method and data.`;
  const cite = `NightFlow Seoul Club Table Price Index, ${d.month}. ${url}`;
  const faqs = [
    { q: "How much is a club table in Seoul?", a: `It depends on the area. In ${d.month}, across ${d.clubs.length} bookable Seoul clubs, the table minimum for the whole group is ${d.areas.map((a) => `${formatWon(a.low)}–${formatWon(a.high)} in ${a.label} (median ${formatWon(a.median)})`).join(", ")}.` },
    ...(g ? [{ q: "How much is a table in Gangnam per person?", a: `At the Gangnam median of ${formatWon(g.median)}, that is about ${each(g.median, 6)} each for 6 people or ${each(g.median, 10)} each for 10.` }] : []),
    { q: "What does the minimum spend include?", a: HOW },
    { q: "How is this index made?", a: `Each number is the lowest table minimum on the club's own menu, as entered with the club on NightFlow. Only clubs you can book through NightFlow are counted. The page reads the live data and is checked against menus every month; weekend and holiday prices can be higher.` },
  ];
  return { url, title, desc, cite, faqs };
}

export async function priceIndexMetadata(): Promise<Metadata> {
  const d = await loadIndex();
  const t = indexTexts(d);
  return {
    title: { absolute: t.title },
    description: t.desc,
    keywords: ["Seoul club table price", "how much is a club table in Seoul", "Seoul nightclub table cost", "Gangnam club table price", "Hongdae club table price", "Itaewon club table price", "Seoul club minimum spend", "Korea club bottle price"],
    alternates: { canonical: t.url, languages: { "en-US": t.url, "x-default": t.url } },
    openGraph: { title: t.title, description: t.desc, url: t.url, locale: "en_US", type: "article",
      images: [{ url: `${BASE}/api/og?title=${encodeURIComponent("Seoul Club Table Price Index")}&sub=${encodeURIComponent(`${d.month} · ${d.areas.map((a) => `${a.label} ${formatWon(a.median)}`).join(" · ")}`)}&lang=en`, width: 1200, height: 630 }] },
  };
}

export async function PriceIndexPage() {
  const d = await loadIndex();
  if (!d.clubs.length) notFound();
  const t = indexTexts(d);
  const usd = await usdFn();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Dataset", "@id": `${t.url}#data`, name: "Seoul Club Table Price Index", description: t.desc, url: t.url,
        temporalCoverage: new Date().toISOString().slice(0, 7), spatialCoverage: "Seoul, South Korea", isAccessibleForFree: true,
        license: "https://creativecommons.org/licenses/by/4.0/",
        creator: { "@type": "Organization", name: "NightFlow", url: `${BASE}/en` },
        variableMeasured: ["Table minimum spend (KRW)", "Price per person (KRW)"],
        distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${t.url}/data.csv` }] },
      { "@type": "FAQPage", mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "NightFlow", item: `${BASE}/en` },
        { "@type": "ListItem", position: 2, name: "Seoul Club Table Price Index", item: t.url },
      ] },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-0">
      <ForeignPageTracker kind="info" lang="en" meta={{ page: "price-index" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-16 space-y-8">
        <header className="space-y-2">
          <p className="text-[12px] font-bold text-brand-amber">{d.month} · {d.clubs.length} clubs · from their own menus</p>
          <h1 className="text-[28px] font-black tracking-tight leading-[1.15] break-keep">Seoul Club Table Price Index</h1>
          <p className="text-[14px] text-muted-foreground break-keep">
            Median table minimum for the whole group: {d.areas.map((a, i) => (
              <span key={a.slug}>{i > 0 ? (i === d.areas.length - 1 ? " and " : ", ") : ""}<b className="text-foreground">{formatWon(a.median)}</b> in {a.label}</span>
            ))}. The lowest in the index is {formatWon(d.overallLow)}.
          </p>
        </header>

        <section id="book-cta" className="grid gap-2.5 sm:grid-cols-3">
          {d.areas.map((a) => {
            const u = usd(a.median);
            return (
              <div key={a.slug} className="rounded-2xl bg-card border border-border p-4 space-y-1.5">
                <p className="text-[13px] font-black">{a.label}</p>
                <p className="text-[11px] text-muted-foreground">Median · {a.count} clubs</p>
                <p className="text-[22px] font-black tabular-nums leading-none">{formatWon(a.median)}</p>
                {u && <p className="text-[11px] font-bold text-muted-foreground">≈ {u}</p>}
                <p className="text-[12px] text-muted-foreground">{formatWon(a.low)} – {formatWon(a.high)}</p>
                <p className="text-[12px] text-muted-foreground">≈ {each(a.median, 6)} each for 6</p>
                <Link href={a.cheapest.bookHref} rel="nofollow" data-nf-track="book_cta_pick" data-nf-label={a.cheapest.name}
                  className="mt-1 block rounded-xl bg-inverse text-inverse-foreground py-2.5 font-black text-[13px] text-center hover:opacity-90 transition-opacity">
                  Request a table in {a.label}
                </Link>
              </div>
            );
          })}
        </section>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">Every club in the index</h2>
          <div className="rounded-2xl border border-border bg-card divide-y divide-border text-[13px]">
            <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2 px-3 py-2.5 font-black">
              <span>Club</span><span>Table minimum</span><span>Each for 6</span>
            </div>
            {d.clubs.map((c) => (
              <div key={c.id} className="grid grid-cols-[1.4fr_1fr_1fr] gap-2 px-3 py-2.5">
                <span className="min-w-0">
                  <Link href={`${c.href}/table-price`} className="font-bold hover:text-brand-amber break-keep">{c.name}</Link>
                  <span className="block text-[11px] text-muted-foreground">{c.areaLabel}{c.openNights ? ` · ${c.openNights}` : ""}</span>
                </span>
                <span className="font-black tabular-nums">{formatWon(c.from)}</span>
                <span className="font-bold tabular-nums text-muted-foreground">{each(c.from, 6)}</span>
              </div>
            ))}
          </div>
          <p className="text-[12px] text-muted-foreground">Weekend and holiday prices can be higher. A club&apos;s table charge, if any, is shown on its own page.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">How this index is made</h2>
          <ul className="space-y-1.5 text-[14px] text-muted-foreground leading-relaxed break-keep list-disc pl-5">
            <li>Each number is the lowest table minimum spend on the club&apos;s own menu, as entered with the club on NightFlow.</li>
            <li>Only clubs you can book a table at through NightFlow are counted ({d.clubs.length} in {d.month}).</li>
            <li>&quot;Each for 6&quot; is the minimum divided by six, rounded to ₩1,000.</li>
            <li>The page reads live data and is checked against club menus every month.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-[17px] font-black">Use these numbers</h2>
          <p className="text-[13px] text-muted-foreground break-keep">Free to quote with a link back (CC BY 4.0). Please cite as:</p>
          <p className="rounded-xl border border-border bg-card px-3 py-2.5 text-[13px] font-bold break-all select-all">{t.cite}</p>
          <a href={`${INDEX_PATH}/data.csv`} className="inline-block text-[13px] font-bold underline underline-offset-2 hover:text-brand-amber">Download the data (CSV)</a>
        </section>

        <Faq faqs={t.faqs} />

        <ul className="space-y-2 text-[13px] text-muted-foreground">
          <li><Link className="hover:text-foreground" href="/en/vip-tables">Seoul club table prices with menus →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/club-prices">Seoul club entry fees →</Link></li>
          <li><Link className="hover:text-foreground" href="/en/clubs/gangnam">Gangnam clubs →</Link></li>
        </ul>
      </div>
      <StickyBookBar className="lg:hidden" href="/flags/new?lang=en" label="Request a table" />
    </div>
  );
}
