import { PriceIndexPage, priceIndexMetadata } from "@/components/foreign/ClubQaPages";

export const revalidate = 3600;

export function generateMetadata() {
  return priceIndexMetadata();
}

export default function Page() {
  return <PriceIndexPage />;
}
