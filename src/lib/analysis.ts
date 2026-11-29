// Análise de partidas: avaliação lance a lance pelo Stockfish, classificação no padrão dos
// grandes sites (pontos esperados / probabilidade de vitória), precisão e ELO estimado.

import { getEngine, negate, scoreToCp, type Score, AbortedError } from '../engine/engine';
import { makeGame, tryMove, uciLineToSan, materialBalance, pieceMaterial, otherColor, PIECE_VALUE, type Color } from './chess';
import { loadOpenings } from './openings';

export type Classification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'forced'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder';

export const CLASS_INFO: Record<Classification, { label: string; symbol: string; color: string; desc: string }> = {
  brilliant: { label: 'Brilhante', symbol: '!!', color: '#1baca6', desc: 'Sacrifício correto que só um olhar profundo encontra.' },
  great: { label: 'Ótimo', symbol: '!', color: '#5c8bb0', desc: 'Único lance bom da posição.' },
  best: { label: 'Melhor', symbol: '★', color: '#81b64c', desc: 'O lance escolhido pelo motor.' },
  excellent: { label: 'Excelente', symbol: '✓', color: '#96bc4b', desc: 'Quase tão bom quanto o melhor (perda ≤ 2%).' },
  good: { label: 'Bom', symbol: '✓', color: '#95b776', desc: 'Lance sólido (perda de 2–5%).' },
  book: { label: 'Teoria', symbol: '📖', color: '#a88865', desc: 'Lance conhecido da teoria de aberturas.' },
  forced: { label: 'Forçado', symbol: '→', color: '#8a8a8a', desc: 'Único lance legal.' },
  inaccuracy: { label: 'Imprecisão', symbol: '?!', color: '#f7c045', desc: 'Piora um pouco a posição (perda de 5–10%).' },
  mistake: { label: 'Erro', symbol: '?', color: '#e58f2a', desc: 'Piora bastante a posição (perda de 10–20%).' },
  miss: { label: 'Chance perdida', symbol: '✗', color: '#ee6b55', desc: 'O adversário errou e você não aproveitou.' },
  blunder: { label: 'Erro grave', symbol: '??', color: '#ca3431', desc: 'Capivarada: perda de mais de 20% de chance.' },
};

export const CLASS_ORDER: Classification[] = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'forced', 'inaccuracy', 'mistake', 'miss', 'blunder'];

export interface PlyAnalysis {
  ply: number;
  color: Color;
  san: string;
  uci: string;
  fenBefore: string;
  evalBefore: Score; // ponto de vista das brancas
  evalAfter: Score; // ponto de vista das brancas
  bestUci: string | null;
  bestSan: string | null;
  bestLine: string[]; // SAN
  replyLine: string[]; // melhor continuação após o lance jogado (SAN)
  winBefore: number; // 0..1, ponto de vista de quem jogou
  winAfter: number;
  loss: number; // perda em pontos esperados (0..1)
  cpl: number; // perda em centipeões (limitada)
  accuracy: number; // 0..100
  cls: Classification;
  comment: string;
}

export interface SideSummary {
  accuracy: number;
  acpl: number;
  counts: Record<Classification, number>;
  estElo: number;
  moves: number;
  reliable: boolean;
}

export interface GameAnalysis {
  version: 1;
  depth: number;
  plies: PlyAnalysis[];
  white: SideSummary;
  black: SideSummary;
  opening: { eco: string; name: string } | null;
  phaseErrors: { opening: number; middlegame: number; endgame: number };
  tags: string[]; // padrões detectados para recomendações
}

const K = 0.00368208;
export function winProb(cp: number): number {
  return 1 / (1 + Math.exp(-K * cp));
}

/** Probabilidade de vitória (0..1) para quem joga na posição. */
export function scoreWin(s: Score): number {
  if (s.mate !== undefined) {
    if (s.mate === 0) return 0;
    return s.mate > 0 ? 1 : 0;
  }
  return winProb(Math.max(-2000, Math.min(2000, s.cp ?? 0)));
}

function clampCp(s: Score): number {
  if (s.mate !== undefined) return s.mate === 0 ? -1000 : s.mate > 0 ? 1000 : -1000;
  return Math.max(-1000, Math.min(1000, s.cp ?? 0));
}

export function moveAccuracy(winBeforePct: number, winAfterPct: number): number {
  const d = Math.max(0, winBeforePct - winAfterPct);
  return Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669));
}

