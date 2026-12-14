// 가격 지수 원자료 CSV — 인용하는 쪽(기자·블로거·AI)이 표를 그대로 가져가게. 화면과 같은 loadIndex.
import { loadIndex } from "@/components/foreign/ClubQaPages";

export const revalidate = 3600;

const q = (s: string | number | null) => {
  const v = s == null ? "" : String(s);
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
};

export async function GET() {
  const d = await loadIndex();
  const head = ["month", "club", "area", "table_minimum_krw", "each_for_6_krw", "each_for_10_krw", "table_charge_krw", "open_nights", "url"];
  const rows = d.clubs.map((c) => [
    d.month, c.name, c.areaLabel, c.from, Math.round(c.from / 6 / 1000) * 1000, Math.round(c.from / 10 / 1000) * 1000,
    c.tableCharge, c.openNights, `https://nightflow.kr${c.href}/table-price`,
  ]);
  const body = [head, ...rows].map((r) => r.map(q).join(",")).join("\n") + "\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="seoul-club-table-price-index.csv"',
    },
  });
}
