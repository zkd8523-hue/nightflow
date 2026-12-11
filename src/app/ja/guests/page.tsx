import type { Metadata } from "next";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "ソウルクラブ ゲストリスト — 仕組みと、もっと簡単な入り方" },
  description: "ソウルのクラブのゲストリストは、クラブMDと韓国語でやり取りして決まります。仕組み、旅行者に使いにくい理由、そしてもっと簡単な方法 — 予約金なしのテーブルリクエスト。",
  keywords: ["ソウルクラブ ゲストリスト","ソウルクラブ 無料入場","ソウルナイトクラブ ゲストリスト","ソウルクラブ 入場料","韓国クラブ ゲストリスト","韓国クラブ 無料入場","江南クラブ ゲストリスト","弘大クラブ ゲストリスト","梨泰院クラブ ゲストリスト","ソウルクラブMD","韓国クラブプロモーター","ソウルクラブ割引"],
  alternates: {
    canonical: "https://nightflow.kr/ja/guests",
    languages: {
        "en-US": "https://nightflow.kr/en/guests",
        "zh-CN": "https://nightflow.kr/zh/guests",
        "zh-TW": "https://nightflow.kr/zh-tw/guests",
        "ja-JP": "https://nightflow.kr/ja/guests",
        "x-default": "https://nightflow.kr/en/guests",
    },
  },
  openGraph: { title: "ソウルクラブ ゲストリスト — 旅行者向けの仕組み", description: "ゲストリストは韓国語でMDとやり取りして決まります。仕組みと、もっと簡単な入り方。", url: "https://nightflow.kr/ja/guests", locale: "ja_JP", type: "website", images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }] },
};

export default function JaGuestsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: "ソウルクラブ ゲストリスト", provider: { "@type": "Organization", name: "NightFlow", url: "https://nightflow.kr/ja" }, areaServed: { "@type": "City", name: "ソウル" }, description: "旅行者向けのソウルクラブ ゲストリスト解説と、NightFlowのテーブルリクエスト。", serviceType: "Club Guest List" },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "NightFlow", item: "https://nightflow.kr/ja" }, { "@type": "ListItem", position: 2, name: "Guest List", item: "https://nightflow.kr/ja/guests" }] },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        {/* 2026-12-11: 게스트 간판(주간 게스트 딜)은 외국인이 쓰기 어렵다(운영자) — 약속 문구 대신
            게스트 리스트가 어떻게 돌아가는지 + 외국인에게 어려운 이유 + 테이블 요청 대안으로 바꿈. URL은 검색 유입 때문에 유지. */}
        <header className="space-y-4 text-center">
          <Link href="/ja" className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[32px] font-black tracking-tight leading-[1.15]">ソウルクラブ ゲストリスト</h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">ゲストリストを使うと無料または割安で入れることがありますが、ソウルではクラブMDと韓国語でやり取りして決まるため、旅行者には使いにくいのが実情です。仕組みと、もっと簡単な入り方をまとめました。</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">ソウルクラブのゲストリストとは？</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">韓国のクラブMD（プロモーター）が担当クラブのゲストリストを運営しています。決まった時間（多くは深夜0時前後）までに入れば無料または割引になるのが一般的です。地元の人はカカオトークやInstagramで、韓国語でMDに連絡して名前を載せてもらいます。</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">旅行者に使いにくい理由</h2>
          <ul className="space-y-2 text-[13px] text-foreground/80">
            <li>• MDごとに韓国語で、主にカカオトークでやり取りします</li>
            <li>• リストは毎週変わり、週末はすぐ埋まりがちです</li>
            <li>• 無料の時間帯は早め — 遅れると通常の入場料がかかります</li>
            <li>• リストに載っても入場が保証されるわけではありません（入場の最終判断はクラブ：身分証・服装・混雑）</li>
            <li>• 条件はクラブや日によって異なります</li>
          </ul>
        </section>

        <AgodaStrip lang="ja" placement="foreign_guests" area={null} />

        <section className="space-y-3">
          <h2 className="text-[20px] font-black">もっと簡単な方法：テーブルをリクエスト</h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed">日程・人数・エリアを送るだけ。NightFlowがクラブに韓国語で確認し、当日前に料金を文面でお送りします。予約金なし — お支払いは当日クラブへ。</p>
        </section>

        <section className="text-center pt-2 space-y-3">
          <Link rel="nofollow" href="/flags/new?lang=ja" className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base hover:opacity-90 transition-colors">テーブルをリクエスト →</Link>
          <div className="flex justify-center gap-4 text-[12px]">
            <Link href="/ja/clubs" className="text-blue-400 hover:underline">クラブと入場料を見る →</Link>
            <Link href="/ja/faq" className="text-blue-400 hover:underline">FAQを見る →</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
