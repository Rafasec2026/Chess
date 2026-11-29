import { titleFor } from '../lib/elo';

export default function EloChart({ history }: { history: { t: number; elo: number; reason: string }[] }) {
  const W = 600;
  const H = 160;
  const pad = 28;
  const data = history.length === 1 ? [history[0], history[0]] : history.slice(-80);
  const min = Math.max(0, Math.min(...data.map((d) => d.elo)) - 50);
  const max = Math.max(...data.map((d) => d.elo)) + 50;
  const x = (i: number) => pad + (i / Math.max(1, data.length - 1)) * (W - pad - 8);
  const y = (v: number) => 8 + (1 - (v - min) / Math.max(1, max - min)) * (H - 24);
  const path = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.elo).toFixed(1)}`).join(' ');
  const ticks = [min, Math.round((min + max) / 2), max].map((v) => Math.round(v / 10) * 10);
  return (
    <svg className="elochart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Evolução do ELO">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad} x2={W - 8} y1={y(t)} y2={y(t)} className="ec-grid" />
          <text x={2} y={y(t) + 4} className="ec-tick">{t}</text>
        </g>
      ))}
      <path d={path} className="ec-line" />
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.elo)} r={i === data.length - 1 ? 4.5 : 2.5} fill={titleFor(d.elo).color}>
          <title>{`${d.elo} — ${d.reason}`}</title>
        </circle>
      ))}
    </svg>
  );
}
