import type { Module } from '../types';

export const m13: Module = {
  id: 'm13',
  level: 'intermediario',
  order: 13,
  title: 'Finais de Torre',
  subtitle: 'Lucena, Philidor e a torre ativa',
  icon: '🏰',
  eloStart: 1600,
  eloEnd: 1700,
  lessons: [
    {
      id: 'm13-l1',
      title: 'A posição de Lucena: construindo a ponte',
      summary: 'A técnica vencedora mais importante dos finais de torre.',
      steps: [
        {
          type: 'text',
          title: 'Por que finais de torre?',
          body:
            'Finais de torre são os **mais frequentes** do xadrez — aparecem em cerca de metade das partidas que chegam ao final. Duas posições precisam ser dominadas: **Lucena** (como vencer) e **Philidor** (como empatar).\n\nNa **Lucena**, o peão está na 7ª fileira, o rei atacante na casa de promoção e o rei defensor cortado por uma coluna. O problema: o rei atacante não consegue sair da frente do peão por causa dos xeques. A solução é **"construir a ponte"**: usar a torre para bloquear os xeques.',
        },
        {
          type: 'line',
          title: 'Construindo a ponte',
          fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
          moves: ['Rd1+', 'Ke7', 'Rd4', 'Ra1', 'Kc7', 'Rc1+', 'Kb6', 'Rb1+', 'Kc6', 'Rc1+', 'Kb5', 'Rb1+', 'Rb4'],
          comments: {
            0: 'Td1+: primeiro, o rei preto é empurrado mais uma coluna para longe.',
            2: 'Td4!! A torre vai para a 4ª fileira: ali ela será a "ponte".',
            4: 'Rc7: o rei sai da frente do peão. Agora vêm os xeques.',
            8: 'O rei branco se aproxima da torre, fugindo dos xeques pela diagonal.',
            12: 'Tb4! A ponte está pronta: a torre bloqueia o xeque e o peão vai promover.',
          },
          body: 'Memorize o padrão: corte o rei, torre na 4ª fileira, rei sai e a torre bloqueia os xeques.',
        },
        {
          type: 'quiz',
          question: 'Na Lucena, em qual fileira a torre normalmente faz a "ponte"?',
          options: ['4ª fileira', '8ª fileira', '1ª fileira', '7ª fileira'],
          answer: 0,
          explanation: 'Na 4ª fileira, ela bloqueia o xeque quando o rei branco chega à 5ª fileira.',
        },
      ],
    },
    {
      id: 'm13-l2',
      title: 'A posição de Philidor: a defesa da 3ª fileira',
      summary: 'O método clássico de empatar com a torre.',
      steps: [
        {
          type: 'diagram',
          title: 'A defesa de Philidor',
          fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1',
          highlights: ['a6', 'b6', 'c6', 'd6', 'e6', 'f6', 'g6', 'h6'],
          body:
            'O rei defensor está na casa de promoção e a **torre na 3ª fileira** dele (aqui a 6ª), impedindo o rei branco de avançar.\n\n1. **Espere na 6ª fileira** (lances como ...Tb6, ...Tc6).\n2. Quando o peão avançar para e6, o rei branco perde seu abrigo: a torre vai para a **1ª fileira** e dá **xeques por trás**. O rei branco não tem onde se esconder.\n\nCom essa técnica, o empate é garantido.',
        },
        {
          type: 'quiz',
          question: 'Na defesa de Philidor, o que fazer quando o peão branco avança para a 6ª fileira?',
          options: ['Levar a torre para a 1ª fileira e dar xeques por trás', 'Trocar as torres', 'Avançar o rei', 'Manter a torre na 6ª'],
          answer: 0,
          explanation: 'Com o peão na 6ª, o rei branco não tem mais abrigo contra xeques de longe.',
        },
      ],
    },
    {
      id: 'm13-l3',
      title: 'Princípios dos finais de torre',
      summary: 'Torre ativa, torre atrás do peão passado, rei cortado.',
      steps: [
        {
          type: 'text',
          title: 'As regras de ouro',
          body:
            '- **Torre ativa** vale mais que um peão: prefira atacar a defender passivamente.\n- **Regra de Tarrasch**: as torres pertencem **atrás dos peões passados** — dos seus (para empurrá-los) e dos do adversário (para detê-los).\n- **Corte o rei** adversário: uma torre numa coluna ou fileira entre o rei e o peão vale muito.\n- **"Todos os finais de torre são empates"** — um exagero famoso, mas que mostra como é fácil empatar com defesa ativa.',
        },
        {
          type: 'quiz',
          question: 'Segundo a regra de Tarrasch, onde a torre deve ficar em relação a um peão passado?',
          options: ['Atrás dele', 'Na frente dele', 'Ao lado dele', 'No canto'],
          answer: 0,
          explanation: 'Atrás do peão, a torre ganha mobilidade à medida que ele avança.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'A posição de Lucena ensina:', options: ['Como vencer um final de torre com peão na 7ª', 'Como empatar com a torre na 3ª fileira', 'Mate com dois bispos', 'Uma abertura'], answer: 0, explanation: 'A técnica da ponte.' },
        { id: 'q2', text: 'A posição de Philidor ensina:', options: ['Como empatar um final de torre e peão contra torre', 'Como dar mate de cavalo', 'Como promover', 'Um sacrifício de dama'], answer: 0, explanation: 'Defesa da 3ª fileira.' },
        { id: 'q3', text: '"Construir a ponte" significa:', options: ['Usar a torre para bloquear os xeques da torre adversária', 'Trocar as torres', 'Fazer roque', 'Avançar dois peões juntos'], answer: 0, explanation: 'Típico da Lucena.' },
        { id: 'q4', text: 'Regra de Tarrasch: a torre deve ficar...', options: ['Atrás dos peões passados', 'À frente dos peões passados', 'No canto', 'Sempre na 1ª fileira'], answer: 0, explanation: 'Tanto os seus quanto os do adversário.' },
        { id: 'q5', text: 'Na defesa de Philidor, quando o peão chega à 6ª fileira, a torre defensora:', options: ['Vai para trás e dá xeques de longe', 'Fica parada', 'Se sacrifica', 'Vai para a 7ª'], answer: 0, explanation: 'O rei atacante perde o abrigo.' },
        { id: 'q6', text: 'Torre ativa ou passiva?', options: ['Ativa, quase sempre', 'Passiva, sempre', 'Tanto faz', 'Depende da cor'], answer: 0, explanation: 'A atividade é o fator mais importante nos finais de torre.' },
        { id: 'q7', text: 'O que é "cortar o rei"?', options: ['Usar a torre para impedir o rei de cruzar uma fileira ou coluna', 'Dar xeque-mate', 'Trocar o rei', 'Rocar'], answer: 0, explanation: 'O rei cortado não alcança o peão.' },
        { id: 'q8', text: 'Os finais de torre são:', options: ['Os mais comuns na prática', 'Raros', 'Sempre vencidos', 'Impossíveis de empatar'], answer: 0, explanation: 'Por isso merecem estudo especial.' },
        { id: 'q9', text: 'Na Lucena, o rei defensor está:', options: ['Cortado por uma coluna, longe do peão', 'Na frente do peão', 'Na casa de promoção', 'Atrás do peão'], answer: 0, explanation: 'Se estivesse na frente do peão, seria Philidor.' },
        { id: 'q10', text: 'Na defesa de Philidor, antes de o peão avançar, a torre fica:', options: ['Na 3ª fileira (a partir do defensor), barrando o rei', 'Na 1ª fileira', 'Na 7ª fileira', 'Colada ao rei'], answer: 0, explanation: 'Ela impede que o rei atacante avance.' },
        { id: 'q11', text: 'A frase "todos os finais de torre são empates" é:', options: ['Um exagero que mostra como a defesa ativa costuma salvar', 'Uma regra oficial', 'Verdade absoluta', 'Uma regra de torneio'], answer: 0, explanation: 'Atribuída a Tartakower, com humor.' },
        { id: 'q12', text: 'Na Lucena, qual é o primeiro passo típico?', options: ['Cortar o rei adversário mais uma coluna com xeque', 'Promover imediatamente', 'Trocar torres', 'Mover o peão para trás'], answer: 0, explanation: 'Td1+ empurra o rei para longe.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Vença a Lucena',
        description: 'Construa a ponte e promova o peão em segurança, em até 25 lances, contra a defesa de um mestre.',
        fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',
        userColor: 'w',
        botElo: 2600,
        goal: 'promote',
        maxMoves: 25,
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Segure a Philidor',
        description: 'Defenda com as pretas por 20 lances mantendo a posição empatada.',
        fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1',
        userColor: 'b',
        botElo: 2600,
        goal: 'survive',
        maxMoves: 20,
      },
    ],
  },
  puzzleThemes: ['rookEndgame'],
};
