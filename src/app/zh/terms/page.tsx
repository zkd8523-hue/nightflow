import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 이용약관(zh, 2026-12-11 전면 개정) — en/terms와 같은 내용의 번역. 개정 이유·원칙은 en/terms 주석 참조.

export const metadata: Metadata = {
  title: { absolute: "服务条款 — NightFlow 首尔" },
  description: "NightFlow 面向外国客人的服务条款：NightFlow 是线上中介。不预付、不收订金、不收预订费，当晚直接向夜店付款。",
  alternates: {
    canonical: "https://nightflow.kr/zh/terms",
    languages: {
      "ko-KR": "https://nightflow.kr/terms",
      "en-US": "https://nightflow.kr/en/terms",
      "zh-CN": "https://nightflow.kr/zh/terms",
    },
  },
};

export default function ZhTermsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            服务条款
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">适用范围</p>
          <p>本条款适用于通过 NightFlow 英文、日文、中文页面提交的卡座申请。韩文服务适用<Link href="/terms" className="underline hover:text-brand-amber">韩文条款</Link>。翻译仅为方便阅读，如各版本内容不一致，以<Link href="/en/terms" className="underline hover:text-brand-amber">英文版</Link>为准。</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 关于 NightFlow</h2>
            <p>NightFlow 由 {BUSINESS_INFO.companyName}（MadDawid，大韩民国）运营。NightFlow 是线上通信销售中介：我们把您的卡座申请转达给合作夜店及其负责人（MD），并协助双方沟通。</p>
            <p>NightFlow 不是您与夜店之间交易的当事方。MadDawid 为电子商务中介，夜店卡座预订的义务与责任由 MD（卖家）承担。卡座、价格、入场及当晚服务由夜店负责。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 使用资格</h2>
            <p>您必须达到韩国法定饮酒年龄（按出生年份计算，韩国标准 19 岁以上）。夜店会在门口查验证件，请携带护照原件。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 申请与预订内容</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>提交申请只是咨询，不会对您产生任何约束。</li>
              <li>我们会向夜店确认，并在当晚之前以书面形式发送详情（例如价格和包含的内容）。在您同意这些内容之前，不会做任何安排。</li>
              <li>价格由各夜店自行决定，可能因日期、活动和人数而不同。NightFlow 上显示的价格仅供参考，以夜店的书面内容为准。</li>
              <li>不保证一定有位。夜店可能拒绝申请。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 费用与付款</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>NightFlow 不收取预付款或订金，也不收集您的银行卡信息。</li>
              <li>NightFlow 不向您收取任何费用。</li>
              <li>您在当晚按夜店的价格直接向夜店付款。超出约定内容的消费由夜店另行收费。可用的付款方式可能因夜店而异。</li>
              <li>NightFlow 可能会从合作夜店收取服务费，这不会改变您支付的价格。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 变更与取消</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>您可以随时联系 NightFlow 或负责人变更或取消，NightFlow 不收取任何费用。请尽早告知，以便夜店释放卡座。</li>
              <li>如果您迟到，卡座不一定会一直保留；夜店对临时变更可能有自己的规定。详见<Link href="/zh/refund-policy" className="text-brand-amber underline">取消与退款政策</Link>。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 当晚入场</h2>
            <p>是否能入场由夜店当晚决定（例如证件、着装要求、醉酒程度、场内人数）。NightFlow 无法保证入场或特定卡座。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. 您的责任</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>提供准确的信息，包括护照上的姓名。</li>
              <li>遵守夜店规定和韩国法律。</li>
              <li>为您点的消费向夜店付款。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 责任</h2>
            <p>作为中介，在法律允许的范围内，NightFlow 不对夜店的行为、价格、入场决定或服务负责。但这不限制 NightFlow 因自身故意或重大过失而应承担的责任，也不限制依韩国法律不能限制的责任。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">9. 个人信息</h2>
            <p>我们如何处理您的信息，请参阅<Link href="/zh/privacy" className="text-brand-amber underline">隐私政策</Link>。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">10. 争议与适用法律</h2>
            <p>请先联系 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>。本条款适用大韩民国法律。争议可依韩国《民事诉讼法》向有管辖权的法院提起，您也可以向韩国消费者院或电子交易纠纷调解委员会申请调解。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">11. 条款变更</h2>
            <p>条款变更将在生效前至少 7 天（对您不利的变更至少 30 天）在本页公告。</p>
          </section>

          <section className="space-y-2 pt-6 border-t border-border text-[13px] text-muted-foreground">
            <p>{BUSINESS_INFO.companyName}（MadDawid）· 代表 {BUSINESS_INFO.ceo} · 营业执照号 {BUSINESS_INFO.businessNumber} · 通信销售业申报号 {BUSINESS_INFO.mailOrderSalesNumber}</p>
            <p>{BUSINESS_INFO.address} · {BUSINESS_INFO.email}</p>
            <p>自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
