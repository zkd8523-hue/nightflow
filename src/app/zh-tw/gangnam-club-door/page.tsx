import type { Metadata } from "next";
import { GangnamGuide, gangnamGuideMetadata } from "@/components/foreign/GangnamNightlifeGuides";

export const metadata: Metadata = gangnamGuideMetadata("door", "zh-tw");

export default function Page() {
  return <GangnamGuide guide="door" lang="zh-tw" />;
}
