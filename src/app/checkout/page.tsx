import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, HandCoins, CreditCard } from "lucide-react";

// 결제 안내 페이지 (noindex).
// 현재 나플은 이용자 결제를 중개하지 않으며(Model B), 이용자는 클럽(MD)에게 직접 지불한다.
// 회사 수입은 파트너 중개료. 크레딧은 2026-12-11 판매 종료(Migration 712). 문구는 (main)/terms 제8조와 맞춘다(2026-12-11).

export const metadata: Metadata = {
  title: "결제 안내 — NightFlow",
  description:
    "NightFlow 결제 안내. 이용자는 매칭된 클럽에 직접 지불하며(Model B), 회사는 결제를 중개하지 않습니다. 파트너는 확정 예약에 대한 중개료를 회사에 지급합니다.",
  alternates: { canonical: "https://nightflow.kr/checkout" },
  robots: { index: false, follow: true },
};

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-black text-foreground tracking-tight flex items-center justify-center gap-3">
            <ShieldCheck className="w-8 h-8 text-money" />
            결제 안내
          </h1>
          <p className="text-[14px] text-muted-foreground">
            나플은 이용자의 결제를 중개하지 않습니다.
          </p>
        </div>

        {/* 이용자 — 무결제 · 직접 지불 (Model B) */}
        <div className="bg-card border border-border rounded-3xl p-8 space-y-4">
          <h2 className="text-xl font-black text-foreground flex items-center gap-2">
            <HandCoins className="w-5 h-5 text-brand-amber" /> 이용자 — 무결제 · 직접 지불
          </h2>
          <p className="text-[14px] text-foreground/80 leading-relaxed">
            예약 요청이 확인되면,{" "}
            <span className="text-foreground font-bold">
              테이블 이용 금액은 이용자가 방문 당일 클럽(파트너)에게 직접 지불
            </span>
            합니다. 나플은 이 금액을 받거나 보관하지 않으며, 이용자에게 예약 수수료나
            예약금을 받지 않습니다. (내국인·외국인 동일)
          </p>
        </div>

        {/* 파트너(MD) — 중개료 */}
        <div className="bg-card border border-border rounded-3xl p-8 space-y-4">
          <h2 className="text-xl font-black text-foreground flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-brand-amber" /> 파트너 — 중개료
          </h2>
          <p className="text-[14px] text-foreground/80 leading-relaxed">
            파트너는 회사와의 별도 합의에 따라{" "}
            <span className="text-foreground font-bold">
              서비스를 통해 확정된 예약에 대한 중개료
            </span>
            를 회사에 지급합니다. 중개료는 이용자가 내는 금액에 따로 더해지지 않습니다.
            파트너 크레딧은 2026년 12월 11일 판매를 종료했으며, 그 전에 충전하고 쓰지 않은 크레딧은
            요청 시 전액 환불합니다.
          </p>
          <p className="text-[13px] text-muted-foreground">
            자세한 내용은{" "}
            <Link href="/terms" className="text-brand-amber underline hover:text-brand-amber">
              이용약관
            </Link>
            을 참고하세요.
          </p>
        </div>
      </div>
    </div>
  );
}
