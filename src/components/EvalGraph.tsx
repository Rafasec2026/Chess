import type { PlyAnalysis } from '../lib/analysis';
import { CLASS_INFO, scoreWin } from '../lib/analysis';

/** Gráfico de vantagem (probabilidade de vitória das brancas) ao longo da partida. */
export default function EvalGraph({ plies, current, onSelect }: { plies: PlyAnalysis[]; current: number; onSelect: (i: number) => void }) {
  const W = 600;
  const H = 120;
  if (plies.length === 0) return null;
  const pts = [scoreWin(plies[0].evalBefore), ...plies.map((p) => scoreWin(p.evalAfter))];
  const x = (i: number) => (i / Math.max(1, pts.length - 1)) * W;
  const y = (v: number) => H - v * H;
  const path = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${path} L${W},${H} L0,${H} Z`;
  return (
    <svg className="evalgraph" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"
      onClick={(e) => {
        const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const i = Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1));
        onSelect(Math.max(0, Math.min(plies.length - 1, i - 1)));
      }}
    >
      <rect x="0" y="0" width={W} height={H} className="eg-bg" />
      <path d={area} className="eg-area" />
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="eg-mid" />
      {plies.map((p, i) =>
        p.cls === 'blunder' || p.cls === 'mistake' || p.cls === 'brilliant' || p.cls === 'miss' ? (
          <circle key={i} cx={x(i + 1)} cy={y(scoreWin(p.evalAfter))} r="4" fill={CLASS_INFO[p.cls].color} />
        ) : null,
      )}
      {current >= 0 && <line x1={x(current + 1)} x2={x(current + 1)} y1="0" y2={H} className="eg-cursor" />}
    </svg>
  );
}
