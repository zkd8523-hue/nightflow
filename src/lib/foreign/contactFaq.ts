// "contact us" 문의 창 FAQ(2026-12-11, 운영자 지정) — 문의하기 전에 자주 묻는 질문에서 바로 답을 얻게 한다.
// 큰 분류 6개(운영자 지정): 예약·가격 / 입장·복장 / 결제·취소 / 지역·시간 / 안전 / 기타.
// 기존 외국인 FAQ(src/app/en/faqData.ts 38개, ja·zh 번역 faqData.i18n.ts)를 새 분류로 다시 묶고,
// 예약 직전 질문(BOOKING_FAQ)은 여기서 4개 언어로 새로 쓴다.
//
// 문구 원칙(운영자: 변호사 없음, 안전하게):
// - 약관·환불정책과 같은 말: 요청=문의(구속력 없음), 예약금·선결제 없음, NightFlow 수수료 없음(중개자), 당일 클럽에 직접 결제.
// - 보장 금지: 입장·자리 유지·가격·응답 시간을 약속하지 않는다. 입장은 당일 클럽이 결정.
// - 애매한 건 반드시 단서("클럽마다 다를 수 있음").
// 실제 손님 요청 메모(2026-10~12)에서 나온 걱정: 신청=확정·결제로 묶일까, 그날 최종 금액, 포함 병, N명 최저 테이블,
// 도착·추가 인원, 생일·팀 모임 → 질문 순서에 반영.

import type { Lang } from "@/lib/i18n";

export type ContactFaqCat = "booking" | "entry" | "payment" | "areas" | "safety" | "other";
type ForeignLang = "en" | "ja" | "zh" | "zh-tw";
type QA = { q: string; a: string };

export const CONTACT_FAQ_CATS: { code: ContactFaqCat; label: Record<ForeignLang, string> }[] = [
  { code: "booking", label: { en: "Booking & price", ja: "予約・料金", zh: "预订·价格", "zh-tw": "訂位·價格" } },
  { code: "entry", label: { en: "Entry & dress", ja: "入場・服装", zh: "入场·着装", "zh-tw": "入場·服裝" } },
  { code: "payment", label: { en: "Payment & cancel", ja: "支払い・キャンセル", zh: "付款·取消", "zh-tw": "付款·取消" } },
  { code: "areas", label: { en: "Areas & time", ja: "エリア・時間", zh: "区域·时间", "zh-tw": "區域·時間" } },
  { code: "safety", label: { en: "Safety", ja: "安全", zh: "安全", "zh-tw": "安全" } },
  { code: "other", label: { en: "Other", ja: "その他", zh: "其他", "zh-tw": "其他" } },
];

/** 기존 FAQ id → 새 분류. 순서 = 목록에 나오는 순서. */
export const LEGACY_FAQ_MAP: Record<ContactFaqCat, string[]> = {
  booking: ["table", "table-what", "night-total", "cover", "guestlist"],
  entry: ["age", "id", "dresscode", "foreigner-refusal", "solo", "what-to-bring"],
  payment: ["payment", "tipping", "hidden-fees"],
  areas: ["area-compare", "timing", "best-nights", "which-clubs", "music", "getting-home", "halloween"],
  safety: ["scam-overview", "no-menu", "spiking", "drugs", "safe-solo", "watch-venues", "emergency"],
  other: ["what-i-want", "booking", "md-role", "etiquette", "smoking", "coat-check", "language", "atm", "lgbtq"],
};

export type BookingFaq = {
  id: string;
  cat: ContactFaqCat;
  /** 답 아래 "테이블 요청하기" 링크를 붙일지(예약으로 바로 이어지는 답만). */
  cta?: boolean;
  /** 답 아래 개인정보처리방침 링크. */
  privacyLink?: boolean;
  t: Record<ForeignLang, QA>;
};

