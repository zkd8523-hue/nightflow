/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/BackButton";
import { AgreeBackButton } from "@/components/ui/AgreeBackButton";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "나플 개인정보처리방침. 수집 항목, 이용 목적, 보관 기간 등 개인정보 보호 정책을 투명하게 안내합니다.",
  alternates: { canonical: "https://nightflow.kr/privacy" },
};

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
            <div className="max-w-3xl w-full space-y-8">
                <div className="flex items-center gap-4 mb-8">
                    <BackButton />
                    <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                        <ShieldCheck className="w-6 h-6 text-money" />
                        개인정보처리방침
                    </h1>
                </div>

                <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">

                    {/* 전문 */}
                    <section className="space-y-3">
                        <p className="text-muted-foreground">
                            NightFlow(이하 "회사")는 「개인정보 보호법」 제30조에 따라 정보주체의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.
                        </p>
                    </section>

                    {/* 1. 수집하는 개인정보 항목 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">1. 수집하는 개인정보의 항목</h2>
                        <div className="space-y-2">
                            <p className="text-foreground font-bold">① 회원 가입 시</p>
                            <p className="pl-4">- <span className="text-money font-bold">필수:</span> 닉네임, 생년월일, 카카오 계정 ID</p>
                            <p className="pl-4">- <span className="text-muted-foreground font-bold">선택:</span> 성별, 회원이 직접 업로드한 프로필 사진</p>
                            <p className="pl-4 text-[12px] text-brand-amber dark:text-brand-amber/80 mt-1">
                                ※ 회사는 카카오 OAuth로부터 전달받는 프로필 사진을 저장하지 않습니다.
                                회원이 프로필 설정 페이지에서 직접 업로드한 사진만 저장·노출되며,
                                회원은 언제든지 사진을 삭제할 수 있습니다.
                            </p>

                            <p className="text-foreground font-bold mt-4">② 경매 낙찰 시</p>
                            <p className="pl-4">- 낙찰 내역, 낙찰 금액, 낙찰 일시</p>
                            <p className="pl-4">- MD 연락 기록 (연락 시간, 방문 확인 여부)</p>

                            <p className="text-foreground font-bold mt-4">③ MD 가입 시 (추가)</p>
                            <p className="pl-4">- 휴대전화번호 (필수, 연락 채널 및 승인 안내용)</p>
                            <p className="pl-4">- 인스타그램 아이디 (필수, MD 브랜딩 채널)</p>
                            <p className="pl-4">- 활동 지역, 소속 클럽 정보</p>
                            <p className="pl-4">- 은행 계좌 정보 (선택)</p>
                            <p className="pl-4">- 명함 사진 (선택, 본인 인증 보조)</p>

                            <p className="text-foreground font-bold mt-4">④ 자동 수집 정보</p>
                            <p className="pl-4">- 접속 IP 주소, 브라우저 종류 및 버전, 운영체제</p>
                            <p className="pl-4">- 서비스 이용 기록, 접속 로그, 쿠키</p>
                            <p className="pl-4">- 기기 정보 (모바일 기종, 고유 식별자)</p>

                            <p className="text-foreground font-bold mt-4">⑤ 외국인 손님 테이블 예약 요청 시</p>
                            <p className="pl-4">- 필수: 여권상 이름, 메신저 연락처(WhatsApp·LINE·WeChat·Instagram 등), 이메일, 희망 언어</p>
                            <p className="pl-4">- 예약 내용: 날짜, 지역, 인원, 예산, 희망 클럽·주류, 요청 메모</p>
                            <p className="pl-4">- 로그인한 경우: 카카오·구글 계정 정보 (계정 ID, 닉네임, 이메일 등)</p>
                            <p className="pl-4 text-sm text-muted-foreground">※ 회사는 손님에게 선결제를 받지 않으며 카드 등 결제 정보를 수집하지 않습니다.</p>
                        </div>
                    </section>

                    {/* 2. 개인정보의 수집 및 이용 목적 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">2. 개인정보의 수집 및 이용 목적</h2>
                        <div className="space-y-2">
                            <p className="pl-4">1. <span className="text-foreground font-bold">회원 관리:</span> 연령 확인, 서비스 부정 이용 방지, 고객 문의 응대</p>
                            <p className="pl-4">2. <span className="text-foreground font-bold">서비스 제공:</span> 경매 낙찰 안내, MD 연락 연결</p>
                            <p className="pl-4">3. <span className="text-foreground font-bold">마케팅 및 광고:</span> 신규 경매 알림, 이벤트 안내 (선택 동의 시)</p>
                            <p className="pl-4">4. <span className="text-foreground font-bold">서비스 개선:</span> 통계 분석, 서비스 품질 향상, 맞춤형 서비스 제공</p>
                            <p className="pl-4">5. <span className="text-foreground font-bold">MD 관리:</span> 낙찰 현황 집계, 거래 기록 관리</p>
                            <p className="pl-4">6. <span className="text-foreground font-bold">외국인 손님 예약 요청:</span> 클럽과의 예약 조율 및 손님 연락, 예약 내용·리마인더 발송, 부정·허위 요청 방지, 법령상 의무 이행 및 분쟁 처리</p>
                        </div>
                    </section>

                    {/* 3. 개인정보의 제3자 제공 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">3. 개인정보의 제3자 제공</h2>
                        <p>회사는 원칙적으로 정보주체의 개인정보를 제1조에서 명시한 범위 내에서 처리하며, 다음의 경우에만 제3자에게 제공합니다:</p>

                        <div className="overflow-x-auto mt-4">
                            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                                <thead className="bg-card">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">제공받는 자</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">제공 항목</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">이용 목적</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">보유 기간</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">SOLAPI</td>
                                        <td className="px-4 py-3">전화번호 (MD 회원에 한함)</td>
                                        <td className="px-4 py-3">MD 대상 알림톡 발송</td>
                                        <td className="px-4 py-3">발송 후 즉시 삭제</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">예약을 담당하는 제휴 클럽·MD</td>
                                        <td className="px-4 py-3">이름, 인원, 날짜, 예약 내용 (연락처는 예약 조율·확인에 필요한 경우에 한함)</td>
                                        <td className="px-4 py-3">외국인 손님 예약 요청의 자리 확인·테이블 준비·입장 시 본인 확인</td>
                                        <td className="px-4 py-3">예약 완료 시까지 (클럽이 법령상 보관해야 하는 경우 제외)</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">해당 클럽 MD</td>
                                        <td className="px-4 py-3">이름, 카카오 프로필</td>
                                        <td className="px-4 py-3">현장 예약 확인 (낙찰자가 직접 연락 시 MD에게 표시되는 정보에 한함)</td>
                                        <td className="px-4 py-3">이벤트 종료 후 7일</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">Supabase (AWS)</td>
                                        <td className="px-4 py-3">전체 데이터</td>
                                        <td className="px-4 py-3">서버 호스팅</td>
                                        <td className="px-4 py-3">회원 탈퇴 후 30일</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 text-money font-bold">Vercel</td>
                                        <td className="px-4 py-3">접속 로그, IP, 요청 헤더</td>
                                        <td className="px-4 py-3">프론트엔드 호스팅</td>
                                        <td className="px-4 py-3">30일 후 자동 삭제</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-4 text-sm text-muted-foreground">
                            ※ 위 제3자 제공은 서비스 제공에 필수적이며, 동의를 거부할 경우 서비스 이용이 제한될 수 있습니다.
                        </p>
                    </section>

                    {/* 3-1. 개인정보 처리위탁 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">3-1. 개인정보 처리위탁</h2>
                        <p>회사는 원활한 서비스 제공을 위하여 다음과 같이 개인정보 처리업무를 외부 전문업체에 위탁하고 있습니다:</p>

                        <div className="overflow-x-auto mt-4">
                            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                                <thead className="bg-card">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">수탁업체</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">위탁 업무</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">보유 및 이용 기간</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">(주)코리아포트원<br /><span className="text-muted-foreground font-normal text-xs">(PortOne)</span></td>
                                        <td className="px-4 py-3">결제 처리 및 결제 도용 방지</td>
                                        <td className="px-4 py-3">회원 탈퇴 또는 위탁계약 종료 시까지 (관계 법령에 따른 보관 기간은 예외)</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">카카오페이(주)</td>
                                        <td className="px-4 py-3">신용카드·간편결제 등 결제 대행</td>
                                        <td className="px-4 py-3">관계 법령에 따른 보관 기간</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 text-money font-bold">Resend</td>
                                        <td className="px-4 py-3">외국인 손님 예약 안내 이메일 발송</td>
                                        <td className="px-4 py-3">위탁계약 종료 시까지 (관계 법령에 따른 보관 기간은 예외)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-4 text-sm text-muted-foreground">
                            ※ 회사는 위탁계약 체결 시 개인정보보호법 제26조에 따라 위탁업무 수행 목적 외 개인정보 처리 금지, 기술적·관리적 보호조치 등을 계약서에 명시하고 수탁자가 개인정보를 안전하게 처리하는지 감독합니다.
                        </p>
                    </section>

                    {/* 3-2. 개인정보의 국외 이전 (2026-12-11 추가) */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">3-2. 개인정보의 국외 이전</h2>
                        <p>회사는 「개인정보 보호법」 제28조의8에 따라 서비스 제공을 위해 다음과 같이 개인정보를 국외로 이전(처리위탁·보관)합니다. 이전 시기와 방법은 서비스 이용 또는 예약 요청 시 네트워크를 통한 전송이며, 보유·이용 기간은 위탁계약 종료 시 또는 제4조의 보유 기간까지입니다.</p>

                        <div className="overflow-x-auto mt-4">
                            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                                <thead className="bg-card">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">이전받는 자</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">이전 국가</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">이전 항목</th>
                                        <th className="px-4 py-3 text-left text-foreground font-bold border-b border-border">이전 목적</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">Supabase Inc.</td>
                                        <td className="px-4 py-3">미국</td>
                                        <td className="px-4 py-3">서비스 전체 데이터 (예약 요청 내용 포함)</td>
                                        <td className="px-4 py-3">데이터베이스·서버 호스팅</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">Vercel Inc.</td>
                                        <td className="px-4 py-3">미국</td>
                                        <td className="px-4 py-3">접속 로그, IP, 요청 헤더</td>
                                        <td className="px-4 py-3">웹사이트 호스팅</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">Google LLC (Google Analytics)</td>
                                        <td className="px-4 py-3">미국</td>
                                        <td className="px-4 py-3">이용 이벤트, 쿠키 식별자, 기기·브라우저 정보 (이름·연락처 제외)</td>
                                        <td className="px-4 py-3">이용 통계 분석</td>
                                    </tr>
                                    <tr className="border-b border-border">
                                        <td className="px-4 py-3 text-money font-bold">Resend</td>
                                        <td className="px-4 py-3">미국</td>
                                        <td className="px-4 py-3">이메일 주소, 이름, 예약 내용</td>
                                        <td className="px-4 py-3">예약 안내 이메일 발송</td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3 text-money font-bold">Google LLC (구글 로그인)</td>
                                        <td className="px-4 py-3">미국</td>
                                        <td className="px-4 py-3">로그인 계정 정보</td>
                                        <td className="px-4 py-3">소셜 로그인</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <p className="mt-4 text-sm text-muted-foreground">
                            ※ 국외 이전을 원하지 않으시면 개인정보보호책임자(maddawids@gmail.com)에게 거부 의사를 알려주시거나 예약 요청을 하지 않으실 수 있습니다. 다만 위 이전은 서비스 제공에 필요하므로, 거부하시면 서비스 이용이나 예약 요청 처리가 어려울 수 있습니다.
                        </p>
                    </section>

                    {/* 4. 개인정보의 보유 및 이용 기간 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">4. 개인정보의 보유 및 이용 기간</h2>
                        <div className="space-y-2">
                            <p className="text-foreground font-bold">① 원칙</p>
                            <p className="pl-4">회원 탈퇴 신청 시 계정을 즉시 비활성화하고, 30일 경과 후 개인정보를 영구 파기합니다. 30일 이내 복구 요청 시 계정을 복원할 수 있습니다. 단, 다음의 경우 명시한 기간 동안 보관합니다:</p>

                            <p className="text-foreground font-bold mt-4">② 법령에 따른 보관 (전자상거래법)</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">계약 또는 청약철회 기록:</span> 5년</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">소비자 불만 또는 분쟁 처리 기록:</span> 3년</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">표시·광고 기록:</span> 6개월</p>

                            <p className="text-foreground font-bold mt-4">③ 내부 정책에 따른 보관</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">부정 이용 기록:</span> 영구 보관 (재발 방지 목적)</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">노쇼 기록:</span> 1년 (서비스 품질 유지 목적)</p>
                            <p className="pl-4">- <span className="text-brand-amber font-bold">접속 로그:</span> 3개월 (통신비밀보호법)</p>
                        </div>
                    </section>

                    {/* 5. 개인정보의 파기 절차 및 방법 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">5. 개인정보의 파기 절차 및 방법</h2>
                        <div className="space-y-2">
                            <p className="text-foreground font-bold">① 파기 절차</p>
                            <p className="pl-4">1. 회원 탈퇴 또는 보유 기간 만료 시 개인정보보호책임자의 승인 하에 파기합니다.</p>
                            <p className="pl-4">2. 법령에 따라 보관해야 하는 정보는 별도 DB로 이관하여 관리합니다.</p>

                            <p className="text-foreground font-bold mt-4">② 파기 방법</p>
                            <p className="pl-4">- <span className="text-money font-bold">전자 파일:</span> 복구 불가능한 방법으로 영구 삭제 (Low Level Format)</p>
                            <p className="pl-4">- <span className="text-money font-bold">종이 문서:</span> 분쇄기로 분쇄 또는 소각</p>
                        </div>
                    </section>

                    {/* 6. 정보주체의 권리·의무 및 행사 방법 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">6. 정보주체의 권리·의무 및 행사 방법</h2>
                        <div className="space-y-2">
                            <p className="text-foreground font-bold">① 권리</p>
                            <p className="pl-4">정보주체(회원)는 언제든지 다음의 권리를 행사할 수 있습니다:</p>
                            <p className="pl-6">1. 개인정보 열람 요구</p>
                            <p className="pl-6">2. 개인정보 정정·삭제 요구 (단, 법령에 따라 보관해야 하는 정보는 삭제 불가)</p>
                            <p className="pl-6">3. 개인정보 처리 정지 요구</p>

                            <p className="text-foreground font-bold mt-4">② 행사 방법</p>
                            <p className="pl-4">- <span className="text-money font-bold">웹사이트:</span> 마이페이지 → 개인정보 관리</p>
                            <p className="pl-4">- <span className="text-money font-bold">이메일:</span> maddawids@gmail.com</p>
                            <p className="pl-4">- <span className="text-money font-bold">전화:</span> 070-5236-4647 (평일 10:00-18:00)</p>

                            <p className="text-foreground font-bold mt-4">③ 처리 기한</p>
                            <p className="pl-4">회사는 정보주체의 요청을 받은 날로부터 <span className="text-brand-amber font-bold">10일 이내</span>에 조치하고 그 결과를 통지합니다.</p>

                            <p className="text-foreground font-bold mt-4">④ 대리인 행사</p>
                            <p className="pl-4">법정대리인 또는 위임받은 자를 통해 권리를 행사할 수 있으며, 이 경우 위임장 및 신분증 사본을 제출해야 합니다.</p>
                        </div>
                    </section>

                    {/* 7. 개인정보의 안전성 확보 조치 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">7. 개인정보의 안전성 확보 조치</h2>
                        <div className="space-y-2">
                            <p className="pl-4">회사는 개인정보 보호법 제29조에 따라 다음과 같이 안전성 확보에 필요한 기술적·관리적 조치를 하고 있습니다:</p>

                            <p className="text-foreground font-bold mt-4">① 기술적 조치</p>
                            <p className="pl-4">1. 개인정보 암호화 (AES-256, TLS 1.3)</p>
                            <p className="pl-4">2. 해킹 등 외부 침입 방지 (방화벽, IDS)</p>
                            <p className="pl-4">3. 백신 프로그램 설치 및 주기적 업데이트</p>
                            <p className="pl-4">4. 개인정보 접근 통제 및 로그 기록 (최소 6개월 보관)</p>

                            <p className="text-foreground font-bold mt-4">② 관리적 조치</p>
                            <p className="pl-4">1. 개인정보 취급 직원 최소화 및 정기 교육</p>
                            <p className="pl-4">2. 개인정보보호책임자 지정 및 운영</p>
                            <p className="pl-4">3. 내부 관리 계획 수립 및 시행</p>
                        </div>
                    </section>

                    {/* 8. 개인정보보호책임자 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">8. 개인정보보호책임자</h2>
                        <div className="space-y-2">
                            <p>회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 정보주체의 불만 처리 및 피해구제 등을 위하여 아래와 같이 개인정보보호책임자를 지정하고 있습니다.</p>

                            <div className="mt-4 bg-green-500/10 border border-green-500/20 rounded-xl p-6 space-y-3">
                                <div>
                                    <p className="text-money font-bold text-sm">개인정보보호책임자</p>
                                    <p className="text-foreground font-bold mt-1">김민기</p>
                                    <p className="text-muted-foreground text-sm">직책: 대표 (CEO)</p>
                                </div>
                                <div className="pt-3 border-t border-border">
                                    <p className="text-muted-foreground text-sm">📧 이메일: maddawids@gmail.com</p>
                                    <p className="text-muted-foreground text-sm mt-1">📞 전화: 070-5236-4647 (평일 10:00-18:00)</p>
                                    <p className="text-muted-foreground text-sm mt-1">📍 주소: 부산광역시 연제구 쌍미천로 129번길 21, 4층</p>
                                </div>
                            </div>

                            <p className="text-foreground font-bold mt-6">개인정보 침해 신고 및 상담</p>
                            <p className="pl-4 text-muted-foreground text-sm">개인정보 침해에 대한 신고나 상담이 필요하신 경우 아래 기관에 문의하실 수 있습니다:</p>
                            <div className="pl-4 mt-2 space-y-1 text-sm">
                                <p>1. <span className="text-money font-bold">개인정보침해신고센터</span> (한국인터넷진흥원)</p>
                                <p className="pl-4 text-muted-foreground">- 전화: (국번없이) 118</p>
                                <p className="pl-4 text-muted-foreground">- 웹사이트: privacy.kisa.or.kr</p>

                                <p className="mt-3">2. <span className="text-money font-bold">개인정보분쟁조정위원회</span></p>
                                <p className="pl-4 text-muted-foreground">- 전화: 1833-6972</p>
                                <p className="pl-4 text-muted-foreground">- 웹사이트: www.kopico.go.kr</p>

                                <p className="mt-3">3. <span className="text-money font-bold">대검찰청 사이버범죄수사단</span></p>
                                <p className="pl-4 text-muted-foreground">- 전화: (국번없이) 1301</p>
                                <p className="pl-4 text-muted-foreground">- 웹사이트: cybercid.spo.go.kr</p>

                                <p className="mt-3">4. <span className="text-money font-bold">경찰청 사이버안전국</span></p>
                                <p className="pl-4 text-muted-foreground">- 전화: (국번없이) 182</p>
                                <p className="pl-4 text-muted-foreground">- 웹사이트: cyberbureau.police.go.kr</p>
                            </div>
                        </div>
                    </section>

                    {/* 9. 쿠키 및 자동 수집 장치 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">9. 쿠키(Cookie) 및 자동 수집 장치</h2>
                        <div className="space-y-2">
                            <p className="text-foreground font-bold">① 쿠키 및 브라우저 저장소</p>
                            <p className="pl-4">쿠키는 웹사이트가 귀하의 브라우저로 전송하는 소량의 텍스트 파일이며, localStorage 등 브라우저 저장소도 유사한 목적으로 사용됩니다.</p>
                            <p className="pl-4 mt-2">당사는 서비스 개선을 위해 방문자에게 개인을 식별할 수 없는 <span className="text-foreground font-bold">익명 식별자</span>를 부여하여, 방문 페이지·클릭·유입 경로 등 이용 패턴을 통계 목적으로 수집합니다.</p>

                            <p className="text-foreground font-bold mt-4">② 쿠키 및 저장소 사용 목적</p>
                            <p className="pl-4">1. 로그인 상태 유지 (세션 쿠키)</p>
                            <p className="pl-4">2. 서비스 이용 패턴 분석 및 맞춤형 서비스 제공</p>
                            <p className="pl-4">3. 방문 빈도 파악 및 마케팅 활용</p>
                            <p className="pl-4">4. 이탈 지점·전환 분석을 위한 익명 이벤트 로그 수집</p>

                            <p className="text-foreground font-bold mt-4">③ 쿠키 거부 방법</p>
                            <p className="pl-4">브라우저 설정에서 쿠키를 차단할 수 있습니다:</p>
                            <p className="pl-6 text-sm text-muted-foreground">- Chrome: 설정 → 개인정보 및 보안 → 쿠키 및 기타 사이트 데이터</p>
                            <p className="pl-6 text-sm text-muted-foreground">- Safari: 환경설정 → 개인정보 보호 → 쿠키 차단</p>
                            <p className="pl-6 text-sm text-muted-foreground">- Firefox: 설정 → 개인정보 및 보안 → 쿠키 및 사이트 데이터</p>

                            <p className="pl-4 mt-2 text-sm text-brand-amber">※ 쿠키 차단 시 로그인 유지 등 일부 기능이 제한될 수 있습니다.</p>

                            <p className="text-foreground font-bold mt-4">④ 추적 방지 (Do Not Track)</p>
                            <p className="pl-4">Google Analytics 사용 시 IP 익명화 및 추적 방지 옵션을 적용합니다.</p>
                        </div>
                    </section>

                    {/* 10. 만 14세 미만 아동의 개인정보 보호 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">10. 만 14세 미만 아동의 개인정보 보호</h2>
                        <div className="space-y-2">
                            <p className="pl-4">1. 본 서비스는 <span className="text-brand-amber font-bold">만 19세 이상</span>만 이용할 수 있으며, 만 14세 미만 아동의 개인정보는 원칙적으로 수집하지 않습니다.</p>
                            <p className="pl-4">2. 부득이하게 만 14세 미만 아동의 개인정보를 수집해야 하는 경우, 법정대리인의 동의를 받아 처리합니다.</p>
                            <p className="pl-4">3. 만 14세 미만 아동의 개인정보를 수집한 사실을 인지한 경우 즉시 해당 정보를 삭제합니다.</p>
                        </div>
                    </section>

                    {/* 11. 개인정보처리방침의 변경 */}
                    <section className="space-y-3">
                        <h2 className="text-lg font-black text-foreground">11. 개인정보처리방침의 변경</h2>
                        <div className="space-y-2">
                            <p className="pl-4">1. 본 개인정보처리방침은 법령·정책 또는 보안기술의 변경에 따라 내용이 추가·삭제 및 수정될 수 있습니다.</p>
                            <p className="pl-4">2. 개인정보처리방침 변경 시 변경 사항을 <span className="text-brand-amber font-bold">최소 7일 전</span> 홈페이지를 통해 공지합니다.</p>
                            <p className="pl-4">3. 회원에게 불리한 중대한 변경인 경우 <span className="text-brand-amber font-bold">30일 전</span> 공지하며, 이메일로 개별 통지합니다.</p>
                        </div>
                    </section>

                    {/* Account Deletion (English) — Apple App Store Review Guideline 5.1.1(v) */}
                    <section className="space-y-3 pt-8 border-t border-border">
                        <h2 className="text-lg font-black text-foreground">Account Deletion (English Summary)</h2>
                        <div className="space-y-3 text-foreground/80">
                            <p>NightFlow users may permanently delete their account at any time directly within the app. This English summary is provided for reference; the full terms above (in Korean) take precedence.</p>

                            <p className="text-foreground font-bold mt-4">How to Delete Your Account In-App</p>
                            <p className="pl-4">1. Open the NightFlow app or website.</p>
                            <p className="pl-4">2. Sign in to your account.</p>
                            <p className="pl-4">3. Navigate to <span className="text-money font-bold">My Page → 계정 관리 (Account Management) → 회원 탈퇴 (Delete Account)</span>.</p>
                            <p className="pl-4">4. Confirm the deletion request.</p>

                            <p className="text-foreground font-bold mt-4">What Happens After Deletion</p>
                            <p className="pl-4">- Your account is <span className="text-brand-amber font-bold">deactivated immediately</span> upon request — you will no longer be able to log in or appear to other users.</p>
                            <p className="pl-4">- Personal data is <span className="text-brand-amber font-bold">retained for 30 days</span> in case of accidental deletion. Within this 30-day window, you may request restoration by contacting us.</p>
                            <p className="pl-4">- After the 30-day grace period, all personal data is <span className="text-brand-amber font-bold">permanently and irreversibly erased</span> from our active databases (low-level format).</p>
                            <p className="pl-4">- Records that we are legally required to retain (e.g., transaction records under the Korean E-Commerce Act, fraud-prevention records) are kept in a separate, restricted database for the periods specified in Section 4 above.</p>

                            <p className="text-foreground font-bold mt-4">Email Deletion Request (Alternative)</p>
                            <p className="pl-4">If you cannot access the in-app deletion flow, send a request to <span className="text-money font-bold">maddawids@gmail.com</span> with the subject <span className="text-money">"Account Deletion Request"</span> and include the email address or phone number tied to your account. We will process your request within 10 business days.</p>

                            <p className="text-foreground font-bold mt-4">Data Categories Deleted</p>
                            <p className="pl-4">Name, phone number, Kakao profile, bidding history, contact records with venue managers, push tokens, and all other personally identifiable information stored in our systems — except records we are legally required to retain (see Section 4).</p>

                            <p className="text-foreground font-bold mt-4">Privacy Officer Contact</p>
                            <p className="pl-4">- Email: <span className="text-money">maddawids@gmail.com</span></p>
                            <p className="pl-4">- Phone: +82-70-5236-4647 (weekdays 10:00–18:00 KST)</p>
                            <p className="pl-4">- Address: 4F, 21 Ssangmicheon-ro 129beon-gil, Yeonje-gu, Busan, Republic of Korea</p>
                        </div>
                    </section>

                    {/* 시행일 */}
                    <section className="space-y-3 pt-8 border-t border-border">
                        <div className="text-muted-foreground text-sm space-y-1">
                            <p><span className="text-foreground font-bold">최초 시행일자:</span> 2026년 3월 1일</p>
                            <p><span className="text-foreground font-bold">현행 시행일자:</span> 2026년 12월 11일</p>
                        </div>

                        <div className="pt-4 space-y-1 text-muted-foreground text-sm">
                            <p className="text-foreground font-bold">변경 이력</p>
                            <p>- <span className="text-foreground">2026년 8월 30일:</span> 회원가입 시 휴대전화번호 수집 항목을 삭제했습니다 (변경 전: 필수 수집 → 변경 후: 미수집. 일반 회원의 기존 전화번호는 파기했으며, MD 회원은 연락 채널 목적상 계속 수집합니다).</p>
                            <p>- <span className="text-foreground">2026년 12월 11일:</span> 외국인 손님 테이블 예약 요청 수집 항목·이용 목적, 제휴 클럽·MD 제3자 제공, 이메일 발송 위탁(Resend), 개인정보의 국외 이전(제3-2조)을 추가했습니다.</p>
                        </div>

                        <div className="pt-6 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                            <p className="text-money text-sm font-bold">🔒 개인정보보호 문의</p>
                            <p className="text-foreground/80 text-sm mt-2">개인정보 처리에 대한 문의사항은 개인정보보호책임자에게 연락 주시기 바랍니다.</p>
                            <p className="text-muted-foreground text-sm mt-1">이메일: maddawids@gmail.com</p>
                            <p className="text-muted-foreground text-sm">전화: 070-5236-4647 (평일 10:00-18:00)</p>
                        </div>
                    </section>

                </div>

                <div className="pt-6">
                    <AgreeBackButton kind="privacy" />
                </div>

                <div className="text-center">
                    <Link href="/">
                        <Button variant="link" className="text-muted-foreground hover:text-foreground transition-colors">
                            홈으로 돌아가기
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
