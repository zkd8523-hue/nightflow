import Link from "next/link";
import { ForeignShell } from "@/components/foreign/ForeignShell";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { CTA_CLASS, FaqAccordion, smallMoney } from "@/components/foreign/InfoBlocks";
import { createClient } from "@/lib/supabase/server";
import { type Lang, makeT } from "@/lib/i18n";
import { clubSlug, canonicalAreaSlug } from "@/lib/clubs/slug";
import { FOREIGN_TABLE_FLOOR } from "@/lib/clubs/tablePricing";
import { approxLocal } from "@/lib/foreign/premiumMenu";
import { getKrwRates } from "@/lib/utils/currency";

// "서울 클럽 입장료 얼마?" 검색 대응 페이지.
//
// 차별점: 실제 DB 값을 쓴다. 경쟁 블로그들은 "강남 입장료 ₩30,000" 같은 뭉뚱그린 숫자를
// 쓰는데, 우리가 가진 50곳 실측값은 강남 대부분 ₩10,000이고 이태원은 상당수 무료다.
// 구체적인 클럽명+금액을 보여주고 각 클럽 상세로 링크해 내부링크(거미줄)까지 만든다.
//
// ⚠️ 테이블/보틀 가격은 DB에 구조화돼 있지 않다. 추정치를 지어내지 않고 "요청 시 견적"으로만 안내.

const AREA_ORDER = ["이태원", "홍대", "강남", "부산"] as const;

type Row = {
  name_en: string | null;
  name: string;
  area: string;
  entry_fee_detail: string | null;
  google_review_count: number | null;
};

/**
 * 자유 텍스트 입장료에서 금액(원)들과 "무료" 언급을 뽑는다.
 * 금액은 쉼표 있는 숫자만("2007년생" 오인 방지). 둘 다 없으면("1드링크 주문"·"2층 금연"·소개 문구)
 * 입장료 정보가 아니므로 목록·집계에서 뺀다 — 그 문구들이 가격 칸에 그대로 나오고 있었다(2026-12-18).
 */
function parseFee(raw: string | null): { amounts: number[]; free: boolean } | null {
  const s = raw?.trim() ?? "";
  // "12시 이전 무료 · 이후 입장료"처럼 유료 금액을 모르는 곳은 무료로 세지 않는다
  if (/이후 입장료/.test(s)) return null;
  const amounts = [...s.matchAll(/\d{1,3}(?:,\d{3})+/g)].map((m) => Number(m[0].replace(/,/g, "")));
  const free = /(^|[^가-힣])무료|무료\s*입장/.test(s.replace(/무료 칵테일/g, ""));
  return amounts.length || free ? { amounts, free } : null;
}

/** 막대그래프 오른쪽 끝(원) — 지역 최고 입장료가 이보다 비싸면 그 값으로 늘어난다 */
const BAR_MAX = 30_000;

