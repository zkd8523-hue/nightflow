// 외국인 예약 신청 — 통로별 주간 집계 + 폼 단계 판정 (읽기 전용, 2026-12-14)
//
// 월 50건 계획의 "확인" 단계용. 통로 4개(A 사이트 전환 / B AI 답변 / C 장터 / D 호텔·여행사)별 신청 수와
// 폼 단계 숫자를 한 번에 뽑는다. DB를 고치지 않는다.
//
// 사용:
//   node scripts/foreign-channel-report.mjs                 최근 8주
//   node scripts/foreign-channel-report.mjs --since 2026-12-14
//
// 통로 분류(foreign_requests.utm_source / utm_medium 기준):
//   D 소개      utm_source = concierge | agency | hotel  (소개처 링크: ?utm_source=concierge&utm_campaign=<소개처>)
//   C 장터      utm_source = klook | getyourguide | gyg | trip | viator  (장터 주문을 관리 화면에 옮겨 적을 때 이 값)
//   B AI       utm_source에 chatgpt | perplexity | gemini | copilot | claude
//   검색        organic | google | naver | bing | yahoo
//   직접·기타   그 밖
// 제외: outcome = test | duplicate, 이름에 test/atoz/테스트

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = Object.fromEntries(
  fs.readFileSync(path.join(root, ".env.local"), "utf8").split("\n")
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = env.SUPABASE_SERVICE_ROLE_KEY;

async function q(p) {
  const r = await fetch(`${URL_}/rest/v1/${p}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  return r.json();
}
async function all(p) {
  let out = [], off = 0;
  for (;;) {
    const r = await q(`${p}${p.includes("?") ? "&" : "?"}limit=1000&offset=${off}`);
    out = out.concat(r);
    if (r.length < 1000) break;
    off += 1000;
  }
  return out;
}

const argSince = process.argv.indexOf("--since");
const since = argSince > 0 ? new Date(`${process.argv[argSince + 1]}T00:00:00+09:00`) : new Date(Date.now() - 56 * 86400_000);
const sinceIso = since.toISOString();

function channel(src) {
  const s = (src || "").toLowerCase();
  if (/^(concierge|agency|hotel)/.test(s)) return "D 소개";
  if (/^(klook|getyourguide|gyg|trip|viator)/.test(s)) return "C 장터";
  if (/chatgpt|perplexity|gemini|copilot|claude/.test(s)) return "B AI";
  if (/organic|google|naver|bing|yahoo/.test(s)) return "검색";
  return "직접·기타";
}
// 주 시작 = 월요일 00:00 KST
function weekOf(iso) {
  const d = new Date(new Date(iso).getTime() + 9 * 3600_000);
  const dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(5, 10);
}

// ── 1. 신청 ─────────────────────────────────────────────
const reqs = (await all(`foreign_requests?select=id,created_at,guest_name,utm_source,utm_campaign,outcome,status,club_ids,budget&created_at=gte.${sinceIso}&order=created_at.asc`))
  .filter((r) => !["test", "duplicate"].includes(r.outcome) && !/test|atoz|테스트/i.test(r.guest_name || ""));

const CH = ["B AI", "C 장터", "D 소개", "검색", "직접·기타"];
const weeks = {};
for (const r of reqs) {
  const w = weekOf(r.created_at);
  weeks[w] ??= Object.fromEntries(CH.map((c) => [c, 0]));
  weeks[w][channel(r.utm_source)]++;
}
console.log(`\n■ 통로별 신청 (${since.toISOString().slice(0, 10)} 이후, 테스트·중복 제외)`);
console.log(["주(월요일)", ...CH, "합계"].join(" | "));
for (const [w, v] of Object.entries(weeks).sort()) {
  console.log([w, ...CH.map((c) => v[c]), CH.reduce((a, c) => a + v[c], 0)].join(" | "));
}
console.log(`누계 ${reqs.length}건 · 30일 환산 ${(reqs.length / Math.max(1, (Date.now() - since.getTime()) / 86400_000) * 30).toFixed(1)}건/월`);
const camp = {};
for (const r of reqs) if (channel(r.utm_source) === "D 소개") camp[r.utm_campaign || "(이름 없음)"] = (camp[r.utm_campaign || "(이름 없음)"] || 0) + 1;
if (Object.keys(camp).length) console.log("소개처별:", camp);

// ── 2. 폼 단계 (봇 의심: 데스크톱으로 폼 주소에 바로 들어온 세션 제외) ─────────
const names = ["foreign_trip_gate_view", "foreign_request_form_view", "foreign_trip_gate_qualified", "foreign_shortlist_view",
  "foreign_shortlist_select", "foreign_club_pick_for_me", "foreign_form_field_completed", "foreign_budget_sheet_open",
  "foreign_form_md_recommend", "foreign_menu_done", "foreign_contact_step_view", "foreign_request_submitted"];
const ev = await all(`user_events?select=session_id,created_at,event_name,device_type,landing_path,utm_source,properties&event_name=in.(${names.join(",")})&lang=neq.ko&created_at=gte.${sinceIso}&order=created_at.asc`);
const S = {};
for (const r of ev) (S[r.session_id] ??= []).push(r);
const st = [0, 0, 0, 0, 0, 0];
const sheet = { open: 0, pick: 0 };
for (const a of Object.values(S)) {
  if ((a[0].landing_path || "").startsWith("/flags/new") && a[0].device_type === "desktop") continue;
  const n = new Set(a.map((x) => x.event_name));
  const f = new Set(a.filter((x) => x.event_name === "foreign_form_field_completed").map((x) => x.properties?.field));
  if (!(n.has("foreign_trip_gate_view") || n.has("foreign_request_form_view") || n.has("foreign_budget_sheet_open"))) continue;
  let s = 0;
  if (n.has("foreign_trip_gate_qualified") || n.has("foreign_shortlist_view")) s = 1;
  if (s >= 1 && (n.has("foreign_shortlist_select") || n.has("foreign_club_pick_for_me") || f.has("club_preset") || f.has("club") || f.has("club_pick"))) s = 2;
  const picked = f.has("menu") || n.has("foreign_form_md_recommend") || n.has("foreign_menu_done");
  if (picked) s = Math.max(s, 3);
  if (n.has("foreign_contact_step_view")) s = 4;
  if (n.has("foreign_request_submitted")) s = 5;
  for (let i = 0; i <= s; i++) st[i]++;
  if (n.has("foreign_budget_sheet_open")) { sheet.open++; if (picked) sheet.pick++; }
}
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "-");
console.log(`\n■ 폼 단계 (같은 기간)`);
console.log(`폼 열기 ${st[0]} → 날짜 통과 ${st[1]} → 클럽 정함 ${st[2]} → 금액 고름 ${st[3]} → 연락처 단계 ${st[4]} → 제출 ${st[5]}`);
console.log(`예산 시트: 연 사람 ${sheet.open} 중 금액 고름 ${sheet.pick} (${pct(sheet.pick, sheet.open)})`);
console.log(`연락처 단계 → 제출: ${pct(st[5], st[4])}  (12/21 판정 기준: 50% 이상 유지 · 20명 이상 중 1명 이하면 접기)`);
