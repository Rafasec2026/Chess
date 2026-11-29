import type { Module } from '../types';

export const m06: Module = {
  id: 'm06',
  level: 'iniciante',
  order: 6,
  title: 'Princípios de Abertura',
  subtitle: 'Centro, desenvolvimento, roque e armadilhas',
  icon: '🚀',
  eloStart: 900,
  eloEnd: 1000,
  lessons: [
    {
      id: 'm06-l1',
      title: 'Os três mandamentos da abertura',
      summary: 'Controle o centro, desenvolva as peças, proteja o rei.',
      steps: [
        {
          type: 'diagram',
          title: '1. Controle o centro',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          highlights: ['d4', 'e4', 'd5', 'e5'],
          body:
            'As casas **d4, e4, d5 e e5** formam o **centro**. Peças centralizadas controlam mais casas e chegam rápido a qualquer setor. Por isso os melhores primeiros lances são **1.e4** e **1.d4**: ocupam o centro e abrem caminho para bispos e dama.',
        },
        {
          type: 'text',
          title: '2. Desenvolva as peças',
          body:
            '**Desenvolver** é tirar cavalos e bispos de suas casas iniciais para posições ativas.\n\n- Cavalos antes dos bispos (em geral): **Cf3, Cc3**.\n- **Não mova a mesma peça duas vezes** sem necessidade.\n- **Não tire a dama cedo**: ela vira alvo e você perde tempo fugindo.\n- Não faça lances de peão demais (a2-a3, h2-h3...) sem motivo.',
        },
        {
          type: 'text',
          title: '3. Proteja o rei: faça o roque',
          body:
            'O rei no centro fica exposto quando as colunas se abrem. **Roque cedo** (normalmente até o 10º lance) e **conecte as torres** (sem peças entre elas na 1ª fileira).\n\nResumo de uma boa abertura: **peão no centro → cavalos → bispos → roque → torres conectadas**.',
        },
        {
          type: 'line',
          title: 'Uma abertura modelo: a Italiana',
          moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'O-O', 'Re1', 'a6', 'Nbd2', 'Ba7'],
          comments: {
            0: 'Peão no centro.',
            2: 'Cavalo desenvolvido atacando e5.',
            4: 'Bispo ativo mirando f7, o ponto mais fraco das pretas (só o rei o defende).',
            6: 'c3 prepara d4 para ampliar o centro.',
            10: 'Roque: rei seguro.',
            12: 'Te1 apoia o centro. As peças estão todas em jogo.',
            14: 'O último cavalo sai. Todas as peças menores desenvolvidas e torres conectadas.',
          },
          body: 'Os dois lados seguem os princípios: centro, desenvolvimento e roque.',
        },
      ],
    },
    {
      id: 'm06-l2',
      title: 'Armadilhas que todo iniciante precisa conhecer',
      summary: 'Mate do pastor, mate do louco e o mate de Légal.',
      steps: [
        {
          type: 'line',
          title: 'O mate do pastor',
          moves: ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#'],
          comments: {
            2: 'Dh5: a dama sai cedo atacando e5 e mirando f7.',
            4: 'Bc4: agora são dois atacantes contra f7.',
            5: 'Cf6?? atacava a dama, mas esqueceu a ameaça.',
            6: 'Dxf7#! O ponto f7, defendido apenas pelo rei, cai.',
          },
          body: 'É o mate mais comum entre iniciantes. Aprenda a aplicá-lo — e principalmente a se defender.',
        },
        {
          type: 'exercise',
          title: 'Defenda-se do mate do pastor',
          fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
          solution: ['g7g6'],
          alternatives: ['d8e7', 'd8f6'],
          prompt: 'Pretas jogam. As brancas ameaçam Dxf7#. Defenda-se!',
          hint: 'Você pode bloquear a diagonal da dama — e ainda atacá-la.',
          explanation: '...g6! fecha a diagonal e ataca a dama, que precisa fugir. ...De7 também defende f7. Depois, as pretas desenvolvem com ...Cf6 e a dama branca terá desperdiçado tempo.',
        },
        {
          type: 'line',
          title: 'O mate de Légal',
          moves: ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5', 'Bxd1', 'Bxf7+', 'Ke7', 'Nd5#'],
          comments: {
            5: 'Bg4 crava o cavalo f3 contra a dama... ou será que não?',
            7: '...g6? é lento. As brancas têm um golpe.',
            8: 'Cxe5!! As brancas "entregam" a dama!',
            9: 'Bxd1?? A gula é castigada.',
            10: 'Bxf7+ — o rei só tem e7.',
            12: 'Cd5#! As três peças menores dão mate.',
          },
          body: 'Uma das armadilhas mais famosas da história (1750). A cravada do cavalo era só "relativa": ele podia se mover.',
        },
        {
          type: 'exercise',
          title: 'Aplique o mate de Légal',
          fen: 'rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6',
          solution: ['c4f7', 'e8e7', 'c3d5'],
          prompt: 'As pretas capturaram a sua dama. Brancas jogam e dão mate em 2!',
          explanation: 'Bxf7+ Re7 Cd5#.',
        },
      ],
    },
    {
      id: 'm06-l3',
      title: 'Erros típicos e como evitá-los',
      summary: 'O que não fazer nos primeiros lances.',
      steps: [
        {
          type: 'text',
          title: 'Os erros mais comuns',
          body:
            '- **Sair com a dama cedo** e ser perseguido pelas peças menores adversárias, perdendo tempo.\n- **Mover o mesmo cavalo várias vezes** enquanto o adversário desenvolve.\n- **Esquecer o roque** e deixar o rei no centro com colunas abertas.\n- **Lances de peão laterais** (a3, h3, a4...) sem objetivo.\n- **Capturar peões "envenenados"** e ficar atrasado no desenvolvimento.\n- **Ignorar o ponto f7/f2**, defendido apenas pelo rei no início.',
        },
        {
          type: 'quiz',
          question: 'Após 1.e4 e5, qual lance das brancas segue melhor os princípios?',
          options: ['2.Dh5', '2.Cf3', '2.a4', '2.Re2'],
          answer: 1,
          explanation: '2.Cf3 desenvolve uma peça e ataca o peão e5. Dh5 tira a dama cedo; a4 e Re2 não fazem nada pelo desenvolvimento.',
        },
        {
          type: 'quiz',
          question: 'Por que o ponto f7 é fraco no início da partida?',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          options: ['Porque está no centro', 'Porque é defendido apenas pelo rei', 'Porque o bispo f8 o ataca', 'Não é fraco'],
          answer: 1,
          explanation: 'Antes do roque, só o rei protege f7 (e f2 no caso das brancas).',
        },
        {
          type: 'quiz',
          question: 'Depois de 1.e4 d5 2.exd5 Dxd5, qual lance das brancas ganha tempo de desenvolvimento?',
          fen: 'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',
          options: ['3.Cc3, atacando a dama', '3.a3', '3.Dh5', '3.Re2'],
          answer: 0,
          explanation: 'Cc3 desenvolve uma peça e ataca a dama, que precisa se mover de novo.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'Quais são as casas centrais?', options: ['a1, h1, a8, h8', 'd4, e4, d5, e5', 'c3, f3, c6, f6', 'e1, e8, d1, d8'], answer: 1, explanation: 'O centro é formado por d4, e4, d5, e5.' },
        { id: 'q2', text: 'Qual destes é um princípio de abertura?', options: ['Mover a dama cedo', 'Desenvolver cavalos e bispos', 'Avançar os peões da torre', 'Deixar o rei no centro'], answer: 1, explanation: 'Desenvolvimento rápido é fundamental.' },
        { id: 'q3', text: 'Por que não devemos tirar a dama muito cedo?', options: ['É proibido', 'Ela vira alvo e perdemos tempo fugindo', 'Ela vale pouco', 'Porque não pode voltar'], answer: 1, explanation: 'O adversário se desenvolve atacando a dama.' },
        { id: 'q4', text: 'O que significa "conectar as torres"?', options: ['Trocar as torres', 'Não haver peças entre elas na 1ª fileira', 'Colocá-las na mesma coluna', 'Rocar duas vezes'], answer: 1, explanation: 'Com bispos, cavalos e dama fora e o rei rocado, as torres se protegem.' },
        { id: 'q5', text: 'Qual é o ponto mais fraco das pretas no início?', options: ['e5', 'f7', 'd5', 'a7'], answer: 1, explanation: 'f7 só é defendido pelo rei.' },
        { id: 'q6', text: 'No mate do pastor, qual peça dá o mate?', options: ['Bispo', 'Dama', 'Cavalo', 'Torre'], answer: 1, explanation: 'Dxf7#, apoiada pelo bispo c4.' },
        { id: 'q7', text: 'Qual é uma boa defesa contra 1.e4 e5 2.Dh5 Cc6 3.Bc4?', options: ['3...Cf6??', '3...g6', '3...a6', '3...h6'], answer: 1, explanation: '3...g6 bloqueia e ataca a dama (3...De7 também defende).' },
        { id: 'q8', text: 'Até quando, em geral, é bom fazer o roque?', options: ['Nos primeiros 10 lances, aproximadamente', 'Só no final', 'Nunca', 'Exatamente no lance 1'], answer: 0, explanation: 'Rocar cedo protege o rei.' },
        { id: 'q9', text: 'Mover a mesma peça várias vezes na abertura normalmente:', options: ['É ótimo', 'Perde tempo de desenvolvimento', 'É obrigatório', 'Ganha material'], answer: 1, explanation: 'Cada lance deve trazer uma peça nova para o jogo.' },
        { id: 'q10', text: 'No mate de Légal, qual lance surpreendente as brancas fazem?', options: ['Cxe5!!, entregando a dama', 'O-O', 'h3', 'Dd3'], answer: 0, explanation: 'Se as pretas capturam a dama, Bxf7+ e Cd5#.' },
        { id: 'q11', text: 'Quais são os melhores primeiros lances, segundo os princípios?', options: ['1.e4 ou 1.d4', '1.a4 ou 1.h4', '1.f3 ou 1.g4', '1.Ca3'], answer: 0, explanation: 'Ocupam o centro e liberam peças.' },
        { id: 'q12', text: 'O que é o "mate do louco"?', options: ['O mate mais rápido: 1.f3 e5 2.g4 Dh4#', 'Mate com dois cavalos', 'Mate no lance 100', 'Mate do pastor das pretas'], answer: 0, explanation: 'Dois lances fracos de peão abrem o rei.' },
        { id: 'q13', text: 'Geralmente, desenvolvemos primeiro:', options: ['As torres', 'Os cavalos', 'A dama', 'O rei'], answer: 1, explanation: 'Cavalos antes de bispos é uma boa regra geral.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Armadilhas de abertura',
        description: 'Aplique e evite as armadilhas clássicas. Acerte 3 de 4.',
        required: 3,
        puzzles: [
          { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', solution: ['h5f7'], prompt: 'Mate em 1.' },
          { fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', solution: ['d8h4'], prompt: 'Mate em 1.' },
          { fen: 'rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6', solution: ['c4f7', 'e8e7', 'c3d5'], prompt: 'Mate em 2.' },
          { fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', solution: ['g7g6'], alternatives: ['d8e7', 'd8f6'], prompt: 'Defenda-se do mate.' },
        ],
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Abertura de manual',
        description: 'Aplique os princípios de abertura e vença um adversário de ELO 900.',
        userColor: 'random',
        botElo: 900,
        goal: 'win',
      },
    ],
  },
};
