"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { type Lang, makeT } from "@/lib/i18n";
import { trackForeignEvent } from "@/lib/analytics/events";
import { ContactButtons } from "@/components/foreign/ContactButtons";
import { FAQ_ITEMS } from "@/app/en/faqData";
import { FAQ_I18N } from "@/app/en/faqData.i18n";
import { BOOKING_FAQ, CONTACT_FAQ_CATS, LEGACY_FAQ_MAP, asForeignLang, type ContactFaqCat } from "@/lib/foreign/contactFaq";

// 외국어 트랙 "contact us" 문의 버튼 + 문의 창(2026-12-11, 운영자 지정·레퍼런스 이미지).
// 문의 버튼이 폼 안쪽·홈 맨 아래에만 있어 90일 클릭 15번뿐이었다 — 어디서든 보이게.
//
// 위치: 모든 화면에 떠 있다(모바일·PC). 본문을 가리면 손님이 드래그로 옮기거나, 끌어서 아래 × 표적에 놓아 숨긴다(아래 ContactFloatingButton).
// 누르면 바로 WhatsApp으로 내보내지 않고 페이지 안에서 창을 연다(운영자 2026-12-11):
//   1) 자주 묻는 질문 — 큰 분류 6개 → 질문 → 답을 바로 본다. 예약으로 이어지는 답에만 "테이블 요청" 링크.
//   2) 그래도 안 풀리면 맨 아래 "문의하기" — 메신저를 고른다(기존 ContactButtons 재사용).
// 문의 채널 위 문구는 "24/7 대기 중"(운영자 지정 2026-12-11). 응답 "몇 시간 이내" 같은 시간 약속은 넣지 않는다.
// FAQ 문구·분류는 src/lib/foreign/contactFaq.ts.

const COPY: Record<Exclude<Lang, "ko">, { label: string; title: string; still: string; request: string; privacy: string; close: string }> = {
  en: { label: "Help?", title: "How can we help?", still: "We're here 24/7 — message us", request: "Request a table", privacy: "Privacy Policy", close: "Close" },
  ja: { label: "お困りですか？", title: "どうされましたか？", still: "24時間対応中 — お気軽にどうぞ", request: "テーブルをリクエスト", privacy: "プライバシーポリシー", close: "閉じる" },
  zh: { label: "需要帮助？", title: "需要什么帮助？", still: "24小时在线 — 随时联系我们", request: "申请卡座", privacy: "隐私政策", close: "关闭" },
  "zh-tw": { label: "需要協助？", title: "需要什麼協助？", still: "24小時在線 — 隨時聯絡我們", request: "申請包廂", privacy: "隱私權政策", close: "關閉" },
};
const copyOf = (lang: Lang) => COPY[lang as Exclude<Lang, "ko">] ?? COPY.en;

/** 알약: 파란 바탕 + 흰 굵은 글씨(흰색은 Log in 버튼과 같아 거슬려 파랑으로 — 운영자 2026-12-11) | 세로 구분선 | 빨간 화살표, 아래 입체 그림자. */
function ContactPill({ label, size, onClick }: { label: string; size: "md" | "lg"; onClick: () => void }) {
  const lg = size === "lg";
  return (
    <button
      type="button"
      onClick={onClick}
      onContextMenu={(e) => e.preventDefault()}
      className={`group flex items-center rounded-full bg-gradient-to-b from-[#4f8dfb] to-[#2f6fed] transition-[transform,box-shadow] duration-100 select-none [-webkit-touch-callout:none]
        ${lg
          ? "h-12 shadow-[0_4px_0_#1d4fc4,0_10px_22px_rgba(0,0,0,0.35)] hover:translate-y-[1px] hover:shadow-[0_3px_0_#1d4fc4,0_8px_18px_rgba(0,0,0,0.35)] active:translate-y-[4px] active:shadow-[0_0_0_#1d4fc4,0_4px_10px_rgba(0,0,0,0.3)]"
          : "h-10 shadow-[0_3px_0_#1d4fc4,0_8px_18px_rgba(0,0,0,0.4)] active:translate-y-[3px] active:shadow-[0_0_0_#1d4fc4,0_3px_8px_rgba(0,0,0,0.35)]"}`}
    >
      <span className={`${lg ? "pl-5 pr-3 text-[17px]" : "pl-3.5 pr-2 text-[15px]"} font-black tracking-tight text-white whitespace-nowrap`}>
        {label}
      </span>
      <span aria-hidden className={`${lg ? "h-6" : "h-5"} w-px bg-white/30`} />
      <span aria-hidden className={`${lg ? "pl-2.5 pr-4" : "pl-2 pr-3"} grid place-items-center`}>
        <ArrowRight className={`${lg ? "w-6 h-6" : "w-5 h-5"} text-white transition-transform group-hover:translate-x-0.5`} strokeWidth={3} />
      </span>
    </button>
  );
}

