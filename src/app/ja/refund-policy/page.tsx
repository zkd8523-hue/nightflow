import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 취소·환불 정책(ja, 2026-12-11 전면 개정) — 현재 운영(Model B) 기준.
// 선결제·예약금이 없어 NightFlow를 통한 환불 대상 자체가 없다. 이전 판(48/24시간 단계 환불·WeChat Pay 등)은 운영과 달라 폐기.
// 현장 결제는 손님–클럽 간 거래라 클럽 정책·소비자법을 따른다. 클럽 취소 시 대안은 "가능하면 도움"까지만(보장 X).

export const metadata: Metadata = {
  title: { absolute: "キャンセル・返金ポリシー — NightFlow ソウル" },
  description:
    "外国人ゲスト向けNightFlowキャンセル・返金ポリシー。前払い・デポジットはなく、キャンセルはいつでも無料。当日クラブへ直接お支払いいただきます。",
  alternates: {
    canonical: "https://nightflow.kr/ja/refund-policy",
    languages: {
      "ko-KR": "https://nightflow.kr/refund-policy",
      "en-US": "https://nightflow.kr/en/refund-policy",
      "zh-CN": "https://nightflow.kr/zh/refund-policy",
      "ja-JP": "https://nightflow.kr/ja/refund-policy",
    },
  },
};

export default function JaRefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/ja" className="text-[14px] text-muted-foreground hover:text-foreground">← 戻る</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            キャンセル・返金ポリシー
          </h1>
        </div>

        <div className="space-y-3">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-money mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-money">NightFlowへの前払いはありません</p>
              <p className="text-[13px] text-muted-foreground mt-1">NightFlowは前払いやデポジットを受け取らず、カード情報も収集しません。そのため、NightFlowを通じて返金するものはありません。</p>
            </div>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-brand-amber">変更・キャンセルはいつでも無料</p>
              <p className="text-[13px] text-muted-foreground mt-1">変更やキャンセルでNightFlowが費用を請求することはありません。</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 適用範囲</h2>
            <p>このポリシーは、NightFlowの英語・日本語・中国語ページから外国人ゲストが送るテーブルのリクエストに適用されます。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 変更とキャンセル</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>変更・キャンセルはNightFlowまたは担当者にご連絡ください。クラブが席を解放できるよう、できるだけ早くお知らせください。</li>
              <li>遅れて到着した場合、席がいつまでも確保されるとは限りません。直前の変更についてはクラブ独自のルールがある場合があります。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. クラブでのお支払い</h2>
            <p>お支払いは当日クラブへ直接行います。このお支払いはお客様とクラブとの間のものであり、返金はクラブのポリシーと韓国の消費者関連法に従います。クラブに問題を伝える必要がある場合は、やり取りをお手伝いします。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. クラブ側の都合で取り消しになった場合</h2>
            <p>できるだけ早くお知らせし、可能であれば代わりの候補探しをお手伝いします。代わりが見つかることは保証できません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 紛争</h2>
            <p>まずは<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>までご連絡ください。韓国消費者院または電子取引紛争調停委員会に調停を申請することもできます。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. ポリシーの変更</h2>
            <p>変更は、施行の7日前まで（お客様に不利な変更は30日前まで）にこのページでお知らせします。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">事業者情報</h2>
            <div className="text-[13px] text-muted-foreground space-y-1">
              <p>会社名: {BUSINESS_INFO.companyName} (MadDawid)</p>
              <p>代表: {BUSINESS_INFO.ceo}</p>
              <p>事業者登録番号: {BUSINESS_INFO.businessNumber}</p>
              <p>通信販売業申告番号: {BUSINESS_INFO.mailOrderSalesNumber}</p>
              <p>住所: {BUSINESS_INFO.address}</p>
              <p>カスタマーサービス: {BUSINESS_INFO.tel}</p>
              <p>メール: {BUSINESS_INFO.email}</p>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-border">
            <p className="text-[13px] text-muted-foreground">翻訳は便宜のためのもので、内容が異なる場合は英語版が適用されます。</p>
            <p className="text-[13px] text-muted-foreground">2026年12月11日施行。</p>
          </section>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div className="text-[13px] text-foreground/80">
            <p className="font-bold text-brand-amber mb-1">お困りですか？</p>
            <p>
              お問い合わせ：{" "}
              <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline hover:text-brand-amber">
                {BUSINESS_INFO.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
