import { Star, BadgeCheck } from "lucide-react";
import { ClampedReviewText } from "@/components/foreign/ClampedReviewText";
import type { SeoLang } from "@/lib/seo/clubBookingSeo";
import { averageRating, pickQuote, type GuestReview } from "@/lib/foreign/guestReviewsShared";

// NightFlow 예약 손님 리뷰(서버 컴포넌트) — 시안 B(2026-12-15):
//   ① 예약 카드 안, 버튼 바로 위에 한 줄 인용(GuestReviewQuote)
//   ② 페이지 아래에 전체 리뷰(GuestReviewsSection)
// 리뷰는 클럽이 아니라 예약 서비스에 대한 후기라 어느 클럽 페이지든 같은 목록이다.
// 원문은 번역하지 않는다 — 번역하면 "실제 손님 글" 느낌이 사라진다.

const L: Record<SeoLang, {
  verified: string;
  h2: string;
  summary: (avg: string, n: number) => string;
  bookedAt: (club: string) => string;
  seeAll: string;
  note: string;
  locale: string;
}> = {
  en: {
    verified: "Verified guest",
    h2: "What guests say about booking with NightFlow",
    summary: (a, n) => `${a} · ${n} verified booking${n === 1 ? "" : "s"}`,
    bookedAt: (c) => `Booked ${c}`,
    seeAll: "See all guest reviews",
    note: "Only guests who booked through NightFlow can leave a review. Shown as written.",
    locale: "en-US",
  },
  ja: {
    verified: "予約済みのお客様",
    h2: "NightFlowで予約したお客様の声",
    summary: (a, n) => `${a} · 予約済み ${n}件`,
    bookedAt: (c) => `${c}を予約`,
    seeAll: "お客様の声をすべて見る",
    note: "NightFlowで予約したお客様だけがレビューを書けます。原文のまま掲載しています。",
    locale: "ja-JP",
  },
  zh: {
    verified: "已预订客人",
    h2: "通过NightFlow预订的客人评价",
    summary: (a, n) => `${a} · ${n} 条真实预订评价`,
    bookedAt: (c) => `预订了 ${c}`,
    seeAll: "查看全部客人评价",
    note: "只有通过NightFlow预订的客人才能留下评价。按原文展示。",
    locale: "zh-CN",
  },
  "zh-tw": {
    verified: "已訂位客人",
    h2: "透過NightFlow訂位的客人評價",
    summary: (a, n) => `${a} · ${n} 則真實訂位評價`,
    bookedAt: (c) => `訂了 ${c}`,
    seeAll: "查看全部客人評價",
    note: "只有透過NightFlow訂位的客人才能留下評價。依原文顯示。",
    locale: "zh-TW",
  },
};

function monthLabel(iso: string, locale: string) {
  return new Date(iso).toLocaleDateString(locale, { year: "numeric", month: "short", timeZone: "Asia/Seoul" });
}

function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} aria-hidden="true" style={{ width: size, height: size }}
          className={i < rating ? "fill-current text-brand-amber" : "text-muted-foreground/40"} />
      ))}
    </span>
  );
}

/** 예약 카드 안, 버튼 바로 위 한 줄 인용 */
export function GuestReviewQuote({ lang, reviews, seeAllHref = "#guest-reviews" }: { lang: SeoLang; reviews: GuestReview[]; seeAllHref?: string | null }) {
  const q = pickQuote(reviews);
  if (!q) return null;
  const t = L[lang];
  return (
    <figure className="rounded-xl bg-muted px-3.5 py-3 space-y-1.5">
      <figcaption className="flex items-center gap-2 flex-wrap">
        <Stars rating={q.rating} />
        <span className="text-[11px] text-muted-foreground">
          {t.verified}{q.clubName ? ` · ${q.clubName}` : ""} · {monthLabel(q.createdAt, t.locale)}
        </span>
      </figcaption>
      <blockquote lang="en" className="text-[13px] leading-relaxed text-foreground/90">“{q.excerpt}”</blockquote>
      {seeAllHref && <a href={seeAllHref} className="inline-block text-[12px] font-bold text-brand-amber hover:underline">{t.seeAll}</a>}
    </figure>
  );
}

/** 전체 리뷰. inCard = 예약 카드 안(문의 버튼 아래)에 들어갈 때 — 카드 위 카드라 한 톤 낮춘다 */
export function GuestReviewsSection({ lang, reviews, inCard = false }: { lang: SeoLang; reviews: GuestReview[]; inCard?: boolean }) {
  const avg = averageRating(reviews);
  if (avg == null) return null;
  const t = L[lang];
  const Heading = inCard ? "h3" : "h2";
  return (
    <section id="guest-reviews" className={`space-y-2 scroll-mt-20 ${inCard ? "pt-3 border-t border-border" : ""}`}>
      <Heading className={inCard ? "text-[15px] font-black" : "text-[18px] font-black"}>{t.h2}</Heading>
      <p className="flex items-center gap-2 text-[13px] font-bold text-foreground">
        <Stars rating={Math.round(avg)} size={14} />
        {t.summary(avg.toFixed(1), reviews.length)}
      </p>
      {/* 코멘트 없는 리뷰도 별점 카드로 보여준다 — "3 verified bookings"인데 카드가 2개면 숫자가 의심받는다 */}
      <ul className="space-y-2">
          {reviews.map((r, i) => (
            <li key={i} className={`${inCard ? "rounded-xl bg-muted" : "rounded-2xl bg-card border border-border"} p-4 space-y-2`}>
              <div className="flex items-center justify-between gap-2">
                <Stars rating={r.rating} />
                <span className="text-[11px] text-muted-foreground">{monthLabel(r.createdAt, t.locale)}</span>
              </div>
              {r.comment && <ClampedReviewText text={r.comment} lang={lang} />}
              <p className={`flex items-center gap-1.5 pt-2 border-t ${inCard ? "border-foreground/10" : "border-border"} text-[12px] text-muted-foreground`}>
                <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                {t.verified}{r.clubName ? ` · ${t.bookedAt(r.clubName)}` : ""}
              </p>
            </li>
          ))}
      </ul>
      <p className="text-[12px] text-muted-foreground break-keep">{t.note}</p>
    </section>
  );
}
