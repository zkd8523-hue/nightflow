import { type Lang } from "@/lib/i18n";
import { type KrwRates, convertKrw, langToCurrency } from "@/lib/utils/currency";

// 외국인 정보 페이지(입장 규칙·드레스코드·가격·K-pop) 공용 조각 — 가독성 개편 2026-12-18.
// 원칙: 첫 화면에 답+예약 버튼, 긴 글은 접힘. 접힌 글도 서버에서 HTML로 나가야 검색에 남는다
// → 클라이언트 상태로 열고 닫지 말고 <details>를 쓴다.

export const CTA_CLASS =
  "flex items-center justify-center w-full min-h-[54px] rounded-xl bg-amber-500 text-black font-black text-[16px] hover:bg-amber-400 transition-colors";

/** 질문만 보이고 누르면 답이 열린다. JSON-LD FAQPage와 같은 faqs를 넘길 것. */
export function FaqAccordion({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary data-nf-track="faq_open" className="cursor-pointer list-none [&::-webkit-details-marker]:hidden min-h-[52px] px-4 py-3 flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-bold break-keep">{f.q}</h3>
            <span aria-hidden="true" className="shrink-0 text-[20px] leading-none text-brand-amber transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="px-4 pb-4 text-[14px] text-muted-foreground leading-relaxed break-keep">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Mark({ ok }: { ok: boolean }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
      className={`shrink-0 ${ok ? "stroke-green-500" : "stroke-red-400"}`}>
      <path d={ok ? "M3.5 9.5l3.6 3.6 7.4-8" : "M4 4l10 10M14 4L4 14"} />
    </svg>
  );
}

// 입장료처럼 작은 금액용. approxLocal은 유효숫자 2자리라 ₩10,000이 "US$7.6"으로 나와 읽기 나쁘다.
const STEP: Record<string, number> = { en: 1, ja: 100, zh: 5, "zh-tw": 10 };

/** ₩10,000~20,000 → "US$8–15" · "1,100〜2,100円" · "55–105元" · "NT$240–480" */
export function smallMoney(minKrw: number, maxKrw: number, lang: Lang, rates: KrwRates): string {
  const code = langToCurrency(lang);
  const step = STEP[lang];
  if (!code || !step) {
    return minKrw === maxKrw ? `₩${minKrw.toLocaleString("en-US")}` : `₩${minKrw.toLocaleString("en-US")}–${maxKrw.toLocaleString("en-US")}`;
  }
  const f = (n: number) => (Math.max(1, Math.round(convertKrw(n, code, rates) / step)) * step).toLocaleString("en-US");
  const a = f(minKrw);
  const b = f(maxKrw);
  const range = a === b ? a : `${a}${lang === "ja" ? "〜" : "–"}${b}`;
  if (lang === "ja") return `${range}円`;
  if (lang === "zh") return `${range}元`;
  return `${lang === "zh-tw" ? "NT$" : "US$"}${range}`;
}
