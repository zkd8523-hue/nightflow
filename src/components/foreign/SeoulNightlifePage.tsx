import Link from "next/link";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { createClient } from "@/lib/supabase/server";
import { fetchMenuClubIds, isBookable } from "@/lib/clubs/bookable";
import { bookingFloor, clubFloor, formatWon, wonCompact } from "@/lib/clubs/tablePricing";
import { clubSlug } from "@/lib/clubs/slug";

// /{lang}/seoul-nightlife 본문 — 「동네 비교」(2026-12-14 사용자 선택 A안, en → ja·zh·zh-tw 확장).
// 배경: "seoul nightlife" 25위권. 상위 가이드는 맨 위에서 취향을 고르게 하고 동네마다 실제 클럽·가격을 준다.
// 가격은 전부 tablePricing.ts 하한에서 가져온다 — 숫자를 문구에 박지 않는다.
// ⚠️ 각 페이지(route)에 `export const revalidate = 3600`이 있어야 클럽 목록이 갱신된다.

export type NightLang = "en" | "ja" | "zh" | "zh-tw";
type AreaKey = "hongdae" | "itaewon" | "gangnam";

const DM_SEOUL_ID = "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7";
const FLOOR: Record<AreaKey, number> = {
  hongdae: bookingFloor("홍대"),
  itaewon: bookingFloor("이태원"),
  gangnam: bookingFloor("강남"),
};
const DM_FLOOR = clubFloor(DM_SEOUL_ID, "강남");
const AREA_KO: Record<AreaKey, string> = { hongdae: "홍대", itaewon: "이태원", gangnam: "강남" };
// 강남 먼저(2026-12-14): 외국인 예약 성사 9건이 전부 강남 — 돈 되는 동네를 위로.
const ORDER: AreaKey[] = ["gangnam", "hongdae", "itaewon"];
// 강남 고정 순서(운영자 2026-12-04). 나머지는 지역 대표 → featured_rank → 리뷰 많은 순.
const PINNED: Partial<Record<AreaKey, string[]>> = { gangnam: ["Club Ace", "DM SEOUL", "Lion Super Club"] };

const YEAR = new Date().getFullYear();
const BORN = YEAR - 19;

