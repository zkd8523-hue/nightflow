import { ComparePage, compareMetadata } from "@/components/foreign/ClubQaPages";

// 가격표가 메뉴를 읽으니 vip-tables와 같은 주기.
export const revalidate = 3600;

type P = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: P) {
  const { pair } = await params;
  return compareMetadata(pair);
}

export default async function Page({ params }: P) {
  const { pair } = await params;
  return <ComparePage slug={pair} />;
}
