// 후기 요청 자동 발송(2026-12-14) — pg_cron(Migration 714)이 매시 정각에 service_role_key를 Bearer로 실어 호출한다.
//
// 규칙(운영자 결정):
//   시점  방문 다음 날 14:00 KST 이후. 그 전 호출은 그냥 넘어간다.
//   대상  확인서가 나간 건(취소 제외) + 확인서 없이 연결했지만 결과를 "다녀감"으로 기록한 건.
//         결과가 무응답·거절·취소·중복·테스트로 기록된 건, 이미 후기가 있는 건은 뺀다.
//   채널  이메일이 있으면 메일 1통. 없으면(인스타·WhatsApp만 남긴 손님, 한국 예약) 운영자 푸시 —
//         관리 화면 카드의 "후기 요청" 버튼이 WhatsApp 대화창을 문구가 채워진 채로 연다.
//   횟수  한 건당 한 번(review_request_sent_at). 재촉하지 않는다.
//
// 방문일이 7일 넘게 지난 건은 건드리지 않는다 — 처음 켰을 때 몇 달 전 손님에게 한꺼번에 나가지 않게.
// 나중에 "다녀감"으로 기록해도 7일 안이면 다음 정각에 나간다.
//
// GET/POST ?dry=1 → 보내지 않고 대상만 돌려준다 · ?force=1 → 14시 이전에도 실행(수동 테스트)

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { guestEmailOf, sendGuestEmail } from "@/lib/email/foreignGuest";
import { buildReviewRequestEmail } from "@/lib/email/reviewRequest";

const SITE = "https://nightflow.kr";
const NOT_VISITED = ["guest_no_reply", "club_declined", "price_mismatch", "guest_cancelled", "duplicate", "test"];
const looksTest = (name: string | null) => /test|atoz|테스트/i.test(name ?? "");

type Target = {
  type: "foreign" | "korean";
  id: string;
  guest: string;
  club: string;
  eventDate: string;
  url: string;
  email: string | null;
  lang: string | null;
  refNo: string | null;
};

