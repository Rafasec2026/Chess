import { useMemo, useState } from 'react';
import Board from './Board';
import { makeGame, formatSan, START_FEN } from '../lib/chess';
import { useProgress } from '../store/progress';
import Markdown from './Markdown';

/** Reproduz uma sequência de lances com comentários. */
export default function LinePlayer({ fen = START_FEN, moves, comments = {}, orientation = 'white', onEnd }: {
  fen?: string;
  moves: string[];
  comments?: Record<number, string>;
  orientation?: 'white' | 'black';
  onEnd?: () => void;
}) {
  const notation = useProgress((s) => s.settings.notation);
  const [i, setI] = useState(-1); // -1 = posição inicial
  const frames = useMemo(() => {
    const g = makeGame(fen);
    const out: { fen: string; san: string; from: string; to: string; color: 'w' | 'b' }[] = [];
    for (const mv of moves) {
      const color = g.turn();
      try {
        const m = g.move(mv);
        out.push({ fen: g.fen(), san: m.san, from: m.from, to: m.to, color });
      } catch {
        break;
      }
    }
    return out;
  }, [fen, moves]);
  const cur = i >= 0 ? frames[i] : null;
  const startNo = parseInt(fen.split(' ')[5] || '1', 10);
  const startColor = fen.split(' ')[1] as 'w' | 'b';

  const go = (n: number) => {
    const v = Math.max(-1, Math.min(frames.length - 1, n));
    setI(v);
    if (v === frames.length - 1) onEnd?.();
  };

  return (
    <div className="lineplayer">
      <Board id="line" fen={cur ? cur.fen : fen} orientation={orientation} lastMove={cur ? [cur.from, cur.to] : null} />
      <div className="lp-controls">
        <button className="btn ghost" onClick={() => go(-1)} aria-label="Início">⏮</button>
        <button className="btn ghost" onClick={() => go(i - 1)} aria-label="Anterior">◀</button>
        <button className="btn primary" onClick={() => go(i + 1)} disabled={i >= frames.length - 1}>Próximo lance ▶</button>
        <button className="btn ghost" onClick={() => go(frames.length - 1)} aria-label="Fim">⏭</button>
      </div>
      <div className="lp-moves">
        {frames.map((f, k) => {
          const ply = k + (startColor === 'b' ? 1 : 0);
          const no = startNo + Math.floor(ply / 2);
          const prefix = f.color === 'w' ? `${no}.` : k === 0 ? `${no}...` : '';
          return (
            <button key={k} className={`lp-move ${k === i ? 'active' : ''}`} onClick={() => go(k)}>
              {prefix}
              {formatSan(f.san, notation, f.color)}
            </button>
          );
        })}
      </div>
      {i >= 0 && comments[i] && (
        <div className="lp-comment">
          <Markdown text={comments[i]} />
        </div>
      )}
    </div>
  );
}
