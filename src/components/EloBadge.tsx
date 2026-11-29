import { Link } from 'react-router-dom';
import { useProgress } from '../store/progress';
import { titleFor } from '../lib/elo';

export default function EloBadge() {
  const elo = useProgress((s) => s.elo);
  const t = titleFor(elo);
  return (
    <Link to="/perfil" className="elo-badge" style={{ borderColor: t.color }} title={t.name}>
      <span className="elo-title" style={{ background: t.color }}>{t.short}</span>
      <span className="elo-value">{elo}</span>
    </Link>
  );
}
