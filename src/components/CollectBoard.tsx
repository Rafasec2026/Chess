import { useEffect, useMemo, useState } from 'react';
import Board from './Board';
import { makeGame, tryMove, setTurn } from '../lib/chess';
import { sound, playMoveSound } from '../lib/sound';

/** Minijogo: capture todas as peças pretas; elas não se movem. */
export default function CollectBoard({ fen, maxMoves, onDone }: { fen: string; maxMoves?: number; onDone: (ok: boolean) => void }) {
  const [pos, setPos] = useState(fen);
  const [moves, setMoves] = useState(0);
  const [last, setLast] = useState<[string, string] | null>(null);
  const [state, setState] = useState<'playing' | 'won' | 'lost'>('playing');

  useEffect(() => {
    setPos(fen);
    setMoves(0);
    setLast(null);
    setState('playing');
  }, [fen]);

  const remaining = useMemo(() => {
    const g = makeGame(pos);
    return g.board().flat().filter((p) => p && p.color === 'b' && p.type !== 'k').length;
  }, [pos]);

  const onMove = (from: string, to: string, promotion?: string) => {
    if (state !== 'playing') return false;
    const g = makeGame(pos);
    const m = tryMove(g, from + to + (promotion ?? ''));
    if (!m) return false;
    playMoveSound(m.san);
    const next = setTurn(g.fen(), 'w');
    const n = moves + 1;
    setPos(next);
    setMoves(n);
    setLast([m.from, m.to]);
    const left = makeGame(next).board().flat().filter((p) => p && p.color === 'b' && p.type !== 'k').length;
    if (left === 0) {
      setState('won');
      sound.success();
      onDone(true);
    } else if (maxMoves && n >= maxMoves) {
      setState('lost');
      sound.fail();
    }
    return true;
  };

  return (
    <div className="exercise">
      <div className="exercise-board">
        <Board id="collect" fen={pos} movable={state === 'playing' ? 'w' : false} onMove={onMove} lastMove={last} showCheck={false} />
      </div>
      <div className="exercise-side">
        <div className={`ex-status ${state === 'won' ? 'ex-solved' : state === 'lost' ? 'ex-failed' : 'ex-playing'}`}>
          {state === 'playing' && `Peças restantes: ${remaining} · Lances: ${moves}${maxMoves ? `/${maxMoves}` : ''}`}
          {state === 'won' && `✓ Muito bem! Tudo capturado em ${moves} lances.`}
          {state === 'lost' && '✗ Acabaram os lances. Tente um caminho mais curto!'}
        </div>
        {state !== 'playing' && (
          <button className="btn ghost small" onClick={() => { setPos(fen); setMoves(0); setLast(null); setState('playing'); }}>↺ Jogar de novo</button>
        )}
      </div>
    </div>
  );
}
