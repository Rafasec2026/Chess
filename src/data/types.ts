// Tipos do currículo: níveis, módulos, aulas, exercícios e provas.

export type LevelId = 'iniciante' | 'intermediario' | 'avancado';
export type Color = 'w' | 'b';

export interface Level {
  id: LevelId;
  name: string;
  description: string;
  eloRange: [number, number];
  color: string;
}

/** Seta desenhada no tabuleiro: [de, para, cor?] (casas no formato "e2"). */
export type ArrowSpec = [string, string, string?];

export interface TextStep {
  type: 'text';
  title?: string;
  body: string; // markdown simples: **negrito**, *itálico*, listas com "- ", parágrafos
}

export interface DiagramStep {
  type: 'diagram';
  title?: string;
  fen: string;
  body: string;
  arrows?: ArrowSpec[];
  highlights?: string[]; // casas destacadas
  orientation?: 'white' | 'black';
}

/** Demonstração lance a lance de uma sequência (SAN em inglês, exibido conforme a preferência). */
export interface LineStep {
  type: 'line';
  title?: string;
  fen?: string; // padrão: posição inicial
  moves: string[];
  comments?: Record<number, string>; // índice do lance (0 = primeiro) -> comentário após o lance
  body: string;
  orientation?: 'white' | 'black';
}

/** Exercício: encontre o(s) lance(s). A solução usa UCI e alterna aluno/adversário. */
export interface Exercise {
  fen: string;
  /** lance do adversário jogado automaticamente antes (formato dos puzzles do banco) */
  setupMove?: string;
  solution: string[];
  prompt?: string;
  hint?: string;
  explanation?: string;
  /** aceita qualquer lance que dê xeque-mate (padrão true) */
  acceptAnyMate?: boolean;
  /** lances alternativos aceitos para o 1º lance (UCI) */
  alternatives?: string[];
}

export interface ExerciseStep extends Exercise {
  type: 'exercise';
  title?: string;
}

/** Minijogo: capture todas as peças-alvo; o adversário não se move. */
export interface CollectStep {
  type: 'collect';
  title?: string;
  fen: string; // pode não ter reis
  body: string;
  maxMoves?: number;
}

export interface QuizStep {
  type: 'quiz';
  question: string;
  fen?: string;
  arrows?: ArrowSpec[];
  options: string[];
  answer: number;
  explanation: string;
}

export type Step = TextStep | DiagramStep | LineStep | ExerciseStep | CollectStep | QuizStep;

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  steps: Step[];
}

export interface Question {
  id: string;
  text: string;
  fen?: string;
  arrows?: ArrowSpec[];
  options: string[];
  answer: number;
  explanation: string;
}

export type GameGoal =
  | 'win' // vencer (mate ou abandono do bot)
  | 'mate' // dar xeque-mate dentro do limite de lances
  | 'draw' // pelo menos empatar
  | 'promote' // promover um peão (ou vencer)
  | 'survive'; // não perder até o limite de lances

export interface GameChallenge {
  id: string;
  type: 'game';
  title: string;
  description: string;
  fen?: string; // padrão: posição inicial
  userColor: Color | 'random';
  botElo: number;
  goal: GameGoal;
  maxMoves?: number; // lances do aluno
}

export interface PuzzleChallenge {
  id: string;
  type: 'puzzles';
  title: string;
  description: string;
  puzzles: Exercise[];
  /** sorteia (também) puzzles do banco verificado pelo Stockfish */
  bank?: { themes: string[]; count: number; ratingRange: [number, number] };
  required: number;
}

export type Challenge = GameChallenge | PuzzleChallenge;

export interface Exam {
  theory: {
    questions: Question[];
    count: number; // quantas perguntas sorteadas
    passPct: number; // 0..100
  };
  practical: Challenge[];
}

export interface Module {
  id: string;
  level: LevelId;
  order: number;
  title: string;
  subtitle: string;
  icon: string;
  eloStart: number;
  eloEnd: number;
  lessons: Lesson[];
  exam: Exam;
  /** temas de puzzles relacionados (para o treino tático recomendado) */
  puzzleThemes?: string[];
}
