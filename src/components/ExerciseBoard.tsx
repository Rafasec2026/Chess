import { useEffect, useMemo, useRef, useState } from 'react';
import Board from './Board';
import { makeGame, tryMove, uciToObj, uciLineToSan, formatSan, type Color } from '../lib/chess';
import { playMoveSound, sound } from '../lib/sound';
import { useProgress } from '../store/progress';
import Markdown from './Markdown';

export interface ExerciseBoardProps {
  fen: string;
  /** lance do adversário jogado automaticamente antes do aluno (formato dos puzzles) */
  setupMove?: string;
  solution: string[];
  prompt?: string;
  hint?: string;
  explanation?: string;
  acceptAnyMate?: boolean;
  alternatives?: string[];
  /** lesson: pode tentar de novo; exam/training: errou uma vez, falhou */
  mode: 'lesson' | 'exam' | 'training';
  onDone: (success: boolean) => void;
  id?: string;
}

type Status = 'setup' | 'playing' | 'wrong' | 'solved' | 'failed';

export default function ExerciseBoard(p: ExerciseBoardProps) {
  const notation = useProgress((s) => s.settings.notation);
  const [fen, setFen] = useState(p.fen);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<Status>(p.setupMove ? 'setup' : 'playing');
  const [lastMove, setLastMove] = useState<[string, string] | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const timers = useRef<number[]>([]);
  const doneRef = useRef(false);

  const userColor: Color = useMemo(() => {
    const g = makeGame(p.fen);
    return p.setupMove ? (g.turn() === 'w' ? 'b' : 'w') : g.turn();
  }, [p.fen, p.setupMove]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // reinicia quando o exercício muda
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    doneRef.current = false;
    setFen(p.fen);
    setIdx(0);
    setLastMove(null);
    setShowHint(false);
    setMistakes(0);
    setRevealed(false);
    if (p.setupMove) {
      setStatus('setup');
      later(() => {
        const g = makeGame(p.fen);
        const m = tryMove(g, p.setupMove!);
        if (m) {
          playMoveSound(m.san);
          setFen(g.fen());
          setLastMove([m.from, m.to]);
        }
        setStatus('playing');
      }, 650);
    } else setStatus('playing');
    return () => timers.current.forEach(clearTimeout);
  }, [p.fen, p.setupMove, p.id]);

  const finish = (success: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (success) sound.success();
    p.onDone(success);
  };

  const onMove = (from: string, to: string, promotion?: string): boolean => {
    if (status !== 'playing') return false;
    const g = makeGame(fen);
    const uci = from + to + (promotion ?? '');
    const expected = p.solution[idx];
    const m = tryMove(g, uci);
    if (!m) return false;
    const isExpected =
      uci === expected ||
      (expected && expected.length === 4 && promotion === 'q' && uci.slice(0, 4) === expected) ||
      (idx === 0 && p.alternatives?.includes(uci)) ||
      ((p.acceptAnyMate ?? true) && g.isCheckmate());
    playMoveSound(m.san);
    setFen(g.fen());
    setLastMove([m.from, m.to]);
    if (isExpected) {
      const nextIdx = idx + 1;
      if (g.isCheckmate() || nextIdx >= p.solution.length) {
        setStatus('solved');
        finish(mistakes === 0 || p.mode === 'lesson');
        return true;
      }
      // resposta do adversário
      setStatus('setup');
      later(() => {
        const reply = p.solution[nextIdx];
        const m2 = tryMove(g, reply);
        if (m2) {
          playMoveSound(m2.san);
          setFen(g.fen());
          setLastMove([m2.from, m2.to]);
        }
        setIdx(nextIdx + 1);
        if (nextIdx + 1 >= p.solution.length) {
          setStatus('solved');
          finish(mistakes === 0 || p.mode === 'lesson');
        } else setStatus('playing');
      }, 450);
      return true;
    }
    // errado
    sound.fail();
    setMistakes((x) => x + 1);
    setStatus('wrong');
    const prevFen = fen;
    later(() => {
      setFen(prevFen);
      setLastMove(null);
      if (p.mode === 'lesson') setStatus('playing');
      else {
        setStatus('failed');
        finish(false);
      }
    }, 700);
    return true;
  };

  const reveal = () => {
    setRevealed(true);
    if (p.mode !== 'lesson') {
      setStatus('failed');
      finish(false);
    }
  };

  const solutionSan = useMemo(() => {
    const g = makeGame(p.fen);
    if (p.setupMove) tryMove(g, p.setupMove);
    const sans = uciLineToSan(g.fen(), p.solution);
    return sans.map((s, i) => formatSan(s, notation, i % 2 === 0 ? userColor : userColor === 'w' ? 'b' : 'w')).join(' ');
  }, [p.fen, p.setupMove, p.solution, notation, userColor]);

  const hintSquare = p.solution[idx] ? uciToObj(p.solution[idx]).from : null;
  const showSolutionArrow = (revealed || status === 'failed') && p.solution[idx];

  return (
    <div className="exercise">
      <div className="exercise-board">
        <Board
          id={`ex-${p.id ?? 'x'}`}
          fen={fen}
          orientation={userColor === 'w' ? 'white' : 'black'}
          movable={status === 'playing' ? userColor : false}
          onMove={onMove}
          lastMove={lastMove}
          highlights={showHint && hintSquare ? [hintSquare] : []}
          arrows={showSolutionArrow ? [[uciToObj(p.solution[idx]).from, uciToObj(p.solution[idx]).to, 'green']] : []}
        />
      </div>
      <div className="exercise-side">
        <div className={`ex-status ex-${status}`}>
          {status === 'setup' && 'Observe o lance do adversário…'}
          {status === 'playing' && (
            <>
              <span className={`turn-dot ${userColor}`} /> {p.prompt ?? `Sua vez: jogue com as ${userColor === 'w' ? 'brancas' : 'pretas'}.`}
            </>
          )}
          {status === 'wrong' && '✗ Não é esse o lance.'}
          {status === 'solved' && '✓ Correto!'}
          {status === 'failed' && '✗ Não foi dessa vez.'}
        </div>
        {status === 'playing' && mistakes > 0 && p.mode === 'lesson' && <div className="muted small">Tente novamente. Pense em xeques, capturas e ameaças.</div>}
        {(status === 'solved' || status === 'failed' || revealed) && (
          <div className="ex-explanation">
            <div className="small muted">Solução: {solutionSan}</div>
            {p.explanation && <Markdown text={p.explanation} />}
          </div>
        )}
        {status === 'playing' && (
          <div className="row gap">
            {p.mode !== 'exam' && (p.hint || hintSquare) && !showHint && (
              <button className="btn ghost small" onClick={() => setShowHint(true)}>💡 Dica</button>
            )}
            {p.mode !== 'exam' && mistakes > 0 && !revealed && (
              <button className="btn ghost small" onClick={reveal}>Ver solução</button>
            )}
          </div>
        )}
        {showHint && p.hint && status === 'playing' && <div className="hint">💡 {p.hint}</div>}
      </div>
    </div>
  );
}
