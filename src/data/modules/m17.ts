import type { Module } from '../types';

export const m17: Module = {
  id: 'm17',
  level: 'avancado',
  order: 17,
  title: 'Estruturas Avançadas',
  subtitle: 'Carlsbad, Maroczy, peões pendentes e cadeias',
  icon: '🧱',
  eloStart: 2100,
  eloEnd: 2250,
  lessons: [
    {
      id: 'm17-l1',
      title: 'A estrutura Carlsbad e o ataque da minoria',
      summary: 'Dois peões atacando três para criar uma fraqueza.',
      steps: [
        {
          type: 'line',
          title: 'Gambito da Dama, Variante das Trocas',
          moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'cxd5', 'exd5', 'Bg5', 'c6', 'e3', 'Be7', 'Bd3', 'Nbd7', 'Qc2', 'O-O', 'Nf3', 'Re8', 'O-O', 'Nf8', 'Rab1', 'Ng6', 'b4', 'a6', 'a4'],
          comments: {
            6: 'cxd5 exd5: nasce a estrutura Carlsbad — brancas com peões a, b, d, e (+ f, g, h); pretas com a, b, c, d (+ f, g, h).',
            20: 'Tab1: preparando o ataque da minoria.',
            22: 'b4! e a4–b5: os dois peões b e a das brancas atacam os três peões a, b, c das pretas.',
            24: 'Depois de b5 e bxc6, as pretas ficam com um peão c fraco (isolado ou atrasado) na coluna aberta.',
          },
          body: 'Plano clássico das brancas: o **ataque da minoria**. As pretas, por sua vez, buscam ataque na ala do rei com ...Ce4, ...f5 ou manobras ...Cf8–g6.',
        },
        {
          type: 'quiz',
          question: 'Qual o objetivo do ataque da minoria na estrutura Carlsbad?',
          options: ['Criar uma fraqueza (peão c) na ala da dama adversária', 'Dar mate na ala do rei', 'Trocar as damas', 'Promover o peão b'],
          answer: 0,
          explanation: 'Após b5xc6, o peão c6 (ou d5) vira alvo.',
        },
      ],
    },
    {
      id: 'm17-l2',
      title: 'Maroczy, ouriço e peões pendentes',
      summary: 'Espaço x flexibilidade.',
      steps: [
        {
          type: 'line',
          title: 'A amarra Maroczy',
          moves: ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6', 'c4', 'Bg7', 'Be3', 'Nf6', 'Nc3', 'O-O', 'Be2', 'd6', 'O-O', 'Bd7'],
          comments: {
            8: 'c4!: a "amarra Maroczy". Os peões c4 e e4 controlam d5 e impedem ...d5.',
            17: 'As pretas jogam com paciência: ...a6, ...Tc8, ...Da5 e esperam o momento de ...b5 ou ...f5.',
          },
          body: 'Brancas ganham espaço; pretas ficam sólidas mas apertadas. Em posições com pouco espaço, **troque peças** para respirar.',
        },
        {
          type: 'text',
          title: 'Peões pendentes e o ouriço',
          body:
            '- **Peões pendentes** (ex.: c5 e d5 lado a lado, sem peões vizinhos): controlam casas centrais e podem avançar com força, mas são alvos se forem fixados. Quem os tem quer **dinamismo**; quem joga contra quer **bloqueá-los** e pressioná-los.\n- **Ouriço** (pretas com peões em a6, b6, d6, e6): pouco espaço, mas muito elástico; aguarda o momento das rupturas ...b5 ou ...d5.\n\nLição geral: **quem tem mais espaço evita trocas; quem tem menos espaço busca trocas e rupturas**.',
        },
        {
          type: 'quiz',
          question: 'Em geral, quem tem menos espaço deve:',
          options: ['Buscar trocas e preparar rupturas de peões', 'Evitar trocas', 'Avançar todos os peões', 'Abandonar'],
          answer: 0,
          explanation: 'Trocas aliviam o aperto; rupturas criam espaço.',
        },
      ],
    },
    {
      id: 'm17-l3',
      title: 'Cadeias de peões',
      summary: 'Francesa e Índia do Rei: ataque a base.',
      steps: [
        {
          type: 'text',
          title: 'Cadeias de peões',
          body:
            'Numa **cadeia de peões** (ex.: d4–e5 x d5–e6), cada peão protege o da frente. Nimzowitsch ensinou: **ataque a base da cadeia**, não a ponta.\n\n- Na Francesa, as pretas atacam d4 com ...c5 e e5 com ...f6.\n- Na Índia do Rei (centro fechado com d5/e4 x d6/e5), as brancas expandem na ala da dama (c5) e as pretas na ala do rei (...f5–f4–g5).\n\nCada lado ataca na direção para onde os seus peões **apontam**.',
        },
        {
          type: 'quiz',
          question: 'Numa cadeia de peões, onde atacar segundo Nimzowitsch?',
          options: ['Na base', 'Na ponta', 'No meio', 'Não se deve atacar'],
          answer: 0,
          explanation: 'Destruir a base desestabiliza toda a cadeia.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'A estrutura Carlsbad surge tipicamente de:', options: ['Gambito da Dama, Variante das Trocas', 'Siciliana Dragão', 'Espanhola Aberta', 'Gambito do Rei'], answer: 0, explanation: 'cxd5 exd5.' },
        { id: 'q2', text: 'O ataque da minoria usa:', options: ['Dois peões contra três para criar fraquezas', 'A dama sozinha', 'Peões da ala do rei', 'O rei'], answer: 0, explanation: 'Peões a e b contra a, b, c.' },
        { id: 'q3', text: 'A amarra Maroczy é formada por:', options: ['Peões em c4 e e4 contra a Siciliana', 'Peões em f4 e g4', 'Peões dobrados em c', 'Peões em d5 e e6'], answer: 0, explanation: 'Controle de d5.' },
        { id: 'q4', text: 'Quem tem mais espaço normalmente deve:', options: ['Evitar trocas', 'Trocar tudo', 'Atacar com o rei', 'Oferecer empate'], answer: 0, explanation: 'O adversário apertado sofre com muitas peças.' },
        { id: 'q5', text: 'Peões pendentes são:', options: ['Dois peões lado a lado sem peões nas colunas vizinhas', 'Peões dobrados', 'Peões passados conectados', 'Peões na 7ª'], answer: 0, explanation: 'Ex.: c5 e d5 sem b e e.' },
        { id: 'q6', text: 'Contra peões pendentes, o plano típico é:', options: ['Bloqueá-los e pressioná-los', 'Deixá-los avançar', 'Trocar damas', 'Rocar'], answer: 0, explanation: 'Fixados, viram alvos.' },
        { id: 'q7', text: 'O "ouriço" caracteriza-se por:', options: ['Peões pretos em a6, b6, d6, e6 com pouco espaço mas muita elasticidade', 'Ataque com peões g e h', 'Rei no centro', 'Troca rápida de damas'], answer: 0, explanation: 'Espera pelas rupturas ...b5 / ...d5.' },
        { id: 'q8', text: 'Na Índia do Rei com centro fechado, as pretas atacam com:', options: ['...f5, ...f4 e ...g5 na ala do rei', '...b5 na ala da dama', '...d5 no centro', '...c5 apenas'], answer: 0, explanation: 'Os peões pretos apontam para a ala do rei.' },
        { id: 'q9', text: 'Na Francesa, as pretas atacam a cadeia branca d4–e5 com:', options: ['...c5 (base) e ...f6', '...h5', '...a5', '...g5'], answer: 0, explanation: 'A base é d4.' },
        { id: 'q10', text: 'Uma ruptura de peões serve para:', options: ['Abrir linhas e criar espaço ou fraquezas', 'Afogar o rei', 'Promover imediatamente', 'Bloquear tudo'], answer: 0, explanation: 'Rupturas mudam a estrutura a seu favor.' },
        { id: 'q11', text: 'Na Carlsbad, uma manobra típica das pretas é:', options: ['...Cbd7–f8–g6 visando a ala do rei', '...a5–a4', '...Rb8', '...Dd8–a5–a1'], answer: 0, explanation: 'O cavalo vai à ala do rei.' },
        { id: 'q12', text: 'Cada lado ataca na direção para onde:', options: ['Os seus peões apontam', 'O rei adversário rocou, sempre', 'A dama está', 'Há mais peões'], answer: 0, explanation: 'A cadeia indica a ala de ataque.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Planos de estrutura',
        description: 'Vença um adversário de ELO 2200.',
        userColor: 'random',
        botElo: 2200,
        goal: 'win',
      },
    ],
  },
};
