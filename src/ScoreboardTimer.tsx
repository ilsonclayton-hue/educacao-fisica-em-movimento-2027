import { useEffect, useMemo, useRef, useState } from "react";

type EventItem = { id:string; period:number; team:"A"|"B"; type:string; athlete:string; note:string; at:string; clock:string };
type Exclusion = { id:string; team:"A"|"B"; athlete:string; remaining:number };
type AthleteStat = { id:string; team:"A"|"B"; athlete:string; goals:number; fouls:number; yellow:number; red:number };
const fmt=(n:number)=>`${Math.floor(Math.max(0,n)/60).toString().padStart(2,"0")}:${(Math.max(0,n)%60).toString().padStart(2,"0")}`;
const presets:Record<string,{minutes:number;periods:number;score:string;foulLimit:number;exclusion:number}> = {
 "Futsal":{minutes:20,periods:2,score:"Gol",foulLimit:5,exclusion:120},
 "Handebol":{minutes:30,periods:2,score:"Gol",foulLimit:0,exclusion:120},
 "Basquetebol":{minutes:10,periods:4,score:"Ponto",foulLimit:5,exclusion:0},
 "Voleibol":{minutes:25,periods:5,score:"Ponto",foulLimit:0,exclusion:0},
 "Futebol":{minutes:45,periods:2,score:"Gol",foulLimit:0,exclusion:0},
 "Outra":{minutes:10,periods:2,score:"Ponto/gol",foulLimit:0,exclusion:120}
};
export default function ScoreboardTimer(){
 const [sport,setSport]=useState("Futsal"),[teamA,setTeamA]=useState("Equipe A"),[teamB,setTeamB]=useState("Equipe B");
 const preset=presets[sport];
 const [minutes,setMinutes]=useState(preset.minutes),[periodCount,setPeriodCount]=useState(preset.periods),[period,setPeriod]=useState(1);
 const [remaining,setRemaining]=useState(preset.minutes*60),[running,setRunning]=useState(false),[autoNext,setAutoNext]=useState(true),[sound,setSound]=useState(true);
 const [scoreA,setScoreA]=useState(0),[scoreB,setScoreB]=useState(0),[foulsA,setFoulsA]=useState(0),[foulsB,setFoulsB]=useState(0);
 const [timeoutLength,setTimeoutLength]=useState(60),[timeoutLeft,setTimeoutLeft]=useState(60),[timeoutRunning,setTimeoutRunning]=useState(false);
 const [eventType,setEventType]=useState("Gol/ponto"),[eventTeam,setEventTeam]=useState<"A"|"B">("A"),[athlete,setAthlete]=useState(""),[note,setNote]=useState("");
 const [events,setEvents]=useState<EventItem[]>([]),[exclusions,setExclusions]=useState<Exclusion[]>([]),[stats,setStats]=useState<AthleteStat[]>([]);
 const [yellowA,setYellowA]=useState(0),[yellowB,setYellowB]=useState(0),[redA,setRedA]=useState(0),[redB,setRedB]=useState(0);
 const [rotationA,setRotationA]=useState(0),[rotationB,setRotationB]=useState(0);
 const [history,setHistory]=useState<string[]>([]),[finished,setFinished]=useState(false);
 const endHandled=useRef(false);
 useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setRemaining(v=>Math.max(0,v-1)),1000);return()=>window.clearInterval(id)},[running]);
 useEffect(()=>{if(!timeoutRunning)return;const id=window.setInterval(()=>setTimeoutLeft(v=>Math.max(0,v-1)),1000);return()=>window.clearInterval(id)},[timeoutRunning]);
 useEffect(()=>{if(!exclusions.length)return;const id=window.setInterval(()=>setExclusions(xs=>xs.map(x=>({...x,remaining:Math.max(0,x.remaining-1)})).filter(x=>x.remaining>0)),1000);return()=>window.clearInterval(id)},[exclusions.length>0]);
 useEffect(()=>{if(timeoutLeft===0)setTimeoutRunning(false)},[timeoutLeft]);
 useEffect(()=>{if(remaining!==0||!running||endHandled.current)return;endHandled.current=true;setRunning(false);setHistory(h=>[`Período ${period} encerrado — ${fmt(minutes*60)}`,...h]);if(sound){try{const C=window.AudioContext||(window as any).webkitAudioContext;const c=new C();[880,660,880].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(c.destination);o.start(c.currentTime+i*.22);o.stop(c.currentTime+i*.22+.16)});setTimeout(()=>c.close(),1000)}catch{}}if(autoNext&&period<periodCount){setTimeout(()=>{setPeriod(p=>p+1);setRemaining(minutes*60);endHandled.current=false;setRunning(true)},1200)}else setFinished(true)},[remaining,running,autoNext,period,periodCount,minutes,sound]);
 const teamName=(t:"A"|"B")=>t==="A"?teamA:teamB;
 const addStat=(t:"A"|"B",name:string,field:"goals"|"fouls"|"yellow"|"red")=>setStats(prev=>{const key=name.trim()||"Atleta não informado";const found=prev.find(x=>x.team===t&&x.athlete===key);return found?prev.map(x=>x===found?{...x,[field]:x[field]+1}:x):[...prev,{id:crypto.randomUUID(),team:t,athlete:key,goals:field==="goals"?1:0,fouls:field==="fouls"?1:0,yellow:field==="yellow"?1:0,red:field==="red"?1:0}]});
 function changeSport(v:string){const p=presets[v];setSport(v);setMinutes(p.minutes);setPeriodCount(p.periods);setPeriod(1);setRemaining(p.minutes*60);setRunning(false);setFinished(false);endHandled.current=false}
 function changePeriod(n:number){const next=Math.max(1,Math.min(periodCount,n));setRunning(false);setPeriod(next);setRemaining(minutes*60);setFinished(false);endHandled.current=false}
 function resetMatch(){setRunning(false);setTimeoutRunning(false);setPeriod(1);setRemaining(minutes*60);setTimeoutLeft(timeoutLength);setScoreA(0);setScoreB(0);setFoulsA(0);setFoulsB(0);setYellowA(0);setYellowB(0);setRedA(0);setRedB(0);setRotationA(0);setRotationB(0);setEvents([]);setExclusions([]);setStats([]);setHistory([]);setFinished(false);endHandled.current=false}
 function register(){const who=athlete.trim()||"Atleta não informado";const at=new Date().toLocaleTimeString("pt-BR");const base={id:crypto.randomUUID(),period,team:eventTeam,type:eventType,athlete:who,note,at,clock:fmt(remaining)};
  if(eventType==="Gol/ponto"){const pts=sport==="Basquetebol"? (Number(note)||2):1;if(eventTeam==="A")setScoreA(v=>v+pts);else setScoreB(v=>v+pts);addStat(eventTeam,who,"goals")}
  if(eventType==="Falta"){eventTeam==="A"?setFoulsA(v=>v+1):setFoulsB(v=>v+1);addStat(eventTeam,who,"fouls")}
  if(eventType==="Cartão amarelo"){eventTeam==="A"?setYellowA(v=>v+1):setYellowB(v=>v+1);addStat(eventTeam,who,"yellow")}
  if(eventType==="Cartão vermelho"){eventTeam==="A"?setRedA(v=>v+1):setRedB(v=>v+1);addStat(eventTeam,who,"red")}
  if(eventType==="Exclusão de 2 minutos")setExclusions(xs=>[...xs,{id:crypto.randomUUID(),team:eventTeam,athlete:who,remaining:preset.exclusion||120}]);
  setEvents(es=>[base,...es]);setHistory(h=>[`${at} · ${teamName(eventTeam)} · ${eventType} · ${who}`,...h]);setAthlete("");setNote("");
 }
 const leaders=useMemo(()=>[...stats].sort((a,b)=>b.goals-a.goals),[stats]);
 const card=(title:string,children:React.ReactNode)=><section style={{background:"#f8fafc",border:"1px solid #dbe3ee",borderRadius:14,padding:16,marginTop:14}}><h3 style={{margin:"0 0 12px",fontSize:18}}>{title}</h3>{children}</section>;
 const btn:React.CSSProperties={padding:"10px 14px",borderRadius:9,border:"1px solid #cbd5e1",background:"white",fontWeight:700,cursor:"pointer"};
 const primary:React.CSSProperties={...btn,background:"#123b64",color:"white",borderColor:"#123b64"};
 const input:React.CSSProperties={padding:10,border:"1px solid #cbd5e1",borderRadius:8,minWidth:0,width:"100%",boxSizing:"border-box"};
 const label:React.CSSProperties={display:"grid",gap:5,fontWeight:600,fontSize:13};
 return <div style={{display:"grid",gap:12}}>
  <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"end"}}>
   <label style={label}>Modalidade<select style={input} value={sport} onChange={e=>changeSport(e.target.value)}>{Object.keys(presets).map(x=><option key={x}>{x}</option>)}</select></label>
   <label style={label}>Duração por período (min)<input style={input} type="number" min="1" max="120" value={minutes} onChange={e=>{const n=Math.max(1,Math.min(120,Number(e.target.value)||1));setMinutes(n);setRemaining(n*60);setRunning(false);endHandled.current=false}}/></label>
   <label style={label}>Períodos / sets<select style={input} value={periodCount} onChange={e=>{setPeriodCount(Number(e.target.value));setPeriod(1);setRunning(false);setRemaining(minutes*60);endHandled.current=false}}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
   <label style={{...label,display:"flex",alignItems:"center"}}><input type="checkbox" checked={autoNext} onChange={e=>setAutoNext(e.target.checked)}/> Avançar período automaticamente</label>
   <label style={{...label,display:"flex",alignItems:"center"}}><input type="checkbox" checked={sound} onChange={e=>setSound(e.target.checked)}/> Alerta sonoro</label>
  </div>
  <div style={{display:"grid",gridTemplateColumns:"1fr minmax(180px,1.2fr) 1fr",gap:10,alignItems:"center",background:"#102f4f",color:"white",borderRadius:16,padding:16}}>
   <div style={{textAlign:"center"}}><input aria-label="Nome equipe A" style={{...input,textAlign:"center",fontWeight:700}} value={teamA} onChange={e=>setTeamA(e.target.value)}/><strong style={{fontSize:64,display:"block",lineHeight:1.2}}>{scoreA}</strong><div style={{display:"flex",justifyContent:"center",gap:5,flexWrap:"wrap"}}>{(sport==="Basquetebol"?[1,2,3]:[1]).map(n=><button key={n} style={btn} onClick={()=>setScoreA(v=>v+n)}>+{n}</button>)}<button style={btn} onClick={()=>setScoreA(v=>Math.max(0,v-1))}>−1</button></div><small>Faltas: {foulsA} · Amarelos: {yellowA} · Vermelhos: {redA}</small></div>
   <div style={{textAlign:"center"}}><div style={{fontSize:12,letterSpacing:2}}>{sport.toUpperCase()}</div><strong style={{fontSize:clampSize(remaining),fontVariantNumeric:"tabular-nums",display:"block"}}>{fmt(remaining)}</strong><div>Período {period} de {periodCount}</div><div style={{display:"flex",gap:7,justifyContent:"center",flexWrap:"wrap",marginTop:12}}><button style={primary} disabled={remaining===0} onClick={()=>{endHandled.current=false;setRunning(v=>!v)}}>{running?"Pausar":"Iniciar / continuar"}</button><button style={btn} onClick={()=>{setRunning(false);setRemaining(minutes*60);setFinished(false);endHandled.current=false}}>Reiniciar período</button></div>{finished&&<strong style={{display:"block",marginTop:8,color:"#fde68a"}}>PARTIDA / SET ENCERRADO</strong>}</div>
   <div style={{textAlign:"center"}}><input aria-label="Nome equipe B" style={{...input,textAlign:"center",fontWeight:700}} value={teamB} onChange={e=>setTeamB(e.target.value)}/><strong style={{fontSize:64,display:"block",lineHeight:1.2}}>{scoreB}</strong><div style={{display:"flex",justifyContent:"center",gap:5,flexWrap:"wrap"}}>{(sport==="Basquetebol"?[1,2,3]:[1]).map(n=><button key={n} style={btn} onClick={()=>setScoreB(v=>v+n)}>+{n}</button>)}<button style={btn} onClick={()=>setScoreB(v=>Math.max(0,v-1))}>−1</button></div><small>Faltas: {foulsB} · Amarelos: {yellowB} · Vermelhos: {redB}</small></div>
  </div>
  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button style={btn} disabled={period===1} onClick={()=>changePeriod(period-1)}>← Período anterior</button><button style={btn} disabled={period===periodCount} onClick={()=>changePeriod(period+1)}>Próximo período →</button><button style={btn} onClick={resetMatch}>Zerar partida</button><button style={btn} onClick={()=>document.documentElement.requestFullscreen?.()}>Tela cheia</button></div>
  {card("Tempo técnico",<div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}><strong style={{fontSize:32,fontVariantNumeric:"tabular-nums"}}>{fmt(timeoutLeft)}</strong><label style={label}>Duração (segundos)<input style={input} type="number" min="1" value={timeoutLength} onChange={e=>{const n=Math.max(1,Number(e.target.value)||60);setTimeoutLength(n);setTimeoutLeft(n);setTimeoutRunning(false)}}/></label><button style={primary} disabled={!timeoutLeft} onClick={()=>setTimeoutRunning(v=>!v)}>{timeoutRunning?"Pausar":"Iniciar"}</button><button style={btn} onClick={()=>{setTimeoutRunning(false);setTimeoutLeft(timeoutLength)}}>Reiniciar</button></div>)}
  {card("Registrar ocorrência",<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:10}}><label style={label}>Ocorrência<select style={input} value={eventType} onChange={e=>setEventType(e.target.value)}>{["Gol/ponto","Falta","Cartão amarelo","Cartão vermelho","Exclusão de 2 minutos","Observação"].map(x=><option key={x}>{x}</option>)}</select></label><label style={label}>Equipe<select style={input} value={eventTeam} onChange={e=>setEventTeam(e.target.value as "A"|"B")}><option value="A">{teamA}</option><option value="B">{teamB}</option></select></label><label style={label}>Atleta / camisa<input style={input} value={athlete} onChange={e=>setAthlete(e.target.value)} placeholder="Nome ou número"/></label><label style={label}>Detalhe / pontos no basquete<input style={input} value={note} onChange={e=>setNote(e.target.value)} placeholder="Opcional"/></label><button style={primary} onClick={register}>Registrar</button></div>)}
  {card("Exclusões em andamento",exclusions.length?<div style={{display:"grid",gap:8}}>{exclusions.map(x=><div key={x.id} style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}><b>{teamName(x.team)}</b><span>{x.athlete}</span><strong style={{fontVariantNumeric:"tabular-nums"}}>{fmt(x.remaining)}</strong><button style={btn} onClick={()=>setExclusions(xs=>xs.filter(y=>y.id!==x.id))}>Encerrar exclusão</button></div>)}</div>:<p>Nenhuma exclusão ativa.</p>)}
  {sport==="Voleibol"&&card("Rotação · Voleibol",<div style={{display:"flex",gap:12,flexWrap:"wrap"}}><span>{teamA}: posição {rotationA||"inicial"} <button style={btn} onClick={()=>setRotationA(v=>v%6+1)}>Registrar rotação</button></span><span>{teamB}: posição {rotationB||"inicial"} <button style={btn} onClick={()=>setRotationB(v=>v%6+1)}>Registrar rotação</button></span></div>)}
  {card("Estatísticas por atleta",leaders.length?<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}><thead><tr>{["Equipe","Atleta","Gols/pontos","Faltas","Amarelos","Vermelhos"].map(x=><th key={x} style={{textAlign:"left",padding:7,borderBottom:"1px solid #cbd5e1"}}>{x}</th>)}</tr></thead><tbody>{leaders.map(x=><tr key={x.id}>{[teamName(x.team),x.athlete,x.goals,x.fouls,x.yellow,x.red].map((v,i)=><td key={i} style={{padding:7,borderBottom:"1px solid #e2e8f0"}}>{v}</td>)}</tr>)}</tbody></table></div>:<p>As estatísticas serão preenchidas conforme as ocorrências forem registradas.</p>)}
  {card("Histórico da partida",events.length?<div style={{display:"grid",gap:7,maxHeight:260,overflow:"auto"}}>{events.map(x=><div key={x.id} style={{borderBottom:"1px solid #e2e8f0",paddingBottom:6}}><b>{x.type}</b> · {teamName(x.team)} · {x.athlete} <small>· período {x.period} · {x.clock} · {x.at}</small>{x.note&&<div>{x.note}</div>}</div>)}</div>:<p>Nenhuma ocorrência registrada.</p>)}
  {card("Histórico dos períodos",history.length?<ol>{history.map((x,i)=><li key={i}>{x}</li>)}</ol>:<p>Os encerramentos e ocorrências aparecerão aqui.</p>)}
  <p style={{fontSize:12,color:"#64748b"}}>O cronômetro usa contagem regressiva por segundo. As exclusões são temporizadas independentemente. Regras e durações devem ser ajustadas conforme o regulamento da competição escolar.</p>
 </div>;
}
function clampSize(n:number){return n>=600?"clamp(38px,6vw,64px)":"clamp(38px,6vw,64px)"}
