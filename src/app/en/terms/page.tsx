import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 외국인 이용약관(2026-12-11 전면 개정) — 현재 운영(Model B) 기준:
// 통신판매중개자, 요청=문의(구속력 없음), 선결제·예약금·에스크로·손님 수수료 없음, 당일 클럽에 직접 결제,
// 입장은 클럽 결정. 이전 판(Eximbay 선결제·에스크로·9% 수수료·48/24시간 환불)은 운영과 달라 폐기.
// 약관규제법: 고의·중과실 면책 금지, 소비자에게 불리한 전속관할 조항 없음.

export const metadata: Metadata = {
  title: { absolute: "Terms of Service — NightFlow Seoul" },
  description:
    "NightFlow Terms of Service for international guests: NightFlow is an online intermediary. No prepayment, no deposit and no booking fee — you pay the club directly on the night.",
  alternates: {
    canonical: "https://nightflow.kr/en/terms",
    languages: {
      "ko-KR": "https://nightflow.kr/terms",
      "en-US": "https://nightflow.kr/en/terms",
    },
  },
};

export default function EnTermsPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/en" className="text-[14px] text-muted-foreground hover:text-foreground">← Back</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            Terms of Service
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">Who these terms apply to</p>
          <p>
            These terms apply to table requests made through NightFlow&apos;s English, Japanese and Chinese pages.
            The Korean-language service is covered by the{" "}
            <Link href="/terms" className="underline hover:text-brand-amber">Korean terms</Link>.
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. What NightFlow is</h2>
            <p>
              NightFlow is operated by {BUSINESS_INFO.companyName} (MadDawid), Republic of Korea. NightFlow is an
              online sales intermediary: we pass your table request to partner clubs and their managers (MDs) and
              help you communicate with them.
            </p>
            <p>
              NightFlow is not a party to the transaction between you and the club. MadDawid is an online sales
              intermediary; obligations and liability for club table bookings rest with the MD (seller). The club
              is responsible for the table, its prices, entry and the service on the night.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. Eligibility</h2>
            <p>
              You must be of legal drinking age in Korea, which is counted by birth year (19 or older in the
              Korean system). Clubs check ID at the door — bring your original passport.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. Requests and booking details</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Sending a request is only an inquiry. It does not commit you to anything.</li>
              <li>
                We check with the club and send you the details in writing (for example the price and what is
                included) before the night. Nothing is arranged until you accept those details.
              </li>
              <li>
                Prices are set by each club and may differ by date, event and group size. Prices shown on
                NightFlow are for reference; the written details from the club apply.
              </li>
              <li>Availability is not guaranteed. A club may decline a request.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. Fees and payment</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>NightFlow does not take prepayment or a deposit and does not collect your card details.</li>
              <li>NightFlow charges you no fee.</li>
              <li>
                You pay the club directly on the night, at the club&apos;s prices. Anything you order beyond the
                agreed details is billed by the club. Accepted payment methods may differ by club.
              </li>
              <li>NightFlow may receive a service fee from partner clubs. This does not change the price you pay.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. Changes and cancellation</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>
                You can change or cancel at any time by contacting NightFlow or your host. NightFlow charges nothing
                for this. Please tell us as early as possible so the club can release the table.
              </li>
              <li>
                Tables may not be held indefinitely if you arrive late, and the club may have its own rules for
                late changes. See the <Link href="/en/refund-policy" className="text-brand-amber underline">Cancellation &amp; Refund Policy</Link>.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. Entry on the night</h2>
            <p>
              Entry is decided by the club on the night — for example based on ID, dress code, intoxication and
              capacity. NightFlow cannot guarantee entry or a specific table.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. Your responsibilities</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>Give accurate information, including the name on your passport.</li>
              <li>Follow the club&apos;s rules and Korean law.</li>
              <li>Pay the club for what you order.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. Liability</h2>
            <p>
              As an intermediary, NightFlow is not responsible for the club&apos;s acts, prices, entry decisions or
              service, to the extent permitted by law. This does not limit NightFlow&apos;s liability for its own
              intentional misconduct or gross negligence, or any liability that cannot be limited under Korean law.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">9. Personal information</h2>
            <p>
              How we handle your information is explained in the{" "}
              <Link href="/en/privacy" className="text-brand-amber underline">Privacy Policy</Link>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">10. Disputes and governing law</h2>
            <p>
              Please contact us first at{" "}
              <a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>.
              These terms are governed by the laws of the Republic of Korea. Disputes may be brought to the court
              with jurisdiction under the Korean Civil Procedure Act, and you may also apply for mediation through
              the Korea Consumer Agency or the E-Commerce Dispute Mediation Committee.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">11. Changes to these terms</h2>
            <p>
              We will announce changes on this page at least 7 days before they take effect, or at least 30 days
              before for changes that are unfavorable to you.
            </p>
          </section>

          <section className="space-y-2 pt-6 border-t border-border text-[13px] text-muted-foreground">
            <p>
              {BUSINESS_INFO.companyName} (MadDawid) · CEO {BUSINESS_INFO.ceo} · Business Registration No.{" "}
              {BUSINESS_INFO.businessNumber} · E-commerce Registration No. {BUSINESS_INFO.mailOrderSalesNumber}
            </p>
            <p>{BUSINESS_INFO.address} · {BUSINESS_INFO.email}</p>
            <p>Effective from December 11, 2026.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
