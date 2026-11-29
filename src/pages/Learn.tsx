import { Link } from 'react-router-dom';
import { LEVELS, modulesOfLevel } from '../data/curriculum';
import { useProgress, isModuleUnlocked, moduleExamStatus } from '../store/progress';

export default function Learn() {
  const s = useProgress();
  return (
    <div className="page">
      <h1>Trilha de aprendizado</h1>
      <p className="muted">Cada módulo tem aulas (teoria + prática) e uma prova final com parte <b>teórica</b> (perguntas) e <b>prática</b> (jogar e resolver posições). Passar na prova libera o próximo módulo e eleva seu ELO.</p>
      {LEVELS.map((lv) => {
        const mods = modulesOfLevel(lv.id);
        const passed = mods.filter((m) => s.passedModules[m.id]).length;
        return (
          <section key={lv.id} className="level">
            <div className="level-head" style={{ borderColor: lv.color }}>
              <h2 className="mt0" style={{ color: lv.color }}>{lv.name}</h2>
              <div className="muted small">ELO {lv.eloRange[0]}–{lv.eloRange[1]} · {passed}/{mods.length} módulos</div>
              <div className="small">{lv.description}</div>
            </div>
            <div className="modules">
              {mods.map((m) => {
                const unlocked = isModuleUnlocked(s.passedModules, m.id);
                const done = !!s.passedModules[m.id];
                const lessonsDone = m.lessons.filter((l) => s.lessonsDone[l.id]).length;
                const ex = moduleExamStatus(s, m.id);
                const body = (
                  <>
                    <div className="module-icon">{unlocked ? m.icon : '🔒'}</div>
                    <div className="module-info">
                      <div className="module-title">{m.order}. {m.title}</div>
                      <div className="small muted">{m.subtitle}</div>
                      <div className="small">
                        <span className="tag">ELO {m.eloStart}→{m.eloEnd}</span>{' '}
                        {unlocked && <span className="tag">{lessonsDone}/{m.lessons.length} aulas</span>}{' '}
                        {unlocked && !done && (ex.theory || ex.practical > 0) && <span className="tag">prova {Number(ex.theory) + ex.practical}/{1 + ex.total}</span>}
                      </div>
                    </div>
                    <div className="module-state">{done ? <span className="badge ok">✓ Aprovado</span> : unlocked ? <span className="badge cur">Disponível</span> : <span className="badge">Bloqueado</span>}</div>
                  </>
                );
                return unlocked ? (
                  <Link key={m.id} to={`/modulo/${m.id}`} className={`module-card ${done ? 'done' : ''}`}>{body}</Link>
                ) : (
                  <div key={m.id} className="module-card locked">{body}</div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
