import Link from "next/link";

export default function PrivacyPage() {
  return <main className="content">
    <article className="report">
      <div className="report-cover"><span className="eyebrow">PRIVACY</span><h1>개인정보 처리 안내</h1><p>시행일: 2026년 7월 29일 · 정식 출시 전 운영자 정보와 실제 보유기간을 확정해야 합니다.</p></div>
      <h2>처리하는 정보</h2><p>인증된 이메일, 사용자가 직접 입력한 은퇴·서비스·수익 계획, 챕터 진행상태, 실행과제를 사용자별로 저장합니다. AI 기능을 사용할 때에는 해당 챕터의 입력 내용이 OpenAI API로 전송될 수 있습니다.</p>
      <h2>이용 목적</h2><p>사용자별 실행계획 저장, 진행률 계산, 최종 계획서 생성, 선택적 AI 가이드 제공, 오류·남용 방지에 사용합니다.</p>
      <h2>중요한 입력 원칙</h2><p>주민등록번호, 계좌·카드번호, 비밀번호, 건강정보, 제3자의 개인정보와 같은 민감정보를 입력하지 마세요. 의료·법률·세무·투자 판단 자료를 그대로 입력하지 마세요.</p>
      <h2>보관과 삭제</h2><p>정식 상업 출시 전 운영자는 실제 보유기간, 탈퇴·삭제 절차, 위탁업체, 국외 이전 여부, 담당자 연락처를 확정하고 이 문서를 교체해야 합니다. 현재 소스는 사용자 데이터 내보내기 구조를 제공하며, 운영자용 삭제 기능은 출시 전 별도 검증이 필요합니다.</p>
      <Link className="btn btn-ghost" href="/">앱으로 돌아가기</Link>
    </article>
  </main>;
}
