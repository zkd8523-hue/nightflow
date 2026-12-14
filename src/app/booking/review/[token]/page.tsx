// 후기 전용 페이지(2026-12-14) — /booking/review/{guest_token}.
//
// 확인서 없이 연결한 예약(Lion Super Club처럼 담당자 배정·확인서 발급 없이 플랫폼 밖에서 이어 준 건)은
// 확인서 페이지가 없어 후기를 받을 곳이 없었다. 운영자가 결과를 "다녀감"으로 기록하면 이 링크로 받는다.
// 확인서가 있는 예약은 확인서 페이지로 돌려보낸다 — 거기에도 별점이 맨 위에 있고 예약 내용까지 보인다.
// 완전 비로그인 접근이다(메일·WhatsApp 링크). guest_token(무작위 16바이트)을 아는 사람 = 그 손님.

import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { ReviewOnlyCard } from "@/components/booking/ReviewOnlyCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sb = createAdminClient();

  const { data: r } = await sb
    .from("foreign_requests")
    .select("id, lang, event_date, status, outcome, club_ids")
    .eq("guest_token", token)
    .maybeSingle();
  if (!r || r.status === "cancelled") notFound();

  const { data: conf } = await sb
    .from("booking_confirmations")
    .select("public_token")
    .eq("request_id", r.id)
    .maybeSingle();
  if (conf?.public_token) redirect(`/booking/${conf.public_token}`);
  if (r.outcome !== "visited") notFound();

  const clubId = (r.club_ids as string[] | null)?.[0] ?? null;
  const [{ data: club }, { data: existing }] = await Promise.all([
    clubId ? sb.from("clubs").select("name, name_en").eq("id", clubId).maybeSingle() : Promise.resolve({ data: null }),
    sb.from("booking_reviews").select("rating, comment").eq("request_id", r.id).maybeSingle(),
  ]);

  const ko = r.lang === "ko";
  const eventDateLabel = new Date(`${r.event_date}T12:00:00+09:00`).toLocaleDateString(ko ? "ko-KR" : "en-US", {
    weekday: "short", year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Seoul",
  });

  return (
    <ReviewOnlyCard
      guestToken={token}
      clubName={ko ? club?.name || club?.name_en || null : club?.name_en || club?.name || null}
      eventDateLabel={eventDateLabel}
      ko={ko}
      existingReview={existing ?? null}
    />
  );
}
