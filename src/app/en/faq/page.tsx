import type { Metadata } from "next";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import Link from "next/link";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";

export const metadata: Metadata = {
  title: {
    absolute:
      "Seoul Club Booking FAQ — Korea Nightlife Questions Answered (For Foreigners)",
  },
  description:
    "Frequently asked questions about Seoul club booking for foreign travelers. Korean prices, VIP tables, dress codes, broker problems — answered in English.",
  keywords: [
    "Seoul club FAQ",
    "Korea nightlife questions",
    "Seoul club booking FAQ",
    "Gangnam club FAQ",
    "Hongdae club questions",
    "Korea club guide",
    "foreigner Seoul nightlife",
    // "Korean" 형용사 패턴
    "Korean club FAQ",
    "Korean nightlife guide",
    "Korean club questions",
    "Korean bar guide",
    "K-pop club FAQ",
    "Korean VIP table",
  ],
  alternates: {
    canonical: "https://nightflow.kr/en/faq",
    languages: {
        "ko-KR": "https://nightflow.kr/faq",
        "en-US": "https://nightflow.kr/en/faq",
        "zh-CN": "https://nightflow.kr/zh/faq",
        "zh-TW": "https://nightflow.kr/zh-tw/faq",
        "ja-JP": "https://nightflow.kr/ja/faq",
        "x-default": "https://nightflow.kr/faq",
    },
  },
  openGraph: {
    title: "Seoul Club Booking FAQ — Korea Nightlife Questions Answered",
    description:
      "Real answers about Seoul club booking, prices, dress codes, and how foreigners actually book VIP tables.",
    url: "https://nightflow.kr/en/faq",
    locale: "en_US",
    type: "website",
    images: [{ url: "https://nightflow.kr/api/og?title=Seoul+Club+FAQ&sub=Real+Answers+%E2%80%94+Booking%2C+Prices%2C+Dress+Code%2C+VIP+Tables&lang=en", width: 1200, height: 630 }],
  },
};

