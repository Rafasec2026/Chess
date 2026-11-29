// Ferramenta de autoria: imprime a FEN após uma sequência de lances SAN.
// Uso: node scripts/fen.mjs "e4 e5 Nf3 Nc6" ["fen inicial"]
import { Chess } from 'chess.js';
const [moves, start] = process.argv.slice(2);
const g = new Chess(start);
for (const m of moves.split(/\s+/).filter(Boolean)) g.move(m);
console.log(g.fen());
