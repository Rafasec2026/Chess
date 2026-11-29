import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useProgress } from '../store/progress';
import { analyzeGame, CLASS_INFO, CLASS_ORDER, type GameAnalysis, type PlyAnalysis, type Classification } from '../lib/analysis';
import { AbortedError, formatScore } from '../engine/engine';
import Board from '../components/Board';
import EvalBar from '../components/EvalBar';
import EvalGraph from '../components/EvalGraph';
import ExerciseBoard from '../components/ExerciseBoard';
import { formatSan, makeGame, tryMove, uciToObj, renderSanTokens, type Color } from '../lib/chess';
import { moduleById } from '../data/curriculum';
import { titleFor } from '../lib/elo';

function ClassIcon({ cls, size = 18 }: { cls: Classification; size?: number }) {
  const c = CLASS_INFO[cls];
  return (
    <span className="cls-icon" style={{ background: c.color, width: size, height: size, fontSize: size * 0.55 }} title={c.label}>
      {c.symbol}
    </span>
  );
}

const RECS: { tag: string; text: string; modules: string[] }[] = [
  { tag: 'hangingPiece', text: 'Você deixou peças desprotegidas. Antes de cada lance, pergunte: "o que meu adversário pode capturar?"', modules: ['m04'] },
  { tag: 'missedTactic', text: 'Houve táticas que passaram despercebidas. Treine padrões táticos (garfos, cravadas, descobertos).', modules: ['m07', 'm08'] },
  { tag: 'missedMate', text: 'Você deixou escapar um xeque-mate. Revise os padrões de mate.', modules: ['m05', 'm09'] },
  { tag: 'allowedMate', text: 'Você permitiu um mate. Verifique sempre as ameaças ao seu rei (xeques do adversário).', modules: ['m09', 'm14'] },
  { tag: 'opening', text: 'Erros na abertura custaram caro. Revise os princípios e o repertório de aberturas.', modules: ['m06', 'm11'] },
  { tag: 'endgame', text: 'Os finais precisam de atenção: rei ativo, peões passados e técnica.', modules: ['m10', 'm13', 'm18'] },
];

