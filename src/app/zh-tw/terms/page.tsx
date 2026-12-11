import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 이용약관(zh-tw, 2026-12-11 전면 개정) — en/terms와 같은 내용의 번역. 개정 이유·원칙은 en/terms 주석 참조.

export const metadata: Metadata = {
  title: { absolute: "服務條款 — NightFlow 首爾" },
  description: "NightFlow 外國客人服務條款：NightFlow 是線上仲介。不預付、不收訂金、不收預訂費，當晚直接向夜店付款。",
  alternates: {
    canonical: "https://nightflow.kr/zh-tw/terms",
    languages: {
      "ko-KR": "https://nightflow.kr/terms",
      "en-US": "https://nightflow.kr/en/terms",
      "zh-CN": "https://nightflow.kr/zh/terms",
      "zh-TW": "https://nightflow.kr/zh-tw/terms",
      "zh-Hant": "https://nightflow.kr/zh-tw/terms",
      "zh-HK": "https://nightflow.kr/zh-tw/terms",
    },
  },
};

export default function ZhTwTermsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh-tw" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            服務條款
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">適用範圍</p>
          <p>本條款適用於透過 NightFlow 英文、日文、中文頁面送出的包廂申請。韓文服務適用<Link href="/terms" className="underline hover:text-brand-amber">韓文條款</Link>。翻譯僅為方便閱讀，如各版本內容不一致，以<Link href="/en/terms" className="underline hover:text-brand-amber">英文版</Link>為準。</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 關於 NightFlow</h2>
            <p>NightFlow 由 {BUSINESS_INFO.companyName}（MadDawid，大韓民國）經營。NightFlow 是線上通訊銷售仲介：我們把您的包廂申請轉達給合作夜店及其負責人（MD），並協助雙方溝通。</p>
            <p>NightFlow 不是您與夜店之間交易的當事人。MadDawid 為電子商務仲介，夜店包廂預訂的義務與責任由 MD（賣家）承擔。包廂、價格、入場及當晚服務由夜店負責。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 使用資格</h2>
            <p>您必須達到韓國法定飲酒年齡（依出生年份計算，韓國標準 19 歲以上）。夜店會在門口查驗證件，請攜帶護照正本。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 申請與預訂內容</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>送出申請只是詢問，不會對您產生任何約束。</li>
              <li>我們會向夜店確認，並在當晚之前以書面傳送詳情（例如價格和包含的內容）。在您同意這些內容之前，不會做任何安排。</li>
              <li>價格由各夜店自行決定，可能因日期、活動和人數而不同。NightFlow 上顯示的價格僅供參考，以夜店的書面內容為準。</li>
              <li>不保證一定有位。夜店可能拒絕申請。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 費用與付款</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>NightFlow 不收取預付款或訂金，也不收集您的信用卡資料。</li>
              <li>NightFlow 不向您收取任何費用。</li>
              <li>您在當晚依夜店的價格直接向夜店付款。超出約定內容的消費由夜店另行收費。可用的付款方式可能因夜店而異。</li>
              <li>NightFlow 可能會向合作夜店收取服務費，這不會改變您支付的價格。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 變更與取消</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>您可以隨時聯絡 NightFlow 或負責人變更或取消，NightFlow 不收取任何費用。請儘早告知，讓夜店能釋出包廂。</li>
              <li>如果您遲到，包廂不一定會一直保留；夜店對臨時變更可能有自己的規定。詳見<Link href="/zh-tw/refund-policy" className="text-brand-amber underline">取消與退款政策</Link>。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 當晚入場</h2>
            <p>能否入場由夜店當晚決定（例如證件、服裝規定、酒醉程度、場內人數）。NightFlow 無法保證入場或特定包廂。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. 您的責任</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>提供正確的資料，包括護照上的姓名。</li>
              <li>遵守夜店規定和韓國法律。</li>
              <li>為您點的消費向夜店付款。</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 責任</h2>
            <p>作為仲介，在法律允許的範圍內，NightFlow 不對夜店的行為、價格、入場決定或服務負責。但這不限制 NightFlow 因自身故意或重大過失而應負的責任，也不限制依韓國法律不能限制的責任。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">9. 個人資料</h2>
            <p>我們如何處理您的資料，請參閱<Link href="/zh-tw/privacy" className="text-brand-amber underline">隱私權政策</Link>。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">10. 爭議與準據法</h2>
            <p>請先聯絡 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>。本條款以大韓民國法律為準據法。爭議可依韓國《民事訴訟法》向有管轄權的法院提起，您也可以向韓國消費者院或電子交易紛爭調解委員會申請調解。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">11. 條款變更</h2>
            <p>條款變更將在生效前至少 7 天（對您不利的變更至少 30 天）在本頁公告。</p>
          </section>

          <section className="space-y-2 pt-6 border-t border-border text-[13px] text-muted-foreground">
            <p>{BUSINESS_INFO.companyName}（MadDawid）· 代表 {BUSINESS_INFO.ceo} · 營業登記號 {BUSINESS_INFO.businessNumber} · 通訊銷售業申報號 {BUSINESS_INFO.mailOrderSalesNumber}</p>
            <p>{BUSINESS_INFO.address} · {BUSINESS_INFO.email}</p>
            <p>自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
