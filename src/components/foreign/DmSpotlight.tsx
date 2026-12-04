"use client";

import Link from "next/link";
import { Oswald } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics/events";
import type { Lang } from "@/lib/i18n";
import { DM_SEOUL_ID, DM_PROMO_COPY, isDmPromoActive } from "@/lib/clubs/gangnamPicks";
import { useKrwRates } from "@/lib/utils/useKrwRates";
import { krwTo, resolveCurrency } from "@/lib/utils/currency";

// 최저금액(TC 포함, tablePricing.ts CLUB_MIN_SPEND_OVERRIDE와 같은 값). 손님 통화 먼저, 원화는 옆에 작게(운영자 원칙).
const DM_MIN_KRW = 550_000;

// 강남 페이지용 DM SEOUL 팝업(2026-12-04 운영자 결정). BookPopup.tsx 구조 그대로:
// 6초 뒤 한 번(들어오자마자 본문을 가리면 구글이 모바일 유입 페이지 품질을 깎는다), 닫거나 누르면 7일 숨김.
// 숨김 키를 BookPopup과 같이 써서 한 사람에게 7일에 팝업은 하나만 뜬다.
//
// 근거(최근 30일 외국어 세션): 외국어 홈은 하루 ~4.6세션뿐, 강남 관심 세션은 검색으로 강남 클럽 상세·
// room-salon-vs-club·vip-tables 등에 바로 착지한다 → 홈이 아니라 그 페이지들에 띄운다.
// CTA는 DM이 미리 선택된 예약 폼으로 직행(클릭 하나 줄이기 — 분위기는 팝업 영상이 이미 보여줌).
// 문구 금지: VIP 표현·보장 표현·"Book now"(BookPopup 주석 참고). 영상: 디앰3 1~9초(국기 나오는 디엠1 구간 배제).

// 제목용 각진 장체(운영자 2026-12-04 "한 줄로, 각진 폰트"). 이 팝업에서만 쓴다. 한·중·일 글자는 기본 폰트로 떨어진다.
const oswald = Oswald({ subsets: ["latin"], weight: ["700"], display: "swap" });

const KEY = "nf_book_popup_until";
const DELAY_MS = 6000;
const SNOOZE_MS = 7 * 864e5;
const LOGO = "https://ihqztsakxczzsxfvdkpq.supabase.co/storage/v1/object/public/auction-images/club-thumbnails/admin/cc7db051-b75d-4c1f-9f95-29f7d8ce70d7/1779470902818.jpg";

type Copy = { sub: string; title: string; body: string; from: (local: string) => string; cta: string; ctaPromo: string; close: string };
const COPY: Record<Exclude<Lang, "ko">, Copy> = {
  en: { sub: "Premium + Hip-hop", title: "Gangnam’s go-to hip-hop night", body: "The lowest table minimum we offer in Gangnam.", from: (x) => `Tables from ${x}`, cta: "Request a table at DM SEOUL", ctaPromo: "Request now, 1 Free Champagne", close: "Keep browsing" },
  ja: { sub: "プレミアム + ヒップホップ", title: "江南ヒップホップなら\nDM SEOUL", body: "江南で当社がご案内する\nテーブル最低金額が最も低いクラブ。", from: (x) => `テーブル ${x}〜`, cta: "DM SEOULのテーブルをリクエスト", ctaPromo: "今すぐリクエスト、シャンパン1本無料", close: "このまま見る" },
  zh: { sub: "高端 + 嘻哈", title: "江南嘻哈之夜，\n首选 DM SEOUL", body: "我们在江南提供的\n最低消费最低的夜店。", from: (x) => `卡座 ${x} 起`, cta: "申请 DM SEOUL 卡座", ctaPromo: "立即申请，送香槟一瓶", close: "继续浏览" },
  "zh-tw": { sub: "頂級 + 嘻哈", title: "江南嘻哈之夜，\n首選 DM SEOUL", body: "我們在江南提供的\n低消最低的夜店。", from: (x) => `包廂 ${x} 起`, cta: "申請 DM SEOUL 包廂", ctaPromo: "立即申請，送香檳一瓶", close: "繼續瀏覽" },
};

