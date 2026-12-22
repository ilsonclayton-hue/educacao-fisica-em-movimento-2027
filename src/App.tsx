import { useEffect, useMemo, useState } from "react";

type Section = "inicio" | "planejamento" | "atividades" | "turmas" | "diario" | "avaliacoes" | "placar" | "relatorios";
type School = { id: string; name: string; city: string; notes: string };
type ClassGroup = { id: string; schoolId: string; name: string; grade: string; shift: string; year: string };
type Student = { id: string; classId: string; name: string; registration: string; notes: string };
type PlanItem = { id: string; classId: string; year: string; term: string; modality: string; objective: string; contents: string; assessment: string };
type Lesson = { id: string; classId: string; date: string; modality: string; content: string; notes: string; presentIds: string[] };
type Assessment = { id: string; studentId: string; classId: string; year: string; term: string; date: string; criterion: string; level: string; evidence: string; nextStep: string };
type Database = { schools: School[]; classes: ClassGroup[]; students: Student[]; plans: PlanItem[]; lessons: Lesson[]; assessments: Assessment[] };

const STORAGE_KEY = "ef-em-movimento-2027-v1";
const emptyDb: Database = { schools: [], classes: [], students: [], plans: [], lessons: [], assessments: [] };
const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "inicio", label: "Visão geral", icon: "⌂" },
  { id: "planejamento", label: "Planejamento", icon: "▤" },
  { id: "atividades", label: "Banco de atividades", icon: "⚽" },
  { id: "turmas", label: "Escolas e turmas", icon: "♧" },
  { id: "diario", label: "Diário e frequência", icon: "☷" },
  { id: "avaliacoes", label: "Avaliações", icon: "◎" },
  { id: "placar", label: "Placar e cronômetro", icon: "◷" },
  { id: "relatorios", label: "Relatórios", icon: "▥" },
];
const sectionText: Record<Section, { title: string; subtitle: string }> = {
  inicio: { title: "Visão geral", subtitle: "Organize o ano letivo e acompanhe seu trabalho pedagógico." },
  planejamento: { title: "Planejamento", subtitle: "Estruture o planejamento anual, bimestral e as aulas." },
  atividades: { title: "Banco de atividades", subtitle: "Modalidades esportivas como eixo principal; propostas complementares como alternativas." },
  turmas: { title: "Escolas e turmas", subtitle: "Cadastre escolas, organize turmas e mantenha os estudantes vinculados." },
  diario: { title: "Diário e frequência", subtitle: "Registre aulas realizadas, conteúdos e presença." },
  avaliacoes: { title: "Avaliações", subtitle: "Acompanhe a aprendizagem e a evolução dos estudantes." },
  placar: { title: "Placar e cronômetro", subtitle: "Ferramentas de apoio para jogos e atividades esportivas." },
  relatorios: { title: "Relatórios", subtitle: "Consolide registros de aulas, frequência, planejamento e avaliações." },
};

type Activity = { id: string; title: string; category: "Esportiva" | "Complementar"; focus: string; description: string; adaptations: string };
const activityCatalog: Activity[] = [
 {id:"a1",title:"Caçadores de espaços",category:"Esportiva",focus:"Esportes de invasão",description:"Em equipes, os participantes buscam ocupar espaços livres e realizar passes para progredir no campo, respeitando regras de deslocamento e cooperação.",adaptations:"Reduzir o espaço, limitar ou ampliar toques na bola e variar o número de jogadores."},
 {id:"a2",title:"Mini-handebol",category:"Esportiva",focus:"Handebol",description:"Jogo adaptado com alvos, zonas e regras simplificadas para desenvolver passe, recepção, deslocamento e finalização.",adaptations:"Usar bola mais leve, ampliar a área de gol e permitir quique ou recepção facilitada."},
 {id:"a3",title:"Rali cooperativo",category:"Esportiva",focus:"Voleibol",description:"Duplas ou grupos tentam manter a bola em circulação e superar metas coletivas de continuidade antes de competir por pontos.",adaptations:"Balão ou bola leve, quique permitido, rede mais baixa e metas graduais de contatos."},
 {id:"a4",title:"Bola ao alvo por zonas",category:"Esportiva",focus:"Esportes de precisão",description:"Lançamentos a alvos distribuídos em zonas com diferentes pontuações, priorizando controle, estratégia e segurança.",adaptations:"Aproximar alvos, variar tamanho e peso das bolas e permitir lançamento sentado."},
 {id:"a5",title:"Revezamento de desafios",category:"Esportiva",focus:"Atletismo e marca",description:"Equipes percorrem estações de corrida, deslocamento e tarefas motoras, registrando marcas e buscando evolução individual e coletiva.",adaptations:"Ajustar distâncias, tempo, tipo de deslocamento e complexidade de cada estação."},
 {id:"a6",title:"Circuito de equilíbrio e apoios",category:"Complementar",focus:"Ginástica",description:"Estações com equilíbrio, apoios, mudanças de nível e deslocamentos controlados.",adaptations:"Ampliar bases de apoio, usar marcações no chão e oferecer diferentes níveis de desafio."},
 {id:"a7",title:"Movimento e pausa consciente",category:"Complementar",focus:"Consciência corporal",description:"Sequências de movimentos leves intercaladas com pausas para perceber respiração, postura e sensações corporais.",adaptations:"Oferecer movimentos em pé ou sentados e respeitar limites individuais."},
 {id:"a8",title:"Batalha de criação em grupo",category:"Complementar",focus:"Dança e expressão",description:"Grupos criam pequenas sequências corporais com começo, desenvolvimento e final, combinando movimentos e ritmos.",adaptations:"Permitir gestos, deslocamentos curtos, palmas e participação sem exposição individual."},
 {id:"a9",title:"Jogos de matriz indígena e africana",category:"Complementar",focus:"Jogos e culturas",description:"Vivências de jogos contextualizados com apresentação de suas referências culturais, regras e sentidos.",adaptations:"Adequar espaço e materiais sem descaracterizar a explicação cultural; conferir fontes locais."},
 {id:"a10",title:"Capoeira",category:"Complementar",focus:"Luta e cultura",description:"Exploração de movimentos básicos, ritmo, jogo dialogado e aspectos históricos e culturais da capoeira.",adaptations:"Trabalhar movimentos sem contato, amplitude confortável e alternativas de participação."},
 {id:"a11",title:"Orientação no pátio",category:"Complementar",focus:"Práticas de aventura",description:"Percurso de orientação com pistas, mapa simples e tomada de decisão em pequenos grupos.",adaptations:"Diminuir o percurso, usar símbolos grandes e organizar pontos de controle acessíveis."},
 {id:"a12",title:"Ultimate adaptado",category:"Esportiva",focus:"Esporte de invasão",description:"Jogo com disco em que a equipe avança por passes e busca receber na zona de pontuação, valorizando autorregulação.",adaptations:"Substituir disco por bola leve, permitir deslocamento reduzido e ajustar zonas."},
 {id:"a13",title:"Flag football escolar",category:"Esportiva",focus:"Esporte de invasão",description:"Jogo sem contato corporal em que a progressão é interrompida pela retirada de uma fita presa à cintura.",adaptations:"Usar bolas macias, reduzir campo e simplificar as formas de avanço."},
 {id:"a14",title:"Slackline de solo",category:"Complementar",focus:"Equilíbrio",description:"Percurso de equilíbrio com fita larga apoiada no chão, sem elevação, explorando controle postural e atenção.",adaptations:"Variar largura da faixa, distância e apoio próximo; não elevar a fita."},
 {id:"a15",title:"Jogos digitais ativos e análise crítica",category:"Complementar",focus:"Cultura digital",description:"Vivência ou análise de jogos digitais ativos, discutindo movimento, regras, acesso, segurança e tempo de tela.",adaptations:"Usar demonstração coletiva ou análise de vídeo quando não houver equipamentos individuais."}
];

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

