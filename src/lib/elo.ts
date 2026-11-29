// Sistema de ELO do app: títulos, cálculo de ganho/perda e limites (piso/teto) por módulo.

export const ELO_MIN = 400;
export const ELO_MAX = 3000;

export interface Title {
  min: number;
  name: string;
  short: string;
  color: string;
}

export const TITLES: Title[] = [
  { min: 400, name: 'Iniciante', short: 'INI', color: '#9aa39a' },
  { min: 600, name: 'Novato', short: 'NOV', color: '#8fb38f' },
  { min: 800, name: 'Aprendiz', short: 'APR', color: '#6fbf73' },
  { min: 1000, name: 'Amador', short: 'AMA', color: '#4fb3a9' },
  { min: 1200, name: 'Jogador de Clube', short: 'CLU', color: '#4a9fd8' },
  { min: 1400, name: 'Clube Avançado', short: 'CLA', color: '#5b7fe0' },
  { min: 1600, name: 'Jogador de Torneio', short: 'TOR', color: '#7a68e0' },
  { min: 1800, name: 'Expert', short: 'EXP', color: '#9b5fd6' },
  { min: 2000, name: 'Especialista', short: 'ESP', color: '#b856c4' },
  { min: 2200, name: 'Candidato a Mestre', short: 'CM', color: '#c9529a' },
  { min: 2300, name: 'Mestre FIDE', short: 'FM', color: '#d65a6f' },
  { min: 2400, name: 'Mestre Internacional', short: 'MI', color: '#e0684a' },
  { min: 2500, name: 'Grande Mestre', short: 'GM', color: '#e08a35' },
  { min: 2700, name: 'Grande Mestre de Elite', short: 'GM★', color: '#e0a92a' },
  { min: 3000, name: 'Super Grande Mestre', short: 'SGM', color: '#f2c94c' },
];

export function titleFor(elo: number): Title {
  let t = TITLES[0];
  for (const x of TITLES) if (elo >= x.min) t = x;
  return t;
}

export function nextTitle(elo: number): Title | null {
  return TITLES.find((t) => t.min > elo) ?? null;
}

export function expectedScore(r: number, opp: number): number {
  return 1 / (1 + Math.pow(10, (opp - r) / 400));
}

/** Fator K: maior nas primeiras partidas para o ELO "assentar" rápido. */
export function kFactor(gamesPlayed: number): number {
  if (gamesPlayed < 10) return 40;
  if (gamesPlayed < 30) return 32;
  return 24;
}

export function eloDelta(r: number, opp: number, score: number, gamesPlayed: number): number {
  return Math.round(kFactor(gamesPlayed) * (score - expectedScore(r, opp)));
}

/**
 * Limites do ELO segundo o progresso no currículo.
 *  - piso: ELO certificado pela última prova aprovada (não se cai abaixo dele);
 *  - teto: um ponto abaixo da recompensa do módulo atual — para ultrapassá-lo é preciso passar na prova.
 * Assim os 3000 só são alcançados dominando todo o conteúdo.
 */
export function eloBounds(modules: { id: string; eloStart: number; eloEnd: number }[], passed: Set<string>) {
  let floor = ELO_MIN;
  let ceiling = ELO_MAX;
  for (const m of modules) {
    if (passed.has(m.id)) {
      floor = Math.max(floor, m.eloEnd);
      continue;
    }
    ceiling = m.eloEnd - 1;
    break;
  }
  if (modules.every((m) => passed.has(m.id))) ceiling = ELO_MAX;
  return { floor, ceiling };
}

export function clampElo(elo: number, bounds: { floor: number; ceiling: number }) {
  return Math.max(bounds.floor, Math.min(bounds.ceiling, Math.round(elo)));
}
