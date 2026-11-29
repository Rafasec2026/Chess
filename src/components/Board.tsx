import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Square as BoardSquare, Piece } from 'react-chessboard/dist/chessboard/types';
import { makeGame, isPromotionMove, type Square } from '../lib/chess';
import { useProgress } from '../store/progress';
import type { ArrowSpec } from '../data/types';

export const BOARD_THEMES: Record<string, { light: string; dark: string }> = {
  verde: { light: '#ebecd0', dark: '#739552' },
  madeira: { light: '#f0d9b5', dark: '#b58863' },
  azul: { light: '#dee3e6', dark: '#8ca2ad' },
  cinza: { light: '#e0e0e0', dark: '#8c8c8c' },
};

const ARROW_COLORS: Record<string, string> = {
  green: 'rgba(21, 120, 27, 0.8)',
  red: 'rgba(200, 40, 40, 0.8)',
  blue: 'rgba(40, 100, 200, 0.8)',
  yellow: 'rgba(230, 170, 0, 0.85)',
};

export interface BoardProps {
  fen: string;
  orientation?: 'white' | 'black';
  /** cor que pode mover peças ('w'/'b'), 'both' ou false */
  movable?: 'w' | 'b' | 'both' | false;
  onMove?: (from: string, to: string, promotion?: string) => boolean;
  arrows?: ArrowSpec[];
  highlights?: string[];
  squareStyles?: Record<string, CSSProperties>;
  lastMove?: [string, string] | null;
  id?: string;
  /** força exibir xeque no rei (padrão: calculado) */
  showCheck?: boolean;
  /** usado nos minijogos sem rei */
  skipLegality?: boolean;
  /** chamado quando o aluno tenta um lance ilegal com uma peça sua */
  onIllegal?: (from: string, to: string) => void;
}

export default function Board({
  fen,
  orientation = 'white',
  movable = false,
  onMove,
  arrows = [],
  highlights = [],
  squareStyles = {},
  lastMove = null,
  id = 'board',
  showCheck = true,
  onIllegal,
}: BoardProps) {
  const settings = useProgress((s) => s.settings);
  const theme = BOARD_THEMES[settings.boardTheme] ?? BOARD_THEMES.verde;
  const [selected, setSelected] = useState<string | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string; color: 'w' | 'b' } | null>(null);

  const game = useMemo(() => makeGame(fen), [fen]);
  useEffect(() => {
    setSelected(null);
    setPromo(null);
  }, [fen]);

  const turn = game.turn();
  const canMoveColor = (c: 'w' | 'b') => movable === 'both' || movable === c;
  const canInteract = !!movable && canMoveColor(turn);

  const legalTargets = useMemo(() => {
    if (!selected) return [] as { to: string; capture: boolean }[];
    return game.moves({ square: selected as Square, verbose: true }).map((m) => ({ to: m.to, capture: !!m.captured }));
  }, [selected, game]);

  const attempt = (from: string, to: string): boolean => {
    if (!onMove) return false;
    const legal = game.moves({ square: from as Square, verbose: true }).some((m) => m.to === to);
    if (!legal) return false;
    if (isPromotionMove(game, from, to)) {
      if (settings.autoQueen) return onMove(from, to, 'q');
      setPromo({ from, to, color: turn });
      return true; // a peça fica na casa até a escolha
    }
    return onMove(from, to);
  };

  const onDrop = (from: BoardSquare, to: BoardSquare): boolean => {
    setSelected(null);
    if (!canInteract) return false;
    const ok = attempt(from, to);
    if (!ok && from !== to) onIllegal?.(from, to);
    return ok;
  };

  const onSquareClick = (sq: BoardSquare) => {
    if (!canInteract) return;
    const piece = game.get(sq as Square);
    if (selected) {
      if (sq === selected) {
        setSelected(null);
        return;
      }
      if (legalTargets.some((t) => t.to === sq)) {
        const from = selected;
        setSelected(null);
        attempt(from, sq);
        return;
      }
      if (!piece || piece.color !== turn) {
        onIllegal?.(selected, sq);
        setSelected(null);
        return;
      }
    }
    if (piece && piece.color === turn) setSelected(sq);
    else setSelected(null);
  };

  const styles: Record<string, CSSProperties> = {};
  if (lastMove) {
    styles[lastMove[0]] = { background: 'rgba(255, 220, 60, 0.42)' };
    styles[lastMove[1]] = { background: 'rgba(255, 220, 60, 0.55)' };
  }
  for (const h of highlights) styles[h] = { ...styles[h], boxShadow: 'inset 0 0 0 4px rgba(60, 140, 255, 0.75)', background: 'rgba(60,140,255,0.18)' };
  if (showCheck && game.inCheck()) {
    const board = game.board();
    for (const row of board)
      for (const p of row)
        if (p && p.type === 'k' && p.color === turn) styles[p.square] = { background: 'radial-gradient(circle, rgba(255,0,0,0.85) 0%, rgba(255,0,0,0.35) 45%, transparent 75%)' };
  }
  if (selected) styles[selected] = { ...styles[selected], background: 'rgba(20, 85, 30, 0.5)' };
  for (const t of legalTargets) {
    styles[t.to] = {
      ...styles[t.to],
      background: t.capture
        ? 'radial-gradient(circle, transparent 58%, rgba(0,0,0,0.22) 60%)'
        : 'radial-gradient(circle, rgba(0,0,0,0.22) 22%, transparent 24%)',
      cursor: 'pointer',
    };
  }
  for (const [k, v] of Object.entries(squareStyles)) styles[k] = { ...styles[k], ...v };

  const customArrows = arrows.map(([a, b, c]) => [a, b, ARROW_COLORS[c ?? 'green'] ?? c] as [BoardSquare, BoardSquare, string]);

  return (
    <div className="board-wrap">
      <Chessboard
        id={id}
        position={fen}
        boardOrientation={orientation}
        arePiecesDraggable={canInteract}
        isDraggablePiece={({ piece }: { piece: Piece }) => canInteract && piece[0] === turn}
        onPieceDrop={onDrop}
        onSquareClick={onSquareClick}
        onPromotionCheck={() => false}
        customSquareStyles={styles as never}
        customArrows={customArrows}
        areArrowsAllowed={true}
        animationDuration={180}
        showBoardNotation={settings.showCoords}
        customLightSquareStyle={{ backgroundColor: theme.light }}
        customDarkSquareStyle={{ backgroundColor: theme.dark }}
        customBoardStyle={{ borderRadius: '6px', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' }}
      />
      {promo && (
        <div className="promo-overlay" onClick={() => setPromo(null)}>
          <div className="promo-box" onClick={(e) => e.stopPropagation()}>
            <div className="promo-title">Promover para:</div>
            <div className="promo-options">
              {(['q', 'r', 'b', 'n'] as const).map((p) => (
                <button
                  key={p}
                  className="promo-btn"
                  onClick={() => {
                    const pr = promo;
                    setPromo(null);
                    onMove?.(pr.from, pr.to, p);
                  }}
                >
                  <span className="promo-piece">{pieceGlyph(promo.color, p)}</span>
                  <span className="promo-name">{{ q: 'Dama', r: 'Torre', b: 'Bispo', n: 'Cavalo' }[p]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function pieceGlyph(color: 'w' | 'b', p: string) {
  const w: Record<string, string> = { q: '♕', r: '♖', b: '♗', n: '♘' };
  const b: Record<string, string> = { q: '♛', r: '♜', b: '♝', n: '♞' };
  return color === 'w' ? w[p] : b[p];
}
