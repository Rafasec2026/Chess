import type { Score } from '../engine/engine';
import { formatScore } from '../engine/engine';
import { evalToBar } from '../lib/analysis';

export default function EvalBar({ score, orientation = 'white' }: { score?: Score; orientation?: 'white' | 'black' }) {
  const w = evalToBar(score);
  const pct = Math.round(w * 1000) / 10;
  const label = score ? formatScore(score) : '';
  return (
    <div className={`evalbar ${orientation === 'black' ? 'flip' : ''}`} title={label}>
      <div className="evalbar-white" style={{ height: `${pct}%` }} />
      <span className={`evalbar-label ${w >= 0.5 ? 'on-white' : 'on-black'}`}>{label.replace('+', '')}</span>
    </div>
  );
}
