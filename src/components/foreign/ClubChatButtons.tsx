"use client";

import { MessageCircle, Mail } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_WHATSAPP } from "@/lib/foreign/contact";
import type { SeoLang } from "@/lib/seo/clubBookingSeo";

// 클럽 상세 예약 카드의 "사람에게 바로 묻기" 버튼 2개(2026-12-14 운영자 결정).
// 배경: 클럽 페이지에서 가장 많이 눌리는 건 예약 버튼(90일 약 69회)이 아니라 클럽 인스타(204회) — 손님은 폼보다
// "사람에게 DM"을 원하는데 그 대화가 클럽으로 갔다. 그 대화를 나플로 받는다.
//   - WhatsApp: wa.me?text= 로 클럽 이름을 미리 채운다(날짜·인원은 빈칸). PC·폰 모두 열린다.
//   - 이메일: 폰은 mailto(메일 앱), PC는 Gmail 작성 창(새 탭) — PC에 메일 앱이 없으면 mailto가 아무 일도 안 해서.
//     버튼 아래에 주소도 글자로 적는다(Gmail을 안 쓰는 PC 손님용).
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

export function ClubChatButtons({ lang, clubName }: { lang: SeoLang; clubName: string }) {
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

  return (
    <div className="space-y-1.5">
      <p className="text-[12px] font-bold text-muted-foreground text-center">{t.ask}</p>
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
      <p className="text-[11px] text-muted-foreground text-center select-all">{CONTACT_EMAIL}</p>
    </div>
  );
}
