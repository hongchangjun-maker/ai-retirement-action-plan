"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { chapters, roadmapLabels, serviceTemplates, type ChapterField } from "./planner-data";

type View = "dashboard" | "chapter" | "projects" | "calculator" | "calendar" | "report" | "admin";
type PlanState = {
  version: number;
  profile: Record<string, string>;
  chapterInputs: Record<string, Record<string, string>>;
  checks: Record<string, boolean[]>;
  completed: number[];
  projects: Array<{ id: string; title: string; customer: string; problem: string; price: string; status: string }>;
  tasks: Array<{ id: string; title: string; date: string; status: string }>;
  updatedAt?: string;
};

const emptyPlan: PlanState = {
  version: 1,
  profile: { currentStatus: "", aiLevel: "", goal: "", targetIncome: "300", targetMonths: "12" },
  chapterInputs: {},
  checks: {},
  completed: [],
  projects: [],
  tasks: [],
};

const navItems: Array<{ view: View; icon: string; label: string }> = [
  { view:"dashboard", icon:"⌂", label:"나의 은퇴 대시보드" },
  { view:"projects", icon:"◇", label:"AI 서비스 아이템" },
  { view:"calculator", icon:"₩", label:"수익·은퇴 계산기" },
  { view:"calendar", icon:"□", label:"실천 캘린더" },
  { view:"report", icon:"▤", label:"최종 계획서" },
  { view:"admin", icon:"⚙", label:"운영 설정" },
];

const won = (value: number) => `${Math.round(value).toLocaleString("ko-KR")}만원`;
const today = () => new Date().toISOString().slice(0, 10);
const safeNumber = (value?: string) => Number(value || 0) || 0;

