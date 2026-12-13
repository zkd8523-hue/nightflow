import type { Metadata } from "next";
import { SeoulNightlifePage, seoulNightlifeMeta } from "@/components/foreign/SeoulNightlifePage";

// 클럽 목록·가격이 DB에서 오므로 1시간마다 다시 만든다. ⚠️ route segment(여기)에 있어야 동작.
export const revalidate = 3600;

const { title, description } = seoulNightlifeMeta("en");

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["Seoul nightlife", "Seoul nightlife guide", "Seoul nightlife for foreigners", "Seoul nightlife 2026", "where do foreigners party in Seoul", "Hongdae vs Itaewon", "Hongdae vs Gangnam", "Korea nightlife", "Seoul clubbing", "best area for nightlife in Seoul", "Gangnam nightlife", "Hongdae nightlife", "Itaewon nightlife", "Seoul club prices"],
  alternates: {
    canonical: "https://nightflow.kr/en/seoul-nightlife",
    languages: {
      "en-US": "https://nightflow.kr/en/seoul-nightlife",
      "zh-CN": "https://nightflow.kr/zh/seoul-nightlife",
      "zh-TW": "https://nightflow.kr/zh-tw/seoul-nightlife",
      "ja-JP": "https://nightflow.kr/ja/seoul-nightlife",
      "x-default": "https://nightflow.kr/en/seoul-nightlife",
    },
  },
  openGraph: {
    title,
    description,
    url: "https://nightflow.kr/en/seoul-nightlife",
    locale: "en_US",
    type: "article",
    images: [{ url: "https://nightflow.kr/api/og?title=Seoul+Nightlife+2026&sub=Which+Area%2C+Which+Club%2C+What+It+Costs&lang=en", width: 1200, height: 630 }],
  },
};

export default function EnSeoulNightlifePage() {
  return <SeoulNightlifePage lang="en" />;
}
