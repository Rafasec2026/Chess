import type { Module } from '../types';

export const m18: Module = {
  id: 'm18',
  level: 'avancado',
  order: 18,
  title: 'Finais Avançados',
  subtitle: 'Zugzwang, bispos de cores opostas, dama x peão, fortalezas',
  icon: '♔',
  eloStart: 2250,
  eloEnd: 2400,
  lessons: [
    {
      id: 'm18-l1',
      title: 'Zugzwang, triangulação e peões passados',
      summary: 'Quando ter que jogar é uma desvantagem.',
      steps: [
        {
          type: 'text',
          title: 'Zugzwang e triangulação',
          body:
            '**Zugzwang** é a situação em que **qualquer lance piora a posição** — o jogador preferiria "passar a vez". É comum em finais de rei e peões.\n\nA **triangulação** é a técnica de **perder um tempo** com o rei: ele anda em triângulo (três lances) para voltar à mesma casa, enquanto o rei adversário, com menos espaço, não consegue fazer o mesmo. Assim você transfere a vez de jogar e coloca o adversário em zugzwang.',
        },
        {
          type: 'diagram',
          title: 'Peão passado protegido',
          fen: '8/2k5/8/1pP5/1P6/2K5/8/8 w - - 0 1',
          highlights: ['c5', 'b4'],
          body: 'O peão c5 é um **passado protegido** (defendido pelo b4). O rei preto não pode abandoná-lo, e o rei branco fica livre para invadir pelo centro. As brancas vencem.',
        },
        {
          type: 'quiz',
          question: 'O que é zugzwang?',
          options: ['Uma posição em que qualquer lance piora a situação de quem joga', 'Um xeque duplo', 'Um tipo de roque', 'Uma promoção'],
          answer: 0,
          explanation: 'A obrigação de jogar vira desvantagem.',
        },
      ],
    },
    {
      id: 'm18-l2',
      title: 'Bispos e fortalezas',
      summary: 'Bispos de cores opostas e o bispo errado.',
      steps: [
        {
          type: 'diagram',
          title: 'Bispos de cores opostas',
          fen: '8/4bpk1/6p1/7p/P1B4P/6P1/5PK1/8 b - - 0 1',
          body: 'Com **bispos de cores opostas**, o lado com peão a mais muitas vezes **não consegue vencer**: o bispo defensor bloqueia o peão passado nas casas da sua cor, onde o bispo atacante não alcança. Aqui as pretas empatam com tranquilidade (…Bd8–b6, controlando a7/a5).\n\nNo **meio-jogo**, porém, bispos opostos favorecem o **atacante**: o bispo de ataque não tem rival nas suas casas.',
        },
        {
          type: 'diagram',
          title: 'O bispo errado',
          fen: '7k/8/8/7P/8/8/2B5/6K1 w - - 0 1',
          highlights: ['h8'],
          body: 'Rei, bispo e **peão da torre** contra rei: se o bispo **não controla a casa de promoção** (aqui h8 é escura e o bispo é de casas claras), o rei defensor se instala no canto e é **empate**. É uma **fortaleza**: uma posição em que o lado mais forte não consegue progredir.',
        },
        {
          type: 'quiz',
          question: 'Rei + bispo de casas claras + peão h contra rei no canto h8. Resultado?',
          options: ['Empate (bispo "errado")', 'Vitória fácil', 'Derrota de quem tem o bispo', 'Depende de quem joga'],
          answer: 0,
          explanation: 'h8 é casa escura: o bispo claro nunca expulsa o rei.',
        },
      ],
    },
    {
      id: 'm18-l3',
      title: 'Dama contra peão',
      summary: 'Quando a dama vence e quando é empate.',
      steps: [
        {
          type: 'text',
          title: 'Dama contra peão na 7ª',
          body:
            'Contra um peão na 7ª apoiado pelo rei, a dama **vence contra peões centrais e de cavalo** (b, d, e, g): com xeques, ela força o rei adversário a ficar **na frente do peão**, ganhando um tempo para aproximar o próprio rei. Repete-se o processo até capturar o peão.\n\nContra peões de **torre** (a, h) e de **bispo** (c, f), o defensor tem um recurso de **afogamento**: em vez de bloquear o peão, o rei vai para o canto, e capturar o peão afoga. Geralmente é **empate**, salvo se o rei atacante estiver perto.',
        },
        {
          type: 'diagram',
          title: 'Dama contra peão central',
          fen: '8/8/8/8/8/1K6/4pk2/7Q w - - 0 1',
          arrows: [['h1', 'h4', 'blue'], ['b3', 'c3', 'green']],
          body: 'As brancas vencem: com xeques e cravadas (Dh4+, Df4+, De3/Df3+), a dama obriga o rei preto a se colocar **na frente** do peão (em e1). Cada vez que isso acontece, o rei branco dá um passo (Rc3, Rd3...). **Cuidado com o afogamento**: com o rei preto em e1 bloqueado pelo próprio peão, verifique sempre se ele ainda tem um lance antes de aproximar o seu rei. Na prova prática você vai executar essa técnica contra um defensor forte.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'O que é triangulação?', options: ['Manobra do rei para perder um tempo e passar a vez ao adversário', 'Mate com três peças', 'Uma abertura', 'Trocar três peões'], answer: 0, explanation: 'O rei volta à mesma casa em três lances.' },
        { id: 'q2', text: 'Finais com bispos de cores opostas tendem a ser:', options: ['Empatados, mesmo com um peão a mais', 'Sempre vencidos', 'Perdidos para quem tem mais peões', 'Ilegais'], answer: 0, explanation: 'O bispo defensor bloqueia nas casas da sua cor.' },
        { id: 'q3', text: 'No meio-jogo, bispos de cores opostas favorecem:', options: ['O lado que ataca', 'O lado que defende', 'Ninguém', 'O empate imediato'], answer: 0, explanation: 'O bispo de ataque não tem rival nas suas casas.' },
        { id: 'q4', text: 'O que é uma fortaleza?', options: ['Posição em que o lado mais forte não consegue progredir', 'Um roque grande', 'Peões dobrados', 'Uma torre na 7ª'], answer: 0, explanation: 'Defesa intransponível.' },
        { id: 'q5', text: 'Dama contra peão na 7ª: em geral a dama vence contra peões:', options: ['Centrais e de cavalo', 'De torre', 'De bispo', 'Nunca vence'], answer: 0, explanation: 'Peões a, c, f, h permitem truques de afogamento.' },
        { id: 'q6', text: 'Contra peão de bispo na 7ª, qual o recurso defensivo?', options: ['Ir para o canto, pois capturar o peão afogaria', 'Promover imediatamente', 'Abandonar', 'Trocar damas'], answer: 0, explanation: 'O afogamento salva o defensor.' },
        { id: 'q7', text: 'Um peão passado protegido é:', options: ['Um passado defendido por outro peão', 'Um peão bloqueado', 'Um peão na 2ª fileira', 'Um peão isolado'], answer: 0, explanation: 'Prende o rei adversário à sua vigilância.' },
        { id: 'q8', text: 'Zugzwang é mais comum em:', options: ['Finais de rei e peões', 'Aberturas', 'Meio-jogo com damas', 'Partidas relâmpago apenas'], answer: 0, explanation: 'Com poucas peças, faltam lances úteis.' },
        { id: 'q9', text: 'Rei, bispo e peão da torre contra rei é empate quando:', options: ['O bispo não controla a casa de promoção e o rei defensor alcança o canto', 'O bispo é de casas escuras sempre', 'O peão está na 7ª', 'Nunca é empate'], answer: 0, explanation: 'O "bispo errado".' },
        { id: 'q10', text: 'Na técnica de dama contra peão, a dama busca:', options: ['Forçar o rei defensor a ficar na frente do peão para ganhar tempo', 'Trocar-se pelo peão', 'Dar xeque perpétuo', 'Afogar'], answer: 0, explanation: 'Cada vez que o rei bloqueia, o rei atacante se aproxima.' },
        { id: 'q11', text: 'Um peão passado afastado é valioso porque:', options: ['Desvia o rei adversário e libera o seu rei para atacar do outro lado', 'Vale 2 pontos', 'Não pode ser bloqueado', 'É imune a capturas'], answer: 0, explanation: 'Clássico de finais de peões.' },
        { id: 'q12', text: 'Qual destas é uma fortaleza típica?', options: ['Rei no canto contra peão de torre com bispo "errado"', 'Dama contra torre', 'Duas torres contra rei', 'Rei e dama contra rei'], answer: 0, explanation: 'O atacante não progride.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Dama contra peão',
        description: 'Vença dando xeque-mate em até 30 lances, contra a defesa de um mestre.',
        fen: '8/8/8/8/8/1K6/4pk2/7Q w - - 0 1',
        userColor: 'w',
        botElo: 2600,
        goal: 'mate',
        maxMoves: 30,
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Fortaleza de cores opostas',
        description: 'Com um peão a menos e bispos de cores opostas, resista 25 lances mantendo o empate.',
        fen: '8/4bpk1/6p1/7p/P1B4P/6P1/5PK1/8 b - - 0 1',
        userColor: 'b',
        botElo: 2600,
        goal: 'survive',
        maxMoves: 25,
      },
    ],
  },
  puzzleThemes: ['endgame'],
};
