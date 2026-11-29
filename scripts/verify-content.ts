// Verifica todo o conteúdo do currículo:
//  - FENs válidas, lances legais nas demonstrações;
//  - exercícios: cada lance do aluno é o melhor (ou equivalente) segundo o Stockfish;
//  - avisa quando há mais de um lance igualmente bom (exercício ambíguo).
// Uso: npx tsx scripts/verify-content.ts [moduloId...]   (requer stockfish nativo: STOCKFISH=/caminho)
import { spawn } from 'node:child_process';
import { Chess, validateFen } from 'chess.js';
import { MODULES } from '../src/data/curriculum';
import type { Exercise } from '../src/data/types';

const SF = process.env.STOCKFISH ?? '/usr/games/stockfish';
const DEPTH = parseInt(process.env.DEPTH ?? '18', 10);

class Engine {
  private p = spawn(SF);
  private buf = '';
  private waiters: { pred: (l: string) => boolean; res: (l: string) => void }[] = [];
  private lines: string[] = [];
  constructor() {
    this.p.stdout.on('data', (d) => {
      this.buf += d.toString();
      let i;
      while ((i = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, i).trim();
        this.buf = this.buf.slice(i + 1);
        this.lines.push(line);
        this.waiters = this.waiters.filter((w) => {
          if (w.pred(line)) {
            w.res(line);
            return false;
          }
          return true;
        });
      }
    });
    this.send('uci');
    this.send('setoption name Threads value 4');
    this.send('setoption name Hash value 128');
  }
  send(c: string) {
    this.p.stdin.write(c + '\n');
  }
  wait(pred: (l: string) => boolean) {
    return new Promise<string>((res) => this.waiters.push({ pred, res }));
  }
  async analyse(fen: string, multipv = 3, depth = DEPTH) {
    this.lines = [];
    this.send(`setoption name MultiPV value ${multipv}`);
    this.send('isready');
    await this.wait((l) => l === 'readyok');
    this.send(`position fen ${fen}`);
    this.send(`go depth ${depth}`);
    await this.wait((l) => l.startsWith('bestmove'));
    const res = new Map<number, { move: string; cp: number }>();
    for (const l of this.lines) {
      if (!l.startsWith('info') || !l.includes(' pv ') || l.includes('bound')) continue;
      const t = l.split(' ');
      const mpv = parseInt(t[t.indexOf('multipv') + 1] ?? '1', 10);
      const si = t.indexOf('score');
      const kind = t[si + 1];
      const v = parseInt(t[si + 2], 10);
      const cp = kind === 'mate' ? (v > 0 ? 100000 - v * 100 : -100000 - v * 100) : v;
      res.set(mpv, { move: t[t.indexOf('pv') + 1], cp });
    }
    return [...res.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
  }
  quit() {
    this.send('quit');
  }
}

const W = (cp: number) => 1 / (1 + Math.exp(-0.00368208 * Math.max(-3000, Math.min(3000, cp))));

let errors = 0;
let warnings = 0;
const err = (where: string, msg: string) => {
  errors++;
  console.log(`  ✗ ${where}: ${msg}`);
};
const warn = (where: string, msg: string) => {
  warnings++;
  console.log(`  ⚠ ${where}: ${msg}`);
};

function checkFen(where: string, fen: string, allowNoKings = false) {
  const v = validateFen(fen);
  if (!v.ok) {
    if (allowNoKings && /king/i.test(v.error ?? '')) {
      try {
        new Chess(fen, { skipValidation: true });
        return true;
      } catch (e) {
        err(where, `FEN inválida: ${fen} (${String(e)})`);
        return false;
      }
    }
    err(where, `FEN inválida: ${fen} (${v.error})`);
    return false;
  }
  // lado que NÃO joga não pode estar em xeque
  const parts = fen.split(' ');
  parts[1] = parts[1] === 'w' ? 'b' : 'w';
  parts[3] = '-';
  try {
    const g = new Chess(parts.join(' '));
    if (g.inCheck()) err(where, `posição ilegal: o lado que não joga está em xeque (${fen})`);
  } catch {
    /* ignore */
  }
  return true;
}

/** Menor número de lances para capturar todas as peças pretas (que não se movem), ou null. */
function collectMinMoves(fen: string, limit: number): number | null {
  const setW = (f: string) => {
    const p = f.split(' ');
    p[1] = 'w';
    p[3] = '-';
    return p.join(' ');
  };
  const left = (f: string) => new Chess(f, { skipValidation: true }).board().flat().filter((x) => x && x.color === 'b' && x.type !== 'k').length;
  let frontier = [fen];
  const seen = new Set([fen.split(' ')[0]]);
  for (let d = 1; d <= limit; d++) {
    const next: string[] = [];
    for (const f of frontier) {
      for (const m of new Chess(f, { skipValidation: true }).moves({ verbose: true })) {
        const c = new Chess(f, { skipValidation: true });
        c.move(m);
        const nf = setW(c.fen());
        if (seen.has(nf.split(' ')[0])) continue;
        seen.add(nf.split(' ')[0]);
        if (left(nf) === 0) return d;
        next.push(nf);
      }
    }
    frontier = next;
  }
  return null;
}

async function checkExercise(eng: Engine, where: string, ex: Exercise) {
  if (!checkFen(where, ex.fen)) return;
  const g = new Chess(ex.fen);
  for (let i = 0; i < ex.solution.length; i++) {
    const u = ex.solution[i];
    const fenBefore = g.fen();
    let m;
    try {
      m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      err(where, `lance ilegal na solução: ${u} (índice ${i}) em ${fenBefore}`);
      return;
    }
    if (i % 2 === 1) continue; // lance do adversário: só legalidade
    if (g.isCheckmate()) continue;
    const lines = await eng.analyse(fenBefore, 3);
    if (!lines.length) continue;
    const best = lines[0];
    const after = await eng.analyse(g.fen(), 1);
    const myCp = after.length ? -after[0].cp : 0;
    const loss = W(best.cp) - W(myCp);
    if (best.move !== u && loss > 0.04) {
      err(where, `lance ${i} (${m.san}) não é o melhor: melhor ${best.move} (${best.cp}) vs ${myCp}; perda ${(loss * 100).toFixed(1)}% — ${fenBefore}`);
    }
    if (i === 0) {
      const mateBest = best.cp > 90000;
      const realAlts = lines.filter((l) => {
        if (l.move === u || (ex.alternatives ?? []).includes(l.move)) return false;
        if (mateBest) return l.cp >= Math.max(myCp, best.cp) && l.cp > 90000 && !(ex.acceptAnyMate ?? true) ? true : l.cp > 90000 && l.cp >= myCp && l.cp >= best.cp - 0 && myCp < best.cp;
        return W(best.cp) - W(l.cp) < 0.02;
      });
      if (realAlts.length) warn(where, `outros lances igualmente bons: ${realAlts.map((l) => `${l.move}(${l.cp})`).join(', ')} [solução ${u}, ${myCp}] — ${fenBefore}`);
      if (W(myCp) < 0.5 && best.cp > -50) warn(where, `após a solução a posição não é favorável (${myCp}) — ${fenBefore}`);
    }
  }
}

async function main() {
  const only = process.argv.slice(2);
  const eng = new Engine();
  for (const m of MODULES) {
    if (only.length && !only.includes(m.id)) continue;
    console.log(`\n== ${m.id} ${m.title} (${m.eloStart}→${m.eloEnd})`);
    for (const l of m.lessons) {
      for (const [si, st] of l.steps.entries()) {
        const where = `${l.id}#${si}`;
        if (st.type === 'diagram') checkFen(where, st.fen, true);
        if (st.type === 'collect' && checkFen(where, st.fen, true)) {
          const limit = st.maxMoves ?? 12;
          const min = collectMinMoves(st.fen, limit);
          if (min === null) err(where, `minijogo sem solução em até ${limit} lances: ${st.fen}`);
          else if (min < limit - 3) warn(where, `limite folgado: mínimo ${min}, limite ${limit}`);
        }
        if (st.type === 'quiz' && st.fen) checkFen(where, st.fen);
        if (st.type === 'quiz' && (st.answer < 0 || st.answer >= st.options.length)) err(where, 'resposta fora das opções');
        if (st.type === 'line') {
          const g = new Chess(st.fen ?? undefined);
          for (const mv of st.moves) {
            try {
              g.move(mv);
            } catch {
              err(where, `lance inválido na linha: ${mv}`);
              break;
            }
          }
        }
        if (st.type === 'exercise') await checkExercise(eng, where, st);
      }
    }
    const q = m.exam.theory.questions;
    if (q.length < m.exam.theory.count) err(m.id, `apenas ${q.length} perguntas para sortear ${m.exam.theory.count}`);
    const ids = new Set<string>();
    for (const qq of q) {
      if (ids.has(qq.id)) err(m.id, `id de pergunta repetido ${qq.id}`);
      ids.add(qq.id);
      if (qq.answer < 0 || qq.answer >= qq.options.length) err(`${m.id}/${qq.id}`, 'resposta fora das opções');
      if (qq.fen) checkFen(`${m.id}/${qq.id}`, qq.fen);
    }
    for (const c of m.exam.practical) {
      if (c.type === 'game' && c.fen) checkFen(`${m.id}/${c.id}`, c.fen);
      if (c.type === 'puzzles') {
        if (c.required > c.puzzles.length + (c.bank?.count ?? 0)) err(`${m.id}/${c.id}`, 'required > puzzles');
        for (const [k, pz] of c.puzzles.entries()) await checkExercise(eng, `${m.id}/${c.id}#${k}`, pz);
      }
    }
  }
  eng.quit();
  console.log(`\n${errors} erro(s), ${warnings} aviso(s)`);
  process.exit(errors ? 1 : 0);
}

main();