export default function AnalysisPage() {
  const { gameId } = useParams();
  const [params] = useSearchParams();
  const game = useProgress((s) => s.games.find((g) => g.id === gameId));
  const setAnalysis = useProgress((s) => s.setAnalysis);
  const depth = useProgress((s) => s.settings.analysisDepth);
  const notation = useProgress((s) => s.settings.notation);
  const myElo = useProgress((s) => s.elo);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cur, setCur] = useState(-1);
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');
  const [tab, setTab] = useState<'resumo' | 'lances' | 'treinar'>('resumo');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (game) setOrientation(game.userColor === 'w' ? 'white' : 'black');
  }, [game?.id]);

  const run = async () => {
    if (!game) return;
    setError(null);
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setProgress([0, game.moves.length + 1]);
    try {
      const a = await analyzeGame(game.startFen, game.moves, { depth, signal: ac.signal, onProgress: (d, t) => setProgress([d, t]) });
      setAnalysis(game.id, a);
      setCur(-1);
    } catch (e) {
      if (!(e instanceof AbortedError)) setError(String((e as Error)?.message ?? e));
    } finally {
      setProgress(null);
    }
  };

  useEffect(() => {
    if (game && !game.analysis && params.get('auto') === '1') run();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game?.id]);

  const a: GameAnalysis | undefined = game?.analysis;

  // teclado: setas navegam
  useEffect(() => {
    const n = game?.moves.length ?? 0;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') setCur((c) => Math.max(-1, c - 1));
      if (e.key === 'ArrowRight') setCur((c) => Math.min(n - 1, c + 1));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [game?.moves.length]);

  const frames = useMemo(() => {
    if (!game) return [];
    const g = makeGame(game.startFen);
    const out: { fen: string; from: string; to: string }[] = [];
    for (const u of game.moves) {
      const m = tryMove(g, u);
      if (!m) break;
      out.push({ fen: g.fen(), from: m.from, to: m.to });
    }
    return out;
  }, [game]);

  if (!game) return <div className="page"><p>Partida não encontrada. <Link to="/partidas">Voltar</Link></p></div>;

  const uc = game.userColor;
  const me = a ? (uc === 'w' ? a.white : a.black) : null;
  const opp = a ? (uc === 'w' ? a.black : a.white) : null;
  const ply: PlyAnalysis | undefined = a && cur >= 0 ? a.plies[cur] : undefined;
  const fen = cur >= 0 ? frames[cur]?.fen : game.startFen;
  const evalNow = a ? (cur >= 0 ? a.plies[cur]?.evalAfter : a.plies[0]?.evalBefore) : undefined;
  const arrows: [string, string, string][] = [];
  if (ply && ply.bestUci && ply.bestUci !== ply.uci && !['best', 'book', 'forced', 'brilliant', 'great'].includes(ply.cls)) {
    const b = uciToObj(ply.bestUci);
    arrows.push([b.from, b.to, 'green']);
  }
  const sq: Record<string, React.CSSProperties> = {};
  if (ply && cur >= 0) {
    const f = frames[cur];
    sq[f.to] = { boxShadow: `inset 0 0 0 4px ${CLASS_INFO[ply.cls].color}` };
  }
  const mistakes = a ? a.plies.filter((p) => p.color === uc && (p.cls === 'blunder' || p.cls === 'mistake' || p.cls === 'miss') && p.bestUci) : [];
  const fmt = (san: string | null, color: Color) => (san ? formatSan(san, notation, color) : '');
  const recs = a ? RECS.filter((r) => a.tags.includes(r.tag)) : [];

  return (
    <div className="page analysis">
      <Link to="/partidas" className="back">← Partidas</Link>
      <h1 className="mt0">
        {game.imported ? game.title : `Você vs ${game.botName}`} <span className="small muted">({game.result} · {game.reason})</span>
      </h1>
      {a?.opening && <div className="small muted">📖 {a.opening.eco} · {a.opening.name}</div>}

      {!a && (
        <div className="card">
          {progress ? (
            <>
              <div>Analisando com Stockfish (profundidade {depth})… {progress[0]}/{progress[1]} posições</div>
              <div className="progress mt"><div className="progress-bar" style={{ width: `${(progress[0] / progress[1]) * 100}%` }} /></div>
              <button className="btn ghost small mt" onClick={() => abortRef.current?.abort()}>Cancelar</button>
            </>
          ) : (
            <>
              <p>Esta partida ainda não foi analisada. O Stockfish vai avaliar cada lance, classificar (melhor, excelente, bom, imprecisão, erro, erro grave…) e estimar o ELO do seu desempenho.</p>
              <button className="btn primary" onClick={run}>🔍 Analisar com Stockfish</button>
              <span className="small muted"> Profundidade {depth} (ajuste no Perfil)</span>
            </>
          )}
          {error && <div className="notice error mt">{error}</div>}
        </div>
      )}

      <div className="analysis-layout">
        <div className="analysis-board">
          <div className="board-with-bar">
            {a && <EvalBar score={evalNow} orientation={orientation} />}
            <div className="flex1">
              <Board id="analysis" fen={fen} orientation={orientation} lastMove={cur >= 0 ? [frames[cur].from, frames[cur].to] : null} arrows={arrows} squareStyles={sq} />
            </div>
          </div>
          <div className="lp-controls">
            <button className="btn ghost" onClick={() => setCur(-1)}>⏮</button>
            <button className="btn ghost" onClick={() => setCur(Math.max(-1, cur - 1))}>◀</button>
            <button className="btn ghost" onClick={() => setCur(Math.min(frames.length - 1, cur + 1))}>▶</button>
            <button className="btn ghost" onClick={() => setCur(frames.length - 1)}>⏭</button>
            <button className="btn ghost" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>⇅</button>
          </div>
          {ply && (
            <div className="card move-card" style={{ borderColor: CLASS_INFO[ply.cls].color }}>
              <div className="row gap">
                <ClassIcon cls={ply.cls} size={24} />
                <b>
                  {parseInt(game.startFen.split(' ')[5] || '1', 10) + Math.floor((cur + (game.startFen.split(' ')[1] === 'b' ? 1 : 0)) / 2)}
                  {ply.color === 'w' ? '.' : '...'} {fmt(ply.san, ply.color)}
                </b>
                <span style={{ color: CLASS_INFO[ply.cls].color }}>{CLASS_INFO[ply.cls].label}</span>
                <span className="muted small">aval.: {formatScore(ply.evalAfter)}</span>
              </div>
              <div className="mt-s">{renderSanTokens(ply.comment, notation)}</div>
              {ply.bestLine.length > 0 && ply.bestUci !== ply.uci && (
                <div className="small muted mt-s">Linha do motor: {ply.bestLine.map((s, k) => fmt(s, (k % 2 === 0 ? ply.color : ply.color === 'w' ? 'b' : 'w') as Color)).join(' ')}</div>
              )}
            </div>
          )}
          {a && <EvalGraph plies={a.plies} current={cur} onSelect={setCur} />}
        </div>

        <div className="analysis-side">
          {a && (
            <div className="tabs">
              <button className={`tab ${tab === 'resumo' ? 'active' : ''}`} onClick={() => setTab('resumo')}>Resumo</button>
              <button className={`tab ${tab === 'lances' ? 'active' : ''}`} onClick={() => setTab('lances')}>Lances</button>
              <button className={`tab ${tab === 'treinar' ? 'active' : ''}`} onClick={() => setTab('treinar')}>Treinar erros ({mistakes.length})</button>
            </div>
          )}
          {a && me && opp && tab === 'resumo' && (
            <>
              <div className="card perf">
                <div className="perf-col me">
                  <div className="small muted">Você</div>
                  <div className="perf-acc">{me.accuracy}%</div>
                  <div className="small">precisão</div>
                  <div className="perf-elo" style={{ color: titleFor(me.estElo).color }}>{me.reliable && me.estElo ? `~${me.estElo}` : '—'}</div>
                  <div className="small">ELO estimado na partida</div>
                </div>
                <div className="perf-col">
                  <div className="small muted">{game.botName}</div>
                  <div className="perf-acc">{opp.accuracy}%</div>
                  <div className="small">precisão</div>
                  <div className="perf-elo">{opp.reliable && opp.estElo ? `~${opp.estElo}` : '—'}</div>
                  <div className="small">ELO estimado</div>
                </div>
              </div>
              <div className="card small">
                {me.reliable ? (
                  <>
                    Seu ELO atual é <b>{myElo}</b>. Nesta partida você jogou num nível equivalente a <b>~{me.estElo}</b>
                    {me.estElo > myElo + 50 ? ' — acima do seu nível! 🚀' : me.estElo < myElo - 50 ? ' — abaixo do seu nível habitual.' : ' — compatível com o seu nível.'}
                    {' '}Perda média: {me.acpl} centipeões por lance.
                  </>
                ) : (
                  <>Partida curta: a estimativa de ELO é pouco confiável (poucos lances fora da teoria).</>
                )}
              </div>
              <div className="card">
                <table className="cls-table">
                  <thead>
                    <tr><th></th><th>Você</th><th>{game.botName}</th></tr>
                  </thead>
                  <tbody>
                    {CLASS_ORDER.filter((c) => me.counts[c] + opp.counts[c] > 0).map((c) => (
                      <tr key={c}>
                        <td><ClassIcon cls={c} /> {CLASS_INFO[c].label}</td>
                        <td className="num">{me.counts[c]}</td>
                        <td className="num">{opp.counts[c]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="small muted mt-s">Classificação pela perda de probabilidade de vitória (modelo de pontos esperados): excelente ≤2%, bom ≤5%, imprecisão ≤10%, erro ≤20%, erro grave &gt;20%.</div>
              </div>
              {recs.length > 0 && (
                <div className="card">
                  <h3 className="mt0">📌 Recomendações de estudo</h3>
                  {recs.map((r) => (
                    <div key={r.tag} className="rec">
                      <div>{r.text}</div>
                      <div className="row gap wrap">
                        {r.modules.map((id) => {
                          const m = moduleById(id);
                          return m ? <Link key={id} className="tag link" to={`/modulo/${id}`}>{m.icon} {m.title}</Link> : null;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button className="btn ghost small" onClick={run}>↻ Reanalisar (profundidade {depth})</button>
            </>
          )}
          {a && tab === 'lances' && (
            <div className="card movelist analysis-moves">
              {a.plies.map((p, k) => (
                <button key={k} className={`am-item ${k === cur ? 'active' : ''} ${p.color === uc ? 'mine' : ''}`} onClick={() => setCur(k)}>
                  {p.color === 'w' && <span className="ml-no">{parseInt(game.startFen.split(' ')[5] || '1', 10) + Math.floor((k + (game.startFen.split(' ')[1] === 'b' ? 1 : 0)) / 2)}.</span>}
                  <ClassIcon cls={p.cls} size={15} />
                  <span>{fmt(p.san, p.color)}</span>
                </button>
              ))}
            </div>
          )}
          {a && tab === 'treinar' && (
            <TrainMistakes mistakes={mistakes} />
          )}
          {!a && (
            <div className="card movelist">
              {game.sans.map((s, k) => (
                <button key={k} className={`am-item ${k === cur ? 'active' : ''}`} onClick={() => setCur(k)}>
                  {k % 2 === 0 && <span className="ml-no">{k / 2 + 1}.</span>}
                  {fmt(s, k % 2 === 0 ? 'w' : 'b')}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TrainMistakes({ mistakes }: { mistakes: PlyAnalysis[] }) {
  const notation = useProgress((s) => s.settings.notation);
  const [i, setI] = useState(0);
  const [done, setDone] = useState<Record<number, boolean>>({});
  if (mistakes.length === 0) return <div className="card">Nenhum erro ou erro grave seu nesta partida. Excelente! 🎉</div>;
  const p = mistakes[i];
  return (
    <div className="card">
      <div className="small muted">Erro {i + 1} de {mistakes.length}: você jogou {formatSan(p.san, notation, p.color)} ({CLASS_INFO[p.cls].label}). Encontre o lance melhor.</div>
      <ExerciseBoard
        id={`mist-${i}`}
        fen={p.fenBefore}
        solution={[p.bestUci!]}
        explanation={`O motor indica ${formatSan(p.bestSan ?? '', notation, p.color)}${p.bestLine.length > 1 ? `, com a linha ${p.bestLine.slice(0, 5).map((x, k) => formatSan(x, notation, (k % 2 === 0 ? p.color : p.color === 'w' ? 'b' : 'w') as Color)).join(' ')}` : ''}.`}
        mode="lesson"
        onDone={() => setDone((d) => ({ ...d, [i]: true }))}
      />
      <div className="row gap mt">
        <button className="btn ghost small" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>◀</button>
        <button className="btn primary small" onClick={() => setI(Math.min(mistakes.length - 1, i + 1))} disabled={i === mistakes.length - 1}>
          {done[i] ? 'Próximo erro ▶' : 'Pular ▶'}
        </button>
      </div>
    </div>
  );
}
