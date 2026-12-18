import type { Metadata } from "next";
import { KpopClubsPage } from "@/components/foreign/KpopClubsPage";

// 예약 가능 여부·시작가가 DB에서 오므로 하루 한 번 다시 만든다.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute:
      "首尔 K-POP 夜店 — 哪里能听 K-POP 现场 (中国游客指南 2026)",
  },
  description:
    "首尔最佳 K-POP 夜店和夜生活指南，专为中国 K-POP 粉丝整理。弘大 NB2、K-POP 舞会、偶像金曲整夜。真实价格，无中介，中文友好。",
  keywords: [
    "K-POP夜店",
    "K-POP夜店首尔",
    "首尔K-POP夜店",
    "首尔K-POP夜生活",
    "韩国K-POP夜店",
    "韩国K-POP夜生活",
    "弘大K-POP夜店",
    "NB2 首尔",
    "NB2 弘大",
    "K-POP酒吧",
    "K-POP舞蹈夜店",
    "首尔偶像夜店",
    "BTS夜店首尔",
    "K-POP粉丝夜店",
    "K-POP旅游首尔",
  ],
  alternates: {
    canonical: "https://nightflow.kr/zh/kpop-clubs",
    languages: {
        "en-US": "https://nightflow.kr/en/kpop-clubs",
        "zh-CN": "https://nightflow.kr/zh/kpop-clubs",
        "zh-TW": "https://nightflow.kr/zh-tw/kpop-clubs",
        "ja-JP": "https://nightflow.kr/ja/kpop-clubs",
        "x-default": "https://nightflow.kr/en/kpop-clubs",
    },
  },
  openGraph: {
    title: "首尔 K-POP 夜店 — 中国游客指南",
    description: "首尔最佳 K-POP 夜店。真实价格，中文友好。K-POP 粉丝真正去的地方。",
    url: "https://nightflow.kr/zh/kpop-clubs",
    locale: "zh_CN",
    type: "website",
    images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
  },
};

export default function ZhKpopClubsPage() {
  return <KpopClubsPage lang="zh" />;
}
