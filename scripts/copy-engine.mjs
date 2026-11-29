// Copia o motor Stockfish (WASM, versão "lite single-threaded") de node_modules para public/engine.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'stockfish', 'bin');
const dest = join(root, 'public', 'engine');
// lite-single (WASM) é o motor principal; asm.js é a reserva para ambientes que bloqueiam WebAssembly.
const files = ['stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm', 'stockfish-18-asm.js'];

if (!existsSync(src)) {
  console.warn('[copy-engine] node_modules/stockfish não encontrado — pulei a cópia.');
  process.exit(0);
}
mkdirSync(dest, { recursive: true });
for (const f of files) copyFileSync(join(src, f), join(dest, f));
console.log('[copy-engine] Stockfish copiado para public/engine');
