import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 2026-12-11 Model B 기준 재작성: 결제 대행(Eximbay 등)·카드 정보 문구 제거,
// 외국인 테이블 요청 항목 / 클럽·MD 제3자 제공 / 처리위탁·국외이전(Resend 포함) 반영.

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy — NightFlow Seoul" },
  description: "NightFlow privacy policy summary for international guests: what we collect for a table request, who we share it with, overseas processing and your rights. No card or payment data is collected.",
  alternates: {
    canonical: "https://nightflow.kr/en/privacy",
    languages: {
      "ko-KR": "https://nightflow.kr/privacy",
      "en-US": "https://nightflow.kr/en/privacy",
    },
  },
};

export default function EnPrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/en" className="text-[14px] text-muted-foreground hover:text-foreground">← Back</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            Privacy Policy (Summary)
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">Full Policy in Korean</p>
          <p>
            The legally binding full privacy policy is in Korean:{" "}
            <Link href="/privacy" className="underline hover:text-brand-amber">
              nightflow.kr/privacy
            </Link>
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. Data we collect</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>Table request:</b> your name as shown on your passport, messenger contact (e.g. WhatsApp, LINE, WeChat, Instagram), email address and preferred language</li>
              <li><b>Booking details:</b> date, area, group size, budget, preferred club and drinks, and any notes you add</li>
              <li><b>Automatically collected:</b> access logs, IP address, browser and device information, cookies and similar identifiers</li>
              <li><b>If you log in:</b> account information received from Kakao or Google (e.g. account ID, nickname, email)</li>
            </ul>
            <p>NightFlow does not take prepayment and does not collect card or other payment details.</p>
            <p><b>Requests through the NightFlow app in ChatGPT:</b> we receive only the club, date, group size, budget, the name and email you give, and any notes. We do not receive your ChatGPT conversation or account. Your use of ChatGPT itself is covered by OpenAI&apos;s privacy policy.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. How we use it</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Arranging your booking with the club and communicating with you about it</li>
              <li>Sending you the booking details and reminders</li>
              <li>Preventing misuse and fraudulent requests</li>
              <li>Improving the service (statistics and analytics)</li>
              <li>Complying with legal obligations and handling disputes</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. Sharing with the club (third-party provision)</h2>
            <p>To arrange your booking, we share the following with the partner club or its MD (table host) handling your request:</p>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>Recipient:</b> the partner club / MD handling your booking (Republic of Korea)</li>
              <li><b>Items:</b> name, group size, date and booking details; your contact only where needed to arrange or confirm the booking</li>
              <li><b>Purpose:</b> checking availability, preparing your table and identifying you at the door</li>
              <li><b>Retention:</b> until the booking is completed, unless the club must keep records longer under law</li>
            </ul>
            <p>We also provide information to public authorities where required by law. We do not sell your personal data.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. Processors and overseas transfer</h2>
            <p>We use the service providers below. Some of them process data outside Korea. Data is transferred over the network when you use the service or submit a request, and is kept until the end of the service contract or the retention periods in section 5.</p>
            <ul className="space-y-2 list-disc pl-5 text-[14px]">
              <li><b>Supabase Inc.</b> — Country: USA · Items: All service data, including request details · Purpose: Database and server hosting</li>
              <li><b>Vercel Inc.</b> — Country: USA · Items: Access logs, IP, request headers · Purpose: Website hosting</li>
              <li><b>Google LLC (Google Analytics)</b> — Country: USA · Items: Usage events, cookie identifiers, device and browser information (no name or contact) · Purpose: Usage statistics</li>
              <li><b>Resend</b> — Country: USA · Items: Email address, name, booking details · Purpose: Sending booking emails</li>
              <li><b>Google LLC (Google Login)</b> — Country: USA · Items: Login account information · Purpose: Social login</li>
              <li><b>Kakao Corp.</b> — Country: Republic of Korea · Items: Login account information · Purpose: Social login</li>
              <li><b>SOLAPI</b> — Country: Republic of Korea · Items: Phone number (Korean members only) · Purpose: Text / KakaoTalk notifications</li>
            </ul>
            <p>If you do not want your data transferred overseas, please do not submit a request. Some of these transfers are necessary to provide the service, so the request cannot be processed without them.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. Retention</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Booking and request records: 5 years (Act on Consumer Protection in Electronic Commerce)</li>
              <li>Records of consumer complaints and disputes: 3 years (same Act)</li>
              <li>Access logs: 3 months (Protection of Communications Secrets Act)</li>
              <li>Account data (if you log in): until you delete your account, plus a 30-day recovery period</li>
            </ul>
            <p>After the retention period, data is deleted in a way that cannot be restored.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. Your rights</h2>
            <p>You may ask to access, correct or delete your personal data, or to suspend its processing, at any time by emailing <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>. Data that must be kept by law cannot be deleted until its retention period ends. We respond within 10 days.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. Security</h2>
            <p>We use encrypted connections (HTTPS/TLS), access controls and access logging, and follow the Korean Personal Information Protection Act (PIPA).</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. Privacy officer and contact</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Privacy officer: {BUSINESS_INFO.ceo} (CEO, {BUSINESS_INFO.companyName} / MadDawid)</li>
              <li>Email: <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a></li>
              <li>Phone: {BUSINESS_INFO.tel}</li>
            </ul>
          </section>

          <section className="space-y-3 pt-6 border-t border-border">
            <p className="text-[13px] text-muted-foreground">This is an English summary. The Korean version is the legally binding policy. Effective from December 11, 2026.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
