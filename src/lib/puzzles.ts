// Banco de puzzles verificados (carregado sob demanda).
export interface Puzzle {
  id: string;
  fen: string;
  moves: string; // 1º lance = adversário; depois a solução
  rating: number;
  themes: string[];
}

let bank: Promise<Puzzle[]> | null = null;
export function loadPuzzles(): Promise<Puzzle[]> {
  if (!bank) bank = import('../data/puzzles.json').then((m) => m.default as unknown as Puzzle[]);
  return bank;
}
