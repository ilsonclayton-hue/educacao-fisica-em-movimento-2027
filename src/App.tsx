import { useState } from "react";

type Section = "inicio" | "planejamento" | "atividades" | "turmas" | "diario" | "avaliacoes" | "placar";

const navigation: { id: Section; label: string; icon: string }[] = [
  { id: "inicio", label: "Visão geral", icon: "⌂" },
  { id: "planejamento", label: "Planejamento", icon: "▤" },
  { id: "atividades", label: "Banco de atividades", icon: "⚽" },
  { id: "turmas", label: "Escolas e turmas", icon: "♧" },
  { id: "diario", label: "Diário e frequência", icon: "☷" },
  { id: "avaliacoes", label: "Avaliações", icon: "◎" },
  { id: "placar", label: "Placar e cronômetro", icon: "◷" },
];

const sectionText: Record<Section, { title: string; subtitle: string }> = {
  inicio: { title: "Visão geral", subtitle: "Organize o ano letivo e acompanhe seu trabalho pedagógico." },
  planejamento: { title: "Planejamento", subtitle: "Estruture o planejamento anual, bimestral e as aulas." },
  atividades: { title: "Banco de atividades", subtitle: "Modalidades esportivas como eixo principal; propostas complementares como alternativas." },
  turmas: { title: "Escolas e turmas", subtitle: "Organize suas escolas, turmas e grupos de estudantes." },
  diario: { title: "Diário e frequência", subtitle: "Registre aulas realizadas, conteúdos e presença." },
  avaliacoes: { title: "Avaliações", subtitle: "Acompanhe a aprendizagem e a evolução dos estudantes." },
  placar: { title: "Placar e cronômetro", subtitle: "Ferramentas de apoio para jogos e atividades esportivas." },
};

function App() {
  const [active, setActive] = useState<Section>("inicio");
  const [year, setYear] = useState("2027");
  const current = sectionText[active];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">EF</div>
          <div><strong>Educação Física</strong><span>EM MOVIMENTO · 2027</span></div>
        </div>
        <div className="nav-caption">ESPAÇO DE TRABALHO</div>
        <nav aria-label="Navegação principal">
          {navigation.map((item) => (
            <button key={item.id} className={active === item.id ? "nav-item active" : "nav-item"} onClick={() => setActive(item.id)}>
              <span className="nav-icon">{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><span className="status-dot" /> Dados neste dispositivo</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Educação Física <span>/</span> {current.title}</div>
          <label className="year-select">Ano letivo
            <select value={year} onChange={(e) => setYear(e.target.value)}><option>2027</option><option>2028</option><option>2029</option></select>
          </label>
        </header>

        <section className="page">
          <div className="welcome-row">
            <div><div className="eyebrow">PLANEJAMENTO ESCOLAR</div><h1>{current.title}</h1><p>{current.subtitle}</p></div>
            <div className="year-pill">{year}</div>
          </div>

          {active === "inicio" ? (
            <>
              <div className="hero-card">
                <div className="hero-copy"><span className="hero-kicker">SEU ANO, SEU PLANEJAMENTO</span><h2>Ensinar, movimentar<br />e acompanhar.</h2><p>Um espaço para transformar o planejamento em experiências de aprendizagem.</p><button className="primary-button" onClick={() => setActive("planejamento")}>Começar planejamento <span>→</span></button></div>
                <div className="hero-art" aria-hidden="true"><div className="court court-one" /><div className="court court-two" /><div className="ball">●</div></div>
              </div>
              <div className="section-heading"><div><h2>Seu espaço pedagógico</h2><p>Acesse os módulos para organizar o trabalho.</p></div></div>
              <div className="module-grid">
                {navigation.slice(1).map((item, index) => <button className="module-card" key={item.id} onClick={() => setActive(item.id)}><span className="module-icon">{item.icon}</span><span className="module-number">0{index + 1}</span><strong>{item.label}</strong><small>Acessar módulo <span>↗</span></small></button>)}
              </div>
            </>
          ) : (
            <div className="empty-state"><div className="empty-icon">{navigation.find(n => n.id === active)?.icon}</div><h2>Módulo em construção</h2><p>Esta área será implementada em etapas, mantendo os dados e as decisões pedagógicas organizados.</p><button className="secondary-button" onClick={() => setActive("inicio")}>Voltar à visão geral</button></div>
          )}
          <footer>Educação Física em Movimento 2027 <span>•</span> Primeira versão em desenvolvimento</footer>
        </section>
      </main>
    </div>
  );
}

export default App;