function readDatabase(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDb;
    const parsed = JSON.parse(raw) as Partial<Database>;
    return { schools: parsed.schools ?? [], classes: parsed.classes ?? [], students: parsed.students ?? [], plans: parsed.plans ?? [], lessons: parsed.lessons ?? [], assessments: parsed.assessments ?? [] };
  } catch { return emptyDb; }
}

function App() {
  const [active, setActive] = useState<Section>("inicio");
  const [year, setYear] = useState("2027");
  const [db, setDb] = useState<Database>(readDatabase);
  const [tab, setTab] = useState<"schools" | "classes" | "students">("schools");
  const [search, setSearch] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [editing, setEditing] = useState<{ type: "school" | "class" | "student"; id?: string } | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [planForm, setPlanForm] = useState({ classId: "", term: "1º bimestre", modality: "Futsal", objective: "", contents: "", assessment: "" });
  const [planSearch, setPlanSearch] = useState("");
  const [activitySearch, setActivitySearch] = useState("");
  const [activityCategory, setActivityCategory] = useState("Todas");
  const [lessonForm, setLessonForm] = useState({ classId: "", date: new Date().toISOString().slice(0,10), modality: "Futsal", content: "", notes: "" });
  const [lessonPresent, setLessonPresent] = useState<string[]>([]);
  const [lessonFilter, setLessonFilter] = useState("all");
  const [assessmentForm, setAssessmentForm] = useState({ classId: "", studentId: "", term: "1º bimestre", date: new Date().toISOString().slice(0,10), criterion: "Participação e cooperação", level: "Em desenvolvimento", evidence: "", nextStep: "" });
  const [assessmentFilter, setAssessmentFilter] = useState("all");
  const [reportClass,setReportClass]=useState("all");
  const [sport,setSport]=useState("Futsal"),[teamA,setTeamA]=useState("Equipe A"),[teamB,setTeamB]=useState("Equipe B");
  const [scoreA,setScoreA]=useState(0),[scoreB,setScoreB]=useState(0),[periodMinutes,setPeriodMinutes]=useState(10),[periodCount,setPeriodCount]=useState(2),[period,setPeriod]=useState(1);
  const [secondsLeft,setSecondsLeft]=useState(600),[running,setRunning]=useState(false),[timeoutSeconds,setTimeoutSeconds]=useState(60),[timeoutRunning,setTimeoutRunning]=useState(false);
  const [eventType,setEventType]=useState("Ponto/gol"),[eventTeam,setEventTeam]=useState("A"),[athlete,setAthlete]=useState(""),[eventNote,setEventNote]=useState("");
  const [events,setEvents]=useState<{id:string;period:number;team:string;type:string;athlete:string;note:string;time:string}[]>([]);
  const [exclusions,setExclusions]=useState<{id:string;team:string;athlete:string;remaining:number}[]>([]);
  const [rotationA,setRotationA]=useState(0),[rotationB,setRotationB]=useState(0);

  const current = sectionText[active];

  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch { setNotice("Falha ao salvar neste dispositivo. Exporte um backup."); } }, [db]);
  useEffect(()=>{if(!running)return;const t=window.setInterval(()=>setSecondsLeft(v=>{if(v<=1){setRunning(false);return 0;}return v-1;}),1000);return()=>window.clearInterval(t);},[running]);
  useEffect(()=>{if(!timeoutRunning)return;const t=window.setInterval(()=>setTimeoutSeconds(v=>{if(v<=1){setTimeoutRunning(false);return 0;}return v-1;}),1000);return()=>window.clearInterval(t);},[timeoutRunning]);
  useEffect(()=>{if(!exclusions.length)return;const t=window.setInterval(()=>setExclusions(prev=>prev.map(x=>({...x,remaining:Math.max(0,x.remaining-1)})).filter(x=>x.remaining>0)),1000);return()=>window.clearInterval(t);},[exclusions.length>0]);

  const filteredSchools = useMemo(() => db.schools.filter(s => `${s.name} ${s.city}`.toLowerCase().includes(search.toLowerCase())), [db.schools, search]);
  const filteredClasses = useMemo(() => db.classes.filter(c => (schoolFilter === "all" || c.schoolId === schoolFilter) && `${c.name} ${c.grade} ${c.shift}`.toLowerCase().includes(search.toLowerCase())), [db.classes, schoolFilter, search]);
  const filteredStudents = useMemo(() => db.students.filter(s => (classFilter === "all" || s.classId === classFilter) && s.name.toLowerCase().includes(search.toLowerCase())), [db.students, classFilter, search]);

  function openForm(type: "school" | "class" | "student", id?: string) {
    const record = type === "school" ? db.schools.find(x => x.id === id) : type === "class" ? db.classes.find(x => x.id === id) : db.students.find(x => x.id === id);
    setForm(record ? { ...record } as unknown as Record<string, string> : type === "class" ? { schoolId: db.schools[0]?.id ?? "", year, shift: "Manhã" } : type === "student" ? { classId: db.classes[0]?.id ?? "" } : {});
    setEditing({ type, id });
  }
  function saveForm() {
    if (!editing) return;
    const id = editing.id ?? makeId();
    if (editing.type === "school") {
      if (!form.name?.trim()) return setNotice("Informe o nome da escola.");
      const item: School = { id, name: form.name.trim(), city: form.city?.trim() ?? "", notes: form.notes?.trim() ?? "" };
      setDb(prev => ({ ...prev, schools: editing.id ? prev.schools.map(x => x.id === id ? item : x) : [...prev.schools, item] }));
    } else if (editing.type === "class") {
      if (!form.name?.trim() || !form.schoolId) return setNotice("Informe o nome da turma e selecione a escola.");
      const item: ClassGroup = { id, schoolId: form.schoolId, name: form.name.trim(), grade: form.grade?.trim() ?? "", shift: form.shift ?? "Manhã", year: form.year ?? year };
      setDb(prev => ({ ...prev, classes: editing.id ? prev.classes.map(x => x.id === id ? item : x) : [...prev.classes, item] }));
    } else {
      if (!form.name?.trim() || !form.classId) return setNotice("Informe o nome do estudante e selecione a turma.");
      const item: Student = { id, classId: form.classId, name: form.name.trim(), registration: form.registration?.trim() ?? "", notes: form.notes?.trim() ?? "" };
      setDb(prev => ({ ...prev, students: editing.id ? prev.students.map(x => x.id === id ? item : x) : [...prev.students, item] }));
    }
    setEditing(null); setNotice("Registro salvo com sucesso.");
  }
  function removeRecord(type: "school" | "class" | "student", id: string) {
    const message = type === "school" ? "Excluir esta escola e todas as suas turmas e estudantes?" : type === "class" ? "Excluir esta turma e seus estudantes?" : "Excluir este estudante?";
    if (!window.confirm(message)) return;
    if (type === "school") {
      const classIds = db.classes.filter(c => c.schoolId === id).map(c => c.id);
      const studentIds = db.students.filter(st => classIds.includes(st.classId)).map(st => st.id);
      setDb(prev => ({ ...prev, schools: prev.schools.filter(x => x.id !== id), classes: prev.classes.filter(x => x.schoolId !== id), students: prev.students.filter(x => !classIds.includes(x.classId)), plans: prev.plans.filter(x => !classIds.includes(x.classId)), lessons: prev.lessons.filter(x => !classIds.includes(x.classId)), assessments: prev.assessments.filter(x => !classIds.includes(x.classId) && !studentIds.includes(x.studentId)) }));
    } else if (type === "class") {
      const studentIds = db.students.filter(st => st.classId === id).map(st => st.id);
      setDb(prev => ({ ...prev, classes: prev.classes.filter(x => x.id !== id), students: prev.students.filter(x => x.classId !== id), plans: prev.plans.filter(x => x.classId !== id), lessons: prev.lessons.filter(x => x.classId !== id), assessments: prev.assessments.filter(x => x.classId !== id && !studentIds.includes(x.studentId)) }));
    } else setDb(prev => ({ ...prev, students: prev.students.filter(x => x.id !== id), assessments: prev.assessments.filter(x => x.studentId !== id), lessons: prev.lessons.map(lesson => ({ ...lesson, presentIds: lesson.presentIds.filter(studentId => studentId !== id) })) }));
    setNotice("Registro excluído.");
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), data: db }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = `backup-educacao-fisica-${year}.json`; link.click(); URL.revokeObjectURL(url);
  }
  function exportAttendanceCsv() {
    const selectedClasses = db.classes.filter(c => reportClass === "all" || c.id === reportClass);
    const rows = [["Escola","Turma","Ano","Data","Modalidade","Conteúdo","Estudante","Matrícula","Frequência"]];
    for (const c of selectedClasses) {
      const students = db.students.filter(st => st.classId === c.id);
      const lessons = db.lessons.filter(l => l.classId === c.id);
      for (const lesson of lessons) {
        for (const student of students) {
          rows.push([schoolName(c.schoolId),c.name,year,lesson.date,lesson.modality,lesson.content,student.name,student.registration,lesson.presentIds.includes(student.id)?"Presente":"Ausente"]);
        }
      }
    }
    const csv = "\uFEFF" + rows.map(row => row.map(value => '"' + String(value ?? "").replace(/"/g,'""') + '"').join(";")).join("\r\n");
    const blob = new Blob([csv],{type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `frequencia-${year}.csv`; link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function importBackup(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object") throw new Error("Formato inválido");
        const data = parsed.data ?? parsed;
        if (!data || typeof data !== "object" || !Array.isArray(data.schools) || !Array.isArray(data.classes) || !Array.isArray(data.students)) throw new Error("Formato inválido");
        if (![...data.schools, ...data.classes, ...data.students].every(item => item && typeof item === "object" && typeof item.id === "string")) throw new Error("Registros inválidos");
        data.plans = Array.isArray(data.plans) ? data.plans : [];
        data.lessons = Array.isArray(data.lessons) ? data.lessons : [];
        data.assessments = Array.isArray(data.assessments) ? data.assessments : [];
        if (![...data.plans, ...data.lessons, ...data.assessments].every(item => item && typeof item === "object" && typeof item.id === "string")) throw new Error("Registros inválidos");
        if (window.confirm("A importação substituirá os cadastros atuais deste navegador. Deseja continuar?")) {
          setDb(data); setNotice("Backup importado com sucesso.");
        }
      } catch { setNotice("Não foi possível importar. Verifique se o arquivo é um backup válido."); }
    };
    reader.readAsText(file);
  }

  const schoolName = (id: string) => db.schools.find(x => x.id === id)?.name ?? "Escola não encontrada";
  const className = (id: string) => db.classes.find(x => x.id === id)?.name ?? "Turma não encontrada";
  function savePlan(e: React.FormEvent) { e.preventDefault(); if (!planForm.classId || !planForm.objective.trim() || !planForm.contents.trim()) { setNotice("Selecione a turma e informe objetivo e conteúdos."); return; } const item: PlanItem = { id: makeId(), ...planForm, year }; setDb(prev => ({ ...prev, plans: [...prev.plans, item] })); setPlanForm({ classId: "", term: "1º bimestre", modality: "Futsal", objective: "", contents: "", assessment: "" }); setNotice("Planejamento registrado."); }
  function deletePlan(id: string) { if (window.confirm("Excluir este planejamento?")) setDb(prev => ({ ...prev, plans: prev.plans.filter(p => p.id !== id) })); }
  function saveLesson(e: React.FormEvent) { e.preventDefault(); if (!lessonForm.classId || !lessonForm.date || !lessonForm.content.trim()) { setNotice("Selecione a turma, a data e informe o conteúdo da aula."); return; } const students = db.students.filter(st => st.classId === lessonForm.classId); const item: Lesson = { id: makeId(), ...lessonForm, presentIds: lessonPresent.filter(id => students.some(st => st.id === id)) }; setDb(prev => ({ ...prev, lessons: [...prev.lessons, item] })); setLessonForm(prev => ({ ...prev, content: "", notes: "" })); setLessonPresent([]); setNotice("Aula e frequência registradas."); }
  function deleteLesson(id: string) { if (window.confirm("Excluir este registro de aula?")) setDb(prev => ({ ...prev, lessons: prev.lessons.filter(l => l.id !== id) })); }
  function saveAssessment(e: React.FormEvent) { e.preventDefault(); if (!assessmentForm.classId || !assessmentForm.studentId || !assessmentForm.evidence.trim()) { setNotice("Selecione turma e estudante e registre uma evidência observada."); return; } const item: Assessment = { id: makeId(), ...assessmentForm, year }; setDb(prev => ({ ...prev, assessments: [...prev.assessments, item] })); setAssessmentForm(prev => ({ ...prev, evidence: "", nextStep: "" })); setNotice("Avaliação registrada."); }
  function deleteAssessment(id: string) { if (window.confirm("Excluir esta avaliação?")) setDb(prev => ({ ...prev, assessments: prev.assessments.filter(a => a.id !== id) })); }
  const formatClock=(v:number)=>String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0");
  function changePeriod(n:number){setRunning(false);setPeriod(Math.max(1,Math.min(periodCount,n)));setSecondsLeft(periodMinutes*60);}
  function recordEvent(){const player=athlete.trim();setEvents(prev=>[{id:makeId(),period,team:eventTeam,type:eventType,athlete:player,note:eventNote.trim(),time:new Date().toLocaleTimeString("pt-BR")},...prev]);if(eventType==="Ponto/gol"){if(eventTeam==="A")setScoreA(v=>v+1);else setScoreB(v=>v+1);}if(eventType==="Exclusão de 2 minutos")setExclusions(prev=>[...prev,{id:makeId(),team:eventTeam,athlete:player||"Atleta não identificado",remaining:120}]);setAthlete("");setEventNote("");}
  function resetMatch(){if(!window.confirm("Zerar placar, cronômetros e eventos?"))return;setRunning(false);setTimeoutRunning(false);setScoreA(0);setScoreB(0);setPeriod(1);setSecondsLeft(periodMinutes*60);setTimeoutSeconds(60);setEvents([]);setExclusions([]);setRotationA(0);setRotationB(0);}

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">EF</div><div><strong>Educação Física</strong><span>EM MOVIMENTO · 2027</span></div></div>
        <div className="nav-caption">ESPAÇO DE TRABALHO</div>
        <nav aria-label="Navegação principal">{navigation.map(item => <button key={item.id} className={active === item.id ? "nav-item active" : "nav-item"} onClick={() => { setActive(item.id); setSearch(""); }}><span className="nav-icon">{item.icon}</span>{item.label}</button>)}</nav>
        <div className="sidebar-bottom"><span className="status-dot" /> Dados neste dispositivo</div>
      </aside>
      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Educação Física <span>/</span> {current.title}</div><label className="year-select">Ano letivo <select value={year} onChange={e => setYear(e.target.value)}><option>2027</option><option>2028</option><option>2029</option></select></label></header>
        <section className="page">
          <div className="welcome-row"><div><div className="eyebrow">PLANEJAMENTO ESCOLAR</div><h1>{current.title}</h1><p>{current.subtitle}</p></div><div className="year-pill">{year}</div></div>
          {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Fechar aviso">×</button></div>}
          {active === "inicio" && <>
            <div className="hero-card"><div className="hero-copy"><span className="hero-kicker">SEU ANO, SEU PLANEJAMENTO</span><h2>Ensinar, movimentar<br />e acompanhar.</h2><p>Um espaço para transformar o planejamento em experiências de aprendizagem.</p><button className="primary-button" onClick={() => setActive("turmas")}>Cadastrar escolas e turmas <span>→</span></button></div><div className="hero-art" aria-hidden="true"><div className="court court-one" /><div className="court court-two" /><div className="ball">●</div></div></div>
            <div className="stats-grid"><div className="stat-card"><span>Escolas</span><strong>{db.schools.length}</strong></div><div className="stat-card"><span>Turmas</span><strong>{db.classes.length}</strong></div><div className="stat-card"><span>Estudantes</span><strong>{db.students.length}</strong></div></div>
            <div className="section-heading"><div><h2>Seu espaço pedagógico</h2><p>Acesse os módulos para organizar o trabalho.</p></div></div>
            <div className="module-grid">{navigation.slice(1).map((item,index)=><button className="module-card" key={item.id} onClick={()=>setActive(item.id)}><span className="module-icon">{item.icon}</span><span className="module-number">0{index+1}</span><strong>{item.label}</strong><small>Acessar módulo <span>↗</span></small></button>)}</div>
          </>}
          {active === "planejamento" && <div className="workspace-card"><div className="workspace-head"><div><h2>Planejamento pedagógico</h2><p>Registre objetivos, conteúdos e avaliação por turma e bimestre.</p></div><span className="year-pill">{year}</span></div>{db.classes.length===0 ? <div className="empty-list">Cadastre uma escola e uma turma antes de criar o planejamento.</div> : <form className="plan-form" onSubmit={savePlan}><label>Turma *<select value={planForm.classId} onChange={e=>setPlanForm({...planForm,classId:e.target.value})}><option value="">Selecione a turma</option>{db.classes.filter(c=>c.year===year).map(c=><option key={c.id} value={c.id}>{c.name} · {schoolName(c.schoolId)}</option>)}</select></label><div className="form-two"><label>Período<select value={planForm.term} onChange={e=>setPlanForm({...planForm,term:e.target.value})}>{["1º bimestre","2º bimestre","3º bimestre","4º bimestre"].map(t=><option key={t}>{t}</option>)}</select></label><label>Modalidade esportiva<select value={planForm.modality} onChange={e=>setPlanForm({...planForm,modality:e.target.value})}>{["Futsal","Handebol","Basquetebol","Voleibol","Futebol","Atletismo","Esportes de precisão","Outro"].map(t=><option key={t}>{t}</option>)}</select></label></div><label>Objetivos de aprendizagem *<textarea value={planForm.objective} onChange={e=>setPlanForm({...planForm,objective:e.target.value})} placeholder="O que os estudantes deverão aprender?" /></label><label>Conteúdos e estratégias *<textarea value={planForm.contents} onChange={e=>setPlanForm({...planForm,contents:e.target.value})} placeholder="Modalidade, jogos, desafios e atividades cooperativas..." /></label><label>Como será avaliado?<textarea value={planForm.assessment} onChange={e=>setPlanForm({...planForm,assessment:e.target.value})} placeholder="Critérios e evidências de aprendizagem (opcional)" /></label><button className="primary-button" type="submit">Salvar planejamento</button></form>}<div className="section-heading"><div><h2>Planejamentos registrados</h2><p>{db.plans.filter(p=>p.year===year).length} registro(s) em {year}</p></div></div><input className="search-input plan-search" value={planSearch} onChange={e=>setPlanSearch(e.target.value)} placeholder="Pesquisar modalidade, turma ou período..." /><div className="record-list">{db.plans.filter(p=>p.year===year && `${p.modality} ${p.term} ${className(p.classId)}`.toLowerCase().includes(planSearch.toLowerCase())).map(p=><div className="plan-record" key={p.id}><div><strong>{p.modality} · {p.term}</strong><span>{className(p.classId)} · {p.year}</span><p><b>Objetivos:</b> {p.objective}</p><p><b>Conteúdos:</b> {p.contents}</p>{p.assessment&&<p><b>Avaliação:</b> {p.assessment}</p>}</div><button className="danger-text" onClick={()=>deletePlan(p.id)}>Excluir</button></div>)}{db.plans.filter(p=>p.year===year).length===0&&<div className="empty-list">Nenhum planejamento registrado para este ano.</div>}</div></div>}
          {active==="atividades" && <div className="workspace-card"><div className="workspace-head"><div><h2>Banco de atividades</h2><p>As modalidades esportivas são o eixo principal. As propostas complementares ampliam as possibilidades pedagógicas.</p></div><span className="year-pill">15 propostas</span></div><div className="activity-filters"><input className="search-input" value={activitySearch} onChange={e=>setActivitySearch(e.target.value)} placeholder="Pesquisar atividade, modalidade ou foco..." /><select value={activityCategory} onChange={e=>setActivityCategory(e.target.value)}><option>Todas</option><option>Esportiva</option><option>Complementar</option></select></div><div className="activity-grid">{activityCatalog.filter(a=>(activityCategory==="Todas"||a.category===activityCategory)&&`${a.title} ${a.focus} ${a.description}`.toLowerCase().includes(activitySearch.toLowerCase())).map(a=><article className="activity-card" key={a.id}><div className="activity-card-top"><span className={a.category==="Esportiva"?"activity-tag sport":"activity-tag complementary"}>{a.category==="Esportiva"?"Modalidade esportiva":"Proposta complementar"}</span><small>{a.id.toUpperCase()}</small></div><h3>{a.title}</h3><b>{a.focus}</b><p>{a.description}</p><div className="adaptation"><strong>Adaptações possíveis</strong><span>{a.adaptations}</span></div></article>)}</div></div>}
          {active==="diario" && <div className="workspace-card"><div className="workspace-head"><div><h2>Registro de aulas e frequência</h2><p>Registre o conteúdo trabalhado e marque os estudantes presentes.</p></div><span className="year-pill">{year}</span></div>{db.classes.filter(c=>c.year===year).length===0?<div className="empty-list">Cadastre uma turma para o ano letivo selecionado antes de registrar aulas.</div>:<form className="plan-form" onSubmit={saveLesson}><label>Turma *<select value={lessonForm.classId} onChange={e=>{setLessonForm({...lessonForm,classId:e.target.value});setLessonPresent([]);}}><option value="">Selecione a turma</option>{db.classes.filter(c=>c.year===year).map(c=><option key={c.id} value={c.id}>{c.name} · {schoolName(c.schoolId)}</option>)}</select></label><div className="form-two"><label>Data da aula *<input type="date" value={lessonForm.date} onChange={e=>setLessonForm({...lessonForm,date:e.target.value})}/></label><label>Modalidade<select value={lessonForm.modality} onChange={e=>setLessonForm({...lessonForm,modality:e.target.value})}>{["Futsal","Handebol","Basquetebol","Voleibol","Futebol","Atletismo","Esportes de precisão","Outra"].map(m=><option key={m}>{m}</option>)}</select></label></div><label>Conteúdo desenvolvido *<textarea value={lessonForm.content} onChange={e=>setLessonForm({...lessonForm,content:e.target.value})} placeholder="Descreva o conteúdo e as atividades realizadas."/></label><label>Observações<textarea value={lessonForm.notes} onChange={e=>setLessonForm({...lessonForm,notes:e.target.value})} placeholder="Ocorrências, adaptações ou observações."/></label>{lessonForm.classId&&<div className="attendance-box"><div className="attendance-head"><strong>Frequência</strong><span>{lessonPresent.length} de {db.students.filter(st=>st.classId===lessonForm.classId).length} presentes</span></div>{db.students.filter(st=>st.classId===lessonForm.classId).length===0?<p className="empty-list">Não há estudantes cadastrados nesta turma.</p>:<div className="attendance-list">{db.students.filter(st=>st.classId===lessonForm.classId).map(st=><label key={st.id} className="attendance-item"><input type="checkbox" checked={lessonPresent.includes(st.id)} onChange={e=>setLessonPresent(prev=>e.target.checked?[...prev,st.id]:prev.filter(id=>id!==st.id))}/>{st.name}</label>)}</div>}<small>Marque os presentes. Os demais serão contabilizados como ausentes neste registro.</small></div>}<button className="primary-button" type="submit">Salvar aula e frequência</button></form>}<div className="section-heading"><div><h2>Histórico de aulas</h2><p>Registros do ano letivo {year}.</p></div><select value={lessonFilter} onChange={e=>setLessonFilter(e.target.value)}><option value="all">Todas as turmas</option>{db.classes.filter(c=>c.year===year).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="record-list">{db.lessons.filter(l=>db.classes.find(c=>c.id===l.classId)?.year===year&&(lessonFilter==="all"||l.classId===lessonFilter)).sort((a,b)=>b.date.localeCompare(a.date)).map(l=>{const total=db.students.filter(st=>st.classId===l.classId).length;return <div className="lesson-record" key={l.id}><div><strong>{l.modality} · {new Date(l.date+"T12:00:00").toLocaleDateString("pt-BR")}</strong><span>{className(l.classId)} · {l.presentIds.length}/{total} presentes</span><p>{l.content}</p>{l.notes&&<small>{l.notes}</small>}</div><button className="danger-text" onClick={()=>deleteLesson(l.id)}>Excluir</button></div>;})}{db.lessons.filter(l=>db.classes.find(c=>c.id===l.classId)?.year===year&&(lessonFilter==="all"||l.classId===lessonFilter)).length===0&&<div className="empty-list">Nenhuma aula registrada para este ano.</div>}</div></div>}
          {active==="avaliacoes" && <div className="workspace-card"><div className="workspace-head"><div><h2>Acompanhamento da aprendizagem</h2><p>Registre evidências observáveis, avanços e próximos passos. Não é um ranking de desempenho físico.</p></div><span className="year-pill">{year}</span></div>{db.classes.filter(c=>c.year===year).length===0?<div className="empty-list">Cadastre uma turma para o ano letivo selecionado.</div>:<form className="plan-form" onSubmit={saveAssessment}><div className="form-two"><label>Turma *<select value={assessmentForm.classId} onChange={e=>setAssessmentForm({...assessmentForm,classId:e.target.value,studentId:""})}><option value="">Selecione a turma</option>{db.classes.filter(c=>c.year===year).map(c=><option key={c.id} value={c.id}>{c.name} · {schoolName(c.schoolId)}</option>)}</select></label><label>Estudante *<select value={assessmentForm.studentId} onChange={e=>setAssessmentForm({...assessmentForm,studentId:e.target.value})}><option value="">Selecione o estudante</option>{db.students.filter(st=>st.classId===assessmentForm.classId).map(st=><option key={st.id} value={st.id}>{st.name}</option>)}</select></label></div><div className="form-two"><label>Bimestre<select value={assessmentForm.term} onChange={e=>setAssessmentForm({...assessmentForm,term:e.target.value})}>{["1º bimestre","2º bimestre","3º bimestre","4º bimestre"].map(t=><option key={t}>{t}</option>)}</select></label><label>Data da observação<input type="date" value={assessmentForm.date} onChange={e=>setAssessmentForm({...assessmentForm,date:e.target.value})}/></label></div><label>Dimensão observada<select value={assessmentForm.criterion} onChange={e=>setAssessmentForm({...assessmentForm,criterion:e.target.value})}>{["Participação e cooperação","Compreensão das regras e estratégias","Habilidades motoras e tomada de decisão","Autonomia e reflexão","Respeito e responsabilidade"].map(t=><option key={t}>{t}</option>)}</select></label><label>Registro de acompanhamento<select value={assessmentForm.level} onChange={e=>setAssessmentForm({...assessmentForm,level:e.target.value})}>{["Iniciando","Em desenvolvimento","Consolidando","Ampliado"].map(t=><option key={t}>{t}</option>)}</select></label><label>Evidência observada *<textarea value={assessmentForm.evidence} onChange={e=>setAssessmentForm({...assessmentForm,evidence:e.target.value})} placeholder="Descreva o que o estudante fez, explicou ou demonstrou."/></label><label>Próximo passo pedagógico<textarea value={assessmentForm.nextStep} onChange={e=>setAssessmentForm({...assessmentForm,nextStep:e.target.value})} placeholder="Que orientação, desafio ou adaptação pode favorecer a aprendizagem?"/></label><button className="primary-button" type="submit">Salvar avaliação</button></form>}<div className="section-heading"><div><h2>Registros de avaliação</h2><p>{db.assessments.filter(a=>a.year===year).length} registro(s) em {year}</p></div><select value={assessmentFilter} onChange={e=>setAssessmentFilter(e.target.value)}><option value="all">Todas as turmas</option>{db.classes.filter(c=>c.year===year).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="record-list">{db.assessments.filter(a=>a.year===year&&(assessmentFilter==="all"||a.classId===assessmentFilter)).sort((a,b)=>b.date.localeCompare(a.date)).map(a=><div className="assessment-record" key={a.id}><div><strong>{db.students.find(st=>st.id===a.studentId)?.name??"Estudante não encontrado"} · {a.criterion}</strong><span>{className(a.classId)} · {a.term} · {new Date(a.date+"T12:00:00").toLocaleDateString("pt-BR")}</span><em>{a.level}</em><p><b>Evidência:</b> {a.evidence}</p>{a.nextStep&&<p><b>Próximo passo:</b> {a.nextStep}</p>}</div><button className="danger-text" onClick={()=>deleteAssessment(a.id)}>Excluir</button></div>)}{db.assessments.filter(a=>a.year===year&&(assessmentFilter==="all"||a.classId===assessmentFilter)).length===0&&<div className="empty-list">Nenhuma avaliação registrada para este ano.</div>}</div></div>}
          {active === "turmas" && <div className="workspace-card">
            <div className="workspace-head"><div><h2>Cadastros escolares</h2><p>Comece cadastrando a escola; depois adicione turmas e estudantes.</p></div><button className="secondary-button" onClick={exportBackup}>↓ Exportar backup</button><label className="secondary-button file-button">↑ Importar backup<input type="file" accept="application/json,.json" onChange={e=>importBackup(e.target.files?.[0])}/></label></div>
            <div className="tabs">{(["schools","classes","students"] as const).map(t=><button key={t} className={tab===t?"tab active":"tab"} onClick={()=>{setTab(t);setSearch("");}}>{t==="schools"?"Escolas":t==="classes"?"Turmas":"Estudantes"} <span>{t==="schools"?db.schools.length:t==="classes"?db.classes.length:db.students.length}</span></button>)}</div>
            <div className="toolbar"><input className="search-input" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Pesquisar cadastro..."/>{tab==="classes"&&<select value={schoolFilter} onChange={e=>setSchoolFilter(e.target.value)}><option value="all">Todas as escolas</option>{db.schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>}{tab==="students"&&<select value={classFilter} onChange={e=>setClassFilter(e.target.value)}><option value="all">Todas as turmas</option>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}<button className="primary-button" onClick={()=>openForm(tab==="schools"?"school":tab==="classes"?"class":"student")}>+ {tab==="schools"?"Nova escola":tab==="classes"?"Nova turma":"Novo estudante"}</button></div>
            {tab==="schools"&&<div className="record-list">{filteredSchools.map(s=><div className="record-row" key={s.id}><div className="record-avatar">E</div><div className="record-main"><strong>{s.name}</strong><span>{s.city||"Cidade não informada"} · {db.classes.filter(c=>c.schoolId===s.id).length} turma(s)</span></div><div className="record-actions"><button onClick={()=>openForm("school",s.id)}>Editar</button><button className="danger-text" onClick={()=>removeRecord("school",s.id)}>Excluir</button></div></div>)}{filteredSchools.length===0&&<div className="empty-list">Nenhuma escola cadastrada. Use “Nova escola” para começar.</div>}</div>}
            {tab==="classes"&&<div className="record-list">{filteredClasses.map(c=><div className="record-row" key={c.id}><div className="record-avatar">T</div><div className="record-main"><strong>{c.name} {c.grade&&<small>· {c.grade}</small>}</strong><span>{schoolName(c.schoolId)} · {c.shift} · {c.year}</span></div><div className="record-meta">{db.students.filter(s=>s.classId===c.id).length} estudante(s)</div><div className="record-actions"><button onClick={()=>openForm("class",c.id)}>Editar</button><button className="danger-text" onClick={()=>removeRecord("class",c.id)}>Excluir</button></div></div>)}{filteredClasses.length===0&&<div className="empty-list">{db.schools.length===0?"Cadastre uma escola antes de criar turmas.":"Nenhuma turma encontrada."}</div>}</div>}
            {tab==="students"&&<div className="record-list">{filteredStudents.map(s=><div className="record-row" key={s.id}><div className="record-avatar">A</div><div className="record-main"><strong>{s.name}</strong><span>{className(s.classId)} {s.registration&&"· Matrícula: "+s.registration}</span></div><div className="record-actions"><button onClick={()=>openForm("student",s.id)}>Editar</button><button className="danger-text" onClick={()=>removeRecord("student",s.id)}>Excluir</button></div></div>)}{filteredStudents.length===0&&<div className="empty-list">{db.classes.length===0?"Cadastre uma turma antes de adicionar estudantes.":"Nenhum estudante encontrado."}</div>}</div>}
          </div>}

          {active==="relatorios"&&<div className="workspace-card report-workspace">
            <div className="report-toolbar"><label>Turma<select value={reportClass} onChange={e=>setReportClass(e.target.value)}><option value="all">Todas as turmas</option>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name} — {schoolName(c.schoolId)}</option>)}</select></label><div className="report-actions"><button className="secondary-button" onClick={exportAttendanceCsv}>Exportar frequência CSV</button><button className="primary-button" onClick={()=>window.print()}>Imprimir / salvar PDF</button></div></div>
            <div className="report-heading"><span className="eyebrow">ANO LETIVO {year}</span><h2>Relatório pedagógico</h2><p>Resumo dos registros cadastrados no Educação Física em Movimento.</p></div>
            <div className="report-stats">
              <div><strong>{db.schools.length}</strong><span>Escolas</span></div>
              <div><strong>{db.classes.length}</strong><span>Turmas</span></div>
              <div><strong>{db.students.length}</strong><span>Estudantes</span></div>
              <div><strong>{db.plans.filter(x=>x.year===year&&(reportClass==="all"||x.classId===reportClass)).length}</strong><span>Planejamentos</span></div>
              <div><strong>{db.lessons.filter(x=>reportClass==="all"||x.classId===reportClass).length}</strong><span>Aulas registradas</span></div>
              <div><strong>{db.assessments.filter(x=>x.year===year&&(reportClass==="all"||x.classId===reportClass)).length}</strong><span>Avaliações</span></div>
            </div>
            <section className="report-section"><h3>Frequência por turma</h3>{db.classes.filter(c=>reportClass==="all"||c.id===reportClass).map(c=>{const lessons=db.lessons.filter(l=>l.classId===c.id);const students=db.students.filter(st=>st.classId===c.id);const possible=lessons.length*students.length;const present=lessons.reduce((sum,l)=>sum+l.presentIds.filter(id=>students.some(st=>st.id===id)).length,0);return <div className="report-line" key={c.id}><strong>{c.name}</strong><span>{lessons.length} aulas · {present}/{possible} presenças registradas</span><b>{possible?Math.round(present/possible*100)+"%":"—"}</b></div>})}{db.classes.length===0&&<p>Nenhuma turma cadastrada.</p>}</section>
            <section className="report-section"><h3>Planejamentos por turma</h3>{db.classes.filter(c=>reportClass==="all"||c.id===reportClass).map(c=><div className="report-line" key={c.id}><strong>{c.name}</strong><span>{db.plans.filter(p=>p.classId===c.id&&p.year===year).length} planejamentos no ano {year}</span></div>)}</section>
            <section className="report-section"><h3>Avaliações por nível de aprendizagem</h3>{["Iniciando","Em desenvolvimento","Consolidando","Ampliado"].map(level=><div className="report-line" key={level}><strong>{level}</strong><span>{db.assessments.filter(a=>a.year===year&&a.level===level&&(reportClass==="all"||a.classId===reportClass)).length} registros</span></div>)}</section>
            <p className="report-footnote">A frequência é calculada a partir das aulas e presenças registradas. O relatório não substitui os registros oficiais exigidos pela rede de ensino.</p>
          </div>}
          {active==="placar"&&<div className="workspace-card scoreboard">
            <div className="score-config"><label>Modalidade<select value={sport} onChange={e=>setSport(e.target.value)}>{["Futsal","Handebol","Basquetebol","Voleibol","Futebol","Outra"].map(x=><option key={x}>{x}</option>)}</select></label><label>Duração (min)<input type="number" min="1" max="90" value={periodMinutes} onChange={e=>{const n=Math.max(1,Number(e.target.value)||1);setPeriodMinutes(n);setRunning(false);setSecondsLeft(n*60);}}/></label><label>Períodos/sets<select value={periodCount} onChange={e=>{setPeriodCount(Number(e.target.value));setPeriod(1);setRunning(false);}}>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select></label></div>
            <div className="scoreboard-display">
              <div className="score-team"><input aria-label="Equipe A" value={teamA} onChange={e=>setTeamA(e.target.value)}/><strong>{scoreA}</strong><div>{[1,2,3].map(n=><button key={n} onClick={()=>setScoreA(v=>v+n)}>+{n}</button>)}<button className="minus" onClick={()=>setScoreA(v=>Math.max(0,v-1))}>−1</button></div></div>
              <div className="score-center"><span>{sport.toUpperCase()}</span><strong>{formatClock(secondsLeft)}</strong><small>Período {period} de {periodCount}</small><div><button className="primary-button" disabled={secondsLeft===0} onClick={()=>setRunning(v=>!v)}>{running?"Pausar":"Iniciar / continuar"}</button><button className="secondary-button" onClick={()=>{setRunning(false);setSecondsLeft(periodMinutes*60);}}>Reiniciar</button></div></div>
              <div className="score-team"><input aria-label="Equipe B" value={teamB} onChange={e=>setTeamB(e.target.value)}/><strong>{scoreB}</strong><div>{[1,2,3].map(n=><button key={n} onClick={()=>setScoreB(v=>v+n)}>+{n}</button>)}<button className="minus" onClick={()=>setScoreB(v=>Math.max(0,v-1))}>−1</button></div></div>
            </div>
            <div className="period-controls"><button disabled={period===1} onClick={()=>changePeriod(period-1)}>← Anterior</button><button disabled={period===periodCount} onClick={()=>changePeriod(period+1)}>Próximo →</button><button onClick={()=>{setRunning(false);setPeriod(1);setSecondsLeft(periodMinutes*60);}}>Reiniciar partida</button><button className="danger-text" onClick={resetMatch}>Zerar tudo</button><button onClick={()=>document.documentElement.requestFullscreen?.()}>Tela cheia</button></div>
            {sport==="Voleibol"&&<div className="rotation-panel"><strong>Controle de rotação · Voleibol</strong><div><span>{teamA}: rotação {rotationA||"posição inicial"}</span><button onClick={()=>setRotationA(v=>v%6+1)}>Registrar rotação</button></div><div><span>{teamB}: rotação {rotationB||"posição inicial"}</span><button onClick={()=>setRotationB(v=>v%6+1)}>Registrar rotação</button></div><small>Use o controle após a equipe conquistar o direito ao saque. A rotação é um apoio de registro, não substitui a arbitragem.</small></div>}
            <div className="timeout-panel"><strong>Tempo técnico</strong><span>{formatClock(timeoutSeconds)}</span><button onClick={()=>setTimeoutRunning(v=>!v)} disabled={!timeoutSeconds}>{timeoutRunning?"Pausar":"Iniciar"}</button><button onClick={()=>{setTimeoutRunning(false);setTimeoutSeconds(60);}}>Reiniciar 1 min</button></div>
            <div className="event-form"><h3>Registrar ocorrência</h3><div className="score-config"><label>Tipo<select value={eventType} onChange={e=>setEventType(e.target.value)}>{["Ponto/gol","Falta","Cartão amarelo","Cartão vermelho","Exclusão de 2 minutos","Observação"].map(x=><option key={x}>{x}</option>)}</select></label><label>Equipe<select value={eventTeam} onChange={e=>setEventTeam(e.target.value)}><option value="A">{teamA}</option><option value="B">{teamB}</option></select></label><label>Atleta / camisa<input value={athlete} onChange={e=>setAthlete(e.target.value)} placeholder="Nome ou número"/></label></div><label>Detalhe<input value={eventNote} onChange={e=>setEventNote(e.target.value)}/></label><button className="primary-button" onClick={recordEvent}>Adicionar ocorrência</button></div>
            <div className="exclusion-panel"><h3>Exclusões em andamento</h3>{exclusions.length===0?<small>Nenhuma exclusão ativa.</small>:exclusions.map(x=><div key={x.id}><strong>{x.team==="A"?teamA:teamB}</strong><span>{x.athlete}</span><b>{formatClock(x.remaining)}</b><button onClick={()=>setExclusions(prev=>prev.filter(y=>y.id!==x.id))}>Encerrar</button></div>)}</div>
            <div className="event-list"><h3>Histórico da partida</h3>{events.length===0?<div className="empty-list">Nenhuma ocorrência registrada.</div>:events.map(ev=><div className="event-row" key={ev.id}><strong>{ev.type}</strong><span>{ev.team==="A"?teamA:teamB} · {ev.athlete||"Atleta não informado"} · período {ev.period}</span><small>{ev.time}{ev.note?" · "+ev.note:""}</small></div>)}</div>
            <p className="score-note">Placar e ocorrências ficam nesta sessão do navegador e não entram no backup pedagógico.</p>
          </div>}
          {active!=="inicio"&&active!=="turmas"&&active!=="planejamento"&&active!=="atividades"&&active!=="diario"&&active!=="avaliacoes"&&active!=="placar"&&active!=="relatorios"&&<div className="empty-state"><div className="empty-icon">{navigation.find(n=>n.id===active)?.icon}</div><h2>Módulo em construção</h2><p>Esta área será implementada em etapas, mantendo os dados e as decisões pedagógicas organizados.</p><button className="secondary-button" onClick={()=>setActive("inicio")}>Voltar à visão geral</button></div>}
          <footer>Educação Física em Movimento 2027 <span>•</span> Desenvolvimento contínuo</footer>
        </section>
      </main>
      {editing&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setEditing(null);}}><form className="modal-card" onSubmit={e=>{e.preventDefault();saveForm();}}><div className="modal-heading"><div><span className="eyebrow">CADASTRO</span><h2>{editing.id?"Editar":"Novo"} {editing.type==="school"?"escola":editing.type==="class"?"turma":"estudante"}</h2></div><button type="button" className="close-button" onClick={()=>setEditing(null)}>×</button></div>
        {editing.type==="school"&&<><label>Nome da escola *<input autoFocus value={form.name??""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ex.: Escola Municipal..." /></label><label>Cidade<input value={form.city??""} onChange={e=>setForm({...form,city:e.target.value})} placeholder="Cidade" /></label><label>Observações<textarea value={form.notes??""} onChange={e=>setForm({...form,notes:e.target.value})} /></label></>}
        {editing.type==="class"&&<><label>Escola *<select value={form.schoolId??""} onChange={e=>setForm({...form,schoolId:e.target.value})}><option value="">Selecione a escola</option>{db.schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>Nome da turma *<input autoFocus value={form.name??""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ex.: 6º ano A" /></label><label>Ano/série<input value={form.grade??""} onChange={e=>setForm({...form,grade:e.target.value})} placeholder="Ex.: 6º ano" /></label><div className="form-two"><label>Turno<select value={form.shift??"Manhã"} onChange={e=>setForm({...form,shift:e.target.value})}><option>Manhã</option><option>Tarde</option><option>Noite</option><option>Integral</option></select></label><label>Ano letivo<input value={form.year??year} onChange={e=>setForm({...form,year:e.target.value})}/></label></div></>}
        {editing.type==="student"&&<><label>Turma *<select value={form.classId??""} onChange={e=>setForm({...form,classId:e.target.value})}><option value="">Selecione a turma</option>{db.classes.map(c=><option key={c.id} value={c.id}>{c.name} — {schoolName(c.schoolId)}</option>)}</select></label><label>Nome completo *<input autoFocus value={form.name??""} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Nome do estudante" /></label><label>Matrícula (opcional)<input value={form.registration??""} onChange={e=>setForm({...form,registration:e.target.value})} /></label><label>Observações<textarea value={form.notes??""} onChange={e=>setForm({...form,notes:e.target.value})}/></label></>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setEditing(null)}>Cancelar</button><button type="submit" className="primary-button">Salvar cadastro</button></div>
      </form></div>}
    </div>
  );
}
export default App;
