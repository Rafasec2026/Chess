// Wrapper do Stockfish (WASM, roda num Web Worker) com fila de tarefas e API baseada em Promises.

export interface Score {
  cp?: number; // centipeões, do ponto de vista de quem joga na posição
  mate?: number; // mate em N (positivo: quem joga dá mate)
}

export interface PvLine {
  multipv: number;
  depth: number;
  score: Score;
  pv: string[]; // UCI
}

export interface AnalysisResult {
  bestMove: string | null;
  lines: PvLine[];
  depth: number;
}

export interface AnalyzeOptions {
  depth?: number;
  movetime?: number;
  nodes?: number;
  multipv?: number;
  /** limita a força (UCI_LimitStrength) a este ELO (1320–3190) */
  limitElo?: number;
  skillLevel?: number;
  onInfo?: (lines: PvLine[]) => void;
  signal?: AbortSignal;
}

type Listener = (line: string) => void;

const ENGINE_FILES = [
  { file: 'engine/stockfish-18-lite-single.js', timeout: 20000 }, // WASM (rápido)
  { file: 'engine/stockfish-18-asm.js', timeout: 60000 }, // reserva sem WebAssembly
];

function engineUrl(file: string): string {
  return new URL(file, document.baseURI).href;
}

export class AbortedError extends Error {
  constructor() {
    super('aborted');
  }
}

class StockfishEngine {
  private worker: Worker | null = null;
  private readyPromise: Promise<void> | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private listeners = new Set<Listener>();
  private opts: Record<string, string> = {};
  private busy = false;
  public failed: string | null = null;

  private start(): Promise<void> {
    if (this.readyPromise) return this.readyPromise;
    this.readyPromise = (async () => {
      let lastErr: unknown = null;
      for (const f of ENGINE_FILES) {
        try {
          await this.boot(engineUrl(f.file), f.timeout);
          this.failed = null;
          return;
        } catch (e) {
          lastErr = e;
          this.worker?.terminate();
          this.worker = null;
          this.listeners.clear();
        }
      }
      this.failed = String((lastErr as Error)?.message ?? lastErr ?? 'Falha ao carregar o motor');
      this.readyPromise = null;
      throw new Error(this.failed);
    })();
    return this.readyPromise;
  }

