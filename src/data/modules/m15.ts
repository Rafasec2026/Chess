import type { Module } from '../types';

export const m15: Module = {
  id: 'm15',
  level: 'avancado',
  order: 15,
  title: 'Estratégia II',
  subtitle: 'Bispos, cavalos, peças ruins e profilaxia',
  icon: '♝',
  eloStart: 1800,
  eloEnd: 1950,
  lessons: [
    {
      id: 'm15-l1',
      title: 'Bispo bom, bispo mau e o par de bispos',
      summary: 'A qualidade de uma peça depende da estrutura de peões.',
      steps: [
        {
          type: 'text',
          title: 'Bispo bom x bispo mau',
          body:
            'Um **bispo mau** é aquele cujos **próprios peões centrais estão em casas da mesma cor**: ele fica bloqueado e sem alvos. Um **bispo bom** tem os peões em casas da cor oposta e diagonais livres.\n\nRegras práticas:\n- Coloque seus peões em casas da **cor oposta** à do seu bispo.\n- Se tiver um bispo mau, **troque-o** ou ative-o **fora da cadeia de peões** (ex.: ...Bd7–e8–h5 na Francesa).\n- Contra um bispo mau adversário, fixe os peões dele nas casas da cor do bispo.',
        },
        {
          type: 'diagram',
          title: 'O bispo mau da Francesa',
          fen: 'r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R w KQkq - 3 6',
          highlights: ['c8', 'd5', 'e6'],
          body: 'Os peões pretos em e6 e d5 estão em casas claras: o bispo c8 é o "bispo mau" típico da Francesa. Os planos das pretas incluem ...Cge7–f5, ...Bd7 e às vezes ...f6 para abrir o jogo.',
        },
        {
          type: 'text',
          title: 'O par de bispos',
          body:
            'Dois bispos juntos cobrem casas das duas cores e são muito fortes em **posições abertas**, especialmente no final. Se você tem o par de bispos: **abra a posição**. Se o adversário tem: **mantenha-a fechada** e procure postos para seus cavalos.\n\n**Cavalo x bispo**: o cavalo prefere posições **fechadas** e **postos avançados**; o bispo prefere posições **abertas** e peões nas duas alas.',
        },
        {
          type: 'quiz',
          question: 'Você tem um bispo das casas escuras. Em que casas é melhor colocar seus peões centrais?',
          options: ['Em casas claras', 'Em casas escuras', 'Tanto faz', 'Só na borda'],
          answer: 0,
          explanation: 'Assim o bispo não fica bloqueado pelos próprios peões e os peões e o bispo controlam cores diferentes.',
        },
      ],
    },
    {
      id: 'm15-l2',
      title: 'A pior peça e a profilaxia',
      summary: 'Melhore o que está ruim e impeça os planos do adversário.',
      steps: [
        {
          type: 'text',
          title: 'Melhore sua pior peça',
          body:
            'Quando não há táticas nem planos imediatos, pergunte: **qual é a minha pior peça?** Encontre uma casa melhor para ela e leve-a até lá — mesmo que isso leve vários lances. Peças ativas criam ameaças; peças passivas perdem partidas.\n\nUm cavalo "na borda é triste" (a ou h); uma torre atrás de peões fechados não faz nada; um bispo bloqueado precisa de outra diagonal.',
        },
        {
          type: 'text',
          title: 'Profilaxia',
          body:
            '**Profilaxia** (ideia de Nimzowitsch, levada à perfeição por Petrosian e Karpov) é perguntar **"o que o meu adversário quer fazer?"** e impedir antes que aconteça.\n\nExemplos: jogar a3 para impedir ...Cb4; colocar a torre numa coluna antes que ela se abra; tirar o rei de uma diagonal perigosa antes que a dama adversária chegue lá.\n\nUm bom lance profilático muitas vezes parece "não fazer nada" — mas desmonta o plano adversário.',
        },
        {
          type: 'quiz',
          question: 'O que é profilaxia?',
          options: ['Prevenir o plano do adversário antes que ele aconteça', 'Atacar o rei', 'Trocar todas as peças', 'Promover um peão'],
          answer: 0,
          explanation: 'Pensar pelo adversário e neutralizar suas ideias.',
        },
        {
          type: 'quiz',
          question: 'Em posições fechadas, normalmente qual peça menor é melhor?',
          options: ['O cavalo', 'O bispo', 'São sempre iguais', 'Nenhuma'],
          answer: 0,
          explanation: 'O cavalo salta sobre a cadeia de peões e aproveita postos avançados.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'O que é um bispo mau?', options: ['Bispo bloqueado pelos próprios peões fixos em casas da sua cor', 'Bispo que já foi capturado', 'Bispo na borda', 'Bispo que dá xeque'], answer: 0, explanation: 'Os peões limitam suas diagonais.' },
        { id: 'q2', text: 'O par de bispos é mais forte em:', options: ['Posições abertas', 'Posições fechadas', 'Só na abertura', 'Nunca'], answer: 0, explanation: 'Diagonais livres.' },
        { id: 'q3', text: 'Quem tem o par de bispos deve, em geral:', options: ['Abrir a posição', 'Fechar a posição', 'Trocar um bispo imediatamente', 'Rocar grande'], answer: 0, explanation: 'Linhas abertas favorecem os bispos.' },
        { id: 'q4', text: 'Profilaxia é associada principalmente a:', options: ['Nimzowitsch, Petrosian e Karpov', 'Morphy e Anderssen', 'Tal e Shirov', 'Philidor apenas'], answer: 0, explanation: 'Grandes estrategistas preventivos.' },
        { id: 'q5', text: '"Um cavalo na borda é triste" porque:', options: ['Controla poucas casas', 'Não pode voltar', 'Fica cravado', 'É ilegal'], answer: 0, explanation: 'Na borda, metade das casas some.' },
        { id: 'q6', text: 'Seu bispo é mau. Um bom plano é:', options: ['Trocá-lo ou ativá-lo fora da cadeia de peões', 'Deixá-lo onde está', 'Avançar mais peões na mesma cor', 'Sacrificá-lo sempre'], answer: 0, explanation: 'Ative ou troque.' },
        { id: 'q7', text: 'Na Defesa Francesa, o bispo mau das pretas é o de:', options: ['c8 (casas claras)', 'f8 (casas escuras)', 'b7', 'g7'], answer: 0, explanation: 'Os peões e6/d5 estão em casas claras.' },
        { id: 'q8', text: 'A pergunta central da profilaxia é:', options: ['"O que meu adversário quer fazer?"', '"Qual meu melhor xeque?"', '"Posso rocar?"', '"Quantas peças tenho?"'], answer: 0, explanation: 'Pensar pelo adversário.' },
        { id: 'q9', text: 'Quando não há táticas nem planos claros, um bom conselho é:', options: ['Melhorar a pior peça', 'Oferecer empate', 'Avançar o rei', 'Trocar damas sempre'], answer: 0, explanation: 'Atividade gera oportunidades.' },
        { id: 'q10', text: 'Contra um bispo mau adversário, você deve:', options: ['Fixar os peões dele nas casas da cor do bispo', 'Trocar seu cavalo por ele', 'Abrir todas as diagonais', 'Ignorar'], answer: 0, explanation: 'Mantenha-o preso.' },
        { id: 'q11', text: 'Bispo x cavalo com peões nas duas alas e posição aberta: em geral é melhor ter...', options: ['O bispo', 'O cavalo', 'Tanto faz', 'Depende do relógio'], answer: 0, explanation: 'O bispo atua nos dois lados rapidamente.' },
        { id: 'q12', text: 'Coloque seus peões em casas da cor ____ à do seu bispo.', options: ['Oposta', 'Igual', 'Qualquer', 'Central'], answer: 0, explanation: 'Peões e bispo se complementam.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Duelo estratégico',
        description: 'Vença um adversário de ELO 1900.',
        userColor: 'random',
        botElo: 1900,
        goal: 'win',
      },
    ],
  },
};
