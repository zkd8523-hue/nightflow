import Image from "next/image";
import Link from "next/link";
import { ForeignShell } from "@/components/foreign/ForeignShell";
import { ForeignPageTracker } from "@/components/analytics/ForeignPageTracker";
import { AgodaStrip } from "@/components/affiliate/AgodaStrip";
import { StickyBookBar } from "@/components/foreign/StickyReveal";
import { CTA_CLASS, FaqAccordion, Mark } from "@/components/foreign/InfoBlocks";
import { createClient } from "@/lib/supabase/server";
import { type Lang, makeT } from "@/lib/i18n";
import { clubSlug, canonicalAreaSlug } from "@/lib/clubs/slug";
import { translateClubMeta } from "@/lib/utils/clubMetaI18n";

// "서울 클럽 드레스코드 / 뭐 입고 가야 하나" 검색 대응.
//
// ⚠️ 다른 페이지와 달리 DB 근거가 약하다 — dresscode 컬럼이 채워진 곳이 몇 곳뿐이다.
// 그래서 "클럽 N곳 데이터" 식으로 과장하지 않고, 명시된 곳만 실제 문구 그대로 인용하고
// 나머지는 지역별 통념으로 설명한다. 명시된 곳들의 공통점이 대부분 '신발' 규정이라는 점은(도깨비만 슬리퍼 가능)
// 그 자체로 유용한 사실이라 전면에 세운다.

type Row = { name_en: string | null; name: string; area: string; dresscode: string | null };

