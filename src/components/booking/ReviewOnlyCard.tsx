"use client";

// 후기 전용 카드(2026-12-14) — 확인서 없이 연결한 예약(/booking/review/{guest_token})에서 쓴다.
// 모양은 확인서(BookingPass)의 스텁 + 맨 위 별점 블록을 그대로 따랐다.

import { useState } from "react";
import { Check, Star } from "lucide-react";

type Props = {
  guestToken: string;
  clubName: string | null;
  eventDateLabel: string;
  ko: boolean;
  existingReview: { rating: number; comment: string | null } | null;
};

export function ReviewOnlyCard(p: Props) {
  const t = p.ko
    ? {
        ask: p.clubName ? `${p.clubName}, 어떠셨나요?` : "어떠셨나요?",
        sub: "별점만 눌러도 돼요. 20초면 끝나고, 다음 손님에게 도움이 됩니다.",
        placeholder: "어땠나요? (선택)",
        submit: "리뷰 남기기",
        submitting: "보내는 중…",
        thanks: "리뷰 남겨주셔서 고마워요!",
        needRating: "별점을 골라주세요.",
        fail: "리뷰 저장에 실패했어요. 다시 시도해 주세요.",
      }
    : {
        ask: p.clubName ? `How was your night at ${p.clubName}?` : "How was your night?",
        sub: "Tap a star. It takes about 20 seconds and helps the next visitor.",
        placeholder: "How was it? (optional)",
        submit: "Submit review",
        submitting: "Submitting...",
        thanks: "Thanks for your review!",
        needRating: "Please select a rating.",
        fail: "Could not save your review. Please try again.",
      };

  const [rating, setRating] = useState(p.existingReview?.rating ?? 0);
  const [comment, setComment] = useState(p.existingReview?.comment ?? "");
  const [saved, setSaved] = useState(!!p.existingReview);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    if (rating < 1) {
      setErr(t.needRating);
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/booking-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guest_token: p.guestToken, rating, comment }),
      });
      if (res.ok) setSaved(true);
      else setErr(t.fail);
    } catch {
      setErr(t.fail);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-7 px-4">
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl bg-card border border-border overflow-hidden">
          <div className="bg-muted/40 px-5 pt-5 pb-4 text-center">
            <div className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-muted-foreground">NightFlow</div>
            {p.clubName && <div className="text-[22px] font-black text-foreground mt-2.5">{p.clubName}</div>}
            <div className="text-[13px] text-muted-foreground mt-1">{p.eventDateLabel}</div>
          </div>
          <div className="px-5 pt-4 pb-5">
            <div className="text-[16px] font-black text-foreground leading-snug">{t.ask}</div>
            {saved ? (
              <div className="flex items-center gap-2 h-11 rounded-xl bg-green-500/10 border border-green-500/30 px-3 mt-3">
                <Check className="w-4 h-4 text-money shrink-0" />
                <span className="text-[13px] font-bold text-money">{t.thanks}</span>
              </div>
            ) : (
              <>
                <p className="text-[12px] text-muted-foreground mt-1 mb-3 leading-relaxed">{t.sub}</p>
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} className="p-0.5" aria-label={`${n}`}>
                      <Star className={`w-6 h-6 ${n <= rating ? "fill-brand-amber text-brand-amber" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t.placeholder}
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground text-[13px] focus:border-amber-500 outline-none resize-none mb-2"
                />
                <button
                  type="button"
                  onClick={submit}
                  disabled={saving}
                  className="w-full h-11 rounded-xl bg-inverse text-inverse-foreground text-[13.5px] font-bold disabled:opacity-50"
                >
                  {saving ? t.submitting : t.submit}
                </button>
                {err && <p className="text-center text-[12px] text-red-400 mt-2">{err}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
