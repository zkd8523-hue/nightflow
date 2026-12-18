import Image from "next/image";
import Link from "next/link";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { CTA_CLASS } from "@/components/foreign/InfoBlocks";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { clubFloor } from "@/lib/clubs/tablePricing";
import { approxLocal, fetchClubsByName, type NamedClub } from "@/lib/foreign/premiumMenu";
import { getKrwRates } from "@/lib/utils/currency";

// /{en,ja,zh,zh-tw}/kpop-clubs 공용 화면(2026-12-18 가독성 개편). 메타데이터는 각 라우트에 있다.
// 방문 110명 중 폼 1명이었다 — 로고도 없고, 예약되는 곳과 그냥 가는 곳이 섞여 있었다.
// 예약 가능 여부·시작가는 글에 박지 않고 DB로 판정한다(계약이 바뀌면 거짓이 되므로).

type Lang = "en" | "ja" | "zh" | "zh-tw";
type VenueKey = "NB2" | "Purple" | "Club Ace" | "DM SEOUL" | "Dokkebi";
type VenueCopy = { line: string; vibe: string; bestFor: string };

const VENUES: { key: VenueKey; name: string; area: "hongdae" | "gangnam" }[] = [
  { key: "NB2", name: "NB2 (Noise Basement 2)", area: "hongdae" },
  { key: "Purple", name: "Club Purple", area: "hongdae" },
  { key: "Club Ace", name: "Club ACE", area: "gangnam" },
  { key: "DM SEOUL", name: "DM SEOUL", area: "gangnam" },
  { key: "Dokkebi", name: "Club Dokkaebi", area: "hongdae" },
];

type Copy = {
  h1: string; listName: string; breadcrumb: string; intro: string;
  lead: [string, string, string]; // 앞 · 강조 · 뒤
  area: { hongdae: string; gangnam: string };
  walkH2: string; bookH2: string; lineBig: string; lineText: string;
  perTable: string; book: string; cta: string; walkJump: string; from: (p: string) => string;
  aboutH2: string; bestFor: string; tipsH2: string; tips: string;
  moreH2: string; more: { href: string; label: string }[];
  agoda: "foreign_info" | "foreign_kpop";
  venues: Record<VenueKey, VenueCopy>;
};

