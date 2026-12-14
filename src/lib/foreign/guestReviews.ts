import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { GUEST_REVIEW_SELECT, toGuestReview, type GuestReview } from "@/lib/foreign/guestReviewsShared";

// 예약 손님 리뷰(booking_reviews, Migration 640)를 "NightFlow 예약 서비스" 후기로 보여준다.
// 클럽별로 나누지 않는 이유(2026-12-15 운영자): 리뷰가 몇 개뿐이라 클럽별로 쪼개면 대부분
// 비고, 손님이 망설이는 건 "이 클럽이 좋은가"보다 "이 사이트로 예약해도 되나"다.
// 그래서 어느 클럽 페이지든 전체 리뷰를 보여주고, 어느 클럽 예약이었는지만 작게 붙인다.

export type { GuestReview } from "@/lib/foreign/guestReviewsShared";

export const fetchGuestReviews = cache(async (): Promise<GuestReview[]> => {
  const sb = await createClient();
  const { data, error } = await sb
    .from("booking_reviews")
    .select(GUEST_REVIEW_SELECT)
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) {
    console.error("[guestReviews] fetch failed", error.message);
    return [];
  }
  return (data ?? []).map(toGuestReview);
});
