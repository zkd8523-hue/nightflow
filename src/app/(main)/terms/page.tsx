/* eslint-disable react/no-unescaped-entities */
// 2026-12-11 전면 개정: 경매·입찰·낙찰·스트라이크(폐기된 모델) 조항을 모두 걷어내고 지금 운영에 맞춤.
//   지금 한국 서비스 = 클럽 정보 + 예약 요청(컨시어지) + 파티/클럽 다이렉트 + 게스트 간판 + 쿠폰 + 와글/DM + 라인업 정보.
//   손님은 NightFlow에 아무것도 결제하지 않는다(현장에서 클럽·파트너에게 직접). 회사 수입 = 파트너 중개료 + 파트너 크레딧.
//   보수적 원칙(변호사 검토 없음): 통신판매중개자 고지, 고의·중과실 면책 금지, 전속관할 조항 없음, 입장·좌석 보장 표현 없음,
//   미방문 자동 제재 없음(노쇼 정책 폐기). 크레딧 환불 문구는 (main)/refund-policy와 같게 유지할 것.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ScrollText } from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/BackButton";
import { AgreeBackButton } from "@/components/ui/AgreeBackButton";
import { BUSINESS_INFO } from "@/lib/business-info";

export const metadata: Metadata = {
  title: "이용약관",
  description:
    "나플(NightFlow) 이용약관. 통신판매중개자로서의 역할, 예약 요청·파티·게스트 간판·쿠폰·커뮤니티 이용 규칙, 회원과 파트너(MD)의 권리·의무를 안내합니다.",
  alternates: { canonical: "https://nightflow.kr/terms" },
};

