import type { Module } from '../types';

export const m20: Module = {
  id: 'm20',
  level: 'avancado',
  order: 20,
  title: 'Planejamento e Avaliação',
  subtitle: 'Desequilíbrios, transições, técnica e defesa',
  icon: '🗺️',
  eloStart: 2550,
  eloEnd: 2700,
  lessons: [
    {
      id: 'm20-l1',
      title: 'Avaliando uma posição',
      summary: 'Os desequilíbrios orientam o plano.',
      steps: [
        {
          type: 'text',
          title: 'Os desequilíbrios',
          body:
            'Para encontrar um plano, compare os **desequilíbrios** da posição (método popularizado por Jeremy Silman):\n\n- **Material** (quem tem mais e se há compensação);\n- **Peças menores** (bispo x cavalo, par de bispos);\n- **Estrutura de peões** (fraquezas, peões passados, maiorias);\n- **Espaço**;\n- **Controle de colunas e casas-chave**;\n- **Desenvolvimento e iniciativa**;\n- **Segurança do rei**.\n\nO plano certo é aquele que **valoriza os seus trunfos** e **neutraliza os do adversário**.',
        },
        {
          type: 'text',
          title: 'A regra das duas fraquezas',
          body:
            'Uma única fraqueza costuma ser defensável. A técnica de converter vantagens consiste em **criar uma segunda fraqueza** em outro setor: o defensor não consegue proteger os dois pontos ao mesmo tempo.\n\nNa conversão, **não tenha pressa**: melhore todas as peças, elimine o contrajogo adversário (profilaxia) e só então abra a posição. "Não se apresse" é um princípio dos grandes técnicos como Capablanca e Carlsen.',
        },
        {
          type: 'quiz',
          question: 'Segundo a "regra das duas fraquezas", como converter uma vantagem?',
          options: ['Criar uma segunda fraqueza em outro setor do tabuleiro', 'Trocar as damas imediatamente', 'Atacar sempre o mesmo ponto', 'Oferecer empate'],
          answer: 0,
          explanation: 'O defensor não consegue cobrir dois pontos distantes.',
        },
      ],
    },
    {
      id: 'm20-l2',
      title: 'Transições e defesa',
      summary: 'Saber quando trocar e como resistir.',
      steps: [
        {
          type: 'text',
          title: 'Transições',
          body:
            'Muitas partidas são decididas na **transição** do meio-jogo para o final. Antes de trocar peças, pergunte: **o final resultante é bom para mim?**\n\n- Com vantagem material: troque **peças**, não peões.\n- Com peão passado ou rei mais ativo: o final favorece você.\n- Com bispos de cores opostas, quem está pior pode buscar o final para empatar.\n- Com ataque ao rei: evite trocar damas.',
        },
        {
          type: 'text',
          title: 'A arte de defender',
          body:
            '- **Não entre em pânico**: posições piores raramente estão perdidas.\n- **Procure contrajogo ativo**: uma ameaça própria vale mais que defesa passiva.\n- **Simplifique** para finais conhecidos de empate (bispos opostos, Philidor, fortalezas).\n- **Faça o adversário pensar**: lances que exigem precisão aumentam a chance de erro.\n- **Tempo**: gerencie o relógio para ter calma nos momentos críticos.',
        },
        {
          type: 'quiz',
          question: 'Você está com um peão a mais e atacando o rei. Deve trocar as damas?',
          options: ['Em geral não: a dama é a principal peça de ataque', 'Sim, sempre', 'Só se for xeque', 'Tanto faz'],
          answer: 0,
          explanation: 'Troque damas quando o final for claramente vencedor e o ataque já não render mais.',
        },
      ],
    },
  ],
  exam: {
    theory: {
      count: 10,
      passPct: 85,
      questions: [
        { id: 'q1', text: 'O método dos desequilíbrios é associado a:', options: ['Jeremy Silman', 'Paul Morphy', 'Philidor', 'Lucena'], answer: 0, explanation: '"How to Reassess Your Chess".' },
        { id: 'q2', text: 'A regra das duas fraquezas diz:', options: ['Crie uma segunda fraqueza para sobrecarregar a defesa', 'Nunca crie fraquezas', 'Duas fraquezas próprias são boas', 'Troque peões sempre'], answer: 0, explanation: 'Técnica de conversão.' },
        { id: 'q3', text: 'Com vantagem material, troque:', options: ['Peças, não peões', 'Peões, não peças', 'A dama primeiro sempre', 'Nada'], answer: 0, explanation: 'Peões mantêm o potencial de promoção.' },
        { id: 'q4', text: 'Numa posição pior, a melhor defesa costuma ser:', options: ['Buscar contrajogo ativo', 'Esperar passivamente', 'Abandonar', 'Trocar peões sem critério'], answer: 0, explanation: 'Atividade cria problemas ao adversário.' },
        { id: 'q5', text: 'Antes de trocar para um final, pergunte:', options: ['O final resultante é bom para mim?', 'Quantas peças sobram?', 'Qual é a abertura?', 'Que horas são?'], answer: 0, explanation: 'Transições decidem partidas.' },
        { id: 'q6', text: 'Um plano correto:', options: ['Valoriza seus trunfos e neutraliza os do adversário', 'Ignora a posição', 'É sempre atacar o rei', 'É sempre trocar damas'], answer: 0, explanation: 'O plano nasce da avaliação.' },
        { id: 'q7', text: '"Não se apresse" na conversão significa:', options: ['Melhorar tudo e eliminar contrajogo antes de abrir a posição', 'Jogar devagar no relógio', 'Evitar xeques', 'Oferecer empate'], answer: 0, explanation: 'Técnica de Capablanca e Carlsen.' },
        { id: 'q8', text: 'Com ataque forte contra o rei, em geral você deve:', options: ['Manter as damas', 'Trocar as damas', 'Rocar de novo', 'Simplificar tudo'], answer: 0, explanation: 'A dama é a principal atacante.' },
        { id: 'q9', text: 'Para o lado que está pior, bispos de cores opostas no final:', options: ['São uma boa chance de empate', 'São derrota certa', 'São irrelevantes', 'São ilegais'], answer: 0, explanation: 'Grande tendência ao empate.' },
        { id: 'q10', text: 'Qual destes é um desequilíbrio?', options: ['Par de bispos contra bispo e cavalo', 'A cor das peças', 'O nome do adversário', 'A hora do dia'], answer: 0, explanation: 'Diferença de peças menores.' },
        { id: 'q11', text: 'A segurança do rei é um fator:', options: ['Fundamental na avaliação', 'Irrelevante no meio-jogo', 'Só importante no final', 'Só importante na abertura'], answer: 0, explanation: 'Rei exposto muda tudo.' },
        { id: 'q12', text: 'Na defesa, "fazer o adversário pensar" significa:', options: ['Criar posições que exigem precisão para aumentar a chance de erro', 'Demorar no relógio', 'Falar durante a partida', 'Oferecer empates seguidos'], answer: 0, explanation: 'Defesa prática.' },
      ],
    },
    practical: [
      {
        id: 'p1',
        type: 'game',
        title: 'Elite',
        description: 'Vença um adversário de ELO 2650.',
        userColor: 'random',
        botElo: 2650,
        goal: 'win',
      },
    ],
  },
};
