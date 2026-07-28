export type ChapterField = {
  key: string;
  label: string;
  type?: "text" | "number" | "textarea" | "date" | "select";
  unit?: string;
  options?: string[];
  placeholder?: string;
};

export type Chapter = {
  id: number;
  phase: string;
  title: string;
  objective: string;
  message: string;
  fields: ChapterField[];
  checklist: string[];
  deliverable: string;
};

export const chapters: Chapter[] = [
  { id:1, phase:"은퇴 정의", title:"우리가 알고 있던 은퇴는 이미 끝났다", objective:"원하는 은퇴생활과 필요한 생활비를 숫자로 정의합니다.", message:"은퇴는 일을 완전히 멈추는 날이 아니라, 생계를 위해 원하지 않는 일을 하지 않아도 되는 상태입니다.", fields:[
    {key:"vision",label:"내가 원하는 은퇴생활",type:"textarea",placeholder:"어디서, 누구와, 어떤 하루를 보내고 싶은지 적어보세요."},
    {key:"livingCost",label:"현실적인 월생활비",type:"number",unit:"만원"},
    {key:"irregularCost",label:"월평균 비정기 비용",type:"number",unit:"만원"},
    {key:"recurringIncome",label:"현재 월 반복수익",type:"number",unit:"만원"}
  ], checklist:["원하는 은퇴의 모습을 구체적으로 적었다","생활비를 실제 지출 기준으로 확인했다","비정기 비용을 월평균으로 환산했다"], deliverable:"나의 은퇴 선언문과 목표 월생활비" },
  { id:2, phase:"현실 점검", title:"AI는 당신을 부자로 만들지 않는다", objective:"AI와 사람이 맡을 일을 명확히 나눕니다.", message:"AI는 수익을 보장하는 마법이 아니라, 검수 가능한 반복업무를 빠르게 처리하는 도구입니다.", fields:[
    {key:"aiTasks",label:"AI에 맡길 업무",type:"textarea"},{key:"humanTasks",label:"사람이 맡을 업무",type:"textarea"},{key:"reviewItems",label:"반드시 검수할 항목",type:"textarea"}
  ], checklist:["AI가 틀렸을 때의 영향을 생각했다","사람의 최종 판단이 필요한 일을 구분했다","민감정보를 AI에 보내지 않는 원칙을 세웠다"], deliverable:"사람과 AI 업무분장표" },
  { id:3, phase:"현실 점검", title:"AI 은퇴를 만드는 다섯 개의 수익 단계", objective:"현재 수익 단계를 진단하고 다음 단계를 정합니다.", message:"활용자→대행자→서비스 판매자→자동화 사업자→자산 소유자로 올라갈수록 노동시간과 수익의 연결이 약해집니다.", fields:[
    {key:"incomeStage",label:"현재 단계",type:"select",options:["AI 활용자","AI 대행자","AI 서비스 판매자","AI 자동화 사업자","AI 자산 소유자"]},
    {key:"salesExperience",label:"판매 경험",type:"textarea"},{key:"nextStageAction",label:"다음 단계의 첫 행동",type:"textarea"}
  ], checklist:["현재 단계의 근거를 적었다","다음 단계에서 필요한 증거를 정의했다","30일 안에 할 행동을 하나 정했다"], deliverable:"현재 단계와 30일 행동계획" },
  { id:4, phase:"아이디어 발견", title:"돈 되는 AI 서비스는 경험에서 나온다", objective:"내 경험에서 고객의 반복문제를 찾습니다.", message:"새로운 발명보다 내가 이미 여러 번 해결해 본 문제에서 첫 유료 서비스가 나올 가능성이 높습니다.", fields:[
    {key:"experience",label:"경력·전문분야",type:"textarea"},{key:"frequentQuestions",label:"자주 받은 질문",type:"textarea"},{key:"repeatedProblems",label:"반복해서 해결한 문제",type:"textarea"},{key:"nearbyCustomers",label:"지금 만날 수 있는 고객군",type:"text"}
  ], checklist:["경험을 직함이 아닌 실제 행동으로 적었다","고객이 돈을 내고 해결할 반복문제를 골랐다","지금 연락 가능한 고객군을 찾았다"], deliverable:"서비스 후보 3개와 우선순위" },
  { id:5, phase:"아이디어 발견", title:"초보자가 시작하기 좋은 AI 서비스", objective:"실행할 서비스 아이템 하나를 선택합니다.", message:"첫 아이템은 화려함보다 고객 접근성, 7일 제작 가능성, 결과의 검수 가능성이 중요합니다.", fields:[
    {key:"serviceName",label:"선택한 서비스",type:"text",placeholder:"예: 학원 상담보고서 초안 제작"},
    {key:"targetCustomer",label:"첫 고객",type:"text"},{key:"customerProblem",label:"해결할 반복문제",type:"textarea"},{key:"selectionReason",label:"선택 이유",type:"textarea"}
  ], checklist:["7일 안에 샘플 제작이 가능하다","결과물을 사람이 검수할 수 있다","첫 고객을 구체적으로 말할 수 있다"], deliverable:"최종 서비스 아이템과 첫 고객" },
  { id:6, phase:"상품화", title:"하나를 골라 7일 안에 상품으로 만들어라", objective:"최소 판매상품의 결과물과 가격을 만듭니다.", message:"완벽한 플랫폼보다 고객에게 약속할 결과물, 작업절차, 가격, 신청방법이 먼저입니다.", fields:[
    {key:"serviceResult",label:"고객에게 전달할 결과",type:"textarea"},{key:"price",label:"첫 판매가격",type:"number",unit:"만원"},{key:"deliveryDays",label:"납기",type:"number",unit:"일"},{key:"serviceScope",label:"포함·제외 범위",type:"textarea"}
  ], checklist:["고객이 받는 결과물을 한 문장으로 설명했다","포함하지 않는 범위를 적었다","가격과 납기를 정했다","신청부터 전달까지 직접 시험했다"], deliverable:"최소 서비스 기획서" },
  { id:7, phase:"상품화", title:"코딩 없이 AI 서비스를 만드는 방법", objective:"입력→처리→검수→전달의 운영 흐름을 설계합니다.", message:"자동화보다 먼저 수동으로 끝까지 운영해 보며 어디서 실수가 나는지 찾아야 합니다.", fields:[
    {key:"customerInput",label:"고객에게 받을 정보",type:"textarea"},{key:"processSteps",label:"처리 절차",type:"textarea"},{key:"qualityCheck",label:"사람 검수 기준",type:"textarea"},{key:"deliveryMethod",label:"전달 방법",type:"text"}
  ], checklist:["고객 입력 질문지를 만들었다","AI 처리 전 개인정보를 확인한다","검수 책임자를 정했다","실패 시 수동 절차를 적었다"], deliverable:"운영 워크플로와 검수표" },
  { id:8, phase:"판매", title:"고객은 AI가 아니라 변화를 구매한다", objective:"기능 대신 고객의 전후 변화를 설명합니다.", message:"고객은 어떤 AI 모델을 썼는지보다 시간, 품질, 매출, 불편이 어떻게 바뀌는지에 돈을 냅니다.", fields:[
    {key:"beforeState",label:"고객의 현재 상태",type:"textarea"},{key:"afterState",label:"서비스 사용 후 변화",type:"textarea"},{key:"salesMessage",label:"한 문장 판매설명",type:"textarea"}
  ], checklist:["AI 기술용어를 줄였다","측정 가능한 변화를 넣었다","과장하거나 보장하는 표현을 뺐다"], deliverable:"판매 핵심문장과 전후 비교" },
  { id:9, phase:"판매", title:"첫 고객 10명을 만드는 현실적인 방법", objective:"잠재고객 목록과 30일 연락계획을 만듭니다.", message:"광고보다 이미 신뢰가 있는 가까운 관계에서 문제를 확인하고 작은 유료 실험을 시작합니다.", fields:[
    {key:"leadCount",label:"확보한 잠재고객 수",type:"number",unit:"명"},{key:"outreachMessage",label:"첫 연락문",type:"textarea"},{key:"nextContactDate",label:"다음 연락일",type:"date"}
  ], checklist:["잠재고객 10명 이상을 적었다","판매 전에 문제를 묻는 질문을 만들었다","거절 이유를 기록할 곳을 만들었다"], deliverable:"30일 고객 확보계획" },
  { id:10, phase:"자동화", title:"반복되는 일부터 AI 직원에게 넘겨라", objective:"시간이 많이 드는 반복업무의 자동화 우선순위를 정합니다.", message:"빈도가 높고 규칙이 명확하며, 틀려도 회복 가능한 업무부터 자동화합니다.", fields:[
    {key:"repeatTask",label:"가장 반복되는 업무",type:"text"},{key:"hoursBefore",label:"현재 월 작업시간",type:"number",unit:"시간"},{key:"hoursAfter",label:"자동화 후 예상시간",type:"number",unit:"시간"},{key:"riskLevel",label:"오류 위험도",type:"select",options:["낮음","보통","높음","자동화 금지"]}
  ], checklist:["반복횟수와 시간을 측정했다","오류가 고객에게 미치는 영향을 확인했다","사람 검수 단계를 남겼다"], deliverable:"자동화 우선순위표" },
  { id:11, phase:"자동화", title:"24시간 일하는 AI 수익 파이프라인", objective:"유입부터 후기·재구매까지 병목을 찾습니다.", message:"자동화는 도구 연결보다 고객이 멈추는 지점을 발견하고 다음 행동이 자연스럽게 이어지게 하는 일입니다.", fields:[
    {key:"acquisitionChannel",label:"주요 유입경로",type:"text"},{key:"pipelineBottleneck",label:"현재 병목",type:"textarea"},{key:"followupRule",label:"후속 연락 규칙",type:"textarea"}
  ], checklist:["신청 전 이탈 지점을 확인했다","결제 후 입력 절차가 명확하다","전달 후 후기와 재구매 흐름이 있다"], deliverable:"AI 수익 파이프라인" },
  { id:12, phase:"반복수익", title:"한 번 팔고 끝내지 말고 구독하게 하라", objective:"고객이 매달 느낄 가치를 기준으로 구독상품을 설계합니다.", message:"구독은 매달 결제가 아니라 매달 반복되는 문제를 해결하고 그 가치를 보고하는 약속입니다.", fields:[
    {key:"subscriptionType",label:"구독 유형",type:"select",options:["정기 제작형","정기 분석형","관리형","사용량형","멤버십형"]},{key:"subscriptionPrice",label:"월 구독가격",type:"number",unit:"만원"},{key:"monthlyValue",label:"매달 제공할 가치",type:"textarea"}
  ], checklist:["고객에게 매달 생기는 문제를 확인했다","해지해도 데이터와 결과물을 돌려줄 수 있다","월간 가치보고 항목을 정했다"], deliverable:"3단계 구독상품" },
  { id:13, phase:"자산화", title:"지식과 경험을 디지털 자산으로 만들어라", objective:"재사용 가능한 프롬프트·템플릿·매뉴얼을 정리합니다.", message:"사람 머릿속의 노하우가 문서와 기준표로 바뀔 때 다른 사람과 AI가 반복해서 사용할 수 있습니다.", fields:[
    {key:"assetList",label:"보유한 디지털 자산",type:"textarea"},{key:"manualGap",label:"아직 문서화되지 않은 노하우",type:"textarea"},{key:"assetVersion",label:"현재 버전",type:"text",placeholder:"예: v1.0"}
  ], checklist:["프롬프트와 입력 예시를 함께 저장했다","검수 기준을 문서화했다","버전과 수정일을 기록한다"], deliverable:"디지털 자산 목록과 운영 매뉴얼" },
  { id:14, phase:"확장", title:"하나의 서비스를 여러 시장으로 복제하라", objective:"핵심 구조를 유지한 채 확장시장 3개를 찾습니다.", message:"시장 확장은 새 서비스를 만드는 일이 아니라 검증된 구조에서 고객 언어와 입력·출력만 바꾸는 일입니다.", fields:[
    {key:"expansionMarkets",label:"확장시장 3개",type:"textarea"},{key:"reuseRate",label:"기존 자산 재사용률",type:"number",unit:"%"},{key:"firstExpansion",label:"첫 확장 우선시장",type:"text"}
  ], checklist:["기존 고객 성과가 먼저 확인됐다","재사용할 것과 바꿀 것을 구분했다","한 시장만 작은 실험으로 시작한다"], deliverable:"우선 확장계획" },
  { id:15, phase:"위험관리", title:"AI가 멈춰도 무너지지 않는 사업", objective:"서비스 중단·개인정보·저작권 위험의 대응책을 만듭니다.", message:"좋은 자동화는 멈추지 않는 시스템이 아니라 멈췄을 때 고객을 보호하며 수동으로 복구할 수 있는 시스템입니다.", fields:[
    {key:"topRisks",label:"가장 큰 위험 3개",type:"textarea"},{key:"fallback",label:"수동 대체 절차",type:"textarea"},{key:"backupCycle",label:"백업 주기",type:"select",options:["매일","매주","매월","아직 없음"]}
  ], checklist:["AI 서비스 중단 시 수동 절차가 있다","개인정보 처리 범위와 삭제 기준을 정했다","저작권 확인 절차가 있다","특정 고객 매출 의존도를 확인했다"], deliverable:"위험관리표와 비상 운영 매뉴얼" },
  { id:16, phase:"은퇴 계산", title:"얼마를 벌어야 은퇴할 수 있는가", objective:"목표 월 순수익과 필요한 고객 수를 계산합니다.", message:"매출이 아니라 생활비를 충당하는 검증된 순수익과 안전여유금이 은퇴 조건입니다.", fields:[
    {key:"safetyMargin",label:"안전여유율",type:"number",unit:"%"},{key:"pensionIncome",label:"월 연금·기타 반복수익",type:"number",unit:"만원"},{key:"profitPerCustomer",label:"고객당 월 순수익",type:"number",unit:"만원"}
  ], checklist:["세금과 도구비를 비용에 포함했다","매출이 아닌 순수익을 사용했다","수익 감소 시나리오를 계산했다"], deliverable:"AI 은퇴 목표금액과 고객 수" },
  { id:17, phase:"은퇴 전환", title:"직장을 당장 그만두지 마라", objective:"90일 실험과 단계적 퇴직 조건을 세웁니다.", message:"퇴직 결정은 기대수익이 아니라 반복수익의 지속기간, 비상자금, 가족·부채·보험을 함께 확인해야 합니다.", fields:[
    {key:"salaryIncome",label:"현재 월 본업소득",type:"number",unit:"만원"},{key:"emergencyMonths",label:"비상자금 생활개월",type:"number",unit:"개월"},{key:"retirementDate",label:"희망 퇴직일",type:"date"},{key:"retirementCondition",label:"퇴직 전 반드시 충족할 조건",type:"textarea"}
  ], checklist:["90일간 실제 유료 실험을 한다","가족과 재무상황을 공유했다","부채·보험·세금을 확인했다","퇴직 후 실패 시 복귀계획이 있다"], deliverable:"90일 실험계획과 단계적 은퇴 조건" },
  { id:18, phase:"은퇴 전환", title:"AI 은퇴 전 12가지 점검", objective:"준비도를 점수화하고 위험 항목을 보완합니다.", message:"점수는 퇴직 허가가 아니라 확인하지 못한 위험을 드러내는 대화 도구입니다.", fields:[
    {key:"readinessEvidence",label:"가장 준비된 영역과 근거",type:"textarea"},{key:"readinessGap",label:"가장 취약한 영역",type:"textarea"},{key:"reviewDate",label:"다음 재평가일",type:"date"}
  ], checklist:["생활비와 비상자금","검증된 유료고객","6개월 이상 반복수익","고객 집중도","AI·도구 대체수단","수동 운영절차","개인정보 보호","저작권 확인","세금·계약","가족 동의","건강·보험","실패 시 복귀계획"], deliverable:"은퇴 준비도와 보완 우선순위" },
  { id:19, phase:"12개월 로드맵", title:"12개월 AI 자동화 수익 실행계획", objective:"월별 목표·KPI·증거를 가진 1년 로드맵을 만듭니다.", message:"좋은 계획은 매달 결과를 확인하고 다음 달 행동을 조정할 수 있어야 합니다.", fields:[
    {key:"yearGoal",label:"12개월 최종 목표",type:"textarea"},{key:"firstMonthKpi",label:"1개월차 KPI",type:"text"},{key:"monthlyReview",label:"월간 회고 질문",type:"textarea"}
  ], checklist:["각 월 목표가 측정 가능하다","매달 고객 행동을 포함했다","수익뿐 아니라 품질·시간·위험 KPI가 있다","매월 계획 조정일을 정했다"], deliverable:"12개월 실행 로드맵" },
  { id:20, phase:"오늘 실행", title:"첫 번째 AI 직원에게 일을 맡겨라", objective:"오늘 실행할 첫 업무와 고객 제안을 확정합니다.", message:"계획의 완성은 문서가 아니라 오늘 한 번의 고객 대화와 검수 가능한 결과물에서 시작됩니다.", fields:[
    {key:"todayAiTask",label:"오늘 AI에게 맡길 업무",type:"textarea"},{key:"firstCustomer",label:"오늘 연락할 첫 고객",type:"text"},{key:"todayAction",label:"오늘의 첫 행동",type:"textarea"},{key:"finalDeclaration",label:"나의 최종 실행 선언",type:"textarea"}
  ], checklist:["오늘 실행할 시간이 달력에 있다","첫 고객에게 보낼 문장이 준비됐다","AI 결과를 직접 검수한다","오늘의 실행 증거를 남긴다"], deliverable:"최종 AI 은퇴 실행 선언" }
];

