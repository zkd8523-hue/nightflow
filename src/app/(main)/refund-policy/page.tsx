import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import { BUSINESS_INFO } from "@/lib/business-info";

// 2026-12-11 현재 운영(Model B) 기준 재작성.
// 외국인 선결제·깃발 매칭 선결제·결제대행사(PG) 조항 삭제 → 손님은 클럽에 현장 직접 결제, 회사는 결제를 받지 않음.
// 회사가 직접 돈을 받는 유일한 상품인 MD 크레딧(1개=100원, 계좌이체 충전)의 청약철회·환불 조항 추가.

export const metadata: Metadata = {
  title: "취소·환불 정책",
  description:
    "나이트플로우(NightFlow) 취소·환불 정책. 손님은 선결제·예약금 없이 클럽에 현장에서 직접 결제하며 언제든 무료로 취소할 수 있습니다. MD 크레딧 청약철회·환불 기준 안내.",
  alternates: {
    canonical: "https://nightflow.kr/refund-policy",
    languages: {
      "ko-KR": "https://nightflow.kr/refund-policy",
      "en-US": "https://nightflow.kr/en/refund-policy",
      "zh-CN": "https://nightflow.kr/zh/refund-policy",
      "ja-JP": "https://nightflow.kr/ja/refund-policy",
    },
  },
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <BackButton />
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            취소·환불 정책
          </h1>
        </div>

        {/* 다국어 안내 박스 */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">🌐 Multilingual / 多语言 / 多言語</p>
          <p>
            <Link href="/en/refund-policy" className="underline hover:text-brand-amber">English</Link>
            {" · "}
            <Link href="/zh/refund-policy" className="underline hover:text-brand-amber">中文</Link>
            {" · "}
            <Link href="/ja/refund-policy" className="underline hover:text-brand-amber">日本語</Link>
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">

          {/* 제1조: 적용 범위 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">제 1조 (적용 범위)</h2>
            <p>
              본 정책은 {BUSINESS_INFO.companyName}(NightFlow, 나이트플로우, 이하 &quot;회사&quot;)가 운영하는
              플랫폼에서 이루어지는 예약 요청의 취소와, 회사가 MD 회원에게 판매하는 크레딧의 청약철회·환불에 적용됩니다.
            </p>
            <p>
              회사는 통신판매중개자로서 손님과 클럽(MD) 사이 거래의 당사자가 아닙니다. 클럽 테이블 예약에 관한
              의무와 책임은 MD(판매자)에게 있습니다.
            </p>
          </section>

          {/* 제2조: 손님 예약의 취소 */}
          <section className="space-y-4">
            <h2 className="text-lg font-black text-foreground">제 2조 (손님 예약 요청의 취소)</h2>

            <div className="space-y-3">
              <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-money mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-money">회사를 통한 선결제·예약금 없음</p>
                  <p className="text-[13px] text-muted-foreground mt-1">
                    회사는 손님에게 선결제·예약금·보증금을 받지 않고 카드 정보도 수집하지 않으며, 손님에게 이용 수수료를 받지 않습니다.
                    따라서 회사를 통해 환불할 금액이 발생하지 않습니다.
                  </p>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-brand-amber">변경·취소는 언제든 무료</p>
                  <p className="text-[13px] text-muted-foreground mt-1">
                    변경이나 취소로 회사가 비용을 청구하지 않습니다. 클럽이 자리를 정리할 수 있도록 가능한 한 빨리 알려주세요.
                  </p>
                </div>
              </div>
            </div>

            <ol className="space-y-2 list-decimal pl-5">
              <li>예약 요청은 문의이며, 손님이 클럽이 안내한 예약 내용(서면)을 수락하기 전까지는 어떤 거래도 성립하지 않습니다.</li>
              <li>
                외국인 손님(영어·일본어·중국어 페이지를 통해 요청한 손님)을 포함한 모든 손님은 이용 당일 클럽에 직접 결제합니다.
                현장 결제에 대한 환불은 해당 클럽의 정책과 「전자상거래 등에서의 소비자보호에 관한 법률」 등 관계 법령에 따르며,
                회사는 손님과 클럽 사이의 소통을 돕습니다.
              </li>
              <li>손님이 늦게 도착하는 경우 자리가 계속 유지되지 않을 수 있으며, 직전 변경에 대해서는 클럽의 별도 규칙이 있을 수 있습니다.</li>
              <li>클럽 사정으로 예약이 취소되면 회사는 가능한 한 빨리 알리고, 가능한 경우 대안을 찾는 것을 돕습니다. 다만 대안이 있음을 보장하지는 않습니다.</li>
            </ol>
          </section>

          {/* 제3조: MD 크레딧 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">제 3조 (MD 크레딧의 청약철회 및 환불)</h2>
            <p>
              크레딧은 MD 회원이 플랫폼 내 유료 기능에 사용하는 이용권으로, 1개당 100원(부가세 포함)입니다.
            </p>
            <ol className="space-y-2 list-decimal pl-5">
              <li>
                충전한 크레딧 중 사용하지 않은 크레딧은 <span className="text-foreground font-bold">충전일로부터 7일 이내</span>에
                청약철회하여 전액 환불받을 수 있습니다. (「전자상거래 등에서의 소비자보호에 관한 법률」 제17조)
              </li>
              <li>충전일로부터 7일이 지난 뒤의 미사용 크레딧 환불은 요청 시 관계 법령에 따라 처리합니다.</li>
              <li>이미 사용한 크레딧은 관계 법령이 환불을 요구하는 경우를 제외하고 환불되지 않습니다.</li>
              <li>
                환불 신청은 고객센터({BUSINESS_INFO.email}, {BUSINESS_INFO.tel})로 하며, 회사는 청약철회를 확인한 날부터
                3영업일 이내에 충전에 사용한 결제수단 또는 신청자 본인 명의 계좌로 환급합니다. (같은 법 제18조)
              </li>
            </ol>
          </section>

          {/* 제4조: 분쟁 처리 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">제 4조 (분쟁 처리)</h2>
            <p>
              취소·환불과 관련한 분쟁이 발생한 경우 다음 절차에 따라 처리됩니다.
            </p>
            <ol className="space-y-2 list-decimal pl-5">
              <li>1차: 회사 고객센터({BUSINESS_INFO.email})로 문의</li>
              <li>2차: 회사 검토 및 답변 (클럽과 관련된 사안은 클럽과의 소통 지원)</li>
              <li>3차: 합의가 이루어지지 않을 경우 한국소비자원 또는 전자거래분쟁조정위원회를 통한 조정 신청</li>
            </ol>
          </section>

          {/* 제5조: 정책 변경 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">제 5조 (정책 변경)</h2>
            <p>
              회사는 관련 법령 및 정책 변경, 서비스 운영상의 필요에 따라 본 정책을
              변경할 수 있으며, 변경 시 시행일 7일 전까지 사이트 내 공지합니다.
              단, 이용자에게 불리한 변경의 경우 30일 전에 공지합니다.
            </p>
          </section>

          {/* 사업자 정보 */}
          <section className="space-y-3 pt-6 border-t border-border">
            <h2 className="text-lg font-black text-foreground">사업자 정보</h2>
            <div className="text-[13px] text-muted-foreground space-y-1">
              <p>상호: {BUSINESS_INFO.companyName}</p>
              <p>대표자: {BUSINESS_INFO.ceo}</p>
              <p>사업자등록번호: {BUSINESS_INFO.businessNumber}</p>
              <p>통신판매업 신고번호: {BUSINESS_INFO.mailOrderSalesNumber}</p>
              <p>주소: {BUSINESS_INFO.address}</p>
              <p>고객센터: {BUSINESS_INFO.tel}</p>
              <p>이메일: {BUSINESS_INFO.email}</p>
            </div>
          </section>

          {/* 시행일 */}
          <section className="space-y-2 pt-4 border-t border-border">
            <p className="text-[13px] text-muted-foreground">
              본 정책은 2026년 12월 11일부터 시행됩니다.
            </p>
          </section>
        </div>

        {/* CTA */}
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div className="text-[13px] text-foreground/80">
            <p className="font-bold text-brand-amber mb-1">고객 지원이 필요하신가요?</p>
            <p>
              취소·환불 관련 문의는{" "}
              <Link href="/contact" className="text-brand-amber underline hover:text-brand-amber">
                고객문의
              </Link>{" "}
              또는 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline hover:text-brand-amber">
                {BUSINESS_INFO.email}
              </a>로 연락해주세요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