const COPY: Record<Lang, Copy> = {
  en: {
    h1: "K-Pop Clubs in Seoul", listName: "K-Pop Clubs in Seoul", breadcrumb: "K-Pop Clubs",
    intro: "Where K-pop fans actually go in Seoul. Honest guide to the nightclubs spinning idol hits all night — Hongdae, Gangnam, real prices, English-friendly venues.",
    lead: ["First time? Start with ", "NB2 in Hongdae", ". Coming as a group? Book a table."],
    area: { hongdae: "Hongdae", gangnam: "Gangnam" },
    walkH2: "Just walk in", bookH2: "Book a table in English", lineBig: "90 min", lineText: "The weekend line at NB2 can run this long.",
    perTable: "Prices are per table, not per person.", book: "Book", cta: "Book a table", walkJump: "Just walk in", from: (p) => `From ${p}`,
    aboutH2: "More about each club", bestFor: "Best for", tipsH2: "Booking Tips for K-Pop Tourists",
    tips: "Most K-pop tourists head to NB2 in Hongdae. It works — but the line on weekends can be 90 minutes. If you want a table and the easiest way in, book with NightFlow and we contact Hongdae K-pop clubs directly for you, in English.",
    moreH2: "Related Guides",
    more: [
      { href: "/en/hiphop-clubs", label: "Hip-Hop Clubs in Seoul" },
      { href: "/en/clubs/hongdae", label: "Hongdae Clubs — Full guide" },
      { href: "/en/clubs/gangnam", label: "Gangnam Clubs — Full guide" },
      { href: "/en/vip-tables", label: "Seoul VIP Table Booking" },
      { href: "/en/faq", label: "Seoul Club FAQ" },
    ],
    agoda: "foreign_info",
    venues: {
      NB2: { line: "Hip-hop and K-pop all night", vibe: "Iconic K-pop nightclub. YG-owned, hip-hop + K-pop bangers all night. Highest international tourist concentration in Seoul.", bestFor: "First-time K-pop fan tourists" },
      Purple: { line: "Hip-hop with K-pop drops", vibe: "Hip-hop heavy but plenty of K-pop drops. Beginner-friendly, no strict door policy.", bestFor: "Casual K-pop + hip-hop night" },
      "Club Ace": { line: "EDM, K-pop floor on busy nights", vibe: "Large EDM club with K-pop floor on busy nights. Polished crowd, dress code applies.", bestFor: "EDM + K-pop combined night" },
      "DM SEOUL": { line: "Hip-hop, K-pop, EDM · Fri & Sat", vibe: "Gangnam’s go-to hip-hop lounge, open Fri & Sat nights, with K-pop and EDM mixed in.", bestFor: "K-pop + hip-hop in Gangnam on a lower table budget" },
      Dokkebi: { line: "Hip-hop and K-pop hits", vibe: "Hip-hop focused but spins K-pop hits regularly. Premium production, lively crowd.", bestFor: "K-pop fans who also like hip-hop" },
    },
  },
  ja: {
    h1: "ソウルのK-POPクラブ", listName: "ソウルK-POPクラブ", breadcrumb: "K-POPクラブ",
    intro: "K-POPファンが実際にソウルで行く場所。アイドルヒットを一晩中流すナイトクラブの正直なガイド — 弘大、江南、本物の価格、日本語フレンドリーな場所。",
    lead: ["初めてなら", "弘大のNB2", "から。グループならテーブル予約が便利です。"],
    area: { hongdae: "弘大", gangnam: "江南" },
    walkH2: "予約なしで行く", bookH2: "テーブルを予約する", lineBig: "90分", lineText: "週末のNB2は、これくらい並ぶことがあります。",
    perTable: "料金は1人ではなく1テーブルの金額です。", book: "予約", cta: "テーブルを予約", walkJump: "予約なしで行く", from: (p) => `${p}〜`,
    aboutH2: "各クラブについて詳しく", bestFor: "最適", tipsH2: "K-POP観光客向け予約のヒント",
    tips: "ほとんどのK-POP観光客は弘大NB2に直行。可能ですが、週末は90分待ちもあります。テーブル予約でスムーズに入りたい場合、NightFlowで予約すれば弘大K-POPクラブに韓国語で直接連絡して席をリクエストし、お客様には日本語でオンラインでご連絡します。",
    moreH2: "関連ガイド",
    more: [
      { href: "/ja/clubs/hongdae", label: "弘大クラブ — 完全ガイド" },
      { href: "/ja/clubs/gangnam", label: "江南クラブ — 完全ガイド" },
      { href: "/ja/vip-tables", label: "ソウルVIPルーム予約" },
      { href: "/ja/faq", label: "ソウルクラブ FAQ" },
    ],
    agoda: "foreign_kpop",
    venues: {
      NB2: { line: "ヒップホップとK-POPを一晩中", vibe: "象徴的なK-POPナイトクラブ。YG所有、ヒップホップ+K-POPの名曲を一晩中。ソウル最高の国際観光客集中度。", bestFor: "初めての韓国旅行のK-POPファン" },
      Purple: { line: "ヒップホップ中心、K-POPも", vibe: "ヒップホップ中心だが、K-POPドロップも頻繁。初心者フレンドリー、厳格なドアポリシーなし。", bestFor: "ヒップホップ + K-POPカジュアル夜" },
      "Club Ace": { line: "EDM、混む夜はK-POPフロアも", vibe: "大型EDMクラブで、混雑する夜にはK-POPフロアあり。洗練された客層、ドレスコードあり。", bestFor: "EDM + K-POP組み合わせ夜" },
      "DM SEOUL": { line: "ヒップホップ・K-POP・EDM（金土）", vibe: "江南を代表するヒップホップ・ラウンジ。営業は金・土の夜、K-POPとEDMも流れます。", bestFor: "江南でK-POP＋ヒップホップを低めの予算で" },
      Dokkebi: { line: "ヒップホップとK-POPヒット", vibe: "ヒップホップフォーカスだが、K-POPヒットを定期的に。プレミアム制作、活気ある客層。", bestFor: "ヒップホップも好きなK-POPファン" },
    },
  },
  zh: {
    h1: "首尔 K-POP 夜店", listName: "首尔 K-POP 夜店", breadcrumb: "K-POP 夜店",
    intro: "K-POP 粉丝真正去首尔的地方。整夜播放偶像金曲的夜店诚实指南 — 弘大、江南、真实价格、中文友好场所。",
    lead: ["第一次去？先去", "弘大 NB2", "。一群人去，订卡座更方便。"],
    area: { hongdae: "弘大", gangnam: "江南" },
    walkH2: "直接去就行", bookH2: "预订卡座", lineBig: "90 分钟", lineText: "周末 NB2 门口可能要排这么久。",
    perTable: "价格按每桌计算，不是按人。", book: "预订", cta: "预订卡座", walkJump: "直接去就行", from: (p) => `${p}起`,
    aboutH2: "每家夜店的详细介绍", bestFor: "最适合", tipsH2: "K-POP 游客预订建议",
    tips: "大多数 K-POP 游客直接前往弘大 NB2。可行 — 但周末排队可能 90 分钟。如果您想预订包间、更顺利地入场，通过 NightFlow 预订，我们会用韩语直接联系弘大 K-POP 夜店确认座位，并在线上用中文回复您。",
    moreH2: "相关指南",
    more: [
      { href: "/zh/clubs/hongdae", label: "弘大夜店 — 完整指南" },
      { href: "/zh/clubs/gangnam", label: "江南夜店 — 完整指南" },
      { href: "/zh/vip-tables", label: "首尔 VIP 包间预订" },
      { href: "/zh/faq", label: "首尔夜店 FAQ" },
    ],
    agoda: "foreign_kpop",
    venues: {
      NB2: { line: "整夜嘻哈和 K-POP", vibe: "标志性 K-POP 夜店。YG 旗下，嘻哈+K-POP 金曲整夜。首尔国际游客集中度最高。", bestFor: "首次访韩 K-POP 粉丝游客" },
      Purple: { line: "嘻哈为主，也放 K-POP", vibe: "嘻哈为主，但 K-POP 金曲频繁播放。新手友好，无严格门控。", bestFor: "嘻哈 + K-POP 随性夜" },
      "Club Ace": { line: "EDM，热闹的夜晚有 K-POP 楼层", vibe: "大型 EDM 夜店，繁忙夜晚设 K-POP 楼层。时尚人群，有着装要求。", bestFor: "EDM + K-POP 结合夜" },
      "DM SEOUL": { line: "嘻哈、K-POP、EDM · 周五六", vibe: "江南代表性的嘻哈 Lounge，仅周五、周六夜间营业，也会放 K-POP 和 EDM。", bestFor: "在江南玩 K-POP + 嘻哈，预算更低" },
      Dokkebi: { line: "嘻哈和 K-POP 金曲", vibe: "嘻哈为主，但定期播放 K-POP 金曲。高端制作，氛围热烈。", bestFor: "同时喜欢嘻哈的 K-POP 粉丝" },
    },
  },
  "zh-tw": {
    h1: "首爾 K-POP 夜店", listName: "首爾 K-POP 夜店", breadcrumb: "K-POP 夜店",
    intro: "K-POP 粉絲真正會去首爾的地方。整夜播放偶像金曲的夜店誠實指南 — 弘大、江南、真實價格、中文友善場所。",
    lead: ["第一次去？先去", "弘大 NB2", "。一群人去，訂包廂更方便。"],
    area: { hongdae: "弘大", gangnam: "江南" },
    walkH2: "直接去就行", bookH2: "訂包廂", lineBig: "90 分鐘", lineText: "週末 NB2 門口可能要排這麼久。",
    perTable: "價格是每桌計算，不是每人。", book: "預訂", cta: "訂包廂", walkJump: "直接去就行", from: (p) => `${p}起`,
    aboutH2: "每家夜店的詳細介紹", bestFor: "最適合", tipsH2: "K-POP 旅客預訂建議",
    tips: "大多數 K-POP 旅客直接前往弘大 NB2。可行 — 但週末排隊可能 90 分鐘。如果您想預訂包廂、更順利地入場，透過 NightFlow 預訂，我們會用韓語直接聯絡弘大 K-POP 夜店確認座位，並在線上用中文回覆您。",
    moreH2: "相關指南",
    more: [
      { href: "/zh-tw/clubs/hongdae", label: "弘大夜店 — 完整指南" },
      { href: "/zh-tw/clubs/gangnam", label: "江南夜店 — 完整指南" },
      { href: "/zh-tw/vip-tables", label: "首爾 VIP 包廂預訂" },
      { href: "/zh-tw/faq", label: "首爾夜店 FAQ" },
    ],
    agoda: "foreign_kpop",
    venues: {
      NB2: { line: "整夜嘻哈和 K-POP", vibe: "指標性 K-POP 夜店。YG 旗下，嘻哈+K-POP 金曲整夜。首爾國際旅客集中度最高。", bestFor: "首次訪韓 K-POP 粉絲旅客" },
      Purple: { line: "嘻哈為主，也放 K-POP", vibe: "嘻哈為主，但 K-POP 金曲頻繁播放。新手友善，無嚴格門禁。", bestFor: "嘻哈 + K-POP 隨性夜" },
      "Club Ace": { line: "EDM，熱鬧的夜晚有 K-POP 樓層", vibe: "大型 EDM 夜店，繁忙夜晚設 K-POP 樓層。時尚人群，有服裝要求。", bestFor: "EDM + K-POP 結合夜" },
      "DM SEOUL": { line: "嘻哈、K-POP、EDM · 週五六", vibe: "江南代表性的嘻哈 Lounge，僅週五、週六夜間營業，也會放 K-POP 和 EDM。", bestFor: "在江南玩 K-POP + 嘻哈，預算較低" },
      Dokkebi: { line: "嘻哈和 K-POP 金曲", vibe: "嘻哈為主，但定期播放 K-POP 金曲。高端製作，氣氛熱烈。", bestFor: "同時喜歡嘻哈的 K-POP 粉絲" },
    },
  },
};