export const BOOKING_FAQ: BookingFaq[] = [
  {
    id: "req-not-binding", cat: "booking", cta: true,
    t: {
      en: { q: "Is sending a request a booking? Will I be charged?", a: "No. A request is only an inquiry — nothing is booked and nothing is charged. We check with the club and send you the details in writing. Your booking goes ahead only after you say yes." },
      ja: { q: "リクエストを送ったら予約確定？料金は発生する？", a: "いいえ。リクエストは問い合わせにすぎず、予約も請求も発生しません。クラブに確認し、内容を書面でお送りします。お客様が了承された時点で予約が進みます。" },
      zh: { q: "提交申请就算预订了吗？会扣费吗？", a: "不会。申请只是咨询，不会预订也不会收费。我们向夜店确认后，把详细内容以书面形式发给您。您同意后才会进行预订。" },
      "zh-tw": { q: "送出申請就算訂好了嗎？會被收費嗎？", a: "不會。申請只是詢問，不會訂位也不會收費。我們向夜店確認後，把詳細內容以書面傳給您。您同意後才會進行訂位。" },
    },
  },
  {
    id: "final-price", cat: "booking", cta: true,
    t: {
      en: { q: "How is the final price decided?", a: "Each club sets its own table minimum spend. Prices shown on NightFlow are starting points and may differ by date, event nights and group size. The club's final amount is sent to you in writing before the night." },
      ja: { q: "最終料金はどう決まる？", a: "テーブルの最低利用額は各クラブが決めます。NightFlowに表示される金額は目安で、日付・イベント日・人数によって異なる場合があります。クラブの最終金額は当日までに書面でお知らせします。" },
      zh: { q: "最终价格怎么决定？", a: "卡座最低消费由各夜店自行设定。NightFlow 上显示的价格是起步参考，可能因日期、活动日和人数而不同。夜店的最终金额会在当晚之前以书面形式告诉您。" },
      "zh-tw": { q: "最終價格怎麼決定？", a: "包廂低消由各夜店自行訂定。NightFlow 上顯示的價格是起步參考，可能依日期、活動日和人數而不同。夜店的最終金額會在當晚之前以書面告訴您。" },
    },
  },
  {
    id: "included", cat: "booking",
    t: {
      en: { q: "What's included in the minimum spend?", a: "It's usually spent on bottles or sets from the club's own menu. Mixers, fruit and other extras vary by club — your written details list what's included. Anything you order beyond that is billed by the club at its menu prices." },
      ja: { q: "最低利用額には何が含まれる？", a: "通常はクラブのメニューにあるボトルやセットに使います。割り材・フルーツなどの付帯内容はクラブによって異なり、書面の詳細に含まれる内容を記載します。それ以外の追加注文はクラブがメニュー価格で請求します。" },
      zh: { q: "最低消费包含什么？", a: "通常用于夜店酒单上的酒或套餐。调酒饮料、水果等附加内容因店而异，书面详情中会写明包含的项目。额外加点的部分由夜店按酒单价格收费。" },
      "zh-tw": { q: "低消包含什麼？", a: "通常用在夜店酒單上的酒或套餐。調酒飲料、水果等附加內容依店家而異，書面詳情中會寫明包含的項目。額外加點的部分由夜店按酒單價格收費。" },
    },
  },
  {
    id: "same-day", cat: "booking", cta: true,
    t: {
      en: { q: "Can I book for tonight?", a: "Same-day requests are sometimes possible, depending on the club's availability. Fridays, Saturdays and event nights fill earlier, so asking a few days ahead is safer." },
      ja: { q: "当日の予約はできる？", a: "クラブの空き状況によっては当日でも可能な場合があります。金曜・土曜・イベント日は早く埋まるため、数日前のご相談がおすすめです。" },
      zh: { q: "可以当天预订吗？", a: "视夜店空位情况，有时当天也可以。周五、周六和活动日会更早订满，建议提前几天咨询。" },
      "zh-tw": { q: "可以當天訂嗎？", a: "視夜店空位情況，有時當天也可以。週五、週六和活動日會更早訂滿，建議提前幾天詢問。" },
    },
  },
  {
    id: "group-size", cat: "booking", cta: true,
    t: {
      en: { q: "How many people do I need for a table?", a: "It varies by club and table. Tell us your group size and we'll ask the club what's available for you." },
      ja: { q: "テーブルは何人から？", a: "クラブやテーブルによって異なります。人数を教えていただければ、利用できる席をクラブに確認します。" },
      zh: { q: "几个人可以订卡座？", a: "因夜店和卡座而异。告诉我们人数，我们会向夜店确认适合您的选择。" },
      "zh-tw": { q: "幾個人可以訂包廂？", a: "依夜店和包廂而異。告訴我們人數，我們會向夜店確認適合您的選擇。" },
    },
  },
  {
    id: "late-extra", cat: "booking",
    t: {
      en: { q: "What if we're running late, or more friends join?", a: "Message your host. Tables may not be held indefinitely, and extra guests depend on the club's capacity and rules." },
      ja: { q: "遅れそう／人数が増えたら？", a: "担当者にメッセージしてください。席を無期限に確保できるとは限らず、追加人数はクラブの収容状況やルールによります。" },
      zh: { q: "要迟到或有朋友要加入怎么办？", a: "请联系负责人。卡座不一定能无限期保留，加人也要看夜店的容量和规定。" },
      "zh-tw": { q: "會遲到或有朋友要加入怎麼辦？", a: "請聯絡負責人。包廂不一定能無限期保留，加人也要看夜店的容量和規定。" },
    },
  },
  {
    id: "entry-decided", cat: "entry",
    t: {
      en: { q: "If I book a table, am I sure to get in?", a: "We register your name with the club, but entry on the night is always the club's decision. Bring your original passport (19+ by Korean birth-year rule), follow the dress code, and note that clubs may refuse entry, for example for intoxication." },
      ja: { q: "テーブルを予約すれば必ず入れる？", a: "お名前をクラブに登録しますが、当日の入場は常にクラブの判断です。実物のパスポート（韓国の生まれ年基準で19歳以上）を持参し、ドレスコードを守ってください。泥酔などの場合、入場を断られることがあります。" },
      zh: { q: "订了卡座就一定能进去吗？", a: "我们会向夜店登记您的名字，但当晚能否入场始终由夜店决定。请携带护照原件（按韩国出生年份计算满19岁），遵守着装要求；如醉酒等情况，夜店可能拒绝入场。" },
      "zh-tw": { q: "訂了包廂就一定進得去嗎？", a: "我們會向夜店登記您的名字，但當晚能否入場始終由夜店決定。請攜帶護照正本（依韓國出生年份計算滿19歲），遵守服裝規定；如酒醉等情況，夜店可能拒絕入場。" },
    },
  },
  {
    id: "how-pay", cat: "payment",
    t: {
      en: { q: "How and when do I pay?", a: "You pay the club directly on the night. NightFlow is an intermediary — we don't take payment or charge you any fee. Most clubs accept major cards, but payment methods can vary by club, so it's wise to have a backup." },
      ja: { q: "いつ、どうやって支払う？", a: "当日、クラブに直接お支払いください。NightFlowは仲介サービスのため、代金の受け取りや手数料の請求は行いません。多くのクラブで主要カードが使えますが、支払い方法はクラブによって異なる場合があるため、予備の手段もご用意ください。" },
      zh: { q: "什么时候、怎么付款？", a: "当晚直接付给夜店。NightFlow 是中介平台，不代收款项，也不向您收取任何费用。大多数夜店接受主要信用卡，但付款方式可能因店而异，建议准备备用方式。" },
      "zh-tw": { q: "什麼時候、怎麼付款？", a: "當晚直接付給夜店。NightFlow 是仲介平台，不代收款項，也不向您收取任何費用。多數夜店接受主要信用卡，但付款方式可能依店家而異，建議準備備用方式。" },
    },
  },
  {
    id: "change-cancel", cat: "payment",
    t: {
      en: { q: "What if my plans change?", a: "Let us or your host know as early as possible — there's no charge from NightFlow, since nothing is prepaid. Early notice lets the club release the table. Payments made at the club, and any late-change rules, follow the club's own policy." },
      ja: { q: "予定が変わったら？", a: "できるだけ早くNightFlowまたは担当者にご連絡ください。事前決済がないため、NightFlowからの請求はありません。早めの連絡でクラブが席を空けられます。クラブでのお支払いや直前の変更に関するルールは、各クラブの方針に従います。" },
      zh: { q: "计划有变怎么办？", a: "请尽早告诉我们或负责人。由于没有预付，NightFlow 不会收取任何费用。提早通知能让夜店释出卡座。在夜店的付款及临时变更规则，以各夜店的政策为准。" },
      "zh-tw": { q: "計畫有變怎麼辦？", a: "請盡早告訴我們或負責人。因為沒有預付，NightFlow 不會收取任何費用。提早通知能讓夜店釋出包廂。在夜店的付款及臨時變更規則，以各夜店的政策為準。" },
    },
  },
  {
    id: "special-requests", cat: "other",
    t: {
      en: { q: "Can you arrange a birthday or team event?", a: "We can pass your requests (cake, sparklers, seating, timing) to the club. What's possible depends on the club and the night." },
      ja: { q: "誕生日や会社の集まりにも対応できる？", a: "ご要望（ケーキ、スパークラー、席、時間など）をクラブにお伝えできます。対応可否はクラブと当日の状況によります。" },
      zh: { q: "可以安排生日或团队活动吗？", a: "我们可以把您的需求（蛋糕、烟花棒、座位、时间等）转达给夜店。能否安排取决于夜店和当晚情况。" },
      "zh-tw": { q: "可以安排生日或團隊活動嗎？", a: "我們可以把您的需求（蛋糕、仙女棒、座位、時間等）轉達給夜店。能否安排取決於夜店和當晚情況。" },
    },
  },
  {
    id: "personal-data", cat: "other", privacyLink: true,
    t: {
      en: { q: "What do you do with my name and contact?", a: "We use them to arrange your booking — for example, putting your name on the club's door list and contacting you about the booking. Full details are in our Privacy Policy." },
      ja: { q: "名前や連絡先は何に使われる？", a: "予約の手配（クラブの入場リストへの登録や、予約に関するご連絡など）に使用します。詳しくはプライバシーポリシーをご覧ください。" },
      zh: { q: "我的名字和联系方式会用来做什么？", a: "用于安排您的预订，例如在夜店入场名单上登记您的名字、就预订事宜联系您。详情请见隐私政策。" },
      "zh-tw": { q: "我的名字和聯絡方式會用來做什麼？", a: "用於安排您的訂位，例如在夜店入場名單上登記您的名字、就訂位事宜聯絡您。詳情請見隱私權政策。" },
    },
  },
];

export const asForeignLang = (lang: Lang): ForeignLang => (lang === "ko" ? "en" : lang);
