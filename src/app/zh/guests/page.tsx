import type { Metadata } from "next";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "首尔夜店 Guest List — 怎么运作，以及更简单的入场方式",
  },
  description: "首尔夜店的 guest list 需要用韩语和夜店 MD 沟通安排。本文说明运作方式、为什么外国游客难以使用，以及更简单的选择 — 申请卡座，无需订金。",
  keywords: [
    "首尔夜店 guest list",
    "首尔夜店免费入场",
    "首尔夜店入场费",
    "韩国夜店 guest list",
    "韩国夜店免费入场",
    "江南夜店 guest list",
    "弘大夜店 guest list",
    "梨泰院夜店 guest list",
    "首尔夜店 MD",
    "韩国夜店推广员",
    "首尔夜店折扣",
  ],
  alternates: {
    canonical: "https://nightflow.kr/zh/guests",
    languages: {
        "en-US": "https://nightflow.kr/en/guests",
        "zh-CN": "https://nightflow.kr/zh/guests",
        "zh-TW": "https://nightflow.kr/zh-tw/guests",
        "ja-JP": "https://nightflow.kr/ja/guests",
        "x-default": "https://nightflow.kr/en/guests",
    },
  },
  openGraph: {
    title: "首尔夜店 Guest List — 外国游客须知",
    description: "Guest list 需要用韩语与 MD 沟通。这里说明怎么运作，以及更简单的入场方式。",
    url: "https://nightflow.kr/zh/guests",
    locale: "zh_CN",
    type: "website",
    images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
  },
};

export default function ZhGuestsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "首尔夜店 Guest List",
        provider: { "@type": "Organization", name: "NightFlow", url: "https://nightflow.kr/zh" },
        areaServed: { "@type": "City", name: "首尔" },
        description: "面向外国游客的首尔夜店 guest list 说明，以及通过 NightFlow 申请卡座。",
        serviceType: "Club Guest List",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/zh" },
          { "@type": "ListItem", position: 2, name: "Guest List", item: "https://nightflow.kr/zh/guests" },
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
          <Link href="/zh" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[32px] font-black tracking-tight leading-[1.15]">首尔夜店 Guest List</h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">Guest list 有时可以免费或优惠入场，但在首尔需要用韩语和夜店 MD 沟通安排，外国游客实际很难使用。这里说明它怎么运作，以及更简单的入场方式。</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">什么是首尔夜店 guest list？</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">韩国夜店的 MD（推广人）会为各自的夜店运营 guest list —— 通常在规定时间（多在午夜前后）前到场可免费或折扣入场。本地人会通过 KakaoTalk 或 Instagram 用韩语联系 MD，把名字加进名单。</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">为什么外国游客难以使用</h2>
          <ul className="space-y-2 text-[13px] text-foreground/80">
            <li>• 需要逐个 MD 用韩语沟通，主要通过 KakaoTalk</li>
            <li>• 名单每周变化，周末很快就满</li>
            <li>• 免费时段较早 —— 晚到需付全额入场费</li>
            <li>• 上了名单也不保证入场 —— 是否入场由夜店决定（证件、着装、人流）</li>
            <li>• 条件因夜店和日期而异</li>
          </ul>
        </section>

        <AgodaStrip lang="zh" placement="foreign_guests" area={null} />

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">更简单的方式：申请卡座</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">告诉我们日期、人数和区域。NightFlow 用韩语向夜店确认，并在当晚前以书面形式发给您价格。无需订金 —— 当晚直接向夜店付款。</p>
        </section>

        <section className="text-center pt-2 space-y-3">
          <Link rel="nofollow" href="/flags/new?lang=zh" className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base hover:opacity-90 transition-colors">申请卡座 →</Link>
          <div className="flex justify-center gap-4 text-[12px]">
            <Link href="/zh/clubs" className="text-blue-400 hover:underline">查看夜店和入场费 →</Link>
            <Link href="/zh/faq" className="text-blue-400 hover:underline">查看常见问题 →</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
