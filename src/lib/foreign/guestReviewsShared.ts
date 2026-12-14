import { trimAtSentence } from "@/lib/clubs/tablePricing";

// 예약 손님 리뷰 — 서버·브라우저 공용 부분(타입, 욕설 가림, 인용 고르기, DB 행 변환).
// 서버 전용 불러오기는 guestReviews.ts, 브라우저(클럽 패널)는 GuestReviewQuoteLive.tsx.

export const GUEST_REVIEW_SELECT = "rating, comment, created_at, club:clubs(name, name_en)";

export type GuestReview = {
  rating: number;
  /** 욕설 가림 처리된 원문(번역 안 함). 코멘트 없는 리뷰는 null */
  comment: string | null;
  clubName: string | null;
  createdAt: string;
};

// 욕설은 첫 글자만 남기고 가린다(운영자 결정: "So F***in good").
const PROFANITY = /\b(f)(u+c+k)|\b(s)(h+i+t)|\b(b)(i+t+c+h)/gi;
export function maskProfanity(text: string): string {
  return text.replace(PROFANITY, (m) => m[0] + "*".repeat(m.length - 1));
}

export function averageRating(reviews: GuestReview[]): number | null {
  if (!reviews.length) return null;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

/** 예약 카드 안 한 줄 인용용 — 가장 최근의 "읽을 만한"(40자 이상) 코멘트, 첫 문장 위주로 자름 */
export function pickQuote(reviews: GuestReview[]): (GuestReview & { excerpt: string }) | null {
  const r = reviews.find((x) => x.comment && x.comment.length >= 40 && x.rating >= 4)
    ?? reviews.find((x) => x.comment && x.rating >= 4);
  if (!r || !r.comment) return null;
  const firstPara = r.comment.split(/\n+/)[0].replace(/\s*--\s*/g, " — ");
  return { ...r, excerpt: trimAtSentence(firstPara, 120) };
}

type Row = { rating: number; comment: string | null; created_at: string; club: unknown };
export function toGuestReview(r: Row): GuestReview {
  const raw = Array.isArray(r.club) ? r.club[0] : r.club;
  const club = raw as { name: string | null; name_en: string | null } | null;
  const c = r.comment?.trim();
  return {
    rating: r.rating,
    comment: c ? maskProfanity(c) : null,
    clubName: club?.name_en?.trim() || club?.name || null,
    createdAt: r.created_at,
  };
}