export const roadmapLabels = ["은퇴 정의","경험 발견","서비스 선택","상품화","첫 고객","자동화","구독수익","자산화","위험관리","은퇴계획"];

export const serviceTemplates = [
  { title:"업무 문서 초안 서비스", customer:"소상공인·1인 기업", difficulty:"쉬움", cost:"낮음", automation:"70%", result:"제안서·보고서·안내문 초안" },
  { title:"고객 상담 요약 서비스", customer:"학원·상담업", difficulty:"보통", cost:"낮음", automation:"65%", result:"상담기록 요약과 후속 안내" },
  { title:"콘텐츠 재가공 서비스", customer:"전문가·강사", difficulty:"쉬움", cost:"낮음", automation:"80%", result:"긴 원고를 뉴스레터·SNS로 변환" },
  { title:"정기 시장 모니터링", customer:"온라인 판매자", difficulty:"보통", cost:"보통", automation:"75%", result:"경쟁사·리뷰 변화 월간 보고서" },
  { title:"내부 지식 검색 도우미", customer:"중소기업", difficulty:"높음", cost:"보통", automation:"60%", result:"승인된 자료 기반 질의응답" },
  { title:"채용 서류 정리 지원", customer:"소규모 인사팀", difficulty:"높음", cost:"보통", automation:"45%", result:"사실 근거 중심 서류 정리, 사람 판단 유지" }
];
