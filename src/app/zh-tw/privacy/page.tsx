import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 2026-12-11 Model B 기준 재작성: 결제 대행(Eximbay 등)·카드 정보 문구 제거,
// 외국인 테이블 요청 항목 / 클럽·MD 제3자 제공 / 처리위탁·국외이전(Resend 포함) 반영.

export const metadata: Metadata = {
  title: { absolute: "隱私政策 — NightFlow 首爾" },
  description: "NightFlow 外國客人隱私政策摘要：訂桌申請蒐集的資料、提供對象、境外處理及您的權利。不蒐集信用卡或付款資料。",
  alternates: {
    canonical: "https://nightflow.kr/zh-tw/privacy",
    languages: {
      "ko-KR": "https://nightflow.kr/privacy",
      "en-US": "https://nightflow.kr/en/privacy",
      "zh-CN": "https://nightflow.kr/zh/privacy",
      "zh-TW": "https://nightflow.kr/zh-tw/privacy",
      "zh-Hant": "https://nightflow.kr/zh-tw/privacy",
      "zh-HK": "https://nightflow.kr/zh-tw/privacy",
    },
  },
};

export default function ZhTwPrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/zh-tw" className="text-[14px] text-muted-foreground hover:text-foreground">← 返回</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            隱私政策（摘要）
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">完整韓文版</p>
          <p>
            具法律效力的完整版本為韓文：{" "}
            <Link href="/privacy" className="underline hover:text-brand-amber">
              nightflow.kr/privacy
            </Link>
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 我們蒐集的資料</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>訂桌申請：</b>護照上的姓名、通訊軟體聯絡方式（如 WhatsApp、LINE、WeChat、Instagram）、電子郵件、偏好語言</li>
              <li><b>預訂內容：</b>日期、區域、人數、預算、偏好的夜店與酒水，以及您填寫的備註</li>
              <li><b>自動蒐集：</b>存取紀錄、IP 位址、瀏覽器與裝置資訊、Cookie 等識別碼</li>
              <li><b>若您登入：</b>從 Kakao 或 Google 取得的帳號資訊（帳號 ID、暱稱、電子郵件等）</li>
            </ul>
            <p>NightFlow 不收取預付款，也不蒐集信用卡等付款資料。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 使用目的</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>與夜店安排您的預訂並與您聯繫</li>
              <li>寄送預訂詳情與提醒</li>
              <li>防止濫用與不實申請</li>
              <li>改善服務（統計與分析）</li>
              <li>履行法律義務及處理爭議</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. 提供給夜店（第三方提供）</h2>
            <p>為安排預訂，我們會將下列資料提供給負責您申請的合作夜店或其 MD（訂桌負責人）：</p>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>接收者：</b>負責您預訂的合作夜店／MD（大韓民國）</li>
              <li><b>項目：</b>姓名、人數、日期與預訂內容；聯絡方式僅在安排或確認預訂需要時提供</li>
              <li><b>目的：</b>確認空位、準備桌位、在門口核對身分</li>
              <li><b>保留期間：</b>至預訂完成為止（法律要求夜店保存者除外）</li>
            </ul>
            <p>法律要求時，我們會向公務機關提供資料。我們不會出售您的個人資料。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 委託處理與境外傳輸</h2>
            <p>我們使用下列服務商，其中部分在韓國境外處理資料。資料在您使用服務或送出申請時經由網路傳輸，並保存至委託契約終止或第 5 條所定保留期間屆滿。</p>
            <ul className="space-y-2 list-disc pl-5 text-[14px]">
              <li><b>Supabase Inc.</b> — 國家: 美國 · 項目: 服務全部資料，包括申請內容 · 目的: 資料庫與伺服器託管</li>
              <li><b>Vercel Inc.</b> — 國家: 美國 · 項目: 存取紀錄、IP、請求標頭 · 目的: 網站託管</li>
              <li><b>Google LLC (Google Analytics)</b> — 國家: 美國 · 項目: 使用事件、Cookie 識別碼、裝置與瀏覽器資訊（不含姓名與聯絡方式） · 目的: 使用統計</li>
              <li><b>Resend</b> — 國家: 美國 · 項目: 電子郵件、姓名、預訂內容 · 目的: 寄送預訂郵件</li>
              <li><b>Google LLC (Google Login)</b> — 國家: 美國 · 項目: 登入帳號資訊 · 目的: 社群登入</li>
              <li><b>Kakao Corp.</b> — 國家: 大韓民國 · 項目: 登入帳號資訊 · 目的: 社群登入</li>
              <li><b>SOLAPI</b> — 國家: 大韓民國 · 項目: 電話號碼（僅限韓國會員） · 目的: 簡訊／KakaoTalk 通知</li>
              <li><b>PortOne (Korea PortOne Inc.)</b> — 國家: 大韓民國 · 項目: 購買點數時的付款資料（僅限合作 MD 帳號，客人訂位不使用） · 目的: 付款處理</li>
            </ul>
            <p>若您不希望資料傳輸至境外，請勿送出申請。部分傳輸為提供服務所必需，沒有這些傳輸將無法處理申請。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 保留期間</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>預訂與申請紀錄：5 年（《電子商務消費者保護法》）</li>
              <li>消費者申訴及爭議處理紀錄：3 年（同法）</li>
              <li>存取紀錄：3 個月（《通信秘密保護法》）</li>
              <li>帳號資料（若您登入）：至刪除帳號為止，另加 30 天復原期</li>
            </ul>
            <p>保留期間屆滿後，以無法復原的方式刪除。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. 您的權利</h2>
            <p>您可隨時寄信至 <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>，要求查閱、更正、刪除個人資料或停止處理。法律要求保存的資料在保留期間屆滿前無法刪除。我們將於 10 天內處理。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. 安全措施</h2>
            <p>我們使用加密連線（HTTPS/TLS）、存取控管與存取紀錄，並遵守韓國《個人資訊保護法》（PIPA）。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 個人資料保護負責人及聯絡方式</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>個人資料保護負責人：{BUSINESS_INFO.ceo}（代表，{BUSINESS_INFO.companyName} / MadDawid）</li>
              <li>電子郵件：<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a></li>
              <li>電話：{BUSINESS_INFO.tel}</li>
            </ul>
          </section>

          <section className="space-y-3 pt-6 border-t border-border">
            <p className="text-[13px] text-muted-foreground">本頁為中文摘要，具法律效力的是韓文版本。翻譯僅為方便閱讀，如各翻譯版本內容不一致，以英文版為準。自 2026 年 12 月 11 日起生效。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
