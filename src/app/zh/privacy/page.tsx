import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 2026-12-11 Model B 기준 재작성: 결제 대행(Eximbay 등)·카드 정보 문구 제거,
// 외국인 테이블 요청 항목 / 클럽·MD 제3자 제공 / 처리위탁·국외이전(Resend 포함) 반영.

export const metadata: Metadata = {
  title: { absolute: "隐私政策 — NightFlow 首尔" },
  description: "NightFlow 面向外国客人的隐私政策摘要：卡座申请收集的信息、提供对象、境外处理及您的权利。不收集银行卡或支付信息。",
  alternates: {
    canonical: "https://nightflow.kr/zh/privacy",
    languages: {
      "ko-KR": "https://nightflow.kr/privacy",
      "en-US": "https://nightflow.kr/en/privacy",
      "zh-CN": "https://nightflow.kr/zh/privacy",
    },
  },
};

export default function ZhPrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            隐私政策（摘要）
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">完整韩文版</p>
          <p>
            具有法律效力的完整版本为韩文：{" "}
            <Link href="/privacy" className="underline hover:text-brand-amber">
              nightflow.kr/privacy
            </Link>
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 我们收集的信息</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>卡座申请：</b>护照上的姓名、通讯软件联系方式（如 WhatsApp、LINE、微信、Instagram）、电子邮箱、偏好语言</li>
              <li><b>预订内容：</b>日期、区域、人数、预算、偏好的夜店和酒水，以及您填写的备注</li>
              <li><b>自动收集：</b>访问日志、IP 地址、浏览器和设备信息、Cookie 等识别符</li>
              <li><b>如您登录：</b>从 Kakao 或 Google 获得的账户信息（账户 ID、昵称、邮箱等）</li>
            </ul>
            <p>NightFlow 不收取预付款，也不收集银行卡等支付信息。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 使用目的</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>与夜店安排您的预订并与您沟通</li>
              <li>发送预订详情和提醒</li>
              <li>防止滥用和虚假申请</li>
              <li>改进服务（统计与分析）</li>
              <li>履行法律义务和处理纠纷</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 向夜店提供（第三方提供）</h2>
            <p>为安排预订，我们会向负责您申请的合作夜店或其 MD（卡座负责人）提供以下信息：</p>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>接收方：</b>负责您预订的合作夜店／MD（大韩民国）</li>
              <li><b>项目：</b>姓名、人数、日期和预订内容；联系方式仅在安排或确认预订需要时提供</li>
              <li><b>目的：</b>确认空位、准备卡座、在门口核对身份</li>
              <li><b>保留期限：</b>至预订完成为止（法律要求夜店保存的情况除外）</li>
            </ul>
            <p>在法律要求时，我们会向公共机关提供信息。我们不会出售您的个人信息。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 委托处理与境外转移</h2>
            <p>我们使用以下服务商，其中部分在韩国境外处理数据。数据在您使用服务或提交申请时通过网络传输，并保存至委托合同结束或第 5 条规定的保留期限届满。</p>
            <ul className="space-y-2 list-disc pl-5 text-[14px]">
              <li><b>Supabase Inc.</b> — 国家: 美国 · 项目: 服务全部数据，包括申请内容 · 目的: 数据库与服务器托管</li>
              <li><b>Vercel Inc.</b> — 国家: 美国 · 项目: 访问日志、IP、请求头 · 目的: 网站托管</li>
              <li><b>Google LLC (Google Analytics)</b> — 国家: 美国 · 项目: 使用事件、Cookie 识别符、设备和浏览器信息（不含姓名和联系方式） · 目的: 使用统计</li>
              <li><b>Resend</b> — 国家: 美国 · 项目: 电子邮箱、姓名、预订内容 · 目的: 发送预订邮件</li>
              <li><b>Google LLC (Google Login)</b> — 国家: 美国 · 项目: 登录账户信息 · 目的: 社交登录</li>
              <li><b>Kakao Corp.</b> — 国家: 大韩民国 · 项目: 登录账户信息 · 目的: 社交登录</li>
              <li><b>SOLAPI</b> — 国家: 大韩民国 · 项目: 电话号码（仅限韩国会员） · 目的: 短信／KakaoTalk 通知</li>
              <li><b>PortOne (Korea PortOne Inc.)</b> — 国家: 大韩民国 · 项目: 购买点数时的支付信息（仅限合作 MD 账户，客人预订不使用） · 目的: 支付处理</li>
            </ul>
            <p>如您不希望数据转移至境外，请不要提交申请。部分转移是提供服务所必需的，没有这些转移将无法处理申请。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 保留期限</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>预订和申请记录：5 年（《电子商务消费者保护法》）</li>
              <li>消费者投诉及纠纷处理记录：3 年（同法）</li>
              <li>访问日志：3 个月（《通信秘密保护法》）</li>
              <li>账户信息（如您登录）：至注销账户为止，另加 30 天恢复期</li>
            </ul>
            <p>保留期限届满后，以无法恢复的方式删除。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 您的权利</h2>
            <p>您可随时发送邮件至 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>，要求查阅、更正、删除个人信息或停止处理。法律要求保存的信息在保留期限届满前不能删除。我们将在 10 天内处理。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. 安全措施</h2>
            <p>我们使用加密连接（HTTPS/TLS）、访问控制和访问记录，并遵守韩国《个人信息保护法》（PIPA）。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 个人信息保护负责人及联系方式</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>个人信息保护负责人：{BUSINESS_INFO.ceo}（代表，{BUSINESS_INFO.companyName} / MadDawid）</li>
              <li>邮箱：<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a></li>
              <li>电话：{BUSINESS_INFO.tel}</li>
            </ul>
          </section>

          <section className="space-y-3 pt-6 border-t border-border">
            <p className="text-[13px] text-muted-foreground">本页为中文摘要，具有法律效力的是韩文版本。翻译仅为方便阅读，如各翻译版本内容不一致，以英文版为准。自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