async function handle(req: NextRequest) {
  // Vercel env 값 끝에 줄바꿈이 붙어 있다(settlement-reminders와 같은 이유) — trim 후 비교.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key || req.headers.get("authorization")?.trim() !== `Bearer ${key}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const q = req.nextUrl.searchParams;
  const dry = q.get("dry") === "1";
  const kst = new Date(Date.now() + 9 * 3600_000); // KST 벽시계
  if (kst.getUTCHours() < 14 && q.get("force") !== "1" && !dry) {
    return NextResponse.json({ ok: true, skipped: "before_14_kst" });
  }
  const todayKst = kst.toISOString().slice(0, 10);
  const weekAgo = new Date(kst.getTime() - 7 * 86400_000).toISOString().slice(0, 10);

  const sb = createAdminClient();
  const [{ data: fr }, { data: kr }] = await Promise.all([
    sb.from("foreign_requests")
      .select("id, guest_name, lang, event_date, status, outcome, club_ids, contact_type, contact_value, backup_email, guest_token")
      .lt("event_date", todayKst).gte("event_date", weekAgo)
      .is("review_request_sent_at", null).neq("status", "cancelled"),
    sb.from("korean_booking_requests")
      .select("id, guest_name, event_date, status, club_id, guest_token")
      .lt("event_date", todayKst).gte("event_date", weekAgo)
      .is("review_request_sent_at", null).neq("status", "cancelled"),
  ]);
  const ids = [...(fr ?? []).map((r) => r.id), ...(kr ?? []).map((r) => r.id)];
  if (ids.length === 0) return NextResponse.json({ ok: true, targets: [] });

  const [{ data: confs }, { data: reviews }] = await Promise.all([
    sb.from("booking_confirmations").select("request_id, ref_no, public_token").in("request_id", ids),
    sb.from("booking_reviews").select("request_id").in("request_id", ids),
  ]);
  const confOf = new Map((confs ?? []).map((c) => [c.request_id as string, c]));
  const reviewed = new Set((reviews ?? []).map((r) => r.request_id as string));

  const clubIds = Array.from(new Set([
    ...(fr ?? []).map((r) => (r.club_ids as string[] | null)?.[0]),
    ...(kr ?? []).map((r) => r.club_id as string | null),
  ].filter((x): x is string => !!x)));
  const { data: clubs } = clubIds.length
    ? await sb.from("clubs").select("id, name, name_en").in("id", clubIds)
    : { data: [] as { id: string; name: string; name_en: string | null }[] };
  const clubOf = new Map((clubs ?? []).map((c) => [c.id as string, c]));

  const targets: Target[] = [];
  for (const r of fr ?? []) {
    if (reviewed.has(r.id) || looksTest(r.guest_name)) continue;
    const outcome = r.outcome as string | null;
    if (outcome && NOT_VISITED.includes(outcome)) continue;
    const conf = confOf.get(r.id);
    if (!conf && outcome !== "visited") continue; // 확인서도 없고 다녀갔다는 기록도 없으면 갔는지 알 수 없다
    const club = clubOf.get((r.club_ids as string[] | null)?.[0] ?? "");
    targets.push({
      type: "foreign", id: r.id, guest: r.guest_name?.trim() || "게스트",
      club: club?.name_en || club?.name || "the club", eventDate: r.event_date,
      url: conf ? `${SITE}/booking/${conf.public_token}` : `${SITE}/booking/review/${r.guest_token}`,
      email: guestEmailOf(r), lang: r.lang, refNo: (conf?.ref_no as string | undefined) ?? null,
    });
  }
  for (const r of kr ?? []) {
    if (reviewed.has(r.id) || looksTest(r.guest_name)) continue;
    const conf = confOf.get(r.id);
    if (!conf) continue; // 한국 예약은 결과 기록이 없어 확인서가 나간 건만
    const club = clubOf.get((r.club_id as string | null) ?? "");
    targets.push({
      type: "korean", id: r.id, guest: r.guest_name?.trim() || "손님",
      club: club?.name || club?.name_en || "클럽", eventDate: r.event_date,
      url: `${SITE}/booking/${conf.public_token}`, email: null, lang: "ko", refNo: (conf.ref_no as string) ?? null,
    });
  }
  if (dry) return NextResponse.json({ ok: true, dry: true, targets });

  const { data: admins } = await sb.from("users").select("id").eq("role", "admin");
  const results: { id: string; channel: string; ok: boolean; error?: string }[] = [];
  for (const t of targets) {
    const table = t.type === "korean" ? "korean_booking_requests" : "foreign_requests";
    // 먼저 "보냄"으로 찍고 보낸다 — 같은 시각에 두 번 호출돼도 한 통만 나간다(찍기에 실패한 쪽은 건너뜀).
    const channel = t.email ? "email" : "admin";
    const { data: claimed } = await sb.from(table)
      .update({ review_request_sent_at: new Date().toISOString(), review_request_channel: channel })
      .eq("id", t.id).is("review_request_sent_at", null).select("id").maybeSingle();
    if (!claimed) continue;

    let sent = false;
    let error: string | undefined;
    if (t.email) {
      try {
        const m = buildReviewRequestEmail({ lang: t.lang, clubName: t.club, eventDate: t.eventDate, url: t.url, refNo: t.refNo });
        await sendGuestEmail(t.email, m.subject, m.html);
        sent = true;
      } catch (e) {
        error = e instanceof Error ? e.message : String(e);
        console.error("[review-requests] 메일 실패", t.id, error);
      }
    }
    if (!sent) {
      // 메일 주소가 없거나 발송에 실패 — 운영자가 직접 보낸다. 채널 기록도 admin으로 바로잡는다.
      if (t.email) await sb.from(table).update({ review_request_channel: "admin" }).eq("id", t.id);
      const adminUrl = t.type === "korean" ? "/admin/korean-bookings" : `/admin/foreign?id=${t.id}`;
      for (const a of admins ?? []) {
        const { error: pushErr } = await sb.rpc("notify_user_push", {
          p_user_id: a.id,
          p_title: "⭐ 후기 요청을 보내주세요",
          p_body: `${t.club} · ${t.guest}님 ${t.eventDate.slice(5).replace("-", "/")} — ${t.email ? "메일 발송에 실패했어요." : "메일 주소가 없어요."} 직접 보내주세요.`,
          p_data: { type: "review_request", request_id: t.id }, p_url: adminUrl, p_category: "transaction",
        });
        if (pushErr) console.error("[review-requests] admin push 실패", a.id, pushErr);
      }
    }
    results.push({ id: t.id, channel: sent ? "email" : "admin", ok: true, ...(error ? { error } : {}) });
  }
  return NextResponse.json({ ok: true, results });
}

export const GET = handle;
export const POST = handle;
