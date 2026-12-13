import type { Metadata } from "next";
import { GangnamGuide, gangnamGuideMetadata } from "@/components/foreign/GangnamNightlifeGuides";

export const metadata: Metadata = gangnamGuideMetadata("door", "en");

export default function Page() {
  return <GangnamGuide guide="door" lang="en" />;
}
