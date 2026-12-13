// 외국어 클럽 상세의 "이 클럽은 어떤 곳" 한 단락(2026-12-14, 강남 예약 클럽 4곳부터).
//
// 배경: 강남 예약 클럽 페이지 4개(Ace·Lion·DM·Core)가 틀에 이름만 바꾼 같은 문장이었다. 예약 요청의 출발점은
// 대부분 클럽 상세라(강남 11건 중 7건), 클럽마다 다른 사실 한 단락을 둔다. AI 검색도 구체적 숫자·최신 날짜가 있는
// 페이지를 더 인용하는 경향(Ahrefs 등, 근거 약~중간).
//
// ⚠️ 사실만 쓴다. 근거:
//   - 영업 요일·시간, 입장료, 복장, 장르·라운지/클럽·흡연 태그 = DB(clubs) 2026-12-14 값
//   - Lion: DJ Mag Top 100 Clubs 2026 57위 신규 진입, 금요일 GLOBAL CALLING(해외 DJ)·DOMESTIC CALLING·트랜스/하드테크노 나이트
//     (djmag.com/top100clubs, technoairlines.com/club/lion-seoul, ra.co 이벤트 페이지)
//   - 테이블 최저금액 = tablePricing.ts(강남 140만, DM 55만)
// DB 값(요일·입장료)이 바뀌면 이 문장도 같이 고친다. 손님층·분위기처럼 확인 안 된 표현은 넣지 않는다.

export type AboutLang = "en" | "ja" | "zh" | "zh-tw";

/** 화면 "Details checked …" 줄과 맞춘다. */
export const CLUB_ABOUT_CHECKED: Record<AboutLang, string> = {
  en: "Details checked December 2026",
  ja: "2026年12月に確認",
  zh: "信息核对于 2026 年 12 月",
  "zh-tw": "資訊核對於 2026 年 12 月",
};

export const CLUB_ABOUT_TITLE: Record<AboutLang, (name: string) => string> = {
  en: (n) => `About ${n}`,
  ja: (n) => `${n}はどんなクラブ？`,
  zh: (n) => `${n}是什么样的夜店？`,
  "zh-tw": (n) => `${n}是什麼樣的夜店？`,
};

