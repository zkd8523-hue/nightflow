import { NextResponse, type NextRequest } from "next/server";

// 소개처 짧은 링크(2026-12-14, 월 50건 계획 통로 D) — 호텔 컨시어지·여행사가 손님에게 건네는 주소.
//   nightflow.kr/r/<소개처>          → /en/clubs/gangnam (영어)
//   nightflow.kr/r/<소개처>?l=ja      → /ja/clubs/gangnam (ja | zh | zh-tw | en)
// 컨시어지는 UTM 붙은 긴 주소를 손으로 치지 않는다(외부 크리틱) — 인쇄물·QR에 이 짧은 주소를 쓴다.
// 도착 페이지에 utm_source=concierge&utm_campaign=<소개처>가 붙어 세션 유입(userEvents)과
// foreign_requests.utm_source/utm_campaign에 남는다 → scripts/foreign-channel-report.mjs "D 소개" 칸.
const LANGS = new Set(["en", "ja", "zh", "zh-tw"]);
const CODE_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = raw.toLowerCase();
  const l = req.nextUrl.searchParams.get("l") ?? "en";
  const lang = LANGS.has(l) ? l : "en";
  const dest = new URL(`/${lang}/clubs/gangnam`, req.nextUrl.origin);
  if (CODE_RE.test(code)) {
    dest.searchParams.set("utm_source", "concierge");
    dest.searchParams.set("utm_medium", "referral");
    dest.searchParams.set("utm_campaign", code);
  }
  // 302 — 소개처별 도착 페이지를 나중에 바꿀 수 있게 영구 리다이렉트로 굳히지 않는다.
  return NextResponse.redirect(dest, 302);
}
