// Estado persistente do aluno (salvo no navegador via localStorage).

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Color, NotationStyle } from '../lib/chess';
import type { GameAnalysis } from '../lib/analysis';
import { ELO_MIN, clampElo, eloBounds, eloDelta } from '../lib/elo';
import { MODULES } from '../data/curriculum';

export type GameMode = 'rated' | 'casual' | 'exam';

export interface GameRecord {
  id: string;
  date: number;
  mode: GameMode;
  botId?: string;
  botName: string;
  botElo: number;
  userColor: Color;
  startFen: string;
  moves: string[]; // UCI
  sans: string[];
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  reason: string;
  userScore: number; // 1 vitória, 0.5 empate, 0 derrota
  eloBefore?: number;
  eloAfter?: number;
  exam?: { moduleId: string; challengeId: string; passed: boolean };
  analysis?: GameAnalysis;
  imported?: boolean;
  title?: string;
}

export interface Settings {
  notation: NotationStyle;
  sound: boolean;
  analysisDepth: number;
  boardTheme: 'verde' | 'madeira' | 'azul' | 'cinza';
  showCoords: boolean;
  autoQueen: boolean;
}

export interface ProgressState {
  elo: number;
  peakElo: number;
  eloHistory: { t: number; elo: number; reason: string }[];
  ratedGames: number;
  lessonsDone: Record<string, number>;
  theoryResults: Record<string, { best: number; passed: boolean; t: number; attempts: number }>;
  practicalPassed: Record<string, number>;
  passedModules: Record<string, number>;
  games: GameRecord[];
  botRecords: Record<string, { w: number; d: number; l: number }>;
  puzzle: { rating: number; solved: number; failed: number; done: Record<string, 0 | 1>; streak: number; best: number };
  settings: Settings;

  completeLesson: (lessonId: string) => void;
  recordTheory: (moduleId: string, pct: number, passed: boolean) => void;
  recordPractical: (moduleId: string, challengeId: string) => void;
  addGame: (g: GameRecord) => GameRecord;
  setAnalysis: (gameId: string, a: GameAnalysis) => void;
  deleteGame: (gameId: string) => void;
  puzzleResult: (id: string, puzzleRating: number, success: boolean) => number;
  updateSettings: (s: Partial<Settings>) => void;
  resetAll: () => void;
  importData: (data: unknown) => boolean;
}

const MAX_GAMES = 150;

const initial = () => ({
  elo: ELO_MIN,
  peakElo: ELO_MIN,
  eloHistory: [{ t: Date.now(), elo: ELO_MIN, reason: 'Início da jornada' }],
  ratedGames: 0,
  lessonsDone: {},
  theoryResults: {},
  practicalPassed: {},
  passedModules: {},
  games: [],
  botRecords: {},
  puzzle: { rating: 600, solved: 0, failed: 0, done: {}, streak: 0, best: 600 },
  settings: { notation: 'pt' as NotationStyle, sound: true, analysisDepth: 13, boardTheme: 'verde' as const, showCoords: true, autoQueen: false },
});

export function boundsFor(passedModules: Record<string, number>) {
  return eloBounds(MODULES, new Set(Object.keys(passedModules)));
}

