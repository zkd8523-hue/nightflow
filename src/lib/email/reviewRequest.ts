// 후기 요청 메일(2026-12-14) — 방문 다음 날 14:00 KST 이후 1회(/api/cron/review-requests).
//
// 확인서가 나간 건은 확인서 페이지(/booking/{public_token})로, 확인서 없이 연결한 건은
// 후기 전용 페이지(/booking/review/{guest_token})로 보낸다. 두 화면 모두 별점이 맨 위에 있다.
// 담당자가 입장 확인을 거의 누르지 않아 "실제로 갔는지"를 모르는 채 보내는 메일이라
// 다녀온 것을 전제로 한 문장("Hope you had a great night")은 쓰지 않는다.

import { COLOR, esc, fmtGuestDate, guestLayout, mailButton, normLang, p, type GuestLang } from "@/lib/email/foreignGuest";

const T: Record<GuestLang, { subject: (c: string) => string; badge: string; heading: (c: string) => string; body: (d: string) => string; cta: string; foot: string }> = {
  en: {
    subject: (c) => `How was ${c}? (20 seconds)`,
    badge: "QUICK RATING",
    heading: (c) => `How was ${c}?`,
    body: (d) => `Thanks for booking with NightFlow for <b>${d}</b>. A quick star rating helps the next visitor choose. It takes about 20 seconds.`,
    cta: "Leave a rating",
    foot: "If something went wrong, just reply to this email and we'll look into it.",
  },
  ja: {
    subject: (c) => `${c}はいかがでしたか？（20秒）`,
    badge: "かんたん評価",
    heading: (c) => `${c}はいかがでしたか？`,
    body: (d) => `<b>${d}</b>のご予約にNightFlowをご利用いただきありがとうございました。星の評価だけでも、次に来る方の参考になります。20秒ほどで終わります。`,
    cta: "評価する",
    foot: "何か問題がありましたら、このメールにそのまま返信してください。確認いたします。",
  },
  zh: {
    subject: (c) => `${c} 怎么样？（20 秒）`,
    badge: "快速评分",
    heading: (c) => `${c} 怎么样？`,
    body: (d) => `感谢你通过 NightFlow 预订 <b>${d}</b>。点一下星星，就能帮到下一位客人，大约 20 秒。`,
    cta: "去评分",
    foot: "如果有不满意的地方，直接回复这封邮件，我们会跟进。",
  },
  "zh-tw": {
    subject: (c) => `${c} 怎麼樣？（20 秒）`,
    badge: "快速評分",
    heading: (c) => `${c} 怎麼樣？`,
    body: (d) => `感謝你透過 NightFlow 預訂 <b>${d}</b>。點一下星星，就能幫到下一位客人，大約 20 秒。`,
    cta: "去評分",
    foot: "如果有不滿意的地方，直接回覆這封郵件，我們會跟進。",
  },
};

export function buildReviewRequestEmail(o: { lang: string | null; clubName: string; eventDate: string; url: string; refNo?: string | null }) {
  const lang = normLang(o.lang);
  const t = T[lang];
  const html = guestLayout({
    lang,
    preheader: t.heading(o.clubName),
    badge: t.badge,
    badgeColor: COLOR.amber,
    heading: t.heading(o.clubName),
    body: p(t.body(esc(fmtGuestDate(o.eventDate, lang)))) + mailButton(o.url, t.cta, "#ffffff") + `<div style="height:14px;"></div>` + p(esc(t.foot), true),
    waText: o.refNo ? `Hi NightFlow, about my booking ${o.refNo}` : `Hi NightFlow, about my night at ${o.clubName}`,
  });
  return { subject: t.subject(o.clubName), html };
}

/** 운영자가 WhatsApp·DM으로 직접 보낼 때 쓰는 짧은 문구 — 관리 화면의 "후기 요청" 버튼이 쓴다. */
export function reviewRequestText(o: { lang: string | null; guestName: string | null; clubName: string; url: string }): string {
  const name = o.guestName?.trim().split(/\s+/)[0] || "";
  // 한국어 예약(korean_booking_requests)도 이 문구를 쓴다 — normLang은 외국어 4개뿐이라 ko가 영어로 떨어졌다(2026-12-14).
  if ((o.lang || "").toLowerCase() === "ko") return `${name ? `${name}님, ` : ""}나이트플로우입니다. ${o.clubName} 어떠셨어요? 20초면 끝나는 별점 하나 남겨주시면 다음 손님들께 큰 도움이 돼요.\n${o.url}`;
  const lang = normLang(o.lang);
  if (lang === "ja") return `${name ? `${name}さん、` : ""}NightFlowのミンギです。${o.clubName}はいかがでしたか？20秒ほどで終わりますので、よろしければ評価をお願いします。\n${o.url}`;
  if (lang === "zh") return `${name ? `${name}，` : ""}我是 NightFlow 的 Minki。${o.clubName} 怎么样？方便的话请花 20 秒评个分，谢谢！\n${o.url}`;
  if (lang === "zh-tw") return `${name ? `${name}，` : ""}我是 NightFlow 的 Minki。${o.clubName} 怎麼樣？方便的話請花 20 秒評個分，謝謝！\n${o.url}`;
  return `Hi${name ? ` ${name}` : ""}, this is Minki from NightFlow. How was ${o.clubName}? If you have 20 seconds, a quick rating would really help.\n${o.url}`;
}
