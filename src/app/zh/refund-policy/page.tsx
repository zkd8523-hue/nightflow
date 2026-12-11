import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 취소·환불 정책(zh, 2026-12-11 전면 개정) — 현재 운영(Model B) 기준.
// 선결제·예약금이 없어 NightFlow를 통한 환불 대상 자체가 없다. 이전 판(48/24시간 단계 환불·WeChat Pay 등)은 운영과 달라 폐기.
// 현장 결제는 손님–클럽 간 거래라 클럽 정책·소비자법을 따른다. 클럽 취소 시 대안은 "가능하면 도움"까지만(보장 X).

export const metadata: Metadata = {
  title: { absolute: "取消与退款政策 — NightFlow 首尔" },
  description:
    "NightFlow 面向外国客人的取消与退款政策。不预付、不收订金，随时免费取消。当晚直接向夜店付款。",
  alternates: {
    canonical: "https://nightflow.kr/zh/refund-policy",
    languages: {
      "ko-KR": "https://nightflow.kr/refund-policy",
      "en-US": "https://nightflow.kr/en/refund-policy",
      "zh-CN": "https://nightflow.kr/zh/refund-policy",
      "ja-JP": "https://nightflow.kr/ja/refund-policy",
    },
  },
};

export default function ZhRefundPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            取消与退款政策
          </h1>
        </div>

        <div className="space-y-3">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-money mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-money">不通过 NightFlow 预付</p>
              <p className="text-[13px] text-muted-foreground mt-1">NightFlow 不收取预付款或订金，也不收集您的银行卡信息，因此没有需要通过 NightFlow 退款的款项。</p>
            </div>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold text-brand-amber">随时变更或取消，免费</p>
              <p className="text-[13px] text-muted-foreground mt-1">变更或取消时 NightFlow 不收取任何费用。</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 适用范围</h2>
            <p>本政策适用于外国客人通过 NightFlow 英文、日文、中文页面提交的卡座申请。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 变更与取消</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>如需变更或取消，请联系 NightFlow 或负责人。请尽早告知，以便夜店释放卡座。</li>
              <li>如果您迟到，卡座不一定会一直保留。夜店对临时变更可能有自己的规定。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 在夜店的付款</h2>
            <p>您在当晚直接向夜店付款。该笔付款是您与夜店之间的交易，相关退款依夜店的政策和韩国消费者相关法律处理。如需向夜店反映问题，我们会协助沟通。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 如果夜店取消</h2>
            <p>我们会尽快通知您，并在可能的情况下协助寻找替代选择。无法保证一定有替代选择。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 争议</h2>
            <p>请先联系 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>。您也可以向韩国消费者院或电子交易纠纷调解委员会申请调解。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 政策变更</h2>
            <p>政策变更将在生效前至少 7 天（对您不利的变更至少 30 天）在本页公告。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">经营者信息</h2>
            <div className="text-[13px] text-muted-foreground space-y-1">
              <p>公司: {BUSINESS_INFO.companyName} (MadDawid)</p>
              <p>代表: {BUSINESS_INFO.ceo}</p>
              <p>营业执照号: {BUSINESS_INFO.businessNumber}</p>
              <p>通信销售业申报号: {BUSINESS_INFO.mailOrderSalesNumber}</p>
              <p>地址: {BUSINESS_INFO.address}</p>
              <p>客服电话: {BUSINESS_INFO.tel}</p>
              <p>邮箱: {BUSINESS_INFO.email}</p>
            </div>
          </section>

          <section className="space-y-2 pt-4 border-t border-border">
            <p className="text-[13px] text-muted-foreground">翻译仅为方便阅读，如各版本内容不一致，以英文版为准。</p>
            <p className="text-[13px] text-muted-foreground">自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-brand-amber mt-0.5 flex-shrink-0" />
          <div className="text-[13px] text-foreground/80">
            <p className="font-bold text-brand-amber mb-1">需要帮助？</p>
            <p>
              联系我们：{" "}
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