const CLUB_ABOUT: Record<string, Record<AboutLang, string[]>> = {
  // Lion Super Club
  "d2f51061-2095-4732-a999-654a1ab98905": {
    en: [
      "Lion Super Club sits on Dosan-daero in Cheongdam and is the Gangnam club for people who come for the DJ. It entered DJ Mag's Top 100 Clubs at No. 57 in 2026 — a new entry voted by DJ Mag readers.",
      "It opens Thursday to Saturday (Thursday from 22:00, Friday and Saturday from 23:00). Fridays run GLOBAL CALLING with international guest DJs; other nights include DOMESTIC CALLING for Korean labels and dedicated trance and hard-techno parties. Entry is ₩25,000 booked ahead or ₩30,000 at the door, with two drinks included. Tables start at ₩1,400,000.",
    ],
    ja: [
      "Lion Super Clubは清潭洞・島山大路にある、DJ目当てで行く人のための江南のクラブです。DJ Magの「Top 100 Clubs」2026年版に57位で初ランクイン（読者投票）しました。",
      "営業は木〜土（木曜22時〜、金・土23時〜）。金曜は海外ゲストDJを呼ぶGLOBAL CALLING、ほかに韓国レーベルのDOMESTIC CALLINGやトランス・ハードテクノの夜もあります。入場料は事前予約₩25,000・当日₩30,000（2ドリンク込み）。テーブルは₩1,400,000〜。",
    ],
    zh: [
      "Lion Super Club 位于清潭洞岛山大路，是江南冲着 DJ 去的夜店。2026 年以第 57 名首次进入 DJ Mag「Top 100 Clubs」（读者投票）。",
      "周四至周六营业（周四 22:00 起，周五、周六 23:00 起）。周五是请海外嘉宾 DJ 的 GLOBAL CALLING，其他夜晚有韩国厂牌的 DOMESTIC CALLING，以及 trance、hard techno 专场。门票提前预订 ₩25,000、现场 ₩30,000（含两杯饮品）。卡座 ₩1,400,000 起。",
    ],
    "zh-tw": [
      "Lion Super Club 位於清潭洞島山大路，是江南衝著 DJ 去的夜店。2026 年以第 57 名首次進入 DJ Mag「Top 100 Clubs」（讀者票選）。",
      "週四至週六營業（週四 22:00 起，週五、週六 23:00 起）。週五是請海外嘉賓 DJ 的 GLOBAL CALLING，其他夜晚有韓國廠牌的 DOMESTIC CALLING，以及 trance、hard techno 專場。門票提前預訂 ₩25,000、現場 ₩30,000（含兩杯飲品）。包廂 ₩1,400,000 起。",
    ],
  },
  // Club Ace
  "35de296e-5fdc-435b-baf2-1c7c05538687": {
    en: [
      "Club Ace in Sinsa is a big-room club playing EDM and hip-hop, built around tables. Unlike most Gangnam clubs that only open on Friday and Saturday, it opens six nights a week — Tuesday to Sunday from 23:00 — so it's the easiest Gangnam option on a weeknight.",
      "Entry is ₩20,000 for men and free for women. The door is strict and walk-in foreigners are sometimes turned away on busy nights; a reserved table puts your name on the list. Tables start at ₩1,400,000.",
    ],
    ja: [
      "新沙のClub Aceは、EDMとヒップホップがかかるテーブル中心の大箱クラブです。金・土だけ営業する江南のクラブが多い中、火〜日の週6日（23時〜）営業なので、平日に江南で遊ぶなら一番行きやすい店です。",
      "入場料は男性₩20,000・女性無料。入口は厳しく、混む夜は当日入場の外国人が断られることもあります。テーブルを予約すれば名前がリストに入ります。テーブルは₩1,400,000〜。",
    ],
    zh: [
      "位于新沙的 Club Ace 是以卡座为中心的大场夜店，放 EDM 和嘻哈。江南很多夜店只开周五、周六，它一周开六天——周二至周日 23:00 起——平日想去江南，它最方便。",
      "门票男生 ₩20,000、女生免费。门口严格，热门夜晚直接入场的外国人有时会被拒；订卡座名字就在名单上。卡座 ₩1,400,000 起。",
    ],
    "zh-tw": [
      "位於新沙的 Club Ace 是以包廂為中心的大場夜店，放 EDM 和嘻哈。江南很多夜店只開週五、週六，它一週開六天——週二至週日 23:00 起——平日想去江南，它最方便。",
      "門票男生 ₩20,000、女生免費。門口嚴格，熱門夜晚直接入場的外國人有時會被拒；訂包廂名字就在名單上。包廂 ₩1,400,000 起。",
    ],
  },
  // DM SEOUL
  "cc7db051-b75d-4c1f-9f95-29f7d8ce70d7": {
    en: [
      "DM SEOUL is a hip-hop lounge in Apgujeong — a smaller room than the big EDM clubs, playing hip-hop with EDM and K-pop mixed in. It opens Friday and Saturday from 23:00 until 05:30.",
      "It has the lowest table minimum in Gangnam: ₩550,000, against ₩1,400,000 at most Gangnam clubs. Entry is free or ₩10,000–15,000 depending on the night. No slippers or flip-flops at the door, and vaping only inside.",
    ],
    ja: [
      "DM SEOULは狎鴎亭のヒップホップラウンジ。大箱EDMクラブより小さめの空間で、ヒップホップにEDMやK-POPも混ぜてかかります。営業は金・土の23時〜翌5時半。",
      "テーブルの最低金額は江南で一番低い₩550,000（江南の多くのクラブは₩1,400,000）。入場料は日によって無料または₩10,000〜15,000。スリッパ・ビーチサンダル不可、店内は電子タバコのみ。",
    ],
    zh: [
      "DM SEOUL 是狎鸥亭的嘻哈 lounge，比大场 EDM 夜店小，主放嘻哈，也混 EDM 和 K-POP。周五、周六 23:00 营业到早上 5:30。",
      "卡座最低消费是江南最低的 ₩550,000（江南多数夜店是 ₩1,400,000）。门票按日期免费或 ₩10,000–15,000。门口不能穿拖鞋、人字拖，店内只能抽电子烟。",
    ],
    "zh-tw": [
      "DM SEOUL 是狎鷗亭的嘻哈 lounge，比大場 EDM 夜店小，主放嘻哈，也混 EDM 和 K-POP。週五、週六 23:00 營業到早上 5:30。",
      "包廂低消是江南最低的 ₩550,000（江南多數夜店是 ₩1,400,000）。門票依日期免費或 ₩10,000–15,000。門口不能穿拖鞋、夾腳拖，店內只能抽電子菸。",
    ],
  },
  // Core Seoul
  "a0890c9f-ac6e-4c2f-9665-c45667ca10e4": {
    en: [
      "Core Seoul is a lounge in Apgujeong's Dosan area playing EDM and techno. It opens Friday and Saturday from 22:00 until 05:00 and is non-smoking inside.",
      "Entry is ₩10,000, but the door limits entry once the room is full — on a busy night a reserved table is the way to be sure of getting in. Tables start at ₩1,400,000.",
    ],
    ja: [
      "Core Seoulは狎鴎亭・島山エリアのラウンジで、EDMとテクノがかかります。営業は金・土の22時〜翌5時、店内禁煙。",
      "入場料は₩10,000ですが、満員になると入場を制限します。混む夜に確実に入るならテーブル予約が確実です。テーブルは₩1,400,000〜。",
    ],
    zh: [
      "Core Seoul 是狎鸥亭岛山一带的 lounge，放 EDM 和 techno。周五、周六 22:00 营业到早上 5:00，店内禁烟。",
      "门票 ₩10,000，但场内满了会限制入场——热门夜晚想确定能进，就订卡座。卡座 ₩1,400,000 起。",
    ],
    "zh-tw": [
      "Core Seoul 是狎鷗亭島山一帶的 lounge，放 EDM 和 techno。週五、週六 22:00 營業到早上 5:00，店內禁菸。",
      "門票 ₩10,000，但場內滿了會限制入場——熱門夜晚想確定能進，就訂包廂。包廂 ₩1,400,000 起。",
    ],
  },
};

export function clubAbout(clubId: string, lang: AboutLang): string[] | null {
  return CLUB_ABOUT[clubId]?.[lang] ?? null;
}
