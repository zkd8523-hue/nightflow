import type { Metadata } from "next";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "Seoul Club Guest List — How It Works (and the Easier Way In)",
  },
  description: "How Seoul club guest lists work: free or cheaper entry before a set time, arranged with club MDs in Korean. Why they're hard to use as a visitor, and the simpler option — request a table, no deposit.",
  keywords: [
    // Guest list 영어
    "Seoul club guest list",
    "Seoul club free entry",
    "Seoul nightclub guest list",
    "Seoul club cover charge",
    "Korea club guest list",
    "Korean club guest list",
    "Korea club free entry",
    "Korean nightlife guest",
    // 동네 + guest
    "Gangnam club guest list",
    "Hongdae club guest list",
    "Itaewon club guest list",
    "Gangnam free entry",
    "Hongdae free entry",
    // 일반
    "Seoul club MD",
    "Korea club promoter",
    "Seoul club discount",
    "Seoul nightclub free",
  ],
  alternates: {
    canonical: "https://nightflow.kr/en/guests",
    languages: {
        "en-US": "https://nightflow.kr/en/guests",
        "zh-CN": "https://nightflow.kr/zh/guests",
        "zh-TW": "https://nightflow.kr/zh-tw/guests",
        "ja-JP": "https://nightflow.kr/ja/guests",
        "x-default": "https://nightflow.kr/en/guests",
    },
  },
  openGraph: {
    title: "Seoul Club Guest List — How It Works for Visitors",
    description: "Guest lists are arranged in Korean with club MDs. Here's how they work, and the easier way in.",
    url: "https://nightflow.kr/en/guests",
    locale: "en_US",
    type: "website",
    images: [{ url: "https://nightflow.kr/api/og?title=Seoul+Club+Guest+List&sub=Free+Entry+to+Korean+Clubs+%E2%80%94+Weekly+Deals&lang=en", width: 1200, height: 630 }],
  },
};

export default function EnGuestsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": "https://nightflow.kr/en/guests/#service",
        name: "Seoul Club Guest List",
        provider: {
          "@type": "Organization",
          name: "NightFlow",
          url: "https://nightflow.kr/en",
        },
        areaServed: { "@type": "City", name: "Seoul" },
        description: "Explainer on Seoul club guest lists for visitors, and table requests through NightFlow.",
        serviceType: "Club Guest List",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/en" },
          { "@type": "ListItem", position: 2, name: "Guest List", item: "https://nightflow.kr/en/guests" },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* 2026-12-11: 게스트 간판(주간 게스트 딜)은 외국인이 쓰기 어렵다(운영자) — 약속 문구 대신
            게스트 리스트가 어떻게 돌아가는지 + 외국인에게 어려운 이유 + 테이블 요청 대안으로 바꿈. URL은 검색 유입 때문에 유지. */}
        <header className="space-y-4 text-center">
          <Link href="/en" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[32px] font-black tracking-tight leading-[1.15]">Seoul Club Guest List</h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">Guest lists can get you free or cheaper entry — but in Seoul they&apos;re arranged with club MDs in Korean, which makes them hard to use as a visitor. Here&apos;s how they work, and the easier way in.</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">What is a Seoul club guest list?</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">Korean club MDs (promoters) run guest lists for their clubs — usually free or discounted entry if you arrive before a set time, often around midnight. Locals message an MD on KakaoTalk or Instagram, in Korean, and get their name added.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">Why it&apos;s hard for visitors</h2>
          <ul className="space-y-2 text-[13px] text-foreground/80">
            <li>• It&apos;s arranged in Korean, MD by MD — mostly over KakaoTalk</li>
            <li>• Lists change every week and fill up fast, especially on weekends</li>
            <li>• The free window is early — arrive late and you pay the full cover</li>
            <li>• Being on a list doesn&apos;t guarantee entry — the door is the club&apos;s call (ID, dress code, how busy it is)</li>
            <li>• Terms differ by club and by night</li>
          </ul>
        </section>

        <AgodaStrip lang="en" placement="foreign_guests" area={null} />

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">The easier way: request a table</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">Tell us your date, group size and area. We ask the club in Korean and send you the price in writing before the night. No deposit — you pay the club directly.</p>
        </section>

        <section className="text-center pt-2 space-y-3">
          <Link rel="nofollow" href="/flags/new?lang=en" className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base hover:opacity-90 transition-colors">Request a table →</Link>
          <div className="flex justify-center gap-4 text-[12px]">
            <Link href="/en/clubs" className="text-blue-400 hover:underline">See clubs and entry fees →</Link>
            <Link href="/en/faq" className="text-blue-400 hover:underline">See FAQ for more →</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
