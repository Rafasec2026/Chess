import type { Module } from '../types';

export const m11: Module = {
  id: 'm11',
  level: 'intermediario',
  order: 11,
  title: 'Repertório de Aberturas',
  subtitle: 'As principais aberturas e suas ideias',
  icon: '📖',
  eloStart: 1400,
  eloEnd: 1500,
  lessons: [
    {
      id: 'm11-l1',
      title: 'Jogos abertos: 1.e4 e5',
      summary: 'Italiana, Espanhola e Escocesa.',
      steps: [
        {
          type: 'text',
          title: 'Ideias antes de lances',
          body:
            'Decorar lances sem entender as ideias leva a posições que você não sabe jogar. Para cada abertura, aprenda: **(1)** a estrutura de peões típica, **(2)** onde ficam as peças, **(3)** os planos de meio-jogo, **(4)** as armadilhas mais comuns.\n\nNos **jogos abertos** (1.e4 e5), as peças saem rápido, o centro costuma abrir e as táticas aparecem cedo.',
        },
        {
          type: 'line',
          title: 'Abertura Italiana (Giuoco Piano)',
          moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'O-O', 'Re1', 'a6', 'Bb3', 'Ba7', 'Nbd2'],
          comments: {
            4: 'O bispo mira f7.',
            6: 'c3 prepara d4 e abre a casa c2/b3 para o bispo.',
            8: 'A versão moderna "lenta" com d3: manobras calmas, Cbd2–f1–g3 e ataque na ala do rei.',
            16: 'Plano típico: Cf1–g3, h3 e, no momento certo, d3-d4.',
          },
          body: 'A Italiana é sólida e didática: desenvolvimento natural, roque rápido e manobras de cavalo.',
        },
        {
          type: 'line',
          title: 'Abertura Espanhola (Ruy López)',
          moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3'],
          comments: {
            4: 'Bb5 pressiona o cavalo que defende e5. Uma das aberturas mais antigas e respeitadas.',
            5: 'a6: a "Defesa Morphy", pergunta ao bispo.',
            10: 'Te1 defende e4 e ameaça Bxc6 seguido de Cxe5.',
            14: 'c3 e h3 preparam d4 sem permitir ...Bg4. Estrutura da "Espanhola Fechada".',
          },
          body: 'A Espanhola gera pressão de longo prazo no centro. Plano clássico das brancas: c3, h3, d4 e a manobra Cbd2–f1–g3.',
        },
        {
          type: 'quiz',
          question: 'Na Espanhola, por que 3.Bb5 é forte?',
          options: ['Ataca o cavalo que defende o peão e5', 'Dá xeque', 'Ameaça mate imediato', 'Protege o rei'],
          answer: 0,
          explanation: 'A pressão indireta sobre e5 dura toda a partida.',
        },
      ],
    },
    {
      id: 'm11-l2',
      title: 'Defesas contra 1.e4',
      summary: 'Siciliana, Francesa e Caro-Kann.',
      steps: [
        {
          type: 'line',
          title: 'Defesa Siciliana (Najdorf)',
          moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
          comments: {
            1: '1...c5: luta pelo centro de forma assimétrica. A defesa mais popular contra 1.e4.',
            5: 'As pretas trocam um peão lateral (c) por um central (d): ficam com maioria central.',
            9: '5...a6: a Najdorf, favorita de Fischer e Kasparov. Prepara ...e5 ou ...b5.',
          },
          body: 'Posições desequilibradas: brancas atacam na ala do rei, pretas contra-atacam pela coluna c semiaberta.',
        },
        {
          type: 'line',
          title: 'Defesa Francesa (Avanço)',
          moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6'],
          comments: {
            1: '1...e6 prepara ...d5, desafiando o centro.',
            4: '3.e5: as brancas fecham o centro e ganham espaço.',
            5: '...c5! Ataque à base da cadeia de peões (d4).',
            9: '...Db6: mais pressão em d4 e b2. Ponto fraco da Francesa: o bispo c8, preso atrás de e6.',
          },
          body: 'Regra das cadeias de peões: ataque a cadeia pela base. Brancas: f4–f5 contra e6; pretas: ...c5 e ...f6 contra d4/e5.',
        },
        {
          type: 'line',
          title: 'Defesa Caro-Kann (Clássica)',
          moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6'],
          comments: {
            1: '1...c6 prepara ...d5 sem prender o bispo c8 (diferente da Francesa).',
            7: '...Bf5: o bispo sai antes de ...e6.',
            9: 'Estrutura sólida: as pretas buscam um final confortável.',
          },
          body: 'Defesa sólida e estratégica, ótima para quem gosta de estruturas firmes.',
        },
        {
          type: 'quiz',
          question: 'Na Defesa Francesa, qual peça preta costuma ser o "problema"?',
          options: ['O bispo de c8, bloqueado pelo peão e6', 'O cavalo g8', 'A torre h8', 'O rei'],
          answer: 0,
          explanation: 'O bispo das casas claras fica atrás da própria cadeia de peões.',
        },
      ],
    },
    {
      id: 'm11-l3',
      title: 'Jogos fechados: 1.d4',
      summary: 'Gambito da Dama, Eslava, Sistema Londres e Índia do Rei.',
      steps: [
        {
          type: 'line',
          title: 'Gambito da Dama Recusado',
          moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'Nbd7'],
          comments: {
            2: '2.c4: o "gambito" oferece um peão lateral para desviar o peão d5 do centro.',
            3: '...e6: as pretas recusam e mantêm o centro. Sólido, mas o bispo c8 fica fechado.',
            6: 'Bg5 crava o cavalo e aumenta a pressão em d5.',
          },
          body: 'Um clássico do xadrez posicional. Plano típico das brancas: pressão na coluna c e o "ataque da minoria" (b4–b5).',
        },
        {
          type: 'line',
          title: 'Defesa Eslava',
          moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4', 'a4', 'Bf5'],
          comments: {
            3: '...c6 defende d5 mantendo livre a diagonal do bispo c8.',
            7: '...dxc4 e o bispo sai para f5 antes de ...e6.',
          },
          body: 'A Eslava resolve o problema do bispo c8 do Gambito da Dama Recusado.',
        },
        {
          type: 'line',
          title: 'Sistema Londres',
          moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'e6', 'Nf3', 'c5', 'c3', 'Nc6', 'Nbd2', 'Bd6', 'Bg3'],
          comments: {
            2: 'Bf4: o bispo sai antes de e3. A ideia é montar a mesma estrutura quase sempre.',
            8: 'Pirâmide c3–d4–e3: muito sólida.',
          },
          body: 'Um sistema prático: fácil de aprender, posição sólida, poucas variantes para decorar.',
        },
        {
          type: 'line',
          title: 'Defesa Índia do Rei',
          moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6', 'd5', 'Ne7'],
          comments: {
            3: 'As pretas permitem um grande centro branco para atacá-lo depois.',
            11: '...e5: o golpe típico no centro.',
            14: 'Com o centro fechado, cada lado ataca na ala onde seus peões apontam: brancas na dama (c5), pretas no rei (...f5).',
          },
          body: 'Defesa combativa: as pretas contra-atacam com ...f5 e um ataque à ala do rei.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'Qual é o 3º lance das brancas na Abertura Espanhola (1.e4 e5 2.Cf3 Cc6)?', options: ['3.Bb5', '3.Bc4', '3.d4', '3.Cc3'], answer: 0, explanation: 'Bb5 caracteriza a Ruy López.' },
        { id: 'q2', text: '1.e4 c5 é a:', options: ['Defesa Siciliana', 'Defesa Francesa', 'Caro-Kann', 'Escandinava'], answer: 0, explanation: 'A defesa mais jogada contra 1.e4.' },
        { id: 'q3', text: '1.e4 e6 é a:', options: ['Defesa Francesa', 'Defesa Holandesa', 'Siciliana', 'Pirc'], answer: 0, explanation: 'Prepara ...d5.' },
        { id: 'q4', text: '1.e4 c6 é a:', options: ['Caro-Kann', 'Eslava', 'Alekhine', 'Moderna'], answer: 0, explanation: 'Prepara ...d5 com apoio do peão c.' },
        { id: 'q5', text: '1.d4 d5 2.c4 é o:', options: ['Gambito da Dama', 'Gambito do Rei', 'Sistema Londres', 'Gambito Evans'], answer: 0, explanation: 'O clássico Gambito da Dama.' },
        { id: 'q6', text: 'Qual o lance típico do Sistema Londres?', options: ['Bf4 cedo, antes de e3', 'c4 e Cc3', 'f4 e Cf3', 'b3 e Bb2'], answer: 0, explanation: 'O bispo sai para f4.' },
        { id: 'q7', text: 'Na Defesa Francesa, a regra para atacar uma cadeia de peões é:', options: ['Atacar a base da cadeia', 'Atacar a ponta', 'Nunca atacar', 'Trocar damas'], answer: 0, explanation: '...c5 contra d4, por exemplo.' },
        { id: 'q8', text: 'A Najdorf é uma variante de qual abertura?', options: ['Siciliana', 'Francesa', 'Espanhola', 'Índia do Rei'], answer: 0, explanation: '5...a6 na Siciliana Aberta.' },
        { id: 'q9', text: 'Qual a grande vantagem da Caro-Kann sobre a Francesa?', options: ['O bispo c8 sai antes de ...e6', 'Ganha um peão', 'Roca mais rápido', 'Ataca f2'], answer: 0, explanation: 'Na Francesa o bispo c8 fica preso.' },
        { id: 'q10', text: 'Na Índia do Rei com centro fechado, as pretas atacam normalmente:', options: ['Na ala do rei com ...f5', 'Na ala da dama com ...b5', 'No centro com ...d5', 'Não atacam'], answer: 0, explanation: 'Os peões apontam para a ala do rei.' },
        { id: 'q11', text: 'O melhor jeito de estudar aberturas é:', options: ['Entender ideias, estruturas e planos', 'Decorar 30 lances de tudo', 'Jogar sempre lances diferentes', 'Ignorar a abertura'], answer: 0, explanation: 'Ideias transferem para posições novas.' },
        { id: 'q12', text: 'Na Defesa Eslava (1.d4 d5 2.c4 c6), a vantagem em relação ao Gambito Recusado com ...e6 é:', options: ['O bispo c8 fica livre', 'Ganha a dama', 'Roca mais rápido', 'Nenhuma'], answer: 0, explanation: 'O bispo pode sair para f5 ou g4.' },
        { id: 'q13', text: '1.e4 e5 2.Cf3 Cc6 3.Bc4 é a:', options: ['Abertura Italiana', 'Espanhola', 'Escocesa', 'Vienense'], answer: 0, explanation: 'O bispo mira f7.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Seu repertório em ação',
        description: 'Vença um adversário de ELO 1450 aplicando uma das aberturas estudadas.',
        userColor: 'random',
        botElo: 1450,
        goal: 'win',
      },
    ],
  },
  puzzleThemes: ['opening'],
};
