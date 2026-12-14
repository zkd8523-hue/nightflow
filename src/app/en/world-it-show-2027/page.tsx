import { EventTripPage, eventTripMetadata } from "@/components/foreign/EventTripPage";

// 가격표(RealTablePrices)가 메뉴를 읽으니 vip-tables와 같은 주기. route segment 파일에만 유효.
export const revalidate = 3600;

export const metadata = eventTripMetadata("world-it-show-2027");

export default function Page() {
  return <EventTripPage slug="world-it-show-2027" />;
}
