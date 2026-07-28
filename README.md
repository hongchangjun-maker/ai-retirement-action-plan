# AI 은퇴 실행계획

책 《나는 AI를 믿고 은퇴한다》의 마스터 프롬프트를 실제 실행형 웹앱으로 구현한 상업용 MVP입니다. 사용자는 20개 챕터를 따라 경험, 고객문제, 서비스, 가격, 영업, 자동화, 구독, 위험관리, 은퇴 필요수익과 12개월 계획을 하나의 마스터플랜으로 연결합니다.

## 현재 구현 범위

- 20개 챕터별 핵심개념, 입력폼, 완료 체크리스트, 누적 진행률
- 경험 기반 AI 서비스 카탈로그와 다중 프로젝트 관리
- 월생활비, 안전여유, 반복수익, 고객당 순수익 기반 은퇴 계산기
- 실행과제 캘린더와 상태관리
- 최종 마스터플랜 자동 조합, 인쇄/PDF, TXT, JSON 백업
- 가입 없는 익명 보안 세션과 HttpOnly 쿠키
- Cloudflare D1 사용자별 계획 저장
- OpenAI Responses API 기반 선택적 AI 코치
- AI 미연결 상태의 명확한 안내와 직접 작성 모드
- 서버 전용 API 키, 동일 출처 검사, 요청 크기 제한, 사용자별 시간당 AI 요청 제한
- 반응형 데스크톱/모바일 UI와 키보드 포커스
- 개인정보·이용 안내 초안

## 로컬 실행

```powershell
npm ci
npm run dev
```

앱은 처음 접속한 브라우저에 익명 보안 세션을 발급하고 D1에 해시만 저장합니다. 쿠키가 차단되거나 D1을 사용할 수 없으면 기기 초안 모드로 전환됩니다. 다른 브라우저로 이전하거나 쿠키 삭제 후 복구하는 기능은 제공하지 않습니다.

## 환경 변수

호스팅 환경에서만 설정합니다. 비밀값을 `.env`, 브라우저, 데이터베이스 또는 Git에 저장하지 마세요.

```text
OPENAI_API_KEY=server-secret
OPENAI_MODEL=gpt-5.6-luna
```

`OPENAI_API_KEY`가 없으면 AI 버튼은 비활성화되고 나머지 기능은 정상 작동합니다.

## 데이터베이스

Drizzle 스키마는 `db/schema.ts`, 배포 마이그레이션은 `drizzle/`에 있습니다.

```powershell
npm run db:generate
```

`wrangler.jsonc`의 `DB` 바인딩이 전용 D1 데이터베이스에 연결됩니다.

## Cloudflare 배포

```powershell
npm run cf:types
npm run build
npm run cf:check
npm run deploy:cf
```

최초 배포 전에는 `wrangler d1 migrations apply ai-retirement-action-plan-db --remote`로 원격 마이그레이션을 적용합니다.

## 검증

```powershell
npx tsc --noEmit
npm test
npm audit --omit=dev --audit-level=high
```

## 정식 판매 전 남은 운영 게이트

- 사업자 정보, 고객지원, 개인정보 보유기간, 데이터 삭제·탈퇴 절차 확정
- 실제 가격, 청약철회·환불 정책, PG 계약과 웹훅 서명 검증
- 관리자 전용 사용자·콘텐츠·프롬프트 운영화면과 역할 권한 검증
- OpenAI 키 연결 후 실제 응답·비용·지연·오류·사용량 한도 검증
- 모바일 브라우저, 스크린리더, 키보드, 인쇄/PDF 실기기 검수
- 법률·세무·개인정보 전문가 검토

현재 버전은 실제 결제를 받지 않으며, AI 수익이나 퇴직 가능성을 보장하지 않습니다.
