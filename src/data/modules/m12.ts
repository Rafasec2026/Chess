import type { Module } from '../types';

export const m12: Module = {
  id: 'm12',
  level: 'intermediario',
  order: 12,
  title: 'Estratégia I',
  subtitle: 'Estrutura de peões, casas fracas, colunas abertas',
  icon: '🧭',
  eloStart: 1500,
  eloEnd: 1600,
  lessons: [
    {
      id: 'm12-l1',
      title: 'Estrutura de peões',
      summary: 'Peões isolados, dobrados, atrasados e passados.',
      steps: [
        {
          type: 'text',
          title: 'Os peões são a alma do xadrez',
          body:
            'A frase é de Philidor (séc. XVIII): a **estrutura de peões** define os planos. Como peões não voltam, cada avanço cria **fraquezas permanentes**.\n\n- **Isolado**: sem peões da mesma cor nas colunas vizinhas. Não pode ser defendido por peões; a casa à sua frente vira um posto para o adversário.\n- **Dobrados**: dois peões na mesma coluna. Costumam ser lentos e difíceis de defender, mas abrem colunas.\n- **Atrasado**: ficou para trás dos vizinhos e não pode avançar com segurança.\n- **Passado**: nenhum peão adversário pode detê-lo. "Peões passados devem ser empurrados!"',
        },
        {
          type: 'diagram',
          title: 'O peão isolado da dama (PID)',
          fen: 'r1bq1rk1/pp3ppp/2n2n2/2bp4/8/2N2NP1/PP2PPBP/R1BQ1RK1 w - - 0 10',
          highlights: ['d5', 'd4'],
          body: 'Defesa Tarrasch: o peão **d5 preto está isolado**. Vantagem para as pretas: espaço e peças ativas. Desvantagem: o peão precisa ser defendido por peças, e a casa **d4** é um posto perfeito para um cavalo branco (nenhum peão preto pode expulsá-lo). Plano das brancas: **bloquear** em d4 e **pressionar** d5 (Bg2, Td1, Cf3–d4).',
        },
        {
          type: 'diagram',
          title: 'Peões dobrados',
          fen: 'r1bqkbnr/1pp2ppp/p1p5/4p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5',
          highlights: ['c7', 'c6'],
          body: 'Espanhola das Trocas: as pretas ficaram com **peões dobrados** em c7/c6. Em troca, ganharam o **par de bispos**. No final, porém, a maioria de peões das brancas na ala do rei (4 contra 3) pode criar um peão passado — por isso as brancas buscam trocar peças.',
        },
        {
          type: 'diagram',
          title: 'Peão atrasado e casa fraca',
          fen: 'rnbqkb1r/1p3ppp/p2p1n2/4p3/4P3/1NN5/PPP1BPPP/R1BQK2R b KQkq - 1 7',
          highlights: ['d6', 'd5'],
          body: 'Najdorf com ...e5: o peão **d6 é atrasado** e a casa **d5 é um "buraco"** (nenhum peão preto pode controlá-la). A luta gira em torno de d5: as brancas querem um cavalo ali; as pretas precisam controlar a casa ou jogar ...d5 no momento certo.',
        },
        {
          type: 'quiz',
          question: 'Qual é a melhor casa para uma peça que bloqueia um peão isolado adversário?',
          options: ['A casa imediatamente à frente dele', 'Atrás dele', 'Ao lado dele', 'No canto do tabuleiro'],
          answer: 0,
          explanation: 'Um cavalo bloqueando a casa à frente do PID não pode ser expulso por peões.',
        },
      ],
    },
    {
      id: 'm12-l2',
      title: 'Postos avançados e casas fracas',
      summary: 'Casas que nenhum peão inimigo pode atacar.',
      steps: [
        {
          type: 'text',
          title: 'Postos avançados',
          body:
            'Uma **casa fraca** é uma casa que o adversário **não pode mais controlar com peões**. Se ela fica no seu campo de ataque (4ª a 6ª fileira) e é protegida por um peão seu, temos um **posto avançado**.\n\nO **cavalo** é a peça ideal para postos avançados: lá ele não pode ser expulso por peões e controla casas importantes. Um cavalo em d5/e5/d6 pode valer mais que uma torre!\n\nAntes de avançar um peão, pergunte: **que casas eu estou enfraquecendo?**',
        },
        {
          type: 'quiz',
          question: 'Qual peça costuma ser a melhor ocupante de um posto avançado?',
          options: ['O cavalo', 'A dama', 'O rei', 'A torre'],
          answer: 0,
          explanation: 'O cavalo tem alcance curto: num posto central e protegido, ele domina o tabuleiro.',
        },
      ],
    },
    {
      id: 'm12-l3',
      title: 'Colunas abertas e a sétima fileira',
      summary: 'Onde as torres brilham.',
      steps: [
        {
          type: 'text',
          title: 'Torres ativas',
          body:
            '- Uma **coluna aberta** (sem peões) é uma estrada para as torres. Ocupe-a primeiro e **dobre** as torres para dominá-la.\n- Uma **coluna semiaberta** (só com peão adversário) serve para pressionar esse peão.\n- O objetivo final costuma ser a **7ª fileira** (a 2ª do adversário): ali a torre ataca peões que ainda não se moveram e prende o rei na última fileira. Duas torres na 7ª ("porcos na sétima") costumam decidir.',
        },
        {
          type: 'diagram',
          title: 'Torre na sétima',
          fen: '6k1/1p1R1pp1/p6p/8/8/8/PP3PPP/6K1 b - - 0 1',
          highlights: ['d7', 'b7', 'f7'],
          body: 'A torre branca em d7 ataca b7 e f7 e prende o rei preto. Mesmo com material igual, as brancas estão claramente melhores.',
        },
        {
          type: 'quiz',
          question: 'O que são "porcos na sétima"?',
          options: ['Duas torres dominando a 7ª fileira adversária', 'Dois cavalos no centro', 'Peões dobrados', 'Um tipo de abertura'],
          answer: 0,
          explanation: 'Elas devoram peões e criam ameaças de mate.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 80,
      questions: [
        { id: 'q1', text: 'O que é um peão isolado?', options: ['Sem peões amigos nas colunas vizinhas', 'Um peão que já se moveu', 'Um peão no centro', 'Um peão bloqueado'], answer: 0, explanation: 'Não pode ser defendido por peões.' },
        { id: 'q2', text: 'Qual a principal desvantagem de um peão isolado?', options: ['Precisa ser defendido por peças e cria uma casa forte para o adversário à sua frente', 'Vale menos de 1 ponto', 'Não pode promover', 'Bloqueia o roque'], answer: 0, explanation: 'Alvo e casa de bloqueio.' },
        { id: 'q3', text: 'O que é um peão atrasado?', options: ['Um peão que ficou para trás dos vizinhos e não avança com segurança', 'Um peão que ainda não saiu da casa inicial', 'Um peão passado', 'Um peão dobrado'], answer: 0, explanation: 'Sua casa da frente fica fraca.' },
        { id: 'q4', text: 'O que é um posto avançado?', options: ['Uma casa no campo adversário que não pode ser atacada por peões inimigos', 'A casa inicial do rei', 'Uma coluna aberta', 'A 8ª fileira'], answer: 0, explanation: 'Ideal para cavalos.' },
        { id: 'q5', text: 'Uma coluna aberta é:', options: ['Uma coluna sem peões', 'Uma coluna com peões dos dois lados', 'Uma diagonal livre', 'A coluna do rei'], answer: 0, explanation: 'Estrada para as torres.' },
        { id: 'q6', text: 'Por que a 7ª fileira é importante para as torres?', options: ['Ataca peões e prende o rei adversário', 'Porque é proibido ir à 8ª', 'Só para rocar', 'Não é importante'], answer: 0, explanation: 'Torres na 7ª são muito ativas.' },
        { id: 'q7', text: '"Peões passados devem ser empurrados" é um conselho de:', options: ['Nimzowitsch', 'Morphy', 'Capablanca', 'Philidor'], answer: 0, explanation: 'Aron Nimzowitsch, em "Meu Sistema".' },
        { id: 'q8', text: 'Peões dobrados normalmente são:', options: ['Uma fraqueza estrutural, às vezes compensada por colunas abertas ou o par de bispos', 'Sempre uma vantagem', 'Ilegais', 'Mais fortes que peões passados'], answer: 0, explanation: 'Dependem do contexto.' },
        { id: 'q9', text: 'Antes de avançar um peão, você deve pensar:', options: ['Quais casas estou enfraquecendo?', 'Quantos lances faltam?', 'Qual peça é mais bonita?', 'Nada, peões são baratos'], answer: 0, explanation: 'Peões não voltam.' },
        { id: 'q10', text: 'A frase "os peões são a alma do xadrez" é de:', options: ['Philidor', 'Kasparov', 'Carlsen', 'Fischer'], answer: 0, explanation: 'François-André Danican Philidor.' },
        { id: 'q11', text: 'Na Najdorf com ...e5, qual casa é a mais disputada?', options: ['d5', 'h8', 'a1', 'e1'], answer: 0, explanation: 'd5 é o buraco do lado preto.' },
        { id: 'q12', text: 'O que fazer numa coluna aberta importante?', options: ['Ocupá-la e dobrar as torres', 'Ignorá-la', 'Colocar o rei nela', 'Fechá-la com peões'], answer: 0, explanation: 'Quem controla a coluna controla a entrada no campo adversário.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Jogo posicional',
        description: 'Vença um adversário de ELO 1550. Crie fraquezas, ocupe colunas e postos avançados.',
        userColor: 'random',
        botElo: 1550,
        goal: 'win',
      },
    ],
  },
};
