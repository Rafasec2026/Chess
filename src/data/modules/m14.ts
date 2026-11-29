import type { Module } from '../types';

export const m14: Module = {
  id: 'm14',
  level: 'intermediario',
  order: 14,
  title: 'Cálculo e Visualização',
  subtitle: 'Lances candidatos, forçantes e o método de checagem',
  icon: '🧠',
  eloStart: 1700,
  eloEnd: 1800,
  lessons: [
    {
      id: 'm14-l1',
      title: 'Como pensar num lance',
      summary: 'Um processo de pensamento simples e eficaz.',
      steps: [
        {
          type: 'text',
          title: 'O processo de pensamento',
          body:
            'Jogadores fortes seguem uma rotina a cada lance:\n\n1. **O que o adversário quer?** Qual a ameaça do último lance dele?\n2. **Lances forçantes primeiro**: examine todos os **xeques**, **capturas** e **ameaças** (C-C-A) — seus e do adversário.\n3. **Lances candidatos**: escolha 2 ou 3 lances promissores e calcule cada um.\n4. **Checagem final ("blunder check")**: antes de tocar na peça, pergunte: "depois deste lance, qual é o melhor xeque, captura ou ameaça do meu adversário?"\n\nSe houver tempo e nada forçante, melhore a sua **pior peça**.',
        },
        {
          type: 'text',
          title: 'Por que lances forçantes?',
          body:
            'Xeques, capturas e ameaças **limitam as respostas** do adversário: você calcula poucas variantes, mas profundas. Por isso as combinações quase sempre começam com um xeque ou uma captura.\n\nAtenção ao **lance intermediário** (*zwischenzug*): em vez da resposta "óbvia" (como recapturar), um xeque ou ameaça maior no meio da sequência pode mudar tudo — para você ou contra você.',
        },
        {
          type: 'exercise',
          title: 'A Partida Imortal (1851)',
          fen: 'r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 w kq - 2 21',
          solution: ['f5g7', 'e8d8', 'f3f6', 'g8f6', 'd6e7'],
          prompt: 'Anderssen x Kieseritzky. As brancas entregaram as duas torres e agora jogam e dão mate em 3.',
          hint: 'Comece com um xeque. Depois, outro sacrifício.',
          explanation: 'Cxg7+ Rd8 Df6+!! Cxf6 Be7#. Três peças menores dão mate com a dama e as torres de vantagem do adversário no tabuleiro.',
        },
      ],
    },
    {
      id: 'm14-l2',
      title: 'Visualização e profundidade',
      summary: 'Enxergar a posição alguns lances à frente.',
      steps: [
        {
          type: 'text',
          title: 'Treinando a visualização',
          body:
            '- Resolva puzzles **sem mover as peças** até ter a solução completa na cabeça.\n- Diga a variante em voz alta e "veja" onde cada peça termina.\n- Ao final de uma variante, **avalie** a posição: material, segurança do rei, atividade.\n- Pare de calcular quando a posição estiver "calma" (sem xeques/capturas/ameaças relevantes).\n\nNos treinos táticos deste app, a dificuldade sobe com o seu rating — o ideal é errar cerca de 30% dos puzzles.',
        },
        {
          type: 'exercise',
          title: 'A Sempre-Viva (1852)',
          fen: '1r2k1r1/pbppnp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3RR1K1 w - - 0 20',
          solution: ['e1e7'],
          prompt: 'Anderssen x Dufresne. As pretas ameaçam Dxg2#. Brancas jogam e vencem.',
          hint: 'Use os xeques. O bispo a3 e a torre d1 estão prontos.',
          explanation: 'Txe7+! Na partida seguiu Cxe7? Dxd7+!! Rxd7 Bf5+ Re8 Bd7+ Rf8 Bxe7# — uma das combinações mais bonitas da história. (Com defesa perfeita, ...Rd8 resiste mais, mas as brancas continuam vencendo.)',
        },
        {
          type: 'quiz',
          question: 'O que é um lance intermediário (zwischenzug)?',
          options: ['Um lance forçante inserido no meio de uma sequência esperada', 'Um lance de espera', 'O roque', 'Uma promoção'],
          answer: 0,
          explanation: 'Por exemplo, dar um xeque antes de recapturar.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'O que são lances forçantes?', options: ['Xeques, capturas e ameaças', 'Lances de peão', 'Lances de rei', 'Roques'], answer: 0, explanation: 'Limitam as respostas do adversário.' },
        { id: 'q2', text: 'O primeiro passo ao pensar num lance é:', options: ['Entender o que o adversário quer com o último lance', 'Mover a dama', 'Calcular 10 lances', 'Rocar'], answer: 0, explanation: 'Sempre verifique a ameaça adversária.' },
        { id: 'q3', text: 'O que é "blunder check"?', options: ['Verificar as melhores respostas forçantes do adversário antes de jogar', 'Analisar a partida depois', 'Uma abertura', 'Um tipo de mate'], answer: 0, explanation: 'Evita erros graves.' },
        { id: 'q4', text: 'Lances candidatos são:', options: ['Os 2 ou 3 lances mais promissores que você vai calcular', 'Todos os lances legais', 'Lances de abertura', 'Lances proibidos'], answer: 0, explanation: 'Seleção antes do cálculo.' },
        { id: 'q5', text: 'Quando parar de calcular uma variante?', options: ['Quando a posição fica calma e dá para avaliá-la', 'Nunca', 'Após exatamente 3 lances', 'Quando o relógio apita'], answer: 0, explanation: 'Posições "quietas" podem ser avaliadas.' },
        { id: 'q6', text: 'Zwischenzug significa:', options: ['Lance intermediário', 'Lance de espera', 'Mate rápido', 'Final de torre'], answer: 0, explanation: 'Palavra alemã.' },
        { id: 'q7', text: 'Se não há nada forçante na posição, um bom plano é:', options: ['Melhorar a sua pior peça', 'Mover peões aleatoriamente', 'Oferecer empate', 'Trocar a dama'], answer: 0, explanation: 'Conselho clássico.' },
        { id: 'q8', text: 'Na Partida Imortal, Anderssen deu mate com:', options: ['Três peças menores, mesmo tendo entregado as torres e a dama', 'Duas torres', 'Uma dama promovida', 'O rei'], answer: 0, explanation: 'Cxg7+ Rd8 Df6+!! Cxf6 Be7#.' },
        { id: 'q9', text: 'Por que combinações costumam começar com xeques ou capturas?', options: ['Porque reduzem as opções do adversário e tornam o cálculo viável', 'Por regra', 'Porque são mais bonitas', 'Não costumam'], answer: 0, explanation: 'Forçar facilita calcular.' },
        { id: 'q10', text: 'Uma boa forma de treinar visualização é:', options: ['Resolver puzzles sem mover as peças até ter a solução completa', 'Jogar só partidas rápidas', 'Ler sem tabuleiro só teoria', 'Decorar aberturas'], answer: 0, explanation: 'Treina enxergar posições futuras.' },
        { id: 'q11', text: 'A sigla C-C-A lembra de olhar:', options: ['Capturas, Cheques (xeques) e Ameaças', 'Cavalos, Casas e Alfis', 'Centro, Coluna e Ala', 'Nada disso'], answer: 0, explanation: 'Os três tipos de lances forçantes.' },
        { id: 'q12', text: 'Durante o cálculo, ao final de cada variante você deve:', options: ['Avaliar a posição resultante', 'Esquecer a variante', 'Sempre escolher a mais longa', 'Trocar peças'], answer: 0, explanation: 'Calcular sem avaliar não serve.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Cálculo profundo',
        description: 'Combinações longas do banco de puzzles. Acerte 4 de 6.',
        required: 4,
        puzzles: [
          { fen: 'r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 w kq - 2 21', solution: ['f5g7', 'e8d8', 'f3f6', 'g8f6', 'd6e7'] },
        ],
        bank: { themes: ['short', 'long', 'veryLong', 'mateIn3'], count: 5, ratingRange: [1100, 2100] },
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Calcule e vença',
        description: 'Vença um adversário de ELO 1750.',
        userColor: 'random',
        botElo: 1750,
        goal: 'win',
      },
    ],
  },
  puzzleThemes: ['long', 'veryLong'],
};