/** 문의 창 — 모바일은 아래에서 올라오는 시트, PC는 모서리 버튼 위 작은 창. */
function ContactPanel({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const pathname = usePathname();
  const c = copyOf(lang);
  const t = makeT(lang);
  const greeting = t(
    "안녕하세요! 한국 클럽 테이블 예약 문의드려요.",
    "Hi! I'd like to ask about booking a club table in Korea.",
    "こんにちは！韓国のクラブのテーブル予約について相談したいです。",
    "你好！想咨询一下韩国夜店订卡座。",
    "你好！想詢問一下韓國夜店訂包廂。"
  );
  // 보던 주소를 붙여 어느 클럽·페이지 문의인지 바로 알게 한다.
  const message = `${greeting}\n(nightflow.kr${pathname ?? ""})`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const fl = asForeignLang(lang);
  // 처음엔 큰 분류만 보여 준다(운영자 2026-12-11 "처음에 많이 띄우지 말고 대분류만"). 고르면 그 분류 질문 목록.
  const [cat, setCat] = useState<ContactFaqCat | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const bookHref = `/flags/new?lang=${lang}`;

  // 분류별 질문: 새 예약 질문 먼저, 그다음 기존 FAQ(ja·zh 번역, zh-tw는 간체 번역, 없으면 영어).
  const itemsOf = (cat: ContactFaqCat) => [
    ...BOOKING_FAQ.filter((f) => f.cat === cat).map((f) => ({ id: f.id, ...f.t[fl], cta: !!f.cta, privacyLink: !!f.privacyLink })),
    ...LEGACY_FAQ_MAP[cat].flatMap((id) => {
      const base = FAQ_ITEMS.find((f) => f.id === id);
      if (!base) return [];
      const tr = fl === "ja" ? FAQ_I18N[id]?.ja : fl === "zh" || fl === "zh-tw" ? FAQ_I18N[id]?.zh : null;
      return [{ id, q: tr?.q ?? base.q, a: tr?.a ?? base.a, cta: false, privacyLink: false }];
    }),
  ];
  const items = cat ? itemsOf(cat) : [];
  const catLabel = cat ? CONTACT_FAQ_CATS.find((k) => k.code === cat)?.label[fl] : null;
  const pickCat = (code: ContactFaqCat) => {
    setCat(code);
    setOpenId(null);
    trackForeignEvent("foreign_contact_faq_cat", { lang, category: code, path: pathname ?? undefined });
  };

  const toggle = (id: string) => {
    const next = openId === id ? null : id;
    setOpenId(next);
    if (next) trackForeignEvent("foreign_contact_faq_open", { lang, faq_id: id, category: cat ?? undefined, path: pathname ?? undefined });
  };

  // body로 포털 — 고정 헤더의 backdrop-blur가 fixed 자식의 기준을 헤더로 바꿔 창이 헤더 안에 갇혔다(2026-12-11 실측).
  return createPortal(
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={c.title}>
      <button type="button" aria-label={c.close} onClick={onClose} className="absolute inset-0 bg-black/60 lg:bg-black/30" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-lg max-h-[85dvh] flex flex-col rounded-t-3xl bg-card border-t border-border shadow-2xl
        lg:inset-x-auto lg:mx-0 lg:max-w-none lg:right-8 lg:bottom-[104px] lg:w-[400px] lg:max-h-[min(640px,calc(100dvh-140px))] lg:rounded-3xl lg:border">
        <div className="shrink-0 px-5 pt-5 pb-3">
          <div className="flex items-center justify-between gap-3">
            {cat ? (
              <button type="button" onClick={() => { setCat(null); setOpenId(null); }}
                className="-ml-2 flex items-center gap-1 px-1.5 py-1 rounded-lg text-foreground hover:bg-muted">
                <ChevronLeft className="w-5 h-5" />
                <span className="text-[19px] font-black tracking-tight">{catLabel}</span>
              </button>
            ) : (
              <p className="text-[19px] font-black tracking-tight text-foreground">{c.title}</p>
            )}
            <button type="button" aria-label={c.close} onClick={onClose}
              className="-mr-2 w-9 h-9 rounded-full grid place-items-center text-muted-foreground hover:bg-muted">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {cat === null ? (
          // 큰 분류 6개 — 2열 타일
          <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4">
            <div className="grid grid-cols-2 gap-2.5">
              {CONTACT_FAQ_CATS.map((k) => {
                return (
                  <button key={k.code} type="button" onClick={() => pickCat(k.code)}
                    className="flex items-center gap-2 h-[60px] pl-4 pr-3 rounded-2xl bg-muted border border-border text-left hover:border-foreground/30 transition-colors">
                    <span className="flex-1 text-[14px] font-bold leading-tight text-foreground">{k.label[fl]}</span>
                    <ChevronRight className="shrink-0 w-4 h-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
        /* 질문 목록 — 누르면 답 펼침 */
        <div className="flex-1 min-h-0 overflow-y-auto px-5 border-t border-border">
          {items.map((it) => {
            const open = openId === it.id;
            return (
              <div key={it.id} className="border-b border-border last:border-b-0">
                <button type="button" onClick={() => toggle(it.id)} aria-expanded={open}
                  className="w-full py-3.5 flex items-start justify-between gap-3 text-left">
                  <span className="text-[14.5px] font-bold text-foreground leading-snug">{it.q}</span>
                  <ChevronDown className={`shrink-0 mt-0.5 w-4 h-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="pb-4 -mt-1 space-y-3">
                    <p className="text-[14px] leading-[1.6] text-muted-foreground whitespace-pre-line">{it.a}</p>
                    {it.privacyLink && (
                      <Link href={`/${lang}/privacy`} className="inline-block text-[13px] font-bold text-foreground underline underline-offset-2">{c.privacy}</Link>
                    )}
                    {it.cta && (
                      <Link rel="nofollow" href={bookHref}
                        onClick={() => trackForeignEvent("foreign_chat_click", { lang, channel: "request_form", source: "contact_faq", faq_id: it.id, path: pathname ?? undefined })}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-black text-amber-500 hover:text-amber-400">
                        {c.request} <ArrowRight className="w-4 h-4" strokeWidth={2.6} />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        )}

        {/* 그래도 안 풀리면 문의 */}
        <div className="shrink-0 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+16px)] lg:pb-5 border-t border-border bg-card rounded-b-3xl">
          <p className="mb-2 text-[13px] font-bold text-muted-foreground">{c.still}</p>
          <ContactButtons lang={lang} message={message} source="contact_panel" />
        </div>
      </div>
    </div>,
    document.body
  );
}

function useContactPanel(lang: Lang, source: "header" | "floating") {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const openPanel = () => {
    setOpen(true);
    trackForeignEvent("foreign_contact_open", { lang, source, path: pathname ?? undefined });
  };
  return { open, openPanel, close: () => setOpen(false) };
}

// ── 떠 있는 문의 버튼(모든 화면 상시, 운영자 2026-12-11 "어디서든 떠있는게 기본") ──
// 거슬리면 직접 치울 수 있게:
//   · 드래그 — 놓으면 가까운 좌/우 가장자리에 붙는다. 위치는 localStorage에 기억(다음 방문에도 그 자리).
//   · 끄기 — 드래그를 시작하면 화면 아래 가운데에 × 표적이 뜨고, 거기 놓으면 숨김(채팅 버블 방식).
//     PC는 마우스를 올렸을 때만 모서리 ×도 보인다. 숨김은 이번 방문(sessionStorage) 동안만 — 새로 들어오면 다시 뜬다.
//     (변천 2026-12-11: 꾹 눌러 끄기 → 상시 모서리 × → 운영자 "×가 항상 뜨면 거슬린다"로 지금 방식)
// 짧게 탭/클릭 = 문의 창 열기. 키보드 Enter도 그대로 열린다.
const POS_KEY = "nf_contact_pos_v1";
const HIDE_KEY = "nf_contact_hidden_v1";
const DRAG_SLOP = 8; // 이만큼 움직이면 탭이 아니라 드래그
const EDGE = 16;
const TARGET_SIZE = 56; // 끄기 표적 지름
const TARGET_BOTTOM = 40; // 화면 아래에서 표적까지

type Pos = { side: "left" | "right"; bottom: number };

function readPos(): Pos | null {
  try {
    const v = JSON.parse(localStorage.getItem(POS_KEY) ?? "null");
    if (v && (v.side === "left" || v.side === "right") && typeof v.bottom === "number") return v;
  } catch {}
  return null;
}

function ContactFloatingButton({ lang }: { lang: Lang }) {
  const { open, openPanel, close } = useContactPanel(lang, "floating");
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [isLg, setIsLg] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  // 드래그 중엔 left/top 픽셀로 직접 따라간다.
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const g = useRef<{ startX: number; startY: number; offX: number; offY: number; moved: boolean; id: number | null }>({
    startX: 0, startY: 0, offX: 0, offY: 0, moved: false, id: null,
  });
  const suppressClick = useRef(false);

  useEffect(() => {
    setMounted(true);
    try { setHidden(sessionStorage.getItem(HIDE_KEY) === "1"); } catch {}
    setPos(readPos());
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setIsLg(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // 기본 자리: 화면마다 하단 고정 요소(예약 버튼·탭바·"Hurry" 줄·StickyBookBar)가 달라서,
  // 버튼이 놓일 오른쪽 세로줄을 아래에서부터 훑어 고정 요소가 끝나는 높이를 재고 그 바로 위에 붙인다.
  // 고정값(196)일 땐 작은 폰(360×640)에서 화면 한가운데라 본문 제목을 가렸다(2026-12-11 점검).
  const [autoBottom, setAutoBottom] = useState<number | null>(null);
  useEffect(() => {
    if (!mounted || pos) return;
    const measure = () => {
      const box = boxRef.current;
      const w = box?.getBoundingClientRect().width ?? 140;
      const right = window.innerWidth - (isLg ? 32 : EDGE);
      const xs = [right - 8, right - w / 2, right - w + 8];
      const H = window.innerHeight;
      const isFixed = (el: Element | null) => {
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          if (box && box.contains(n)) return false;
          const ps = getComputedStyle(n).position;
          if (ps === "fixed" || ps === "sticky") return true;
        }
        return false;
      };
      let top = H; // 고정 요소 묶음의 맨 윗선
      for (let y = H - 2; y > H * 0.55; y -= 6) {
        const hit = xs.some((x) => document.elementsFromPoint(x, y).some((el) => !(box && box.contains(el)) && isFixed(el)));
        if (hit) top = y; else if (H - y > 24 && top - y > 18) break; // 고정 요소 위 빈 줄이 이어지면 끝
      }
      // fixed가 아닌 하단 바(홈 탭바·스크롤 상자 안 sticky CTA)는 data-nf-bottom-bar 표식으로 직접 잰다.
      const left = right - w;
      document.querySelectorAll("[data-nf-bottom-bar]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height === 0 || r.bottom < H * 0.5 || r.right < left || r.left > right) return;
        if (parseFloat(getComputedStyle(el).opacity) < 0.1) return;
        top = Math.min(top, r.top);
      });
      setAutoBottom(Math.round(H - top + 12));
    };
    measure();
    // 하단 바는 스크롤·지연 표시(StickyReveal 등)로 늦게 뜨기도 한다.
    const t1 = window.setTimeout(measure, 800);
    const t2 = window.setTimeout(measure, 2500);
    let raf = 0, settle = 0;
    // 하단 CTA는 0.3초 페이드로 나타나므로 스크롤이 멈춘 뒤 한 번 더 잰다.
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); window.clearTimeout(settle); settle = window.setTimeout(measure, 400); };
    // capture: 홈처럼 안쪽 상자가 스크롤되는 화면도 잡는다(scroll은 버블링 안 됨).
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    // 탭 전환(홈 → Q&A 등)처럼 주소는 그대로인데 하단 바가 바뀌는 경우 — 누른 뒤 다시 잰다.
    const onTap = () => { window.clearTimeout(settle); settle = window.setTimeout(measure, 350); };
    window.addEventListener("click", onTap, { capture: true });
    // 하단 바가 나중에 나타나거나 사라질 때(홈 sticky CTA는 스크롤 없이도 뒤늦게 뜬다) — 표식이 붙고 떨어지는 걸 감지해 다시 잰다.
    const mo = new MutationObserver(() => { window.clearTimeout(settle); settle = window.setTimeout(measure, 350); });
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-nf-bottom-bar"] });
    return () => {
      mo.disconnect();
      window.removeEventListener("click", onTap, { capture: true }); window.clearTimeout(t1); window.clearTimeout(t2); window.clearTimeout(settle); cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll, { capture: true }); window.removeEventListener("resize", onScroll); };
  }, [mounted, pos, isLg, pathname]);
  const defaultBottom = Math.max(autoBottom ?? (isLg ? 32 : 196), isLg ? 32 : EDGE);
  const p: Pos = pos ?? { side: "right", bottom: defaultBottom };

  const hideNow = () => {
    setHidden(true);
    try { sessionStorage.setItem(HIDE_KEY, "1"); } catch {}
    trackForeignEvent("foreign_contact_hide", { lang, path: pathname ?? undefined });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    g.current = { startX: e.clientX, startY: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top, moved: false, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (s.id !== e.pointerId) return;
    if (!s.moved && Math.hypot(e.clientX - s.startX, e.clientY - s.startY) < DRAG_SLOP) return;
    s.moved = true;
    const r = boxRef.current?.getBoundingClientRect();
    const w = r?.width ?? 0, h = r?.height ?? 0;
    const x = Math.min(Math.max(e.clientX - s.offX, 0), window.innerWidth - w);
    const y = Math.min(Math.max(e.clientY - s.offY, 0), window.innerHeight - h);
    setDrag({ x, y });
  };

  // 끄기 표적: 화면 아래 가운데. 버튼 중심이 이 안에 들어오면 놓았을 때 숨긴다.
  const overTarget = (() => {
    if (!drag || typeof window === "undefined") return false;
    const r = boxRef.current?.getBoundingClientRect();
    const cx = drag.x + (r?.width ?? 0) / 2, cy = drag.y + (r?.height ?? 0) / 2;
    return Math.hypot(cx - window.innerWidth / 2, cy - (window.innerHeight - TARGET_BOTTOM - TARGET_SIZE / 2)) < 72;
  })();

  const finish = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = g.current;
    if (s.id !== e.pointerId) return;
    s.id = null;
    if (s.moved) suppressClick.current = true;
    if (s.moved && overTarget) {
      setDrag(null);
      hideNow();
      return;
    }
    if (s.moved && drag) {
      const r = boxRef.current?.getBoundingClientRect();
      const w = r?.width ?? 0, h = r?.height ?? 0;
      const side: Pos["side"] = drag.x + w / 2 < window.innerWidth / 2 ? "left" : "right";
      const bottom = Math.min(Math.max(window.innerHeight - drag.y - h, EDGE), window.innerHeight - h - EDGE);
      const next = { side, bottom: Math.round(bottom) };
      setPos(next);
      try { localStorage.setItem(POS_KEY, JSON.stringify(next)); } catch {}
      trackForeignEvent("foreign_contact_move", { lang, side, path: pathname ?? undefined });
    }
    setDrag(null);
  };

  const onClick = () => {
    if (suppressClick.current) { suppressClick.current = false; return; }
    openPanel();
  };

  if (!mounted) return null;

  const style: React.CSSProperties = drag
    ? { left: drag.x, top: drag.y }
    : { [p.side]: isLg ? 32 : EDGE, bottom: `min(${p.bottom}px, calc(100dvh - 72px))` };

  return (
    <>
      {!hidden && (
        <div
          ref={boxRef}
          className={`group/fab fixed z-50 touch-none select-none [-webkit-user-select:none] [-webkit-touch-callout:none] ${drag ? "cursor-grabbing scale-105" : "transition-[left,right,bottom] duration-200"}`}
          style={style}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finish}
          onPointerCancel={finish}
          onContextMenu={(e) => e.preventDefault()}
          // 포인터 캡처 때문에 click은 버튼이 아니라 이 div로 온다 — 여기서 한 번만 처리(키보드 Enter도 버블링돼 여기로).
          onClick={onClick}
        >
          <ContactPill label={copyOf(lang).label} size={isLg ? "lg" : "md"} onClick={() => {}} />
          {/* PC 전용 — 마우스를 올렸을 때만 보이는 모서리 ×. 드래그·열기와 안 섞이게 포인터 이벤트를 여기서 끊는다. */}
          <button
            type="button"
            aria-label={copyOf(lang).close}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); hideNow(); }}
            className={`absolute hidden lg:grid place-items-center rounded-full bg-[#2c2c2e] text-white/90 border border-white/15 shadow-md hover:bg-[#3a3a3c]
              opacity-0 group-hover/fab:opacity-100 focus-visible:opacity-100 transition-opacity
              ${p.side === "left" && !drag ? "-right-1.5" : "-left-1.5"} -top-1.5 w-6 h-6
              before:absolute before:-inset-2 before:content-['']`}
          >
            <X className="w-3.5 h-3.5" strokeWidth={3} />
          </button>
        </div>
      )}
      {/* 드래그 중에만 뜨는 끄기 표적 */}
      {drag && (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[49] left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
          style={{ bottom: `calc(env(safe-area-inset-bottom) + ${TARGET_BOTTOM}px)` }}
        >
          <div
            className={`grid place-items-center rounded-full border-2 transition-all duration-150 ${
              overTarget ? "bg-[#e0466a] border-[#e0466a] scale-110" : "bg-black/70 border-white/40 backdrop-blur-sm"}`}
            style={{ width: TARGET_SIZE, height: TARGET_SIZE }}
          >
            <X className="w-6 h-6 text-white" strokeWidth={2.6} />
          </div>
        </div>
      )}
      {open && <ContactPanel lang={lang} onClose={close} />}
    </>
  );
}

/** 외국어 레이아웃(en·ja·zh·zh-tw)에 한 번 넣는다. 모든 화면에 떠 있는 문의 버튼. */
export function ForeignContactChrome({ lang }: { lang: Lang }) {
  const pathname = usePathname() ?? "";
  // 광고 랜딩(/{lang}/book)은 하단 바에 자체 문의 버튼이 있다 — 두 개가 되고 "How it works"를 가려 뺀다(2026-12-11 점검).
  if (/^\/[a-z-]+\/book\/?$/.test(pathname)) return null;
  return (
    <>
      <ContactFloatingButton lang={lang} />
    </>
  );
}