export function DmSpotlight({ lang, placement, fromClubId }: { lang: Exclude<Lang, "ko">; placement: string; fromClubId?: string }) {
  const [open, setOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const c = COPY[lang] ?? COPY.en;
  const { rates } = useKrwRates();
  // VipPriceCards와 같은 방식(premiumMenu.approxLocal은 서버 전용 import를 끌고 와서 클라이언트에서 못 씀).
  const currency = resolveCurrency(null, lang);
  const localRaw = currency ? krwTo(DM_MIN_KRW, currency, rates) : null;
  const local = localRaw ? `≈ ${localRaw}` : `₩${DM_MIN_KRW.toLocaleString("en-US")}`;
  const promo = isDmPromoActive() ? DM_PROMO_COPY[lang] ?? DM_PROMO_COPY.en : null;
  const href = `/flags/new?lang=${lang}&area=${encodeURIComponent("강남")}&club=${DM_SEOUL_ID}`;
  const params = { lang, placement, from_club_id: fromClubId ?? null, promo: !!promo };

  useEffect(() => {
    if (fromClubId === DM_SEOUL_ID) return; // DM 자기 페이지에선 안 띄움
    let until = 0;
    try { until = Number(localStorage.getItem(KEY) || 0); } catch {}
    if (until > Date.now()) return;
    const t = setTimeout(() => {
      setOpen(true);
      trackEvent("dm_spotlight_view", params);
    }, DELAY_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, placement, fromClubId]);

  // iOS 저전력 모드 등에서 autoplay가 막히면 포스터만 남는다 — 한 번 더 시도만 하고 실패는 무시.
  useEffect(() => {
    if (open) videoRef.current?.play().catch(() => {});
  }, [open]);

  const snooze = () => { try { localStorage.setItem(KEY, String(Date.now() + SNOOZE_MS)); } catch {} };
  const dismiss = (how: string) => {
    snooze();
    setOpen(false);
    trackEvent("dm_spotlight_dismiss", { ...params, how });
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-5" role="dialog" aria-modal="true" aria-label="DM SEOUL">
      <button type="button" aria-label={c.close} onClick={() => dismiss("backdrop")}
        className="absolute inset-0 bg-black/75 backdrop-blur-[3px]" />
      <div className="relative w-full max-w-[360px] overflow-hidden rounded-3xl bg-[#faf8f3] text-center shadow-2xl">
        <div className="relative aspect-[16/10] bg-black">
          <video ref={videoRef} src="/promo/dm-seoul.mp4" poster="/promo/dm-seoul-poster.jpg"
            autoPlay muted loop playsInline preload="auto" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <button type="button" aria-label={c.close} onClick={() => dismiss("x")}
            className="absolute top-2.5 right-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-black/50 text-[15px] leading-none text-white">
            ✕
          </button>
          <div className="absolute bottom-3 left-3 flex items-center gap-2.5 text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="DM SEOUL logo" className="h-[52px] w-[52px] rounded-[14px] border-2 border-white object-cover shadow-lg" />
            <div className="leading-tight text-white">
              <p className="text-[17px] font-black">DM SEOUL</p>
              <p className="text-[12px] font-bold opacity-90">{c.sub}</p>
            </div>
          </div>
        </div>
        <div className="px-5 pt-4 pb-3">
          <h2 className={`${oswald.className} ${lang === "en" ? "whitespace-nowrap text-[clamp(15px,calc(6.4vw-6px),20px)]" : "text-[21px] [text-wrap:balance]"} font-bold uppercase leading-[1.15] tracking-[0.01em] text-[#111]`}>
            {c.title.split("\n").map((l) => <span key={l} className="block">{l}</span>)}
          </h2>
          <p className="mt-2 text-[14px] leading-[1.5] text-[#444] [text-wrap:balance]">
            {c.body.split("\n").map((l) => <span key={l} className="block">{l}</span>)}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            <span className="rounded-full bg-[#efe9dc] px-2.5 py-1 text-[12px] font-bold text-[#6b5a2e]">{c.from(local)} <span className="font-semibold opacity-70">· ₩{DM_MIN_KRW.toLocaleString("en-US")}</span></span>
          </div>
          <Link rel="nofollow" href={href} data-nf-track="dm_spotlight_cta"
            onClick={() => { snooze(); trackEvent("dm_spotlight_click", params); }}
            className={`mt-4 block w-full rounded-2xl bg-amber-500 py-3.5 text-[16px] font-black text-black hover:bg-amber-400`}>
            {promo ? c.ctaPromo : c.cta}
          </Link>
          <button type="button" onClick={() => dismiss("no_thanks")}
            className="mt-1 w-full py-2.5 text-[14px] font-semibold text-[#555] hover:text-[#111]">
            {c.close}
          </button>
        </div>
      </div>
    </div>
  );
}
