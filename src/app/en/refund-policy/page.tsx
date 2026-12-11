import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 취소·환불 정책(en, 2026-12-11 전면 개정) — 현재 운영(Model B) 기준.
// 선결제·예약금이 없어 NightFlow를 통한 환불 대상 자체가 없다. 이전 판(48/24시간 단계 환불·WeChat Pay 등)은 운영과 달라 폐기.
// 현장 결제는 손님–클럽 간 거래라 클럽 정책·소비자법을 따른다. 클럽 취소 시 대안은 "가능하면 도움"까지만(보장 X).

export const metadata: Metadata = {
  title: { absolute: "Cancellation & Refund Policy — NightFlow Seoul" },
  description:
    "NightFlow cancellation and refund policy for international guests. No prepayment or deposit — cancel any time at no charge. You pay the club directly on the night.",
  alternates: {
    canonical: "https://nightflow.kr/en/refund-policy",
    languages: {
      "ko-KR": "https://nightflow.kr/refund-policy",
      "en-US": "https://nightflow.kr/en/refund-policy",
      "zh-CN": "https://nightflow.kr/zh/refund-policy",
      "ja-JP": "https://nightflow.kr/ja/refund-policy",
    },
  },
};

export default function EnRefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/en" className="text-[14px] text-muted-foreground hover:text-foreground">← Back</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            Cancellation & Refund Policy
          </h1>
        </div>

        <div className="space-y-3">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-money mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-money">No prepayment through NightFlow</p>
              <p className="text-[13px] text-muted-foreground mt-1">NightFlow does not take prepayment or a deposit and does not collect your card details. So there is nothing to refund through NightFlow.</p>
            </div>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-brand-amber">Cancel or change any time — free</p>
              <p className="text-[13px] text-muted-foreground mt-1">NightFlow charges nothing for changes or cancellations.</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. Scope</h2>
            <p>This policy applies to table requests made by international guests through NightFlow’s English, Japanese and Chinese pages.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. Changes and cancellation</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Contact NightFlow or your host to change or cancel. Please tell us as early as possible so the club can release the table.</li>
              <li>Tables may not be held indefinitely if you arrive late. The club may have its own rules for late changes.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. Payments made at the club</h2>
            <p>You pay the club directly on the night. That payment is between you and the club, so any refund for it follows the club’s policy and Korean consumer law. If you need to raise an issue with the club, we will help you communicate with them.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. If the club cancels</h2>
            <p>We will let you know as soon as we can and, where possible, help you look for an alternative. Availability of an alternative cannot be guaranteed.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. Disputes</h2>
            <p>Contact us first at <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>. You may also apply for mediation through the Korea Consumer Agency or the E-Commerce Dispute Mediation Committee.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. Changes to this policy</h2>
            <p>We will announce changes on this page at least 7 days before they take effect, or at least 30 days before for changes that are unfavorable to you.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">Business Information</h2>
            <div className="text-[13px] text-muted-foreground space-y-1">
              <p>Company: {BUSINESS_INFO.companyName} (MadDawid)</p>
              <p>CEO: {BUSINESS_INFO.ceo}</p>
              <p>Business Registration No.: {BUSINESS_INFO.businessNumber}</p>
              <p>E-commerce Registration No.: {BUSINESS_INFO.mailOrderSalesNumber}</p>
              <p>Address: {BUSINESS_INFO.address}</p>
              <p>Customer Service: {BUSINESS_INFO.tel}</p>
              <p>Email: {BUSINESS_INFO.email}</p>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-border">
            <p className="text-[13px] text-muted-foreground">Effective from December 11, 2026.</p>
          </section>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div className="text-[13px] text-foreground/80">
            <p className="font-bold text-brand-amber mb-1">Need help?</p>
            <p>
              Contact us at{" "}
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
