import { Chess, type Move, type Square, type PieceSymbol, type Color } from 'chess.js';

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export type NotationStyle = 'pt' | 'en' | 'figurine';

const PT: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
const FIG_W: Record<string, string> = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘' };
const FIG_B: Record<string, string> = { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞' };

/** Converte SAN (inglês) para a notação escolhida. */
export function formatSan(san: string, style: NotationStyle, color: Color = 'w'): string {
  if (style === 'en') return san;
  if (style === 'pt') return san.replace(/[KQRBN]/g, (c) => PT[c] ?? c);
  const fig = color === 'w' ? FIG_W : FIG_B;
  return san.replace(/[KQRBN]/g, (c) => fig[c] ?? c);
}

export function uciToObj(uci: string): { from: Square; to: Square; promotion?: string } {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: uci.length > 4 ? uci[4] : undefined,
  };
}

export function moveToUci(m: Pick<Move, 'from' | 'to' | 'promotion'>): string {
  return m.from + m.to + (m.promotion ?? '');
}

/** Cria um Chess a partir de FEN; aceita posições sem rei (minijogos) quando necessário. */
export function makeGame(fen: string = START_FEN): Chess {
  try {
    return new Chess(fen);
  } catch {
    return new Chess(fen, { skipValidation: true });
  }
}

/** Tenta jogar um lance UCI; retorna o Move ou null. */
export function tryMove(game: Chess, uci: string): Move | null {
  try {
    return game.move(uciToObj(uci));
  } catch {
    return null;
  }
}

/** Converte uma sequência UCI em SAN a partir de uma FEN. */
export function uciLineToSan(fen: string, ucis: string[], max = 99): string[] {
  const g = makeGame(fen);
  const out: string[] = [];
  for (const u of ucis.slice(0, max)) {
    const m = tryMove(g, u);
    if (!m) break;
    out.push(m.san);
  }
  return out;
}

/** Saldo material do ponto de vista de `color`. */
export function materialBalance(game: Chess, color: Color): number {
  let total = 0;
  for (const row of game.board()) {
    for (const sq of row) {
      if (!sq) continue;
      const v = PIECE_VALUE[sq.type];
      total += sq.color === color ? v : -v;
    }
  }
  return total;
}

/** Material total de peças (sem peões e reis) de ambos os lados. */
export function pieceMaterial(game: Chess): number {
  let total = 0;
  for (const row of game.board()) for (const sq of row) if (sq && sq.type !== 'p' && sq.type !== 'k') total += PIECE_VALUE[sq.type];
  return total;
}

export function otherColor(c: Color): Color {
  return c === 'w' ? 'b' : 'w';
}

export function colorName(c: Color): string {
  return c === 'w' ? 'Brancas' : 'Pretas';
}

/** Define o lado a jogar numa FEN (usado nos minijogos em que o adversário não se move). */
export function setTurn(fen: string, turn: Color): string {
  const parts = fen.split(' ');
  parts[1] = turn;
  parts[3] = '-';
  return parts.join(' ');
}

export function isPromotionMove(game: Chess, from: string, to: string): boolean {
  const piece = game.get(from as Square);
  if (!piece || piece.type !== 'p') return false;
  const rank = to[1];
  if (!((piece.color === 'w' && rank === '8') || (piece.color === 'b' && rank === '1'))) return false;
  return game.moves({ square: from as Square, verbose: true }).some((m) => m.to === to);
}

/** PGN simples a partir de lances SAN. */
export function buildPgn(sans: string[], headers: Record<string, string>, startFen?: string): string {
  const h = { ...headers };
  if (startFen && startFen !== START_FEN) {
    h.SetUp = '1';
    h.FEN = startFen;
  }
  const head = Object.entries(h)
    .map(([k, v]) => `[${k} "${v.replace(/"/g, "'")}"]`)
    .join('\n');
  const startColor = startFen ? (startFen.split(' ')[1] as Color) : 'w';
  let moveNo = startFen ? parseInt(startFen.split(' ')[5] || '1', 10) : 1;
  const parts: string[] = [];
  let turn = startColor;
  sans.forEach((san, i) => {
    if (turn === 'w') parts.push(`${moveNo}. ${san}`);
    else parts.push(i === 0 ? `${moveNo}... ${san}` : san);
    if (turn === 'b') moveNo++;
    turn = otherColor(turn);
  });
  return `${head}\n\n${parts.join(' ')} ${headers.Result ?? '*'}`;
}

export function squareColorIsLight(sq: string): boolean {
  const file = sq.charCodeAt(0) - 97;
  const rank = parseInt(sq[1], 10) - 1;
  return (file + rank) % 2 === 1;
}

/** Peças que valem algo e estão atacadas sem defesa adequada após um lance (heurística simples). */
export function isHanging(game: Chess, square: Square): boolean {
  const piece = game.get(square);
  if (!piece || piece.type === 'k') return false;
  const enemy = otherColor(piece.color);
  const attackers = game.attackers(square, enemy);
  if (attackers.length === 0) return false;
  const defenders = game.attackers(square, piece.color);
  if (defenders.length === 0) return true;
  const minAtt = Math.min(...attackers.map((s) => PIECE_VALUE[game.get(s)!.type] || 100));
  return minAtt < PIECE_VALUE[piece.type];
}

export { Chess };
export type { Move, Square, Color, PieceSymbol };

/** Substitui marcadores [[w:Nf3]] pela notação escolhida. */
export function renderSanTokens(text: string, style: NotationStyle): string {
  return text.replace(/\[\[([wb]):([^\]]+)\]\]/g, (_, c: Color, san: string) => formatSan(san, style, c));
}
