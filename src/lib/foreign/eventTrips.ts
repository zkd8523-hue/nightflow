// COEX 행사 참가자용 영어 페이지 설정(2026-12-14). 페이지 틀은 src/components/foreign/EventTripPage.tsx 하나.
// 큰 금액 예약은 출장 온 팀·접대였다(Teams·ChatGPT 경유, generalcatalyst 15명 1,000만). 외국 업계 사람이
// COEX에 몰리는 주마다 "행사명 + nightlife" 검색을 잡는다. 행사 하나 추가 = 아래 배열에 한 줄.
//
// 날짜 출처(2026-12-14 확인): SEMICON=semiconkorea.org, InterBattery=interbattery.or.kr,
// World IT Show=COEX 공식 목록·worlditshow.co.kr, AI Summit Seoul=aisummitseoul.com,
// AI EXPO KOREA·COSMOBEAUTY=박람회 정보 사이트 다수 일치(주최 측 발표 전 — 바뀌면 여기만 고친다).
// 2027년 행사는 전부 수~금. 지키는 것: 주최와 무관한 독립 서비스임을 질문 첫 줄에, 로고·"official" 표현 X.

export type EventTrip = {
  slug: string;
  /** 짧은 이름 — 제목·버튼용 */
  name: string;
  /** "Feb 17–19, 2027" — 없으면 날짜 없는 상시 페이지(COEX 근처) */
  dates?: string;
  /** "Wednesday Feb 17 to Friday Feb 19, 2027" */
  datesLong?: string;
  /** 날짜 질문 답에 덧붙일 한 문장 */
  dateNote?: string;
  /** 폼에 미리 넣을 날짜(행사 가운데 날) */
  presetDate?: string;
  /** "SEMI or SEMICON Korea" — 무관하다고 밝힐 주최 */
  organizer?: string;
  /** 누가 오는 행사인지 — 설명문용 */
  crowd: string;
  keywords: string[];
};

export const EVENT_TRIPS: EventTrip[] = [
  {
    slug: "semicon-korea-2027",
    name: "SEMICON Korea 2027",
    dates: "Feb 17–19, 2027",
    datesLong: "Wednesday Feb 17 to Friday Feb 19, 2027",
    dateNote: "There are also programs on Feb 16.",
    presetDate: "2027-02-18",
    organizer: "SEMI or SEMICON Korea",
    crowd: "chip equipment and materials teams",
    keywords: ["SEMICON Korea 2027 nightlife", "SEMICON Korea after party", "SEMICON Korea dinner Gangnam", "client entertainment Seoul SEMICON"],
  },
  {
    slug: "interbattery-2027",
    name: "InterBattery 2027",
    dates: "Mar 10–12, 2027",
    datesLong: "Wednesday Mar 10 to Friday Mar 12, 2027",
    presetDate: "2027-03-11",
    organizer: "InterBattery or the Korea Battery Industry Association",
    crowd: "battery and EV supply-chain teams",
    keywords: ["InterBattery 2027 nightlife", "InterBattery Seoul after party", "InterBattery dinner Gangnam", "client entertainment Seoul battery show"],
  },
  {
    slug: "ai-expo-korea-2027",
    name: "AI EXPO KOREA 2027",
    dates: "Apr 14–16, 2027",
    datesLong: "Wednesday Apr 14 to Friday Apr 16, 2027",
    presetDate: "2027-04-15",
    organizer: "AI EXPO KOREA",
    crowd: "AI companies and their partners",
    keywords: ["AI EXPO KOREA 2027 nightlife", "AI Expo Korea after party", "Seoul AI expo night out", "COEX April 2027 nightlife"],
  },
  {
    slug: "world-it-show-2027",
    name: "World IT Show 2027",
    dates: "Apr 21–23, 2027",
    datesLong: "Wednesday Apr 21 to Friday Apr 23, 2027",
    presetDate: "2027-04-22",
    organizer: "World IT Show (WIS)",
    crowd: "IT and telecom teams",
    keywords: ["World IT Show 2027 nightlife", "WIS 2027 Seoul after party", "World IT Show Gangnam dinner", "COEX April 2027 nightlife"],
  },
  {
    slug: "cosmobeauty-seoul-2027",
    name: "COSMOBEAUTY SEOUL 2027",
    dates: "May 19–21, 2027",
    datesLong: "Wednesday May 19 to Friday May 21, 2027",
    presetDate: "2027-05-20",
    organizer: "COSMOBEAUTY SEOUL",
    crowd: "K-beauty buyers and brands",
    keywords: ["COSMOBEAUTY Seoul 2027 nightlife", "K-beauty expo Seoul after party", "Seoul beauty expo night out", "COEX May 2027 nightlife"],
  },
  {
    slug: "ai-summit-seoul-2027",
    name: "AI Summit Seoul 2027",
    dates: "Aug 11–13, 2027",
    datesLong: "Wednesday Aug 11 to Friday Aug 13, 2027 (conference Aug 11–12)",
    presetDate: "2027-08-12",
    organizer: "AI Summit Seoul",
    crowd: "AI teams and speakers from abroad",
    keywords: ["AI Summit Seoul 2027 nightlife", "AI Summit Seoul after party", "AI Summit Seoul dinner Gangnam", "COEX August 2027 nightlife"],
  },
  {
    slug: "coex-nightlife",
    name: "COEX",
    crowd: "trade show and conference teams",
    keywords: ["COEX nightlife", "things to do near COEX at night", "near COEX club", "after a COEX trade show", "Samseong nightlife", "COEX conference after party"],
  },
];

export function getEventTrip(slug: string): EventTrip {
  const e = EVENT_TRIPS.find((x) => x.slug === slug);
  if (!e) throw new Error(`event trip ${slug} 없음`);
  return e;
}
