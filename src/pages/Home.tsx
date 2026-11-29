import { Link } from 'react-router-dom';
import { useProgress, currentModuleIndex, boundsFor, moduleExamStatus } from '../store/progress';
import { titleFor, nextTitle, ELO_MAX } from '../lib/elo';
import { MODULES, levelById } from '../data/curriculum';
import { BOTS, UNLOCK_MARGIN } from '../data/bots';
import EloChart from '../components/EloChart';

export default function Home() {
  const s = useProgress();
  const t = titleFor(s.elo);
  const nt = nextTitle(s.elo);
  const b = boundsFor(s.passedModules);
  const mi = currentModuleIndex(s.passedModules);
  const mod = MODULES[mi];
  const allPassed = MODULES.every((m) => s.passedModules[m.id]);
  const nextLesson = mod?.lessons.find((l) => !s.lessonsDone[l.id]);
  const exam = mod ? moduleExamStatus(s, mod.id) : null;
  const pct = nt ? Math.round(((s.elo - t.min) / (nt.min - t.min)) * 100) : 100;
  const rated = s.games.filter((g) => g.mode === 'rated');
  const w = rated.filter((g) => g.userScore === 1).length;
  const d = rated.filter((g) => g.userScore === 0.5).length;
  const l = rated.filter((g) => g.userScore === 0).length;
  const lessonsTotal = MODULES.reduce((a, m) => a + m.lessons.length, 0);
  const lessonsDone = Object.keys(s.lessonsDone).length;
  const recBot = [...BOTS].filter((x) => x.elo <= s.elo + UNLOCK_MARGIN).sort((a, c) => Math.abs(a.elo - s.elo - 50) - Math.abs(c.elo - s.elo - 50))[0];
  const atCeiling = s.elo >= b.ceiling && b.ceiling < ELO_MAX;

  return (
    <div className="page">
      <section className="hero card" style={{ borderColor: t.color }}>
        <div className="hero-left">
          <div className="hero-label">Seu ELO</div>
          <div className="hero-elo" style={{ color: t.color }}>{s.elo}</div>
          <div className="hero-title">{t.name}</div>
          {nt && (
            <div className="progress-wrap" title={`Próximo título: ${nt.name} (${nt.min})`}>
              <div className="progress"><div className="progress-bar" style={{ width: `${pct}%`, background: t.color }} /></div>
              <div className="small muted">Próximo título: <b>{nt.name}</b> em {nt.min}</div>
            </div>
          )}
          <div className="small muted mt">
            Piso: {b.floor} · Teto atual: {b.ceiling} · Recorde: {s.peakElo}
          </div>
          {atCeiling && mod && (
            <div className="notice mt">🔒 Você chegou ao teto do módulo atual. Passe na prova de <b>{mod.title}</b> para continuar subindo.</div>
          )}
        </div>
        <div className="hero-right">
          <EloChart history={s.eloHistory} />
        </div>
      </section>

      {allPassed ? (
        <section className="card highlight">
          <h2>👑 Você dominou todo o currículo!</h2>
          <p>Continue jogando embates contra os bots mais fortes e treinando táticas para manter seu nível.</p>
        </section>
      ) : (
        mod && (
          <section className="card continue">
            <div className="continue-head">
              <span className="module-icon big">{mod.icon}</span>
              <div>
                <div className="small muted">{levelById(mod.level).name} · Módulo {mod.order} · {mod.eloStart}→{mod.eloEnd}</div>
                <h2 className="mt0">{mod.title}</h2>
                <div className="muted">{mod.subtitle}</div>
              </div>
            </div>
            <div className="row gap wrap mt">
              {nextLesson ? (
                <Link className="btn primary" to={`/modulo/${mod.id}/aula/${nextLesson.id}`}>▶ Continuar: {nextLesson.title}</Link>
              ) : (
                <Link className="btn primary" to={`/modulo/${mod.id}`}>📝 Fazer a prova do módulo</Link>
              )}
              <Link className="btn ghost" to={`/modulo/${mod.id}`}>Ver módulo</Link>
            </div>
            {exam && (
              <div className="small muted mt">
                Prova: teórica {exam.theory ? '✓' : '—'} · prática {exam.practical}/{exam.total}
              </div>
            )}
          </section>
        )
      )}

      <section className="grid3">
        {recBot && (
          <Link to={`/jogar?bot=${recBot.id}&mode=rated`} className="card action">
            <div className="action-icon">{recBot.avatar}</div>
            <div>
              <div className="action-title">Embate recomendado</div>
              <div className="small muted">{recBot.name} ({recBot.elo}) — vale ELO</div>
            </div>
          </Link>
        )}
        <Link to="/treino" className="card action">
          <div className="action-icon">🧩</div>
          <div>
            <div className="action-title">Treino tático</div>
            <div className="small muted">Rating de puzzles: {s.puzzle.rating}</div>
          </div>
        </Link>
        <Link to="/analise/importar" className="card action">
          <div className="action-icon">🔍</div>
          <div>
            <div className="action-title">Analisar uma partida</div>
            <div className="small muted">Cole um PGN e veja cada lance avaliado</div>
          </div>
        </Link>
      </section>

      <section className="card">
        <h3 className="mt0">Seu progresso</h3>
        <div className="stats">
          <div className="stat"><div className="stat-v">{Object.keys(s.passedModules).length}/{MODULES.length}</div><div className="stat-l">módulos aprovados</div></div>
          <div className="stat"><div className="stat-v">{lessonsDone}/{lessonsTotal}</div><div className="stat-l">aulas concluídas</div></div>
          <div className="stat"><div className="stat-v">{w}/{d}/{l}</div><div className="stat-l">V/E/D valendo ELO</div></div>
          <div className="stat"><div className="stat-v">{s.puzzle.solved}</div><div className="stat-l">puzzles resolvidos</div></div>
        </div>
      </section>
    </div>
  );
}
