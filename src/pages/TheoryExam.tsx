import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { moduleById } from '../data/curriculum';
import { useProgress, isModuleUnlocked, moduleExamStatus } from '../store/progress';
import Board from '../components/Board';
import type { Question } from '../data/types';
import { sound } from '../lib/sound';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Embaralha as opções mantendo o índice da correta. */
function prepare(q: Question): Question {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export default function TheoryExam() {
  const { moduleId } = useParams();
  const m = moduleById(moduleId ?? '');
  const s = useProgress();
  const [attempt, setAttempt] = useState(0);
  const questions = useMemo(() => (m ? shuffle(m.exam.theory.questions).slice(0, m.exam.theory.count).map(prepare) : []), [m, attempt]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  if (!m) return <div className="page"><p>Módulo não encontrado.</p></div>;
  if (!isModuleUnlocked(s.passedModules, m.id)) return <div className="page"><p>🔒 Módulo bloqueado.</p></div>;

  const q = questions[i];
  const total = questions.length;
  const correct = questions.filter((qq, k) => answers[k] === qq.answer).length;
  const pct = Math.round((correct / total) * 100);
  const passed = pct >= m.exam.theory.passPct;

  const submit = () => {
    setSubmitted(true);
    s.recordTheory(m.id, pct, passed);
    if (passed) sound.success();
    else sound.fail();
  };
  const restart = () => {
    setAttempt((a) => a + 1);
    setAnswers({});
    setI(0);
    setSubmitted(false);
  };

  if (submitted) {
    const st = moduleExamStatus(useProgress.getState(), m.id);
    return (
      <div className="page narrow">
        <div className={`card center ${passed ? 'highlight' : ''}`}>
          <div className="big-emoji">{passed ? '🎓' : '📚'}</div>
          <h2>{passed ? 'Aprovado na prova teórica!' : 'Ainda não foi dessa vez'}</h2>
          <p>Você acertou <b>{correct}</b> de {total} ({pct}%). Mínimo: {m.exam.theory.passPct}%.</p>
          {passed && !st.complete && <p className="small">Agora complete a(s) prova(s) prática(s) para concluir o módulo.</p>}
          {passed && st.complete && <p className="small pos">Módulo concluído! Seu ELO subiu para pelo menos {m.eloEnd}.</p>}
          <div className="row gap wrap center-row">
            <Link className="btn primary" to={`/modulo/${m.id}`}>Voltar ao módulo</Link>
            <button className="btn ghost" onClick={restart}>Refazer (novas perguntas)</button>
          </div>
        </div>
        <h3>Correção</h3>
        {questions.map((qq, k) => (
          <div key={qq.id} className={`card review ${answers[k] === qq.answer ? 'right' : 'wrong'}`}>
            <div className="quiz-q">{k + 1}. {qq.text}</div>
            <div className="small">Sua resposta: {answers[k] !== undefined ? qq.options[answers[k]] : '—'} {answers[k] === qq.answer ? '✓' : '✗'}</div>
            {answers[k] !== qq.answer && <div className="small">Correta: <b>{qq.options[qq.answer]}</b></div>}
            <div className="small muted">{qq.explanation}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="page narrow">
      <Link to={`/modulo/${m.id}`} className="back">← {m.title}</Link>
      <h1>📝 Prova teórica</h1>
      <div className="steps-progress">
        {questions.map((_, k) => (
          <span key={k} className={`sp ${answers[k] !== undefined ? 'done' : ''} ${k === i ? 'cur' : ''}`} onClick={() => setI(k)} />
        ))}
      </div>
      <div className="card quiz" key={q.id + attempt}>
        {q.fen && (
          <div className="quiz-board">
            <Board id="exam-q" fen={q.fen} arrows={q.arrows} orientation={q.fen.split(' ')[1] === 'b' ? 'black' : 'white'} />
          </div>
        )}
        <div className="quiz-body">
          <div className="small muted">Pergunta {i + 1} de {total}</div>
          <div className="quiz-q">{q.text}</div>
          <div className="quiz-options">
            {q.options.map((o, k) => (
              <button key={k} className={`quiz-opt ${answers[i] === k ? 'selected' : ''}`} onClick={() => setAnswers((a) => ({ ...a, [i]: k }))}>
                {o}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="lesson-nav">
        <button className="btn ghost" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>◀ Anterior</button>
        {i < total - 1 ? (
          <button className="btn primary" onClick={() => setI(i + 1)} disabled={answers[i] === undefined}>Próxima ▶</button>
        ) : (
          <button className="btn primary" onClick={submit} disabled={Object.keys(answers).length < total}>Entregar prova ✓</button>
        )}
      </div>
    </div>
  );
}
