import type { Module } from '../types';

export const m04: Module = {
  id: 'm04',
  level: 'iniciante',
  order: 4,
  title: 'Valor das Peças e Trocas',
  subtitle: 'Material, peças soltas e capturas seguras',
  icon: '⚖️',
  eloStart: 700,
  eloEnd: 800,
  lessons: [
    {
      id: 'm04-l1',
      title: 'Quanto vale cada peça',
      summary: 'A tabela de valores e como contar o material.',
      steps: [
        {
          type: 'text',
          title: 'A tabela de valores',
          body:
            'Para decidir se uma troca é boa, usamos valores aproximados:\n\n- **Peão** = 1\n- **Cavalo** = 3\n- **Bispo** = 3 (um pouco mais que o cavalo em posições abertas)\n- **Torre** = 5\n- **Dama** = 9\n- **Rei** = valor infinito (perdê-lo é perder a partida)\n\nTrocar um bispo (3) por uma torre (5) é "ganhar a qualidade". Trocar um cavalo (3) por três peões (3) é uma troca equilibrada.',
        },
        {
          type: 'diagram',
          title: 'Contando o material',
          fen: 'r5k1/5ppp/8/8/8/2N5/5PPP/3R2K1 w - - 0 1',
          body: 'Brancas: torre (5) + cavalo (3) + 3 peões (3) = **11**. Pretas: torre (5) + 3 peões (3) = **8**. As brancas estão com **+3**: uma peça a mais. Com vantagem material, a estratégia geral é **trocar peças** (não peões) e simplificar para um final vencido.',
        },
        {
          type: 'quiz',
          question: 'Você pode trocar sua torre pelo bispo e um peão do adversário. Pelo valor das peças, é uma boa troca?',
          options: ['Sim, é uma boa troca', 'Não: entrego 5 e recebo 4', 'É exatamente igual', 'Depende só da cor do bispo'],
          answer: 1,
          explanation: 'Torre = 5; bispo + peão = 4. Em geral, você perde um ponto de material.',
        },
      ],
    },
    {
      id: 'm04-l2',
      title: 'Peças soltas',
      summary: 'Capture o que está desprotegido — e proteja o que é seu.',
      steps: [
        {
          type: 'text',
          title: 'A pergunta mais importante',
          body:
            'Uma **peça solta** (ou "pendurada") é uma peça atacada e sem defesa suficiente. A maioria das partidas entre iniciantes é decidida por peças soltas!\n\nAntes de **cada lance**, pergunte-se:\n- O que o meu adversário está ameaçando?\n- Alguma peça minha está desprotegida?\n- Alguma peça dele está desprotegida?',
        },
        {
          type: 'exercise',
          title: 'Encontre a peça solta',
          fen: '6k1/5ppp/4p3/3n3b/8/8/5PPP/3Q2K1 w - - 0 1',
          solution: ['d1h5'],
          prompt: 'Uma peça preta está solta. Capture-a com segurança.',
          hint: 'O cavalo em d5 está protegido pelo peão e6. E o bispo?',
          explanation: 'Dxh5! O bispo não tinha defensores. Já Dxd5?? exd5 perderia a dama por um cavalo.',
        },
        {
          type: 'exercise',
          title: 'Cuidado com a armadilha',
          fen: '6k1/5pp1/1p5p/2r5/3Q2n1/6P1/5P1P/6K1 w - - 0 1',
          solution: ['d4g4'],
          prompt: 'Sua dama ataca a torre e o cavalo. Qual captura é segura?',
          explanation: 'Dxg4! O cavalo estava solto. Dxc5?? bxc5 entregaria a dama (9) pela torre (5).',
        },
        {
          type: 'exercise',
          title: 'Dois atacantes contra um defensor',
          fen: '3q2k1/5p1p/5n2/6B1/8/5Q2/5PPP/6K1 w - - 0 1',
          solution: ['g5f6'],
          alternatives: ['f3f6'],
          prompt: 'O cavalo em f6 está atacado duas vezes e defendido só uma. Ganhe-o!',
          explanation: 'Bxf6! Se Dxf6, Dxf6 e as brancas ficam com uma peça a mais. Quando o número de atacantes é maior que o de defensores, a peça cai.',
        },
      ],
    },
    {
      id: 'm04-l3',
      title: 'Trocas e capturas seguras',
      summary: 'Contar atacantes e defensores antes de capturar.',
      steps: [
        {
          type: 'text',
          title: 'Como avaliar uma troca',
          body:
            'Quando várias peças atacam a mesma casa, imagine a sequência de capturas, começando pela **peça de menor valor**:\n\n1. Conte quantas vezes a casa é **atacada** e quantas vezes é **defendida**.\n2. Se há mais atacantes que defensores, normalmente dá para ganhar a peça.\n3. Mas atenção aos **valores**: capturar um peão defendido com a dama é perder a dama!\n\nRegra prática: **capture com a peça mais barata** e só capture peças defendidas se ganhar no saldo.',
        },
        {
          type: 'quiz',
          question: 'O peão preto em e5 é atacado por um cavalo e um bispo brancos, e defendido por um cavalo preto. Se as brancas capturarem com o cavalo e depois recapturarem com o bispo, qual o saldo?',
          options: ['Brancas ganham um peão', 'Brancas perdem uma peça', 'Fica igual', 'Brancas ganham uma torre'],
          answer: 0,
          explanation: 'Cxe5 Cxe5 Bxe5: brancas deram cavalo (3) e receberam peão + cavalo (4). Ganharam um peão.',
        },
        {
          type: 'quiz',
          question: 'Você está com uma torre a mais no final. O que fazer, em geral?',
          options: ['Evitar trocas a todo custo', 'Trocar peças e simplificar', 'Trocar todos os peões', 'Oferecer empate'],
          answer: 1,
          explanation: 'Com vantagem material, trocar peças aumenta a diferença relativa e facilita a vitória.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'Quanto vale um cavalo, aproximadamente?', options: ['1', '3', '5', '9'], answer: 1, explanation: 'Cavalo ≈ 3 peões.' },
        { id: 'q2', text: 'Quanto vale uma torre?', options: ['3', '4', '5', '9'], answer: 2, explanation: 'Torre ≈ 5.' },
        { id: 'q3', text: 'Quanto vale a dama?', options: ['5', '7', '9', '12'], answer: 2, explanation: 'Dama ≈ 9.' },
        { id: 'q4', text: 'O que é uma peça "solta" (pendurada)?', options: ['Uma peça já capturada', 'Uma peça atacada sem defesa suficiente', 'Uma peça que nunca se moveu', 'Um peão passado'], answer: 1, explanation: 'Peça solta pode ser capturada de graça.' },
        { id: 'q5', text: 'Trocar seu bispo pela torre adversária é:', options: ['Perder a qualidade', 'Ganhar a qualidade', 'Troca igual', 'Proibido'], answer: 1, explanation: 'Recebe 5 e entrega 3: "ganhar a qualidade".' },
        { id: 'q6', text: 'Com qual peça é melhor iniciar uma captura numa casa disputada?', options: ['A mais valiosa', 'A de menor valor', 'Sempre a dama', 'Sempre o rei'], answer: 1, explanation: 'Capturar primeiro com a peça mais barata minimiza o risco.' },
        { id: 'q7', text: 'Um peão defendido por outro peão é atacado pela sua dama. Capturar é bom?', options: ['Sim, peão é peão', 'Não: perde a dama (9) por um peão (1)', 'Só se der xeque', 'Tanto faz'], answer: 1, explanation: 'A dama seria recapturada.' },
        { id: 'q8', text: 'Tendo material a mais, a estratégia geral é:', options: ['Trocar peças', 'Evitar trocas', 'Mover só o rei', 'Atacar com peões'], answer: 0, explanation: 'Simplificar aproxima a vitória.' },
        { id: 'q9', text: 'Qual pergunta você deve fazer antes de cada lance?', options: ['"Qual lance é mais bonito?"', '"O que meu adversário ameaça e o que está solto?"', '"Quanto tempo falta?"', '"Posso rocar?"'], answer: 1, explanation: 'Checar ameaças e peças soltas evita a maioria dos erros.' },
        { id: 'q10', text: 'Bispo + cavalo pela torre + peão é uma troca:', options: ['Muito ruim', 'Aproximadamente igual (6 contra 6)', 'Vitória imediata', 'Ilegal'], answer: 1, explanation: '3 + 3 = 6 e 5 + 1 = 6.' },
        { id: 'q11', text: 'Uma peça atacada 2 vezes e defendida 1 vez (todas de mesmo valor) normalmente:', options: ['Está segura', 'Pode ser ganha', 'Não pode ser capturada', 'Deve ser trocada pela dama'], answer: 1, explanation: 'Mais atacantes que defensores: a peça cai.' },
        { id: 'q12', text: 'O bispo costuma ser um pouco melhor que o cavalo em:', options: ['Posições fechadas', 'Posições abertas', 'Nunca', 'Só na abertura'], answer: 1, explanation: 'Com diagonais abertas, o bispo de longo alcance brilha.' },
        {
          id: 'q13',
          text: 'Quem tem vantagem material nesta posição?',
          fen: 'r5k1/5ppp/8/8/8/2N5/5PPP/3R2K1 w - - 0 1',
          options: ['Brancas, +3', 'Pretas, +3', 'Igual', 'Brancas, +5'],
          answer: 0,
          explanation: 'As brancas têm um cavalo a mais.',
        },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'puzzles',
        title: 'Capturas seguras',
        description: 'Ganhe material sem cair em armadilhas. Acerte 4 de 5.',
        required: 4,
        puzzles: [
          { fen: '6k1/5ppp/4p3/3n3b/8/8/5PPP/3Q2K1 w - - 0 1', solution: ['d1h5'] },
          { fen: '6k1/5pp1/1p5p/2r5/3Q2n1/6P1/5P1P/6K1 w - - 0 1', solution: ['d4g4'] },
          { fen: '3q2k1/5p1p/5n2/6B1/8/5Q2/5PPP/6K1 w - - 0 1', solution: ['g5f6'], alternatives: ['f3f6'] },
          { fen: '2k4r/ppp5/8/8/8/8/1B3PPP/6K1 w - - 0 1', solution: ['b2h8'] },
          { fen: '4k3/3q4/8/4N3/8/8/PPP5/1K6 w - - 0 1', solution: ['e5d7'] },
        ],
      },
      {
        id: 'p2',
        type: 'game',
        title: 'Não deixe nada solto',
        description: 'Partida completa contra um bot de ELO 650. Vença!',
        userColor: 'random',
        botElo: 650,
        goal: 'win',
      },
    ],
  },
  puzzleThemes: ['hangingPiece'],
};
