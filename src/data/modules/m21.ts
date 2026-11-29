import type { Module, Question } from '../types';
import { m01 } from './m01';
import { m02 } from './m02';
import { m03 } from './m03';
import { m04 } from './m04';
import { m05 } from './m05';
import { m06 } from './m06';
import { m07 } from './m07';
import { m08 } from './m08';
import { m09 } from './m09';
import { m10 } from './m10';
import { m11 } from './m11';
import { m12 } from './m12';
import { m13 } from './m13';
import { m14 } from './m14';
import { m15 } from './m15';
import { m16 } from './m16';
import { m17 } from './m17';
import { m18 } from './m18';
import { m19 } from './m19';
import { m20 } from './m20';

// Prova final: perguntas de TODO o currículo (dando mais peso aos níveis intermediário e avançado).
const pool: Question[] = [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15, m16, m17, m18, m19, m20].flatMap((m) =>
  m.exam.theory.questions
    .filter((_, i) => m.order >= 7 || i % 2 === 0)
    .map((q) => ({ ...q, id: `${m.id}-${q.id}`, text: `[${m.title}] ${q.text}` })),
);

export const m21: Module = {
  id: 'm21',
  level: 'avancado',
  order: 21,
  title: 'Domínio Total',
  subtitle: 'O exame de Super Grande Mestre',
  icon: '👑',
  eloStart: 2700,
  eloEnd: 3000,
  lessons: [
    {
      id: 'm21-l1',
      title: 'Como os grandes continuam evoluindo',
      summary: 'Um método de estudo para a vida toda.',
      steps: [
        {
          type: 'text',
          title: 'O método',
          body:
            'Chegar ao topo não é decorar mais lances: é **treinar com método** e **aprender com os próprios erros**.\n\n- **Analise todas as suas partidas** (use a análise do app): encontre os lances críticos *antes* de olhar o motor.\n- **Táticas todo dia**: 15–30 minutos de puzzles mantêm a visão afiada.\n- **Finais**: as posições teóricas (Lucena, Philidor, oposição) precisam ser automáticas.\n- **Aberturas por ideias**: entenda estruturas e planos; revise as linhas onde você errou.\n- **Partidas clássicas**: estude jogos comentados de Capablanca, Fischer, Karpov, Kasparov e Carlsen.\n- **Jogue partidas longas**: é nelas que o cálculo e o planejamento se desenvolvem.',
        },
        {
          type: 'line',
          title: 'A "imortal" de Kasparov (Wijk aan Zee, 1999)',
          moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'Qd2', 'c6', 'f3', 'b5', 'Nge2', 'Nbd7', 'Bh6', 'Bxh6', 'Qxh6', 'Bb7', 'a3', 'e5', 'O-O-O', 'Qe7', 'Kb1', 'a6', 'Nc1', 'O-O-O', 'Nb3', 'exd4', 'Rxd4', 'c5', 'Rd1', 'Nb6', 'g3', 'Kb8', 'Na5', 'Ba8', 'Bh3', 'd5', 'Qf4+', 'Ka7', 'Rhe1', 'd4', 'Nd5', 'Nbxd5', 'exd5', 'Qd6', 'Rxd4', 'cxd4', 'Re7+', 'Kb6', 'Qxd4+', 'Kxa5', 'b4+', 'Ka4', 'Qc3'],
          comments: {
            14: 'Bh6: troca do bispo do fianqueto — tema do módulo de ataque.',
            25: 'Roque grande das pretas: os dois reis na ala da dama.',
            46: 'Txd4!! Um sacrifício de torre que Kasparov calculou profundamente.',
            48: 'Te7+! Desvio da dama preta e caça ao rei.',
            52: 'b4+ e o rei preto é arrastado até a4.',
            54: 'Dc3! Lance quieto: a ameaça de mate obriga as pretas a devolver material. Kasparov venceu.',
          },
          body: 'Considerada uma das maiores partidas de todos os tempos: ataque, sacrifícios, caça ao rei e um lance quieto decisivo.',
        },
      ],
    },
  ],
  exam: {
    theory: { count: 20, passPct: 85, questions: pool },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Táticas de elite',
        description: 'Oito puzzles difíceis do banco. Acerte 7.',
        required: 7,
        puzzles: [],
        bank: { themes: ['long', 'veryLong', 'sacrifice', 'mateIn3', 'mateIn4', 'mateIn5', 'short', 'discoveredAttack'], count: 8, ratingRange: [1900, 3000] },
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Derrote o Oráculo',
        description: 'Vença um adversário de ELO 2850.',
        userColor: 'random',
        botElo: 2850,
        goal: 'win',
      },
      {
        id: 'p3',
        type: 'game',
        title: 'Encare Caissa',
        description: 'O último degrau: contra a força máxima (3000), não perca — empate ou vitória.',
        userColor: 'random',
        botElo: 3000,
        goal: 'draw',
      },
    ],
  },
};
