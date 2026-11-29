# ♞ Escola de Xadrez — do ELO 400 ao 3000

Aplicativo pessoal para **aprender xadrez do zero até o nível de Super Grande Mestre**, com aulas teóricas e práticas, provas para avançar de módulo, embates contra bots calibrados por ELO e análise lance a lance das suas partidas com o Stockfish.

Funciona inteiramente no navegador (computador ou celular), inclusive offline depois do primeiro acesso (PWA). O progresso fica salvo no próprio navegador, com opção de exportar/importar um backup.

## O que tem no app

| Área | O que faz |
|---|---|
| **Aprender** | 21 módulos em 3 níveis (Iniciante, Intermediário, Avançado), com aulas passo a passo: texto, diagramas, demonstrações lance a lance, minijogos, quizzes e exercícios no tabuleiro. |
| **Provas** | Cada módulo termina com prova **teórica** (perguntas sorteadas, mínimo 80–85%) e **prática** (jogar partidas/posições com objetivo e resolver puzzles). Passar libera o próximo módulo e certifica um novo patamar de ELO. |
| **Embates** | 23 adversários de 400 a 3000. Partidas **valendo ELO** (fórmula de rating oficial) ou de **treino** (com dicas e voltar lance). Novos adversários são liberados conforme seu ELO sobe. |
| **Análise** | O Stockfish avalia cada lance e o classifica (Brilhante, Ótimo, Melhor, Excelente, Bom, Teoria, Imprecisão, Erro, Chance perdida, Erro grave), mostra a melhor linha, a precisão (%) e o **ELO estimado do seu desempenho** naquela partida. Inclui gráfico de vantagem, recomendações de estudo e "treinar meus erros". Também importa PGN de partidas jogadas fora do app. |
| **Treino tático** | Banco de puzzles gerados e verificados localmente com o Stockfish, com rating próprio que se ajusta ao seu nível e filtros por tema. |

## Sistema de ELO

- Você começa com **400** (Iniciante). O máximo é **3000** (Super Grande Mestre).
- Cada módulo tem uma faixa de ELO. **Passar na prova** eleva seu ELO ao topo da faixa e vira o seu novo **piso** (você não cai abaixo dele).
- Partidas valendo ELO sobem/descem seu rating pela fórmula Elo, até o **teto** do módulo atual. Para passar do teto, é preciso passar na prova — por isso os 3000 só chegam com todo o conteúdo dominado (a prova final exige vencer um bot de 2850 e não perder para o de 3000).

| ELO | Título | Nível / módulos |
|---|---|---|
| 400–999 | Iniciante → Aprendiz | Iniciante (módulos 1–6): regras, xeque, mate, valor das peças, mates básicos, aberturas |
| 1000–1799 | Amador → Jogador de Torneio | Intermediário (7–14): táticas, padrões de mate, finais de peões e torres, aberturas, estratégia, cálculo |
| 1800–2699 | Expert → Grande Mestre | Avançado (15–20): estratégia II, ataque, estruturas, finais avançados, táticas de mestre, planejamento |
| 2700–3000 | GM de Elite → Super GM | Domínio Total (21): exame final de todo o currículo |

## Como a análise classifica os lances

Cada posição é avaliada pelo Stockfish 18 (WASM). A avaliação em centipeões vira **probabilidade de vitória** (curva logística pública usada pelo Lichess) e a classificação vem da **perda de pontos esperados** do lance: excelente ≤ 2%, bom ≤ 5%, imprecisão ≤ 10%, erro ≤ 20%, erro grave > 20%. A precisão por lance usa a fórmula do Lichess, e o **ELO estimado** combina a precisão com a perda média em centipeões (ACPL). É uma estimativa — partidas curtas são pouco confiáveis.

## Abrir o app

- **Link no claude.ai (Artifact):** https://claude.ai/artifact/4p556NJB9oLZXuNpxuLnAJ — privado, só você abre. Nessa versão o progresso fica salvo na sua conta e acompanha você entre aparelhos. Para atualizá-lo depois de mudanças: `node scripts/build-artifact.mjs <pasta>` e republicar.
- **GitHub Pages:** veja abaixo.

## Rodando localmente

```bash
npm install      # instala dependências e copia o motor Stockfish para public/engine
npm run dev      # abre em http://localhost:5173
npm run build    # gera a versão de produção em dist/
```

## Publicando para usar no celular (GitHub Pages)

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Faça merge deste branch na `main` (ou rode o workflow "Publicar no GitHub Pages" manualmente em **Actions**).
3. O endereço aparece em Settings → Pages. No celular, abra o link e use "Adicionar à tela inicial" para instalar como app.

## Qualidade do conteúdo

Todo o conteúdo do currículo é checado automaticamente:

```bash
npx tsx scripts/verify-content.ts          # precisa do stockfish nativo (apt install stockfish)
```

O verificador valida todas as FENs e linhas, e confere com o Stockfish que **cada solução de exercício é o melhor lance** (e avisa quando há alternativas igualmente boas). Os puzzles do treino são gerados por `scripts/gen_puzzles.py` e `scripts/gen_mates.py` (autojogo do Stockfish + verificação de unicidade da solução) e montados por `scripts/build_puzzles.py`.

## Estrutura

```
src/
  data/modules/m01..m21.ts   conteúdo das aulas e provas
  data/bots.ts               adversários dos embates
  engine/                    Stockfish (Web Worker) e bots por ELO
  lib/analysis.ts            classificação de lances, precisão e ELO estimado
  lib/elo.ts                 títulos, fórmula de rating, piso e teto
  store/progress.ts          progresso salvo no navegador
  pages/, components/        interface
scripts/                     verificação de conteúdo e geração de puzzles
```

## Créditos e licenças

- Motor: [Stockfish](https://stockfishchess.org/) 18 via [stockfish.js](https://github.com/nmrugg/stockfish.js) (GPLv3).
- Regras: [chess.js](https://github.com/jhlywa/chess.js). Tabuleiro: [react-chessboard](https://github.com/Clariity/react-chessboard).
- Nomes de aberturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (domínio público / CC0), traduzidos.
