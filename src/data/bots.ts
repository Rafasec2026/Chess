// Adversários dos "Embates". Personagens fictícios com força calibrada por ELO.

export interface Bot {
  id: string;
  name: string;
  elo: number;
  avatar: string;
  style: string;
  bio: string;
}

export const BOTS: Bot[] = [
  { id: 'pipo', name: 'Pipo', elo: 400, avatar: '🐣', style: 'Aleatório', bio: 'Acabou de aprender como as peças se movem. Às vezes esquece a dama pendurada.' },
  { id: 'lia', name: 'Lia', elo: 500, avatar: '🐢', style: 'Cautelosa', bio: 'Joga devagar e gosta de trocar peças, mas ainda deixa escapar capturas simples.' },
  { id: 'beto', name: 'Beto', elo: 600, avatar: '🦊', style: 'Atacante ingênuo', bio: 'Adora levar a dama cedo para frente atrás do mate pastor.' },
  { id: 'nina', name: 'Nina', elo: 700, avatar: '🐰', style: 'Desenvolvimento', bio: 'Já conhece os princípios de abertura, mas tropeça nas táticas.' },
  { id: 'caio', name: 'Caio', elo: 800, avatar: '🐻', style: 'Trocador', bio: 'Troca tudo que pode e tenta ganhar no final — se souber dar o mate.' },
  { id: 'duda', name: 'Duda', elo: 900, avatar: '🦉', style: 'Observadora', bio: 'Percebe peças soltas e garfos de cavalo. Não deixe nada desprotegido.' },
  { id: 'rui', name: 'Rui', elo: 1000, avatar: '🐺', style: 'Agressivo', bio: 'Joga gambitos e ataca o rei sem pensar duas vezes.' },
  { id: 'iara', name: 'Iara', elo: 1100, avatar: '🦜', style: 'Tática', bio: 'Vive procurando cravadas e espetos. Cuidado com as diagonais.' },
  { id: 'tito', name: 'Tito', elo: 1200, avatar: '🐗', style: 'Sólido', bio: 'Jogador de clube: roca cedo, controla o centro e espera seu erro.' },
  { id: 'clara', name: 'Clara', elo: 1300, avatar: '🦢', style: 'Posicional', bio: 'Prefere posições calmas e ganha com pequenas vantagens.' },
  { id: 'otto', name: 'Otto', elo: 1400, avatar: '🦬', style: 'Finalista', bio: 'Simplifica e mostra técnica de finais de peões e torres.' },
  { id: 'luna', name: 'Luna', elo: 1500, avatar: '🦋', style: 'Criativa', bio: 'Sacrifica peões por iniciativa e gosta de complicar.' },
  { id: 'bruno', name: 'Bruno', elo: 1600, avatar: '🦍', style: 'Atacante', bio: 'Avança os peões contra o seu roque. Defenda-se com precisão.' },
  { id: 'helena', name: 'Helena', elo: 1700, avatar: '🦚', style: 'Estrategista', bio: 'Busca casas fracas, postos avançados e colunas abertas.' },
  { id: 'vitor', name: 'Vitor', elo: 1800, avatar: '🐆', style: 'Calculista', bio: 'Calcula variantes longas e raramente deixa táticas passarem.' },
  { id: 'sofia', name: 'Sofia', elo: 1950, avatar: '🦄', style: 'Universal', bio: 'Expert de torneio, confortável em qualquer tipo de posição.' },
  { id: 'dante', name: 'Dante', elo: 2100, avatar: '🐉', style: 'Dinâmico', bio: 'Especialista que transforma a iniciativa em ataque decisivo.' },
  { id: 'marta', name: 'Mestra Marta', elo: 2250, avatar: '🦅', style: 'Técnica', bio: 'Candidata a Mestre. Converte vantagens com frieza.' },
  { id: 'igor', name: 'Mestre Igor', elo: 2400, avatar: '🐅', style: 'Profilático', bio: 'Mestre Internacional: antecipa seus planos antes de você.' },
  { id: 'aurora', name: 'GM Aurora', elo: 2550, avatar: '🌟', style: 'Grande Mestre', bio: 'Grande Mestre com repertório profundo e cálculo impecável.' },
  { id: 'titan', name: 'GM Titã', elo: 2700, avatar: '🗿', style: 'Elite', bio: 'Elite mundial. Pune qualquer imprecisão.' },
  { id: 'oraculo', name: 'Oráculo', elo: 2850, avatar: '🔮', style: 'Super GM', bio: 'Joga como os melhores do planeta.' },
  { id: 'deus', name: 'Caissa', elo: 3000, avatar: '👑', style: 'Lenda', bio: 'A deusa do xadrez. Vencê-la é o último degrau do Super Grande Mestre.' },
];

/** Quantos pontos acima do seu ELO você pode desafiar em partidas valendo ELO. */
export const UNLOCK_MARGIN = 250;

export function botById(id: string): Bot | undefined {
  return BOTS.find((b) => b.id === id);
}

export function botForElo(elo: number): Bot {
  let best = BOTS[0];
  for (const b of BOTS) if (Math.abs(b.elo - elo) < Math.abs(best.elo - elo)) best = b;
  return best;
}