export function PlannerApp() {
  const [view, setView] = useState<View>("dashboard");
  const [chapterId, setChapterId] = useState(1);
  const [plan, setPlan] = useState<PlanState>(emptyPlan);
  const [saveState, setSaveState] = useState<"idle"|"saving"|"saved"|"error">("idle");
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ connected: boolean; model?: string }>({ connected:false });

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const sessionResponse = await fetch("/api/session", { method:"POST" });
        if (sessionResponse.ok) {
          if (alive) setCloudReady(true);
          const response = await fetch("/api/plan", { cache:"no-store" });
          if (response.ok) {
            const data = await response.json() as { plan?: PlanState };
            if (alive && data.plan) setPlan({ ...emptyPlan, ...data.plan });
          }
        } else {
          if (alive) setStorageError(true);
          const draft = window.localStorage.getItem("ai-retirement-preview-draft");
          if (draft && alive) setPlan({ ...emptyPlan, ...JSON.parse(draft) });
        }
      } catch {
        if (alive) setStorageError(true);
        setToast("저장된 계획을 불러오지 못했습니다. 새 계획으로 시작합니다.");
      } finally {
        if (alive) setLoaded(true);
      }
    }
    load();
    fetch("/api/ai/status")
      .then(r => r.json() as Promise<{ connected: boolean; model?: string }>)
      .then(status => setAiStatus(status))
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const progress = Math.round((plan.completed.length / chapters.length) * 100);
  const currentChapter = chapters.find(c => c.id === chapterId) ?? chapters[0];
  const chapterValues = plan.chapterInputs[String(chapterId)] ?? {};
  const currentChecks = plan.checks[String(chapterId)] ?? currentChapter.checklist.map(() => false);
  const living = safeNumber(plan.chapterInputs["1"]?.livingCost);
  const irregular = safeNumber(plan.chapterInputs["1"]?.irregularCost);
  const recurring = safeNumber(plan.chapterInputs["1"]?.recurringIncome);
  const safety = safeNumber(plan.chapterInputs["16"]?.safetyMargin) || 20;
  const pension = safeNumber(plan.chapterInputs["16"]?.pensionIncome);
  const perCustomer = safeNumber(plan.chapterInputs["16"]?.profitPerCustomer) || 30;
  const subscription = safeNumber(plan.chapterInputs["12"]?.subscriptionPrice);
  const targetIncome = Math.max(safeNumber(plan.profile.targetIncome), living + irregular);
  const retirementNeed = Math.max(0, (living + irregular) * (1 + safety / 100) - recurring - pension);
  const customerCount = retirementNeed > 0 ? Math.ceil(retirementNeed / perCustomer) : 0;
  const readiness = Math.min(100, Math.round(progress * .55 + Math.min(plan.projects.length, 3) * 8 + Math.min(plan.tasks.filter(t=>t.status==="완료").length, 5) * 4));
  const automation = safeNumber(plan.chapterInputs["10"]?.hoursBefore) > 0
    ? Math.max(0, Math.min(100, Math.round((1 - safeNumber(plan.chapterInputs["10"]?.hoursAfter) / safeNumber(plan.chapterInputs["10"]?.hoursBefore)) * 100)))
    : 0;

  function navigate(next: View) {
    setView(next);
    window.scrollTo({ top:0, behavior:"smooth" });
  }
  function openChapter(id: number) {
    setChapterId(id);
    setView("chapter");
    window.scrollTo({ top:0, behavior:"smooth" });
  }
  function patchPlan(updater: (current: PlanState) => PlanState) {
    setPlan(current => updater(current));
    setSaveState("idle");
  }
  function updateField(field: string, value: string) {
    patchPlan(p => ({ ...p, chapterInputs: { ...p.chapterInputs, [String(chapterId)]: { ...(p.chapterInputs[String(chapterId)] ?? {}), [field]: value } } }));
  }
  function updateProfile(field: string, value: string) {
    patchPlan(p => ({ ...p, profile: { ...p.profile, [field]: value } }));
  }
  function toggleCheck(index: number) {
    const next = [...currentChecks];
    next[index] = !next[index];
    patchPlan(p => ({ ...p, checks: { ...p.checks, [String(chapterId)]: next } }));
  }
  async function savePlan(nextPlan = plan) {
    setSaveState("saving");
    const stamped = { ...nextPlan, updatedAt: new Date().toISOString() };
    try {
      if (cloudReady) {
        const response = await fetch("/api/plan", {
          method:"PUT", headers:{ "content-type":"application/json" }, body:JSON.stringify({ plan:stamped }),
        });
        if (!response.ok) throw new Error();
      } else {
        window.localStorage.setItem("ai-retirement-preview-draft", JSON.stringify(stamped));
      }
      setPlan(stamped);
      setSaveState("saved");
      setToast(cloudReady ? "계획을 익명 클라우드에 저장했습니다." : "이 기기에 임시 초안을 저장했습니다.");
    } catch {
      setSaveState("error");
      setToast("저장하지 못했습니다. 입력 내용은 현재 화면에 남아 있습니다.");
    }
  }
  function completeChapter() {
    if (!currentChapter.fields.every(f => String(chapterValues[f.key] ?? "").trim())) {
      setToast("필수 입력을 먼저 채워주세요.");
      return;
    }
    if (!currentChecks.every(Boolean)) {
      setToast("완료 조건을 모두 확인해주세요.");
      return;
    }
    const completed = Array.from(new Set([...plan.completed, chapterId])).sort((a,b)=>a-b);
    const next = { ...plan, completed };
    setPlan(next);
    savePlan(next);
    if (chapterId < 20) window.setTimeout(() => openChapter(chapterId + 1), 350);
    else navigate("report");
  }
  function downloadPlan(format: "json"|"txt") {
    const content = format === "json" ? JSON.stringify(plan, null, 2) : makeTextReport(plan);
    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `나의-AI-은퇴-마스터플랜.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }
  function addTemplateProject(index: number) {
    const item = serviceTemplates[index];
    const next = { id:crypto.randomUUID(), title:item.title, customer:item.customer, problem:item.result, price:"", status:"검토 중" };
    patchPlan(p => ({ ...p, projects:[...p.projects, next] }));
    setToast("내 서비스 프로젝트에 추가했습니다.");
  }
  function addTask() {
    patchPlan(p => ({ ...p, tasks:[...p.tasks, { id:crypto.randomUUID(), title:"새 실행과제", date:today(), status:"예정" }] }));
  }

  if (!loaded) {
    return <main className="content"><div className="card" role="status">저장된 실행계획을 불러오는 중입니다…</div></main>;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="주 메뉴">
        <div className="brand"><span className="brand-mark" aria-hidden="true" /><div><strong>AI 은퇴 실행계획</strong><small>두 번째 전성기의 설계도</small></div></div>
        <div className="side-section">MY PLAN</div>
        {navItems.slice(0,6).map(item => (
          <button key={item.view} className={`nav-button ${view===item.view?"active":""}`} onClick={()=>navigate(item.view)}>
            <span className="nav-icon">{item.icon}</span>{item.label}
          </button>
        ))}
        <div className="side-section">20 CHAPTERS</div>
        {chapters.map(chapter => (
          <button key={chapter.id} className={`nav-button chapter-mini ${view==="chapter"&&chapterId===chapter.id?"active":""} ${plan.completed.includes(chapter.id)?"done":""}`} onClick={()=>openChapter(chapter.id)}>
            <span className="chapter-number">{plan.completed.includes(chapter.id)?"✓":chapter.id}</span>
            <span>{chapter.title}</span>
          </button>
        ))}
        <div className="sidebar-footer"><b>진행률 {progress}%</b><div className="progress-track" style={{marginTop:9}}><div className="progress-fill" style={{width:`${progress}%`}} /></div><p>{plan.completed.length}/20개 챕터 완료</p></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-title"><span className="topbar-mark" aria-hidden="true" /><span>{view==="chapter" ? `${chapterId}장 · ${currentChapter.phase}` : navItems.find(n=>n.view===view)?.label}</span></div>
          <div className="topbar-actions">
            <span className={`badge ${aiStatus.connected?"badge-green":"badge-gold"}`}>AI {aiStatus.connected?"연결됨":"선택 기능"}</span>
            <div className="identity">{cloudReady ? <><b>익명 사용자</b><br/>D1 클라우드 저장</> : <><b>임시 모드</b><br/>이 기기에만 저장</>}</div>
            <div className="avatar" aria-hidden="true">나</div>
          </div>
        </header>

        <div className="content">
          {cloudReady ? <div className="notice"><span>ⓘ</span><div><strong>익명 클라우드 저장이 준비되었습니다</strong>가입 없이 이 브라우저의 보안 쿠키로 계획을 구분합니다. 다른 브라우저에서는 이어서 볼 수 없으며 쿠키를 삭제하면 복구할 수 없습니다.</div></div> :
          <div className="notice"><span>!</span><div><strong>{storageError?"클라우드 저장을 준비하지 못했습니다":"클라우드 저장을 준비하는 중입니다"}</strong>현재 입력은 이 기기에 임시 저장됩니다. 새로고침 후 다시 연결을 시도할 수 있습니다.</div></div>}
          {view==="dashboard" && <Dashboard plan={plan} progress={progress} readiness={readiness} targetIncome={targetIncome} automation={automation} openChapter={openChapter} navigate={navigate} updateProfile={updateProfile} />}
          {view==="chapter" && <ChapterView chapter={currentChapter} values={chapterValues} checks={currentChecks} saveState={saveState} aiStatus={aiStatus} updateField={updateField} toggleCheck={toggleCheck} savePlan={()=>savePlan()} completeChapter={completeChapter} prev={()=>openChapter(Math.max(1,chapterId-1))} />}
          {view==="projects" && <Projects plan={plan} patchPlan={patchPlan} addTemplateProject={addTemplateProject} savePlan={()=>savePlan()} />}
          {view==="calculator" && <Calculator targetIncome={targetIncome} living={living} irregular={irregular} safety={safety} recurring={recurring} pension={pension} perCustomer={perCustomer} retirementNeed={retirementNeed} customerCount={customerCount} subscription={subscription} updateChapter={(chapter,key,value)=>patchPlan(p=>({...p,chapterInputs:{...p.chapterInputs,[chapter]:{...(p.chapterInputs[chapter]??{}),[key]:value}}}))} />}
          {view==="calendar" && <Calendar plan={plan} patchPlan={patchPlan} addTask={addTask} savePlan={()=>savePlan()} />}
          {view==="report" && <Report plan={plan} retirementNeed={retirementNeed} customerCount={customerCount} readiness={readiness} downloadPlan={downloadPlan} />}
          {view==="admin" && <Admin aiStatus={aiStatus} cloudReady={cloudReady} progress={progress} plan={plan} />}
        </div>
      </main>

      <nav className="mobile-tabs" aria-label="모바일 메뉴">
        {[
          {view:"dashboard" as View,icon:"⌂",label:"홈"},
          {view:"chapter" as View,icon:"◫",label:"챕터"},
          {view:"projects" as View,icon:"◇",label:"서비스"},
          {view:"calculator" as View,icon:"₩",label:"계산"},
          {view:"report" as View,icon:"▤",label:"내 계획"},
        ].map(item=><button key={item.view} className={`mobile-tab ${view===item.view?"active":""}`} onClick={()=> item.view==="chapter" ? openChapter(chapterId) : navigate(item.view)}><b>{item.icon}</b>{item.label}</button>)}
      </nav>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Dashboard({ plan, progress, readiness, targetIncome, automation, openChapter, navigate, updateProfile }:{
  plan:PlanState; progress:number; readiness:number; targetIncome:number; automation:number;
  openChapter:(id:number)=>void; navigate:(view:View)=>void; updateProfile:(field:string,value:string)=>void;
}) {
  const nextId = chapters.find(c=>!plan.completed.includes(c.id))?.id ?? 20;
  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-kicker"><span></span> LIFE, DESIGNED FORWARD</div>
        <h1>은퇴 이후가 아니라,<br/><em>나답게 빛날 다음 장</em>을 준비하세요.</h1>
        <p>경험과 강점을 AI 서비스로 연결하고, 첫 고객부터 자동화·반복수익·안전한 전환 조건까지 나만의 12개월 실행계획으로 완성합니다.</p>
        <div className="hero-actions">
          <button className="btn btn-gold" onClick={()=>openChapter(nextId)}>{progress ? `${nextId}장 이어서 하기` : "나의 계획 시작하기"} <span aria-hidden="true">→</span></button>
          <button className="btn btn-glass" onClick={()=>navigate("report")}>현재 계획서 보기</button>
        </div>
        <div className="hero-proof" aria-label="서비스 특징">
          <span>20단계 실행 설계</span><span>익명 클라우드 저장</span><span>현실적인 전환 계획</span>
        </div>
      </div>
    </section>
    <div className="grid grid-4">
      <div className="card"><div className="stat-label">전체 진행률</div><div className="stat-value">{progress}%</div><div className="progress-track" style={{marginTop:12}}><div className="progress-fill" style={{width:`${progress}%`}} /></div></div>
      <div className="card"><div className="stat-label">목표 월수익</div><div className="stat-value">{won(targetIncome)}</div><div className="stat-note">온보딩 목표 기준</div></div>
      <div className="card"><div className="stat-label">업무 자동화율</div><div className="stat-value">{automation}%</div><div className="stat-note">10장 입력값 기준</div></div>
      <div className="card"><div className="stat-label">은퇴 준비도</div><div className="stat-value">{readiness}점</div><div className="stat-note">참고용 실행 지표 · 퇴직 판단 아님</div></div>
    </div>

    <div className="section-head"><div><h2>내 목표 먼저 설정하기</h2><p>입력 내용은 이후 계산과 계획서에 자동 반영됩니다.</p></div></div>
    <div className="card form-grid">
      <div className="field"><label htmlFor="status">현재 상태</label><select id="status" className="select" value={plan.profile.currentStatus} onChange={e=>updateProfile("currentStatus",e.target.value)}><option value="">선택</option>{["직장인","자영업자","프리랜서","은퇴 준비자","이미 은퇴함"].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="field"><label htmlFor="ai-level">AI 경험 수준</label><select id="ai-level" className="select" value={plan.profile.aiLevel} onChange={e=>updateProfile("aiLevel",e.target.value)}><option value="">선택</option>{["처음 사용","기본 사용","업무 활용","서비스 판매 경험","자동화 경험"].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="field"><label htmlFor="goal">가장 중요한 목표</label><select id="goal" className="select" value={plan.profile.goal} onChange={e=>updateProfile("goal",e.target.value)}><option value="">선택</option>{["첫 AI 수익 만들기","월 부수입 만들기","AI 서비스 창업","자동화 사업 만들기","단계적 은퇴 준비"].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="field"><label htmlFor="target-income">목표 월수익 (만원)</label><input id="target-income" className="input" type="number" min="0" value={plan.profile.targetIncome} onChange={e=>updateProfile("targetIncome",e.target.value)} /></div>
    </div>

    <div className="section-head"><div><h2>나의 AI 은퇴 지도</h2><p>완료한 챕터에 따라 다음 단계가 열립니다.</p></div></div>
    <div className="card roadmap">{roadmapLabels.map((label,i)=>{const boundary=(i+1)*2; const cls=plan.completed.length>=boundary?"done":plan.completed.length>=i*2?"active":""; return <div className={`roadmap-step ${cls}`} key={label}><b>{plan.completed.length>=boundary?"✓":i+1}</b>{label}</div>})}</div>

    <div className="grid grid-2">
      <div>
        <div className="section-head"><div><h2>오늘의 실행</h2><p>계획을 실제 행동으로 바꾸는 목록입니다.</p></div></div>
        <div className="card todo-list">
          {(plan.tasks.length ? plan.tasks.slice(0,4) : [
            {id:"guide-1",title:`${nextId}장 필수 입력 완료하기`,date:today(),status:"예정"},
            {id:"guide-2",title:"잠재고객 한 명에게 문제 질문하기",date:today(),status:"예정"},
          ]).map(task=><div className="todo" key={task.id}><span>{task.title}</span><span className={`badge ${task.status==="완료"?"badge-green":"badge-blue"}`}>{task.status}</span></div>)}
          <button className="btn btn-soft" onClick={()=>navigate("calendar")}>실천 캘린더 열기</button>
        </div>
      </div>
      <div>
        <div className="section-head"><div><h2>선택한 서비스</h2><p>수익모델에 반영할 프로젝트입니다.</p></div></div>
        <div className="card">
          {plan.projects.length ? plan.projects.slice(0,2).map(p=><div className="todo" key={p.id}><span><b>{p.title}</b><br/><small>{p.customer}</small></span><span className="badge badge-gold">{p.status}</span></div>) : <p className="empty">아직 선택한 서비스가 없습니다. 4~5장에서 경험 기반 아이템을 찾거나 서비스 카탈로그를 살펴보세요.</p>}
          <button className="btn btn-soft" onClick={()=>navigate("projects")} style={{marginTop:12}}>서비스 아이템 찾기</button>
        </div>
      </div>
    </div>
  </>;
}

function ChapterView({ chapter, values, checks, saveState, aiStatus, updateField, toggleCheck, savePlan, completeChapter, prev }:{
  chapter:typeof chapters[number]; values:Record<string,string>; checks:boolean[]; saveState:string; aiStatus:{connected:boolean;model?:string};
  updateField:(key:string,value:string)=>void; toggleCheck:(index:number)=>void; savePlan:()=>void; completeChapter:()=>void; prev:()=>void;
}) {
  const [aiOutput,setAiOutput]=useState("");
  const [aiLoading,setAiLoading]=useState(false);
  async function askCoach() {
    setAiLoading(true); setAiOutput("");
    try {
      const response=await fetch("/api/ai/coach",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chapterId:chapter.id,chapterTitle:chapter.title,objective:chapter.objective,inputs:values})});
      const data=await response.json() as {text?:string;error?:string};
      setAiOutput(data.text ?? data.error ?? "응답을 받지 못했습니다.");
    } catch { setAiOutput("AI 응답을 받지 못했습니다. 입력한 내용은 현재 화면에 남아 있습니다."); }
    finally { setAiLoading(false); }
  }
  return <>
    <div className="chapter-hero">
      <div><span className="badge badge-gold">{chapter.phase}</span><h1>{chapter.title}</h1><p>{chapter.objective}</p></div>
      <div className="chapter-index">{String(chapter.id).padStart(2,"0")}</div>
    </div>
    <div className="card concept"><h3>이번 장의 핵심</h3><p>{chapter.message}</p><span className="badge badge-blue">완성 결과물 · {chapter.deliverable}</span></div>

    <div className="section-head"><div><h2>나의 현재 상태</h2><p>아는 만큼만 솔직하게 입력하세요. 모르는 값은 확인 후 보완할 수 있습니다.</p></div></div>
    <div className="card form-grid">
      {chapter.fields.map((field,i)=><Field key={field.key} field={field} value={values[field.key]??""} id={`chapter-${chapter.id}-${i}`} onChange={value=>updateField(field.key,value)} />)}
    </div>

    <div className="section-head"><div><h2>완료 체크리스트</h2><p>{checks.filter(Boolean).length}/{checks.length}개 확인</p></div></div>
    <div className="card checklist">{chapter.checklist.map((item,i)=><label className="check-row" key={item}><input type="checkbox" checked={Boolean(checks[i])} onChange={()=>toggleCheck(i)} /><span>{item}</span></label>)}</div>

    <div className="section-head"><div><h2>AI 가이드</h2><p>입력한 사실만 바탕으로 보완 질문과 오늘의 행동을 제안합니다.</p></div></div>
    <div className="card ai-panel">
      {aiStatus.connected ? <><button className="btn btn-primary" disabled={aiLoading} onClick={askCoach}>{aiLoading?"분석 중…":"내 상황 분석과 다음 행동 요청"}</button>{aiOutput&&<div className="ai-output">{aiOutput}</div>}</> :
      <div className="notice" style={{margin:0}}><span>ⓘ</span><div><strong>현재 AI 가이드 기능이 연결되지 않았습니다.</strong>직접 입력 기능과 기본 템플릿은 계속 사용할 수 있습니다. 운영자가 서버의 AI 설정을 연결하면 이 버튼이 활성화됩니다.</div></div>}
    </div>

    <div className="sticky-actions">
      <button className="btn btn-ghost" onClick={prev} disabled={chapter.id===1}>← 이전 장</button>
      <span className="save-state">{saveState==="saving"?"저장 중…":saveState==="saved"?"저장됨":saveState==="error"?"저장 실패":"변경사항 있음"}</span>
      <div style={{display:"flex",gap:8}}><button className="btn btn-soft" onClick={savePlan}>임시 저장</button><button className="btn btn-primary" onClick={completeChapter}>{chapter.id===20?"계획서 완성":"완료하고 다음 장"} →</button></div>
    </div>
  </>;
}

function Field({field,value,id,onChange}:{field:ChapterField;value:string;id:string;onChange:(value:string)=>void}) {
  const full=field.type==="textarea";
  return <div className={`field ${full?"full":""}`}><label htmlFor={id}>{field.label}</label>
    {field.type==="textarea"?<textarea id={id} className="textarea" value={value} placeholder={field.placeholder} onChange={e=>onChange(e.target.value)} />:
    field.type==="select"?<select id={id} className="select" value={value} onChange={e=>onChange(e.target.value)}><option value="">선택해주세요</option>{field.options?.map(x=><option key={x}>{x}</option>)}</select>:
    <div style={{display:"flex",alignItems:"center",gap:8}}><input id={id} className="input" type={field.type??"text"} min={field.type==="number"?"0":undefined} value={value} placeholder={field.placeholder} onChange={e=>onChange(e.target.value)} />{field.unit&&<small>{field.unit}</small>}</div>}
  </div>;
}

function Projects({plan,patchPlan,addTemplateProject,savePlan}:{plan:PlanState;patchPlan:(u:(p:PlanState)=>PlanState)=>void;addTemplateProject:(i:number)=>void;savePlan:()=>void}) {
  return <>
    <div className="chapter-hero"><div><span className="eyebrow">SERVICE PROJECTS</span><h1>내 경험을 팔 수 있는<br/>작은 서비스로</h1><p>처음에는 7일 안에 샘플을 만들고 지금 만날 수 있는 고객에게 제안할 수 있는 아이템이 좋습니다.</p></div><div className="chapter-index">◇</div></div>
    <div className="section-head"><div><h2>초보자용 서비스 카탈로그</h2><p>‘AI가 무엇을 하는가’보다 ‘고객이 무엇을 받는가’를 확인하세요.</p></div></div>
    <div className="grid grid-3">{serviceTemplates.map((item,i)=><div className="card project-card" key={item.title}><span className="badge badge-blue">{item.difficulty} · 자동화 {item.automation}</span><h3 style={{marginTop:14}}>{item.title}</h3><p>{item.customer}<br/><b>결과물:</b> {item.result}</p><button className="btn btn-soft" onClick={()=>addTemplateProject(i)}>내 프로젝트에 추가</button></div>)}</div>
    <div className="section-head"><div><h2>나의 서비스 프로젝트</h2><p>가격과 상태를 수정하면 계산과 최종 계획서에 반영됩니다.</p></div></div>
    {plan.projects.length ? <div className="grid grid-2">{plan.projects.map((project,index)=><div className="card project-card" key={project.id}>
      <div className="field"><label>서비스 이름</label><input className="input" value={project.title} onChange={e=>patchPlan(p=>({...p,projects:p.projects.map((x,i)=>i===index?{...x,title:e.target.value}:x)}))}/></div>
      <div className="form-grid" style={{marginTop:12}}><div className="field"><label>첫 고객</label><input className="input" value={project.customer} onChange={e=>patchPlan(p=>({...p,projects:p.projects.map((x,i)=>i===index?{...x,customer:e.target.value}:x)}))}/></div><div className="field"><label>가격 (만원)</label><input className="input" type="number" min="0" value={project.price} onChange={e=>patchPlan(p=>({...p,projects:p.projects.map((x,i)=>i===index?{...x,price:e.target.value}:x)}))}/></div></div>
      <div className="field" style={{marginTop:12}}><label>고객 문제·제공 결과</label><textarea className="textarea" value={project.problem} onChange={e=>patchPlan(p=>({...p,projects:p.projects.map((x,i)=>i===index?{...x,problem:e.target.value}:x)}))}/></div>
      <div style={{display:"flex",justifyContent:"space-between",gap:8,marginTop:12}}><select className="select" style={{maxWidth:160}} value={project.status} onChange={e=>patchPlan(p=>({...p,projects:p.projects.map((x,i)=>i===index?{...x,status:e.target.value}:x)}))}>{["검토 중","샘플 제작","판매 중","자동화 중","보류"].map(x=><option key={x}>{x}</option>)}</select><button className="btn btn-danger" onClick={()=>patchPlan(p=>({...p,projects:p.projects.filter(x=>x.id!==project.id)}))}>삭제</button></div>
    </div>)}</div> : <div className="card empty">서비스 카탈로그에서 아이템을 추가하거나 5장에서 직접 선택하세요.</div>}
    <button className="btn btn-primary" onClick={savePlan} style={{marginTop:18}}>프로젝트 저장</button>
  </>;
}

function Calculator(props:{targetIncome:number;living:number;irregular:number;safety:number;recurring:number;pension:number;perCustomer:number;retirementNeed:number;customerCount:number;subscription:number;updateChapter:(chapter:string,key:string,value:string)=>void}) {
  const {targetIncome,living,irregular,safety,recurring,pension,perCustomer,retirementNeed,customerCount,subscription,updateChapter}=props;
  return <>
    <div className="chapter-hero"><div><span className="eyebrow">RETIREMENT CALCULATOR</span><h1>매출이 아니라<br/>필요한 순수익을 계산합니다.</h1><p>이 계산은 참고용 계획 도구이며 투자·퇴직 결정을 대신하지 않습니다. 세금, 보험, 부채, 가족 상황은 별도로 확인하세요.</p></div><div className="chapter-index">₩</div></div>
    <div className="grid grid-2">
      <div className="card form-grid">
        <div className="field"><label>현실 월생활비 (만원)</label><input className="input" type="number" min="0" value={living||""} onChange={e=>updateChapter("1","livingCost",e.target.value)}/></div>
        <div className="field"><label>월평균 비정기 비용 (만원)</label><input className="input" type="number" min="0" value={irregular||""} onChange={e=>updateChapter("1","irregularCost",e.target.value)}/></div>
        <div className="field"><label>안전여유율 (%)</label><input className="input" type="number" min="0" max="100" value={safety} onChange={e=>updateChapter("16","safetyMargin",e.target.value)}/></div>
        <div className="field"><label>현재 반복수익 (만원)</label><input className="input" type="number" min="0" value={recurring||""} onChange={e=>updateChapter("1","recurringIncome",e.target.value)}/></div>
        <div className="field"><label>연금·기타 반복수익 (만원)</label><input className="input" type="number" min="0" value={pension||""} onChange={e=>updateChapter("16","pensionIncome",e.target.value)}/></div>
        <div className="field"><label>고객당 월 순수익 (만원)</label><input className="input" type="number" min="1" value={perCustomer} onChange={e=>updateChapter("16","profitPerCustomer",e.target.value)}/></div>
      </div>
      <div className="card calculator-result"><div className="stat-label" style={{color:"#c8d8e8"}}>필요한 월 AI 순수익</div><div className="big">{won(retirementNeed)}</div><p style={{color:"#d8e3ef"}}>생활비와 안전여유에서 현재 반복수익·연금을 뺀 값입니다.</p>
        <div className="metric-row"><span>필요 고객 수</span><b>{customerCount}명</b></div><div className="metric-row"><span>고객당 순수익</span><b>{won(perCustomer)}</b></div><div className="metric-row"><span>현재 목표 월수익</span><b>{won(targetIncome)}</b></div><div className="metric-row"><span>구독상품 가격</span><b>{subscription?won(subscription):"미입력"}</b></div>
      </div>
    </div>
    <div className="notice" style={{marginTop:18}}><span>!</span><div><strong>현실성 확인</strong>고객 수가 감당 가능한 범위를 넘는다면 가격, 고객당 원가, 구독 구조, 생활비 가정을 함께 조정하세요. 수익은 보장되지 않으며 실제 퇴직 전 재무·세무 전문가와 검토하는 것이 좋습니다.</div></div>
  </>;
}

function Calendar({plan,patchPlan,addTask,savePlan}:{plan:PlanState;patchPlan:(u:(p:PlanState)=>PlanState)=>void;addTask:()=>void;savePlan:()=>void}) {
  return <>
    <div className="chapter-hero"><div><span className="eyebrow">ACTION CALENDAR</span><h1>계획을 날짜와<br/>실행 증거로 바꾸세요.</h1><p>작은 행동의 마감일과 상태를 기록하고, 완료한 일은 월간 회고의 근거로 사용합니다.</p></div><div className="chapter-index">□</div></div>
    <div style={{display:"flex",gap:10,marginBottom:18}}><button className="btn btn-primary" onClick={addTask}>+ 실행과제 추가</button><button className="btn btn-soft" onClick={savePlan}>캘린더 저장</button></div>
    <div className="calendar-list">{plan.tasks.length?plan.tasks.map((task,index)=><div className="calendar-item" key={task.id}>
      <input className="input" type="date" aria-label={`${task.title} 마감일`} value={task.date} onChange={e=>patchPlan(p=>({...p,tasks:p.tasks.map((x,i)=>i===index?{...x,date:e.target.value}:x)}))}/>
      <input className="input" aria-label="과제명" value={task.title} onChange={e=>patchPlan(p=>({...p,tasks:p.tasks.map((x,i)=>i===index?{...x,title:e.target.value}:x)}))}/>
      <select className="select" aria-label="상태" value={task.status} onChange={e=>patchPlan(p=>({...p,tasks:p.tasks.map((x,i)=>i===index?{...x,status:e.target.value}:x)}))}>{["예정","진행 중","완료","지연","취소"].map(x=><option key={x}>{x}</option>)}</select>
    </div>):<div className="card empty">등록된 과제가 없습니다. 첫 과제를 추가해 오늘 실행할 행동을 적어보세요.</div>}</div>
  </>;
}

function Report({plan,retirementNeed,customerCount,readiness,downloadPlan}:{plan:PlanState;retirementNeed:number;customerCount:number;readiness:number;downloadPlan:(f:"json"|"txt")=>void}) {
  const value=(chapter:string,key:string)=>plan.chapterInputs[chapter]?.[key]||"아직 작성하지 않음";
  const project=plan.projects[0];
  return <>
    <div className="no-print" style={{display:"flex",flexWrap:"wrap",gap:10,justifyContent:"flex-end",marginBottom:16}}><button className="btn btn-soft" onClick={()=>downloadPlan("json")}>JSON 백업</button><button className="btn btn-soft" onClick={()=>downloadPlan("txt")}>텍스트 다운로드</button><button className="btn btn-primary" onClick={()=>window.print()}>PDF로 인쇄</button></div>
    <article className="report">
      <div className="report-cover"><span className="eyebrow">MY AI RETIREMENT MASTER PLAN</span><h1>나의 AI 은퇴<br/>마스터플랜</h1><p>20개 실행 챕터의 입력을 연결한 개인 실행계획서 · {new Date().toLocaleDateString("ko-KR")}</p><span className="badge badge-blue">완료 {plan.completed.length}/20장</span> <span className="badge badge-gold">준비도 {readiness}점 · 참고 지표</span></div>
      <h2>1. 나의 은퇴 비전</h2><p>{value("1","vision")}</p>
      <div className="report-data"><div>현실 월생활비</div><div>{won(safeNumber(value("1","livingCost")))}</div><div>필요한 AI 월 순수익</div><div>{won(retirementNeed)}</div><div>필요 고객 수</div><div>{customerCount}명</div><div>희망 퇴직일</div><div>{value("17","retirementDate")}</div></div>
      <h2>2. 선택한 AI 서비스</h2><div className="report-data"><div>서비스</div><div>{project?.title||value("5","serviceName")}</div><div>핵심 고객</div><div>{project?.customer||value("5","targetCustomer")}</div><div>해결할 문제</div><div>{project?.problem||value("5","customerProblem")}</div><div>가격</div><div>{project?.price?`${project.price}만원`:value("6","price")}</div></div>
      <h2>3. 판매와 자동화</h2><p><b>판매 핵심문장</b><br/>{value("8","salesMessage")}</p><p><b>첫 연락문</b><br/>{value("9","outreachMessage")}</p><p><b>자동화할 업무</b><br/>{value("10","repeatTask")}</p><p><b>사람 검수 기준</b><br/>{value("7","qualityCheck")}</p>
      <h2>4. 반복수익과 자산</h2><p><b>월간 구독가치</b><br/>{value("12","monthlyValue")}</p><p><b>디지털 자산</b><br/>{value("13","assetList")}</p>
      <h2>5. 위험관리와 퇴직 조건</h2><p><b>핵심 위험</b><br/>{value("15","topRisks")}</p><p><b>수동 대체 절차</b><br/>{value("15","fallback")}</p><p><b>퇴직 전 조건</b><br/>{value("17","retirementCondition")}</p>
      <h2>6. 12개월 목표와 오늘의 행동</h2><p><b>12개월 최종 목표</b><br/>{value("19","yearGoal")}</p><p><b>오늘의 첫 행동</b><br/>{value("20","todayAction")}</p><p><b>최종 실행 선언</b><br/>{value("20","finalDeclaration")}</p>
      <div className="notice" style={{marginTop:30}}><span>ⓘ</span><div>이 문서는 입력한 정보로 만든 실행 참고자료입니다. 수익을 보장하거나 법률·세무·투자·퇴직 판단을 대신하지 않습니다. 확인되지 않은 값은 실제 자료와 전문가 검토로 보완하세요.</div></div>
    </article>
  </>;
}

function Admin({aiStatus,cloudReady,progress,plan}:{aiStatus:{connected:boolean;model?:string};cloudReady:boolean;progress:number;plan:PlanState}) {
  const [deleting,setDeleting]=useState(false);
  async function deleteCloudData() {
    if (!window.confirm("이 브라우저와 연결된 모든 클라우드 계획을 영구 삭제할까요? 삭제 후 복구할 수 없습니다.")) return;
    setDeleting(true);
    const response=await fetch("/api/account",{method:"DELETE"});
    if(response.ok){window.localStorage.removeItem("ai-retirement-preview-draft");window.location.reload();}
    else{setDeleting(false);window.alert("데이터를 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.");}
  }
  return <>
    <div className="chapter-hero"><div><span className="eyebrow">OPERATION CENTER</span><h1>운영 상태와<br/>데이터 관리</h1><p>브라우저에 비밀키를 입력하지 않습니다. AI 키는 Cloudflare 서버 비밀값으로만 설정합니다.</p></div><div className="chapter-index">⚙</div></div>
    <div className="grid grid-2">
      <div className="card"><h2>서비스 연결 상태</h2><div className="admin-status"><span>익명 보안 세션</span><span className={`badge ${cloudReady?"badge-green":"badge-gold"}`}>{cloudReady?"연결됨":"임시 모드"}</span></div><div className="admin-status"><span>사용자별 데이터 저장</span><span className={`badge ${cloudReady?"badge-green":"badge-gold"}`}>{cloudReady?"D1 사용":"기기 초안"}</span></div><div className="admin-status"><span>AI 코치</span><span className={`badge ${aiStatus.connected?"badge-green":"badge-gold"}`}>{aiStatus.connected?aiStatus.model||"연결됨":"연결 안 됨"}</span></div></div>
      <div className="card"><h2>현재 사용자 데이터</h2><div className="admin-status"><span>챕터 진행</span><b>{progress}%</b></div><div className="admin-status"><span>서비스 프로젝트</span><b>{plan.projects.length}개</b></div><div className="admin-status"><span>실행과제</span><b>{plan.tasks.length}개</b></div><div className="admin-status"><span>최근 저장</span><b>{plan.updatedAt?new Date(plan.updatedAt).toLocaleString("ko-KR"):"아직 없음"}</b></div></div>
    </div>
    <div className="section-head"><div><h2>상업 운영 설정</h2><p>실제 운영자는 호스팅 환경에서 다음 값을 관리합니다.</p></div></div>
    <div className="card"><div className="admin-status"><div><b>OPENAI_API_KEY</b><p className="stat-note">서버 전용 비밀키 · 화면과 응답에 노출하지 않음</p></div><span className={`badge ${aiStatus.connected?"badge-green":"badge-gold"}`}>{aiStatus.connected?"설정됨":"미설정"}</span></div><div className="admin-status"><div><b>OPENAI_MODEL</b><p className="stat-note">AI 코치에서 사용할 실제 모델</p></div><span>{aiStatus.model||"gpt-5.6-luna 기본값"}</span></div></div>
    <div className="card" style={{marginTop:18}}><h2>내 데이터 관리</h2><p className="stat-note">JSON 백업을 먼저 내려받은 뒤 삭제하세요. 익명 세션은 이메일 복구를 지원하지 않습니다.</p><button className="btn btn-danger" disabled={!cloudReady||deleting} onClick={deleteCloudData}>{deleting?"삭제 중…":"이 브라우저의 클라우드 데이터 삭제"}</button></div>
    <div className="notice" style={{marginTop:18}}><span>!</span><div><strong>결제는 아직 받지 않습니다</strong>결제사업자 계약, 상품·환불 정책, 세금·전자상거래 고지, 웹훅 검증이 완료되기 전까지 가격표와 결제 버튼을 공개하지 않는 안전한 상태입니다. <Link href="/privacy">개인정보 안내</Link> · <Link href="/terms">이용 안내</Link></div></div>
  </>;
}

function makeTextReport(plan:PlanState) {
  const lines=["나의 AI 은퇴 마스터플랜","",`생성일: ${new Date().toLocaleDateString("ko-KR")}`,`완료: ${plan.completed.length}/20장`,""];
  for(const chapter of chapters){const values=plan.chapterInputs[String(chapter.id)]??{};lines.push(`${chapter.id}. ${chapter.title}`);for(const field of chapter.fields)lines.push(`- ${field.label}: ${values[field.key]||"미작성"}`);lines.push("");}
  lines.push("주의: 이 문서는 실행 참고자료이며 수익을 보장하거나 법률·세무·투자·퇴직 판단을 대신하지 않습니다.");
  return lines.join("\n");
}
