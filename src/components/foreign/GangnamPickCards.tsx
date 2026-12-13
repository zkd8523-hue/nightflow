"use client";

import Link from "next/link";
import { trackForeignEvent } from "@/lib/analytics/events";
import { clubFloor } from "@/lib/clubs/tablePricing";
import { clubSlug } from "@/lib/clubs/slug";
import { krwTo, langToCurrency, type KrwRates } from "@/lib/utils/currency";

// /{lang}/clubs/gangnam 맨 위 「음악으로 고르기」 카드 3장 (2026-12-14 사용자 A안 확정).
// 배경: 이 페이지는 "gangnam clubs" 검색 첫 화면인데 클럽 이름만 늘어서 있어 처음 온 외국인이 고를 기준이 없다.
// 위치: ClubsClient의 afterHowItWorks 자리(「How it works?」 아래, 정렬 버튼 위 — 사용자 지정 12-14). 페이지 최상단에 두면 사이드바·본문 밖으로 튀어나간다.
// 카드 = 클럽 상세로 가는 링크 하나. 예약 버튼은 상세 페이지 예약 카드 한 곳에만 둔다(CTA 늘리지 않기).
// 가격은 tablePricing 하한에서 계산 — 숫자를 문구에 박지 않는다.
// 인원은 안 적는다 — 안 맞는 사람이 「난 안 되나」 하고 빠진다(사용자 12-14).
// 클릭: foreign_club_card_click + source "gangnam_pick" (12/21쯤 확인).

type Lang = "en" | "ja" | "zh" | "zh-tw";
type Key = "ace" | "dm" | "lion";

const CLUBS: { key: Key; id: string; nameEn: string }[] = [
  { key: "ace", id: "35de296e-5fdc-435b-baf2-1c7c05538687", nameEn: "Club Ace" },
  { key: "dm", id: "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7", nameEn: "DM SEOUL" },
  { key: "lion", id: "d2f51061-2095-4732-a999-654a1ab98905", nameEn: "Lion Super Club" },
];

type CardCopy = { genre: string; days: string; line: string };
type Copy = {
  title: string;
  button: string;
  from: (won: string) => string;
  cards: Record<Key, CardCopy>;
};

const man = (n: number) => String(Math.round(n / 10_000));

const COPY: Record<Lang, Copy> = {
  en: {
    title: "Which Gangnam club?",
    button: "See tables",
    from: (w) => `${w}~`,
    cards: {
      ace: { genre: "EDM lovers", days: "Tue–Sun · from 23:00", line: "Biggest crowd in Gangnam" },
      dm: { genre: "Hip-hop lovers", days: "Fri–Sat · 23:00–05:30", line: "Cheapest table in Gangnam" },
      lion: { genre: "DJ lovers", days: "Thu–Sat", line: "DJ Mag Top 100 Clubs (#57)" },
    },
  },
  ja: {
    title: "江南、どのクラブにする？",
    button: "テーブルを見る",
    from: (w) => `${w}〜`,
    cards: {
      ace: { genre: "EDM好き", days: "火〜日・23時〜", line: "江南でいちばん人が多い" },
      dm: { genre: "ヒップホップ好き", days: "金・土・23時〜翌5時半", line: "江南でいちばん安いテーブル" },
      lion: { genre: "DJ好き", days: "木〜土", line: "DJ Mag Top 100 Clubs 57位" },
    },
  },
  zh: {
    title: "江南去哪家？",
    button: "查看卡座",
    from: (w) => `${w}起`,
    cards: {
      ace: { genre: "EDM爱好者", days: "周二至周日 · 23:00起", line: "江南人最多" },
      dm: { genre: "嘻哈爱好者", days: "周五、周六 · 23:00–05:30", line: "江南最便宜的卡座" },
      lion: { genre: "DJ爱好者", days: "周四至周六", line: "DJ Mag 百大夜店第57名" },
    },
  },
  "zh-tw": {
    title: "江南去哪間？",
    button: "查看包廂",
    from: (w) => `${w}起`,
    cards: {
      ace: { genre: "EDM愛好者", days: "週二至週日 · 23:00起", line: "江南人最多" },
      dm: { genre: "嘻哈愛好者", days: "週五、週六 · 23:00–05:30", line: "江南最便宜的包廂" },
      lion: { genre: "DJ愛好者", days: "週四至週六", line: "DJ Mag 百大夜店第57名" },
    },
  },
};

function priceLabel(n: number, lang: Lang): string {
  if (lang === "en") return `₩${n.toLocaleString("en-US")}`;
  const unit = lang === "ja" ? "万ウォン" : lang === "zh" ? "万韩元" : "萬韓元";
  return `${man(n)}${unit}`;
}

export function GangnamPickCards({ lang, rates }: { lang: Lang; rates?: KrwRates }) {
  const c = COPY[lang];
  const code = langToCurrency(lang);
  return (
    <section className="pt-1 pb-2">
      <h2 className="text-[15px] font-black text-foreground mb-3">{c.title}</h2>
      <div className="grid gap-2 lg:grid-cols-3">
        {CLUBS.map((club) => {
          const t = c.cards[club.key];
          const floor = clubFloor(club.id, "강남");
          // 1인당(n빵) 대신 손님 통화 환산 — 사용자 지시(12-14). 환율은 페이지의 getKrwRates 스냅샷.
          const fx = code ? krwTo(floor, code, rates) : null;
          return (
            <Link
              key={club.key}
              href={`/${lang}/clubs/gangnam/${clubSlug(club.nameEn)}`}
              onClick={() =>
                trackForeignEvent("foreign_club_card_click", {
                  area: "강남",
                  club_id: club.id,
                  club_name: club.nameEn,
                  source: "gangnam_pick",
                  lang,
                })
              }
              className="block rounded-2xl bg-card border border-border p-4 hover:border-foreground/30 transition-colors"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-black text-brand-amber">{t.genre}</span>
                <span className="text-[11.5px] text-muted-foreground">{t.days}</span>
              </div>
              <p className="mt-1 text-[16px] font-black text-foreground">{club.nameEn}</p>
              <p className="text-[12.5px] text-muted-foreground mb-3">{t.line}</p>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[18px] font-black text-foreground">{c.from(priceLabel(floor, lang))}</p>
                  {fx ? <p className="text-[12.5px] font-bold text-foreground/80 whitespace-nowrap">≈ {fx}</p> : null}
                </div>
                <span className="shrink-0 rounded-lg bg-amber-500 px-3 py-2 text-[12.5px] font-black text-black">
                  {c.button}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
