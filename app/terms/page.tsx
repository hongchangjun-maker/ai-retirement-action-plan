import Link from "next/link";

export default function TermsPage() {
  return <main className="content">
    <article className="report">
      <div className="report-cover"><span className="eyebrow">TERMS</span><h1>서비스 이용 안내</h1><p>시행일: 2026년 7월 29일 · 정식 판매 전 사업자·결제·환불 정보를 확정해야 합니다.</p></div>
      <h2>서비스의 성격</h2><p>이 서비스는 사용자가 자신의 경험, AI 서비스 아이디어, 고객, 수익구조, 자동화와 은퇴 조건을 정리하도록 돕는 실행 참고도구입니다.</p>
      <h2>보장하지 않는 사항</h2><p>AI 결과와 계산값은 수익, 고객 확보, 사업 성공 또는 퇴직 가능성을 보장하지 않습니다. 의료·법률·세무·투자·보험·퇴직 판단은 관련 자료와 전문가를 통해 별도로 확인해야 합니다.</p>
      <h2>AI 결과의 검수</h2><p>AI는 사용자가 제공하지 않은 사실을 만들 수 있으며 오류가 있을 수 있습니다. 사용자는 결과를 수정하고 실제 자료와 대조한 뒤 사용해야 합니다.</p>
      <h2>상업 출시 전 필수 확정</h2><p>운영자는 사업자 정보, 상품 구성, 가격, 청약철회·환불 정책, 고객지원 연락처, 유료 AI 사용량, 장애·중단 정책을 실제 계약과 법률 검토에 맞게 확정해야 합니다. 현재 버전은 실제 결제를 받지 않습니다.</p>
      <Link className="btn btn-ghost" href="/">앱으로 돌아가기</Link>
    </article>
  </main>;
}
