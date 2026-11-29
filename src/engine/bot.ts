// Bots com força calibrada por ELO.
// - ELO >= 1350: usa o modo oficial do Stockfish (UCI_LimitStrength + UCI_Elo).
// - ELO < 1350: o Stockfish calcula vários lances candidatos (MultiPV) e o bot escolhe
//   com aleatoriedade controlada (e erros ocasionais), imitando jogadores iniciantes.

import { getEngine, scoreToCp, type Score } from './engine';
import { makeGame, tryMove, moveToUci } from '../lib/chess';
import { loadOpenings } from '../lib/openings';

export interface BotDecision {
  uci: string;
  /** avaliação do ponto de vista do bot (quando disponível) */
  evalForBot?: Score;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function botParams(elo: number) {
  const t = Math.max(0, Math.min(1, (elo - 400) / (1350 - 400)));
  return {
    randomP: lerp(0.2, 0.025, t), // chance de um lance "aleatório"
    temp: lerp(260, 45, t), // temperatura (em centipeões) da escolha entre candidatos
    depth: Math.round(lerp(1, 7, t)),
    multipv: 6,
    bookP: elo < 700 ? 0.25 : elo < 1100 ? 0.6 : 0.9, // chance de seguir o livro de aberturas
  };
}

function softmaxPick<T>(items: T[], weight: (x: T) => number): T {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i];
    if (r <= 0) return items[i];
  }
  return items[0];
}

export async function chooseBotMove(fen: string, elo: number, historySan: string[], useBook = true): Promise<BotDecision> {
  const engine = getEngine();
  const game = makeGame(fen);
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) throw new Error('Sem lances legais');
  if (legal.length === 1) return { uci: moveToUci(legal[0]) };

  // Livro de aberturas para dar variedade (somente partindo da posição inicial)
  const p = botParams(elo);
  if (useBook && historySan.length < 14 && Math.random() < p.bookP) {
    try {
      const book = await loadOpenings();
      const san = book.randomContinuation(historySan);
      if (san) {
        const g = makeGame(fen);
        const m = g.move(san);
        if (m) return { uci: moveToUci(m) };
      }
    } catch {
      /* sem livro, segue */
    }
  }

  if (elo >= 1350) {
    const full = elo >= 3000;
    const movetime = Math.round(lerp(250, 1500, Math.min(1, (elo - 1350) / 1650)));
    const res = await engine.analyze(fen, { movetime, limitElo: full ? undefined : elo });
    const uci = res.bestMove ?? moveToUci(legal[0]);
    return { uci, evalForBot: res.lines[0]?.score };
  }

  // Bots iniciantes
  if (Math.random() < p.randomP) {
    // lance aleatório, mas com leve preferência por lances "naturais" (capturas e desenvolvimento)
    const m = softmaxPick(legal, (mv) => (mv.captured ? 2.5 : 1) * (mv.piece === 'k' ? 0.4 : 1));
    return { uci: moveToUci(m) };
  }
  const res = await engine.analyze(fen, { depth: p.depth, multipv: Math.min(p.multipv, legal.length) });
  const lines = res.lines.filter((l) => l.pv.length > 0);
  if (lines.length === 0) return { uci: res.bestMove ?? moveToUci(legal[0]) };
  const best = scoreToCp(lines[0].score);
  const pick = softmaxPick(lines, (l) => Math.exp(-(best - scoreToCp(l.score)) / p.temp));
  const ok = tryMove(makeGame(fen), pick.pv[0]);
  return { uci: ok ? pick.pv[0] : lines[0].pv[0], evalForBot: lines[0].score };
}
