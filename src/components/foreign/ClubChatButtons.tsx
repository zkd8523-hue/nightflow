"use client";

import { useEffect, useState } from "react";
import { MessageCircle, Mail, X } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_WHATSAPP } from "@/lib/foreign/contact";
import type { SeoLang } from "@/lib/seo/clubBookingSeo";

// 클럽 상세 예약 카드의 "사람에게 바로 묻기" 버튼 2개(2026-12-14 운영자 결정).
// 배경: 클럽 페이지에서 가장 많이 눌리는 건 예약 버튼(90일 약 69회)이 아니라 클럽 인스타(204회) — 손님은 폼보다
// "사람에게 DM"을 원하는데 그 대화가 클럽으로 갔다. 그 대화를 나플로 받는다.
//   - WhatsApp: wa.me?text= 로 클럽 이름을 미리 채운다(날짜·인원은 빈칸). PC·폰 모두 열린다.
//   - 이메일: 폰은 mailto(메일 앱), PC는 Gmail 작성 창(새 탭) — PC에 메일 앱이 없으면 mailto가 아무 일도 안 해서.
//     버튼 아래 한 줄에 안내 문구와 주소를 같이 적는다(Gmail을 안 쓰는 PC 손님용).
// 집계: data-nf-track(chat_whatsapp / chat_email) — 클럽 페이지 클릭 트래커가 foreign_club_page_click으로 남긴다.

const T: Record<SeoLang, { ask: string; whatsapp: string; email: string; msg: (club: string) => string; subject: (club: string) => string }> = {
  en: {
    ask: "Questions first? Message us",
    whatsapp: "WhatsApp",
    email: "Email",
    msg: (c) => `Hi NightFlow, I'd like a table at ${c}.\nDate:\nGroup size:`,
    subject: (c) => `Table at ${c}`,
  },
  ja: {
    ask: "先に質問したい方はメッセージで",
    whatsapp: "WhatsApp",
    email: "メール",
    msg: (c) => `こんにちは。${c}のテーブルを予約したいです。\n日付：\n人数：`,
    subject: (c) => `${c}のテーブル予約`,
  },
  zh: {
    ask: "想先问问？直接发消息",
    whatsapp: "WhatsApp",
    email: "邮件",
    msg: (c) => `你好，我想预订 ${c} 的卡座。\n日期：\n人数：`,
    subject: (c) => `${c} 卡座预订`,
  },
  "zh-tw": {
    ask: "想先問問？直接傳訊息",
    whatsapp: "WhatsApp",
    email: "Email",
    msg: (c) => `你好，我想訂 ${c} 的包廂。\n日期：\n人數：`,
    subject: (c) => `${c} 包廂預訂`,
  },
};

function chatLinks(lang: SeoLang, clubName: string) {
  const t = T[lang];
  const body = t.msg(clubName);
  const subject = t.subject(clubName);
  const waHref = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(body)}`;
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // 터치 기기(폰·태블릿)는 메일 앱, 마우스 기기(PC)는 Gmail 작성 창.
  const onEmail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    if (!touch) {
      e.preventDefault();
      window.open(gmail, "_blank", "noopener,noreferrer");
    }
  };
  return { t, waHref, mailto, onEmail };
}

export function ClubChatButtons({ lang, clubName }: { lang: SeoLang; clubName: string }) {
  const { t, waHref, mailto, onEmail } = chatLinks(lang, clubName);

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-2 gap-2">
        <a href={waHref} target="_blank" rel="noopener noreferrer nofollow" data-nf-track="chat_whatsapp"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-border bg-muted/40 text-[13px] font-black hover:border-foreground/40 transition-colors">
          <MessageCircle className="w-4 h-4 text-[#25D366]" />{t.whatsapp}
        </a>
        <a href={mailto} onClick={onEmail} rel="nofollow" data-nf-track="chat_email"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-border bg-muted/40 text-[13px] font-black hover:border-foreground/40 transition-colors">
          <Mail className="w-4 h-4" />{t.email}
        </a>
      </div>
      {/* 버튼 아래 한 줄: 안내 문구 · 이메일 주소 (사용자 12-14) */}
      <p className="text-[11.5px] text-muted-foreground text-center">
        <span className="font-bold">{t.ask}</span> · <span className="select-all">{CONTACT_EMAIL}</span>
      </p>
    </div>
  );
}

// 클럽 인스타 줄 바로 아래 「빠른 문의」(2026-12-14 운영자 문구).
// 근거: 인스타 링크를 누른 174명 중 80명(46%)이 나플로 돌아오지 않음(90일). 인스타 DM은 답이 느리다는 점을 짚고
// 나플 문의로 받는다. 누르면 WhatsApp·이메일 선택창. 집계: ig_quick_open / ig_chat_whatsapp / ig_chat_email.
const IG: Record<SeoLang, { slow: string; quick: string }> = {
  en: { slow: "Club Instagram can be slow to reply.", quick: "24/7 quick answers" },
  ja: { slow: "クラブ公式インスタは返信が遅いことがあります。", quick: "24時間すぐ回答" },
  zh: { slow: "夜店官方Instagram回复可能较慢。", quick: "24小时快速回复" },
  "zh-tw": { slow: "夜店官方Instagram回覆可能較慢。", quick: "24小時快速回覆" },
};

/** 인스타 주소 바로 옆 한 줄 — 「공식 인스타는 답이 느릴 수 있다」(사용자 12-14 배치) */
export function IgSlowNote({ lang }: { lang: SeoLang }) {
  return <span className="ml-2 text-[12.5px] text-muted-foreground break-keep">{IG[lang].slow}</span>;
}

export function InstagramQuickAsk({ lang, clubName }: { lang: SeoLang; clubName: string }) {
  const [open, setOpen] = useState(false);
  const { t, waHref, mailto, onEmail } = chatLinks(lang, clubName);
  const ig = IG[lang];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <p className="mt-1 text-[12.5px] leading-snug">
        <button type="button" onClick={() => setOpen(true)} data-nf-track="ig_quick_open"
          className="font-black text-brand-amber hover:underline">
          {ig.quick} →
        </button>
      </p>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={ig.quick}>
          <button type="button" aria-label="Close" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl bg-card border border-border p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[16px] font-black">{ig.quick}</p>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>
            <a href={waHref} target="_blank" rel="noopener noreferrer nofollow" data-nf-track="ig_chat_whatsapp"
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 text-black text-[14px] font-black hover:bg-amber-400">
              <MessageCircle className="w-4 h-4" />{t.whatsapp}
            </a>
            <a href={mailto} onClick={onEmail} rel="nofollow" data-nf-track="ig_chat_email"
              className="flex items-center justify-center gap-2 py-3 rounded-xl border border-border bg-muted/40 text-[14px] font-black hover:border-foreground/40">
              <Mail className="w-4 h-4" />{t.email}
            </a>
            <p className="text-[11.5px] text-muted-foreground text-center select-all">{CONTACT_EMAIL}</p>
          </div>
        </div>
      )}
    </>
  );
}
