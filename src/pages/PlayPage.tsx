import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GameScreen from '../components/GameScreen';
import { botById, UNLOCK_MARGIN } from '../data/bots';
import { useProgress } from '../store/progress';
import type { Color } from '../lib/chess';

export default function PlayPage() {
  const [params, setParams] = useSearchParams();
  const elo = useProgress((s) => s.elo);
  const bot = botById(params.get('bot') ?? '');
  const mode = params.get('mode') === 'rated' ? 'rated' : 'casual';
  const colorParam = params.get('color') as Color | 'random' | null;
  const [round, setRound] = useState(0);
  const [started, setStarted] = useState(false);
  const [choice, setChoice] = useState<Color | 'random'>(colorParam ?? 'random');
  const color: Color = useMemo(() => (choice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : choice), [choice, round, started]);

  if (!bot) return <div className="page"><p>Adversário não encontrado. <Link to="/embates">Voltar aos embates</Link></p></div>;
  if (mode === 'rated' && bot.elo > elo + UNLOCK_MARGIN)
    return <div className="page"><p>🔒 Este adversário ainda está bloqueado para partidas valendo ELO.</p><Link to="/embates">Voltar</Link></div>;

  if (!started)
    return (
      <div className="page narrow">
        <Link to="/embates" className="back">← Embates</Link>
        <div className="card center">
          <div className="big-emoji">{bot.avatar}</div>
          <h2 className="mt0">{bot.name} ({bot.elo})</h2>
          <p className="muted">{bot.bio}</p>
          <div className="seg">
            {(['w', 'random', 'b'] as const).map((c) => (
              <button key={c} className={`seg-btn ${choice === c ? 'active' : ''}`} onClick={() => setChoice(c)}>
                {c === 'w' ? '♔ Brancas' : c === 'b' ? '♚ Pretas' : '🎲 Sorteio'}
              </button>
            ))}
          </div>
          <div className="seg mt">
            <button className={`seg-btn ${mode === 'rated' ? 'active' : ''}`} onClick={() => setParams({ bot: bot.id, mode: 'rated' })} disabled={bot.elo > elo + UNLOCK_MARGIN}>Valendo ELO</button>
            <button className={`seg-btn ${mode === 'casual' ? 'active' : ''}`} onClick={() => setParams({ bot: bot.id, mode: 'casual' })}>Treino (com dicas)</button>
          </div>
          <button className="btn primary big mt" onClick={() => setStarted(true)}>Começar partida</button>
        </div>
      </div>
    );

  return (
    <div className="page">
      <Link to="/embates" className="back">← Embates</Link>
      <GameScreen
        key={round}
        config={{
          mode,
          bot: { id: bot.id, name: bot.name, elo: bot.elo, avatar: bot.avatar },
          userColor: color,
          allowUndo: mode === 'casual',
          allowHints: mode === 'casual',
          title: mode === 'rated' ? 'Partida valendo ELO' : 'Partida de treino',
        }}
        onRestart={() => setRound((r) => r + 1)}
      />
    </div>
  );
}
