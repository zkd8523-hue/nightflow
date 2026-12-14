"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GuestReviewQuote } from "@/components/foreign/GuestReviews";
import { GUEST_REVIEW_SELECT, toGuestReview, type GuestReview } from "@/lib/foreign/guestReviewsShared";
import type { SeoLang } from "@/lib/seo/clubBookingSeo";

// 클럽 패널(ForeignClubDetailPanel)용 한 줄 후기 — 패널은 여러 클라이언트 화면에서 쓰여서
// 서버에서 내려줄 수가 없다. 브라우저에서 한 번만 불러와 탭 안에서 공유한다(클럽 바꿔 열어도 재요청 X).
// booking_reviews는 공개 읽기(Migration 640)라 비로그인 손님도 읽힌다.

let pending: Promise<GuestReview[]> | null = null;
function loadOnce(): Promise<GuestReview[]> {
  if (!pending) {
    pending = Promise.resolve(
      createClient()
        .from("booking_reviews")
        .select(GUEST_REVIEW_SELECT)
        .order("created_at", { ascending: false })
        .limit(30)
    ).then(({ data, error }) => {
      if (error) {
        console.error("[GuestReviewQuoteLive] fetch failed", error.message);
        pending = null;
        return [];
      }
      return (data ?? []).map(toGuestReview);
    });
  }
  return pending;
}

export function GuestReviewQuoteLive({ lang, seeAllHref }: { lang: SeoLang; seeAllHref: string | null }) {
  const [reviews, setReviews] = useState<GuestReview[] | null>(null);
  useEffect(() => {
    let alive = true;
    loadOnce().then((r) => { if (alive) setReviews(r); });
    return () => { alive = false; };
  }, []);
  if (!reviews?.length) return null;
  return <GuestReviewQuote lang={lang} reviews={reviews} seeAllHref={seeAllHref} />;
}