/** Verifica se o módulo foi concluído (teoria + todas as provas práticas). */
export function moduleExamStatus(s: Pick<ProgressState, 'theoryResults' | 'practicalPassed'>, moduleId: string) {
  const m = MODULES.find((x) => x.id === moduleId);
  if (!m) return { theory: false, practical: 0, total: 0, complete: false };
  const theory = !!s.theoryResults[moduleId]?.passed;
  const practical = m.exam.practical.filter((c) => s.practicalPassed[`${moduleId}/${c.id}`]).length;
  const total = m.exam.practical.length;
  return { theory, practical, total, complete: theory && practical === total };
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => {
      const tryPassModule = (moduleId: string) => {
        const s = get();
        if (s.passedModules[moduleId]) return;
        const st = moduleExamStatus(s, moduleId);
        if (!st.complete) return;
        const m = MODULES.find((x) => x.id === moduleId)!;
        const passedModules = { ...s.passedModules, [moduleId]: Date.now() };
        const b = boundsFor(passedModules);
        const elo = clampElo(Math.max(s.elo, m.eloEnd), b);
        set({
          passedModules,
          elo,
          peakElo: Math.max(s.peakElo, elo),
          eloHistory: [...s.eloHistory, { t: Date.now(), elo, reason: `Aprovado: ${m.title}` }],
        });
      };

      return {
        ...initial(),

        completeLesson: (lessonId) => set((s) => ({ lessonsDone: { ...s.lessonsDone, [lessonId]: s.lessonsDone[lessonId] ?? Date.now() } })),

        recordTheory: (moduleId, pct, passed) => {
          set((s) => {
            const prev = s.theoryResults[moduleId];
            return {
              theoryResults: {
                ...s.theoryResults,
                [moduleId]: {
                  best: Math.max(prev?.best ?? 0, pct),
                  passed: (prev?.passed ?? false) || passed,
                  t: Date.now(),
                  attempts: (prev?.attempts ?? 0) + 1,
                },
              },
            };
          });
          tryPassModule(moduleId);
        },

        recordPractical: (moduleId, challengeId) => {
          set((s) => ({ practicalPassed: { ...s.practicalPassed, [`${moduleId}/${challengeId}`]: s.practicalPassed[`${moduleId}/${challengeId}`] ?? Date.now() } }));
          tryPassModule(moduleId);
        },

        addGame: (g) => {
          const s = get();
          let rec = { ...g };
          const updates: Partial<ProgressState> = {};
          if (g.mode === 'rated' && g.result !== '*') {
            const b = boundsFor(s.passedModules);
            const delta = eloDelta(s.elo, g.botElo, g.userScore, s.ratedGames);
            const after = clampElo(s.elo + delta, b);
            rec = { ...rec, eloBefore: s.elo, eloAfter: after };
            updates.elo = after;
            updates.peakElo = Math.max(s.peakElo, after);
            updates.ratedGames = s.ratedGames + 1;
            const sign = after - s.elo >= 0 ? '+' : '';
            updates.eloHistory = [...s.eloHistory, { t: Date.now(), elo: after, reason: `${g.userScore === 1 ? 'Vitória' : g.userScore === 0 ? 'Derrota' : 'Empate'} vs ${g.botName} (${sign}${after - s.elo})` }];
          }
          if (g.botId && g.mode !== 'exam') {
            const r = s.botRecords[g.botId] ?? { w: 0, d: 0, l: 0 };
            updates.botRecords = {
              ...s.botRecords,
              [g.botId]: { w: r.w + (g.userScore === 1 ? 1 : 0), d: r.d + (g.userScore === 0.5 ? 1 : 0), l: r.l + (g.userScore === 0 ? 1 : 0) },
            };
          }
          updates.games = [rec, ...s.games].slice(0, MAX_GAMES);
          set(updates);
          return rec;
        },

        setAnalysis: (gameId, a) => set((s) => ({ games: s.games.map((g) => (g.id === gameId ? { ...g, analysis: a } : g)) })),

        deleteGame: (gameId) => set((s) => ({ games: s.games.filter((g) => g.id !== gameId) })),

        puzzleResult: (id, puzzleRating, success) => {
          const s = get();
          const first = s.puzzle.done[id] === undefined;
          const k = s.puzzle.solved + s.puzzle.failed < 20 ? 40 : 24;
          const exp = 1 / (1 + Math.pow(10, (puzzleRating - s.puzzle.rating) / 400));
          const delta = first ? Math.round(k * ((success ? 1 : 0) - exp)) : 0;
          const rating = Math.max(400, Math.min(3000, s.puzzle.rating + delta));
          set({
            puzzle: {
              rating,
              solved: s.puzzle.solved + (success ? 1 : 0),
              failed: s.puzzle.failed + (success ? 0 : 1),
              done: { ...s.puzzle.done, [id]: success ? 1 : (s.puzzle.done[id] ?? 0) },
              streak: success ? s.puzzle.streak + 1 : 0,
              best: Math.max(s.puzzle.best, rating),
            },
          });
          return delta;
        },

        updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),

        resetAll: () => set({ ...initial() }),

        importData: (data) => {
          try {
            const d = data as Partial<ProgressState>;
            if (typeof d !== 'object' || d === null || typeof d.elo !== 'number') return false;
            set({ ...initial(), ...d, settings: { ...initial().settings, ...(d.settings ?? {}) } });
            return true;
          } catch {
            return false;
          }
        },
      };
    },
    {
      name: 'xadrez-escola-progresso',
      version: 1,
      partialize: (s) => ({
        elo: s.elo,
        peakElo: s.peakElo,
        eloHistory: s.eloHistory,
        ratedGames: s.ratedGames,
        lessonsDone: s.lessonsDone,
        theoryResults: s.theoryResults,
        practicalPassed: s.practicalPassed,
        passedModules: s.passedModules,
        games: s.games,
        botRecords: s.botRecords,
        puzzle: s.puzzle,
        settings: s.settings,
      }),
    },
  ),
);

/** Índice do módulo atual (primeiro não aprovado). */
export function currentModuleIndex(passed: Record<string, number>): number {
  const i = MODULES.findIndex((m) => !passed[m.id]);
  return i === -1 ? MODULES.length - 1 : i;
}

export function isModuleUnlocked(passed: Record<string, number>, moduleId: string): boolean {
  const i = MODULES.findIndex((m) => m.id === moduleId);
  if (i <= 0) return true;
  return !!passed[MODULES[i - 1].id];
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