const ACC_TO_ELO: [number, number][] = [
  [0, 100], [30, 250], [45, 450], [55, 650], [65, 900], [72, 1150], [78, 1400], [83, 1650],
  [87, 1900], [90, 2150], [93, 2450], [95, 2650], [97, 2850], [99, 3050], [100, 3150],
];

function interp(table: [number, number][], x: number): number {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    const [x0, y0] = table[i - 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return table[table.length - 1][1];
}

/** ELO estimado do desempenho numa partida, a partir da precisão e da perda média em centipeões. */
export function estimateElo(accuracy: number, acpl: number): number {
  const fromAcpl = 3100 * Math.exp(-0.01 * acpl);
  const fromAcc = interp(ACC_TO_ELO, accuracy);
  const est = 0.5 * fromAcpl + 0.5 * fromAcc;
  return Math.round(Math.max(100, Math.min(3200, est)) / 25) * 25;
}

function emptyCounts(): Record<Classification, number> {
  return Object.fromEntries(CLASS_ORDER.map((c) => [c, 0])) as Record<Classification, number>;
}

/** O lance deixa uma peça (de valor >= 3) entregue? Usado para detectar sacrifícios. */
function isSacrifice(fenBefore: string, uci: string): boolean {
  const g = makeGame(fenBefore);
  const mover = g.turn();
  const m = tryMove(g, uci);
  if (!m || m.promotion) return false;
  const piece = g.get(m.to);
  if (!piece || piece.type === 'p' || piece.type === 'k') return false;
  const capturedV = m.captured ? PIECE_VALUE[m.captured] : 0;
  if (PIECE_VALUE[piece.type] - capturedV < 2) return false;
  const att = g.attackers(m.to, otherColor(mover));
  if (att.length === 0) return false;
  const def = g.attackers(m.to, mover);
  const minAtt = Math.min(...att.map((s) => PIECE_VALUE[g.get(s)!.type] || 100));
  return def.length === 0 || minAtt < PIECE_VALUE[piece.type];
}

function materialAfterLine(fen: string, ucis: string[], pov: Color, plies: number): number {
  const g = makeGame(fen);
  for (const u of ucis.slice(0, plies)) if (!tryMove(g, u)) break;
  return materialBalance(g, pov);
}

function squareOfHangingPiece(fenAfter: string, mover: Color, reply: string | undefined): string | null {
  if (!reply) return null;
  const g = makeGame(fenAfter);
  const to = reply.slice(2, 4);
  const p = g.get(to as never);
  if (p && p.color === mover && p.type !== 'p') return to;
  return null;
}

/** Marca um lance SAN no texto para ser exibido na notação escolhida: [[w:Nf3]] */
function tok(san: string | null | undefined, color: Color): string {
  return san ? `[[${color}:${san}]]` : '';
}
function tokLine(sans: string[], first: Color, max = 6): string {
  return sans
    .slice(0, max)
    .map((s, i) => tok(s, i % 2 === 0 ? first : otherColor(first)))
    .join(' ');
}

const PIECE_NAME: Record<string, string> = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };

