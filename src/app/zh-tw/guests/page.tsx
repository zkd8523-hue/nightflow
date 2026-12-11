import type { Metadata } from "next";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "首爾夜店 Guest List — 怎麼運作，以及更簡單的入場方式",
  },
  description: "首爾夜店的 guest list 需要用韓文和夜店 MD 溝通安排。本文說明運作方式、為什麼外國旅客難以使用，以及更簡單的選擇 — 申請包廂，不收訂金。",
  keywords: [
    "首爾夜店 guest list",
    "首爾夜店免費入場",
    "首爾夜店入場費",
    "韓國夜店 guest list",
    "韓國夜店免費入場",
    "江南夜店 guest list",
    "弘大夜店 guest list",
    "梨泰院夜店 guest list",
    "首爾夜店 MD",
    "韓國夜店推廣員",
    "首爾夜店折扣",
  ],
  alternates: {
    canonical: "https://nightflow.kr/zh-tw/guests",
    languages: {
        "en-US": "https://nightflow.kr/en/guests",
        "zh-CN": "https://nightflow.kr/zh/guests",
        "zh-TW": "https://nightflow.kr/zh-tw/guests",
        "zh-Hant": "https://nightflow.kr/zh-tw/guests",
        "zh-HK": "https://nightflow.kr/zh-tw/guests",
        "ja-JP": "https://nightflow.kr/ja/guests",
        "x-default": "https://nightflow.kr/en/guests",
    },
  },
  openGraph: {
    title: "首爾夜店 Guest List — 外國旅客須知",
    description: "Guest list 需要用韓文與 MD 溝通。這裡說明怎麼運作，以及更簡單的入場方式。",
    url: "https://nightflow.kr/zh-tw/guests",
    locale: "zh_TW",
    type: "website",
    images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
  },
};

export default function ZhTwGuestsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "首爾夜店 Guest List",
        provider: { "@type": "Organization", name: "NightFlow", url: "https://nightflow.kr/zh-tw" },
        areaServed: { "@type": "City", name: "首爾" },
        description: "給外國旅客的首爾夜店 guest list 說明，以及透過 NightFlow 申請包廂。",
        serviceType: "Club Guest List",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/zh-tw" },
          { "@type": "ListItem", position: 2, name: "Guest List", item: "https://nightflow.kr/zh-tw/guests" },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* 2026-12-11: 게스트 간판(주간 게스트 딜)은 외국인이 쓰기 어렵다(운영자) — 약속 문구 대신
            게스트 리스트가 어떻게 돌아가는지 + 외국인에게 어려운 이유 + 테이블 요청 대안으로 바꿈. URL은 검색 유입 때문에 유지. */}
        <header className="space-y-4 text-center">
          <Link href="/zh-tw" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[32px] font-black tracking-tight leading-[1.15]">首爾夜店 Guest List</h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">Guest list 有時可以免費或優惠入場，但在首爾需要用韓文和夜店 MD 溝通安排，外國旅客實際上很難使用。這裡說明它怎麼運作，以及更簡單的入場方式。</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">什麼是首爾夜店 guest list？</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">韓國夜店的 MD（公關）會替各自的夜店經營 guest list —— 通常在規定時間（多在午夜前後）前到場可免費或折扣入場。當地人會透過 KakaoTalk 或 Instagram 用韓文聯絡 MD，把名字加進名單。</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">為什麼外國旅客難以使用</h2>
          <ul className="space-y-2 text-[13px] text-foreground/80">
            <li>• 需要逐一和 MD 用韓文溝通，主要透過 KakaoTalk</li>
            <li>• 名單每週變動，週末很快就滿</li>
            <li>• 免費時段較早 —— 晚到需付全額入場費</li>
            <li>• 上了名單也不保證入場 —— 能否入場由夜店決定（證件、服裝、人潮）</li>
            <li>• 條件依夜店和日期而異</li>
          </ul>
        </section>

        <AgodaStrip lang="zh-tw" placement="foreign_guests" area={null} />

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">更簡單的方式：申請包廂</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">告訴我們日期、人數和區域。NightFlow 用韓文向夜店確認，並在當晚前以書面傳給您價格。不收訂金 —— 當晚直接向夜店付款。</p>
        </section>

        <section className="text-center pt-2 space-y-3">
          <Link rel="nofollow" href="/flags/new?lang=zh-tw" className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base hover:opacity-90 transition-colors">申請包廂 →</Link>
          <div className="flex justify-center gap-4 text-[12px]">
            <Link href="/zh-tw/clubs" className="text-blue-400 hover:underline">查看夜店和入場費 →</Link>
            <Link href="/zh-tw/faq" className="text-blue-400 hover:underline">查看常見問題 →</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
