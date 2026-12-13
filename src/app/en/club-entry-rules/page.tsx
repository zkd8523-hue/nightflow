import type { Metadata } from "next";
import { ClubEntryRulesPage } from "@/components/foreign/ClubEntryRulesPage";
export const revalidate = 86400;
export const metadata: Metadata = {
  // 2026-12 GSC: 노출 1.1만·CTR 0.8% — "age limit"·"over 30" 검색이 많아 상한 질문을 제목·설명 앞에.
  title: { absolute: `Korean Club Age Limit ${new Date().getFullYear()} — Minimum & Maximum Age, Passport Rules` },
  description:
    `Born ${new Date().getFullYear() - 19} or earlier to get in — but is there a maximum age? Some Seoul clubs turn older guests away at the door. Passport rules for foreigners and what to bring.`,
  keywords: [
    "Korean club age limit","Korea drinking age foreigner","do I need passport club Korea",
    "Seoul club ID requirement","can foreigners enter Korean clubs","Seoul club age",
    "Korea legal drinking age","Seoul club passport","Korean club entry requirements",
    "Seoul club foreigner","Korea club ID check","Seoul club rules","clubbing in Korea age",
  ],
  alternates: { canonical: "https://nightflow.kr/en/club-entry-rules", languages: {
    "en-US":"https://nightflow.kr/en/club-entry-rules","ja-JP":"https://nightflow.kr/ja/club-entry-rules",
    "zh-CN":"https://nightflow.kr/zh/club-entry-rules","zh-TW":"https://nightflow.kr/zh-tw/club-entry-rules",
    "x-default":"https://nightflow.kr/en/club-entry-rules" } },
  openGraph: { title:"Korean Club Age Limit & ID Rules 2026", description:"Born 2007 or earlier. Physical passport or ARC required.", url:"https://nightflow.kr/en/club-entry-rules", locale:"en_US", type:"article", images:[{url:"/og-image-v2.png",width:1200,height:630}] },
};
export default function Page(){ return <ClubEntryRulesPage lang="en" />; }
