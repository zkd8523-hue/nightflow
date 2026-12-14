// 질문별 영어 페이지 데이터(2026-12-14) — /en/clubs/{area}/{club}/table-price, /en/compare/{a}-vs-{b}
// ChatGPT가 질문을 쪼개 검색할 때("Lion Super Club table price", "Club Ace vs Lion")
// 정확히 그 질문 하나에 답하는 페이지를 준다. Lion 상세 페이지가 ChatGPT에 꾸준히 인용되던 걸 예약 가능 클럽 전체로 넓힌다.
// 데이터는 전부 기존 단일 소스: 가격=fetchRealTablePrices/fetchTablePricing(메뉴판), 요일=open_dows, 입장·시간=clubs.
// 없는 값은 지어내지 않고 줄 자체를 뺀다(복장은 16곳 중 2곳만 있어 페이지를 만들지 않음).

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { fetchRealTablePrices } from "@/components/foreign/RealTablePrices";
import { fetchTablePricing, representativeItems, type MenuSetSummary } from "@/lib/clubs/tablePricing";
import { clubSlug, canonicalAreaSlug } from "@/lib/clubs/slug";
import { translateClubMeta } from "@/lib/utils/clubMetaI18n";
import { formatOpenDowsEn } from "@/lib/utils/clubOpenDays";
import { TAG_LABEL_I18N } from "@/lib/clubs/tagLabelsI18n";

export type QaClub = {
  id: string;
  name: string;
  slug: string;
  area: string;
  areaSlug: string;
  areaLabel: string;
  href: string;
  bookHref: string;
  from: number;
  menu: MenuSetSummary[];
  tableCharge: number | null;
  openNights: string | null;
  hours: string | null;
  entry: string | null;
  genres: string[];
  thumb: string | null;
};

export const loadQaClubs = cache(async (): Promise<QaClub[]> => {
  const rows = await fetchRealTablePrices("en");
  if (rows.length === 0) return [];
  const supabase = await createClient();
  const ids = rows.map((r) => r.id);
  const [{ data }, pricing] = await Promise.all([
    supabase.from("clubs").select("id, open_dows, operating_hours, entry_fee_detail, tags, thumbnail_url").in("id", ids),
    fetchTablePricing(supabase, ids),
  ]);
  const meta = new Map((data ?? []).map((d) => [d.id as string, d]));
  const out: QaClub[] = [];
  for (const r of rows) {
    const areaSlug = canonicalAreaSlug(r.area);
    if (!areaSlug || !r.href) continue;
    const m = meta.get(r.id);
    const p = pricing.get(r.id);
    const sets = representativeItems(r.area, p?.topSets);
    const items = representativeItems(r.area, p?.topItems);
    const charge = Math.max(r.tableChargeWeekday ?? 0, r.tableChargeWeekend ?? 0);
    out.push({
      id: r.id,
      name: r.name,
      slug: clubSlug(r.name),
      area: r.area,
      areaSlug,
      areaLabel: r.areaLabel,
      href: r.href,
      bookHref: r.bookHref,
      from: r.from,
      menu: (sets.length ? sets : items).slice(0, 3),
      tableCharge: charge > 0 ? charge : null,
      // "Sun·Tue·Wed…"는 표 칸에서 줄바꿈이 안 돼 넘친다 → 점 양옆에 띄어쓰기
      openNights: formatOpenDowsEn((m?.open_dows as number[] | null) ?? null)?.replaceAll("·", " · ") ?? null,
      hours: m?.operating_hours ? translateClubMeta(m.operating_hours as string, "en") : null,
      entry: m?.entry_fee_detail ? translateClubMeta(m.entry_fee_detail as string, "en") : null,
      genres: (((m?.tags as string[] | null) ?? []).filter((t) => t.startsWith("genre:")).map((t) => TAG_LABEL_I18N[t.slice(6)]?.en ?? null).filter((x): x is string => !!x)).slice(0, 3),
      thumb: (m?.thumbnail_url as string | null) ?? null,
    });
  }
  return out;
});

export async function findQaClub(areaSlug: string, slug: string): Promise<QaClub | null> {
  const list = await loadQaClubs();
  return list.find((c) => c.areaSlug === areaSlug && c.slug === slug.toLowerCase()) ?? null;
}

/** 비교 쌍 — 같은 지역 안에서만, 슬러그 알파벳 순으로 정규화(a < b). URL = {a}-vs-{b} */
export function pairSlug(a: QaClub, b: QaClub): string {
  const [x, y] = [a.slug, b.slug].sort();
  return `${x}-vs-${y}`;
}

export async function loadPairs(): Promise<{ slug: string; a: QaClub; b: QaClub }[]> {
  const list = await loadQaClubs();
  const out: { slug: string; a: QaClub; b: QaClub }[] = [];
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      if (list[i].area !== list[j].area) continue;
      const [a, b] = [list[i], list[j]].sort((p, q) => p.slug.localeCompare(q.slug));
      out.push({ slug: pairSlug(a, b), a, b });
    }
  return out;
}

export async function findPair(slug: string) {
  return (await loadPairs()).find((p) => p.slug === slug.toLowerCase()) ?? null;
}