function explain(p: Omit<PlyAnalysis, 'comment'>, before: Score, after: Score, fenAfter: string, bestReply: string[], bestPvUci: string[]): string {
  const ci = CLASS_INFO[p.cls];
  const mover = p.color;
  const gAfter = makeGame(fenAfter);
  if (gAfter.isCheckmate()) return 'Xeque-mate! A partida termina aqui.';
  switch (p.cls) {
    case 'book':
      return 'Lance da teoria de aberturas.';
    case 'forced':
      return 'Era o único lance legal.';
    case 'brilliant':
      return `Sacrifício brilhante! Você entrega material, mas a posição fica ${p.winAfter > 0.8 ? 'vencedora' : 'excelente'}.`;
    case 'great':
      return 'Ótimo achado: era o único lance que mantinha a vantagem (ou evitava a derrota).';
    case 'best':
      return before.mate !== undefined && before.mate > 0 ? `Melhor lance — segue o caminho do mate.` : 'O melhor lance da posição, segundo o motor.';
    case 'excellent':
    case 'good':
      return `${ci.label}. ${p.bestSan && p.bestSan !== p.san ? `O motor preferia ${tok(p.bestSan, mover)}.` : ''}`.trim();
  }
  const parts: string[] = [`${ci.label}.`];
  if (p.bestSan) parts.push(`Melhor era ${tok(p.bestSan, mover)}${p.bestLine.length > 1 ? ` (${tokLine(p.bestLine, mover, 4)})` : ''}.`);
  // Mates
  if (before.mate !== undefined && before.mate > 0 && !(after.mate !== undefined && after.mate > 0)) {
    parts.push(`Você tinha xeque-mate em ${before.mate}!`);
  }
  const afterForOpp = negate(after);
  if (afterForOpp.mate !== undefined && afterForOpp.mate > 0) {
    parts.push(`Agora o adversário tem mate em ${afterForOpp.mate}${p.replyLine.length ? `: ${tokLine(p.replyLine, otherColor(mover), 5)}` : ''}.`);
    return parts.join(' ');
  }
  // Material
  const matNow = materialBalance(makeGame(p.fenBefore), mover);
  const matAfterReply = materialAfterLine(fenAfter, bestReply, mover, 4);
  const matBest = materialAfterLine(p.fenBefore, bestPvUci, mover, 5);
  const hanging = squareOfHangingPiece(fenAfter, mover, bestReply[0]);
  if (matAfterReply <= matNow - 2) {
    if (hanging) {
      const piece = gAfter.get(hanging as never);
      parts.push(`${piece ? (piece.type === 'q' || piece.type === 'r' ? 'Sua ' : 'Seu ') + PIECE_NAME[piece.type] : 'Sua peça'} em ${hanging} fica vulnerável: o adversário responde ${tok(p.replyLine[0], otherColor(mover))} e ganha material.`);
    } else {
      parts.push(`O adversário ganha material com ${tokLine(p.replyLine, otherColor(mover), 3)}.`);
    }
  } else if (matBest >= matNow + 2 && p.cls !== 'inaccuracy') {
    parts.push('Você deixou passar um ganho de material.');
  }
  if (p.cls === 'miss') parts.push('O adversário tinha acabado de errar — havia uma tática para punir.');
  return parts.join(' ');
}

