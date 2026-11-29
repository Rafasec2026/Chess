export const THEME_NAMES: Record<string, string> = {
  mate: 'Mate', mateIn1: 'Mate em 1', mateIn2: 'Mate em 2', mateIn3: 'Mate em 3', mateIn4: 'Mate em 4', mateIn5: 'Mate em 5+',
  fork: 'Garfo', pin: 'Cravada', skewer: 'Espeto', discoveredAttack: 'Ataque descoberto', doubleCheck: 'Xeque duplo',
  hangingPiece: 'Peça solta', sacrifice: 'Sacrifício', promotion: 'Promoção', underPromotion: 'Subpromoção',
  backRankMate: 'Mate do corredor', smotheredMate: 'Mate sufocado', endgame: 'Final', rookEndgame: 'Final de torres',
  pawnEndgame: 'Final de peões', opening: 'Abertura', middlegame: 'Meio-jogo', advantage: 'Vantagem', crushing: 'Esmagador',
  oneMove: '1 lance', short: 'Curto', long: 'Longo', veryLong: 'Muito longo', enPassant: 'En passant', castling: 'Roque',
};

export const THEME_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'mateIn1', label: 'Mate em 1' },
  { id: 'mateIn2', label: 'Mate em 2' },
  { id: 'mate', label: 'Todos os mates' },
  { id: 'fork', label: 'Garfo' },
  { id: 'pin', label: 'Cravada' },
  { id: 'skewer', label: 'Espeto' },
  { id: 'discoveredAttack', label: 'Descoberto' },
  { id: 'sacrifice', label: 'Sacrifício' },
  { id: 'hangingPiece', label: 'Peça solta' },
  { id: 'promotion', label: 'Promoção' },
  { id: 'endgame', label: 'Finais' },
  { id: 'long', label: 'Longos' },
];
