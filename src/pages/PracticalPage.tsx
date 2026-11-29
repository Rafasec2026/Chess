import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { moduleById } from '../data/curriculum';
import { useProgress, isModuleUnlocked, moduleExamStatus } from '../store/progress';
import GameScreen from '../components/GameScreen';
import ExerciseBoard from '../components/ExerciseBoard';
import { botForElo } from '../data/bots';
import type { PuzzleChallenge, GameChallenge } from '../data/types';

export default function PracticalPage() {
  const { moduleId, challengeId } = useParams();
  const m = moduleById(moduleId ?? '');
  const c = m?.exam.practical.find((x) => x.id === challengeId);
  const s = useProgress();
  if (!m || !c) return <div className="page"><p>Prova não encontrada.</p></div>;
  if (!isModuleUnlocked(s.passedModules, m.id)) return <div className="page"><p>🔒 Módulo bloqueado.</p></div>;
  return (
    <div className="page">
      <Link to={`/modulo/${m.id}`} className="back">← {m.title}</Link>
      {c.type === 'game' ? <GameChallengeView moduleId={m.id} c={c} /> : <PuzzleChallengeView moduleId={m.id} c={c} />}
    </div>
  );
}

function GameChallengeView({ moduleId, c }: { moduleId: string; c: GameChallenge }) {
  const record = useProgress((s) => s.recordPractical);
  const [round, setRound] = useState(0);
  const color = useMemo(() => (c.userColor === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : c.userColor), [c.userColor, round]);
  const bot = botForElo(c.botElo);
  return (
    <>
      <h1 className="mt0">♟ {c.title}</h1>
      <p className="muted">{c.description}</p>
      <GameScreen
        key={round}
        config={{
          mode: 'exam',
          bot: { id: bot.id, name: `${bot.name}`, elo: c.botElo, avatar: bot.avatar },
          userColor: color,
          startFen: c.fen,
          goal: c.goal,
          maxMoves: c.maxMoves,
          exam: { moduleId, challengeId: c.id },
          title: c.title,
        }}
        onFinished={(e) => {
          if (e.passed) record(moduleId, c.id);
        }}
        onRestart={() => setRound((r) => r + 1)}
      />
    </>
  );
}

function PuzzleChallengeView({ moduleId, c }: { moduleId: string; c: PuzzleChallenge }) {
  const record = useProgress((s) => s.recordPractical);
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [showResult, setShowResult] = useState(false);
  const done = showResult && results.length === c.puzzles.length;
  const score = results.filter(Boolean).length;
  const passed = score >= c.required;
  const status = moduleExamStatus(useProgress.getState(), moduleId);

  const onDone = (ok: boolean) => {
    const r = [...results, ok];
    setResults(r);
    if (r.length === c.puzzles.length && r.filter(Boolean).length >= c.required) record(moduleId, c.id);
  };

  if (done)
    return (
      <div className={`card center ${passed ? 'highlight' : ''}`}>
        <div className="big-emoji">{passed ? '🏅' : '🧩'}</div>
        <h2>{passed ? 'Prova prática aprovada!' : 'Não foi dessa vez'}</h2>
        <p>Você resolveu {score} de {c.puzzles.length} (mínimo {c.required}).</p>
        {passed && status.complete && <p className="pos">Módulo concluído! 🎉</p>}
        <div className="row gap wrap center-row">
          <Link className="btn primary" to={`/modulo/${moduleId}`}>Voltar ao módulo</Link>
          <button className="btn ghost" onClick={() => { setRound(round + 1); setI(0); setResults([]); setShowResult(false); }}>Tentar de novo</button>
        </div>
      </div>
    );

  const p = c.puzzles[i];
  return (
    <>
      <h1 className="mt0">🧩 {c.title}</h1>
      <p className="muted">{c.description} Nesta prova não há dicas: um lance errado conta como erro.</p>
      <div className="steps-progress">
        {c.puzzles.map((_, k) => (
          <span key={k} className={`sp ${k < results.length ? (results[k] ? 'done' : 'bad') : k === i ? 'cur' : ''}`} />
        ))}
      </div>
      <div className="card">
        <div className="small muted">Posição {i + 1} de {c.puzzles.length}</div>
        <ExerciseBoard
          id={`${c.id}-${round}-${i}`}
          fen={p.fen}
          solution={p.solution}
          prompt={p.prompt}
          explanation={p.explanation}
          acceptAnyMate={p.acceptAnyMate}
          alternatives={p.alternatives}
          mode="exam"
          onDone={onDone}
        />
        {results.length > i && (
          <div className="row mt">
            <button className="btn primary" onClick={() => (i + 1 < c.puzzles.length ? setI(i + 1) : setShowResult(true))}>{i + 1 < c.puzzles.length ? 'Próxima posição ▶' : 'Ver resultado'}</button>
          </div>
        )}
      </div>
    </>
  );
}
