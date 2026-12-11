import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";

// 2026-12-11 Model B 기준 재작성: 결제 대행(Eximbay 등)·카드 정보 문구 제거,
// 외국인 테이블 요청 항목 / 클럽·MD 제3자 제공 / 처리위탁·국외이전(Resend 포함) 반영.

export const metadata: Metadata = {
  title: { absolute: "プライバシーポリシー — NightFlow ソウル" },
  description: "外国人ゲスト向けNightFlowプライバシーポリシーの要約。テーブルのリクエストで収集する情報、提供先、海外での処理、お客様の権利。カード・決済情報は収集しません。",
  alternates: {
    canonical: "https://nightflow.kr/ja/privacy",
    languages: {
      "ko-KR": "https://nightflow.kr/privacy",
      "en-US": "https://nightflow.kr/en/privacy",
      "ja-JP": "https://nightflow.kr/ja/privacy",
    },
  },
};

export default function JaPrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
      <div className="max-w-3xl w-full space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/ja" className="text-[14px] text-muted-foreground hover:text-foreground">← 戻る</Link>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <ScrollText className="w-6 h-6 text-brand-amber" />
            プライバシーポリシー（要約）
          </h1>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-[13px] text-brand-amber leading-relaxed">
          <p className="font-bold mb-2">完全な韓国語版</p>
          <p>
            法的に有効な完全版は韓国語です：{" "}
            <Link href="/privacy" className="underline hover:text-brand-amber">
              nightflow.kr/privacy
            </Link>
          </p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 space-y-6 text-foreground/80 text-[15px] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">1. 収集する情報</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>テーブルのリクエスト：</b>パスポート表記の氏名、メッセンジャーの連絡先（WhatsApp、LINE、WeChat、Instagramなど）、メールアドレス、希望言語</li>
              <li><b>予約内容：</b>日付、エリア、人数、予算、希望のクラブやドリンク、ご記入のメモ</li>
              <li><b>自動収集：</b>アクセスログ、IPアドレス、ブラウザ・端末情報、Cookie等の識別子</li>
              <li><b>ログインした場合：</b>KakaoまたはGoogleから受け取るアカウント情報（アカウントID、ニックネーム、メールなど）</li>
            </ul>
            <p>NightFlowは前払いを受け取らず、カード情報などの決済情報は収集しません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">2. 利用目的</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>クラブとの予約手配とお客様とのご連絡</li>
              <li>予約内容やリマインダーの送信</li>
              <li>不正利用・虚偽リクエストの防止</li>
              <li>サービス改善（統計・分析）</li>
              <li>法令上の義務の履行と紛争対応</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">3. クラブへの提供（第三者提供）</h2>
            <p>予約手配のため、担当する提携クラブまたはそのMD（テーブル担当者）に以下を提供します：</p>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li><b>提供先：</b>予約を担当する提携クラブ／MD（大韓民国）</li>
              <li><b>項目：</b>氏名、人数、日付、予約内容。連絡先は予約の手配・確認に必要な場合のみ</li>
              <li><b>目的：</b>空き状況の確認、テーブルの準備、入口での本人確認</li>
              <li><b>保有期間：</b>予約の完了まで（法令によりクラブが保管すべき場合を除く）</li>
            </ul>
            <p>法令で求められる場合は公的機関に提供します。個人情報を販売することはありません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">4. 処理委託と海外移転</h2>
            <p>以下の事業者を利用しており、一部は韓国外で情報を処理します。サービス利用時やリクエスト送信時にネットワーク経由で移転され、委託契約の終了または第5項の保有期間まで保管されます。</p>
            <ul className="space-y-2 list-disc pl-5 text-[14px]">
              <li><b>Supabase Inc.</b> — 国: 米国 · 項目: リクエスト内容を含むサービスの全データ · 目的: データベース・サーバーのホスティング</li>
              <li><b>Vercel Inc.</b> — 国: 米国 · 項目: アクセスログ、IP、リクエストヘッダー · 目的: ウェブサイトのホスティング</li>
              <li><b>Google LLC (Google Analytics)</b> — 国: 米国 · 項目: 利用イベント、Cookie識別子、端末・ブラウザ情報（氏名・連絡先を含まない） · 目的: 利用統計</li>
              <li><b>Resend</b> — 国: 米国 · 項目: メールアドレス、氏名、予約内容 · 目的: 予約メールの送信</li>
              <li><b>Google LLC (Google Login)</b> — 国: 米国 · 項目: ログインアカウント情報 · 目的: ソーシャルログイン</li>
              <li><b>Kakao Corp.</b> — 国: 大韓民国 · 項目: ログインアカウント情報 · 目的: ソーシャルログイン</li>
              <li><b>SOLAPI</b> — 国: 大韓民国 · 項目: 電話番号（韓国会員のみ） · 目的: SMS／カカオトーク通知</li>
              <li><b>PortOne (Korea PortOne Inc.)</b> — 国: 大韓民国 · 項目: クレジット購入時の決済情報（提携MDアカウントのみ。お客様の予約では使用しません） · 目的: 決済処理</li>
            </ul>
            <p>海外移転を望まない場合は、リクエストを送信しないでください。一部の移転はサービス提供に必要なため、それなしではリクエストを処理できません。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">5. 保有期間</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>予約・リクエストの記録：5年（電子商取引法）</li>
              <li>消費者の苦情・紛争処理の記録：3年（同法）</li>
              <li>アクセスログ：3か月（通信秘密保護法）</li>
              <li>アカウント情報（ログインした場合）：退会まで＋30日の復旧期間</li>
            </ul>
            <p>保有期間が過ぎた情報は復元できない方法で削除します。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">6. お客様の権利</h2>
            <p>個人情報の閲覧・訂正・削除・処理停止は、いつでも<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a>へメールでご請求いただけます。法令で保管が必要な情報は保有期間が終わるまで削除できません。10日以内に対応します。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">7. 安全管理</h2>
            <p>暗号化通信（HTTPS/TLS）、アクセス制御とアクセス記録を用い、韓国の個人情報保護法（PIPA）に従います。</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-foreground">8. 個人情報保護責任者・お問い合わせ</h2>
            <ul className="space-y-1 list-disc pl-5 text-[14px]">
              <li>個人情報保護責任者：{BUSINESS_INFO.ceo}（代表、{BUSINESS_INFO.companyName} / MadDawid）</li>
              <li>メール：<a href={`mailto:${BUSINESS_INFO.email}`} className="text-brand-amber underline">{BUSINESS_INFO.email}</a></li>
              <li>電話：{BUSINESS_INFO.tel}</li>
            </ul>
          </section>

          <section className="space-y-3 pt-6 border-t border-border">
            <p className="text-[13px] text-muted-foreground">これは日本語の要約です。法的に有効なのは韓国語版です。翻訳は便宜のためのもので、翻訳間で内容が異なる場合は英語版が適用されます。2026年12月11日施行。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