function Article({ no, title, children }: { no: number; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-black text-foreground">제 {no}조 ({title})</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
const Sub = ({ children, first }: { children: ReactNode; first?: boolean }) => (
  <p className={`text-foreground font-bold ${first ? "" : "mt-4"}`}>{children}</p>
);
const Item = ({ children }: { children: ReactNode }) => <p className="pl-4">{children}</p>;
const Dash = ({ children }: { children: ReactNode }) => <p className="pl-6">- {children}</p>;
const B = ({ children }: { children: ReactNode }) => <span className="text-foreground font-bold">{children}</span>;

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-start pt-20 px-4 pb-20">
            <div className="max-w-3xl w-full space-y-8">
                <div className="flex items-center gap-4 mb-8">
                    <BackButton />
                    <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                        <ScrollText className="w-6 h-6 text-brand-amber" />
                        이용약관
                    </h1>
                </div>

                <div className="bg-card border border-border rounded-3xl p-8 space-y-8 text-foreground/80 text-[15px] leading-relaxed font-medium">

                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm space-y-1">
                        <p className="text-brand-amber font-bold">통신판매중개자 고지</p>
                        <p>
                            {BUSINESS_INFO.companyName}(나플·NightFlow)는 통신판매중개자로서 통신판매의 당사자가 아닙니다.
                            클럽 테이블·입장·주류 등 상품과 서비스의 제공, 가격, 취소·환불에 관한 의무와 책임은
                            해당 거래를 제공하는 파트너(MD)와 클럽에 있습니다.
                        </p>
                    </div>

                    <Article no={1} title="목적">
                        <p>
                            본 약관은 {BUSINESS_INFO.companyName}(이하 "회사")가 운영하는 나플(NightFlow, 이하 "서비스")에서 제공하는
                            클럽 정보, 예약 요청 중개, 파티, 게스트 간판, 쿠폰, 커뮤니티, 공연·라인업 정보 등 서비스의 이용 조건과 절차,
                            회사·회원·파트너의 권리와 의무를 정하는 것을 목적으로 합니다.
                        </p>
                    </Article>

                    <Article no={2} title="용어의 정의">
                        <p><B>1. "회원"</B>이란 본 약관에 동의하고 서비스에 가입한 자를 말합니다.</p>
                        <p><B>2. "이용자"</B>란 회원과, 회원가입 없이 예약 요청 등 일부 서비스를 이용하는 자를 말합니다.</p>
                        <p><B>3. "파트너(MD)"</B>란 클럽과 제휴하여 회사의 승인을 받고 서비스에 예약 제안, 파티, 게스트 간판, 쿠폰 등을 게시하는 회원을 말합니다.</p>
                        <p><B>4. "예약 요청"</B>이란 이용자가 날짜, 인원, 지역, 예산 등을 적어 클럽 테이블 예약을 문의하는 것을 말합니다.</p>
                        <p><B>5. "예약 확인서"</B>란 파트너의 제안을 이용자가 수락한 뒤 서비스가 보여 주는 예약 내용 기록을 말합니다.</p>
                        <p><B>6. "파티"</B>란 회원이 함께 클럽에 갈 사람을 모으는 모집 글과 그에 딸린 대화방을, "클럽 다이렉트"란 파트너가 직접 올린 파티를 말합니다.</p>
                        <p><B>7. "게스트 간판"</B>이란 파트너가 특정 클럽·요일에 무료 입장, 음료 등 혜택을 안내하는 게시물을 말합니다.</p>
                        <p><B>8. "쿠폰"</B>이란 파트너가 발행하고 회원이 받아 클럽 현장에서 제시하는 혜택 안내를 말합니다.</p>
                        <p><B>9. "커뮤니티"</B>란 와글(지역 채팅), DM, 파티 대화방, 리뷰, 댓글 등 회원이 글·사진을 올리고 대화하는 기능을 말합니다.</p>
                        <p><B>10. "크레딧"</B>이란 파트너가 서비스 내 유료 기능 이용을 위해 충전하는 디지털 재화를 말합니다.</p>
                        <p><B>11. "중개료"</B>란 파트너가 서비스를 통해 확정된 예약에 대해 회사와의 별도 합의에 따라 회사에 지급하는 금액을 말합니다.</p>
                    </Article>

                    <Article no={3} title="회사의 지위">
                        <Item>1. 회사는 이용자와 파트너·클럽 사이의 거래를 중개하는 통신판매중개자이며, 거래의 당사자가 아닙니다.</Item>
                        <Item>2. 테이블·입장·주류 등의 제공, 가격, 현장 결제, 취소·환불은 해당 파트너와 클럽이 정하고 책임집니다.</Item>
                        <Item>3. 회사는 서비스에 게시되는 파트너·클럽 정보가 정확하도록 노력하지만, 현장의 가격·구성·운영 시간 등은 클럽 사정에 따라 달라질 수 있습니다.</Item>
                        <Item>4. 제1항부터 제3항까지의 규정에도 불구하고, 회사의 고의 또는 과실로 이용자에게 손해가 생긴 경우 회사는 관계 법령에 따라 책임을 집니다.</Item>
                    </Article>

                    <Article no={4} title="회원가입과 이용 자격">
                        <Item>1. 서비스는 만 19세 이상만 이용할 수 있으며, 회원가입 때 입력한 생년월일로 확인합니다.</Item>
                        <Item>2. 회원은 카카오, 구글 계정(iOS 앱에서는 Apple 계정 포함)으로 가입할 수 있습니다.</Item>
                        <Item>3. 회원은 사실과 다른 정보를 입력해서는 안 되며, 생년월일 등 허위 정보가 확인되면 이용이 제한될 수 있습니다.</Item>
                        <Item>4. 예약 요청은 회원가입 없이도 할 수 있으며, 이때 이용자가 입력한 연락처는 개인정보처리방침에 따라 예약 진행에만 사용합니다.</Item>
                        <Item>5. 영어·일본어·중국어 페이지를 통한 외국인 예약 요청에는 해당 언어로 게시된 외국인용 이용약관이 적용됩니다.</Item>
                    </Article>

                    <Article no={5} title="회원 탈퇴와 계정 복구">
                        <Item>1. 회원은 언제든지 마이페이지에서 탈퇴할 수 있습니다.</Item>
                        <Item>2. 탈퇴하면 계정은 즉시 비활성화되고, 30일 안에 계정 복구 화면에서 직접 복구할 수 있습니다. 30일이 지나면 개인정보는 삭제됩니다. 다만 관계 법령에 따라 보관해야 하는 정보는 그 기간 동안 보관합니다.</Item>
                        <Item>3. 이용 제한 이력은 부정한 재가입을 막기 위해 개인정보처리방침에서 정한 기간 동안 보관될 수 있으며, 같은 계정으로 다시 가입하면 남은 제한이 다시 적용될 수 있습니다.</Item>
                        <Item>4. 파트너는 정산되지 않은 중개료가 있으면 정산을 마친 뒤 탈퇴가 처리됩니다.</Item>
                    </Article>

                    <Article no={6} title="예약 요청과 예약 확인서">
                        <Sub first>① 거래의 성립</Sub>
                        <Item>1. 예약 요청은 문의이며, 요청을 보낸 것만으로 예약이 확정되거나 비용이 생기지 않습니다.</Item>
                        <Item>2. 파트너가 가격·구성 등을 제안하고 이용자가 이를 수락하면 이용자와 파트너(클럽) 사이에 거래가 성립하고, 서비스는 예약 확인서를 보여 줍니다.</Item>
                        <Item>3. 예약 확인서는 합의한 내용을 기록한 것이며, 입장이나 특정 좌석을 보장하지 않습니다.</Item>

                        <Sub>② 현장 이용</Sub>
                        <Item>1. 입장 여부는 클럽이 신분증, 복장, 혼잡도 등에 따라 판단합니다.</Item>
                        <Item>2. 테이블 위치와 세부 구성은 클럽 현장 상황에 따라 달라질 수 있습니다.</Item>
                        <Item>3. 예약 내용에 포함되지 않은 추가 주문은 현장에서 별도로 결제합니다.</Item>

                        <Sub>③ 취소</Sub>
                        <Item>1. 이용자는 언제든지 예약 요청이나 예약을 취소할 수 있으며, 회사는 취소를 이유로 요금이나 위약금을 받지 않습니다.</Item>
                        <Item>2. 클럽·파트너에게 이미 생긴 비용이 있는 경우 그 처리는 해당 클럽·파트너의 정책과 관계 법령에 따릅니다.</Item>
                        <Item>3. 파트너나 클럽 사정으로 예약이 취소될 수 있으며, 이때 회사는 가능한 범위에서 대안을 안내할 수 있으나 이를 보장하지는 않습니다.</Item>
                        <Item>4. 회사는 예약 후 방문하지 않았다는 이유로 자동 제재를 하지 않습니다. 다만 허위 요청을 반복하는 등 다른 이용자나 파트너에게 피해를 주는 경우 제11조에 따라 이용을 제한할 수 있습니다.</Item>
                    </Article>

                    <Article no={7} title="파티·게스트 간판·쿠폰">
                        <Item>1. 파티는 회원끼리 함께 갈 사람을 모으는 기능입니다. 참여자 사이의 비용 분담과 정산은 참여자끼리 정하며, 회사는 이에 관여하지 않습니다.</Item>
                        <Item>2. 클럽 다이렉트, 게스트 간판, 쿠폰의 혜택과 조건은 이를 올린 파트너가 정합니다. 혜택은 클럽 사정에 따라 바뀌거나 일찍 끝날 수 있고, 현장 적용 여부는 클럽이 판단합니다.</Item>
                        <Item>3. 쿠폰은 표시된 조건(1인 1매, 사용 기간 등)에 따라 사용할 수 있으며, 현금으로 바꾸거나 다른 사람에게 팔 수 없습니다.</Item>
                    </Article>

                    <Article no={8} title="결제·수수료·크레딧">
                        <Sub first>① 이용자</Sub>
                        <Item>1. 이용자는 회사에 결제하지 않습니다. 테이블 등 이용 금액은 현장에서 클럽 또는 파트너에게 직접 지불합니다.</Item>
                        <Item>2. 회사는 이용자의 대금을 받거나 보관하지 않으며, 이용자에게 서비스 이용 수수료를 받지 않습니다.</Item>
                        <Item>3. 현장 결제와 관련한 분쟁은 이용자와 해당 클럽·파트너 사이에서 해결하는 것이 원칙이며, 회사는 접수된 분쟁의 해결을 위해 사실 확인 등 필요한 도움을 줄 수 있습니다.</Item>

                        <Sub>② 파트너 중개료</Sub>
                        <Item>1. 파트너는 회사와의 별도 합의에 따라 서비스를 통해 확정된 예약에 대한 중개료를 회사에 지급할 수 있습니다.</Item>
                        <Item>2. 중개료의 요율, 정산 기준과 지급 기한은 회사가 파트너에게 미리 알린 기준에 따르며, 바뀌는 경우 사전에 알립니다.</Item>
                        <Item>3. 중개료는 이용자가 지불하는 금액에 회사가 따로 더하는 비용이 아닙니다.</Item>

                        <Sub>③ 크레딧(파트너 전용)</Sub>
                        <Item>1. 크레딧은 1개당 100원(부가세 포함)이며, 계좌이체로 충전하고 회사가 입금을 확인한 뒤 적립합니다.</Item>
                        <Item>2. 크레딧에는 별도의 유효기간이 없습니다.</Item>
                        <Item>3. 사용하지 않은 크레딧은 충전일로부터 7일 이내에 청약철회하여 전액 환불받을 수 있습니다(「전자상거래 등에서의 소비자보호에 관한 법률」 제17조). 7일이 지난 미사용 크레딧의 환불은 요청 시 관계 법령에 따라 처리합니다.</Item>
                        <Item>4. 이미 사용한 크레딧은 관계 법령이 정하는 경우를 제외하고 환불되지 않습니다. 회사의 오류로 잘못 차감된 크레딧은 복구하거나 환불합니다.</Item>
                        <Item>5. 탈퇴하면 남은 크레딧은 사라지므로, 환불을 원하면 탈퇴 전에 신청해야 합니다. 환불 절차는 환불정책을 따릅니다.</Item>
                    </Article>

                    <Article no={9} title="커뮤니티와 게시물">
                        <Item>1. 회원은 커뮤니티에서 다음 행위를 해서는 안 됩니다.</Item>
                        <Dash>법령에 어긋나는 내용, 음란물, 성매매·불법 영업 홍보</Dash>
                        <Dash>마약 등 불법 약물의 거래·권유, 미성년자 출입·음주를 돕는 내용</Dash>
                        <Dash>욕설·혐오·괴롭힘, 다른 사람의 명예를 훼손하거나 사생활·개인정보를 드러내는 내용</Dash>
                        <Dash>같은 내용의 반복 게시, 광고성 도배, 사칭</Dash>
                        <Dash>실제 이용에 근거하지 않은 리뷰나 대가를 받고 쓴 리뷰를 그 사실을 숨기고 올리는 행위</Dash>
                        <Item>2. 회원은 다른 회원을 차단하거나 게시물·메시지를 신고할 수 있습니다.</Item>
                        <Item>3. 회사는 제1항에 해당하는 게시물을 숨기거나 삭제할 수 있고, 같은 내용의 반복 게시는 자동으로 제한될 수 있습니다.</Item>
                    </Article>

                    <Article no={10} title="파트너의 의무">
                        <Item>1. 파트너는 가격, 구성, 혜택 등 정보를 정확하게 올리고, 제안하거나 약속한 내용을 성실히 이행해야 합니다.</Item>
                        <Item>2. 파트너는 예약 진행을 위해 받은 이용자의 개인정보를 그 목적으로만 사용하고, 목적이 끝나면 지체 없이 파기해야 합니다.</Item>
                        <Item>3. 파트너는 「청소년 보호법」 등 관계 법령을 지켜야 합니다.</Item>
                        <Item>4. 파트너가 이를 어기면 회사는 게시물 삭제, 활동 정지, 파트너 자격 취소 등의 조치를 할 수 있습니다.</Item>
                    </Article>

                    <Article no={11} title="이용 제한">
                        <Item>1. 회사는 회원이 다음에 해당하면 경고, 게시물 삭제, 기간을 정한 이용 정지 또는 영구 이용 정지를 할 수 있습니다.</Item>
                        <Dash>허위 정보 입력, 다른 사람의 명의나 계정 사용, 만 19세 미만인 경우</Dash>
                        <Dash>제9조 또는 제10조를 위반한 경우</Dash>
                        <Dash>다른 이용자·파트너·회사에 피해를 주거나 서비스 운영을 방해한 경우</Dash>
                        <Dash>관계 법령이나 본 약관을 위반한 경우</Dash>
                        <Item>2. 회사는 이용을 제한할 때 그 사유와 기간을 미리 알립니다. 다만 긴급히 피해를 막아야 하는 경우에는 먼저 조치하고 나중에 알릴 수 있습니다.</Item>
                        <Item>3. 회원은 이용 제한에 대해 패널티 내역 화면이나 고객센터({BUSINESS_INFO.email})로 이의를 제기할 수 있으며, 회사는 접수일로부터 7영업일 안에 결과를 알립니다.</Item>
                    </Article>

                    <Article no={12} title="손해배상과 책임의 제한">
                        <Item>1. 회사는 고의 또는 과실로 이용자에게 손해를 끼친 경우 관계 법령에 따라 배상합니다.</Item>
                        <Item>2. 회사는 다음의 경우 책임을 지지 않습니다. 다만 회사의 고의 또는 과실이 있는 경우에는 그러하지 않습니다.</Item>
                        <Dash>클럽 현장의 서비스 품질, 입장 여부, 현장 결제 등 파트너·클럽이 제공하는 부분</Dash>
                        <Dash>이용자 사이, 또는 이용자와 파트너 사이에서 생긴 분쟁</Dash>
                        <Dash>천재지변, 전쟁, 정부 명령 등 불가항력으로 서비스를 제공할 수 없는 경우</Dash>
                        <Dash>이용자의 잘못으로 생긴 손해</Dash>
                        <Item>3. 이 조의 어떤 규정도 회사의 고의 또는 중대한 과실로 인한 책임을 면제하지 않습니다.</Item>
                    </Article>

                    <Article no={13} title="분쟁 해결과 준거법">
                        <Item>1. 서비스 이용과 관련한 불만이나 분쟁은 고객센터({BUSINESS_INFO.email}, {BUSINESS_INFO.tel})로 접수할 수 있으며, 회사는 접수일로부터 7영업일 안에 답변합니다.</Item>
                        <Item>2. 이용자는 한국소비자원(국번 없이 1372) 또는 전자거래분쟁조정위원회에 분쟁 조정을 신청할 수 있습니다.</Item>
                        <Item>3. 회사와 이용자 사이의 소송은 「민사소송법」에 따른 관할 법원에 제기합니다.</Item>
                        <Item>4. 본 약관의 해석과 적용은 대한민국 법령을 따릅니다.</Item>
                    </Article>

                    <Article no={14} title="저작권과 게시물의 이용">
                        <Item>1. 서비스의 디자인, 로고, 회사가 작성한 콘텐츠, 소스 코드 등의 저작권은 회사에 있으며, 회원은 회사의 사전 동의 없이 이를 복제·배포하거나 2차 저작물을 만들 수 없습니다.</Item>
                        <Item>2. 회원이 올린 게시물(프로필 사진, 리뷰, 와글·파티 글 등)의 저작권은 회원에게 있습니다.</Item>
                        <Item>3. 회사는 회원의 게시물을 서비스 안에서 보여 주고 운영하는 데 필요한 범위에서 이용할 수 있습니다. 서비스 밖의 홍보에 이용하려면 회원의 동의를 받습니다.</Item>
                        <Item>4. 회원은 언제든지 자신의 게시물 삭제를 요청할 수 있으며, 회사는 지체 없이 처리합니다.</Item>
                        <p className="pl-4 mt-2 text-[12px] text-brand-amber dark:text-brand-amber/80">
                            ※ 프로필 사진은 회원이 직접 올린 경우에만 저장되며, 카카오·구글 계정에서 받는 프로필 사진은 서버에 저장하지 않습니다.
                            올린 사진은 공개 프로필, 와글, 파티, DM 등에서 다른 회원에게 보일 수 있고, 언제든지 삭제할 수 있습니다.
                        </p>
                    </Article>

                    <Article no={15} title="약관의 변경">
                        <Item>1. 회사는 관계 법령을 위반하지 않는 범위에서 본 약관을 변경할 수 있습니다.</Item>
                        <Item>2. 약관을 변경할 때에는 변경 내용과 시행일을 시행일 <span className="text-brand-amber font-bold">7일 전</span>부터 서비스 안에 공지합니다. 회원에게 불리한 변경은 <span className="text-brand-amber font-bold">30일 전</span>부터 공지하고 이메일 등으로 개별 통지합니다.</Item>
                        <Item>3. 회사가 공지할 때 "시행일까지 거부 의사를 밝히지 않으면 동의한 것으로 본다"는 뜻을 함께 알렸는데도 회원이 거부 의사를 밝히지 않으면, 변경된 약관에 동의한 것으로 봅니다.</Item>
                        <Item>4. 변경된 약관에 동의하지 않는 회원은 서비스 이용을 중단하고 탈퇴할 수 있습니다.</Item>
                    </Article>

                    {/* 부칙 */}
                    <section className="space-y-3 pt-8 border-t border-border">
                        <h2 className="text-lg font-black text-foreground">부칙</h2>
                        <div className="text-muted-foreground text-sm space-y-1">
                            <p><span className="text-foreground font-bold">제1조 (시행일)</span> 본 약관은 2026년 12월 18일부터 시행합니다.</p>
                            <p><span className="text-foreground font-bold">제2조 (경과 조치)</span> 본 약관 시행 전에 생긴 사항에는 종전 약관을 적용합니다. 다만 종전 약관의 경매·낙찰·경고·스트라이크 관련 규정은 해당 기능이 종료되어 더 이상 새로 적용하지 않습니다.</p>
                        </div>

                        <div className="pt-6 text-muted-foreground text-sm space-y-1">
                            <p><span className="font-bold">공고일자:</span> 2026년 12월 11일</p>
                            <p><span className="font-bold">시행일자:</span> 2026년 12월 18일</p>
                        </div>

                        <div className="pt-4 space-y-1 text-muted-foreground text-sm">
                            <p className="text-foreground font-bold">변경 이력</p>
                            <p>- <span className="text-foreground">2026년 12월 11일 공고(12월 18일 시행):</span> 종료된 경매·입찰·낙찰·스트라이크 규정을 삭제하고, 지금 운영 중인 예약 요청·파티·게스트 간판·쿠폰·커뮤니티 규정, 통신판매중개자 고지, 파트너 중개료·크레딧(계좌이체 충전) 규정을 반영했습니다. 미방문에 대한 자동 제재 규정을 없앴고, 관할 법원을 민사소송법에 따르도록 바꿨습니다.</p>
                            <p>- <span className="text-foreground">2026년 8월 30일:</span> 회원가입 시 휴대전화번호 본인인증 절차를 폐지했습니다. 만 19세 이상 확인은 회원가입 시 입력하는 생년월일을 기준으로 합니다.</p>
                        </div>

                        <div className="pt-6 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                            <p className="text-brand-amber text-sm font-bold">📋 사업자 정보 · 고객센터</p>
                            <div className="text-muted-foreground text-sm mt-2 space-y-0.5">
                                <p>상호: {BUSINESS_INFO.companyName} · 대표: {BUSINESS_INFO.ceo}</p>
                                <p>사업자등록번호: {BUSINESS_INFO.businessNumber} · 통신판매업 신고: {BUSINESS_INFO.mailOrderSalesNumber}</p>
                                <p>주소: {BUSINESS_INFO.address}</p>
                                <p>이메일: {BUSINESS_INFO.email} · 전화: {BUSINESS_INFO.tel} (평일 10:00-18:00)</p>
                            </div>
                        </div>
                    </section>

                </div>

                <div className="pt-6">
                    <AgreeBackButton kind="terms" />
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
