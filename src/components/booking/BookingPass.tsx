"use client";

// 손님용 확인서. 도착 버튼이 핵심 — 누르면 운영자와 담당 MD에게 즉시 알림이 간다.
// 같은 버튼은 서버에서 UNIQUE(request_id, kind)로 1회만 발송된다.

import { useState, useEffect } from "react";
import Link from "next/link";
import { MapPin, Check, Star, Instagram, MessageCircle, ChevronLeft } from "lucide-react";
import { ContactButtons } from "@/components/foreign/ContactButtons";
import { GUEST_CANCEL_REASONS, type GuestCancelReason } from "@/lib/booking/cancelReasons";
import { guestIncludeLine, guestTableText, isAssignedOnArrival } from "@/lib/booking/guestText";

type Props = {
  requestId: string;
  /** foreign_requests인지 korean_booking_requests인지 — /api/arrival이 이걸로 원본 테이블을 분기한다. */
  requestType: "foreign" | "korean";
  refNo: string;
  guestName: string | null;
  eventDate: string;
  groupSize: number | string;
  cancelled: boolean;
  clubName: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  operatingHours: string | null;
  tableInfo: string | null;
  includes: string[];
  totalPrice: number | null;
  guestRequest: string | null;
  hostName: string | null;
  /** 한국 예약에서만 채워진다 — MD가 "고객에게 표시"로 고른 인스타 핸들(@ 없이). */
  hostInstagram?: string | null;
  /** 한국 예약에서만 채워진다 — MD가 등록한 카톡 오픈채팅 URL. */
  hostKakaoUrl?: string | null;
  /** WhatsApp 단톡방 초대 링크(Migration 707) — 외국인 예약에 방이 배정된 경우만 */
  groupChatUrl?: string | null;
  /** 단톡방에 들어가 처음 보낼 인사 문구(손님 언어 + 한국어 한 줄) */
  groupGreeting?: string | null;
  publicToken: string;
  /** 도착 예정 시각(booking_confirmations.arrival_time, 자유 표기 "23:00") */
  arrivalTime?: string | null;
  /** 클럽 주대 사진 · 테이블맵 — 확인서에서 바로 열어보게(2026-11-01) */
  menuUrls?: string[];
  floorPlanUrls?: string[];
  /** 담당 MD가 "더 높은 금액이 오면 밀릴 수 있다"에 O를 고른 예약 */
  bumpRisk?: boolean;
  /** 금액·자리·구성이 바뀐 뒤 붙는 "Updated" 안내(last_change_note) — 조용한 덮어쓰기 방지 */
  changeNote?: string | null;
  changedAt?: string | null;
  /** 손님이 낸 금액 — 확인서 합계가 이보다 적으면 안내가 붙는다(Migration 705) */
  requestedAmount?: number | null;
  arrivalConfirmed: boolean;
  existingReview: { rating: number; comment: string | null } | null;
};

