import { TablePricePage, tablePriceMetadata } from "@/components/foreign/ClubQaPages";

// 가격표가 메뉴를 읽으니 vip-tables와 같은 주기.
export const revalidate = 3600;

type P = { params: Promise<{ area: string; club: string }> };

export async function generateMetadata({ params }: P) {
  const { area, club } = await params;
  return tablePriceMetadata(area, club);
}

export default async function Page({ params }: P) {
  const { area, club } = await params;
  return <TablePricePage area={area} club={club} />;
}
