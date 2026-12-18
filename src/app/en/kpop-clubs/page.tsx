import type { Metadata } from "next";
import { KpopClubsPage } from "@/components/foreign/KpopClubsPage";

// 예약 가능 여부·시작가가 DB에서 오므로 하루 한 번 다시 만든다.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute:
      "K-Pop Clubs in Seoul — Where to Hear K-Pop Live (Foreign Traveler Guide 2026)",
  },
  description:
    "The best K-pop clubs and nightlife in Seoul for foreign travelers. Hongdae NB2, K-pop dance parties, idol hits all night. Real prices, no broker, English-friendly.",
  keywords: [
    // K-pop 핵심
    "K-pop club",
    "K-pop clubs",
    "K-pop nightclub",
    "K-pop club Seoul",
    "K-pop bar",
    "K-pop dance club",
    "K-pop party Seoul",
    // 외국인 + Korea
    "Korea K-pop club",
    "Korean K-pop club",
    "Korea K-pop nightlife",
    "Seoul K-pop nightlife",
    // 클럽명
    "NB2 Seoul",
    "NB2 Hongdae",
    "Hongdae K-pop club",
    // 일반
    "Hongdae club for tourists",
    "Seoul K-pop tourism",
    "K-pop fan club Seoul",
    "BTS club Seoul",
    "K-pop dance party",
  ],
  alternates: {
    canonical: "https://nightflow.kr/en/kpop-clubs",
    languages: {
        "en-US": "https://nightflow.kr/en/kpop-clubs",
        "zh-CN": "https://nightflow.kr/zh/kpop-clubs",
        "zh-TW": "https://nightflow.kr/zh-tw/kpop-clubs",
        "ja-JP": "https://nightflow.kr/ja/kpop-clubs",
        "x-default": "https://nightflow.kr/en/kpop-clubs",
    },
  },
  openGraph: {
    title: "K-Pop Clubs in Seoul — Foreign Traveler Guide",
    description:
      "The best K-pop nightclubs in Seoul. Real prices, English-friendly. The places K-pop fans actually go.",
    url: "https://nightflow.kr/en/kpop-clubs",
    locale: "en_US",
    type: "website",
    images: [{ url: "https://nightflow.kr/api/og?title=K-Pop+Clubs+in+Seoul&sub=Where+K-Pop+Fans+Actually+Go+%E2%80%94+Foreign+Traveler+Guide&lang=en", width: 1200, height: 630 }],
  },
};

export default function EnKpopClubsPage() {
  return <KpopClubsPage lang="en" />;
}
