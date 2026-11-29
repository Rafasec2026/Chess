import { useCallback, useEffect, useState } from 'react';
import ExerciseBoard from '../components/ExerciseBoard';
import { useProgress } from '../store/progress';
import { THEME_FILTERS, THEME_NAMES } from '../data/puzzleThemes';

export interface Puzzle {
  id: string;
  fen: string;
  moves: string; // 1º lance = adversário; depois a solução
  rating: number;
  themes: string[];
}

let bank: Promise<Puzzle[]> | null = null;
function loadPuzzles() {
  if (!bank) bank = import('../data/puzzles.json').then((m) => m.default as unknown as Puzzle[]);
  return bank;
}

function pick(all: Puzzle[], rating: number, theme: string, done: Record<string, 0 | 1>, avoid?: string): Puzzle | null {
  const pool = all.filter((p) => (theme === 'all' || p.themes.includes(theme)) && p.id !== avoid);
  if (pool.length === 0) return null;
  const fresh = pool.filter((p) => done[p.id] === undefined);
  const base = fresh.length > 0 ? fresh : pool.filter((p) => done[p.id] === 0).length ? pool.filter((p) => done[p.id] === 0) : pool;
  for (const w of [100, 200, 350, 600, 3000]) {
    const near = base.filter((p) => Math.abs(p.rating - rating) <= w);
    if (near.length) return near[Math.floor(Math.random() * near.length)];
  }
  return base[0];
}

export default function PuzzlesPage() {
  const s = useProgress();
  const [all, setAll] = useState<Puzzle[] | null>(null);
  const [theme, setTheme] = useState('all');
  const [cur, setCur] = useState<Puzzle | null>(null);
  const [result, setResult] = useState<{ ok: boolean; delta: number } | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    loadPuzzles().then(setAll);
  }, []);

  const next = useCallback(
    (th = theme) => {
      if (!all) return;
      const st = useProgress.getState();
      setCur(pick(all, st.puzzle.rating, th, st.puzzle.done, cur?.id));
      setResult(null);
      setRound((r) => r + 1);
    },
    [all, theme, cur],
  );

  useEffect(() => {
    if (all && !cur) next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all]);

  const moves = cur?.moves.split(' ') ?? [];
  const count = all ? (theme === 'all' ? all.length : all.filter((p) => p.themes.includes(theme)).length) : 0;

  return (
    <div className="page">
      <h1>🧩 Treino tático</h1>
      <div className="stats">
        <div className="stat"><div className="stat-v">{s.puzzle.rating}</div><div className="stat-l">rating de puzzles</div></div>
        <div className="stat"><div className="stat-v">{s.puzzle.streak}</div><div className="stat-l">sequência atual</div></div>
        <div className="stat"><div className="stat-v">{s.puzzle.solved}</div><div className="stat-l">resolvidos</div></div>
        <div className="stat"><div className="stat-v">{s.puzzle.best}</div><div className="stat-l">recorde</div></div>
      </div>
      <p className="small muted">Puzzles gerados a partir de partidas e verificados pelo Stockfish. A dificuldade se ajusta ao seu rating. O primeiro lance é do adversário — depois é sua vez.</p>
      <div className="chips">
        {THEME_FILTERS.map((t) => (
          <button key={t.id} className={`chip ${theme === t.id ? 'active' : ''}`} onClick={() => { setTheme(t.id); next(t.id); }}>{t.label}</button>
        ))}
      </div>
      {!all && <div className="card">Carregando puzzles…</div>}
      {all && !cur && <div className="card">Nenhum puzzle com esse tema. ({count})</div>}
      {cur && (
        <div className="card">
          <ExerciseBoard
            id={`pz-${cur.id}-${round}`}
            fen={cur.fen}
            setupMove={moves[0]}
            solution={moves.slice(1)}
            mode="training"
            onDone={(ok) => {
              const delta = s.puzzleResult(cur.id, cur.rating, ok);
              setResult({ ok, delta });
            }}
          />
          {result && (
            <div className={`result-box ${result.ok ? 'win' : 'fail'}`}>
              <div>
                {result.ok ? '✓ Resolvido!' : '✗ Errou.'} Rating do puzzle: <b>{cur.rating}</b>{' '}
                {result.delta !== 0 && <span className={result.delta > 0 ? 'pos' : 'neg'}>({result.delta > 0 ? '+' : ''}{result.delta})</span>}
              </div>
              <div className="small muted">Temas: {cur.themes.map((t) => THEME_NAMES[t] ?? t).join(', ')}</div>
              <button className="btn primary mt" onClick={() => next()}>Próximo puzzle ▶</button>
            </div>
          )}
          {!result && (
            <div className="row gap mt"><button className="btn ghost small" onClick={() => next()}>Pular</button></div>
          )}
        </div>
      )}
    </div>
  );
}
