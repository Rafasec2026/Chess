import type { Module } from '../types';

export const m19: Module = {
  id: 'm19',
  level: 'avancado',
  order: 19,
  title: 'Táticas Avançadas',
  subtitle: 'Interferência, raio-x, desobstrução, lance quieto e sacrifícios profundos',
  icon: '💎',
  eloStart: 2400,
  eloEnd: 2550,
  lessons: [
    {
      id: 'm19-l1',
      title: 'Temas táticos de mestre',
      summary: 'Os temas menos óbvios que separam os fortes dos muito fortes.',
      steps: [
        {
          type: 'text',
          title: 'Catálogo avançado',
          body:
            '- **Interferência**: colocar uma peça entre duas peças adversárias que se defendem, cortando a ligação.\n- **Raio-x**: uma peça atua "através" de outra (ex.: torre defendendo outra torre através da dama adversária).\n- **Desobstrução**: sacrificar uma peça para liberar uma casa ou linha para outra peça.\n- **Desperado**: uma peça condenada vende-se o mais caro possível antes de cair.\n- **Lance quieto**: um lance sem xeque nem captura que cria uma ameaça impossível de parar — o mais difícil de enxergar.\n- **Sacrifício posicional**: entregar material por vantagens duradouras (iniciativa, casas, rei exposto), sem cálculo até o fim.',
        },
        {
          type: 'exercise',
          title: 'Fischer, 1956: o lance do cavalo',
          fen: 'r2q1rk1/pp2ppbp/1np2np1/2Q3B1/3PP1b1/2N2N2/PP3PPP/3RKB1R b K - 6 11',
          solution: ['b6a4'],
          prompt: 'D. Byrne x Fischer, "A Partida do Século". Pretas jogam — o lance mais forte não é óbvio!',
          hint: 'O cavalo em b6 pode ir para a borda... para atacar c3.',
          explanation: '...Ca4!! Se Cxa4, Cxe4 e as pretas ganham material com ameaças contra c5 e g5. Fischer tinha 13 anos.',
        },
        {
          type: 'exercise',
          title: 'Fischer, 1956: o sacrifício da dama',
          fen: 'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
          solution: ['g4e6'],
          prompt: 'Mesma partida, lance 17. Pretas jogam. A dama está atacada — e daí?',
          hint: 'Pense em xeques descobertos e no "moinho".',
          explanation: '...Be6!! Fischer entrega a dama. Após Bxb6 Bxc4+ Rg1 Ce2+ Rf1 Cxd4+ Rg1 Ce2+ Rf1 Cc3+ Rg1 axb6, as pretas ficam com torre, dois bispos e cavalo pela dama — e venceram com mate.',
        },
      ],
    },
    {
      id: 'm19-l2',
      title: 'Como encontrar o lance difícil',
      summary: 'Método para posições complexas.',
      steps: [
        {
          type: 'text',
          title: 'Heurísticas de mestre',
          body:
            '- **Liste todas as peças soltas e reis expostos** (de ambos os lados): são os alvos.\n- **Pergunte "e se eu pudesse jogar duas vezes?"**: o lance dos sonhos revela a ideia; depois procure como prepará-lo com tempo (xeque ou ameaça).\n- **Considere todos os sacrifícios** em casas próximas ao rei, mesmo os absurdos — o "ridículo" às vezes funciona.\n- **Inverta o tabuleiro**: qual é o recurso defensivo do adversário? Um lance intermediário pode refutar sua combinação.\n- **Confie no cálculo, não na esperança**: se não conseguir ver o final, avalie se a compensação é duradoura.',
        },
        {
          type: 'quiz',
          question: 'O que é um "lance quieto" numa combinação?',
          options: ['Um lance sem xeque nem captura que cria uma ameaça decisiva', 'Um lance de espera sem objetivo', 'Uma oferta de empate', 'Um lance de rei'],
          answer: 0,
          explanation: 'Por não ser forçante, é o mais difícil de prever.',
        },
        {
          type: 'quiz',
          question: 'O que caracteriza um "desperado"?',
          options: ['Uma peça condenada que captura algo antes de cair', 'Um sacrifício de dama', 'Um mate de cavalo', 'Uma promoção a torre'],
          answer: 0,
          explanation: 'Se ela vai ser capturada de qualquer jeito, que leve algo junto.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'Interferência é:', options: ['Colocar uma peça entre duas peças adversárias para cortar a ligação entre elas', 'Bloquear um xeque', 'Trocar peças', 'Um roque'], answer: 0, explanation: 'Corta a defesa mútua.' },
        { id: 'q2', text: 'Desobstrução é:', options: ['Sacrificar para liberar uma casa ou linha para outra peça', 'Mover o rei', 'Promover', 'Fechar o centro'], answer: 0, explanation: 'Abre espaço para a peça certa.' },
        { id: 'q3', text: 'Raio-x é:', options: ['Uma peça atuando através de outra na mesma linha', 'Um tipo de xeque-mate', 'Uma abertura', 'Um final'], answer: 0, explanation: 'Ex.: torre que defende através da peça adversária.' },
        { id: 'q4', text: 'Um sacrifício posicional:', options: ['Entrega material por vantagens duradouras sem cálculo até o fim', 'Sempre leva a mate', 'É sempre um erro', 'Só existe na abertura'], answer: 0, explanation: 'Compensação de longo prazo.' },
        { id: 'q5', text: 'Na "Partida do Século", Fischer tinha:', options: ['13 anos', '20 anos', '9 anos', '30 anos'], answer: 0, explanation: 'Byrne x Fischer, 1956.' },
        { id: 'q6', text: 'A pergunta "e se eu pudesse jogar duas vezes?" ajuda a:', options: ['Descobrir a ideia-alvo e depois procurar como prepará-la com tempo', 'Pedir empate', 'Ganhar no relógio', 'Evitar táticas'], answer: 0, explanation: 'Revela o lance dos sonhos.' },
        { id: 'q7', text: 'O "moinho" é:', options: ['Uma sequência de xeques descobertos repetidos que ganha material', 'Um mate de torre', 'Um final de peões', 'Uma abertura inglesa'], answer: 0, explanation: 'Como em Fischer 1956 e Torre x Lasker 1925.' },
        { id: 'q8', text: 'Desperado significa:', options: ['Peça condenada que se vende caro', 'Peça promovida', 'Rei afogado', 'Peão passado'], answer: 0, explanation: 'Leva algo antes de cair.' },
        { id: 'q9', text: 'Por que lances quietos são difíceis de ver?', options: ['Porque não são forçantes e fogem do padrão xeque/captura', 'Porque são ilegais', 'Porque só existem em finais', 'Não são difíceis'], answer: 0, explanation: 'Nosso cérebro procura lances forçantes primeiro.' },
        { id: 'q10', text: 'Ao calcular uma combinação, sempre verifique:', options: ['Os recursos defensivos e lances intermediários do adversário', 'A cor do tabuleiro', 'O nome da abertura', 'Nada'], answer: 0, explanation: 'Inverter o tabuleiro evita surpresas.' },
        { id: 'q11', text: 'Em 17...Be6!!, Fischer:', options: ['Entregou a dama por material e ataque decisivos', 'Trocou damas', 'Ofereceu empate', 'Fez roque'], answer: 0, explanation: 'Uma das jogadas mais célebres da história.' },
        { id: 'q12', text: 'Alvos táticos típicos são:', options: ['Peças soltas e reis expostos', 'Peões na casa inicial', 'Torres conectadas', 'Peças defendidas duas vezes'], answer: 0, explanation: 'Comece listando-os.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Táticas de mestre',
        description: 'Puzzles difíceis do banco, mais as jogadas de Fischer. Acerte 5 de 7.',
        required: 5,
        puzzles: [
          { fen: 'r2q1rk1/pp2ppbp/1np2np1/2Q3B1/3PP1b1/2N2N2/PP3PPP/3RKB1R b K - 6 11', solution: ['b6a4'] },
          { fen: 'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17', solution: ['g4e6'] },
        ],
        bank: { themes: ['long', 'veryLong', 'sacrifice', 'discoveredAttack', 'mateIn4', 'mateIn5'], count: 5, ratingRange: [1600, 2800] },
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Contra um GM',
        description: 'Vença um adversário de ELO 2500.',
        userColor: 'random',
        botElo: 2500,
        goal: 'win',
      },
    ],
  },
  puzzleThemes: ['sacrifice', 'veryLong'],
};
