import type { Module } from '../types';

export const m16: Module = {
  id: 'm16',
  level: 'avancado',
  order: 16,
  title: 'Ataque ao Rei',
  subtitle: 'Presente grego, roques opostos e avalanche de peões',
  icon: '🔥',
  eloStart: 1950,
  eloEnd: 2100,
  lessons: [
    {
      id: 'm16-l1',
      title: 'Condições para atacar',
      summary: 'Ataque só funciona com superioridade no setor.',
      steps: [
        {
          type: 'text',
          title: 'Quando atacar o rei',
          body:
            'Um ataque ao rei bem-sucedido normalmente exige:\n\n- **Mais peças** perto do rei adversário do que ele tem para defender;\n- **Linhas abertas** (colunas e diagonais) que levem ao rei;\n- O **centro estável** ou fechado — um contra-ataque central pune ataques de flanco;\n- **Fraquezas** no roque adversário (peões avançados, falta do cavalo f6, casas escuras sem o bispo).\n\nAtaque sem esses fatores é aposta. Com eles, os sacrifícios aparecem naturalmente.',
        },
        {
          type: 'diagram',
          title: 'O presente grego (Bxh7+)',
          fen: 'r1bq1rk1/pp1n1ppp/2n1p3/2ppP3/3P4/2PB1N2/PP3PPP/R1BQK2R w KQ - 0 8',
          arrows: [['d3', 'h7', 'red'], ['f3', 'g5', 'blue'], ['d1', 'h5', 'blue']],
          body:
            'O sacrifício clássico **Bxh7+** funciona quando: o bispo está em d3, o cavalo pode ir a g5 com xeque, a dama chega rápido a h5 (ou d3/g4), há um peão em e5 tirando a casa f6 do cavalo preto e as pretas não conseguem defender g5 ou h7.\n\nDepois de Bxh7+ Rxh7, Cg5+ e Dh5 criam ameaças de mate em h7.',
        },
        {
          type: 'exercise',
          title: 'Dê o presente grego',
          fen: 'r1bq1rk1/pp1n1ppp/2n1p3/2ppP3/3P4/2PB1N2/PP3PPP/R1BQK2R w KQ - 0 8',
          solution: ['d3h7'],
          prompt: 'Brancas jogam e iniciam um ataque decisivo.',
          hint: 'Todos os ingredientes do sacrifício clássico estão presentes.',
          explanation: 'Bxh7+! Se Rxh7, Cg5+ e Dh5 (ou Dd3) com ataque devastador. Se ...Rh8, Cg5 com ameaças fortes — as brancas ganham.',
        },
      ],
    },
    {
      id: 'm16-l2',
      title: 'Roques opostos e avalanche de peões',
      summary: 'Uma corrida: quem abre linhas primeiro vence.',
      steps: [
        {
          type: 'text',
          title: 'Roques opostos',
          body:
            'Com **roques em lados opostos**, os dois lados podem avançar os peões contra o rei inimigo **sem enfraquecer o próprio rei**. Vira uma **corrida**:\n\n- Avance os peões rápido (g4–g5, h4–h5) para **abrir colunas** contra o rei;\n- Cada tempo conta: lances de defesa geralmente perdem a corrida;\n- Sacrifícios de peão para abrir linhas são comuns;\n- Peças devem apoiar o ataque (torres nas colunas que vão abrir).',
        },
        {
          type: 'line',
          title: 'O Ataque Iugoslavo (Siciliana Dragão)',
          moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O', 'Qd2', 'Nc6', 'Bc4', 'Bd7', 'O-O-O', 'Rc8', 'Bb3', 'Ne5', 'h4', 'h5'],
          comments: {
            12: 'f3 e Dd2: preparando Bh6 para trocar o bispo do fianqueto.',
            18: 'Roque grande: começa a corrida de roques opostos.',
            19: 'As pretas atacam pela coluna c semiaberta.',
            22: 'h4!: as brancas avançam o peão h para abrir a coluna h ("abra a coluna h, sacrifique, dê mate" — Fischer).',
          },
          body: 'Uma das posições mais afiadas do xadrez: brancas atacam na ala do rei, pretas na ala da dama.',
        },
        {
          type: 'quiz',
          question: 'Com roques opostos, por que avançar os peões é menos arriscado?',
          options: ['Porque eles não protegem o seu próprio rei', 'Porque peões não podem ser capturados', 'Porque é regra', 'Não é menos arriscado'],
          answer: 0,
          explanation: 'Os peões que avançam estão na ala do rei adversário, não na do seu.',
        },
      ],
    },
    {
      id: 'm16-l3',
      title: 'Sacrifícios típicos',
      summary: 'Bxh7+, Cf5, Txh6 e a "destruição do roque".',
      steps: [
        {
          type: 'text',
          title: 'Catálogo de sacrifícios',
          body:
            '- **Bxh7+** (presente grego): estudado acima.\n- **Duplo sacrifício de bispos** (Lasker): Bxh7+ e Bxg7 destroem completamente o roque.\n- **Cf5 / Cd5** em casas onde a captura abre linhas para dama e torres.\n- **Txh6 / Bxh6**: destruindo o peão h6 para abrir a coluna h ou a diagonal do rei.\n- **Sacrifício em f7/e6**: contra o rei no centro.\n\nAntes de sacrificar, conte as **peças atacantes x defensoras** e confirme as **linhas forçantes** principais.',
        },
        {
          type: 'quiz',
          question: 'Qual destes fatores mais favorece um ataque ao rei de flanco?',
          options: ['Centro fechado ou estável', 'Centro aberto com contra-ataque adversário', 'Rei atacante sem roque', 'Menos peças no setor'],
          answer: 0,
          explanation: 'Com o centro fechado, o adversário não consegue contra-atacar no meio.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'O "presente grego" é o sacrifício:', options: ['Bxh7+ (ou Bxh2+)', 'Dxf7+', 'Cxe5', 'Txa7'], answer: 0, explanation: 'Sacrifício clássico no roque pequeno.' },
        { id: 'q2', text: 'Um ingrediente típico do presente grego é:', options: ['Peão em e5 tirando a casa f6 do cavalo defensor', 'Rei branco no centro', 'Damas trocadas', 'Bispo em a1'], answer: 0, explanation: 'Sem o cavalo em f6, h7 fica fraco.' },
        { id: 'q3', text: 'Com roques opostos, a partida costuma virar:', options: ['Uma corrida de ataques', 'Um empate', 'Um final calmo', 'Uma troca de damas'], answer: 0, explanation: 'Quem abre linhas primeiro vence.' },
        { id: 'q4', text: 'Antes de lançar um ataque de flanco, verifique se:', options: ['O centro está estável', 'Você já perdeu a dama', 'O adversário tem o par de bispos', 'O relógio está baixo'], answer: 0, explanation: 'Contra-ataque central pune ataques de flanco.' },
        { id: 'q5', text: 'No Ataque Iugoslavo, o plano das brancas inclui:', options: ['h4–h5 e Bh6 para abrir a coluna h e trocar o bispo do fianqueto', 'a4–a5', 'Trocar as damas', 'Roque pequeno'], answer: 0, explanation: 'Ataque direto na ala do rei.' },
        { id: 'q6', text: 'O duplo sacrifício de bispos (Bxh7+ e Bxg7) é associado a:', options: ['Emanuel Lasker', 'Paul Morphy', 'Philidor', 'Steinitz'], answer: 0, explanation: 'Lasker x Bauer, 1889.' },
        { id: 'q7', text: 'Antes de sacrificar, você deve contar:', options: ['Peças atacantes x defensoras no setor', 'Quantos peões tem na ala da dama', 'Lances até o controle de tempo', 'Nada'], answer: 0, explanation: 'Superioridade local é essencial.' },
        { id: 'q8', text: 'Por que trocar o bispo do fianqueto adversário (Bh6) é forte contra o roque?', options: ['Enfraquece as casas escuras ao redor do rei', 'Ganha material', 'Força o empate', 'Abre a coluna a'], answer: 0, explanation: 'Sem o bispo g7, as casas f6/h6 ficam fracas.' },
        { id: 'q9', text: 'Em ataques com roques opostos, lances defensivos geralmente:', options: ['Perdem tempo na corrida', 'São obrigatórios', 'Vencem a partida', 'São ilegais'], answer: 0, explanation: 'A iniciativa é tudo.' },
        { id: 'q10', text: 'Uma fraqueza típica no roque é:', options: ['Peões avançados (g6, h6) e casas sem defesa', 'Rei em g8', 'Torre em f8', 'Dama em d8'], answer: 0, explanation: 'Peões avançados criam ganchos e casas fracas.' },
        { id: 'q11', text: '"Abra a coluna h, sacrifique, dê mate" é uma receita famosa atribuída a:', options: ['Bobby Fischer, sobre o Dragão', 'Capablanca', 'Philidor', 'Botvinnik'], answer: 0, explanation: 'A frase resume o Ataque Iugoslavo.' },
        { id: 'q12', text: 'No presente grego, depois de Bxh7+ Rxh7, o lance típico seguinte é:', options: ['Cg5+', 'O-O', 'a4', 'Bd2'], answer: 0, explanation: 'O cavalo entra com xeque e a dama vem a h5.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Sacrifícios de ataque',
        description: 'Encontre os golpes contra o rei. Acerte 4 de 5.',
        required: 4,
        puzzles: [{ fen: 'r1bq1rk1/pp1n1ppp/2n1p3/2ppP3/3P4/2PB1N2/PP3PPP/R1BQK2R w KQ - 0 8', solution: ['d3h7'] }],
        bank: { themes: ['sacrifice', 'mateIn3', 'mateIn4', 'mateIn5'], count: 4, ratingRange: [1300, 2400] },
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Ataque!',
        description: 'Vença um adversário de ELO 2050.',
        userColor: 'random',
        botElo: 2050,
        goal: 'win',
      },
    ],
  },
  puzzleThemes: ['sacrifice', 'mate'],
};
