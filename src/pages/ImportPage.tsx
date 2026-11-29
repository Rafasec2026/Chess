import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chess } from 'chess.js';
import { useProgress, newId } from '../store/progress';
import { START_FEN, moveToUci, type Color } from '../lib/chess';

export default function ImportPage() {
  const [pgn, setPgn] = useState('');
  const [color, setColor] = useState<Color>('w');
  const [error, setError] = useState<string | null>(null);
  const addGame = useProgress((s) => s.addGame);
  const navigate = useNavigate();

  const go = () => {
    setError(null);
    const g = new Chess();
    try {
      g.loadPgn(pgn.trim());
    } catch (e) {
      setError('Não consegui ler esse PGN. Verifique se está completo e no formato padrão.');
      return;
    }
    const h = g.getHeaders();
    const hist = g.history({ verbose: true });
    if (hist.length === 0) {
      setError('O PGN não tem lances.');
      return;
    }
    const startFen = h.FEN ?? START_FEN;
    const result = (['1-0', '0-1', '1/2-1/2'].includes(h.Result ?? '') ? h.Result : '*') as '1-0' | '0-1' | '1/2-1/2' | '*';
    const userScore = result === '1/2-1/2' ? 0.5 : result === '*' ? 0.5 : (result === '1-0') === (color === 'w') ? 1 : 0;
    const opp = color === 'w' ? h.Black : h.White;
    const oppElo = parseInt((color === 'w' ? h.BlackElo : h.WhiteElo) ?? '0', 10) || 0;
    const rec = addGame({
      id: newId(),
      date: Date.now(),
      mode: 'casual',
      botName: opp && opp !== '?' ? opp : 'Adversário',
      botElo: oppElo,
      userColor: color,
      startFen,
      moves: hist.map((m) => moveToUci(m)),
      sans: hist.map((m) => m.san),
      result,
      reason: h.Termination ?? (result === '*' ? 'Resultado não informado' : 'Partida importada'),
      userScore,
      imported: true,
      title: `${h.White ?? 'Brancas'} vs ${h.Black ?? 'Pretas'}`,
    });
    navigate(`/analise/${rec.id}?auto=1`);
  };

  return (
    <div className="page narrow">
      <h1>🔍 Analisar uma partida (PGN)</h1>
      <p className="muted">Cole o PGN de uma partida jogada em qualquer lugar (Lichess, Chess.com, torneio…). O Stockfish vai avaliar cada lance e estimar o nível de jogo.</p>
      <textarea className="pgn-input" rows={12} value={pgn} onChange={(e) => setPgn(e.target.value)} placeholder={'[Event "?"]\n[White "Eu"]\n[Black "Amigo"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 ...'} />
      <div className="row gap wrap mt">
        <span>Eu joguei de:</span>
        <div className="seg">
          <button className={`seg-btn ${color === 'w' ? 'active' : ''}`} onClick={() => setColor('w')}>♔ Brancas</button>
          <button className={`seg-btn ${color === 'b' ? 'active' : ''}`} onClick={() => setColor('b')}>♚ Pretas</button>
        </div>
      </div>
      {error && <div className="notice error mt">{error}</div>}
      <button className="btn primary mt" onClick={go} disabled={!pgn.trim()}>Importar e analisar</button>
    </div>
  );
}
