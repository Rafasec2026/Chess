import { Link, useParams } from 'react-router-dom';
import { moduleById, levelById, MODULES } from '../data/curriculum';
import { useProgress, isModuleUnlocked, moduleExamStatus } from '../store/progress';

export default function ModulePage() {
  const { moduleId } = useParams();
  const m = moduleById(moduleId ?? '');
  const s = useProgress();
  if (!m) return <div className="page"><p>Módulo não encontrado.</p></div>;
  const unlocked = isModuleUnlocked(s.passedModules, m.id);
  const ex = moduleExamStatus(s, m.id);
  const theory = s.theoryResults[m.id];
  const passed = !!s.passedModules[m.id];
  const idx = MODULES.findIndex((x) => x.id === m.id);
  const next = MODULES[idx + 1];
  const lessonsDone = m.lessons.filter((l) => s.lessonsDone[l.id]).length;

  if (!unlocked)
    return (
      <div className="page">
        <h1>🔒 {m.title}</h1>
        <p>Passe na prova do módulo anterior para desbloquear.</p>
        <Link className="btn" to="/aprender">Voltar</Link>
      </div>
    );

  return (
    <div className="page">
      <Link to="/aprender" className="back">← Trilha</Link>
      <div className="module-header card">
        <span className="module-icon big">{m.icon}</span>
        <div>
          <div className="small muted">{levelById(m.level).name} · Módulo {m.order}</div>
          <h1 className="mt0">{m.title}</h1>
          <div className="muted">{m.subtitle}</div>
          <div className="small mt">Aprovação na prova: ELO sobe para <b>{m.eloEnd}</b>{next ? <> e libera <b>{next.title}</b></> : ' — o topo!'}.</div>
        </div>
        {passed && <span className="badge ok big">✓ Aprovado</span>}
      </div>

      <h2>Aulas <span className="small muted">({lessonsDone}/{m.lessons.length})</span></h2>
      <div className="lessons">
        {m.lessons.map((l, i) => (
          <Link key={l.id} to={`/modulo/${m.id}/aula/${l.id}`} className={`lesson-card ${s.lessonsDone[l.id] ? 'done' : ''}`}>
            <div className="lesson-num">{s.lessonsDone[l.id] ? '✓' : i + 1}</div>
            <div>
              <div className="lesson-title">{l.title}</div>
              <div className="small muted">{l.summary}</div>
            </div>
          </Link>
        ))}
      </div>

      <h2>Prova do módulo</h2>
      {lessonsDone < m.lessons.length && !passed && (
        <div className="notice">Recomendado: conclua as aulas antes da prova. Mas, se já domina o assunto, pode tentar direto!</div>
      )}
      <div className="exam-grid">
        <div className={`card exam-card ${ex.theory ? 'done' : ''}`}>
          <h3 className="mt0">📝 Prova teórica</h3>
          <p className="small">{m.exam.theory.count} perguntas sorteadas. Aprovação: {m.exam.theory.passPct}% de acertos.</p>
          {theory && <p className="small">Melhor resultado: <b>{theory.best}%</b> ({theory.attempts} tentativa{theory.attempts > 1 ? 's' : ''})</p>}
          <Link className={`btn ${ex.theory ? 'ghost' : 'primary'}`} to={`/modulo/${m.id}/prova/teorica`}>{ex.theory ? 'Refazer' : 'Iniciar prova teórica'}</Link>
        </div>
        {m.exam.practical.map((c) => {
          const ok = !!s.practicalPassed[`${m.id}/${c.id}`];
          return (
            <div key={c.id} className={`card exam-card ${ok ? 'done' : ''}`}>
              <h3 className="mt0">{c.type === 'game' ? '♟ Prova prática: ' : '🧩 Prova prática: '}{c.title}</h3>
              <p className="small">{c.description}</p>
              {c.type === 'game' && <p className="small muted">Adversário: ELO {c.botElo}{c.maxMoves ? ` · até ${c.maxMoves} lances` : ''}</p>}
              {ok && <p className="small pos">✓ Aprovado</p>}
              <Link className={`btn ${ok ? 'ghost' : 'primary'}`} to={`/modulo/${m.id}/prova/pratica/${c.id}`}>{ok ? 'Jogar de novo' : 'Iniciar'}</Link>
            </div>
          );
        })}
      </div>
      {passed && next && (
        <div className="card highlight mt">
          <b>Módulo concluído!</b> Próximo: <Link to={`/modulo/${next.id}`}>{next.title}</Link>
        </div>
      )}
    </div>
  );
}
