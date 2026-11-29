import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress } from '../store/progress';

const MODE: Record<string, string> = { rated: 'Valendo ELO', casual: 'Treino', exam: 'Prova' };

export default function HistoryPage() {
  const games = useProgress((s) => s.games);
  const del = useProgress((s) => s.deleteGame);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  return (
    <div className="page">
      <div className="row between wrap">
        <h1>📊 Minhas partidas</h1>
        <Link className="btn primary" to="/analise/importar">+ Importar PGN</Link>
      </div>
      {games.length === 0 && <p className="muted">Nenhuma partida ainda. Jogue um <Link to="/embates">embate</Link>!</p>}
      <div className="games">
        {games.map((g) => {
          const me = g.userColor === 'w' ? g.analysis?.white : g.analysis?.black;
          const res = g.userScore === 1 ? 'win' : g.userScore === 0.5 ? 'draw' : 'loss';
          return (
            <div key={g.id} className={`card game-row ${res}`}>
              <div className="gr-res">{g.result === '*' ? '•' : res === 'win' ? 'V' : res === 'draw' ? 'E' : 'D'}</div>
              <div className="gr-main">
                <div><b>{g.imported ? (g.title ?? 'Partida importada') : `vs ${g.botName}`}</b> {g.botElo ? <span className="muted">({g.botElo})</span> : null} · <span className="small">{g.userColor === 'w' ? 'brancas' : 'pretas'}</span></div>
                <div className="small muted">
                  {new Date(g.date).toLocaleString('pt-BR')} · {g.imported ? 'Importada' : MODE[g.mode]} · {g.reason} · {Math.ceil(g.sans.length / 2)} lances
                  {g.exam ? ` · ${g.exam.passed ? 'prova aprovada' : 'prova não aprovada'}` : ''}
                </div>
                {g.eloAfter !== undefined && g.eloBefore !== undefined && (
                  <div className={`small ${g.eloAfter >= g.eloBefore ? 'pos' : 'neg'}`}>ELO {g.eloBefore} → {g.eloAfter}</div>
                )}
                {me && <div className="small">Precisão {me.accuracy}%{me.reliable ? <> · desempenho estimado <b>~{me.estElo}</b></> : ' · partida curta demais para estimar o ELO'}</div>}
              </div>
              <div className="gr-actions">
                {g.moves.length > 0 && <Link className="btn small primary" to={`/analise/${g.id}`}>{g.analysis ? 'Ver análise' : 'Analisar'}</Link>}
                {confirmId === g.id ? (
                  <>
                    <button className="btn small danger" onClick={() => { del(g.id); setConfirmId(null); }}>Excluir</button>
                    <button className="btn small ghost" onClick={() => setConfirmId(null)}>Cancelar</button>
                  </>
                ) : (
                  <button className="btn small ghost" onClick={() => setConfirmId(g.id)} aria-label="Excluir partida">🗑</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
