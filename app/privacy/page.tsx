import Link from "next/link";

export default function PrivacyPage() {
  return <main className="content">
    <article className="report">
      <div className="report-cover"><span className="eyebrow">PRIVACY</span><h1>개인정보 처리 안내</h1><p>시행일: 2026년 7월 29일 · 정식 출시 전 운영자 정보와 실제 보유기간을 확정해야 합니다.</p></div>
      <h2>처리하는 정보</h2><p>무작위 익명 세션의 해시, 사용자가 직접 입력한 은퇴·서비스·수익 계획, 챕터 진행상태, 실행과제를 저장합니다. 이메일이나 이름을 요구하지 않습니다. AI 기능을 사용할 때에는 해당 챕터의 입력 내용이 OpenAI API로 전송될 수 있습니다.</p>
      <h2>이용 목적</h2><p>사용자별 실행계획 저장, 진행률 계산, 최종 계획서 생성, 선택적 AI 가이드 제공, 오류·남용 방지에 사용합니다.</p>
      <h2>중요한 입력 원칙</h2><p>주민등록번호, 계좌·카드번호, 비밀번호, 건강정보, 제3자의 개인정보와 같은 민감정보를 입력하지 마세요. 의료·법률·세무·투자 판단 자료를 그대로 입력하지 마세요.</p>
      <h2>보관과 삭제</h2><p>익명 세션 쿠키는 최대 180일 동안 유지되며, 사용자는 운영 설정에서 이 브라우저와 연결된 계획·AI 사용기록·세션을 직접 삭제할 수 있습니다. 쿠키를 먼저 삭제하면 해당 데이터와의 연결을 복구할 수 없습니다. 서버 데이터의 실제 보유기간, 위탁업체, 국외 이전 여부와 담당자 연락처는 정식 상업 출시 전에 확정해야 합니다.</p>
      <Link className="btn btn-ghost" href="/">앱으로 돌아가기</Link>
    </article>
  </main>;
}
