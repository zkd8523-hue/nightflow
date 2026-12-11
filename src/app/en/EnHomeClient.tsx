"use client";

import { isPickCard, pickRibbonLabel } from "@/lib/clubs/gangnamPicks";
import { useState, useEffect, createContext, useContext, useRef } from "react";
import Link from "next/link";
import { type Lang, makeT, areaLabel } from "@/lib/i18n";
import { isFlagAreaOpen } from "@/lib/constants/areas";
import { isBookable } from "@/lib/clubs/bookable";
import { SeeBookableSheetButton, bookableListHref } from "@/components/foreign/SeeBookableCta";
import { canonicalAreaSlug } from "@/lib/clubs/slug";
import { FaqTab } from "./FaqTab";
import { ChevronLeft, ChevronRight, ChevronDown, Home, User, HelpCircle, Map, Check, X, ShieldCheck, MessageCircle, Star } from "lucide-react";
import { krwTo, resolveCurrency } from "@/lib/utils/currency";
import { useKrwRates } from "@/lib/utils/useKrwRates";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createClient } from "@/lib/supabase/client";
import { BusinessInfo } from "@/components/layout/BusinessInfo";
import { LangSwitcher } from "@/components/layout/LangSwitcher";
import { ForeignAppCta } from "@/components/layout/ForeignAppCta";
import { ContactCard } from "@/components/foreign/ContactButtons";
import { ForeignClubDetailPanel, displayClubName, type ForeignClubDetail } from "@/components/clubs/ForeignClubDetailPanel";
import { recordRecentClub, useRecentClubs, removeRecentClub } from "@/lib/clubs/recentClubs";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { trackForeignEvent } from "@/lib/analytics/events";
import { ForeignSidebar, type ForeignNavKey } from "@/components/foreign/ForeignShell";
import { HALLOWEEN_2026, CHRISTMAS_2026, NYE_2026, LNY_2027, isHalloweenWindow, isChristmasWindow, isNyeWindow, isLnyWindow } from "@/lib/foreign/seasonal";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import { UrgencyLine } from "@/components/foreign/UrgencyLine";
import { PlanMemoryHomeSection } from "@/components/foreign/plan/PlanMemoryHomeSection";
import { SiteTabs, SiteTabsInline } from "@/components/foreign/plan/SiteTabs";
import { isRatingShown } from "@/lib/clubs/ratingDisplay";

type Tab = "flags" | "my" | "qa" | "map";

type MyRequest = {
  id: string;
  area: string | null;
  event_date: string;
  status: string;
  budget: number | null;
  group_size: number;
};

type ClubItem = ForeignClubDetail;

/** recent_foreign_bookings() RPC(Migration 664) 한 행 — 익명화된 확정 예약. */
export type RecentBooking = {
  club_name: string;
  area: string | null;
  group_size: string | null;
  confirmed_at: string;
};

// 로그인 후 깃발 폼으로 복귀하는 링크. 미로그인이면 폼 서버 컴포넌트가 자동으로 /login?redirect= 로 튕김.
// clubId를 실으면 폼이 그 클럽을 미리 선택하고 여행확정 게이트도 건너뜀(page.tsx의 presetClubId).
// "Book at BADASS"를 눌렀는데 클럽 얘기가 없는 질문 화면이 뜨면 선택이 증발한 것처럼 보여 되돌아가던 이탈이 있었음.
function buildFlagHref(lang: Lang, area?: string, clubId?: string) {
  const params = new URLSearchParams();
  params.set("lang", lang);
  if (area) params.set("area", area);
  if (clubId) params.set("club", clubId);
  return `/flags/new?${params.toString()}`;
}

type FlagItem = {
  id: string;
  area: string;
  event_date: string;
  budget_per_person: number;
  total_budget: number | null;
  target_count: number;
  current_count: number;
  target_male: number;
  target_female: number;
  status: string;
  gender_pref: string;
  notes: string | null;
  leader?: { display_name: string | null; country_code: string | null } | null;
  offerCount: number;
};


function formatEventDate(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();
  if (sameDay(date, today)) return "Tonight";
  if (sameDay(date, tomorrow)) return "Tomorrow";
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function formatAmount(amt: number): string {
  if (amt >= 1000000) return `₩${(amt / 1000000).toFixed(1)}M`;
  if (amt >= 1000) return `₩${Math.round(amt / 1000)}K`;
  return `₩${amt.toLocaleString()}`;
}

function formatBudget(total: number | null, perPerson: number, count: number): string {
  return formatAmount(total ?? perPerson * count);
}

// ── My requests (로그인 외국인 유저의 내 컨시어지 요청, foreign_requests 기반) ──
const MY_STATUS_LABEL: Record<string, { label: string; ja: string; zh: string; cls: string }> = {
  new: { label: "Received", ja: "受付済み", zh: "已收到", cls: "bg-green-500/20 text-money border-green-500/30" },
  contacted: { label: "In progress", ja: "対応中", zh: "处理中", cls: "bg-amber-500/20 text-brand-amber border-amber-500/30" },
  done: { label: "Confirmed", ja: "確定", zh: "已确认", cls: "bg-amber-500/20 text-brand-amber border-amber-500/30" },
  cancelled: { label: "Cancelled", ja: "キャンセル", zh: "已取消", cls: "bg-muted/40 text-muted-foreground border-border" },
};

// 언어 Context — 서버(page.tsx)에서 initialLang을 확정해 EnHomeClient에 prop 주입.
// 이전엔 각 하위 컴포넌트가 useTr() 안에서 useEffect로 lang을 뒤늦게 확정 → 첫 프레임 flash.
// 이제 EnHomeClient가 Provider로 lang을 내려 첫 렌더부터 정확한 언어.
const LangContext = createContext<Lang>("en");

function useTr() {
  const lang = useContext(LangContext);
  const t = makeT(lang);
  // tr: 영어 키로 사전 조회 / t: 명시적 (ko,en,ja,zh) — 동음이의어(예: 상태 "Open") 처리용
  return { lang, t, tr: (en: string) => t("", en) };
}

// 헤더 우측 로그인/계정 버튼.
// 외국어 트랙은 Header/BottomNav가 숨겨져(=(main)/layout.tsx) 로그인 진입점이
// My 탭 안에만 있었다 → 첫 화면에서 로그인할 방법이 없어 보인다.
// 로그인 후에는 같은 자리가 계정 삭제 진입점이 된다.
// App Store 심사 Guideline 5.1.1(v) 대응 — 제거 금지.
function HeaderAuthButton() {
  const { lang, t, tr } = useTr();
  const { user, isLoading } = useCurrentUser();
  const router = useRouter();
  const resetAuth = useAuthStore((s) => s.reset);
  const [open, setOpen] = useState(false);

  // 바깥 클릭으로 닫기
  useEffect(() => {
    if (!open) return;
    const onDown = () => setOpen(false);
    document.addEventListener("click", onDown);
    return () => document.removeEventListener("click", onDown);
  }, [open]);

  // 로그아웃 — 한국어 Header.tsx의 검증된 패턴(3초 타임아웃 강제 탈출)을 그대로 따른다.
  const handleLogout = async () => {
    setOpen(false);
    try {
      const supabase = createClient();
      await Promise.race([
        supabase.auth.signOut(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("signOut timeout")), 3000)
        ),
      ]);
    } catch (e) {
      console.error("[EnHeader] signOut 실패/timeout:", e);
    } finally {
      // 서버 세션 정리에 실패해도 로컬 state는 무조건 초기화
      resetAuth();
      router.push(`/${lang}`);
      router.refresh();
    }
  };

  if (isLoading) return <div className="w-[164px] h-8" />;

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        {/* 외국인 트랙은 접수에 로그인을 요구하지 않는다(Model B · 관광객 마찰 최소화).
            그래서 "Log in"만 있으면 계정 없이 접수한 손님은 자기 예약을 다시 볼
            방법이 홈에서 사라진다 — 접수번호 + 이메일로 되찾는 입구를 같이 둔다
            (Migration 691). */}
        <Link
          href={`/booking/lookup?lang=${lang}`}
          className="px-3 py-1.5 rounded-full border border-border text-foreground/80 font-bold text-[13px] hover:bg-muted transition-colors whitespace-nowrap"
        >
          {t("예약조회", "My booking", "予約照会", "查询预订", "查詢預訂")}
        </Link>
        <Link
          href={`/login?lang=${lang}`}
          className="px-4 py-1.5 rounded-full bg-inverse text-inverse-foreground font-black text-[13px] hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          {tr("Log in")}
        </Link>
      </div>
    );
  }

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-foreground/80 font-bold text-[13px] hover:bg-muted transition-colors"
      >
        <User className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{tr("Account")}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-44 rounded-2xl bg-card border border-border shadow-2xl overflow-hidden z-50">
          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-3 text-[13px] font-bold text-foreground/80 hover:bg-muted transition-colors"
          >
            {tr("Log out")}
          </button>
        </div>
      )}
    </div>
  );
}

// 로그인 유저용 계정 관리 섹션 — My 탭 하단 고정.
// 외국어 트랙은 Header/BottomNav가 숨겨져(=(main)/layout.tsx) 설정 화면으로 갈 수 없다.
// 홈 푸터에도 링크가 있지만 스크롤 3000px 아래라 발견이 어려워, 로그인 유저가
// 계정 관리를 하러 오는 My 탭에도 노출한다.
// App Store 심사 Guideline 5.1.1(v) 필수 요건 — 제거 금지.
function AccountSection() {
  const { lang, tr } = useTr();
  return (
    <div className="mt-8 pt-5 border-t border-border">
      <p className="text-[12px] font-black text-muted-foreground uppercase tracking-widest mb-2.5">
        {tr("Account")}
      </p>
      <Link
        href={`/profile/delete?lang=${lang}`}
        className="flex items-center justify-between rounded-2xl bg-card border border-border px-5 py-4 hover:bg-muted/30 transition-colors"
      >
        <span className="text-[14px] text-red-400 font-bold">{tr("Delete Account")}</span>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </Link>
    </div>
  );
}

