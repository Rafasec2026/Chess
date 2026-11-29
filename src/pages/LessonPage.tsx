import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { moduleById } from '../data/curriculum';
import { useProgress, isModuleUnlocked } from '../store/progress';
import type { Step } from '../data/types';
import Markdown from '../components/Markdown';
import Board from '../components/Board';
import LinePlayer from '../components/LinePlayer';
import ExerciseBoard from '../components/ExerciseBoard';
import CollectBoard from '../components/CollectBoard';
import QuizCard from '../components/QuizCard';

function needsCompletion(s: Step) {
  return s.type === 'exercise' || s.type === 'collect' || s.type === 'quiz';
}

export default function LessonPage() {
  const { moduleId, lessonId } = useParams();
  const m = moduleById(moduleId ?? '');
  const lesson = m?.lessons.find((l) => l.id === lessonId);
  const s = useProgress();
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const [completed, setCompleted] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setI(0);
    setCompleted({});
    setFinished(false);
  }, [lessonId]);

  if (!m || !lesson) return <div className="page"><p>Aula não encontrada.</p></div>;
  if (!isModuleUnlocked(s.passedModules, m.id)) return <div className="page"><p>🔒 Módulo bloqueado.</p></div>;

  const step = lesson.steps[i];
  const canNext = !needsCompletion(step) || completed[i];
  const li = m.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = m.lessons[li + 1];
  const markDone = () => setCompleted((c) => ({ ...c, [i]: true }));

  const next = () => {
    if (i < lesson.steps.length - 1) setI(i + 1);
    else {
      s.completeLesson(lesson.id);
      setFinished(true);
    }
  };

  if (finished)
    return (
      <div className="page narrow">
        <div className="card center">
          <div className="big-emoji">🎉</div>
          <h2>Aula concluída: {lesson.title}</h2>
          <div className="row gap wrap center-row">
            {nextLesson ? (
              <button className="btn primary" onClick={() => navigate(`/modulo/${m.id}/aula/${nextLesson.id}`)}>Próxima aula: {nextLesson.title} ▶</button>
            ) : (
              <Link className="btn primary" to={`/modulo/${m.id}`}>📝 Ir para a prova do módulo</Link>
            )}
            <Link className="btn ghost" to={`/modulo/${m.id}`}>Voltar ao módulo</Link>
          </div>
        </div>
      </div>
    );

  return (
    <div className="page lesson">
      <div className="lesson-top">
        <Link to={`/modulo/${m.id}`} className="back">← {m.title}</Link>
        <div className="lesson-name">{lesson.title}</div>
        <div className="steps-progress">
          {lesson.steps.map((_, k) => (
            <span key={k} className={`sp ${k < i ? 'done' : k === i ? 'cur' : ''}`} />
          ))}
        </div>
      </div>

      <div className="card step" key={`${lesson.id}-${i}`}>
        {'title' in step && step.title && <h2 className="mt0">{step.title}</h2>}
        {step.type === 'text' && <Markdown text={step.body} />}
        {step.type === 'diagram' && (
          <div className="diagram">
            <div className="diagram-board">
              <Board id={`d-${i}`} fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />
            </div>
            <Markdown text={step.body} />
          </div>
        )}
        {step.type === 'line' && (
          <div className="diagram">
            <div className="diagram-board">
              <LinePlayer fen={step.fen} moves={step.moves} comments={step.comments} orientation={step.orientation} />
            </div>
            <Markdown text={step.body} />
          </div>
        )}
        {step.type === 'exercise' && (
          <ExerciseBoard
            id={`${lesson.id}-${i}`}
            fen={step.fen}
            solution={step.solution}
            prompt={step.prompt}
            hint={step.hint}
            explanation={step.explanation}
            acceptAnyMate={step.acceptAnyMate}
            alternatives={step.alternatives}
            mode="lesson"
            onDone={() => markDone()}
          />
        )}
        {step.type === 'collect' && (
          <>
            <Markdown text={step.body} />
            <CollectBoard fen={step.fen} maxMoves={step.maxMoves} onDone={() => markDone()} />
          </>
        )}
        {step.type === 'quiz' && <QuizCard q={step} onAnswered={() => markDone()} />}
      </div>

      <div className="lesson-nav">
        <button className="btn ghost" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>◀ Anterior</button>
        <span className="small muted">{i + 1}/{lesson.steps.length}</span>
        <button className="btn primary" onClick={next} disabled={!canNext}>
          {i === lesson.steps.length - 1 ? 'Concluir aula ✓' : 'Próximo ▶'}
        </button>
      </div>
      {!canNext && <div className="small muted center">Complete a atividade para avançar.</div>}
    </div>
  );
}
