import type { Metadata } from "next";
import { SeoulNightlifePage, seoulNightlifeMeta } from "@/components/foreign/SeoulNightlifePage";

// 클럽 목록·가격이 DB에서 오므로 1시간마다 다시 만든다. ⚠️ route segment(여기)에 있어야 동작.
export const revalidate = 3600;

const { title, description } = seoulNightlifeMeta("ja");

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ["ソウルナイトライフ", "ソウル 夜遊び", "ソウル 夜遊び おすすめ", "ソウル クラブ", "弘大 梨泰院 江南 比較", "韓国 ナイトライフ", "弘大 クラブ", "梨泰院 クラブ", "江南 クラブ", "ソウル クラブ 料金"],
  alternates: {
    canonical: "https://nightflow.kr/ja/seoul-nightlife",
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
    url: "https://nightflow.kr/ja/seoul-nightlife",
    locale: "ja_JP",
    type: "article",
    images: [{ url: "/og-image-v2.png", width: 1200, height: 630 }],
  },
};

export default function JaSeoulNightlifePage() {
  return <SeoulNightlifePage lang="ja" />;
}