type Venue = (typeof VENUES)[number] & { club?: NamedClub };

function VenueRow({ v, c, lang, price }: { v: Venue; c: Copy; lang: Lang; price: string | null }) {
  const body = (
    <>
      {v.club?.image ? (
        <Image src={v.club.image} alt={`${v.name} logo`} width={76} height={76} className="w-[76px] h-[76px] rounded-xl object-cover shrink-0" />
      ) : (
        <span aria-hidden="true" className="w-[76px] h-[76px] rounded-xl bg-muted shrink-0 flex items-center justify-center text-[20px] font-black">{v.name[0]}</span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-black text-foreground leading-tight">{v.name}</span>
        <span className="block mt-1 text-[13px] text-muted-foreground leading-snug break-keep">{c.area[v.area]} · {c.venues[v.key].line}</span>
        {price && <span className="block mt-1 text-[15px] font-black text-brand-amber">{c.from(price)}</span>}
      </span>
    </>
  );
  return (
    <li className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border">
      {v.club?.href ? (
        <Link href={v.club.href} data-nf-track="info_club_link" className="flex items-center gap-3.5 min-w-0 flex-1 hover:opacity-80">{body}</Link>
      ) : (
        <div className="flex items-center gap-3.5 min-w-0 flex-1">{body}</div>
      )}
      {v.club && price ? (
        <Link rel="nofollow" data-nf-track="info_club_book" href={`/flags/new?lang=${lang}&area=${encodeURIComponent(v.club.area)}&club=${v.club.id}`}
          aria-label={`${c.book} ${v.name}`}
          className="shrink-0 min-h-[44px] px-4 flex items-center rounded-xl bg-amber-500 text-black text-[14px] font-black hover:bg-amber-400 transition-colors">
          {c.book}
        </Link>
      ) : (
        v.club?.href && <span aria-hidden="true" className="shrink-0 pr-1 text-[18px] text-muted-foreground">→</span>
      )}
    </li>
  );
}

export async function KpopClubsPage({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const url = `https://nightflow.kr/${lang}/kpop-clubs`;
  const [clubs, fx] = await Promise.all([fetchClubsByName(lang, VENUES.map((v) => v.key)), getKrwRates()]);
  const venues: Venue[] = VENUES.map((v) => ({ ...v, club: clubs.get(v.key.toLowerCase()) }));
  const floorOf = (v: Venue) => clubFloor(v.club?.id, v.club?.area);
  const walkIn = venues.filter((v) => !v.club?.bookable);
  // 싼 곳부터 — 부담 낮은 선택지를 먼저 보여준다
  const bookable = venues.filter((v) => v.club?.bookable).sort((a, b) => floorOf(a) - floorOf(b));
  const bookHref = `/flags/new?lang=${lang}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": `${url}/#itemlist`,
        name: c.listName,
        numberOfItems: VENUES.length,
        itemListElement: VENUES.map((v, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "NightClub", name: v.name, address: { "@type": "PostalAddress", addressLocality: c.area[v.area], addressCountry: "KR" } },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: `https://nightflow.kr/${lang}` },
          { "@type": "ListItem", position: 2, name: c.breadcrumb, item: url },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="info" lang={lang} meta={{ page: "kpop-clubs" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="[overflow-wrap:anywhere] max-w-2xl mx-auto px-5 pt-8 pb-28 space-y-9">
        <header className="space-y-4">
          <div className="relative -mx-5 -mt-8 h-[230px] sm:h-[300px] overflow-hidden sm:rounded-b-2xl">
            <Image src="/images/kpop-clubs-hero.webp" alt="" fill priority sizes="(min-width: 672px) 672px, 100vw" className="object-cover object-[50%_40%]" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/20 to-background" />
            <Link href={`/${lang}`} data-nf-track="breadcrumb_home" className="absolute left-5 top-5 text-[12px] text-foreground hover:opacity-80">← NightFlow</Link>
            <h1 className="absolute inset-x-5 bottom-1 text-[32px] font-black tracking-tight leading-[1.12] break-keep">{c.h1}</h1>
          </div>
          <p className="text-[17px] leading-relaxed break-keep text-muted-foreground">
            {c.lead[0]}<strong className="font-extrabold text-foreground">{c.lead[1]}</strong>{c.lead[2]}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <Link id="book-cta" rel="nofollow" data-nf-track="book_cta" href={bookHref} className={CTA_CLASS}>{c.cta}</Link>
            <a href="#walk-in" data-nf-track="jump_walk_in" className="flex items-center justify-center min-h-[54px] rounded-xl border border-border bg-card font-black text-[16px] hover:border-foreground transition-colors">{c.walkJump}</a>
          </div>
        </header>

        {bookable.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[21px] font-black tracking-tight break-keep">{c.bookH2}</h2>
            <ul className="space-y-2.5">
              {bookable.map((v) => <VenueRow key={v.key} v={v} c={c} lang={lang} price={approxLocal(floorOf(v), lang, fx.rates)} />)}
            </ul>
            <p className="text-[13px] text-muted-foreground">{c.perTable}</p>
          </section>
        )}

        {walkIn.length > 0 && (
          <section id="walk-in" className="space-y-3 scroll-mt-6">
            <h2 className="text-[21px] font-black tracking-tight break-keep">{c.walkH2}</h2>
            <ul className="space-y-2.5">
              {walkIn.map((v) => <VenueRow key={v.key} v={v} c={c} lang={lang} price={null} />)}
            </ul>
            <p className="flex items-center gap-3 px-4 py-3.5 rounded-xl border border-border">
              <strong className="shrink-0 text-[24px] leading-none font-black text-brand-amber">{c.lineBig}</strong>
              <span className="text-[13px] leading-snug text-muted-foreground break-keep">{c.lineText}</span>
            </p>
          </section>
        )}

        {/* 긴 설명은 접어 두되 HTML에는 남긴다 — 검색 유입이 이 글에서 나온다 */}
        <section className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
          <details className="group">
            <summary data-nf-track="about_open" className="cursor-pointer list-none [&::-webkit-details-marker]:hidden min-h-[52px] px-4 py-3 flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold break-keep">{c.aboutH2}</h2>
              <span aria-hidden="true" className="shrink-0 text-[20px] leading-none text-brand-amber transition-transform group-open:rotate-45">+</span>
            </summary>
            <div className="px-4 pb-4 space-y-4 text-[14px] leading-relaxed text-muted-foreground break-keep">
              <p>{c.intro}</p>
              {venues.map((v) => (
                <div key={v.key}>
                  <h3 className="font-bold text-foreground">{v.name} · {c.area[v.area]}</h3>
                  <p>{c.venues[v.key].vibe}</p>
                  <p>{c.bestFor}: {c.venues[v.key].bestFor}</p>
                </div>
              ))}
            </div>
          </details>
          <details className="group">
            <summary data-nf-track="faq_open" className="cursor-pointer list-none [&::-webkit-details-marker]:hidden min-h-[52px] px-4 py-3 flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold break-keep">{c.tipsH2}</h2>
              <span aria-hidden="true" className="shrink-0 text-[20px] leading-none text-brand-amber transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="px-4 pb-4 text-[14px] leading-relaxed text-muted-foreground break-keep">{c.tips}</p>
          </details>
        </section>

        <AgodaStrip lang={lang} placement={c.agoda} area={null} />

        <section className="space-y-2">
          <h2 className="text-[20px] font-black">{c.moreH2}</h2>
          <ul className="text-[14px] text-muted-foreground">
            {c.more.map((m) => <li key={m.href}><Link className="inline-block py-2 hover:text-foreground" href={m.href}>{m.label} →</Link></li>)}
          </ul>
        </section>
      </div>
      <StickyBookBar href={bookHref} label={c.cta} />
    </div>
  );
}