function MyRequestsTab() {
  const { user, isLoading } = useCurrentUser();
  const { lang, t, tr } = useTr();
  const [flags, setFlags] = useState<MyRequest[] | null>(null);

  useEffect(() => {
    if (!user) { setFlags(null); return; }
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("foreign_requests")
        .select("id, area, event_date, status, budget, group_size")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (cancelled || !data) return;
      setFlags(data);
    })();
    return () => { cancelled = true; };
  }, [user]);

  // 비로그인
  if (!isLoading && !user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[15px] font-bold text-foreground/80">{tr("Log in to see your requests")}</p>
        <p className="text-[13px] text-muted-foreground">{tr("Track your requests and our replies.")}</p>
        <Link href={`/login?lang=${lang}`} className="px-7 py-3 rounded-full bg-inverse text-inverse-foreground font-black text-[14px] hover:opacity-90 transition-colors">
          {tr("Log in")}
        </Link>
        {/* 계정 없이 접수한 손님 — 로그인해도 요청이 안 보인다(user_id가 없다).
            접수번호 + 이메일로 가는 길을 여기서 알려줘야 막다른 길이 안 된다. */}
        <Link
          href={`/booking/lookup?lang=${lang}`}
          className="text-[13px] font-bold text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors break-keep"
        >
          {t(
            "계정 없이 접수했다면 — 접수번호로 조회",
            "Booked without an account? Look it up",
            "アカウントなしで申し込んだ方はこちら",
            "没有账号也能用请求编号查询",
            "沒有帳號也能用請求編號查詢"
          )}
        </Link>
      </div>
    );
  }
  // 로딩 (로그인 + fetch 전)
  if (isLoading || flags === null) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-[13px] text-muted-foreground">{tr("Loading…")}</p>
      </div>
    );
  }
  // 로그인 + 깃발 없음
  if (flags.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto px-6 pb-6 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center min-h-[50vh]">
          <p className="text-[15px] font-bold text-foreground/80">{tr("No requests yet")}</p>
          <p className="text-[13px] text-muted-foreground">{tr("Pick a club & we'll help you book.")}</p>
          <Link rel="nofollow" href={`/flags/new?lang=${lang}`} className="px-7 py-3 rounded-full bg-amber-500 text-black font-black text-[14px] hover:bg-amber-400 transition-colors">
            {tr("Book Korean Clubs")}
          </Link>
        </div>
        <AccountSection />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 pt-4 pb-6 space-y-2.5">
      <p className="text-[13px] font-black text-foreground/80 uppercase tracking-widest">{tr("My requests")}</p>
      {flags.map((f) => {
        const area = f.area ? areaLabel(f.area, lang) : tr("Anywhere in Seoul");
        const date = formatEventDate(f.event_date);
        const budget = f.budget != null ? formatAmount(f.budget) : null;
        const st = MY_STATUS_LABEL[f.status] ?? MY_STATUS_LABEL.new;
        return (
          <div
            key={f.id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-card border border-border p-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-[15px]">{area}</span>
                <span className="text-muted-foreground text-[12px]">· {date}</span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-[13px]">
                {budget && <span className="font-black text-brand-amber">{budget}</span>}
                <span className="text-muted-foreground">{f.group_size} {tr("people")}</span>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${st.cls}`}>
              {t("", st.label, st.ja, st.zh)}
            </span>
          </div>
        );
      })}
      <AccountSection />
    </div>
  );
}

// ── 한국 깃발 캐러셀 카드 (우상단 🇰🇷 = 소셜 프루프) ───────────────
function FlagCarouselCard({ flag }: { flag: FlagItem }) {
  const { lang, tr } = useTr();
  const area = areaLabel(flag.area, lang);
  const date = formatEventDate(flag.event_date);
  const budget = formatBudget(flag.total_budget, flag.budget_per_person, flag.target_count);
  return (
    <Link
      href={`/flags/${flag.id}?lang=${lang}`}
      className="block shrink-0 w-[180px] rounded-2xl bg-card border border-border p-4 snap-start active:opacity-70 transition-opacity"
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0">
          <p className="font-black text-[15px] leading-tight truncate">{area}</p>
          <p className="text-[12px] text-muted-foreground mt-0.5">{date}</p>
        </div>
        {/* 우상단: 한국 국기 (한국인이 올린 깃발 표시) */}
        <span className="text-[18px] leading-none shrink-0">🇰🇷</span>
      </div>
      <p className="text-[18px] font-black text-brand-amber mt-3">{budget}</p>
      <div className="flex items-center gap-1.5 mt-1 text-[12px] text-muted-foreground">
        <span className="font-bold text-foreground">{flag.target_count}{tr(" ppl")}</span>
      </div>
    </Link>
  );
}

// 손님이 클럽에서 실제로 결제한 누적 금액(원). ⚠️ 손으로 갱신하는 값.
// 사장님이 MD 정산으로 확인한 숫자(2026-09-23 기준 ₩3,000만+). foreign_requests.budget은
// "요청" 금액이고 booking_confirmations.total_price는 아직 안 채워져서 DB 자동 합계가 불가.
// 그 운영이 자리잡으면 이 상수를 DB 집계로 바꾼다. "지금까지" 누적이라 안 올려도 거짓은 안 된다.
const GUEST_SPEND_AT_CLUBS_KRW = 30_000_000;

// ── 지역 섹션 (강남=프리미엄 / 홍대=자유) + 클럽 리스트 + 지역 버튼 ──
// 강남 맨 위(2026-12-04): 외국인 예약 요청이 사실상 전부 강남 테이블(최근 30일 제출 4/4·폼 강남 선택 51세션).
const REGIONS = [
  {
    ko: "강남",
    en: "Gangnam",
    emoji: "🍾",
    tagline: "Premium, luxury night",
  },
  {
    ko: "이태원",
    en: "Itaewon",
    emoji: "🌏",
    tagline: "Global, borderless night",
  },
  {
    ko: "홍대",
    en: "Hongdae",
    emoji: "🎧",
    tagline: "Young, wild night",
  },
  // 부산 추가(2026-09-06): 예약 가능한 클럽이 3곳 생겼는데(그루브&스팟·Azit·BELPOS)
  // 홈에 진입 버튼이 없어 서울 3구 밖으로 나갈 길이 아예 막혀 있었다.
  // /{lang}/clubs/busan 상세 페이지는 이미 있고 검색 유입도 들어오던 중이었다.
  {
    ko: "부산",
    en: "Busan",
    emoji: "🌊",
    tagline: "Beach city night",
  },
] as const;

// 지역별 클럽 가로 캐러셀. 모바일은 손가락, 데스크탑은 좌우 버튼(트랙패드 가로 스크롤을
// 모르는 사람이 많다). 버튼은 스크롤 여지가 있을 때만 뜬다.
function ClubCarousel({
  clubs,
  onOpen,
  children,
}: {
  clubs: ClubItem[];
  onOpen: (c: ClubItem) => void;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 2);
    // 소수점 반올림 때문에 정확히 같아지지 않는다 — 2px 여유를 준다.
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
  };
  useEffect(() => {
    sync();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clubs.length]);

  const page = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    // 한 번에 화면 폭의 80%씩 — 마지막 카드가 반쯤 남아 "더 있다"가 보인다.
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative group/carousel">
      <div
        ref={ref}
        onScroll={sync}
        className="flex gap-3 overflow-x-auto no-scrollbar px-4 snap-x"
        style={{ WebkitOverflowScrolling: "touch", overscrollBehaviorX: "contain" }}
      >
        {clubs.map((c) => <ClubThumb key={c.id} club={c} onOpen={() => onOpen(c)} />)}
        {children}
      </div>
      {/* 좌우 버튼 — 데스크탑에서만. 끝에 닿으면 그쪽 버튼은 숨긴다. */}
      {!atStart && (
        <button
          type="button"
          aria-label="Previous"
          onClick={() => page(-1)}
          className="hidden lg:flex absolute left-1 top-[56px] -translate-y-1/2 w-9 h-9 rounded-full bg-background/90 border border-border items-center justify-center shadow-lg hover:bg-card transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {!atEnd && (
        <button
          type="button"
          aria-label="Next"
          onClick={() => page(1)}
          className="hidden lg:flex absolute right-1 top-[56px] -translate-y-1/2 w-9 h-9 rounded-full bg-background/90 border border-border items-center justify-center shadow-lg hover:bg-card transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

function ClubThumb({ club, onOpen }: { club: ClubItem; onOpen: () => void }) {
  const { tr, t, lang } = useTr();
  // 강남 장르 양분(2026-12-04): DM=힙합·Ace=EDM 둘 다 강조, 리본엔 장르명.
  const pick = isPickCard(club);
  const genreRibbon = pickRibbonLabel(club.id, lang as Lang);
  const name = displayClubName(club);
  // 홈에서 이탈시키지 않고 제자리에서 상세 모달을 띄움 — "How it works" 교육 기회를 잃지 않도록.
  // (예전엔 /clubs 페이지로 바로 이동했음. RegionSection이 오픈 상태를 관리.)
  //
  // 한 줄 소개(tagline)는 여기 안 넣는다 — 19곳 중 예약 가능한 클럽에만 있어서
  // 카드 높이가 들쭉날쭉해지고, 훑어보는 홈 그리드에서는 정보보다 노이즈로
  // 읽혔다(2026-09-06). 클릭해서 관심을 보인 뒤인 상세 시트로 옮겼다.
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }}
      className="shrink-0 w-[120px] snap-start active:opacity-70 transition-opacity text-left cursor-pointer lg:w-[168px]"
    >
      {/* overflow-hidden이 아닌 overflow-clip을 쓴다 — overflow:hidden인 요소는
          브라우저가 잠재적 스크롤 컨테이너로 취급해 그 위에서 시작된 터치
          스와이프를 hit-test 단계에서 그대로 삼켜버린다(가로 스크롤 스트립
          안에 있어도 부모로 제스처가 전파되지 않음). overflow:clip은 시각적
          클리핑만 하고 스크롤 컨테이너가 아니라 이 문제가 없다(2026-09-07
          실측: 같은 자리에서 hidden→clip 교체만으로 스와이프 delta 0→124). */}
      {/* 지역별 추천 1곳(area_pick)은 amber 링 + 이름 아래 라벨 한 줄. /clubs 목록(ClubsClient)과 같은 표식.
          tagline은 위 이유로 여기 없지만 이 라벨은 추천 4곳에만 붙어 높이 편차가 아니라 강조다. */}
      <div
        className={`relative w-[120px] h-[80px] rounded-xl overflow-clip bg-muted lg:w-[168px] lg:h-[112px] ${
          pick ? "border-2 border-amber-500 ring-[3px] ring-amber-500/20" : "border border-border"
        }`}
      >
        {club.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={club.thumbnail_url} alt={name} loading="lazy" draggable={false} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-[11px] font-bold">{tr("No image")}</div>
        )}
        {/* 추천 리본 — 우상단 사선 띠. 명시 5-arg t()로 고정(tr()은 사전에 없으면 영어로 샘). */}
        {pick && (
          <span className="nf-pick-ribbon" aria-label={t("우리의 추천", "Our pick", "イチオシ", "我们的推荐", "我們的推薦")} data-label={genreRibbon ?? t("추천", "PICK", "推し", "推荐", "推薦")} />
        )}
      </div>
      <p className="text-[12px] font-bold text-foreground mt-1.5 truncate lg:text-[13px] lg:mt-2">{name}</p>
      {/* 구글 평점 — 이미 fetch되던 값인데 카드에 안 그려서 "Real price" 배지와 달리
          홈 카드가 아무 근거도 안 보여줬다(2026-09-09). 리뷰 5건 미만은 숫자가 의미 없어 숨긴다. */}
      {isRatingShown(club.google_rating) && (club.google_review_count ?? 0) >= 5 && (
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
          <Star className="w-3 h-3 text-brand-amber fill-current" />
          {club.google_rating.toFixed(1)} ({club.google_review_count})
        </p>
      )}
    </div>
  );
}

// 가이드 카드 인덱스.
// 주제 선정 근거: 외국인 검색·커뮤니티에서 반복되는 불안은 "얼마 드나 / 뭐 입나 /
// 외국인이라고 막히나 / 혼자 가도 되나"에 몰려 있다. 추상적인 "한국 클럽의 특징" 류보다
// 이런 구체적 질문이 검색량·전환 모두 낫다(이 프로젝트 블로그 실측에서도 구체 주제만 성과).
// 답이 이미 있는 페이지들이 아코디언·하위 페이지에 묻혀 있어 진입점을 표면으로 끌어올린다.
function GuideIndex() {
  const { lang, t } = useTr();

  const cards = [
    // 시즌 카드 — 9/15~10/31만. 10/31(토) 할로윈은 외국인이 실제로 검색하는 몇 안 되는
    // 시즌 키워드라 예약 페이지로 잇는다. 창이 닫히면 자동으로 빠진다(seasonal.ts).
    ...(isHalloweenWindow()
      ? [{
          cat: t("할로윈", "HALLOWEEN 🎃", "ハロウィン 🎃", "万圣节 🎃", "萬聖節 🎃"),
          title: t(
            "10월 31일 토요일, 서울 어디로 가야 하나요?",
            "Where to go in Seoul on Halloween night?",
            "10月31日(土)、ソウルのどこに行く？",
            "10 月 31 日周六，首尔去哪玩?",
            "10 月 31 日星期六，首爾去哪玩?"
          ),
          desc: t(
            "이태원·홍대는 22시면 가득 찹니다. 테이블 예약 되는 클럽과 실제 가격을 정리했습니다.",
            "Itaewon and Hongdae fill up by 22:00. Which clubs take table bookings and what it costs — updated for 2026.",
            "梨泰院・弘大は22時には満員。テーブル予約できるクラブと実際の料金をまとめました。",
            "梨泰院和弘大 22 点就满了。哪些夜店能订卡座、多少钱 — 2026 年更新。",
            "梨泰院和弘大 22 點就滿了。哪些夜店能訂包廂、多少錢 — 2026 年更新。"
          ),
          href: `/${lang}/${HALLOWEEN_2026.slug}`,
        }]
      : []),
    // 할로윈 다음 시즌(2026-10-20) — 창은 seasonal.ts가 이어서 연다(11/1~12/26 크리스마스, ~1/1 신년).
    ...(isChristmasWindow()
      ? [{
          cat: t("크리스마스", "CHRISTMAS 🎄", "クリスマス 🎄", "圣诞节 🎄", "聖誕節 🎄"),
          title: t(
            "12월 24일 목요일, 서울 클럽 테이블 잡을 수 있나요?",
            "Christmas Eve in Seoul — can we book a club table?",
            "12月24日(木)、ソウルのクラブでテーブル予約できる？",
            "12 月 24 日周四，首尔夜店能订卡座吗?",
            "12 月 24 日星期四，首爾夜店能訂包廂嗎?"
          ),
          desc: t(
            "이브는 1년 중 가장 붐비는 밤 중 하나입니다. 25일(금)은 공휴일 — 목~일 4일간의 가격과 예약.",
            "Christmas Eve is one of the busiest club nights of the year, and Dec 25 (Fri) is a holiday. Tables, prices and when to book.",
            "イブは一年で最も混む夜のひとつ。25日(金)は祝日 — 木〜日の料金と予約。",
            "平安夜是一年里最满的夜晚之一，25 日(周五)公休 — 周四到周日的价格和预订。",
            "平安夜是一年裡最滿的晚上之一，25 日(週五)放假 — 週四到週日的低消和預訂。"
          ),
          href: `/${lang}/${CHRISTMAS_2026.slug}`,
        }]
      : []),
    ...(isNyeWindow()
      ? [{
          cat: t("신년", "NEW YEAR'S EVE 🥂", "大晦日 🥂", "跨年 🥂", "跨年 🥂"),
          title: t(
            "12월 31일, 서울 클럽에서 카운트다운하려면?",
            "Where to count down to 2027 in a Seoul club?",
            "12月31日、ソウルのクラブでカウントダウンするには？",
            "12 月 31 日，在首尔夜店倒数?",
            "12 月 31 日，在首爾夜店倒數?"
          ),
          desc: t(
            "23시~0시 줄이 가장 깁니다. 테이블 예약 되는 클럽, 가격, 0시 이후 귀가까지.",
            "Queues peak between 23:00 and midnight. Which clubs take bookings, real prices, and getting home after.",
            "23時〜0時が行列のピーク。予約できるクラブ、料金、0時以降の帰り方まで。",
            "23 点到 0 点排队最长。能订卡座的夜店、价格、0 点后怎么回去。",
            "23 點到 0 點排隊最長。能訂包廂的夜店、低消、0 點後怎麼回去。"
          ),
          href: `/${lang}/${NYE_2026.slug}`,
        }]
      : []),
    // 춘절·설(2026-10-30) — 중국어 홈은 12/1부터, 영어 홈은 1/1부터. 일본어 홈엔 없다(페이지 없음).
    ...(isLnyWindow(lang)
      ? [{
          cat: t("설", "LUNAR NEW YEAR 🧧", "旧正月 🧧", "春节 🧧", "過年 🧧"),
          title: t(
            "설 연휴에 서울 클럽 여나요?",
            "Lunar New Year in Seoul — are clubs open?",
            "旧正月のソウル、クラブは営業している？",
            "春节去首尔，夜店开吗?",
            "過年去首爾，夜店有開嗎?"
          ),
          desc: t(
            "한국 설은 2/7(일), 연휴 2/6~9. 날짜별로 여는 클럽과 실제 가격.",
            "Korea's Seollal is Feb 7, one day after Lunar New Year (Feb 6). Which nights clubs open, and real table prices.",
            "韓国のソルラルは2/7(日)、連休は2/6〜9。営業するクラブと実際の料金。",
            "韩国过年是 2/7(周日)，比初一晚一天，2/6–2/9 放假。哪几晚夜店营业、真实价格。",
            "韓國過年是 2/7(週日)，比初一晚一天，2/6–2/9 放假。哪幾晚夜店有開、真實低消。"
          ),
          href: `/${lang}/${LNY_2027.slug}`,
        }]
      : []),
    {
      // 상시 — 예약 요청 대부분이 4~10명 단체·생일이다(2026-10-20 실측).
      cat: t("단체", "GROUPS", "グループ", "团体", "團體"),
      title: t(
        "생일·단체로 서울 클럽 가면 1인당 얼마예요?",
        "Birthday or group night in Seoul — what does a table cost per person?",
        "誕生日・グループでソウルのクラブ、1人いくら？",
        "生日、团体去首尔夜店，每人多少钱?",
        "生日、團體去首爾夜店，一人多少錢?"
      ),
      desc: t(
        "테이블 최소 금액은 인당이 아니라 테이블당 — 8명이면 강남 약 17.5만, 이태원 약 6.25만 원.",
        "The minimum is per table, not per person — about ₩175,000 each for 8 in Gangnam, ₩62,500 in Itaewon.",
        "最低金額は1人ではなく1卓あたり — 江南8人で1人約17.5万、梨泰院なら約6.25万ウォン。",
        "最低消费按桌不按人 — 江南 8 人每人约 17.5 万，梨泰院约 6.25 万韩元。",
        "低消按桌不按人 — 江南 8 人一人約 17.5 萬，梨泰院約 6.25 萬韓元。"
      ),
      href: `/${lang}/group-table-seoul`,
    },
    {
      // 유흥 인접 검색("booking club", "room salon")에서 온 사람에게 답하는 설명 페이지.
      cat: t("문화", "CULTURE", "文化", "文化", "文化"),
      title: t(
        "강남 클럽의 '부킹'이 뭔가요?",
        "What is 'booking' in a Gangnam club?",
        "江南クラブの「ブッキング」って何？",
        "江南夜店的「booking」是什么?",
        "江南夜店的「booking」是什麼?"
      ),
      desc: t(
        "예약이 아닙니다. 직원이 테이블 사이를 소개하는 문화이고, 테이블이 참여 티켓입니다. 가격과 매너까지.",
        "Not a reservation. Staff introduce guests between tables, and the table is your ticket in. Prices and etiquette.",
        "予約のことではありません。スタッフが席同士を紹介する文化で、テーブルが参加のチケット。料金とマナーも。",
        "不是预订。店员在桌与桌之间介绍客人，卡座是参与的门票。价格和礼仪。",
        "不是訂位。店員在桌與桌之間介紹客人，桌位是參與的門票。價格和禮儀。"
      ),
      href: `/${lang}/gangnam-booking-club`,
    },
    {
      cat: t("가이드", "WHAT YOU CAN BOOK", "ガイド", "指南", "指南"),
      title: t(
        "룸살롱은 외국인이 갈 수 있나요?",
        "Can foreigners go to a Korean room salon?",
        "日本人はルームサロンに行ける？",
        "外国人能去韩国的房间沙龙吗?",
        "外國人能去韓國的酒店（room salon）嗎?"
      ),
      desc: t(
        "대개 못 갑니다. 왜 그런지, 얼마인지, 대신 실제로 예약되는 합법적 선택은 뭔지 정리했습니다.",
        "Usually not. Why, what it costs, and the legal alternative you can actually book instead.",
        "多くは入れません。理由、料金の実態、代わりに実際に予約できる合法の選択肢。",
        "通常不行。为什么、多少钱、以及你真正能订到的合法选择。",
        "通常不行。為什麼、多少錢、以及你真正能訂到的合法選擇。"
      ),
      href: `/${lang}/room-salon-vs-club`,
    },
    {
      // 실데이터 기반이라 다른 카드보다 앞에 — "얼마 드나"가 가장 큰 불안이고
      // 경쟁 블로그의 뭉뚱그린 숫자와 달리 클럽별 실제 값을 보여준다.
      cat: t("가격", "PRICES", "料金", "价格", "價格"),
      title: t(
        "서울 클럽, 실제로 얼마 드나요?",
        "How much does a Seoul club cost?",
        "ソウルのクラブ、いくらかかる？",
        "首尔夜店要花多少钱?",
        "首爾夜店要花多少錢?"
      ),
      desc: t(
        "클럽 50곳의 실제 입장료를 지역별로 정리했습니다. 대부분 1~2만원이고 무료인 곳도 많습니다.",
        "Verified entry fees from 50 clubs, by district. Most are ₩10,000–20,000 and plenty are free.",
        "50店の実際の入場料をエリア別に。ほとんどが₩10,000〜20,000で、無料の店も多数。",
        "50家夜店的真实入场费,按区域整理。大多数₩10,000–20,000,不少免费。",
        "50家夜店的真實入場費,按區域整理。大多數₩10,000–20,000,不少免費。"
      ),
      href: `/${lang}/club-prices`,
    },
    {
      cat: t("이용 방법", "HOW IT WORKS", "利用方法", "使用方法", "使用方法"),
      title: t(
        "예약이 실제로 어떻게 되나요?",
        "How does booking actually work?",
        "予約は実際どう進むの？",
        "预订到底怎么进行?",
        "預約到底怎麼進行?"
      ),
      desc: t(
        "날짜·인원·예산만 주면 우리가 클럽에 직접 연락해 테이블을 잡습니다. 중개 수수료도 예약금도 없습니다.",
        "Tell us the date, group size and budget — we contact the club directly and request your table. No broker fee, no deposit.",
        "日程・人数・予算を教えてくれれば、私たちがクラブに直接連絡してテーブルをリクエストします。仲介手数料もデポジットもなし。",
        "告诉我们日期、人数和预算,我们直接联系夜店为你申请卡座。无中介费,无押金。",
        "告訴我們日期、人數和預算,我們直接聯絡夜店幫你申請包廂。無中介費,無訂金。"
      ),
      href: `/${lang}/guide`,
    },
    {
      cat: t("테이블", "TABLES", "テーブル", "卡座", "包廂"),
      title: t(
        "테이블과 그냥 입장, 뭐가 다른가요?",
        "Table or just entry — what's the difference?",
        "テーブルと入場だけ、何が違う？",
        "卡座和普通入场有什么区别?",
        "包廂和一般入場有什麼差別?"
      ),
      desc: t(
        "VIP 테이블은 자리·보틀·줄 안 서기가 붙습니다. 가격대와 언제 값어치를 하는지 정리했습니다.",
        "A VIP table gets you seating, bottle service and usually no general queue. Here's what it costs and when it's worth it.",
        "VIPテーブルは席・ボトル付きで、通常は一般の列に並びません。価格帯と、どんな時に元が取れるかをまとめました。",
        "VIP 卡座包含座位和酒水，通常不用排一般的队。这里说明价格区间和什么时候值得。",
        "VIP 包廂包含座位和酒水，通常不用排一般的隊。這裡說明價格區間和什麼時候值得。"
      ),
      href: `/${lang}/vip-tables`,
    },
    {
      cat: t("무료 입장", "FREE ENTRY", "無料入場", "免费入场", "免費入場"),
      title: t(
        "무료로 들어갈 수도 있나요?",
        "Can I get in for free?",
        "無料で入れることもある？",
        "可以免费进场吗?",
        "可以免費進場嗎?"
      ),
      desc: t(
        "게스트 리스트가 어떻게 돌아가는지, 누가 대상이고 어떤 날 가능한지 설명합니다.",
        "How the guest list actually works — who qualifies, and which nights it's possible.",
        "ゲストリストの仕組み — 誰が対象で、どの日なら可能かを説明します。",
        "嘉宾名单是怎么运作的 — 谁符合条件,哪些日子可行。",
        "嘉賓名單是怎麼運作的 — 誰符合條件,哪些日子可行。"
      ),
      href: `/${lang}/guests`,
    },
    {
      cat: t("음악", "MUSIC", "音楽", "音乐", "音樂"),
      title: t(
        "K-pop이 나오는 클럽은 어디인가요?",
        "Which clubs actually play K-pop?",
        "K-popがかかるクラブはどこ？",
        "哪些夜店真的放 K-pop?",
        "哪些夜店真的放 K-pop?"
      ),
      desc: t(
        "장르는 클럽마다, 요일마다 다릅니다. K-pop·힙합·EDM이 실제로 나오는 곳을 골랐습니다.",
        "Genre changes by club and by night. Here are the ones that really play K-pop, hip-hop and EDM.",
        "ジャンルはクラブごと・曜日ごとに変わります。K-pop・ヒップホップ・EDMが実際にかかる店を選びました。",
        "音乐风格因店和日子而异。这里挑出真正放 K-pop、嘻哈和 EDM 的店。",
        "音樂風格因店和日子而異。這裡挑出真正放 K-pop、嘻哈和 EDM 的店。"
      ),
      href: `/${lang}/kpop-clubs`,
    },
    {
      cat: t("지역", "AREAS", "エリア", "区域", "區域"),
      title: t(
        "강남, 홍대, 이태원 중 어디로 가야 하나요?",
        "Gangnam, Hongdae or Itaewon?",
        "江南・弘大・梨泰院、どこに行くべき？",
        "江南、弘大还是梨泰院?",
        "江南、弘大還是梨泰院?"
      ),
      desc: t(
        "동네마다 가격대·연령대·분위기가 확연히 다릅니다. 첫 방문이라면 어디가 무난한지도 함께.",
        "Price, crowd and vibe differ sharply by district — including which one is safest for a first night out.",
        "エリアごとに価格帯・客層・雰囲気がはっきり違います。初めてならどこが無難かも。",
        "各区域的价格、客群和氛围差别很大 — 也包括第一次去哪里最稳妥。",
        "各區域的價格、客群和氛圍差別很大 — 也包括第一次去哪裡最穩妥。"
      ),
      href: `/${lang}/seoul-nightlife`,
    },
    {
      cat: t("영업시간", "HOURS", "営業時間", "营业时间", "營業時間"),
      title: t(
        "몇 시에 열고, 몇 시에 가야 하나요?",
        "When do clubs open — and when should I go?",
        "何時に開いて、何時に行くべき？",
        "几点开门,该几点去?",
        "幾點開門,該幾點去?"
      ),
      desc: t(
        "클럽 96곳의 실제 영업시간. 대부분 22시에 열지만 진짜 붐비는 건 새벽 1시부터입니다.",
        "Real hours from 96 clubs. Most open at 22:00, but the room only fills around 1am.",
        "96店の実際の営業時間。ほとんどが22時オープンですが、本当に混むのは深夜1時からです。",
        "96家夜店的实际营业时间。大多数22点开门,但真正热闹是凌晨1点。",
        "96家夜店的實際營業時間。大多數22點開門,但真正熱鬧是凌晨1點。"
      ),
      href: `/${lang}/club-hours`,
    },
    {
      cat: t("입장 규정", "ENTRY RULES", "入場ルール", "入场规定", "入場規定"),
      title: t(
        "나이·여권, 뭘 챙겨야 하나요?",
        "Age, passport — what do I need at the door?",
        "年齢・パスポート、何が必要？",
        "年龄、护照 — 门口需要什么?",
        "年齡、護照 — 門口需要什麼?"
      ),
      desc: t(
        "한국은 '연 나이' 기준이라 매년 바뀝니다. 여권 실물이 필요하고, 외국인 입장 여부까지 정리했습니다.",
        "Korea uses year-age, so the cutoff shifts annually. You need a physical passport — and here's whether foreigners get in.",
        "韓国は「年年齢」基準なので毎年変わります。パスポートの実物が必要で、外国人の入場可否もまとめました。",
        "韩国按「年龄年」算,每年都变。需要护照原件,外国人能不能进也一并说明。",
        "韓國按「年齡年」算,每年都變。需要護照正本,外國人能不能進也一併說明。"
      ),
      href: `/${lang}/club-entry-rules`,
    },
    {
      cat: t("드레스코드", "DRESS CODE", "ドレスコード", "着装要求", "服裝規定"),
      title: t(
        "뭐 입고 가야 하나요?",
        "What should I wear?",
        "何を着ていけばいい？",
        "该穿什么?",
        "該穿什麼?"
      ),
      desc: t(
        "강남은 깐깐하고 홍대는 자유롭습니다. 다만 슬리퍼·쪼리는 어디서나 걸립니다.",
        "Gangnam is strict, Hongdae is relaxed. But slippers and flip-flops get stopped everywhere.",
        "江南は厳しく弘大は自由です。ただしスリッパ・ビーチサンダルはどこでも引っかかります。",
        "江南严格,弘大自由。但拖鞋和人字拖哪里都会被拦。",
        "江南嚴格,弘大自由。但拖鞋和夾腳拖哪裡都會被攔。"
      ),
      href: `/${lang}/dress-code`,
    },
  ];

  return (
    <section className="px-4 pb-8">
      <p className="text-[12px] font-black text-brand-amber tracking-widest uppercase">
        {t("나플 가이드", "NightFlow Guide", "NightFlow ガイド", "NightFlow 指南", "NightFlow 指南")}
      </p>
      <h2 className="mt-1.5 text-[26px] font-black tracking-tight leading-tight break-keep">
        {t(
          "처음 가도 헤매지 않게",
          "Everything to know before your first night",
          "初めてでも迷わないために",
          "第一次来也不会手足无措",
          "第一次來也不會手足無措"
        )}
      </h2>
      <p className="mt-2 text-[14px] text-muted-foreground leading-relaxed break-keep">
        {t(
          "비용부터 복장, 입장 규정, 지역별 분위기까지 실제로 알아야 할 것만 정리했습니다.",
          "Costs, dress code, entry rules and what each district is actually like — only what you'll actually need.",
          "費用から服装、入場ルール、エリアごとの雰囲気まで、実際に必要なことだけまとめました。",
          "从费用、着装到入场规定和各区域氛围 — 只整理你真正需要知道的。",
          "從費用、著裝到入場規定和各區域氛圍 — 只整理你真正需要知道的。"
        )}
      </p>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className="group flex flex-col rounded-2xl bg-card border border-border p-4 hover:border-amber-500/40 transition-colors"
          >
            <p className="text-[11px] font-black text-brand-amber tracking-wider">
              {String(i + 1).padStart(2, "0")} · {c.cat}
            </p>
            <h3 className="mt-2 text-[16px] font-black text-foreground leading-snug break-keep">
              {c.title}
            </h3>
            <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed break-keep flex-1">
              {c.desc}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-brand-amber">
              {t("읽어보기", "Read", "読む", "阅读", "閱讀")}
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function RegionSection({ clubs, flags, bookCtaRef }: { clubs: ClubItem[]; flags: FlagItem[]; bookCtaRef?: React.RefObject<HTMLAnchorElement | null> }) {
  const { lang, t, tr } = useTr();

  // 최근 본 클럽 — "Clubs in Seoul" 바로 위, 이커머스/여행 사이트의 "최근 본
  // 상품" 자리와 같은 위치. clubs 목록에 있으면 최신 정보(썸네일 등)로 덮어써서
  // 저장 시점 이후 바뀐 정보가 있어도 어긋나지 않게 한다.
  const recent = useRecentClubs();
  const recentClubItems = recent
    .map((r) => clubs.find((c) => c.id === r.id) ?? null)
    .filter((c): c is ClubItem => !!c)
    .slice(0, 10);

  // 클럽 상세 모달 — 열린 캐러셀(지역별) 내에서 좌우 이동 가능
  const [detailList, setDetailList] = useState<ClubItem[]>([]);
  const [detailIndex, setDetailIndex] = useState(0);
  const detailClub = detailList[detailIndex] ?? null;
  const openDetail = (list: ClubItem[], club: ClubItem) => {
    const idx = list.findIndex((c) => c.id === club.id);
    setDetailList(list);
    setDetailIndex(idx >= 0 ? idx : 0);
    // 찜과 달리 손님이 아무것도 안 눌러도 상세를 열어본 것만으로 쌓인다 —
    // "아까 봤던 그 클럽"을 다시 찾을 때 하트를 깜빡한 경우를 커버한다.
    recordRecentClub({
      id: club.id,
      name: club.name,
      name_en: club.name_en,
      area: club.area,
      thumbnail_url: club.thumbnail_url,
    });
  };
  const closeDetail = () => setDetailList([]);
  const hasPrevDetail = detailIndex > 0;
  const hasNextDetail = detailIndex < detailList.length - 1;
  const goPrevDetail = () => setDetailIndex((i) => Math.max(i - 1, 0));
  const goNextDetail = () => setDetailIndex((i) => Math.min(i + 1, detailList.length - 1));
  const detailTouchStartXRef = useRef<number | null>(null);

  const bookAtClubLabel = (name: string) =>
    t(`${name} 예약하기`, `Book ${name}`, `${name}を予約`, `预订 ${name}`);

  // 필터(지역·음악·추천) — 데스크톱 전용. 모바일은 지금처럼 전 지역을 세로로 훑는 흐름을 유지한다
  // (좁은 화면에서 칩 줄이 늘면 첫 화면에서 클럽이 밀려난다).
  // 지역 칩 줄은 뺐다(2026-10-01 사용자 결정) — 바로 아래에 지역별 줄(이태원·강남·홍대·부산)이
  // 다 펼쳐져 있어 같은 선택을 두 번 시키는 셈이었다. 장르·예약가능 필터는 유지.
  const activeArea = null as string | null;
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const visibleRegions = REGIONS.filter((r) => !activeArea || r.ko === activeArea);
  const hasFilter = !!activeGenre || onlyRecommended;

  // "추천"은 무엇이 추천인지 손님에게 아무 정보도 주지 않는 데다, 평점 4.0+리뷰 30건
  // 기준이라 예약이 안 되는 클럽도 잔뜩 걸렸다. 이 토글의 쓸모는 "지금 우리가 잡아줄
  // 수 있는 곳만 보기"이므로 그대로 바꾼다 — 카드마다 배지를 달지 않아도
  // 목록 자체가 무엇인지 설명한다(배지 19개는 화면 소음이 됐다).
  // bookable 규칙을 여기서 따로 계산하면 isBookable과 갈린다(제외 목록·승인 플래그를
  // 정렬만 모르는 상태가 됐던 전례). 판정은 한 곳에만 둔다.
  const isRecommended = (c: ClubItem) => isBookable(c);

  const matchesFilters = (c: ClubItem) =>
    (!activeGenre || (c.tags ?? []).includes(`genre:${activeGenre}`)) &&
    (!onlyRecommended || isRecommended(c));

  // 실제 태그 분포 기준 상위 장르만 노출(hiphop 37·techno 18·house 13·edm 11·rnb 11·kpop 6).
  // 1~2곳뿐인 롱테일(rock·indie·funk 등)은 칩을 눌러도 빈 화면이 되어 제외.
  const ALL_GENRES: { code: string; label: string }[] = [
    { code: "hiphop", label: t("힙합", "Hip-hop", "ヒップホップ", "嘻哈", "嘻哈") },
    { code: "techno", label: "Techno" },
    { code: "house", label: "House" },
    { code: "edm", label: "EDM" },
    { code: "rnb", label: "R&B" },
    { code: "kpop", label: "K-pop" },
  ];

  // 지금 선택한 지역·예약가능 조건에서 실제로 클럽이 나오는 장르만 남긴다.
  // 6개를 항상 다 깔면 대부분이 빈 화면으로 가는 함정 버튼이 된다 —
  // 예약가능 19곳 기준 지역×장르 24칸 중 14칸이 0곳이고, House는 전국에 0곳이라
  // 어느 지역을 골라도 무조건 "No clubs match these filters"였다.
  // 이미 고른 장르는 결과가 0이어도 남긴다(누른 칩이 사라지면 어디를 눌렀는지 잃는다).
  const GENRES = ALL_GENRES.filter(
    (g) =>
      g.code === activeGenre ||
      clubs.some(
        (c) =>
          (!activeArea || c.area === activeArea) &&
          (!onlyRecommended || isRecommended(c)) &&
          (c.tags ?? []).includes(`genre:${g.code}`),
      ),
  );

  // 지역이 1차 선택(어디로 갈지), 장르가 2차(거기서 뭘 들을지)라 크기로 위계를 준다.
  // 같은 크기로 두 줄이면 무엇을 먼저 고르는 화면인지 안 읽힌다.
  const chipCls = (on: boolean, size: "lg" | "sm" = "sm") =>
    // shrink-0: 모바일 가로 스크롤에서 칩이 눌려 글자가 깨지는 걸 막는다.
    `shrink-0 whitespace-nowrap ${size === "lg" ? "px-5 py-2.5 text-[15px]" : "px-3.5 py-1.5 text-[12px]"} rounded-full transition-colors ${
      on
        ? "bg-inverse text-inverse-foreground font-black"
        : "bg-card border border-border text-foreground font-bold hover:border-amber-500/50"
    }`;

  return (
    <div className="pt-5 pb-6 border-b border-border space-y-5">
      {/* 최근 본 클럽 — "Clubs in Seoul" 바로 위. 찜과 달리 자동 기록이라
          손님이 뭘 봤는지 스스로도 모를 수 있어, 본문 상단에서 바로 보여준다. */}
      {recentClubItems.length > 0 && (
        <div className="px-4">
          <p className="text-[15px] font-black text-foreground mb-2">
            {tr("Recently viewed")}
          </p>
          <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x">
            {recentClubItems.map((c) => (
              // 카드 전체가 버튼이면 그 안에 삭제 버튼을 못 넣는다(button 중첩 불가).
              // 바깥을 div로 두고 "열기"와 "지우기"를 형제 버튼으로 나눈다.
              <div
                key={c.id}
                className="relative shrink-0 w-[220px] snap-start"
              >
                <button
                  type="button"
                  onClick={() => openDetail(recentClubItems, c)}
                  className="w-full flex items-center gap-3 p-2.5 pr-11 rounded-2xl bg-card border border-border text-left"
                >
                  {/* overflow-clip 이유는 위 ClubThumb 참고 — 가로 스트립 안 썸네일 */}
                  <div className="w-14 h-14 shrink-0 rounded-xl overflow-clip bg-muted">
                    {c.thumbnail_url && (
                      <img src={c.thumbnail_url} alt={displayClubName(c)} draggable={false} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-muted-foreground">{areaLabel(c.area, lang)}</p>
                    <p className="text-[14px] font-bold text-foreground truncate">{displayClubName(c)}</p>
                  </div>
                </button>
                {/* 터치 타겟 44px — p-1.5(약 26px)이라 모바일에서 누르기 어렵고
                    옆 카드 탭과 겹쳤다. 아이콘 크기는 두고 여백만 넓혔다. */}
                <button
                  type="button"
                  onClick={() => removeRecentClub(c.id)}
                  aria-label={t("최근 목록에서 지우기", "Remove from recently viewed", "履歴から削除", "从最近浏览中移除", "從最近瀏覽中移除")}
                  className="absolute top-0 right-0 w-11 h-11 flex items-center justify-center rounded-full text-muted-foreground hover:text-foreground active:bg-muted transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="px-4 flex items-center justify-between gap-2">
        <p className="text-[22px] font-black text-foreground tracking-tight">{tr("Clubs in Seoul")}</p>
        <Link
          href={`/${lang}/clubs`}
          className="shrink-0 text-[12px] font-bold text-brand-amber hover:text-brand-amber transition-colors whitespace-nowrap"
        >
          {tr("See all")} →
        </Link>
      </div>

      {/* 필터 칩.
          모바일에도 보여준다(2026-09-06): 원래 `hidden lg:flex`라 데스크톱 전용이었는데,
          이 서비스는 모바일이 주력인데도 지역(부산 포함)·장르·예약가능 필터를
          손님이 아예 만질 수 없었다.
          다만 모바일에서 flex-wrap으로 풀면 칩이 두세 줄로 쌓여 첫 화면을 먹으므로,
          좁은 화면에서는 한 줄 가로 스크롤, lg부터 기존처럼 줄바꿈으로 편다. */}
      <div className="flex flex-col gap-2 px-4 lg:gap-2.5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap lg:overflow-visible">
          <button type="button" onClick={() => setActiveGenre(null)} className={chipCls(activeGenre === null)}>
            {t("전체 장르", "All genres", "すべての音楽", "全部曲风", "全部曲風")}
          </button>
          {GENRES.map((g) => (
            <button key={g.code} type="button" onClick={() => setActiveGenre(g.code)} className={chipCls(activeGenre === g.code)}>
              {g.label}
            </button>
          ))}

          {/* 예약가능 토글 — 다른 칩과 성격이 달라(장르 좁히기가 아니라 예약 가능 여부) 앰버로 구분. */}
          <button
            type="button"
            onClick={() => setOnlyRecommended((v) => !v)}
            className={`shrink-0 whitespace-nowrap ml-1 px-4 py-2 rounded-full text-[13px] transition-colors ${
              onlyRecommended
                ? "bg-amber-500 text-black font-black"
                : "bg-card border border-amber-500/40 text-brand-amber font-bold hover:border-amber-500"
            }`}
          >
            ⚡ {t("예약가능", "Bookable", "予約可能", "可预订", "可預訂")}
          </button>
        </div>
      </div>

      {visibleRegions.map((r) => {
        const regionClubs = clubs.filter((c) => c.area === r.ko && matchesFilters(c));
        // 필터를 걸었을 때만 빈 지역을 감춘다(필터 없는 모바일 화면은 기존 동작 그대로).
        if (regionClubs.length === 0 && hasFilter) return null;
        // 데스크탑은 6열 그리드라 클럽이 많은 지역(이태원 22곳)이 4줄까지 늘어나
        // 그 아래 지역(강남·홍대)이 스크롤 한참 아래로 밀린다. 1줄(6곳)로 잘라
        // 지역 간 균형을 맞춘다 — 모바일은 가로 스크롤이라 원래 문제가 없어 그대로 둔다.
        // 데스크탑에 한 화면(약 6장)보다 많으면 제목 옆 "See all N"을 띄운다.
        const hiddenCount = regionClubs.length - 6;
        const areaSlug = canonicalAreaSlug(r.ko);
        return (
          <div key={r.ko} className="space-y-2.5">
            <div className="px-4 flex items-baseline justify-between gap-3">
              {/* 지역명을 눈에 띄게 키운다 — 태그라인과 크기가 비슷해서 어디서
                  지역이 바뀌는지 스캔하기 어려웠다.
                  제목 자체가 그 지역 목록 페이지로 가는 링크다 — 데스크탑은 6곳에서
                  잘리는데(desktopClubs) 나머지를 볼 길이 캐러셀도 더보기도 없었다(2026-09-10). */}
              {areaSlug ? (
                <Link href={`/${lang}/clubs/${areaSlug}`} className="leading-snug group">
                  <span className="font-black text-[19px] group-hover:text-brand-amber transition-colors">{r.emoji} {areaLabel(r.ko, lang)}</span>{" "}
                  <span className="text-muted-foreground font-medium text-[13px]">— {tr(r.tagline)}</span>
                </Link>
              ) : (
                <p className="leading-snug">
                  <span className="font-black text-[19px]">{r.emoji} {areaLabel(r.ko, lang)}</span>{" "}
                  <span className="text-muted-foreground font-medium text-[13px]">— {tr(r.tagline)}</span>
                </p>
              )}
              {areaSlug && hiddenCount > 0 && (
                <Link
                  href={`/${lang}/clubs/${areaSlug}`}
                  className="hidden lg:block shrink-0 text-[13px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t(`${regionClubs.length}곳 모두 보기 →`, `See all ${regionClubs.length} →`, `${regionClubs.length}軒すべて見る →`, `查看全部 ${regionClubs.length} 家 →`, `查看全部 ${regionClubs.length} 家 →`)}
                </Link>
              )}
            </div>
            {regionClubs.length > 0 && (
              <>
                {/* 모바일·데스크탑 같은 캐러셀을 쓴다. 예전엔 데스크탑만 6열 그리드였는데
                    slice(0,6)으로 잘린 나머지를 볼 길이 없었다(2026-09-10). 데스크탑은
                    트랙패드 가로 스크롤이 익숙지 않은 사람이 많아 좌우 버튼을 얹는다. */}
                <ClubCarousel clubs={regionClubs} onOpen={(c) => openDetail(regionClubs, c)}>
                  {areaSlug && (
                    <Link
                      href={`/${lang}/clubs/${areaSlug}`}
                      className="shrink-0 w-[120px] h-[80px] lg:w-[168px] lg:h-[112px] rounded-xl bg-card border border-border flex items-center justify-center text-[12px] font-bold text-muted-foreground hover:border-amber-500/50 hover:text-foreground transition-colors snap-start"
                    >
                      {t("모두 보기 →", "See all →", "すべて見る →", "查看全部 →", "查看全部 →")}
                    </Link>
                  )}
                </ClubCarousel>
              </>
            )}
          </div>
        );
      })}

      {/* (2026-10-25) 여기 있던 h-16 빈 칸 삭제 — 하단 sticky 버튼이 마지막(부산) 스트립을 가리지 않게
          두던 여백인데, 바로 아래로 Contact us 카드가 올라와 그 역할을 한다. 부산 줄과 카드 사이가
          100px 넘게 비어 보였다(운영자 지적). */}

      {hasFilter &&
        visibleRegions.every((r) => clubs.filter((c) => c.area === r.ko && matchesFilters(c)).length === 0) && (
          <div className="hidden lg:block px-4 py-12 text-center">
            <p className="text-[14px] font-bold text-foreground/80">
              {t("조건에 맞는 클럽이 없어요", "No clubs match these filters", "条件に合うクラブがありません", "没有符合条件的夜店", "沒有符合條件的夜店")}
            </p>
            <button
              type="button"
              onClick={() => { setActiveGenre(null); setOnlyRecommended(false); }}
              className="mt-3 px-5 py-2.5 rounded-full bg-card border border-border text-[13px] font-bold hover:border-amber-500/50 transition-colors"
            >
              {t("필터 초기화", "Clear filters", "フィルターをリセット", "清除筛选", "清除篩選")}
            </button>
          </div>
        )}

      {/* 클럽 상세 모달 — 클릭 시 이탈 없이 제자리에서 오픈, 화살표/스와이프로 같은 지역 내 이동 */}
      <Sheet open={!!detailClub} onOpenChange={(o) => !o && closeDetail()}>
        <SheetContent
          side="bottom"
          // overscroll-contain: 목록 맨 위에서 당기면 pull-to-refresh로 새서 화면이 날아간다.
          className="bg-card border-border rounded-t-3xl max-h-[88vh] overflow-y-auto overscroll-contain p-0"
          onTouchStart={(e) => { detailTouchStartXRef.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const startX = detailTouchStartXRef.current;
            detailTouchStartXRef.current = null;
            if (startX == null) return;
            const deltaX = e.changedTouches[0].clientX - startX;
            const SWIPE_THRESHOLD = 60;
            if (deltaX > SWIPE_THRESHOLD) goPrevDetail();
            else if (deltaX < -SWIPE_THRESHOLD) goNextDetail();
          }}
        >
          {detailClub && (
            <>
              <SheetTitle className="sr-only">{detailClub.name}</SheetTitle>
              {hasPrevDetail && (
                <button
                  type="button"
                  onClick={goPrevDetail}
                  aria-label={tr("Previous club")}
                  className="absolute left-3 top-24 z-10 w-9 h-9 rounded-full bg-black/45 border border-white/30 text-white flex items-center justify-center hover:bg-black/65"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {hasNextDetail && (
                <button
                  type="button"
                  onClick={goNextDetail}
                  aria-label={tr("Next club")}
                  className="absolute right-3 top-24 z-10 w-9 h-9 rounded-full bg-black/45 border border-white/30 text-white flex items-center justify-center hover:bg-black/65"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
              <ForeignClubDetailPanel
                club={detailClub}
                lang={lang}
                showFullPageLink
                cta={
                  // 닫힌 지역은 폼에서 area 선택 자체가 안 된다 — ClubsClient.tsx와 동일 게이팅.
                  !isFlagAreaOpen(detailClub.area) ? (
                    <div className="mt-2 w-full py-3.5 rounded-xl bg-card border border-amber-500/30 text-brand-amber font-black text-[15px] text-center">
                      🚀 {t(
                        "준비중이에요",
                        "Coming soon to NightFlow",
                        "NightFlowで近日開始",
                        "即将上线 NightFlow",
                      )}
                    </div>
                  ) : !isBookable(detailClub) ? (
                    // 지역은 열려 있어도 담당 MD·주대(club_menu_items)가 없으면 폼까지
                    // 가도 예약이 성립하지 않는다 — 예전엔 이 체크가 없어서 has_md/has_menu가
                    // false인 클럽도 예약 버튼이 그냥 활성화됐다(2026-09-06).
                    // 같은 지역에 예약 가능한 곳이 있으면 막다른 "준비중" 대신 그 목록으로(2026-09-26).
                    lang !== "ko" && clubs.some((c) => c.area === detailClub.area && isBookable(c)) ? (
                      <SeeBookableSheetButton
                        lang={lang}
                        href={bookableListHref(lang, detailClub.area)}
                        onClick={() => {
                          trackForeignEvent("foreign_see_bookable_click", { source: "home", area: detailClub.area, club_id: detailClub.id });
                          closeDetail();
                        }}
                      />
                    ) : (
                      <div className="mt-2 w-full py-3.5 rounded-xl bg-card border border-border text-muted-foreground font-black text-[15px] text-center">
                        {t("예약 준비중", "Booking coming soon", "予約準備中", "预订即将开放", "預訂即將開放")}
                      </div>
                    )
                  ) : (
                    <div className="flex gap-2 mt-2">
                      <Link rel="nofollow"
                        href={buildFlagHref(lang, detailClub.area, detailClub.id)}
                        onClick={() => {
                          // 회원가입 후 깃발 폼에서 원래 클릭한 클럽을 프리셀렉트 — ClubsClient와 동일 패턴.
                          if (typeof window !== "undefined") {
                            try {
                              sessionStorage.setItem(
                                "nightflow_book_intent",
                                JSON.stringify({
                                  club_id: detailClub.id,
                                  club_name: detailClub.name,
                                  area: detailClub.area,
                                  lang,
                                  savedAt: Date.now(),
                                })
                              );
                            } catch { /* noop */ }
                          }
                          if (lang !== "ko") {
                            trackForeignEvent("foreign_book_at_club_click", {
                              area: detailClub.area,
                              club_id: detailClub.id,
                              club_name: detailClub.name,
                            });
                          }
                          closeDetail();
                        }}
                        className="flex-1 flex items-center justify-center gap-1.5 py-3.5 rounded-xl bg-amber-500 text-black font-black text-[15px] hover:bg-amber-400 transition-colors"
                      >
                        {bookAtClubLabel(displayClubName(detailClub))}
                      </Link>
                    </div>
                  )
                }
              />
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* 문의하기(2026-10-02, 운영자 요청) — 예약 폼 2단계와 같은 WhatsApp·Instagram·Email 아이콘 버튼.
          2026-10-25 운영자 요청으로 Night Activities 바로 위로 올림(전 언어 같은 자리). */}
      <ContactCard lang={lang} />

      {/* Plan your Memory(2026-10-01) — 부산 클럽 줄 바로 아래(사용자 지정). 영어판만 있어 en에서만. */}
      {lang === "en" && <PlanMemoryHomeSection />}

      {/* 한국인이 지금 올린 깃발 = 소셜 프루프 (캐러셀) — 클럽 목록 바로 아래, 지역 버튼 바로 위 */}
      {flags.length > 0 && (
        <div className="space-y-3">
          <div className="px-4">
            <p className="text-[14px] font-black text-foreground">{tr("🇰🇷 Koreans are doing it right now")}</p>
            <p className="text-[12px] text-muted-foreground mt-0.5">{tr("Live requests from people in Seoul")}</p>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 snap-x snap-mandatory">
            {flags.map((f) => <FlagCarouselCard key={f.id} flag={f} />)}
          </div>
        </div>
      )}

      {/* 지역 버튼 → 해당 지역 깃발 등록 바로 */}
      <div className="px-4 space-y-2.5">
        <p className="text-center text-[13px] font-bold text-foreground/80">{tr("Which area do you want?")}</p>
        <div className="grid grid-cols-2 gap-3">
          {REGIONS.map((r) =>
            !isFlagAreaOpen(r.ko) ? (
              // 닫힌 지역: 준비중(선택 불가). 홈에서도 노출하되 등록 유도 안 함.
              <div
                key={r.ko}
                aria-disabled
                className="relative flex items-center justify-center py-4 rounded-2xl bg-card border border-border opacity-50 cursor-not-allowed"
              >
                <span className="text-[16px] font-black">{areaLabel(r.ko, lang)}</span>
                <span className="absolute top-1.5 right-2.5 text-[10px] font-bold text-brand-amber dark:text-brand-amber/80">
                  {tr("Soon")}
                </span>
              </div>
            ) : (
              <Link rel="nofollow"
                key={r.ko}
                href={`/flags/new?lang=${lang}&area=${encodeURIComponent(r.ko)}`}
                className="flex items-center justify-center py-4 rounded-2xl bg-card border border-border hover:border-amber-500/50 active:scale-[0.98] transition-all"
              >
                <span className="text-[16px] font-black">{areaLabel(r.ko, lang)}</span>
              </Link>
            )
          )}
          {/* 서울 어디든: 가장 많은 오퍼 */}
          <Link rel="nofollow"
            href={`/flags/new?lang=${lang}&area=${encodeURIComponent("서울 어디든")}`}
            className="flex items-center justify-center py-4 rounded-2xl bg-card border border-border hover:border-amber-500/50 active:scale-[0.98] transition-all"
          >
            <span className="text-[16px] font-black">{areaLabel("서울 어디든", lang)}</span>
          </Link>
        </div>
        <Link rel="nofollow"
          ref={bookCtaRef}
          href={`/flags/new?lang=${lang}`}
          className="block w-full mt-1 py-3.5 rounded-full bg-amber-500 text-black font-black text-[14px] text-center hover:bg-amber-400 active:scale-[0.98] transition-all"
        >
          {tr("Book Korean Clubs")}
        </Link>
      </div>
    </div>
  );
}

// ── 히어로 (외국인 홈 첫 화면) ──────────────────────────────────────────────
// 가격 앵커는 사이트가 이미 공개한 값(가이드·FAQ): 홍대·이태원 ₩500k, 강남 ₩1.4M.
// 환산은 useKrwRates(주간 스냅샷) — 언어별 기본 통화(resolveCurrency).
// Entry(입장만)는 뺐다(2026-09-09 사용자 결정) — 나플이 잡아주는 건 테이블이다.
//
// 두 카드는 등급 차이가 아니라 지역 차이다(2026-09-15). 예전엔 "Table / VIP"로 나눠
// 놓아서 외국인이 "일반석이 $373?"로 읽고 비싸다고 느꼈다 — 실제로는 둘 다 보틀 포함
// VIP 테이블이고 강남이 2배일 뿐. 라벨을 둘 다 VIP로, 구분은 지역으로 바꿨다.
// 인당 환산은 시도했다가 뺐다(2026-09-15) — 인원수 가정 근거를 화면에 못 적어 노이즈였다.
const PRICE_ANCHORS = [
  { key: "hongdae", won: 500000 },
  { key: "gangnam", won: 1400000 },
] as const;

function timeAgo(iso: string, t: ReturnType<typeof makeT>): string {
  const ms = Date.now() - new Date(iso).getTime();
  const h = Math.floor(ms / 3600000);
  if (h < 1) return t("방금", "just now", "たった今", "刚刚", "剛剛");
  if (h < 24) return t(`${h}시간 전`, `${h}h ago`, `${h}時間前`, `${h}小时前`, `${h}小時前`);
  const d = Math.floor(h / 24);
  if (d < 7) return t(`${d}일 전`, `${d}d ago`, `${d}日前`, `${d}天前`, `${d}天前`);
  return t("최근", "recently", "最近", "最近", "最近");
}

function HeroSection({
  clubCount,
  openRequestCount,
  recentBookings,
  bookCtaRef,
}: {
  clubCount: number;
  openRequestCount: number | null;
  recentBookings: RecentBooking[];
  /** 하단 sticky CTA는 이 버튼이 화면 밖일 때만 뜬다(FlagsTab의 IntersectionObserver). */
  bookCtaRef?: React.RefObject<HTMLAnchorElement | null>;
}) {
  const { lang, t, tr } = useTr();
  const fx = useKrwRates();
  const currency = resolveCurrency(null, lang);
  const wonShort = (won: number) => (won >= 1000000 ? `₩${won / 1000000}M` : `₩${won / 1000}k`);
  const localOf = (won: number) => (currency ? krwTo(won, currency, fx.rates) : null);
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  // 제목 = 지역, 부제 = 원화 + 보틀 포함. 둘 다 VIP 테이블이라 공통 라벨은 카드 밖 상단에 한 번만.
  const anchorLabel: Record<(typeof PRICE_ANCHORS)[number]["key"], { title: string; sub: string }> = {
    hongdae: { title: t("홍대 · 이태원", "Hongdae · Itaewon", "弘大・梨泰院", "弘大·梨泰院", "弘大·梨泰院"), sub: t("₩500k · 보틀 포함", "₩500k · bottle included", "₩500k · ボトル込み", "₩500k · 含酒", "₩500k · 含酒") },
    gangnam: { title: t("강남", "Gangnam", "江南", "江南", "江南"), sub: t("₩1.4M · 보틀 포함", "₩1.4M · bottle included", "₩1.4M · ボトル込み", "₩1.4M · 含酒", "₩1.4M · 含酒") },
  };

  return (
    <div className="lg:max-w-[640px]">
      <div className="px-5 pt-2.5 pb-3 space-y-1">
        {/* 개편 전 히어로 문구 복구(2026-09-14, 운영자 요청). 번역은 i18n-dict에 그대로 남아 있다. */}
        <p className="text-[13px] font-extrabold text-brand-amber">
          {tr("Looking for a VIP night in Korea's clubs?")}
        </p>
        {/* 헤드라인은 한 문장만, 부제 없음(2026-09-14). "바가지 없이·실가격·현장결제·수수료 0"은
            바로 아래 가격 카드·확정가 안내·배지 4개가 전부 다시 말한다. */}
        <h1 className="text-[26px] font-black leading-[1.16] tracking-tight break-keep">
          {t(
            "한국 최고의 클럽 예약.",
            "Book Korea's best clubs.",
            "韓国の人気クラブを予約。",
            "预订韩国最好的夜店。",
            "預訂韓國最好的夜店。"
          )}
        </h1>
      </div>

      {/* 가격 앵커 — "Real price"가 배지였는데 랜딩에 가격이 하나도 없었다.
          카드 제목은 지역. 카드 위 "VIP table" 라벨은 뺐다(2026-10-01 사용자 지시).
          인당 환산은 뺐다(2026-09-15) — 인원수 가정 근거를 화면에 못 적어서 노이즈였다. */}
      <div className="px-4">
        <div className="grid grid-cols-2 gap-2">
          {PRICE_ANCHORS.map((a) => {
            const local = localOf(a.won);
            return (
              <div key={a.key} className="rounded-2xl bg-card border border-border p-3 space-y-1">
                <p className="text-[11px] font-bold text-muted-foreground">{anchorLabel[a.key].title}</p>
                <p className="text-[16px] font-black leading-tight tabular-nums">
                  {(() => { const m = local ?? wonShort(a.won); return t(`${m}~`, `from ${m}`, `${m}〜`, `${m} 起`, `${m} 起`); })()}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">{anchorLabel[a.key].sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 예전 "200% 환불" 줄(2026-10-04 삭제, 운영자 결정) — 카드 부가세·추가 주문·정원 초과까지 분쟁이 생겨
          MD가 외국인 요청을 피하게 된다는 검토. 지킬 수 있는 사실(확정가를 미리 서면으로)만 쓴다. */}
      <div className="px-4 pt-3 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-money shrink-0" />
        <p className="text-[14px] font-black text-money leading-tight">
          {t("금액은 당일 전에 예약 확인서로 정해드려요.", "Your price is confirmed in writing before the night.", "料金は当日前に書面で確定します。", "当晚之前就书面确认好价格。", "當晚之前就用書面把價格講好。")}
        </p>
      </div>

      {/* 예약 버튼은 2026-09-14부터 하단 sticky(상시 노출, "주말 조기 마감" 줄 포함) 하나로 통일.
          19+ 안내는 페이지 맨 아래 것만 남긴다(여기 혼자 남으니 빈 줄만 차지했다).
          보조 WhatsApp은 번호가 설정된 경우만. */}
      {whatsapp && (
        <div className="px-4 pt-4">
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 h-12 rounded-full border border-green-500/60 text-money font-extrabold text-[14px] hover:bg-green-500/10 active:scale-[0.98] transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            {t("WhatsApp으로 문의", "Chat on WhatsApp", "WhatsApp で相談", "WhatsApp 咨询", "WhatsApp 諮詢")}
          </a>
        </div>
      )}

      {/* 신뢰 배지 4개 — 상시 노출.
          "N clubs"·"Real menus"는 재고 자랑이라 뺐다(2026-09-23). 낯선 나라에서 ₩100만을 거는
          사람이 듣고 싶은 건 "뭘 안 해도 되나"다 — 카드 등록 없음(Model B, 결제 중개 없음)과
          회원가입 없음(외국인 트랙 OTP 우회)은 둘 다 사실이고 마찰 제거라 종류가 다르다. */}
      <div className="px-4 pt-4">
        <div className="grid grid-cols-4 gap-1.5">
          {[
            t("수수료 0", "Zero fee", "手数料ゼロ", "零手续费", "零手續費"),
            t("카드 등록 없음", "No card needed", "カード登録なし", "无需绑卡", "無需綁卡"),
            t("회원가입 없음", "No signup", "会員登録なし", "无需注册", "無需註冊"),
            t("현장 결제", "Pay at club", "現地払い", "到店付款", "到店付款"),
          ].map((b) => (
            <div key={b} className="flex flex-col items-center gap-1 rounded-xl bg-card border border-border px-1 py-2.5">
              <Check className="w-4 h-4 text-money" strokeWidth={3} />
              <span className="text-[11.5px] font-extrabold text-center leading-tight">{b}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 누적 결제액 — 위 4칸(80 clubs·Real menus·Zero fee·Pay at club)은 전부 "우리 주장"이고
          이건 손님이 실제로 한 행동. 낯선 나라에서 ₩100만을 거는 사람에게 "나 말고 다른 사람도
          했나"의 답. "클럽에서" 결제했다는 게 핵심 — 예약금 없음·클럽 현장 결제 약속과 맞물린다.
          통화는 가격 앵커와 같은 규칙: 뷰어 통화 우선, 없으면 ₩. 히어로에 안 올리고 여기 두는 건
          첫 화면이 숫자 자랑이 되면 안 돼서(광고 랜딩 때 정한 톤). */}
      {(() => {
        const won = GUEST_SPEND_AT_CLUBS_KRW;
        const m = localOf(won) ?? wonShort(won);
        const showWon = localOf(won) != null;
        return (
          <div className="px-4 pt-5">
            <div className="rounded-xl bg-card border border-border px-3 py-3 flex items-baseline gap-2 flex-wrap">
              <span className="text-[18px] font-black tabular-nums leading-none">{m}+</span>
              <span className="text-[13px] text-muted-foreground leading-snug">
                {t("지금까지 나플 손님이 클럽에서 결제한 금액", "spent at clubs by NightFlow guests so far", "NightFlowのゲストがこれまでクラブで支払った金額", "NightFlow 客人至今在夜店的实际消费", "NightFlow 客人至今在夜店的實際消費")}
                {showWon && <span className="ml-1 tabular-nums">({wonShort(won)}+)</span>}
              </span>
            </div>
          </div>
        );
      })()}

      {/* "Recent bookings" 카드 노출 제거(2026-09-23) — recentBookings prop·fetch는 그대로 두고
          렌더만 뺐다. 진행 중 요청 수(openRequestCount) 소셜프루프는 유지. */}
      {!recentBookings.length && !!openRequestCount ? (
        <p className="px-4 pt-4 text-center text-[13px]">
          <span className="font-bold text-amber-500 tabular-nums">{openRequestCount}</span>{" "}
          {t("건의 요청이 진행 중", "requests on-going right now", "件のリクエストが進行中", "个请求正在进行中", "個請求正在進行中")}
        </p>
      ) : null}
    </div>
  );
}

// ── Flags 탭 ─────────────────────────────────────────────────────
function FlagsTab({
  flags,
  clubs,
  openRequestCount = null,
  recentBookings = [],
}: {
  flags: FlagItem[];
  clubs: ClubItem[];
  openRequestCount?: number | null;
  recentBookings?: RecentBooking[];
}) {
  const { lang, tr } = useTr();
  // Sticky "Book Korean Clubs" CTA: 원본 CTA(RegionSection 하단)가 화면 밖일 때만 표시.
  // 2026-09-14: 상시 노출로 전환(운영자 결정). 예전엔 히어로 CTA가 화면 밖일 때만
  // IntersectionObserver로 띄웠는데, "주말 조기 마감" 줄을 히어로가 아니라 이 sticky 한 곳에만
  // 두기로 해서 첫 화면부터 보여야 한다. 히어로 버튼과 잠깐 겹치는 건 감수.
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const bookCtaRef = useRef<HTMLAnchorElement>(null);
  const showStickyCta = true;

  return (
    <div ref={scrollContainerRef} className="flex-1 overflow-y-auto relative">
      {/* 데스크톱 폭 제한 — 모바일에선 클래스가 비어 기존 레이아웃 그대로. */}
      <div className="lg:px-6 lg:pt-4">
      {/* 히어로 — CTA·가격 앵커·200% 보장·신뢰 배지를 첫 화면에 둔다(2026-09-09).
          예전엔 제목 두 줄 + 접힌 "How it works?"뿐이라 랜딩 세션 83%가 아무것도
          안 누르고 나갔고, 첫 CTA는 클럽 브라우저를 다 지나야 나왔다. */}
      <HeroSection clubCount={clubs.length} openRequestCount={openRequestCount} recentBookings={recentBookings} bookCtaRef={bookCtaRef} />


      {/* 지역 섹션 (강남/홍대 소개 + 클럽 리스트 + 지역 버튼 + 한국인 소셜프루프 캐러셀) */}
      {clubs.length > 0 && <RegionSection clubs={clubs} flags={flags} />}


      {/* Safety tips */}
      <div className="px-4 pb-6 space-y-3">
        <p className="text-[13px] font-black text-foreground/80 uppercase tracking-widest">{tr("Know before you go")}</p>
        <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
        {[
          {
            title: "🚩 Common scams to watch for",
            items: [
              '"Free entry" traps — lured in free, then blocked until you pay huge fees.',
              "Hidden prices — no menu; foreigners charged several times the real price.",
              'Fake promoters — DMs offering "reservations," pocketing far more than real price.',
            ],
          },
          {
            title: "🛡️ How to protect yourself",
            items: [
              "Don't follow street touts handing out \"free entry\" cards.",
              "Always check a printed price menu. Pay upfront, per order.",
              "Police — 112 · Tourist Complaint Center — 1330 (English OK).",
            ],
          },
        ].map((t) => (
          <details key={t.title} className="group rounded-2xl bg-card border border-border overflow-hidden">
            <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none select-none">
              <span className="font-bold text-[14px]">{tr(t.title)}</span>
              <span className="text-muted-foreground group-open:rotate-180 transition-transform text-[12px]">▾</span>
            </summary>
            <div className="px-4 pb-4 space-y-2">
              {t.items.map((it, i) => (
                <p key={i} className="text-[12px] text-muted-foreground leading-relaxed">• {tr(it)}</p>
              ))}
            </div>
          </details>
        ))}
        </div>
      </div>

      {/* 숙소 — "Know before you go"(How to protect yourself) 바로 아래(2026-10-22 운영자 결정).
          지역 미지정이면 검색 카드 한 장뿐이라, 밤 거점인 홍대 큐레이션 숙소를 보여준다. */}
      <div className="px-4 pb-5">
        <AgodaStrip
          lang={lang}
          placement="foreign_home"
          
          showFilters={false}
        />
      </div>

      {/* 가이드 인덱스 — 외국인이 실제로 불안해하는 것들(비용·복장·입장거부·혼자오기)에
          답하는 페이지로 보내는 진입점. SEO 내부링크(거미줄) 역할도 겸한다.
          6장 모두 en/ja/zh/zh-tw 네 언어에 실재하는 페이지로만 연결. */}
      <GuideIndex />

      {/* 영어 블로그(2026-10-04) — 모바일엔 사이드바가 없어 홈에서 들어가는 길. 영어판만 있음 */}
      {lang === "en" && (
        <div className="px-4 pb-6 -mt-2">
          <Link
            href="/en/blog"
            data-nf-track="home_blog_link"
            className="flex items-center justify-between rounded-2xl bg-card border border-border px-4 py-3.5 hover:border-foreground/30 transition-colors"
          >
            <span className="text-[14px] font-bold">More guides: where to stay, going out solo, Busan nights</span>
            <span className="text-muted-foreground">→</span>
          </Link>
        </div>
      )}

      {/* 앱 다운로드 CTA (플랫폼 자동 감지: iPhone→App Store / Android→Play) */}
      <ForeignAppCta lang={lang} />

      {/* 19+ 안내 — 하단 CTA 버튼은 상단 amber CTA와 중복이라 제거 */}
      <div className="px-4 pb-6">
        <p className="text-center text-[11px] text-muted-foreground leading-relaxed">
          {tr("19+ only · Bring your passport to the venue.")}
        </p>
      </div>

      {/* 푸터 — 언어 전환 + 약관 링크 + 사업자 정보 (법적 필수) */}
      <footer className="px-4 pt-5 pb-10 border-t border-border space-y-4">
        <div className="flex justify-center">
          <LangSwitcher />
        </div>
        <nav className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
          <Link href={`/terms?lang=${lang}`} className="hover:text-foreground transition-colors">{tr("Terms")}</Link>
          <Link href={`/privacy?lang=${lang}`} className="hover:text-foreground transition-colors">{tr("Privacy")}</Link>
          <a href="https://www.instagram.com/nightflow.kr" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">{tr("Contact")}</a>
          {/* 계정 삭제 — 외국어 트랙은 Header/BottomNav가 숨겨져 있어(=(main)/layout.tsx)
              햄버거 메뉴로 갈 수 없다. 여기가 유일한 진입점이므로 제거 금지.
              App Store 심사 Guideline 5.1.1(v) 필수 요건. */}
          <Link href={`/profile/delete?lang=${lang}`} className="hover:text-foreground transition-colors">{tr("Delete Account")}</Link>
        </nav>
        <BusinessInfo lang={lang} />
      </footer>

      </div>

      {/* Sticky "Book Korean Clubs" CTA — 원본 CTA(RegionSection 하단)가 화면 밖일 때만 표시.
          스크롤 컨테이너 하단에 sticky 배치. IntersectionObserver로 원본 가시성 감지. */}
      <div
        aria-hidden={!showStickyCta}
        data-nf-bottom-bar={showStickyCta ? "" : undefined}
        className={`sticky bottom-4 px-4 pointer-events-none z-20 transition-all duration-300 lg:hidden ${
          showStickyCta
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-3"
        }`}
      >
        {/* 소셜프루프는 위(헤드라인 아래)로 옮겼다 — 여기 또 두면 스크롤할 때마다
            같은 문구가 반복돼 신뢰 문구가 아니라 소음이 된다. */}
        <UrgencyLine lang={lang} chip className="mb-1.5" />
        <Link rel="nofollow"
          href={`/flags/new?lang=${lang}`}
          onClick={() => trackForeignEvent("foreign_book_at_club_click", { area: "hero", source: "sticky" })}
          tabIndex={showStickyCta ? 0 : -1}
          className={`block w-full py-3.5 rounded-full bg-amber-500 text-black font-black text-[14px] text-center hover:bg-amber-400 active:scale-[0.98] transition-all shadow-2xl shadow-amber-500/30 ${
            showStickyCta ? "pointer-events-auto" : ""
          }`}
        >
          {tr("Book Korean Clubs")}
        </Link>
      </div>
    </div>
  );
}

// ── Map 탭 ───────────────────────────────────────────────────────
function MapTab() {
  const { lang, t, tr } = useTr();
  return (
    <div className="flex flex-col items-center justify-center h-full gap-6 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
        <Map className="w-8 h-8 text-blue-400" />
      </div>
      <div className="space-y-2">
        <h3 className="text-[18px] font-black">{tr("Seoul Club Map")}</h3>
        <p className="text-[13px] text-muted-foreground leading-relaxed">
          {t("이태원·홍대·강남·부산 클럽 둘러보기.", "Browse clubs in Itaewon, Hongdae, Gangnam and Busan.", "梨泰院・弘大・江南・釜山のクラブを見る。", "浏览梨泰院、弘大、江南、釜山的夜店。", "瀏覽梨泰院、弘大、江南、釜山的夜店。")}<br />
          {tr("See menus, ratings, and opening hours.")}
        </p>
      </div>
      <div className="w-full space-y-3">
        <Link
          href={`/${lang}/clubs`}
          className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-[15px] hover:opacity-90 transition-colors"
        >
          {tr("🗺️ Open club map")}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: "Itaewon", emoji: "🌏" },
            { label: "Hongdae", emoji: "🎧" },
            { label: "Gangnam", emoji: "🍾" },
            { label: "Busan", emoji: "🌊" },
          ].map((area) => (
            <div key={area.label} className="rounded-xl bg-card border border-border p-3 text-center">
              <p className="text-xl mb-1">{area.emoji}</p>
              <p className="text-[12px] font-bold text-foreground">{tr(area.label)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────
export function EnHomeClient({
  flags,
  clubs = [],
  initialLang = "en",
  openRequestCount = null,
  recentBookings = [],
}: {
  flags: FlagItem[];
  clubs?: ClubItem[];
  /** 서버에서 확정한 언어. Context로 하위 컴포넌트에 즉시 주입 → 첫 프레임 flash 제거. */
  initialLang?: Lang;
  /** count_open_foreign_requests() 결과. null이면 신뢰 문구 자체를 숨긴다(0을 보여주지 않음). */
  openRequestCount?: number | null;
  /** recent_foreign_bookings() 결과(Migration 664) — 히어로 소셜프루프. */
  recentBookings?: RecentBooking[];
}) {
  return (
    <LangContext.Provider value={initialLang}>
      <EnHomeInner flags={flags} clubs={clubs} openRequestCount={openRequestCount} recentBookings={recentBookings} />
    </LangContext.Provider>
  );
}

function EnHomeInner({
  flags,
  clubs = [],
  openRequestCount = null,
  recentBookings = [],
}: {
  flags: FlagItem[];
  clubs?: ClubItem[];
  openRequestCount?: number | null;
  recentBookings?: RecentBooking[];
}) {
  const [tab, setTab] = useState<Tab>("flags");
  const { lang, tr } = useTr();

  // 외국어 홈 진입 계측. 이게 없어서 /en·/ja·/zh 착지 후 아무것도 안 누르고 나간 유저는
  // user_events에 한 줄도 안 남았고(광고 클릭 60 vs 기록 20), 상단 이탈을 아예 못 보고 있었음.
  // Admin 인사이트에는 en_home_view/ja_home_view/zh_home_view 라벨이 이미 있는데 발동부만 비어 있었다.
  useEffect(() => {
    const key = lang === "zh-tw" ? "zh_tw" : lang;
    trackForeignEvent(`${key}_home_view` as Parameters<typeof trackForeignEvent>[0], { lang });
  }, [lang]);

  // 다른 페이지(SEO·클럽·폼)의 좌측 레일에서 넘어올 때 ?tab= 로 탭을 지정한다.
  // 그 페이지들은 탭 state를 공유할 수 없어 홈으로 보낸 뒤 여기서 열어준다.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (q === "my" || q === "qa" || q === "map") setTab(q);
  }, []);

  const tabs: { code: Tab; label: string; icon: React.ReactNode }[] = [
    { code: "flags", label: tr("Home"),  icon: <Home className="w-4 h-4" /> },
    { code: "my",    label: tr("My"),    icon: <User className="w-4 h-4" /> },
    { code: "qa",    label: tr("Q&A"),   icon: <HelpCircle className="w-4 h-4" /> },
    { code: "map",   label: tr("Map"),   icon: <Map className="w-4 h-4" /> },
  ];

  return (
    <div className="lg:flex lg:h-screen bg-background text-foreground">
      <ForeignSidebar
        lang={lang}
        activeKey={tab === "flags" ? "home" : tab}
        onSelect={(k: ForeignNavKey) => setTab(k === "home" ? "flags" : k)}
        navLabels={{ home: tr("Home"), my: tr("My"), qa: tr("Q&A"), map: tr("Map") }}
      />
      <div className="flex flex-col h-screen bg-background text-foreground max-w-lg mx-auto lg:max-w-none lg:mx-0 lg:flex-1 lg:min-w-0">
      {/* 헤더 */}
      <header className="shrink-0 px-4 pt-3 pb-2 flex items-center justify-between border-b border-border lg:px-8 lg:pt-5 lg:pb-4">
        {/* 데스크톱에선 로고·뒤로가기를 사이드바가 대신한다. 찜 진입점만 남긴다. */}
        <div className="lg:hidden">
        {tab === "flags" ? (
          <span className="text-[17px] font-black tracking-tight">NightFlow</span>
        ) : (
          <button
            onClick={() => setTab("flags")}
            className="flex items-center gap-1 -ml-1 px-2 py-1.5 rounded-lg text-foreground hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="text-[15px] font-black">NightFlow</span>
          </button>
        )}
        </div>
        {lang === "en" && tab === "flags" && <SiteTabsInline active="clubs" />}
        {/* 우측: 로그인/계정 — 데스크톱에서도 보이도록 lg:hidden 밖에 둔다.
            shrink-0로 좁은 폭에서 버튼이 눌려 잘리는 것을 막는다. */}
        <div className="ml-auto shrink-0 pl-3">
          <HeaderAuthButton />
        </div>
      </header>

      {/* 상단 두 갈래 탭 Clubs | Activities(2026-10-01 사용자 선택). Activities 페이지가 영어판만 있어 en 홈에서만. */}
      {lang === "en" && tab === "flags" && <SiteTabs active="clubs" />}

      {/* 콘텐츠 */}
      {/* lg: 사이드바 오른쪽 영역이 초광폭 모니터에서 끝까지 늘어나지 않도록 가운데 정렬 + 최대폭.
          4개 탭(홈/내 요청/Q&A/지도)에 공통 적용된다. */}
      <div className="flex-1 overflow-hidden flex flex-col lg:w-full lg:max-w-[1100px] lg:mx-auto">
        {tab === "flags" && (
          <FlagsTab flags={flags} clubs={clubs} openRequestCount={openRequestCount} recentBookings={recentBookings} />
        )}
        {tab === "my" && <MyRequestsTab />}
        {tab === "qa" && <FaqTab contactLang={lang} />}
        {tab === "map" && <MapTab />}
      </div>

      {/* 하단 탭 바 */}
      {/* data-nf-bottom-bar: 떠 있는 문의 버튼(ContactLauncher)이 이 위로 자리 잡게 하는 표식 */}
      <nav data-nf-bottom-bar="" className="shrink-0 border-t border-border bg-background grid grid-cols-4 lg:hidden">
        {tabs.map(({ code, label, icon }) => (
          <button
            key={code}
            onClick={() => setTab(code)}
            className={`flex flex-col items-center gap-1 py-3 text-[10px] font-bold transition-colors ${
              tab === code ? "text-foreground" : "text-muted-foreground hover:text-muted-foreground"
            }`}
          >
            <span className={tab === code ? "text-foreground" : "text-muted-foreground"}>{icon}</span>
            {label}
          </button>
        ))}
      </nav>
      </div>
    </div>
  );
}