const FAQS = [
  {
    q: "Do I need to speak Korean to book a Seoul club?",
    a: "No. NightFlow lets foreign travelers book Seoul clubs entirely in English. You tell us the club you want (or just your budget and vibe), and we contact the club directly to request your table — no Korean required, no broker.",
  },
  {
    q: "How much does a Seoul club night cost for foreigners?",
    a: "Casual entry is ₩20,000–30,000 per person. Gangnam tables start at ₩1,400,000 at most clubs (about ₩140–230K each split among 6–10; DM SEOUL from ₩550,000). Hongdae and Itaewon tables start at ₩500,000. Through NightFlow you pay the same prices Koreans pay — no tourist tax.",
  },
  {
    q: "Which Seoul district is best for foreigners?",
    a: "Itaewon is the most foreigner-friendly with English-speaking staff and an international crowd. Hongdae is best for K-pop and hip-hop fans, walk-in friendly. Gangnam is for luxury VIP table experiences. Apgujeong is for high-end lounges with champagne service.",
  },
  {
    q: "How early should I book a Seoul club?",
    a: "Best 3–7 days before your night. Acceptable 24 hours before. Last resort same day — still works but availability is tighter. Friday/Saturday peak nights have the most action and require earlier booking.",
  },
  {
    q: "Is there a booking fee or deposit?",
    a: "No booking fee, no deposit. Submitting a request on NightFlow is free. You only pay the club directly when you arrive — at Korean prices, no broker markup.",
  },
  {
    q: "Can I book a VIP table without Korean MD connections?",
    a: "Yes. Traditional Seoul club booking required Korean MD (promoter) contacts via Instagram or KakaoTalk. NightFlow handles this for you — we contact the club directly and request your table. No connections, no language barrier.",
  },
  {
    q: "What's the dress code for Seoul clubs?",
    a: "Gangnam: smart casual minimum — no flip flops, shorts, or ripped jeans. Hongdae: anything goes including streetwear. Itaewon: international smart casual standard. Always bring your physical passport (Korean law requires ID for club entry).",
  },
  {
    q: "Do Seoul clubs accept foreigners?",
    a: "Most do. Hongdae and Itaewon clubs welcome foreigners — many actively cater to international visitors. Some Gangnam clubs have strict door policies based on appearance and Korean fluency, but pre-booked VIP table guests are essentially never turned away.",
  },
  {
    q: "Can I book a club for a group of 6 or more?",
    a: "Yes. Group sizes of 4–6 are ideal for VIP tables (best cost split per person). Above 6 you may need to book multiple tables side by side. NightFlow lets you specify group size when you submit a request, and we match you accordingly.",
  },
  {
    q: "Is there a way in without a VIP table?",
    a: "Some clubs run guest lists (게스트) — free or discounted entry if you arrive before a set time. They're arranged with club MDs in Korean, mostly over KakaoTalk, so they're hard to use as a visitor, and being on a list doesn't guarantee entry. Otherwise you pay the cover at the door. If you want it simpler, request a table through NightFlow — no deposit, you pay the club on the night.",
  },
  {
    q: "Are there clubs for specific music genres in Seoul?",
    a: "Yes. Hip-hop: Club Dokkaebi (Hongdae), Club Arzu (Cheongdam), DM Seoul (Apgujeong). EDM: Club ACE (Gangnam), Core Lounge (Apgujeong), Bermuda (Hongdae). House/Techno: Soap Seoul (Itaewon), Faust (Itaewon), Vurt (Itaewon). K-pop: NB2 (Hongdae).",
  },
  {
    q: "Can I share a table with strangers to lower the cost?",
    a: "Yes — this is called 'Share' (파티) on NightFlow. MDs sell individual seats at premium tables, so you pay 1/N of the bottle price instead of booking the whole table. Great for solo travelers or pairs who want VIP access without group cost.",
  },
];

export default function EnFaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/en" },
      { "@type": "ListItem", position: 2, name: "FAQ", item: "https://nightflow.kr/en/faq" },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="info" lang="en" meta={{ page: "faq" }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* Header */}
        <header className="space-y-4 text-center">
          <Link href="/en" className="text-[12px] text-muted-foreground hover:text-foreground">
            ← NightFlow
          </Link>
          <h1 className="text-[32px] font-black tracking-tight leading-[1.15]">
            Seoul Club Booking FAQ
          </h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">
            Real answers about Seoul nightlife, written for foreign travelers. Prices, dress codes, VIP tables, broker problems — everything you wish someone told you before your first Seoul club night.
          </p>
        </header>

        {/* FAQ list */}
        <section className="space-y-3">
          {FAQS.map((f, i) => (
            <details
              key={i}
              className="group rounded-2xl bg-card border border-border overflow-hidden"
            >
              <summary className="flex items-center justify-between gap-3 p-5 cursor-pointer list-none select-none">
                <span className="font-bold text-[15px] text-foreground leading-snug">
                  {f.q}
                </span>
                <span className="text-muted-foreground transition-transform group-open:rotate-180 shrink-0">
                  ▾
                </span>
              </summary>
              <div className="px-5 pb-5">
                <p className="text-[13px] text-muted-foreground leading-relaxed">{f.a}</p>
              </div>
            </details>
          ))}
        </section>

        {/* CTA */}
        <AgodaStrip lang="en" placement="foreign_faq" area={null} />

        <section className="space-y-3 pt-4 text-center">
          <Link rel="nofollow"
            data-nf-track="book_cta" href="/flags/new?lang=en"
            className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base hover:opacity-90 transition-colors"
          >
            🍾 Book Korean Clubs
          </Link>
          <p className="text-[12px] text-muted-foreground">
            19+ only · Bring your passport · No booking fee
          </p>
        </section>
      </div>
    </div>
  );
}