// operating_hours는 자유 텍스트다("금/토 22:00-05:00", "화~일 23:00~", "매일 22:00 OPEN" 등
// DB에 15가지 넘는 형식이 있다). 요일 조합까지 다 옮기려면 파싱이 끝이 없어서
// 첫 번째 시각만 뽑아 "Open HH:MM"(한국 예약은 "HH:MM 오픈")으로 단순화한다 — 손님은 몇 시부터 여는지만
// 알면 되고, 요일별 세부 사항은 어차피 도어에서 확인하게 된다.
function openTime(raw: string | null): string | null {
  if (!raw) return null;
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function fmtDate(iso: string, ko: boolean): string {
  const d = new Date(iso + "T00:00:00");
  // ko-KR 로케일은 요일 괄호가 환경마다 달라서("24일 토" / "24일 (토)") 직접 조립한다.
  return ko
    ? `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${"일월화수목금토"[d.getDay()]})`
    : d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// 한국 예약(korean_booking_requests) 손님은 한국어로 본다. 예전엔 외국인용 영어
// 문구가 그대로 나와서 한국 손님이 "Your host", "Pay at venue"를 봤다(2026-09-29).
const TEXT = {
  en: {
    confirmed: "Booking details",
    cancelled: "Cancelled",
    host: "Your host ",
    date: "Date",
    venue: "Venue",
    open: (time: string) => `Open ${time}`,
    party: "Party",
    guests: (n: number | string) => `${n} guests`,
    name: "Name at the door",
    seating: "Seating",
    included: "Included",
    total: "Total",
    price: (n: number) => `KRW ${n.toLocaleString()}`,
    payNote: "Pay at venue · NightFlow takes no payment",
    request: "Request",
    onArrival: "On arrival",
    maps: "Open in Google Maps",
    unlockNote: "These buttons unlock on {date}.",
    letKnow: "Let your host know you're coming",
    soon: "10 min away",
    here: "I'm here",
    sent: "Sent",
    notified: (host: string | null) => (host ? `${host} has been notified` : "Your host has been notified"),
    cooldown: "Already sent recently — try again in a few minutes.",
    sendFail: "Could not send. Please call your host.",
    review: "Review",
    reviewNotConfirmed: "Your host hasn't confirmed your arrival yet — you can still leave a review once your visit is done.",
    reviewAsk: (club: string | null) => (club ? `How was your night at ${club}?` : "How was your night?"),
    reviewAskSub: "Tap a star. It takes about 20 seconds and helps the next visitor.",
    reviewThanks: "Thanks for your review!",
    reviewPlaceholder: "How was it? (optional)",
    reviewSubmit: "Submit review",
    reviewSubmitting: "Submitting...",
    reviewNeedRating: "Please select a rating.",
    reviewFail: "Could not save your review. Please try again.",
    cancelBtn: "Can't make it? Cancel booking",
    cancelTitle: "Cancel this booking?",
    cancelBody: "Your host and NightFlow will be notified right away. This can't be undone.",
    cancelReasonLabel: "Why are you cancelling?",
    cancelNotePh: "Tell us a bit more (optional)",
    cancelReasonRequired: "Please pick a reason.",
    cancelKeep: "Keep booking",
    cancelDo: "Yes, cancel",
    cancelling: "Cancelling…",
    cancelledTitle: "Your booking has been cancelled",
    cancelledBody: "We've let your host and NightFlow know.",
    cancelErrPast: "Past bookings can't be cancelled.",
    cancelErrArrived: "You've already checked in, so this booking can't be cancelled.",
    cancelErrGeneric: "Couldn't cancel. Please try again in a moment or message us.",
    arrive: "Arrive by",
    menuBtn: "Drink menu",
    mapBtn: "Table map",
    updated: "Updated",
    totalNoteTitle: "About your total",
    totalNote: (total: string, asked: string) => `Your total is ${total} (you asked for around ${asked}). This is the closest set we could arrange.`,
    drinksTitle: "You can change your drinks on the night",
    drinksBody: "Want something different? Tell the staff at your table on the night.",
    bumpTitle: "Busy night: your table may change",
    bumpBody: "Tables on busy nights can go to a higher offer. If that happens, we'll tell you first, and you can add more to keep your table or cancel at no cost.",
  },
  ko: {
    confirmed: "예약 확인",
    cancelled: "취소됨",
    host: "담당 MD ",
    date: "날짜",
    venue: "클럽",
    open: (time: string) => `${time} 오픈`,
    party: "인원",
    guests: (n: number | string) => `${n}명`,
    name: "예약자",
    seating: "자리",
    included: "포함",
    total: "금액",
    price: (n: number) => `${n.toLocaleString()}원`,
    payNote: "현장 결제 · 나이트플로우는 결제를 받지 않아요",
    request: "요청사항",
    onArrival: "위치",
    maps: "구글 지도로 열기",
    unlockNote: "도착 알림 버튼은 예약 당일에 눌러요.",
    letKnow: "도착 전에 MD에게 알려주세요",
    soon: "10분 전",
    here: "도착했어요",
    sent: "알렸어요",
    notified: (host: string | null) => (host ? `${host} MD에게 알렸어요` : "담당 MD에게 알렸어요"),
    cooldown: "방금 보냈어요. 몇 분 뒤에 다시 눌러주세요.",
    sendFail: "전송에 실패했어요. 담당 MD에게 전화해 주세요.",
    review: "리뷰",
    reviewNotConfirmed: "MD가 아직 입장 확인을 안 했어요. 방문을 마쳤다면 리뷰는 지금 남길 수 있어요.",
    reviewAsk: (club: string | null) => (club ? `${club}, 어떠셨나요?` : "어떠셨나요?"),
    reviewAskSub: "별점만 눌러도 돼요. 20초면 끝나고, 다음 손님에게 도움이 됩니다.",
    reviewThanks: "리뷰 남겨주셔서 고마워요!",
    reviewPlaceholder: "어땠나요? (선택)",
    reviewSubmit: "리뷰 남기기",
    reviewSubmitting: "보내는 중…",
    reviewNeedRating: "별점을 골라주세요.",
    reviewFail: "리뷰 저장에 실패했어요. 다시 시도해 주세요.",
    cancelBtn: "예약 취소",
    cancelTitle: "정말 취소하시겠어요?",
    cancelBody: "취소하면 담당 MD와 나이트플로우에 바로 알림이 가고, 되돌릴 수 없어요.",
    cancelReasonLabel: "취소하시는 이유를 알려주세요",
    cancelNotePh: "어떤 이유인지 적어주세요 (선택)",
    cancelReasonRequired: "취소 이유를 골라주세요.",
    cancelKeep: "돌아가기",
    cancelDo: "예약 취소하기",
    cancelling: "취소하는 중…",
    cancelledTitle: "예약이 취소됐어요",
    cancelledBody: "담당 MD와 나이트플로우에 알렸어요.",
    cancelErrPast: "지난 예약은 취소할 수 없어요.",
    cancelErrArrived: "이미 입장한 예약은 취소할 수 없어요.",
    cancelErrGeneric: "취소하지 못했어요. 잠시 뒤 다시 시도하거나 담당 MD에게 연락해 주세요.",
    arrive: "도착 예정",
    menuBtn: "메뉴판",
    mapBtn: "테이블맵",
    updated: "변경됨",
    totalNoteTitle: "합계 안내",
    totalNote: (total: string, asked: string) => `합계는 ${total}이에요 (요청하신 금액은 약 ${asked}). 가능한 가장 가까운 구성이에요.`,
    drinksTitle: "주류는 당일에도 바꿀 수 있어요",
    drinksBody: "다른 술을 원하면 당일 테이블에서 직원에게 말씀해 주세요.",
    bumpTitle: "붐비는 날이라 자리가 바뀔 수 있어요",
    bumpBody: "더 높은 금액을 내는 손님이 오면 자리가 밀릴 수 있어요. 그럴 땐 먼저 알려드리고, 금액을 추가해 자리를 지키거나 비용 없이 취소할 수 있어요.",
  },
};

// 도착 버튼은 예약 당일에만 눌러야 의미가 있다(그 전에 눌러도 MD가 지금 당장
// 마중 나갈 수 없고, 지나면 이미 끝난 얘기다). 클럽 영업이 자정을 넘기므로
// KST 기준 "오늘 날짜"로 비교한다 — 기기 타임존이 달라도(외국인 손님) 클럽은
// 한국에 있으니 한국 기준이 맞다.
// 지난 예약인지(KST 기준) — 지난 예약엔 취소 버튼을 보여주지 않는다.
function isPastEvent(eventDateIso: string): boolean {
  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
  return eventDateIso < todayStr;
}

// 방문이 끝났는지 — 방문일 다음 날 새벽 6시(KST)부터(2026-12-14). 클럽은 자정을 넘겨 영업하므로
// 자정 기준(isPastEvent)으로 자르면 그날 밤 새벽에 연 손님 화면이 "지난 예약"으로 바뀐다.
// 영업일 경계는 다른 곳(proposal-reminders의 businessToday)과 같은 새벽 6시.
// 이때부터 별점을 맨 위로 올리고 도착 알림·여권 안내를 숨긴다.
function isVisitOver(eventDateIso: string): boolean {
  const businessToday = new Date(Date.now() + (9 - 6) * 3600_000).toISOString().slice(0, 10);
  return eventDateIso < businessToday;
}

// 도착 알림을 누를 수 있는 시간 — 방문일 0시부터 다음 날 새벽 6시(KST)까지(2026-12-14).
// 예전엔 "오늘 날짜 = 방문일"만 봐서, 자정 넘어 도착하는 손님(새벽 1시 입장)은 버튼이 꺼져 있었다.
// 서버(/api/arrival)도 같은 기준이다 — 한쪽만 바꾸면 버튼은 켜지는데 403이 난다.
function isEventDay(eventDateIso: string): boolean {
  const calendarToday = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
  const businessToday = new Date(Date.now() + (9 - 6) * 3600_000).toISOString().slice(0, 10);
  return eventDateIso === calendarToday || eventDateIso === businessToday;
}

export function BookingPass(p: Props) {
  const ko = p.requestType === "korean";
  const t = ko ? TEXT.ko : TEXT.en;
  // "10분 전"과 "도착"은 서로 다른 신호라 각각 독립적으로 완료 상태를 가져야 한다.
  // 하나로 합치면 "10분 전"을 누른 순간 화면이 통째로 "완료"로 바뀌어서
  // 실제로 도착했을 때 누를 버튼이 사라지는 문제가 있었다.
  //
  // sentAt에는 마지막으로 보낸 시각을 저장한다(Set이 아니라 timestamp) — 서버가
  // 같은 kind를 5분 쿨다운으로 재발송 허용하므로, 화면도 5분 지나면 다시
  // 버튼으로 돌아가야 실제로 재발송이 눌린다. 안 그러면 서버는 되는데 버튼이
  // 계속 "Sent" 상태라 재발송할 방법이 없다.
  const COOLDOWN_MS = 5 * 60 * 1000;
  const [sentAt, setSentAt] = useState<Partial<Record<"soon" | "arrived", number>>>({});
  const [busyKind, setBusyKind] = useState<"soon" | "arrived" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [greetCopied, setGreetCopied] = useState(false);
  // 쿨다운이 끝나는 시점에 버튼을 다시 그리기 위한 강제 리렌더 트리거.
  const [, forceTick] = useState(0);

  const isSent = (kind: "soon" | "arrived") => {
    const t = sentAt[kind];
    return t != null && Date.now() - t < COOLDOWN_MS;
  };

  useEffect(() => {
    const timers = Object.entries(sentAt).map(([kind, t]) => {
      const remain = COOLDOWN_MS - (Date.now() - t);
      if (remain <= 0) return null;
      return setTimeout(() => forceTick((n) => n + 1), remain + 100);
    });
    return () => timers.forEach((id) => id && clearTimeout(id));
  }, [sentAt]);

  const ping = async (kind: "soon" | "arrived") => {
    setBusyKind(kind);
    setErr(null);
    try {
      const res = await fetch("/api/arrival", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: p.requestId, request_type: p.requestType, kind }),
      });
      if (res.ok) {
        setSentAt((prev) => ({ ...prev, [kind]: Date.now() }));
      } else if (res.status === 409) {
        // 쿨다운 중 — 서버가 거부했으니 마지막 발송 시각을 지금으로 갱신해
        // 화면도 "아직 대기 중"으로 정확히 맞춘다.
        setSentAt((prev) => ({ ...prev, [kind]: Date.now() }));
        setErr(t.cooldown);
      } else {
        setErr(t.sendFail);
      }
    } catch {
      setErr(t.sendFail);
    }
    setBusyKind(null);
  };

  // 리뷰는 항상 쓸 수 있다 — 입장 완료(arrivalConfirmed) 여부와 무관하다.
  // MD가 그 버튼을 안 눌러도 방문 자체는 끝났을 수 있어서, 이를 리뷰 작성의
  // 필수 조건으로 걸면 안 된다. 대신 안내 문구만 다르게 보여준다.
  const [reviewRating, setReviewRating] = useState(p.existingReview?.rating ?? 0);
  const [reviewComment, setReviewComment] = useState(p.existingReview?.comment ?? "");
  const [reviewSaved, setReviewSaved] = useState(!!p.existingReview);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewErr, setReviewErr] = useState<string | null>(null);

  // 예약 취소 — 한국·외국인 예약 모두. 누르면 바로 취소하지 않고 "정말
  // 취소하시겠어요?" 확인 단계를 한 번 거친다. 서버가 담당 MD와 운영자에게
  // 푸시를 보낸다(/api/booking-cancel).
  const [cancelledNow, setCancelledNow] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelErr, setCancelErr] = useState<string | null>(null);
  // 취소 사유 — 데이터 수집용으로 고르게 한다(Migration 686). '기타'만 직접 입력칸이 열린다.
  const [cancelReason, setCancelReason] = useState<GuestCancelReason | null>(null);
  const [cancelNote, setCancelNote] = useState("");
  const isCancelled = p.cancelled || cancelledNow;
  const canCancel = !isCancelled && !p.arrivalConfirmed && !isPastEvent(p.eventDate) && !isSent("arrived");

  const cancelBooking = async () => {
    if (!cancelReason) {
      setCancelErr(t.cancelReasonRequired);
      return;
    }
    setCancelling(true);
    setCancelErr(null);
    try {
      const res = await fetch("/api/booking-cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_token: p.publicToken,
          reason: cancelReason,
          note: cancelReason === "other" ? cancelNote.trim() : "",
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (res.ok) {
        setCancelledNow(true);
        setConfirmingCancel(false);
      } else if (j.error === "past_event") {
        setCancelErr(t.cancelErrPast);
      } else if (j.error === "already_arrived") {
        setCancelErr(t.cancelErrArrived);
      } else {
        setCancelErr(t.cancelErrGeneric);
      }
    } catch {
      setCancelErr(t.cancelErrGeneric);
    }
    setCancelling(false);
  };

  const submitReview = async () => {
    if (reviewRating < 1) {
      setReviewErr(t.reviewNeedRating);
      return;
    }
    setReviewSaving(true);
    setReviewErr(null);
    try {
      const res = await fetch("/api/booking-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_token: p.publicToken,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      if (res.ok) {
        setReviewSaved(true);
      } else {
        setReviewErr(t.reviewFail);
      }
    } catch {
      setReviewErr(t.reviewFail);
    }
    setReviewSaving(false);
  };

  const Row = ({ k, children }: { k: string; children: React.ReactNode }) => (
    <div className="flex gap-3 py-2.5 border-t border-border/60 first:border-t-0">
      <div className="shrink-0 w-[86px] text-[10px] font-semibold tracking-wider uppercase leading-snug text-muted-foreground pt-0.5">
        {k}
      </div>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );

  // 방문이 끝난 예약(다음 날 새벽 6시 이후)은 별점을 카드 맨 위로 올린다 — 후기 부탁 링크로 들어온 손님이
  // 예약 내용을 다 지나 스크롤해야 별점이 나오던 문제(2026-12-14). 그 전에는 예전 자리(맨 아래) 그대로.
  const visitOver = isVisitOver(p.eventDate);
  const reviewForm = (
    reviewSaved ? (
      <div className="flex items-center gap-2 h-11 rounded-xl bg-green-500/10 border border-green-500/30 px-3">
        <Check className="w-4 h-4 text-money shrink-0" />
        <span className="text-[13px] font-bold text-money">{t.reviewThanks}</span>
      </div>
    ) : (
      <>
        <div className="flex gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setReviewRating(n)}
              className="p-0.5"
            >
              <Star
                className={`w-6 h-6 ${
                  n <= reviewRating
                    ? "fill-brand-amber text-brand-amber"
                    : "text-muted-foreground"
                }`}
              />
            </button>
          ))}
        </div>
        <textarea
          value={reviewComment}
          onChange={(e) => setReviewComment(e.target.value)}
          placeholder={t.reviewPlaceholder}
          rows={2}
          className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground text-[13px] focus:border-amber-500 outline-none resize-none mb-2"
        />
        <button
          type="button"
          onClick={submitReview}
          disabled={reviewSaving}
          className="w-full h-11 rounded-xl bg-inverse text-inverse-foreground text-[13.5px] font-bold disabled:opacity-50"
        >
          {reviewSaving ? t.reviewSubmitting : t.reviewSubmit}
        </button>
        {reviewErr && (
          <p className="text-center text-[12px] text-red-400 mt-2">{reviewErr}</p>
        )}
      </>
    )
  );

  return (
    <div className="min-h-screen bg-background text-foreground py-7 px-4">
      <div className="max-w-md mx-auto">
        {/* 앱 알림(제안 승인·확정서)으로 이 화면에 바로 들어오면 하단 탭이 없어 갇힌다
            (2026-09-30). 한국 예약은 로그인 계정이 있으니 "내 예약"으로, 외국인
            요청은 비로그인 손님이 대부분이라 홈으로 보낸다 — 이 페이지 자체가
            의도적으로 완전 비로그인 접근이라(WhatsApp 링크) 세션을 확인하지 않는다. */}
        <Link
          href={ko ? "/my-bookings" : "/"}
          className="inline-flex items-center gap-0.5 mb-3 mt-[env(safe-area-inset-top)] text-[13px] font-bold text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="w-4 h-4" />
          {ko ? "내 예약" : "Home"}
        </Link>
        <div className="rounded-3xl bg-card border border-border overflow-hidden">
          {/* 여권 필참 — 외국인은 여권이 없으면 입구에서 막힐 수 있다(2026-11-01, 사용자 요청).
              입구에서 보여주는 화면이라 카드 맨 위 띠로 둔다. 한국 예약엔 해당 없음.
              2026-11-06: 확정 메일과 같은 모양(양쪽 화살표 한 줄) — 버튼처럼 보이는 채운 띠·🛂 이모지(기기마다 파란 네모로 나옴)는 뺐다. */}
          {!ko && !isCancelled && !visitOver && (
            <div className="bg-amber-500/[0.12] border-y-2 border-amber-500 px-2 py-3 text-center">
              <p className="text-[15px] leading-snug font-black text-foreground">
                <span className="text-amber-500">→</span> Bring your passport — required <span className="text-amber-500">←</span>
              </p>
            </div>
          )}
          {/* 스텁 */}
          <div className="bg-muted/40 px-5 pt-5 pb-4 text-center">
            <div className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-muted-foreground">
              NightFlow
            </div>
            {/* 상태 배지는 취소일 때만 — 평소엔 "Booking details/예약 확인"이라 정보가 없었다(2026-11-01). */}
            {isCancelled && (
              <div
                className="inline-flex items-center gap-1.5 mt-2.5 text-[11px] font-bold tracking-wider uppercase rounded-full px-3 py-1 border text-red-400 bg-red-500/10 border-red-500/30"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {t.cancelled}
              </div>
            )}
            <div className="font-mono font-bold text-[34px] tracking-wide text-brand-amber mt-3 tabular-nums">
              {p.refNo}
            </div>
            {p.hostName && (
              <div className="text-[13.5px] font-bold text-foreground mt-1.5">
                <span className="text-[11.5px] font-medium text-muted-foreground">{t.host}</span>
                {p.hostName}
              </div>
            )}
            {/* 담당 MD 직통 연락처 — 한국 예약만(페이지가 외국인 트랙엔 안 넘긴다).
                버튼 모양은 MD 대시보드의 MDContactCard와 같다. */}
            {ko && (p.hostInstagram || p.hostKakaoUrl) && (
              <div className="flex gap-2 mt-3">
                {p.hostInstagram && (
                  <a
                    href={`https://instagram.com/${p.hostInstagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0 flex items-center justify-center gap-1.5 h-10 rounded-xl bg-background border border-border text-[13px] font-bold text-foreground"
                  >
                    <Instagram className="w-4 h-4 text-pink-400 shrink-0" />
                    <span className="truncate">@{p.hostInstagram}</span>
                  </a>
                )}
                {p.hostKakaoUrl && (
                  <a
                    href={p.hostKakaoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0 flex items-center justify-center gap-1.5 h-10 rounded-xl bg-background border border-border text-[13px] font-bold text-foreground"
                  >
                    <MessageCircle className="w-4 h-4 text-[#FEE500] shrink-0" />
                    <span className="truncate">카톡 오픈채팅</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* 방문이 끝난 예약 — 별점을 맨 위에(예약 번호 바로 아래). 취소된 예약엔 안 보인다. */}
          {!isCancelled && visitOver && (
            <div className="px-5 pt-4 pb-4 border-b border-border">
              <div className="text-[16px] font-black text-foreground leading-snug">{t.reviewAsk(p.clubName)}</div>
              {!reviewSaved && (
                <p className="text-[12px] text-muted-foreground mt-1 mb-3 leading-relaxed">{t.reviewAskSub}</p>
              )}
              {reviewSaved && <div className="h-3" />}
              {reviewForm}
            </div>
          )}

          <div className="px-5 py-4">
            <Row k={t.date}>
              <div className="text-[18px] font-bold">{fmtDate(p.eventDate, ko)}</div>
            </Row>
            {p.arrivalTime && (
              <Row k={t.arrive}>
                <div className="text-[18px] font-bold">{p.arrivalTime}</div>
              </Row>
            )}
            {p.clubName && (
              <Row k={t.venue}>
                <div className="text-[18px] font-bold">{p.clubName}</div>
                {openTime(p.operatingHours) && (
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {t.open(openTime(p.operatingHours)!)}
                  </div>
                )}
              </Row>
            )}
            <Row k={t.party}>
              <div className="text-[18px] font-bold">{t.guests(p.groupSize)}</div>
            </Row>
            {p.guestName && (
              <Row k={t.name}>
                <div className="text-[14.5px] font-semibold">{p.guestName}</div>
              </Row>
            )}

            {(p.tableInfo || p.includes.length > 0 || p.totalPrice) && (
              <div className="mt-4 pt-3 border-t border-border">
                {p.tableInfo && (
                  <Row k={t.seating}>
                    <div className="text-[14.5px] font-semibold">{ko ? p.tableInfo : guestTableText(p.tableInfo)}</div>
                    {!ko && isAssignedOnArrival(p.tableInfo) && (
                      <div className="text-[12px] text-muted-foreground mt-0.5">Your host picks the best open table on the night.</div>
                    )}
                  </Row>
                )}
                {p.includes.length > 0 && (
                  <Row k={t.included}>
                    <ul className="space-y-0.5">
                      {p.includes.map((it) => (
                        <li key={it} className="text-[14px] text-foreground/90">
                          {ko ? it : guestIncludeLine(it)}
                        </li>
                      ))}
                    </ul>
                  </Row>
                )}
                {p.totalPrice != null && (
                  <Row k={t.total}>
                    <div className="font-mono text-[21px] font-bold text-money tabular-nums">
                      {t.price(p.totalPrice)}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {t.payNote}
                    </div>
                  </Row>
                )}
                {p.guestRequest && (
                  <Row k={t.request}>
                    <div className="text-[14px] text-foreground/90">{p.guestRequest}</div>
                  </Row>
                )}
              </div>
            )}

            {/* 합계가 손님 금액보다 적으면 안내, 구성이 있으면 "당일에도 바꿀 수 있다"(2026-11-01).
                담당자는 손님 금액을 넘길 수 없고 모자라게만 맞출 수 있어서, 합계 차이는 항상 "적은 쪽"이다. */}
            {!isCancelled && p.totalPrice != null && p.requestedAmount != null && p.totalPrice < p.requestedAmount && (
              <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/[0.08] px-4 py-3">
                <div className="text-[13px] font-black text-foreground">{t.totalNoteTitle}</div>
                <p className="text-[12.5px] text-foreground/80 leading-relaxed mt-1">
                  {t.totalNote(t.price(p.totalPrice), t.price(p.requestedAmount))}
                </p>
              </div>
            )}
            {!isCancelled && !visitOver && p.includes.length > 0 && (
              <div className="mb-4 rounded-xl border border-sky-400/40 bg-sky-400/[0.08] px-4 py-3">
                <div className="text-[13px] font-black text-foreground">{t.drinksTitle}</div>
                <p className="text-[12.5px] text-foreground/80 leading-relaxed mt-1">{t.drinksBody}</p>
              </div>
            )}

            {/* 변경 안내 — 확인서가 바뀌면 무엇이 왜 바뀌었는지 남는다(2026-11-01). 예전엔 조용히 덮어써졌다. */}
            {p.changeNote && !isCancelled && (
              <div className="mb-4 rounded-xl border border-sky-400/40 bg-sky-400/[0.08] px-4 py-3">
                <div className="text-[13px] font-black text-foreground">
                  {t.updated}
                  {p.changedAt ? ` · ${fmtDate(p.changedAt.slice(0, 10), ko)}` : ""}
                </div>
                <p className="text-[12.5px] text-foreground/80 leading-relaxed mt-1">{p.changeNote}</p>
              </div>
            )}

            {/* 단톡방 — 운영자가 미리 만들어 둔 방이 배정된 외국인 예약만. 호스트와 NightFlow가 같이 있어 당일 안내·추가 주문을 여기서 받는다. */}
            {!ko && !isCancelled && p.groupChatUrl && (
              <div className="mt-5 rounded-xl border border-green-500/40 bg-green-500/[0.07] px-4 py-3">
                <a
                  href={p.groupChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center h-11 rounded-xl text-[14px] font-black text-black"
                  style={{ background: "#25D366" }}
                >
                  💬 Chat with your host
                </a>
                <p className="mt-2.5 text-[12px] leading-relaxed text-muted-foreground">
                  Just you, your host and NightFlow.
                </p>
                <ul className="mt-2.5 space-y-1 text-[12.5px] leading-relaxed text-foreground/85">
                  <li>· Get met at the door and guided to your table</li>
                  <li>· Ask for water, ice, mixers or more drinks</li>
                  <li>· Any other questions are welcome too</li>
                </ul>
                {p.groupGreeting && (
                  <div className="mt-3">
                    <p className="text-[12px] font-bold text-foreground">After you join, feel free to send this:</p>
                    <pre className="mt-1.5 whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-foreground/85 bg-background border border-border rounded-lg px-3 py-2">{p.groupGreeting}</pre>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(p.groupGreeting!).then(() => {
                          setGreetCopied(true);
                          setTimeout(() => setGreetCopied(false), 1800);
                        }).catch(() => {});
                      }}
                      className="mt-2 w-full h-10 rounded-xl border border-border bg-card text-[13px] font-bold text-foreground"
                    >
                      {greetCopied ? "✓ Copied" : "Copy message"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 외국인 확인서엔 MD 직통 대신 NightFlow 운영 채널을 둔다 — 컨시어지라 MD 연락처는 넘기지 않는데,
                그 대신 닿을 곳도 없어 당일 전 질문을 받을 길이 없었다(2026-10-24). 예약 내용 바로 아래로 옮겼다(2026-11-01):
                맨 위에 있으면 내용을 보기 전에 연락 버튼부터 보였다. 주대표·테이블맵 버튼은 뺐다. */}
            {!ko && !isCancelled && (
              <div className="mt-5 pt-4 border-t border-border space-y-1.5">
                <p className="text-[12px] font-bold text-muted-foreground text-center">
                  {isPastEvent(p.eventDate) ? "Questions about your night?" : "Questions before your night?"}
                </p>
                <ContactButtons
                  lang="en"
                  message={`Hi! About my booking ${p.refNo}${p.clubName ? ` at ${p.clubName}` : ""} on ${fmtDate(p.eventDate, false)}.`}
                  source="booking_pass"
                />
              </div>
            )}

            {/* 밀림 가능 안내 — 담당 MD가 제안서에서 O를 고른 예약만(2026-11-01). 조재윤 건처럼 나중에 알면 신뢰가 깨진다. */}
            {p.bumpRisk && !isCancelled && (
              <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/[0.08] px-4 py-3">
                <div className="text-[13px] font-black text-foreground">{t.bumpTitle}</div>
                <p className="text-[12px] text-muted-foreground leading-relaxed mt-1">{t.bumpBody}</p>
              </div>
            )}

            {p.address && (
              <div className="mt-4 pt-3 border-t border-border">
                <div className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-1.5">
                  {t.onArrival}
                </div>
                <div className="text-[14px] font-semibold">{p.address}</div>
                {/* 좌표(lat/lng)는 DB 입력 시점 오차가 있을 수 있어 신뢰도가 낮다.
                    사람이 직접 적은 주소 텍스트로 검색하는 게 훨씬 정확하다 —
                    클럽명을 같이 넣으면 구글 지도가 정확한 업체를 바로 찾아준다. */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${p.clubName ?? ""} ${p.address}`.trim()
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 mt-3 h-12 rounded-xl bg-inverse text-inverse-foreground text-[14px] font-bold"
                >
                  <MapPin className="w-4 h-4" />
                  {t.maps}
                </a>
              </div>
            )}

            {/* 도착 알림 — 확인서의 실질 기능. 두 버튼은 서로 독립이라
                "10분 전"을 눌러도 "도착"은 그대로 눌러야 완료된다.
                예약 당일(KST 기준)에만 활성화 — 그 전엔 눌러도 MD가 지금
                마중 나갈 수 없고, 지나면 이미 끝난 얘기라 의미가 없다. */}
            {!isCancelled && !visitOver && (
              <div className="mt-4 pt-3.5 border-t border-border">
                {!isEventDay(p.eventDate) ? (
                  <p className="text-center text-[12px] text-muted-foreground mb-2">
                    {t.unlockNote.replace("{date}", fmtDate(p.eventDate, ko))}
                  </p>
                ) : (
                  !isSent("soon") && !isSent("arrived") && (
                    <p className="text-center text-[12px] text-muted-foreground mb-2">
                      {t.letKnow}
                    </p>
                  )
                )}
                <div className="flex gap-2">
                  {isSent("soon") ? (
                    <div className="flex-1 h-12 flex items-center justify-center gap-1.5 rounded-xl bg-green-500/10 border border-green-500/30">
                      <Check className="w-4 h-4 text-money" />
                      <span className="text-[13px] font-bold text-money">{t.sent}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => ping("soon")}
                      disabled={busyKind === "soon" || !isEventDay(p.eventDate)}
                      className="flex-1 h-12 rounded-xl border border-amber-500/40 bg-amber-500/10 text-brand-amber text-[14px] font-bold disabled:opacity-40"
                    >
                      {t.soon}
                    </button>
                  )}
                  {isSent("arrived") ? (
                    <div className="flex-1 h-12 flex items-center justify-center gap-1.5 rounded-xl bg-green-500/10 border border-green-500/30">
                      <Check className="w-4 h-4 text-money" />
                      <span className="text-[13px] font-bold text-money">{t.sent}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => ping("arrived")}
                      disabled={busyKind === "arrived" || !isEventDay(p.eventDate)}
                      className="flex-1 h-12 rounded-xl border border-amber-500/40 bg-amber-500/10 text-brand-amber text-[14px] font-bold disabled:opacity-40"
                    >
                      {t.here}
                    </button>
                  )}
                </div>
                {(isSent("soon") || isSent("arrived")) && (
                  <p className="text-center text-[12px] text-money font-semibold mt-2">
                    {t.notified(p.hostName)}
                  </p>
                )}
                {err && <p className="text-center text-[12px] text-red-400 mt-2">{err}</p>}
              </div>
            )}

            {/* 리뷰 — 방문 전엔 숨긴다(2026-11-06): 일주일 남은 예약에도 별점 칸이 커서 도착 알림·취소가 밀렸다.
                MD가 입장 완료를 누른 뒤, 또는 방문일이 지난 뒤부터 쓸 수 있다. MD가 그 버튼을 안 눌러도
                방문은 끝났을 수 있어서 방문일이 지나면 작성 자체는 막지 않는다. */}
            {!isCancelled && !visitOver && (p.arrivalConfirmed || isPastEvent(p.eventDate)) && (
              <div className="mt-4 pt-3.5 border-t border-border">
                <div className="text-[10px] font-bold tracking-[0.18em] uppercase text-muted-foreground mb-2">
                  {t.review}
                </div>
                {!p.arrivalConfirmed && !reviewSaved && (
                  <p className="text-[11.5px] text-muted-foreground mb-2 leading-relaxed">
                    {t.reviewNotConfirmed}
                  </p>
                )}
                {reviewForm}
              </div>
            )}

            {cancelledNow && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-3 text-center">
                <p className="text-[13.5px] font-bold text-red-400">{t.cancelledTitle}</p>
                <p className="text-[12px] text-muted-foreground mt-1">{t.cancelledBody}</p>
              </div>
            )}

            {canCancel && (
              <div className="mt-4 pt-3.5 border-t border-border">
                {!confirmingCancel ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(true)}
                    className="w-full h-10 rounded-xl text-[12.5px] font-semibold text-muted-foreground hover:text-red-400"
                  >
                    {t.cancelBtn}
                  </button>
                ) : (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3">
                    <p className="text-[14px] font-bold text-foreground">{t.cancelTitle}</p>
                    <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
                      {t.cancelBody}
                    </p>
                    <p className="text-[12.5px] font-bold text-foreground mt-3">{t.cancelReasonLabel}</p>
                    <div className="mt-2 space-y-1.5">
                      {GUEST_CANCEL_REASONS.map((r) => {
                        const on = cancelReason === r.code;
                        return (
                          <button
                            key={r.code}
                            type="button"
                            onClick={() => {
                              setCancelReason(r.code);
                              setCancelErr(null);
                            }}
                            disabled={cancelling}
                            className={`w-full flex items-center gap-2 h-10 px-3 rounded-xl border text-left text-[13px] font-semibold disabled:opacity-50 ${
                              on ? "border-red-500/60 bg-red-500/10 text-foreground" : "border-border text-foreground/80"
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                                on ? "border-red-500" : "border-muted-foreground/50"
                              }`}
                            >
                              {on && <span className="w-2 h-2 rounded-full bg-red-500" />}
                            </span>
                            {ko ? r.ko : r.en}
                          </button>
                        );
                      })}
                    </div>
                    {cancelReason === "other" && (
                      <textarea
                        value={cancelNote}
                        onChange={(e) => setCancelNote(e.target.value)}
                        maxLength={300}
                        rows={2}
                        placeholder={t.cancelNotePh}
                        className="w-full mt-2 rounded-xl border border-border bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:border-red-500/60"
                      />
                    )}
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingCancel(false);
                          setCancelErr(null);
                          setCancelReason(null);
                          setCancelNote("");
                        }}
                        disabled={cancelling}
                        className="flex-1 h-10 rounded-xl border border-border text-[13px] font-bold text-foreground disabled:opacity-50"
                      >
                        {t.cancelKeep}
                      </button>
                      <button
                        type="button"
                        onClick={cancelBooking}
                        disabled={cancelling || !cancelReason}
                        className="flex-1 h-10 rounded-xl bg-red-500 text-white text-[13px] font-bold disabled:opacity-50"
                      >
                        {cancelling ? t.cancelling : t.cancelDo}
                      </button>
                    </div>
                    {cancelErr && <p className="text-center text-[12px] text-red-400 mt-2">{cancelErr}</p>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
