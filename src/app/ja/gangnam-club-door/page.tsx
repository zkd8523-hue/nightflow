import type { Metadata } from "next";
import { GangnamGuide, gangnamGuideMetadata } from "@/components/foreign/GangnamNightlifeGuides";

export const metadata: Metadata = gangnamGuideMetadata("door", "ja");

export default function Page() {
  return <GangnamGuide guide="door" lang="ja" />;
}
