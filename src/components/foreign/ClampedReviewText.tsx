"use client";

import { useState } from "react";

// 긴 손님 후기는 5줄까지만 — 예약 카드 안에서 후기 하나가 아래 링크(DM 추천 등)를 밀어내지 않게(2026-12-15).
// 짧은 후기는 버튼 없이 그대로. 길이 판단은 글자 수·줄바꿈으로(5줄 ≈ 휴대폰 기준 200자 안팎).
const LABEL = {
  en: ["Read more", "Show less"],
  ja: ["もっと見る", "閉じる"],
  zh: ["展开全文", "收起"],
  "zh-tw": ["展開全文", "收起"],
} as const;

export function ClampedReviewText({ text, lang }: { text: string; lang: keyof typeof LABEL }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 200 || text.split(/\n/).filter(Boolean).length > 3;
  // 접힌 상태에선 문단 줄바꿈을 공백으로 — 빈 줄이 5줄 안에 끼면 "…"만 덩그러니 한 줄을 차지했다.
  const clamped = long && !open;
  const shown = clamped ? text.replace(/\s*\n+\s*/g, " ") : text;
  return (
    <div>
      <p lang="en" className={`text-[14px] leading-relaxed text-foreground/90 whitespace-pre-line break-words ${clamped ? "line-clamp-5" : ""}`}>
        {shown}
      </p>
      {long && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
          className="mt-1 text-[13px] font-bold text-brand-amber hover:underline">
          {LABEL[lang][open ? 1 : 0]}
        </button>
      )}
    </div>
  );
}
