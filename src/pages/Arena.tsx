import { Link } from 'react-router-dom';
import { BOTS, UNLOCK_MARGIN } from '../data/bots';
import { useProgress, boundsFor } from '../store/progress';
import { eloDelta, clampElo, titleFor } from '../lib/elo';

export default function Arena() {
  const s = useProgress();
  const b = boundsFor(s.passedModules);
  const nextLocked = BOTS.find((x) => x.elo > s.elo + UNLOCK_MARGIN);
  return (
    <div className="page">
      <h1>⚔️ Embates</h1>
      <p className="muted">
        Enfrente adversários de força calibrada. Partidas <b>valendo ELO</b> usam a fórmula oficial de rating (vitória contra alguém mais forte vale mais).
        Novos adversários são liberados conforme seu ELO sobe (até <b>{UNLOCK_MARGIN}</b> pontos acima do seu). No modo <b>treino</b> você pode voltar lances e pedir dicas.
      </p>
      {s.elo >= b.ceiling && b.ceiling < 3000 && <div className="notice">🔒 Você está no teto do módulo atual ({b.ceiling}). Vitórias não somam ELO até você passar na prova do módulo.</div>}
      <div className="bots">
        {BOTS.map((bot) => {
          const unlocked = bot.elo <= s.elo + UNLOCK_MARGIN;
          const rec = s.botRecords[bot.id];
          const win = clampElo(s.elo + eloDelta(s.elo, bot.elo, 1, s.ratedGames), b) - s.elo;
          const loss = clampElo(s.elo + eloDelta(s.elo, bot.elo, 0, s.ratedGames), b) - s.elo;
          const t = titleFor(bot.elo);
          return (
            <div key={bot.id} className={`card bot ${unlocked ? '' : 'locked'} ${rec?.w ? 'beaten' : ''}`}>
              <div className="bot-head">
                <span className="bot-avatar">{unlocked ? bot.avatar : '🔒'}</span>
                <div>
                  <div className="bot-name">{bot.name} {rec?.w ? <span title="Derrotado">🏅</span> : null}</div>
                  <div className="small"><b style={{ color: t.color }}>{bot.elo}</b> · {t.name} · {bot.style}</div>
                </div>
              </div>
              <div className="small muted bot-bio">{bot.bio}</div>
              {rec && <div className="small">Seu placar: {rec.w}V {rec.d}E {rec.l}D</div>}
              {unlocked ? (
                <div className="row gap wrap">
                  <Link className="btn primary small" to={`/jogar?bot=${bot.id}&mode=rated`}>Valendo ELO <span className="small">(+{win}/{loss})</span></Link>
                  <Link className="btn ghost small" to={`/jogar?bot=${bot.id}&mode=casual`}>Treino</Link>
                </div>
              ) : (
                <div className="small muted">Libera com ELO {bot.elo - UNLOCK_MARGIN}</div>
              )}
            </div>
          );
        })}
      </div>
      {nextLocked && <p className="small muted center">Próximo adversário: {nextLocked.name} ({nextLocked.elo}) com ELO {nextLocked.elo - UNLOCK_MARGIN}.</p>}
    </div>
  );
}