export async function DressCodePage({ lang }: { lang: Lang }) {
  const t = makeT(lang);
  const supabase = await createClient();
  const { data } = await supabase
    .from("clubs")
    .select("name_en, name, area, dresscode")
    .eq("status", "approved")
    .is("deleted_at", null)
    .eq("is_test", false)
    .eq("hidden_from_guide", false);

  const stated = ((data ?? []) as Row[]).filter((c) => c.dresscode?.trim());

  const areaLabel: Record<string, string> = {
    이태원: t("이태원", "Itaewon", "梨泰院", "梨泰院", "梨泰院"),
    홍대: t("홍대", "Hongdae", "弘大", "弘大", "弘大"),
    강남: t("강남", "Gangnam", "江南", "江南", "江南"),
    부산: t("부산", "Busan", "釜山", "釜山", "釜山"),
  };

  const districts = [
    {
      area: "강남",
      level: 3,
      tone: t(
        "가장 깐깐합니다. 반바지·슬리퍼·트레이닝복은 남성 기준 거절 사유가 될 수 있습니다. 셔츠나 깔끔한 니트에 구두·클린한 스니커즈면 무난합니다.",
        "The strictest. Shorts, slippers and sweatpants can get men turned away. A shirt or clean knit with dress shoes or clean sneakers is safe.",
        "最も厳しいです。ショートパンツ・スリッパ・スウェットは男性の場合断られることがあります。シャツやきれいなニットに革靴・清潔なスニーカーなら無難です。",
        "最严格。短裤、拖鞋、运动裤可能让男性被拒。衬衫或干净针织衫配皮鞋或干净球鞋比较稳。",
        "最嚴格。短褲、拖鞋、運動褲可能讓男性被拒。襯衫或乾淨針織衫配皮鞋或乾淨球鞋比較穩。"
      ),
    },
    {
      area: "홍대",
      level: 1,
      tone: t(
        "가장 자유롭습니다. 청바지에 스니커즈면 충분하고, 학생·젊은 층이 많아 스트릿 웨어가 오히려 자연스럽습니다.",
        "The most relaxed. Jeans and sneakers are plenty — the crowd skews young and streetwear fits right in.",
        "最も自由です。ジーンズにスニーカーで十分で、学生や若い層が多くストリートウェアがむしろ自然です。",
        "最自由。牛仔裤配球鞋就够了,客群偏年轻,街头风反而很自然。",
        "最自由。牛仔褲配球鞋就夠了,客群偏年輕,街頭風反而很自然。"
      ),
    },
    {
      area: "이태원",
      level: 2,
      tone: t(
        "중간이고 국제적입니다. 외국인 손님이 많아 스타일 폭이 넓지만, 신발만은 슬리퍼를 피하세요.",
        "In between, and international. The crowd is mixed so style range is wide — just keep slippers off your feet.",
        "中間で国際的です。外国人客が多くスタイルの幅は広いですが、靴だけはスリッパを避けてください。",
        "居中且国际化。外国客人多,风格范围宽,但鞋子别穿拖鞋。",
        "居中且國際化。外國客人多,風格範圍寬,但鞋子別穿拖鞋。"
      ),
    },
    {
      area: "부산",
      level: 1,
      tone: t(
        "해변 도시라 전반적으로 캐주얼하지만, 클럽 안에서는 여전히 슬리퍼가 걸립니다.",
        "Beach city, so casual overall — but slippers still catch you at club doors.",
        "ビーチ都市なので全体的にカジュアルですが、クラブでは依然としてスリッパが引っかかります。",
        "海滨城市整体休闲,但夜店门口拖鞋依然会被挡。",
        "海濱城市整體休閒,但夜店門口拖鞋依然會被擋。"
      ),
    },
  ];

  const levelLabel = [
    "",
    t("자유로움", "Relaxed", "ゆるい", "宽松", "寬鬆"),
    t("중간", "In between", "ふつう", "适中", "適中"),
    t("깐깐함", "Strict", "厳しい", "严格", "嚴格"),
  ];
  // 엄격한 순 — 강남 갈 사람이 가장 조심해야 한다
  const byStrict = [...districts].sort((a, b) => b.level - a.level);

  const dont = [
    { img: "slides", label: t("슬리퍼", "Slippers", "スリッパ", "拖鞋", "拖鞋") },
    { img: "flip-flops", label: t("쪼리", "Flip-flops", "ビーチサンダル", "人字拖", "夾腳拖") },
    { img: "shorts", label: t("강남에선 반바지", "Shorts in Gangnam", "江南では短パン", "在江南穿短裤", "在江南穿短褲") },
  ];
  const good = [
    { img: "sneakers", label: t("깨끗한 스니커즈", "Clean sneakers", "スニーカー", "干净的球鞋", "乾淨的球鞋") },
    { img: "shirt", label: t("셔츠나 니트", "Shirt or knit", "シャツかニット", "衬衫或针织衫", "襯衫或針織衫") },
    { img: "trousers", label: t("긴바지", "Long trousers", "長ズボン", "长裤", "長褲") },
  ];

  const faqs = [
    {
      q: t("서울 클럽 드레스코드가 어떻게 되나요?", "What's the dress code for Seoul clubs?", "ソウルのクラブのドレスコードは？", "首尔夜店的着装要求是什么?", "首爾夜店的服裝規定是什麼?"),
      a: t(
        "지역마다 다릅니다. 강남이 가장 깐깐하고 홍대가 가장 자유롭습니다. 다만 어디를 가든 슬리퍼·쪼리는 피하는 게 맞습니다.",
        "It depends on the district. Gangnam is strictest, Hongdae the most relaxed. Wherever you go though, skip the slippers and flip-flops.",
        "エリアによって違います。江南が最も厳しく、弘大が最も自由です。ただしどこへ行くにもスリッパ・ビーチサンダルは避けてください。",
        "因区域而异。江南最严,弘大最松。但不管去哪,别穿拖鞋和人字拖。",
        "因區域而異。江南最嚴,弘大最鬆。但不管去哪,別穿拖鞋和夾腳拖。"
      ),
    },
    {
      q: t("반바지 입고 가도 되나요?", "Can I wear shorts?", "ショートパンツでも大丈夫ですか？", "可以穿短裤吗?", "可以穿短褲嗎?"),
      a: t(
        "홍대·이태원은 여름에 흔합니다. 강남은 남성 반바지를 거절하는 곳이 있으니, 강남 계획이면 긴바지가 안전합니다.",
        "Common in Hongdae and Itaewon in summer. Some Gangnam venues turn men away in shorts, so long trousers are the safe call there.",
        "弘大・梨泰院では夏によく見ます。江南は男性のショートパンツを断る店があるので、江南の予定なら長ズボンが安全です。",
        "弘大和梨泰院夏天很常见。江南有些店拒绝穿短裤的男性,去江南的话长裤更稳。",
        "弘大和梨泰院夏天很常見。江南有些店拒絕穿短褲的男性,去江南的話長褲更穩。"
      ),
    },
    {
      q: t("여성도 드레스코드가 있나요?", "Is there a dress code for women?", "女性にもドレスコードはありますか？", "女性也有着装要求吗?", "女性也有服裝規定嗎?"),
      a: t(
        "훨씬 느슨합니다. 강남은 차려입는 분위기가 있지만 요즘은 깔끔한 스트릿 웨어도 문제없습니다. 신발 규정은 남녀 공통입니다.",
        "Much looser. Gangnam leans dressed-up, but polished streetwear is fine these days. The footwear rule applies to everyone.",
        "はるかに緩いです。江南はドレスアップの雰囲気がありますが、最近はきれいめストリートでも問題ありません。靴の規定は男女共通です。",
        "宽松得多。江南偏爱盛装,但现在干净的街头风也没问题。鞋子的规定男女都一样。",
        "寬鬆得多。江南偏愛盛裝,但現在乾淨的街頭風也沒問題。鞋子的規定男女都一樣。"
      ),
    },
    {
      q: t("문 앞에서 거절당하면 어떻게 하나요?", "What if I get turned away?", "入口で断られたらどうすればいいですか？", "如果被拒怎么办?", "如果被拒怎麼辦?"),
      a: t(
        "그 자리에서 설득하기는 어렵습니다. 테이블을 미리 예약해두면 이런 상황이 훨씬 줄어듭니다 — 그래도 신분증과 신발은 챙기세요.",
        "Arguing at the door rarely works. Booking a table in advance makes it much less likely — but still bring your ID and wear proper shoes.",
        "その場で説得するのは難しいです。テーブルを事前に予約しておけば、こうした状況はずっと減ります — それでも身分証と靴には気をつけてください。",
        "在门口争论几乎没用。提前订好卡座，遇到这种情况的可能性会小很多 — 但证件和鞋子还是要准备好。",
        "在門口爭論幾乎沒用。提前訂好包廂，遇到這種情況的可能性會小很多 — 但證件和鞋子還是要準備好。"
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
    <ForeignShell lang={lang}>
    <div className="min-h-screen bg-background text-foreground pb-28 pb-safe lg:pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* SEO 유입 계측 — 서버 컴포넌트라 훅을 못 써서 별도 트래커를 얹음 */}
      <ForeignPageTracker kind="guide" lang={lang} meta={{ guide: "dress_code" }} />

      {/* overflow-wrap:anywhere — 일본어는 띄어쓰기가 없어 break-keep만 쓰면 긴 문장이 화면 밖으로 넘친다 */}
      <div className="[overflow-wrap:anywhere] max-w-lg lg:max-w-[900px] mx-auto px-4 lg:px-8 py-6 lg:py-8 space-y-6 lg:space-y-7">
        <nav className="flex items-center gap-1.5 text-[12px] text-muted-foreground flex-wrap">
          <Link data-nf-track="breadcrumb_home" href={`/${lang}`} className="hover:text-foreground">NightFlow</Link>
          <span>/</span>
          <span className="text-foreground font-bold">
            {t("드레스코드", "Dress code", "ドレスコード", "着装要求", "服裝規定")}
          </span>
        </nav>

        <header className="space-y-3">
          <h1 className="text-[30px] font-black tracking-tight leading-tight break-keep">
            {t(
              "서울 클럽, 뭐 입고 가야 하나요?",
              "What to wear to a Seoul club",
              "ソウルのクラブ、何を着ていく？",
              "首尔夜店该穿什么?",
              "首爾夜店該穿什麼?"
            )}
          </h1>
          <p className="text-[15px] text-muted-foreground leading-relaxed break-keep">
            {t(
              "지역마다 기준이 다릅니다. 강남은 깐깐하고 홍대는 자유롭습니다 — 다만 딱 하나는 어디서나 같습니다.",
              "The bar is different by district — Gangnam is strict, Hongdae is not. But one rule holds everywhere.",
              "エリアごとに基準が違います。江南は厳しく、弘大は自由 — ただしひとつだけはどこでも同じです。",
              "各区域标准不同。江南严格,弘大自由 — 但有一条哪里都一样。",
              "各區域標準不同。江南嚴格,弘大自由 — 但有一條哪裡都一樣。"
            )}
          </p>
        </header>

        {/* 옷 이야기라 글보다 사진이 먼저(2026-12-18 가독성 개편). 사진은 AI 생성 제품컷 — 브랜드 없음 */}
        <section className="space-y-4">
          <p className="text-[17px] leading-relaxed break-keep">
            <strong className="font-extrabold text-brand-amber">{t("신발만 신경 쓰면", "Get your shoes right", "靴さえ気をつければ", "把鞋穿对", "把鞋穿對")}</strong>{" "}
            {t("대부분 해결됩니다.", "and you're mostly fine.", "ほとんど解決します。", "基本就没事。", "基本就沒事。")}
          </p>
          {[
            { ok: false, title: t("숙소에 두고 오세요", "Leave at the hotel", "ホテルに置いていく", "留在酒店", "留在飯店"), items: dont },
            { ok: true, title: t("무난한 선택", "Good choice", "無難な服装", "稳妥的选择", "穩妥的選擇"), items: good },
          ].map(({ ok, title, items }) => (
            <div key={title} className="space-y-2.5">
              <h2 className="flex items-center gap-2 text-[16px] font-black"><Mark ok={ok} />{title}</h2>
              <ul className="grid grid-cols-3 gap-2.5">
                {items.map((x) => (
                  <li key={x.img} className="rounded-2xl bg-card border border-border overflow-hidden text-center">
                    {/* 사진 배경이 어두운 회색이라 밝은 테마에서도 사진 칸은 어둡게 둔다 */}
                    <Image src={`/images/dress/${x.img}.webp`} alt={x.label} width={324} height={324} sizes="(min-width: 1024px) 280px, 33vw" className="w-full aspect-[3/2] lg:aspect-auto lg:h-[130px] object-contain bg-[#1b1b1d]" />
                    <p className="px-1.5 py-2 min-h-[36px] flex items-center justify-center text-[13px] leading-tight font-extrabold break-keep">{x.label}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link id="book-cta" rel="nofollow" data-nf-track="book_cta" href={`/flags/new?lang=${lang}`} className={CTA_CLASS}>
            {t("테이블 예약하기", "Book a table", "テーブルを予約", "预订卡座", "訂包廂")}
          </Link>
        </section>

        <section className="space-y-3">
          <h2 className="text-[20px] font-black tracking-tight">
            {t("지역별로 얼마나 깐깐한가", "How strict is each area?", "エリア別の厳しさ", "各区域有多严格", "各區域有多嚴格")}
          </h2>
          {byStrict.map((d) => {
            const slug = canonicalAreaSlug(d.area);
            return (
              <div key={d.area} className="rounded-2xl bg-card border border-border p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[17px] font-black">{areaLabel[d.area] ?? d.area}</h3>
                  <span className="flex items-center gap-1">
                    <span className="mr-1.5 text-[12px] font-bold text-muted-foreground">{levelLabel[d.level]}</span>
                    {[1, 2, 3].map((i) => (
                      <span key={i} aria-hidden="true" className={`w-5 h-2 rounded-full ${i <= d.level ? "bg-amber-500" : "bg-muted"}`} />
                    ))}
                  </span>
                </div>
                <p className="text-[14px] text-muted-foreground leading-relaxed break-keep">{d.tone}</p>
                {slug && (
                  <Link data-nf-track="area_list" href={`/${lang}/clubs/${slug}`} className="inline-block text-[12px] text-brand-amber underline underline-offset-2">
                    {areaLabel[d.area]} {t("클럽 보기", "clubs", "のクラブ", "夜店", "夜店")} →
                  </Link>
                )}
              </div>
            );
          })}
        </section>

        {/* 실제로 규정을 명시한 클럽만 원문 그대로 — 개수가 적으므로 부풀리지 않는다 */}
        {stated.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-[20px] font-black tracking-tight">
              {t("드레스코드를 명시한 클럽", "Clubs that state a dress code", "ドレスコードを明記しているクラブ", "明确写出着装要求的夜店", "明確寫出服裝規定的夜店")}
            </h2>
            <ul className="space-y-2">
              {stated.map((c) => {
                const nameEn = c.name_en?.trim();
                const areaSlug = canonicalAreaSlug(c.area);
                const slug = nameEn ? clubSlug(nameEn) : null;
                return (
                  <li key={c.name} className="flex items-start justify-between gap-3 text-[13px] rounded-xl bg-card border border-border p-3">
                    {slug && areaSlug ? (
                      <Link data-nf-track="club_detail" href={`/${lang}/clubs/${areaSlug}/${slug}`} className="font-bold hover:text-brand-amber transition-colors shrink-0">
                        {nameEn}
                      </Link>
                    ) : (
                      <span className="font-bold shrink-0">{nameEn || c.name}</span>
                    )}
                    <span className="text-right text-muted-foreground">
                      {translateClubMeta(c.dresscode ?? "", lang)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="text-[13px] text-muted-foreground leading-relaxed break-keep">
              {t(
                "드레스코드를 명시한 클럽은 대부분 같은 말을 씁니다: 슬리퍼·쪼리 금지. 상의보다 발이 먼저 걸립니다.",
                "Most clubs that spell out a dress code write the same thing: no slippers, no flip-flops. Your feet get judged before your shirt does.",
                "ドレスコードを明記しているクラブのほとんどが同じことを書いています：スリッパ・ビーチサンダル禁止。トップスより足元が先に見られます。",
                "明确写出着装要求的夜店，大多写的是同一件事：不能穿拖鞋、人字拖。鞋子比上衣先被看。",
                "明確寫出服裝規定的夜店，大多寫的是同一件事：不能穿拖鞋、夾腳拖。鞋子比上衣先被看。"
              )}
            </p>
            <p className="text-[12px] text-muted-foreground leading-relaxed break-keep">
              {t(
                "나머지 클럽은 드레스코드를 따로 공지하지 않습니다 — 문 앞 재량으로 판단합니다.",
                "The rest don't publish a dress code — it's left to door discretion.",
                "その他のクラブはドレスコードを公示していません — 入口の裁量で判断されます。",
                "其他夜店没有公布着装要求 — 由门口自行判断。",
                "其他夜店沒有公布服裝規定 — 由門口自行判斷。"
              )}
            </p>
          </section>
        )}

        {/* 본문 마지막(FAQ) 섹션 위 */}
        <AgodaStrip lang={lang} placement="foreign_info" area={null} />

        <section className="space-y-4">
          <h2 className="text-[20px] font-black tracking-tight">
            {t("자주 묻는 질문", "Common questions", "よくある質問", "常见问题", "常見問題")}
          </h2>
          <FaqAccordion faqs={faqs} />
        </section>

        <nav className="flex flex-wrap gap-2">
          <Link data-nf-track="guide_entry_rules" href={`/${lang}/club-entry-rules`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("입장 규정", "Entry rules", "入場ルール", "入场规定", "入場規定")}
          </Link>
          <Link data-nf-track="guide_prices" href={`/${lang}/club-prices`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("입장료", "Entry fees", "入場料", "入场费", "入場費")}
          </Link>
          <Link data-nf-track="guide_hours" href={`/${lang}/club-hours`} className="px-3 py-1.5 rounded-full bg-muted border border-border text-[12px] font-bold hover:text-brand-amber">
            {t("영업시간", "Opening hours", "営業時間", "营业时间", "營業時間")}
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