type Copy = {
  h1: string;
  lead: string;
  pickTitle: string;
  chips: [string, string, string, string];
  compareTitle: string;
  rowVibe: string;
  rowWalkin: string;
  rowTable: string;
  areaName: Record<AreaKey, string>;
  vibe: Record<AreaKey, string>;
  walkin: Record<AreaKey, string>;
  tableNote: string;
  headline: Record<AreaKey, string>;
  body: Record<AreaKey, string>;
  facts: Record<AreaKey, string>;
  tableFrom: (won: string) => string;
  dmNote: (won: string) => string;
  allClubs: (area: string) => string;
  notClubTitle: string;
  notClub: { label: string; href: string }[];
  beforeTitle: string;
  before: { t: string; d: string; href: string }[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  cta: string;
  ctaNote: string;
  moreTitle: string;
  more: { label: string; href: string }[];
};

const COPY: Record<NightLang, Copy> = {
  en: {
    h1: "Seoul Nightlife 2026: Which Area, Which Club, What It Costs",
    lead: "Seoul nightlife is three different scenes in three neighborhoods. Pick the one that fits your night — prices below are checked against the clubs' own menus.",
    pickTitle: "What kind of night do you want?",
    chips: ["Big EDM rooms · tables", "Hip-hop · young crowd", "International · English OK", "Not clubbing · bars & food"],
    compareTitle: "Gangnam vs Hongdae vs Itaewon",
    rowVibe: "Vibe",
    rowWalkin: "Walk-in",
    rowTable: "Table from",
    areaName: { hongdae: "Hongdae", itaewon: "Itaewon", gangnam: "Gangnam" },
    vibe: { hongdae: "Young, hip-hop, K-pop", itaewon: "Global, English OK", gangnam: "Premium EDM" },
    walkin: { hongdae: "₩10–30K cover", itaewon: "₩30–40K cover", gangnam: "Strict door" },
    tableNote: `Table price is the minimum spend for the whole table, filled with bottles from the club's menu — not per person. DM SEOUL in Gangnam starts at ${formatWon(DM_FLOOR)}.`,
    headline: {
      hongdae: "Hongdae — young, loud, hip-hop",
      itaewon: "Itaewon — international, English OK",
      gangnam: "Gangnam — the look and the bottle",
    },
    body: {
      hongdae: "The university district. Hip-hop and K-pop, a crowd in their 20s, and the easiest door in Seoul — most clubs take walk-ins.",
      itaewon: "The most mixed crowd in Seoul — locals, expats and travelers. House, R&B and hip-hop, and staff who speak English.",
      gangnam: "Big EDM rooms, a polished crowd and table culture. The door is strict on dress, and a table is the surest way in on a busy night.",
    },
    facts: {
      hongdae: "Walk-in entry ₩10,000–30,000 · Busiest Fri–Sat",
      itaewon: "Walk-in entry ₩30,000–40,000 · Runs late into the morning",
      gangnam: "Strict door — no shorts or slides · Tables fill first on Fri–Sat",
    },
    tableFrom: (w) => `Table from ${w}`,
    dmNote: (w) => `DM SEOUL from ${w}`,
    allClubs: (a) => `All ${a} clubs and prices →`,
    notClubTitle: "Not clubbing? Bars, food and night views",
    notClub: [
      { label: "Night routes — Hongdae, Itaewon and more", href: "/en/night-activities/night-routes" },
      { label: "Night tours, food tours and shows", href: "/en/night-activities" },
      { label: "Room salon vs club — what you can actually book", href: "/en/room-salon-vs-club" },
    ],
    beforeTitle: "Before you go",
    before: [
      { t: "Age & ID", d: `19+ by Korean year (born ${BORN} or earlier). Physical passport.`, href: "/en/club-entry-rules" },
      { t: "Dress code", d: "Gangnam is strict; Hongdae and Itaewon are relaxed.", href: "/en/dress-code" },
      { t: "Opening hours", d: "Clubs fill up after 11:30 PM and run until morning.", href: "/en/club-hours" },
      { t: "Getting home", d: "Last trains, late taxis and the 1330 helpline.", href: "/en/night-activities/getting-around" },
    ],
    faqTitle: "Questions people ask",
    faq: [
      { q: "Where do foreigners party in Seoul?", a: "Itaewon has the most international crowd and the most English. Hongdae is the easiest walk-in scene and the cheapest. Gangnam is where the big EDM clubs and table service are." },
      { q: "Do I need a table, or can I just walk in?", a: "In Hongdae and Itaewon you can usually pay the cover and walk in. In Gangnam the door is stricter on busy nights, and a table is the surest way in. A table is never required." },
      { q: "How old do I have to be, and what ID do I need?", a: `Clubs are 19+ by Korean year: in ${YEAR} that means born ${BORN} or earlier. Bring your physical passport — photos and copies are usually refused.` },
      { q: "Can I book on the same day?", a: "Yes. Same-day requests work; Friday and Saturday tables fill first, so earlier in the day is better." },
    ],
    cta: "Book a table — free to request",
    ctaNote: "No deposit · pay the club on the night · same-day requests OK",
    moreTitle: "More guides",
    more: [
      { label: "Seoul club table prices, club by club →", href: "/en/vip-tables" },
      { label: "Entry, drinks and bottle prices →", href: "/en/club-prices" },
      { label: "K-pop clubs in Seoul →", href: "/en/kpop-clubs" },
      { label: "Hip-hop clubs in Seoul →", href: "/en/hiphop-clubs" },
      { label: "Seoul club FAQ →", href: "/en/faq" },
    ],
  },
  ja: {
    h1: "ソウルの夜遊び 2026：どのエリア、どのクラブ、いくらかかる？",
    lead: "ソウルの夜は3つのエリアでまったく別の顔を持っています。自分に合うエリアを選んでください — 料金は各クラブの実際のメニューで確認したものです。",
    pickTitle: "どんな夜にしたい？",
    chips: ["大箱EDM・テーブル", "ヒップホップ・若い客層", "国際的・英語OK", "クラブ以外・バーとごはん"],
    compareTitle: "江南 vs 弘大 vs 梨泰院",
    rowVibe: "雰囲気",
    rowWalkin: "当日入場",
    rowTable: "テーブル",
    areaName: { hongdae: "弘大", itaewon: "梨泰院", gangnam: "江南" },
    vibe: { hongdae: "若い・ヒップホップ・K-POP", itaewon: "国際的・英語OK", gangnam: "高級EDM" },
    walkin: { hongdae: "入場料₩10–30K", itaewon: "入場料₩30–40K", gangnam: "入口が厳しい" },
    tableNote: `テーブル料金は1卓あたりの最低消費額で、クラブのメニューからボトルを選んで満たします（一人あたりではありません）。江南のDM SEOULは${formatWon(DM_FLOOR)}から。`,
    headline: {
      hongdae: "弘大 — 若くて賑やか、ヒップホップ",
      itaewon: "梨泰院 — 国際的、英語OK",
      gangnam: "江南 — 見た目とボトルの街",
    },
    body: {
      hongdae: "大学街。ヒップホップとK-POP、20代中心の客層。ソウルで一番入りやすく、ほとんどのクラブは当日そのまま入れます。",
      itaewon: "ソウルで最も多国籍な客層 — 地元の人、在住外国人、旅行者が混ざります。ハウス、R&B、ヒップホップ。英語が通じるスタッフも多いです。",
      gangnam: "大箱のEDM、洗練された客層、テーブル文化。服装チェックが厳しく、混む夜はテーブル予約が一番確実な入り方です。",
    },
    facts: {
      hongdae: "当日入場 ₩10,000–30,000 · 金・土が一番混む",
      itaewon: "当日入場 ₩30,000–40,000 · 朝まで続く",
      gangnam: "入口が厳しい（短パン・サンダル不可） · 金・土はテーブルから埋まる",
    },
    tableFrom: (w) => `テーブル ${w}〜`,
    dmNote: (w) => `DM SEOULは${w}〜`,
    allClubs: (a) => `${a}のクラブと料金をすべて見る →`,
    notClubTitle: "クラブ以外の夜",
    notClub: [
      { label: "ルームサロンとクラブの違い — 実際に予約できるもの", href: "/ja/room-salon-vs-club" },
      { label: "江南の「ブッキングクラブ」とは", href: "/ja/gangnam-booking-club" },
    ],
    beforeTitle: "行く前に",
    before: [
      { t: "年齢と身分証", d: `韓国の年齢基準で19歳以上（${BORN}年生まれ以前）。パスポート原本が必要。`, href: "/ja/club-entry-rules" },
      { t: "ドレスコード", d: "江南は厳しめ、弘大・梨泰院はゆるめ。", href: "/ja/dress-code" },
      { t: "営業時間", d: "23時半ごろから混み始め、朝まで営業。", href: "/ja/club-hours" },
    ],
    faqTitle: "よくある質問",
    faq: [
      { q: "ソウルで外国人が遊ぶのはどこ？", a: "一番国際的で英語が通じやすいのは梨泰院。当日入場しやすく安いのは弘大。大箱EDMとテーブルサービスは江南です。" },
      { q: "テーブルは必要？そのまま入れる？", a: "弘大と梨泰院はたいてい入場料だけで入れます。江南は混む夜の入口が厳しく、テーブルが一番確実です。テーブルは必須ではありません。" },
      { q: "何歳から？身分証は？", a: `韓国の年齢基準で19歳以上：${YEAR}年は${BORN}年生まれ以前。パスポート原本を持参してください — 写真やコピーは断られることが多いです。` },
      { q: "当日予約はできる？", a: "できます。当日のリクエストも受け付けます。金・土はテーブルから先に埋まるので、早めの時間がおすすめです。" },
    ],
    cta: "テーブルを予約する — リクエスト無料",
    ctaNote: "前金なし · 当日クラブで支払い · 当日リクエストOK",
    moreTitle: "関連ガイド",
    more: [
      { label: "ソウル クラブ テーブル料金（クラブ別） →", href: "/ja/vip-tables" },
      { label: "入場料・ドリンク・ボトル料金 →", href: "/ja/club-prices" },
      { label: "ソウルK-POPクラブ →", href: "/ja/kpop-clubs" },
      { label: "ソウルクラブ FAQ →", href: "/ja/faq" },
    ],
  },
  zh: {
    h1: "首尔夜生活 2026：去哪个区、去哪家、花多少钱",
    lead: "首尔夜生活是三个街区、三种完全不同的玩法。选一个适合你的 — 下面的价格都按各夜店的真实酒单核对过。",
    pickTitle: "你想要什么样的夜晚？",
    chips: ["大场 EDM · 卡座", "嘻哈 · 年轻人", "国际化 · 英语OK", "不去夜店 · 酒吧和美食"],
    compareTitle: "江南 vs 弘大 vs 梨泰院",
    rowVibe: "氛围",
    rowWalkin: "直接入场",
    rowTable: "卡座",
    areaName: { hongdae: "弘大", itaewon: "梨泰院", gangnam: "江南" },
    vibe: { hongdae: "年轻、嘻哈、K-POP", itaewon: "国际化、英语OK", gangnam: "高端 EDM" },
    walkin: { hongdae: "门票 ₩10–30K", itaewon: "门票 ₩30–40K", gangnam: "门口严格" },
    tableNote: `卡座价格是整桌的最低消费，用夜店酒单上的酒水凑满 — 不是每人价格。江南的 DM SEOUL ${formatWon(DM_FLOOR)} 起。`,
    headline: {
      hongdae: "弘大 — 年轻、热闹、嘻哈",
      itaewon: "梨泰院 — 国际化、英语OK",
      gangnam: "江南 — 颜值与酒水",
    },
    body: {
      hongdae: "大学街。嘻哈和 K-POP，20 多岁的人群，是首尔最容易进的地方 — 大多数夜店可以直接入场。",
      itaewon: "首尔最国际化的人群 — 本地人、外籍居民和游客混在一起。House、R&B、嘻哈，店员大多会说英语。",
      gangnam: "大场 EDM、精致的人群和卡座文化。门口对穿着要求严格，热门夜晚订卡座是最稳的入场方式。",
    },
    facts: {
      hongdae: "直接入场 ₩10,000–30,000 · 周五、周六最热闹",
      itaewon: "直接入场 ₩30,000–40,000 · 一直玩到早上",
      gangnam: "门口严格（不能穿短裤、拖鞋） · 周五、周六卡座先满",
    },
    tableFrom: (w) => `卡座 ${w} 起`,
    dmNote: (w) => `DM SEOUL ${w} 起`,
    allClubs: (a) => `查看${a}全部夜店和价格 →`,
    notClubTitle: "不去夜店的夜晚",
    notClub: [
      { label: "房间沙龙 vs 夜店卡座 — 外国人实际能订什么", href: "/zh/room-salon-vs-club" },
      { label: "江南的 Booking 夜店是什么", href: "/zh/gangnam-booking-club" },
    ],
    beforeTitle: "出发前",
    before: [
      { t: "年龄和证件", d: `按韩国年份计算 19 岁以上（${BORN} 年及以前出生）。需要护照原件。`, href: "/zh/club-entry-rules" },
      { t: "着装", d: "江南严格，弘大和梨泰院比较随意。", href: "/zh/dress-code" },
      { t: "营业时间", d: "晚上 11 点半后开始热闹，营业到早上。", href: "/zh/club-hours" },
    ],
    faqTitle: "常见问题",
    faq: [
      { q: "外国人在首尔去哪里玩？", a: "梨泰院最国际化、英语最通。弘大最容易直接入场、也最便宜。大场 EDM 和卡座服务在江南。" },
      { q: "一定要订卡座吗？能直接进吗？", a: "弘大和梨泰院一般付门票就能进。江南热门夜晚门口更严格，订卡座最稳。卡座不是必须的。" },
      { q: "几岁可以进？要带什么证件？", a: `按韩国年份计算 19 岁以上：${YEAR} 年即 ${BORN} 年及以前出生。请带护照原件 — 照片和复印件通常不被接受。` },
      { q: "可以当天预订吗？", a: "可以。当天也能提交申请；周五、周六卡座先满，越早越好。" },
    ],
    cta: "预订卡座 — 免费申请",
    ctaNote: "无需订金 · 当晚直接付给夜店 · 可当天申请",
    moreTitle: "更多指南",
    more: [
      { label: "首尔夜店卡座价格（按夜店） →", href: "/zh/vip-tables" },
      { label: "门票、酒水和整瓶价格 →", href: "/zh/club-prices" },
      { label: "首尔 K-POP 夜店 →", href: "/zh/kpop-clubs" },
      { label: "首尔夜店 FAQ →", href: "/zh/faq" },
    ],
  },
  "zh-tw": {
    h1: "首爾夜生活 2026：去哪一區、去哪家、花多少錢",
    lead: "首爾夜生活是三個街區、三種完全不同的玩法。選一個適合你的 — 下面的價格都依各夜店的真實酒單核對過。",
    pickTitle: "你想要什麼樣的夜晚？",
    chips: ["大場 EDM · 包廂", "嘻哈 · 年輕人", "國際化 · 英語OK", "不去夜店 · 酒吧和美食"],
    compareTitle: "江南 vs 弘大 vs 梨泰院",
    rowVibe: "氛圍",
    rowWalkin: "直接入場",
    rowTable: "包廂",
    areaName: { hongdae: "弘大", itaewon: "梨泰院", gangnam: "江南" },
    vibe: { hongdae: "年輕、嘻哈、K-POP", itaewon: "國際化、英語OK", gangnam: "高端 EDM" },
    walkin: { hongdae: "門票 ₩10–30K", itaewon: "門票 ₩30–40K", gangnam: "門口嚴格" },
    tableNote: `包廂價格是整桌的最低消費，用夜店酒單上的酒水湊滿 — 不是每人價格。江南的 DM SEOUL ${formatWon(DM_FLOOR)} 起。`,
    headline: {
      hongdae: "弘大 — 年輕、熱鬧、嘻哈",
      itaewon: "梨泰院 — 國際化、英語OK",
      gangnam: "江南 — 顏值與酒水",
    },
    body: {
      hongdae: "大學街。嘻哈和 K-POP，20 多歲的人群，是首爾最容易進的地方 — 大多數夜店可以直接入場。",
      itaewon: "首爾最國際化的人群 — 本地人、外籍居民和旅客混在一起。House、R&B、嘻哈，店員大多會說英語。",
      gangnam: "大場 EDM、精緻的人群和包廂文化。門口對穿著要求嚴格，熱門夜晚訂包廂是最穩的入場方式。",
    },
    facts: {
      hongdae: "直接入場 ₩10,000–30,000 · 週五、週六最熱鬧",
      itaewon: "直接入場 ₩30,000–40,000 · 一路玩到早上",
      gangnam: "門口嚴格（不能穿短褲、拖鞋） · 週五、週六包廂先滿",
    },
    tableFrom: (w) => `包廂 ${w} 起`,
    dmNote: (w) => `DM SEOUL ${w} 起`,
    allClubs: (a) => `查看${a}全部夜店和價格 →`,
    notClubTitle: "不去夜店的夜晚",
    notClub: [
      { label: "韓國酒店 vs 夜店包廂 — 外國人實際能訂什麼", href: "/zh-tw/room-salon-vs-club" },
      { label: "江南的 Booking 夜店是什麼", href: "/zh-tw/gangnam-booking-club" },
    ],
    beforeTitle: "出發前",
    before: [
      { t: "年齡和證件", d: `依韓國年份計算 19 歲以上（${BORN} 年及以前出生）。需要護照正本。`, href: "/zh-tw/club-entry-rules" },
      { t: "服裝", d: "江南嚴格，弘大和梨泰院比較隨意。", href: "/zh-tw/dress-code" },
      { t: "營業時間", d: "晚上 11 點半後開始熱鬧，營業到早上。", href: "/zh-tw/club-hours" },
    ],
    faqTitle: "常見問題",
    faq: [
      { q: "外國人在首爾去哪裡玩？", a: "梨泰院最國際化、英語最通。弘大最容易直接入場、也最便宜。大場 EDM 和包廂服務在江南。" },
      { q: "一定要訂包廂嗎？能直接進嗎？", a: "弘大和梨泰院一般付門票就能進。江南熱門夜晚門口更嚴格，訂包廂最穩。包廂不是必須的。" },
      { q: "幾歲可以進？要帶什麼證件？", a: `依韓國年份計算 19 歲以上：${YEAR} 年即 ${BORN} 年及以前出生。請帶護照正本 — 照片和影本通常不被接受。` },
      { q: "可以當天預訂嗎？", a: "可以。當天也能提出申請；週五、週六包廂先滿，越早越好。" },
    ],
    cta: "預訂包廂 — 免費申請",
    ctaNote: "不需訂金 · 當晚直接付給夜店 · 可當天申請",
    moreTitle: "更多指南",
    more: [
      { label: "首爾夜店包廂價格（依夜店） →", href: "/zh-tw/vip-tables" },
      { label: "門票、酒水和整瓶價格 →", href: "/zh-tw/club-prices" },
      { label: "首爾 K-POP 夜店 →", href: "/zh-tw/kpop-clubs" },
      { label: "首爾夜店 FAQ →", href: "/zh-tw/faq" },
    ],
  },
};

const IN_LANGUAGE: Record<NightLang, string> = { en: "en-US", ja: "ja-JP", zh: "zh-CN", "zh-tw": "zh-TW" };
const BREADCRUMB: Record<NightLang, string> = { en: "Seoul Nightlife", ja: "ソウルナイトライフ", zh: "首尔夜生活", "zh-tw": "首爾夜生活" };

/** 각 언어 페이지의 title/description — metadata와 JSON-LD가 같은 문장을 쓴다. */
export function seoulNightlifeMeta(lang: NightLang): { title: string; description: string } {
  const h = wonCompact(FLOOR.hongdae, lang);
  const g = wonCompact(FLOOR.gangnam, lang);
  const d: Record<NightLang, string> = {
    en: `Hongdae, Itaewon or Gangnam? Seoul nightlife by district for foreign travelers — the vibe, real clubs you can book, walk-in entry and table prices (from ${h} in Hongdae, ${g} in Gangnam).`,
    ja: `弘大・梨泰院・江南、どこに行く？日本人旅行者向けにエリア別の雰囲気、予約できるクラブ、入場料とテーブル料金（弘大${h}〜、江南${g}〜）をまとめました。`,
    zh: `弘大、梨泰院还是江南？按街区整理首尔夜生活：氛围、可预订的夜店、门票和卡座价格（弘大${h}起，江南${g}起）。`,
    "zh-tw": `弘大、梨泰院還是江南？依街區整理首爾夜生活：氛圍、可預訂的夜店、門票和包廂價格（弘大${h}起，江南${g}起）。`,
  };
  return { title: COPY[lang].h1, description: d[lang] };
}

type ClubTile = { id: string; name: string; thumb: string | null; href: string };

// 예약 가능한 클럽만(폼과 같은 isBookable 기준). 실패하면 클럽 줄 없이 그린다 — 가이드가 DB 때문에 깨지면 안 된다.
async function fetchAreaClubs(lang: NightLang): Promise<Record<AreaKey, ClubTile[]>> {
  const out: Record<AreaKey, ClubTile[]> = { hongdae: [], itaewon: [], gangnam: [] };
  try {
    const supabase = await createClient();
    const [menuIds, { data }] = await Promise.all([
      fetchMenuClubIds(supabase),
      supabase
        .from("clubs")
        .select("id, name, name_en, area, thumbnail_url, area_pick, featured_rank, google_review_count, foreign_booking_agreed, partners:club_partners(md_id)")
        .is("deleted_at", null)
        .eq("is_test", false)
        .eq("hidden_from_guide", false)
        .in("area", ORDER.map((k) => AREA_KO[k])),
    ]);
    for (const key of ORDER) {
      const ko = AREA_KO[key];
      const pinned = PINNED[key] ?? [];
      const rank = (n: string) => (pinned.indexOf(n) < 0 ? 99 : pinned.indexOf(n));
      const rows = (data ?? [])
        .filter((c) => c.area === ko && c.name_en?.trim())
        .filter((c) =>
          isBookable({
            name: c.name,
            has_md: ((c.partners as { md_id: string }[] | null)?.length ?? 0) > 0,
            agreed: !!c.foreign_booking_agreed,
            has_menu: menuIds.has(c.id),
          })
        )
        // 하한이 지역 표시보다 높은 클럽(+82 ₩2.5M 등)은 "~부터" 문구와 어긋나므로 대표 3곳에서 뺀다.
        .filter((c) => clubFloor(c.id, ko) <= FLOOR[key])
        .sort((x, y) => {
          const p = rank(x.name_en!.trim()) - rank(y.name_en!.trim());
          if (p) return p;
          if (!!x.area_pick !== !!y.area_pick) return x.area_pick ? -1 : 1;
          const f = (x.featured_rank ?? 999) - (y.featured_rank ?? 999);
          if (f) return f;
          return (y.google_review_count ?? 0) - (x.google_review_count ?? 0);
        });
      out[key] = rows.slice(0, 3).map((c) => ({
        id: c.id,
        name: c.name_en!.trim(),
        thumb: c.thumbnail_url ?? null,
        href: `/${lang}/clubs/${key}/${clubSlug(c.name_en!)}`,
      }));
    }
  } catch {
    // 클럽 줄 없이 렌더
  }
  return out;
}

export async function SeoulNightlifePage({ lang }: { lang: NightLang }) {
  const c = COPY[lang];
  const { title, description } = seoulNightlifeMeta(lang);
  const clubs = await fetchAreaClubs(lang);
  const base = `https://nightflow.kr/${lang}`;
  const chipHref = ["#gangnam", "#hongdae", "#itaewon", "#not-clubbing"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: title,
        description,
        image: ["https://nightflow.kr/og-image-v2.png"],
        datePublished: "2026-01-01T00:00:00+09:00",
        dateModified: "2026-12-14T00:00:00+09:00",
        author: { "@type": "Organization", name: "NightFlow", url: base },
        publisher: { "@type": "Organization", name: "NightFlow", logo: { "@type": "ImageObject", url: "https://nightflow.kr/og-image-v2.png" } },
        mainEntityOfPage: { "@type": "WebPage", "@id": `${base}/seoul-nightlife` },
        inLanguage: IN_LANGUAGE[lang],
      },
      {
        "@type": "FAQPage",
        mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NightFlow", item: base },
          { "@type": "ListItem", position: 2, name: BREADCRUMB[lang], item: `${base}/seoul-nightlife` },
        ],
      },
    ],
  };

  const rows: { k: string; v: string[]; money?: boolean }[] = [
    { k: c.rowVibe, v: ORDER.map((a) => c.vibe[a]) },
    { k: c.rowWalkin, v: ORDER.map((a) => c.walkin[a]) },
    { k: c.rowTable, v: ORDER.map((a) => wonCompact(FLOOR[a], lang)), money: true },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="info" lang={lang} meta={{ page: "seoul-nightlife" }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <style>{"html{scroll-behavior:smooth}"}</style>
      <div className="max-w-2xl mx-auto px-5 py-12 space-y-12">
        <header className="space-y-3">
          <Link href={`/${lang}`} className="text-[12px] text-muted-foreground hover:text-foreground">← NightFlow</Link>
          <h1 className="text-[30px] font-black tracking-tight leading-[1.15]">{c.h1}</h1>
          <p className="text-[14px] text-muted-foreground leading-relaxed">{c.lead}</p>
        </header>

        {/* 1. 취향 고르기 — 각 동네 섹션으로 점프 */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-black">{c.pickTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {c.chips.map((label, i) => (
              <a key={label} href={chipHref[i]} className="rounded-full border border-border bg-card px-3.5 py-2 text-[13px] font-bold hover:border-foreground/40 transition-colors">
                {label}
              </a>
            ))}
          </div>
        </section>

        {/* 2. 한눈에 비교 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">{c.compareTitle}</h2>
          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-[13px]">
              <thead className="bg-card text-muted-foreground">
                <tr>
                  <th className="p-3 text-left font-bold"></th>
                  {ORDER.map((a) => (
                    <th key={a} className="p-3 text-left font-bold">{c.areaName[a]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.k} className="border-t border-border">
                    <td className="p-3 align-top text-muted-foreground whitespace-nowrap">{r.k}</td>
                    {r.v.map((v, i) => (
                      <td key={i} className={`p-3 align-top ${r.money ? "font-black text-emerald-500" : ""}`}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-muted-foreground">{c.tableNote}</p>
        </section>

        {/* 3. 동네별 — 실제 예약 가능한 클럽 3곳 */}
        {ORDER.map((a) => (
          <section key={a} id={a} className="space-y-3 scroll-mt-6">
            <h2 className="text-[20px] font-black">{c.headline[a]}</h2>
            <p className="text-[14px] text-foreground/80 leading-relaxed">{c.body[a]}</p>
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
                <span className="text-muted-foreground">{c.facts[a]}</span>
                <span className="font-black text-emerald-500">
                  {c.tableFrom(formatWon(FLOOR[a]))}
                  {a === "gangnam" ? <span className="ml-1 font-semibold text-muted-foreground">({c.dmNote(wonCompact(DM_FLOOR, lang))})</span> : null}
                </span>
              </div>
              {clubs[a].length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {clubs[a].map((club) => (
                    <Link key={club.id} href={club.href} className="group rounded-xl bg-background/60 p-2 hover:bg-background transition-colors">
                      {club.thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element -- 다른 외국인 페이지와 같은 썸네일 처리(Supabase 공개 URL)
                        <img src={club.thumb} alt={club.name} width={160} height={100} loading="lazy" className="h-[72px] w-full rounded-lg object-cover bg-black" />
                      ) : (
                        <div className="h-[72px] w-full rounded-lg bg-black/40" />
                      )}
                      <p className="mt-1.5 truncate text-[12px] font-bold group-hover:underline">{club.name}</p>
                    </Link>
                  ))}
                </div>
              )}
              <Link href={`/${lang}/clubs/${a}`} className="inline-block text-[13px] font-bold text-amber-500 hover:underline">
                {c.allClubs(c.areaName[a])}
              </Link>
            </div>
          </section>
        ))}

        {/* 4. 클럽 말고 */}
        <section id="not-clubbing" className="space-y-3 scroll-mt-6">
          <h2 className="text-[20px] font-black">{c.notClubTitle}</h2>
          <div className="grid gap-2">
            {c.notClub.map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-[13px] font-bold hover:border-foreground/40 transition-colors">
                {l.label}
                <span className="text-amber-500">→</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. 가기 전에 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">{c.beforeTitle}</h2>
          <ul className="divide-y divide-border rounded-2xl border border-border bg-card text-[13px]">
            {c.before.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-background/40">
                  <span>
                    <span className="block font-bold">{r.t}</span>
                    <span className="block text-muted-foreground">{r.d}</span>
                  </span>
                  <span className="text-amber-500">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. FAQ — 구글 "관련 질문"에 나오는 질문들 */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black">{c.faqTitle}</h2>
          <div className="divide-y divide-border">
            {c.faq.map((f) => (
              <details key={f.q} className="py-3">
                <summary className="cursor-pointer list-none text-[14px] font-bold">{f.q}</summary>
                <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. 예약 */}
        <section className="space-y-2">
          <Link rel="nofollow" data-nf-track="book_cta" href={`/flags/new?lang=${lang}`} className="block w-full py-4 rounded-xl bg-inverse text-inverse-foreground font-black text-base text-center hover:opacity-90 transition-colors">
            {c.cta}
          </Link>
          <p className="text-center text-[12px] text-muted-foreground">{c.ctaNote}</p>
        </section>

        <section className="space-y-2 pt-2">
          <h2 className="text-[16px] font-black">{c.moreTitle}</h2>
          <ul className="space-y-1 text-[13px] text-muted-foreground">
            {c.more.map((l) => (
              <li key={l.href}><Link className="hover:text-foreground" href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