export async function ClubPricesPage({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const supabase = await createClient();
  const { data } = await supabase
    .from("clubs")
    .select("name_en, name, area, entry_fee_detail, google_review_count")
    .eq("status", "approved")
    .is("deleted_at", null)
    .eq("is_test", false)
    .eq("hidden_from_guide", false);

  const rows = (data ?? []) as Row[];

  const rates = (await getKrwRates()).rates;

  const byArea = AREA_ORDER.map((area) => {
    const fees = rows
      .filter((c) => c.area === area)
      .flatMap((club) => {
        const fee = parseFee(club.entry_fee_detail);
        return fee ? [{ club, ...fee }] : [];
      });
    const amounts = fees.flatMap((f) => f.amounts);
    return {
      area,
      withData: fees.length,
      // 언제 가도 무료인 곳만 센다("평일만 무료"·"여성 무료"는 제외)
      freeCount: fees.filter((f) => f.free && !f.amounts.length).length,
      min: amounts.length ? Math.min(...amounts) : null,
      max: amounts.length ? Math.max(...amounts) : null,
      // 리뷰 많은 순으로 대표 클럽 노출 (내부링크)
      examples: fees
        .sort((a, b) => (b.club.google_review_count ?? 0) - (a.club.google_review_count ?? 0))
        .slice(0, 6),
    };
  }).filter((a) => a.withData > 0);
  const barMax = Math.max(BAR_MAX, ...byArea.map((a) => a.max ?? 0));

  const freeWord = t("무료", "Free", "無料", "免费", "免費");
  const feeText = (f: { amounts: number[]; free: boolean }) => {
    if (!f.amounts.length) return freeWord;
    const money = smallMoney(Math.min(...f.amounts), Math.max(...f.amounts), lang, rates);
    return f.free ? `${freeWord} / ${money}` : money;
  };
  const tableFrom = approxLocal(Math.min(...Object.values(FOREIGN_TABLE_FLOOR)), lang, rates);

  const areaLabelMap: Record<string, string> = {
    이태원: t("이태원", "Itaewon", "梨泰院", "梨泰院", "梨泰院"),
    홍대: t("홍대", "Hongdae", "弘大", "弘大", "弘大"),
    강남: t("강남", "Gangnam", "江南", "江南", "江南"),
    부산: t("부산", "Busan", "釜山", "釜山", "釜山"),
  };

  const totalWithData = byArea.reduce((s, a) => s + a.withData, 0);
  const totalFree = byArea.reduce((s, a) => s + a.freeCount, 0);

  const faqs = [
    {
      q: t(
        "서울 클럽 입장료는 보통 얼마인가요?",
        "How much is the entry fee at a Seoul club?",
        "ソウルのクラブの入場料はいくらですか？",
        "首尔夜店的入场费一般多少?",
        "首爾夜店的入場費一般多少?"
      ),
      a: t(
        `대부분 10,000~20,000원입니다. 저희가 확인한 ${totalWithData}곳 중 ${totalFree}곳은 아예 무료입장입니다.`,
        `Most charge ₩10,000–20,000. Of the ${totalWithData} clubs we verified, ${totalFree} have free entry.`,
        `ほとんどが₩10,000〜20,000です。確認した${totalWithData}店のうち${totalFree}店は入場無料です。`,
        `大多数是₩10,000–20,000。我们核实的${totalWithData}家中,有${totalFree}家免费入场。`,
        `大多數是₩10,000–20,000。我們核實的${totalWithData}家中,有${totalFree}家免費入場。`
      ),
    },
    {
      q: t(
        "입장료에 술이 포함되나요?",
        "Does the entry fee include a drink?",
        "入場料にドリンクは含まれますか？",
        "入场费包含饮料吗?",
        "入場費包含飲料嗎?"
      ),
      a: t(
        "많은 클럽이 '1 Free Drink'를 포함합니다. 부산 일부는 입장료 대신 음료 1잔 주문이 조건입니다.",
        "Many include one free drink. Some Busan venues skip the cover entirely and just require a one-drink minimum.",
        "多くの店が「1 Free Drink」付きです。釜山の一部は入場料の代わりに1ドリンクの注文が条件です。",
        "很多店含「1 Free Drink」。釜山部分场所不收入场费,只要求点一杯饮料。",
        "很多店含「1 Free Drink」。釜山部分場所不收入場費,只要求點一杯飲料。"
      ),
    },
    {
      q: t(
        "테이블은 얼마인가요?",
        "How much does a table cost?",
        "テーブルはいくらですか？",
        "卡座多少钱?",
        "包廂多少錢?"
      ),
      a: t(
        "요일·인원·클럽에 따라 편차가 커서 고정가가 없습니다. 날짜와 인원을 알려주시면 클럽에 물어 실제 가격을 알려드립니다 — 저희가 받는 수수료는 없습니다.",
        "There is no fixed price — it swings by night, group size and venue. Tell us your date and headcount and we'll ask the club and tell you the real price. We take no fee.",
        "曜日・人数・店によって幅が大きく、固定価格はありません。日程と人数を教えていただければ、クラブに確認して実際の価格をお伝えします。手数料はいただきません。",
        "价格因日子、人数和店家差异很大,没有固定价。告诉我们日期和人数,我们会问店家并告诉你真实价格 — 我们不收取费用。",
        "價格因日子、人數和店家差異很大,沒有固定價。告訴我們日期和人數,我們會問店家並告訴你真實價格 — 我們不收取費用。"
      ),
    },
    {
      q: t(
        "외국인이라고 더 비싸게 받나요?",
        "Do foreigners get charged more?",
        "外国人は高く請求されますか？",
        "外国人会被多收钱吗?",
        "外國人會被多收錢嗎?"
      ),
      a: t(
        "정상 업장에서는 아닙니다. 다만 길거리 호객이 붙는 곳은 가격표가 없는 경우가 있으니, 항상 인쇄된 메뉴판을 확인하세요.",
        "Not at legitimate venues. But street touts sometimes lead people to places with no printed menu — always ask to see one.",
        "まともな店では違います。ただ路上の客引きが案内する店は価格表がないことがあるので、必ず印刷されたメニューを確認してください。",
        "正规场所不会。但街头拉客带去的地方有时没有价目表,一定要求看印刷菜单。",
        "正規場所不會。但街頭拉客帶去的地方有時沒有價目表,一定要求看印刷菜單。"
      ),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    // 하단 sticky 예약바에 가리지 않도록 여백 확보 (pb-safe: 아이폰 홈 인디케이터)
    <ForeignShell lang={lang}>
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="guide" lang={lang} meta={{ guide: "prices" }} />

      {/* overflow-wrap:anywhere — 일본어는 띄어쓰기가 없어 break-keep만 쓰면 긴 문장이 화면 밖으로 넘친다 */}
      <div className="[overflow-wrap:anywhere] max-w-lg lg:max-w-[900px] mx-auto px-4 lg:px-8 py-8 lg:py-10 space-y-8">
        <nav className="flex items-center gap-1.5 text-[12px] text-muted-foreground flex-wrap">
          <Link data-nf-track="breadcrumb_home" href={`/${lang}`} className="hover:text-foreground">NightFlow</Link>
          <span>/</span>
          <span className="text-foreground font-bold">
            {t("클럽 가격", "Club prices", "クラブ料金", "夜店价格", "夜店價格")}
          </span>
        </nav>

        <header className="space-y-3">
          <h1 className="text-[30px] font-black tracking-tight leading-tight break-keep">
            {t(
              "서울 클럽, 실제로 얼마 드나요?",
              "How much does a Seoul club actually cost?",
              "ソウルのクラブ、実際いくらかかる？",
              "首尔夜店实际要花多少钱?",
              "首爾夜店實際要花多少錢?"
            )}
          </h1>
          <p className="text-[15px] text-muted-foreground leading-relaxed break-keep">
            {t(
              `추정치가 아니라 실제 값입니다. 저희가 직접 확인한 클럽 ${totalWithData}곳의 입장료를 지역별로 정리했습니다.`,
              `Not estimates — actual numbers. Entry fees we verified at ${totalWithData} clubs, broken down by district.`,
              `推定ではなく実際の数字です。直接確認した${totalWithData}店の入場料をエリア別にまとめました。`,
              `不是估算,是实际数字。我们直接核实的${totalWithData}家夜店入场费,按区域整理。`,
              `不是估算,是實際數字。我們直接核實的${totalWithData}家夜店入場費,按區域整理。`
            )}
          </p>
        </header>

        {/* 첫 화면 = 숫자 2개 + 입장/테이블 갈림길 + 버튼(2026-12-18 가독성 개편). 금액은 손님 통화 먼저 */}
        <section className="space-y-2.5">
          <h2 className="sr-only">{t("한 줄 요약", "The short answer", "ひとことで言うと", "简单来说", "簡單來說")}</h2>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-amber-500 text-black px-3.5 py-4">
              <p className="text-[13px] font-extrabold">{t("대부분의 입장료", "Most doors", "ほとんどの入場料", "大多数入场费", "大多數入場費")}</p>
              <p className={`mt-1.5 ${lang === "en" ? "text-[24px]" : "text-[20px]"} leading-tight font-black tracking-tight whitespace-nowrap`}>{smallMoney(10_000, 20_000, lang, rates)}</p>
              <p className="mt-1.5 text-[12px] font-bold">₩10,000–20,000</p>
            </div>
            <div className="rounded-2xl bg-card border border-border px-3.5 py-4">
              <p className="text-[13px] font-extrabold text-money">{t("무료입장", "Free entry", "入場無料", "免费入场", "免費入場")}</p>
              <p className={`mt-1.5 ${lang === "en" ? "text-[24px]" : "text-[20px]"} leading-tight font-black tracking-tight whitespace-nowrap`}>
                {t(`${totalWithData}곳 중 ${totalFree}곳`, `${totalFree} of ${totalWithData}`, `${totalWithData}店中${totalFree}店`, `${totalWithData}家中${totalFree}家`, `${totalWithData}家中${totalFree}家`)}
              </p>
              <p className="mt-1.5 text-[12px] text-muted-foreground">{t("저희가 확인한 클럽", "clubs we checked", "確認したクラブ", "我们核实的夜店", "我們核實的夜店")}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-card border border-border px-3.5 py-4">
              <h3 className="text-[16px] font-black">{t("입장만", "Entry", "入場だけ", "只买入场", "只買入場")}</h3>
              <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed break-keep">{t("서서 춤추고 놀기", "Standing and dancing", "立って踊って楽しむ", "站着跳舞玩", "站著跳舞玩")}</p>
              <p className="mt-1 text-[14px] font-extrabold">{t("1인당 결제", "Pay per person", "1人ずつ支払い", "按人付费", "按人付費")}</p>
            </div>
            <div className="rounded-2xl bg-card border-2 border-amber-500 px-3.5 py-4">
              <h3 className="text-[16px] font-black">{t("테이블", "Table", "テーブル", "卡座", "包廂")}</h3>
              <p className="mt-1.5 text-[13px] text-muted-foreground leading-relaxed break-keep">{t("자리와 술, 일행끼리 나눠 내기", "Seats and bottles, split by your group", "席とボトル、グループで割り勘", "有座位和酒，同行的人分摊", "有座位和酒，同行的人分攤")}</p>
              <p className="mt-1 text-[14px] font-extrabold text-brand-amber">{t(`${tableFrom}부터`, `From ${tableFrom}`, `${tableFrom}〜`, `${tableFrom}起`, `${tableFrom}起`)}</p>
            </div>
          </div>
          <Link id="book-cta" rel="nofollow" data-nf-track="book_cta" href={`/flags/new?lang=${lang}`} className={CTA_CLASS}>
            {t("테이블 예약하기", "Book a table", "テーブルを予約", "预订卡座", "訂包廂")}
          </Link>
          <p className="pt-1 text-[14px] text-muted-foreground leading-relaxed break-keep">
            {t(
              "\"서울 클럽은 비싸다\"는 말은 테이블을 잡을 때 얘기지, 그냥 들어가는 값이 아닙니다.",
              "\"Seoul clubs are expensive\" is about tables — not about getting in the door.",
              "「ソウルのクラブは高い」はテーブルの話であって、入場料の話ではありません。",
              "\"首尔夜店贵\"说的是卡座，不是进门的钱。",
              "「首爾夜店貴」說的是包廂，不是進門的錢。"
            )}
          </p>
        </section>

        {/* 지역별 실측 — 범위는 막대로, 클럽 목록은 접힘(누르면 열림, HTML에는 항상 있음) */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black tracking-tight">
            {t("지역별 입장료", "Entry fees by district", "エリア別の入場料", "各区域入场费", "各區域入場費")}
          </h2>
          <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
            {byArea.map((a) => {
              const areaSlug = canonicalAreaSlug(a.area);
              return (
                <details key={a.area} className="group">
                  <summary data-nf-track="area_open" className="cursor-pointer list-none [&::-webkit-details-marker]:hidden p-4 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[17px] font-black">{areaLabelMap[a.area] ?? a.area}</h3>
                      <span className="text-[15px] font-extrabold">
                        {a.min != null && a.max != null ? smallMoney(a.min, a.max, lang, rates) : freeWord}
                      </span>
                    </div>
                    {a.min != null && a.max != null && (
                      <div aria-hidden="true" className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-amber-500" style={{ marginLeft: `${(a.min / barMax) * 100}%`, width: `${Math.max(4, ((a.max - a.min) / barMax) * 100)}%` }} />
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 text-[12px] font-bold">
                      <span className="text-money">{a.freeCount > 0 && t(`${a.freeCount}곳 무료`, `${a.freeCount} free`, `${a.freeCount}店無料`, `${a.freeCount}家免费`, `${a.freeCount}家免費`)}</span>
                      <span className="text-muted-foreground flex items-center gap-1">
                        {t("클럽별 보기", "Club by club", "クラブ別に見る", "按夜店看", "按夜店看")}
                        <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
                      </span>
                    </div>
                  </summary>
                  <div className="px-4 pb-4 space-y-3">
                    <ul className="divide-y divide-border border-t border-border">
                      {a.examples.map(({ club, ...fee }) => {
                        const nameEn = club.name_en?.trim();
                        const slug = nameEn ? clubSlug(nameEn) : null;
                        return (
                          <li key={club.name} className="flex items-center justify-between gap-3 min-h-[44px] text-[14px]">
                            {slug && areaSlug ? (
                              <Link data-nf-track="club_detail" href={`/${lang}/clubs/${areaSlug}/${slug}`} className="py-2.5 font-bold hover:text-brand-amber transition-colors">
                                {nameEn}
                              </Link>
                            ) : (
                              <span className="font-bold">{nameEn || club.name}</span>
                            )}
                            <span className={`text-right font-bold shrink-0 ${fee.free && !fee.amounts.length ? "text-money" : ""}`}>{feeText(fee)}</span>
                          </li>
                        );
                      })}
                    </ul>
                    {areaSlug && (
                      <Link data-nf-track="area_list" href={`/${lang}/clubs/${areaSlug}`} className="inline-block text-[13px] text-brand-amber underline underline-offset-2">
                        {t("전체 보기", "See all", "すべて見る", "查看全部", "查看全部")} →
                      </Link>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
          <p className="text-[12px] text-muted-foreground leading-relaxed break-keep">
            {t(
              "파티·요일·성별에 따라 달라질 수 있습니다.",
              "Fees can change with the party, the night and, at some clubs, your gender.",
              "パーティー・曜日、店によっては性別で変わることがあります。",
              "费用会因派对、日子而变，部分夜店男女价格不同。",
              "費用會因派對、日子而變，部分夜店男女價格不同。"
            )}
          </p>
        </section>

        {/* FAQ — 본문에도 노출 (JSON-LD만 있으면 구글이 신뢰하지 않음) */}
        <section className="space-y-3">
          <h2 className="text-[20px] font-black tracking-tight">
            {t("자주 묻는 질문", "Common questions", "よくある質問", "常见问题", "常見問題")}
          </h2>
          <FaqAccordion faqs={faqs} />
        </section>

        {/* 본문 마지막 섹션 위 — 가격을 본 뒤 숙소 비교 */}
        <AgodaStrip lang={lang} placement="foreign_info" area={null} />

        <section className="rounded-2xl bg-card border border-border p-5 space-y-3">
          <h2 className="text-[17px] font-black">
            {t("예약할까요?", "Ready to book?", "予約しますか？", "要预订吗?", "要預訂嗎?")}
          </h2>
          <p className="text-[13px] text-muted-foreground leading-relaxed break-keep">
            {t(
              "날짜·인원·예산만 알려주시면 저희가 클럽에 직접 연락해 실제 가격을 받아 알려드립니다. 중개 수수료도 예약금도 없고, 가격을 보고 결정하시면 됩니다.",
              "Tell us your date, group size and budget — we contact the club directly and come back with the real price. No broker fee, no deposit, and you decide after you see it.",
              "日程・人数・予算を教えていただければ、私たちがクラブに直接連絡して実際の価格をお伝えします。仲介手数料もデポジットもなく、価格を見てから決められます。",
              "告诉我们日期、人数和预算,我们直接联系夜店拿到真实价格。无中介费、无押金,看到价格后再决定。",
              "告訴我們日期、人數和預算,我們直接聯絡夜店拿到真實價格。無中介費、無訂金,看到價格後再決定。"
            )}
          </p>
          {/* 버튼은 하단 sticky 바로 뺐다 — 이 섹션은 설명만 담당 */}
        </section>

        <nav className="flex flex-wrap gap-2 pb-4">
          <Link href={`/${lang}/faq`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("전체 FAQ", "Full FAQ", "FAQ全体", "完整FAQ", "完整FAQ")}
          </Link>
          <Link href={`/${lang}/vip-tables`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("VIP 테이블", "VIP tables", "VIPテーブル", "VIP卡座", "VIP包廂")}
          </Link>
          <Link href={`/${lang}/guests`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("무료 입장", "Free entry", "無料入場", "免费入场", "免費入場")}
          </Link>
          <Link href={`/${lang}/clubs`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("클럽 전체", "All clubs", "クラブ一覧", "全部夜店", "全部夜店")}
          </Link>
        </nav>
      </div>

      <StickyBookBar className="lg:hidden" href={`/flags/new?lang=${lang}`} label={t("테이블 예약하기", "Book a table", "テーブルを予約", "预订卡座", "訂包廂")} />
    </div>
    </ForeignShell>
  );
}
