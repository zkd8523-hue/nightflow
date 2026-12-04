// 강남 장르 양분 추천 + DM SEOUL 프로모션(2026-12-04 운영자 결정).
//
// 강남은 "힙합 = DM SEOUL, EDM = Club Ace"로 나눠 보여준다. 순서는 Ace → DM → Lion(운영자 2026-12-04).
// DB의 area_pick(지역당 1곳, Mig 670)은 Ace 그대로, DM·Lion은 featured_rank 2·3(Mig 711).
// 카드에는 두 곳 모두 amber 링 + 장르 리본을 단다 — area_pick만 보면 Ace 강조가 사라져서 여기서 id로 잡는다.
//
// 서비스 샴페인 1병: NightFlow로 예약한 손님 전원, 12월 31일까지(DM과 협의 완료). 한정이라 귀해 보이게
// 끝나는 날짜를 문구에 박는다. 날짜가 지나면 isDmPromoActive()가 false라 배지가 자동으로 사라진다.

import type { Lang } from "@/lib/i18n";

export const DM_SEOUL_ID = "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7";
export const DM_SEOUL_SLUG = "dm-seoul";
// Club Ace는 행이 두 개 있다(clubTagline.ts ACE_IDS와 같은 값).
const ACE_IDS = ["35de296e-5fdc-435b-baf2-1c7c05538687", "8f0e78f8-60c8-49a5-b865-47c4eabf97de"];

const LION_ID = "d2f51061-2095-4732-a999-654a1ab98905";

/** 클럽 id → 장르 띠 키. 강남 고정 3곳(Ace·Lion=EDM, DM=힙합, 운영자 2026-12-04). */
export const GENRE_PICKS: Record<string, "hiphop" | "edm"> = {
  [DM_SEOUL_ID]: "hiphop",
  [LION_ID]: "edm",
  ...Object.fromEntries(ACE_IDS.map((id) => [id, "edm" as const])),
};

/** 강남 고정 순서(운영자 2026-12-04): Ace → DM → Lion, 나머지는 기존 정렬. 예약 폼 목록·쇼트리스트에서 쓴다.
 *  홈·/clubs 목록은 DB(area_pick=Ace, featured_rank DM=2·Lion=3, Mig 711)로 같은 순서가 된다. */
export const GANGNAM_FIXED_ORDER: string[] = [...ACE_IDS, DM_SEOUL_ID, LION_ID];

/** 고정 순서 클럽을 앞으로(그 안에서는 GANGNAM_FIXED_ORDER 순), 나머지는 들어온 순서 유지. */
export function withGangnamOrder<T extends { id: string }>(arr: T[]): T[] {
  const head = GANGNAM_FIXED_ORDER.map((id) => arr.find((c) => c.id === id)).filter((c): c is T => !!c);
  const ids = new Set(head.map((c) => c.id));
  return [...head, ...arr.filter((c) => !ids.has(c.id))];
}

/** 카드 강조(링·리본) 여부 — 지역 추천(area_pick)이거나 강남 장르 추천. */
export function isPickCard(c: { id: string; area_pick?: boolean | null }): boolean {
  return !!c.area_pick || c.id in GENRE_PICKS;
}

const RIBBON_GENRE: Record<"hiphop" | "edm", Record<Lang, string>> = {
  hiphop: { ko: "힙합", en: "HIP-HOP", ja: "HIPHOP", zh: "嘻哈", "zh-tw": "嘻哈" },
  edm: { ko: "EDM", en: "EDM", ja: "EDM", zh: "EDM", "zh-tw": "EDM" },
};

/** 리본 라벨 — 장르 추천이면 장르, 아니면 null(호출부가 기존 "PICK" 라벨을 쓴다). */
export function pickRibbonLabel(clubId: string, lang: Lang): string | null {
  const g = GENRE_PICKS[clubId];
  return g ? RIBBON_GENRE[g][lang] : null;
}

// ── DM SEOUL 서비스 샴페인 프로모션 ──
// KST 2027-01-01 00:00 직전까지.
const DM_PROMO_END_MS = Date.parse("2026-12-31T23:59:59+09:00");

export function isDmPromoActive(now: number = Date.now()): boolean {
  return now <= DM_PROMO_END_MS;
}

export const DM_PROMO_COPY: Record<Lang, { badge: string; line: string }> = {
  ko: { badge: "🍾 서비스 샴페인 1병", line: "NightFlow 예약 시 샴페인 1병 서비스 · 12월 31일까지" },
  en: { badge: "🍾 Free bottle of champagne", line: "Book through NightFlow, get a bottle of champagne on the house · until Dec 31" },
  ja: { badge: "🍾 シャンパン1本サービス", line: "NightFlowでご予約の方にシャンパン1本サービス・12月31日まで" },
  zh: { badge: "🍾 赠送香槟一瓶", line: "通过 NightFlow 预订赠送香槟一瓶 · 截至12月31日" },
  "zh-tw": { badge: "🍾 招待香檳一瓶", line: "透過 NightFlow 訂位招待香檳一瓶 · 至12月31日" },
};
