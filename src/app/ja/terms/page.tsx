import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 이용약관(ja, 2026-12-11 전면 개정) — en/terms와 같은 내용의 번역. 개정 이유·원칙은 en/terms 주석 참조.

export const metadata: Metadata = {
  title: { absolute: "利用規約 — NightFlow ソウル" },
  description: "外国人ゲスト向けNightFlow利用規約。NightFlowはオンライン仲介者です。前払い・デポジット・予約手数料はなく、当日クラブへ直接お支払いいただきます。",
  alternates: {
    canonical: "https://nightflow.kr/ja/terms",
    languages: {
      "ko-KR": "https://nightflow.kr/terms",
      "en-US": "https://nightflow.kr/en/terms",
      "ja-JP": "https://nightflow.kr/ja/terms",
    },
  },
};

export default function JaTermsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/ja" className="text-[14px] text-muted-foreground hover:text-foreground">← 戻る</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            利用規約
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">適用範囲</p>
          <p>この規約は、NightFlowの英語・日本語・中国語ページから送られるテーブルのリクエストに適用されます。韓国語サービスには<Link href="/terms" className="underline hover:text-brand-amber">韓国語の規約</Link>が適用されます。翻訳は便宜のためのもので、内容が異なる場合は<Link href="/en/terms" className="underline hover:text-brand-amber">英語版</Link>が適用されます。</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. NightFlowについて</h2>
            <p>NightFlowは{BUSINESS_INFO.companyName}（MadDawid、大韓民国）が運営しています。NightFlowはオンライン通信販売の仲介者で、お客様のテーブルのリクエストを提携クラブとその担当者（MD）に伝え、やり取りをお手伝いします。</p>
            <p>NightFlowはお客様とクラブとの取引の当事者ではありません。MadDawidは通信販売仲介者であり、クラブテーブル予約に関する義務と責任はMD（販売者）にあります。テーブル、料金、入場、当日のサービスはクラブが責任を負います。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. ご利用条件</h2>
            <p>韓国の飲酒可能年齢（生まれ年で数え、韓国式で19歳以上）であることが必要です。クラブは入口で身分証を確認します。パスポートの原本をお持ちください。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. リクエストと予約内容</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>リクエストの送信はお問い合わせにすぎず、お客様を拘束するものではありません。</li>
              <li>クラブに確認し、当日より前に内容（料金や含まれるものなど）を書面でお送りします。お客様がその内容に同意するまで、何も手配されません。</li>
              <li>料金は各クラブが決め、日付・イベント・人数によって異なる場合があります。NightFlowに表示される料金は目安で、クラブからの書面の内容が適用されます。</li>
              <li>空き状況は保証されません。クラブがリクエストをお断りすることがあります。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 料金とお支払い</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>NightFlowは前払いやデポジットを受け取らず、カード情報も収集しません。</li>
              <li>NightFlowがお客様に手数料を請求することはありません。</li>
              <li>お支払いは当日、クラブの料金でクラブへ直接行います。合意した内容以外の注文はクラブが請求します。利用できる支払方法はクラブによって異なる場合があります。</li>
              <li>NightFlowは提携クラブから手数料を受け取ることがあります。お客様のお支払い額は変わりません。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 変更とキャンセル</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>NightFlowまたは担当者に連絡すれば、いつでも変更・キャンセルできます。NightFlowが費用を請求することはありません。クラブが席を解放できるよう、できるだけ早くお知らせください。</li>
              <li>遅れて到着した場合、席がいつまでも確保されるとは限りません。直前の変更についてはクラブ独自のルールがある場合があります。詳しくは<Link href="/ja/refund-policy" className="text-brand-amber underline">キャンセル・返金ポリシー</Link>をご覧ください。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 当日の入場</h2>
            <p>入場は当日クラブが判断します（身分証、ドレスコード、酔いの程度、混雑状況など）。NightFlowは入場や特定のテーブルを保証できません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. お客様の責任</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>パスポートの氏名を含め、正確な情報を提供してください。</li>
              <li>クラブのルールと韓国の法律を守ってください。</li>
              <li>注文したものはクラブにお支払いください。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 責任</h2>
            <p>仲介者として、NightFlowは法律で認められる範囲で、クラブの行為・料金・入場判断・サービスについて責任を負いません。ただし、NightFlow自身の故意または重大な過失による責任、および韓国の法律上制限できない責任は制限されません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">9. 個人情報</h2>
            <p>お客様の情報の取り扱いは<Link href="/ja/privacy" className="text-brand-amber underline">プライバシーポリシー</Link>をご覧ください。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">10. 紛争と準拠法</h2>
            <p>まずは<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>までご連絡ください。本規約は大韓民国の法律に準拠します。紛争は韓国の民事訴訟法に基づく管轄裁判所に提起でき、韓国消費者院または電子取引紛争調停委員会に調停を申請することもできます。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">11. 規約の変更</h2>
            <p>変更は、施行の7日前まで（お客様に不利な変更は30日前まで）にこのページでお知らせします。</p>
          </section>

          <section className="space-y-2 pt-6 border-t border-border text-[13px] text-muted-foreground">
            <p>{BUSINESS_INFO.companyName}（MadDawid）· 代表 {BUSINESS_INFO.ceo} · 事業者登録番号 {BUSINESS_INFO.businessNumber} · 通信販売業申告番号 {BUSINESS_INFO.mailOrderSalesNumber}</p>
            <p>{BUSINESS_INFO.address} · {BUSINESS_INFO.email}</p>
            <p>2026年12月11日施行。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