  private boot(url: string, timeoutMs: number): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let done = false;
      const fail = (msg: string) => {
        if (done) return;
        done = true;
        reject(new Error(msg));
      };
      try {
        this.worker = new Worker(url);
      } catch (e) {
        fail(String(e));
        return;
      }
      this.worker.onmessage = (e: MessageEvent) => {
        const text = typeof e.data === 'string' ? e.data : String(e.data);
        for (const line of text.split('\n')) if (line) this.listeners.forEach((l) => l(line));
      };
      this.worker.onerror = (e) => fail(e.message || 'Falha ao carregar o motor');
      const timer = setTimeout(() => fail('Tempo esgotado ao iniciar o motor'), timeoutMs);
      this.opts = {};
      this.waitFor((l) => l === 'uciok').then(async () => {
        this.send('setoption name Hash value 32');
        this.send('isready');
        await this.waitFor((l) => l === 'readyok');
        clearTimeout(timer);
        if (!done) {
          done = true;
          resolve();
        }
      });
      this.send('uci');
    });
  }

  private send(cmd: string) {
    this.worker?.postMessage(cmd);
  }

  private waitFor(pred: (line: string) => boolean): Promise<string> {
    return new Promise((resolve) => {
      const l: Listener = (line) => {
        if (pred(line)) {
          this.listeners.delete(l);
          resolve(line);
        }
      };
      this.listeners.add(l);
    });
  }

  private setOption(name: string, value: string | number | boolean) {
    const v = String(value);
    if (this.opts[name] === v) return;
    this.opts[name] = v;
    this.send(`setoption name ${name} value ${v}`);
  }

  /** Garante que o motor está carregado (útil para mostrar "carregando"). */
  async init(): Promise<void> {
    await this.start();
  }

  isBusy() {
    return this.busy;
  }

  analyze(fen: string, o: AnalyzeOptions = {}): Promise<AnalysisResult> {
    const job = async (): Promise<AnalysisResult> => {
      if (o.signal?.aborted) throw new AbortedError();
      await this.start();
      this.busy = true;
      try {
        const multipv = o.multipv ?? 1;
        this.setOption('MultiPV', multipv);
        if (o.limitElo) {
          this.setOption('UCI_LimitStrength', true);
          this.setOption('UCI_Elo', Math.max(1320, Math.min(3190, Math.round(o.limitElo))));
        } else {
          this.setOption('UCI_LimitStrength', false);
        }
        this.setOption('Skill Level', o.skillLevel ?? 20);
        this.send('isready');
        await this.waitFor((l) => l === 'readyok');

        const lines = new Map<number, PvLine>();
        let maxDepth = 0;
        const onLine: Listener = (line) => {
          if (!line.startsWith('info') || !line.includes(' pv ')) return;
          if (line.includes('lowerbound') || line.includes('upperbound')) return;
          const t = line.split(' ');
          const get = (k: string) => {
            const i = t.indexOf(k);
            return i >= 0 ? t[i + 1] : undefined;
          };
          const depth = parseInt(get('depth') ?? '0', 10);
          const mpv = parseInt(get('multipv') ?? '1', 10);
          const si = t.indexOf('score');
          if (si < 0) return;
          const kind = t[si + 1];
          const val = parseInt(t[si + 2], 10);
          const score: Score = kind === 'mate' ? { mate: val } : { cp: val };
          const pv = t.slice(t.indexOf('pv') + 1);
          lines.set(mpv, { multipv: mpv, depth, score, pv });
          if (depth > maxDepth) maxDepth = depth;
          o.onInfo?.([...lines.values()].sort((a, b) => a.multipv - b.multipv));
        };
        this.listeners.add(onLine);
        const abort = () => this.send('stop');
        o.signal?.addEventListener('abort', abort);
        this.send(`position fen ${fen}`);
        const go = o.depth ? `depth ${o.depth}` : o.nodes ? `nodes ${o.nodes}` : `movetime ${o.movetime ?? 1000}`;
        this.send(`go ${go}`);
        const bm = await this.waitFor((l) => l.startsWith('bestmove'));
        this.listeners.delete(onLine);
        o.signal?.removeEventListener('abort', abort);
        const best = bm.split(' ')[1];
        if (o.signal?.aborted) throw new AbortedError();
        return {
          bestMove: best && best !== '(none)' ? best : null,
          lines: [...lines.values()].sort((a, b) => a.multipv - b.multipv),
          depth: maxDepth,
        };
      } finally {
        this.busy = false;
      }
    };
    const p = this.queue.then(job, job);
    this.queue = p.catch(() => undefined);
    return p;
  }

  async newGame() {
    await this.start();
    this.queue = this.queue.then(async () => {
      this.send('ucinewgame');
      this.send('isready');
      await this.waitFor((l) => l === 'readyok');
    });
    return this.queue;
  }
}

let instance: StockfishEngine | null = null;
export function getEngine(): StockfishEngine {
  if (!instance) instance = new StockfishEngine();
  return instance;
}

/** Score -> centipeões limitados (mate vira ±(10000 - N)). */
export function scoreToCp(s: Score): number {
  if (s.mate !== undefined) {
    if (s.mate === 0) return -10000;
    return s.mate > 0 ? 10000 - s.mate * 10 : -10000 - s.mate * 10;
  }
  return s.cp ?? 0;
}

export function negate(s: Score): Score {
  return s.mate !== undefined ? { mate: -s.mate } : { cp: -(s.cp ?? 0) };
}

export function formatScore(s: Score | undefined, pov: 'w' | 'b' = 'w'): string {
  if (!s) return '';
  const sign = pov === 'w' ? 1 : -1;
  if (s.mate !== undefined) {
    if (s.mate === 0) return '#';
    const m = s.mate * sign;
    return m > 0 ? `M${m}` : `-M${-m}`;
  }
  const v = ((s.cp ?? 0) * sign) / 100;
  if (Math.abs(v) < 0.05) return '0.0';
  return (v > 0 ? '+' : '') + v.toFixed(1);
}