export interface AnalyzeGameOptions {
  depth?: number;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

/** Analisa uma partida inteira (lances UCI a partir de startFen). */
export async function analyzeGame(startFen: string, ucis: string[], opts: AnalyzeGameOptions = {}): Promise<GameAnalysis> {
  const depth = opts.depth ?? 13;
  const engine = getEngine();
  const g = makeGame(startFen);
  const fens: string[] = [g.fen()];
  const sans: string[] = [];
  for (const u of ucis) {
    const m = tryMove(g, u);
    if (!m) break;
    sans.push(m.san);
    fens.push(g.fen());
  }
  const n = sans.length;

  // Avaliações de cada posição (do ponto de vista de quem joga nela)
  const evals: { score: Score; best: string | null; pv: string[]; second?: Score; legal: number }[] = [];
  for (let i = 0; i <= n; i++) {
    if (opts.signal?.aborted) throw new AbortedError();
    const pos = makeGame(fens[i]);
    const legal = pos.moves().length;
    if (pos.isCheckmate()) {
      evals.push({ score: { mate: 0 }, best: null, pv: [], legal: 0 });
    } else if (pos.isDraw() || pos.isStalemate() || legal === 0) {
      evals.push({ score: { cp: 0 }, best: null, pv: [], legal });
    } else {
      const res = await engine.analyze(fens[i], { depth, multipv: Math.min(2, legal), signal: opts.signal });
      const l1 = res.lines[0];
      evals.push({ score: l1?.score ?? { cp: 0 }, best: res.bestMove, pv: l1?.pv ?? [], second: res.lines[1]?.score, legal });
    }
    opts.onProgress?.(i + 1, n + 1);
  }

  let bookDepth = 0;
  let opening: { eco: string; name: string } | null = null;
  try {
    if (startFen.startsWith('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w')) {
      const book = await loadOpenings();
      bookDepth = book.bookDepth(sans);
      const id = book.identify(sans);
      if (id) opening = { eco: id.eco, name: id.name };
    }
  } catch {
    /* ignore */
  }

  const plies: PlyAnalysis[] = [];
  const phaseErrors = { opening: 0, middlegame: 0, endgame: 0 };
  const tags = new Set<string>();
  for (let i = 0; i < n; i++) {
    const color = makeGame(fens[i]).turn();
    const before = evals[i].score; // POV de quem joga (mover)
    const afterOpp = evals[i + 1].score; // POV do adversário
    const deliveredMate = makeGame(fens[i + 1]).isCheckmate();
    const after: Score = deliveredMate ? { mate: 1 } : negate(afterOpp); // POV do mover
    const wb = scoreWin(before);
    const wa = scoreWin(after);
    const loss = Math.max(0, wb - wa);
    const cpl = Math.max(0, clampCp(before) - clampCp(after));
    const acc = moveAccuracy(wb * 100, wa * 100);
    const isBest = evals[i].best === ucis[i];
    const gAfter = makeGame(fens[i + 1]);
    let cls: Classification;
    const prev = plies[i - 1];
    if (i < bookDepth) cls = 'book';
    else if (evals[i].legal === 1) cls = 'forced';
    else if (gAfter.isCheckmate()) cls = 'best';
    else if (loss <= 0.02 && isSacrifice(fens[i], ucis[i]) && wa >= 0.55 && wb < 0.97) cls = 'brilliant';
    else if (isBest && evals[i].second && scoreWin(evals[i].second!) < wb - 0.15 && wb < 0.97 && wb > 0.2) cls = 'great';
    else if (isBest || loss < 0.003) cls = 'best';
    else if (prev && (prev.cls === 'blunder' || prev.cls === 'mistake') && loss >= 0.1 && wb >= 0.6) cls = 'miss';
    else if (loss <= 0.02) cls = 'excellent';
    else if (loss <= 0.05) cls = 'good';
    else if (loss <= 0.1) cls = 'inaccuracy';
    else if (loss <= 0.2) cls = 'mistake';
    else cls = 'blunder';

    const bestSan = evals[i].best ? uciLineToSan(fens[i], [evals[i].best!])[0] ?? null : null;
    const bestLine = uciLineToSan(fens[i], evals[i].pv, 6);
    const replyLine = uciLineToSan(fens[i + 1], evals[i + 1].pv, 6);
    const whitePov = (s: Score) => (color === 'w' ? s : negate(s));
    const base: Omit<PlyAnalysis, 'comment'> = {
      ply: i,
      color,
      san: sans[i],
      uci: ucis[i],
      fenBefore: fens[i],
      evalBefore: whitePov(before),
      evalAfter: whitePov(after),
      bestUci: evals[i].best,
      bestSan,
      bestLine,
      replyLine,
      winBefore: wb,
      winAfter: wa,
      loss,
      cpl,
      accuracy: acc,
      cls,
    };
    const comment = explain(base, before, after, fens[i + 1], evals[i + 1].pv, evals[i].pv);
    plies.push({ ...base, comment });

    if (cls === 'mistake' || cls === 'blunder' || cls === 'miss') {
      const pm = pieceMaterial(makeGame(fens[i]));
      const phase = i < 20 ? 'opening' : pm <= 14 ? 'endgame' : 'middlegame';
      phaseErrors[phase]++;
      if (before.mate !== undefined && before.mate > 0) tags.add('missedMate');
      const opp = negate(after);
      if (opp.mate !== undefined && opp.mate > 0) tags.add('allowedMate');
      if (comment.includes('vulnerável')) tags.add('hangingPiece');
      if (comment.includes('ganho de material') || cls === 'miss') tags.add('missedTactic');
      if (phase === 'endgame') tags.add('endgame');
      if (phase === 'opening') tags.add('opening');
    }
  }

  const summarize = (c: Color): SideSummary => {
    const mine = plies.filter((p) => p.color === c);
    const counted = mine.filter((p) => p.cls !== 'book' && p.cls !== 'forced');
    const counts = emptyCounts();
    for (const p of mine) counts[p.cls]++;
    if (counted.length === 0) return { accuracy: 100, acpl: 0, counts, estElo: 0, moves: mine.length, reliable: false };
    const accs = counted.map((p) => p.accuracy);
    const mean = accs.reduce((a, b) => a + b, 0) / accs.length;
    const harm = accs.length / accs.reduce((a, b) => a + 1 / Math.max(10, b), 0);
    const accuracy = Math.round(((mean + harm) / 2) * 10) / 10;
    const acpl = Math.round(counted.reduce((a, p) => a + p.cpl, 0) / counted.length);
    return { accuracy, acpl, counts, estElo: estimateElo(accuracy, acpl), moves: mine.length, reliable: counted.length >= 8 };
  };

  return { version: 1, depth, plies, white: summarize('w'), black: summarize('b'), opening, phaseErrors, tags: [...tags] };
}

/** Avaliação (POV brancas) em "barra" de 0..1. */
export function evalToBar(s: Score | undefined): number {
  if (!s) return 0.5;
  return scoreWin(s);
}

export { scoreToCp };
