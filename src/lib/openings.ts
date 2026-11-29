// Livro de aberturas (dados CC0 do projeto lichess-org/chess-openings, nomes traduzidos).

type Row = [string, string, string]; // eco, nome, lances SAN separados por espaço

let cache: Promise<OpeningBook> | null = null;

export interface OpeningInfo {
  eco: string;
  name: string;
  plies: number;
}

// Famílias "populares" usadas pelos bots para variar as aberturas de forma realista.
const BOT_FAMILIES = [
  'Abertura Italiana', 'Giuoco Piano', 'Abertura Espanhola', 'Defesa Siciliana', 'Defesa Francesa', 'Defesa Caro-Kann',
  'Gambito da Dama', 'Defesa Eslava', 'Defesa Semi-Eslava', 'Defesa Índia do Rei', 'Defesa Nimzo-Índia', 'Abertura Inglesa',
  'Abertura Escocesa', 'Defesa Petrov', 'Jogo dos Quatro Cavalos', 'Defesa Escandinava', 'Defesa Índia da Dama',
  'Defesa Grünfeld', 'Sistema Londres', 'Abertura Réti', 'Defesa Pirc', 'Abertura Catalã', 'Defesa dos Dois Cavalos',
  'Jogo do Peão da Dama', 'Jogo do Peão do Rei', 'Abertura Vienense', 'Defesa Philidor', 'Defesa Holandesa',
];

export class OpeningBook {
  private byMoves = new Map<string, Row>();
  private prefixes = new Set<string>();
  private next = new Map<string, Map<string, number>>(); // prefixo -> próximo lance -> peso

  constructor(rows: Row[]) {
    for (const r of rows) {
      this.byMoves.set(r[2], r);
      const mv = r[2].split(' ');
      const popular = BOT_FAMILIES.some((f) => r[1].startsWith(f));
      for (let i = 1; i <= mv.length; i++) {
        const pre = mv.slice(0, i).join(' ');
        this.prefixes.add(pre);
        if (popular) {
          const key = mv.slice(0, i - 1).join(' ');
          const m = this.next.get(key) ?? new Map<string, number>();
          m.set(mv[i - 1], (m.get(mv[i - 1]) ?? 0) + 1);
          this.next.set(key, m);
        }
      }
    }
  }

  /** Abertura mais específica que corresponde ao início da partida. */
  identify(sans: string[]): OpeningInfo | null {
    let found: OpeningInfo | null = null;
    for (let i = 1; i <= Math.min(sans.length, 40); i++) {
      const key = sans.slice(0, i).join(' ');
      if (!this.prefixes.has(key)) break;
      const r = this.byMoves.get(key);
      if (r) found = { eco: r[0], name: r[1], plies: i };
    }
    return found;
  }

  /** Quantos lances iniciais da partida estão no livro. */
  bookDepth(sans: string[]): number {
    let d = 0;
    for (let i = 1; i <= Math.min(sans.length, 40); i++) {
      if (this.prefixes.has(sans.slice(0, i).join(' '))) d = i;
      else break;
    }
    return d;
  }

  /** Sorteia uma continuação de livro (aberturas populares), ponderada pela quantidade de linhas. */
  randomContinuation(sans: string[]): string | null {
    const m = this.next.get(sans.join(' '));
    if (!m || m.size === 0) return null;
    const entries = [...m.entries()];
    const total = entries.reduce((a, [, w]) => a + Math.sqrt(w), 0);
    let r = Math.random() * total;
    for (const [mv, w] of entries) {
      r -= Math.sqrt(w);
      if (r <= 0) return mv;
    }
    return entries[0][0];
  }
}

export function loadOpenings(): Promise<OpeningBook> {
  if (!cache) {
    cache = import('../data/openings.json').then((m) => new OpeningBook((m.default as unknown) as Row[]));
  }
  return cache;
}
