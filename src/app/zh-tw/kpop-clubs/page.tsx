import type { Metadata } from "next";
import { KpopClubsPage } from "@/components/foreign/KpopClubsPage";

// 예약 가능 여부·시작가가 DB에서 오므로 하루 한 번 다시 만든다.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute:
      "首爾 K-POP 夜店 — 哪裡能聽 K-POP 現場 (台灣旅客指南 2026)",
  },
  description:
    "首爾最佳 K-POP 夜店和夜生活指南,專為台灣 K-POP 粉絲整理。弘大 NB2、K-POP 舞會、偶像金曲整夜。真實價格,無中介,中文友善。",
  keywords: [
    "K-POP夜店",
    "K-POP夜店首爾",
    "首爾K-POP夜店",
    "首爾K-POP夜生活",
    "韓國K-POP夜店",
    "韓國K-POP夜生活",
    "弘大K-POP夜店",
    "NB2 首爾",
    "NB2 弘大",
    "K-POP酒吧",
    "K-POP舞蹈夜店",
    "首爾偶像夜店",
    "BTS夜店首爾",
    "K-POP粉絲夜店",
    "K-POP旅遊首爾",
  ],
  alternates: {
    canonical: "https://nightflow.kr/zh-tw/kpop-clubs",
    languages: {
        "en-US": "https://nightflow.kr/en/kpop-clubs",
        "zh-CN": "https://nightflow.kr/zh/kpop-clubs",
        "zh-TW": "https://nightflow.kr/zh-tw/kpop-clubs",
        "zh-Hant": "https://nightflow.kr/zh-tw/kpop-clubs",
        "zh-HK": "https://nightflow.kr/zh-tw/kpop-clubs",
        "ja-JP": "https://nightflow.kr/ja/kpop-clubs",
        "x-default": "https://nightflow.kr/en/kpop-clubs",
    },
  },
  openGraph: {
    title: "首爾 K-POP 夜店 — 台灣旅客指南",
    description: "首爾最佳 K-POP 夜店。真實價格,中文友善。K-POP 粉絲真正會去的地方。",
    url: "https://nightflow.kr/zh-tw/kpop-clubs",
    locale: "zh_TW",
    type: "website",
    images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
  },
};

export default function ZhTwKpopClubsPage() {
  return <KpopClubsPage lang="zh-tw" />;
}
