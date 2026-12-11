import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 취소·환불 정책(zh-tw, 2026-12-11 전면 개정) — 현재 운영(Model B) 기준.
// 선결제·예약금이 없어 NightFlow를 통한 환불 대상 자체가 없다. 이전 판(48/24시간 단계 환불·WeChat Pay 등)은 운영과 달라 폐기.
// 현장 결제는 손님–클럽 간 거래라 클럽 정책·소비자법을 따른다. 클럽 취소 시 대안은 "가능하면 도움"까지만(보장 X).

export const metadata: Metadata = {
  title: { absolute: "取消與退款政策 — NightFlow 首爾" },
  description:
    "NightFlow 外國客人取消與退款政策。不預付、不收訂金，隨時免費取消。當晚直接向夜店付款。",
  alternates: {
    canonical: "https://nightflow.kr/zh-tw/refund-policy",
    languages: {
      "ko-KR": "https://nightflow.kr/refund-policy",
      "en-US": "https://nightflow.kr/en/refund-policy",
      "zh-CN": "https://nightflow.kr/zh/refund-policy",
      "zh-TW": "https://nightflow.kr/zh-tw/refund-policy",
      "zh-Hant": "https://nightflow.kr/zh-tw/refund-policy",
      "zh-HK": "https://nightflow.kr/zh-tw/refund-policy",
      "ja-JP": "https://nightflow.kr/ja/refund-policy",
    },
  },
};

export default function ZhTwRefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh-tw" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            取消與退款政策
          </h1>
        </div>

        <div className="space-y-3">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-money mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-money">不透過 NightFlow 預付</p>
              <p className="text-[13px] text-muted-foreground mt-1">NightFlow 不收取預付款或訂金，也不收集您的信用卡資料，因此沒有需要透過 NightFlow 退款的款項。</p>
            </div>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-brand-amber">隨時變更或取消，免費</p>
              <p className="text-[13px] text-muted-foreground mt-1">變更或取消時 NightFlow 不收取任何費用。</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 適用範圍</h2>
            <p>本政策適用於外國客人透過 NightFlow 英文、日文、中文頁面送出的包廂申請。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 變更與取消</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>如需變更或取消，請聯絡 NightFlow 或負責人。請儘早告知，讓夜店能釋出包廂。</li>
              <li>如果您遲到，包廂不一定會一直保留。夜店對臨時變更可能有自己的規定。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 在夜店的付款</h2>
            <p>您在當晚直接向夜店付款。這筆付款是您與夜店之間的交易，相關退款依夜店的政策和韓國消費者相關法律處理。如需向夜店反映問題，我們會協助溝通。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 如果夜店取消</h2>
            <p>我們會儘快通知您，並在可能的情況下協助尋找替代選擇。無法保證一定有替代選擇。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 爭議</h2>
            <p>請先聯絡 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>。您也可以向韓國消費者院或電子交易紛爭調解委員會申請調解。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 政策變更</h2>
            <p>政策變更將在生效前至少 7 天（對您不利的變更至少 30 天）在本頁公告。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">經營者資訊</h2>
            <div className="text-[13px] text-muted-foreground space-y-1">
              <p>公司: {BUSINESS_INFO.companyName} (MadDawid)</p>
              <p>代表: {BUSINESS_INFO.ceo}</p>
              <p>營業登記號: {BUSINESS_INFO.businessNumber}</p>
              <p>通訊銷售業申報號: {BUSINESS_INFO.mailOrderSalesNumber}</p>
              <p>地址: {BUSINESS_INFO.address}</p>
              <p>客服電話: {BUSINESS_INFO.tel}</p>
              <p>信箱: {BUSINESS_INFO.email}</p>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-border">
            <p className="text-[13px] text-muted-foreground">翻譯僅為方便閱讀，如各版本內容不一致，以英文版為準。</p>
            <p className="text-[13px] text-muted-foreground">自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div className="text-[13px] text-foreground/80">
            <p className="font-bold text-brand-amber mb-1">需要協助？</p>
            <p>
              聯絡我們：{" "}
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
