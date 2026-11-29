// Currículo completo: níveis e módulos (do 400 ao 3000).
import type { Level, Module, LevelId } from './types';
import { ALL_MODULES } from './modules';

export const LEVELS: Level[] = [
  {
    id: 'iniciante',
    name: 'Iniciante',
    description: 'Regras, movimento das peças, mates básicos e princípios de abertura.',
    eloRange: [400, 1000],
    color: '#6fbf73',
  },
  {
    id: 'intermediario',
    name: 'Intermediário',
    description: 'Táticas, padrões de mate, finais essenciais, aberturas e estratégia.',
    eloRange: [1000, 1800],
    color: '#4a9fd8',
  },
  {
    id: 'avancado',
    name: 'Avançado',
    description: 'Estratégia profunda, ataque, estruturas, finais técnicos e domínio total.',
    eloRange: [1800, 3000],
    color: '#c9529a',
  },
];

export const MODULES: Module[] = [...ALL_MODULES].sort((a, b) => a.order - b.order);

export function moduleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function modulesOfLevel(level: LevelId): Module[] {
  return MODULES.filter((m) => m.level === level);
}

export function levelById(id: LevelId): Level {
  return LEVELS.find((l) => l.id === id)!;
}
