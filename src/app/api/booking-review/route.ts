// 손님이 리뷰를 남길 때 호출된다. 로그인 없이 토큰으로만 본인 예약임을 확인한다.
//
// 토큰은 둘 중 하나(2026-12-14):
//   public_token  확인서 페이지(/booking/{public_token}) — 확인서 링크를 아는 사람
//   guest_token   후기 전용 페이지(/booking/review/{guest_token}) — 확인서 없이 연결한 건(Lion Super Club 등).
//                 운영자가 결과를 "다녀감"으로 기록했거나 확인서가 있는 요청만 받는다.
//
// 외국인 요청과 한국 예약 요청 모두에서 호출될 수 있다 — request_type으로 원본 테이블을 분기한다
// (2026-09-06, Migration 654).
//
// 입장 완료(arrival_pings) 여부와 무관하게 항상 리뷰를 받는다. MD가 "입장 완료"를
// 안 눌러도 실제 방문은 끝났을 수 있어서, 이 확인을 리뷰 작성의 필수 조건으로
// 걸면 안 된다.
//
// 별 3개 이하가 들어오면 운영자에게 바로 푸시한다 — 먼저 연락해 풀 수 있게(2026-12-14).
//
// Body: { public_token?: string, guest_token?: string, rating: number, comment?: string }
// 200: { ok: true }

import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  let body: { public_token?: string; guest_token?: string; rating?: number; comment?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { public_token, guest_token, rating, comment } = body;
  if ((!public_token && !guest_token) || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "bad_params" }, { status: 400 });
  }

  const sb = createAdminClient();

  let requestType: "foreign" | "korean";
  let requestId: string;
  let clubId: string | null;
  let mdId: string | null = null;
  let guestName: string | null = null;

  if (public_token) {
    const { data: conf, error: confErr } = await sb
      .from("booking_confirmations")
      .select("request_id, club_id, request_type")
      .eq("public_token", public_token)
      .maybeSingle();

    if (confErr || !conf) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    requestType = conf.request_type === "korean" ? "korean" : "foreign";
    requestId = conf.request_id;
    clubId = conf.club_id;

    const { data: req_ } = await sb
      .from(requestType === "korean" ? "korean_booking_requests" : "foreign_requests")
      .select("assigned_md_id, guest_name")
      .eq("id", requestId)
      .single();
    mdId = req_?.assigned_md_id ?? null;
    guestName = req_?.guest_name ?? null;
  } else {
    // 확인서 없이 연결한 외국인 요청 — guest_token으로 찾는다.
    const { data: r } = await sb
      .from("foreign_requests")
      .select("id, club_ids, assigned_md_id, guest_name, status, outcome")
      .eq("guest_token", guest_token!)
      .maybeSingle();
    if (!r || r.status === "cancelled") {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    const { count: confCount } = await sb
      .from("booking_confirmations").select("*", { count: "exact", head: true }).eq("request_id", r.id);
    if (r.outcome !== "visited" && !confCount) {
      return NextResponse.json({ error: "not_visited" }, { status: 403 });
    }
    requestType = "foreign";
    requestId = r.id;
    clubId = (r.club_ids as string[] | null)?.[0] ?? null;
    mdId = r.assigned_md_id ?? null;
    guestName = r.guest_name ?? null;
  }

  const { error: upsertErr } = await sb.from("booking_reviews").upsert(
    {
      request_type: requestType,
      request_id: requestId,
      club_id: clubId,
      md_id: mdId,
      rating,
      comment: comment?.trim() || null,
    },
    { onConflict: "request_type,request_id" }
  );

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  if (rating <= 3) {
    try {
      const { data: club } = clubId
        ? await sb.from("clubs").select("name").eq("id", clubId).maybeSingle()
        : { data: null };
      const { data: admins } = await sb.from("users").select("id").eq("role", "admin");
      const text = `${club?.name ?? "클럽"} · ${guestName?.trim() || "손님"}님 별 ${rating}개${comment?.trim() ? ` — "${comment.trim().slice(0, 80)}"` : ""}`;
      for (const a of admins ?? []) {
        const { error } = await sb.rpc("notify_user_push", {
          p_user_id: a.id, p_title: "⚠️ 낮은 후기가 들어왔어요", p_body: text,
          p_data: { type: "low_review", request_id: requestId },
          p_url: requestType === "korean" ? "/admin/korean-bookings" : `/admin/foreign?id=${requestId}`,
          p_category: "transaction",
        });
        if (error) console.error("[booking-review] admin push 실패", a.id, error);
      }
    } catch (e) {
      console.error("[booking-review] 낮은 후기 알림 실패", e);
    }
  }

  return NextResponse.json({ ok: true });
}
