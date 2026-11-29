import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Board from './Board';
import { makeGame, tryMove, formatSan, START_FEN, materialBalance, type Color } from '../lib/chess';
import { chooseBotMove } from '../engine/bot';
import { getEngine, scoreToCp } from '../engine/engine';
import { playMoveSound, sound } from '../lib/sound';
import { useProgress, newId, type GameMode, type GameRecord } from '../store/progress';
import { eloDelta, clampElo } from '../lib/elo';
import { boundsFor } from '../store/progress';
import type { GameGoal } from '../data/types';

export interface GameConfig {
  mode: GameMode;
  bot: { id?: string; name: string; elo: number; avatar: string };
  userColor: Color;
  startFen?: string;
  goal?: GameGoal;
  maxMoves?: number;
  allowUndo?: boolean;
  allowHints?: boolean;
  exam?: { moduleId: string; challengeId: string };
  title?: string;
}

interface EndState {
  result: GameRecord['result'];
  reason: string;
  userScore: number;
  passed?: boolean;
  goalText?: string;
  record?: GameRecord;
}

const GOAL_TEXT: Record<GameGoal, string> = {
  win: 'Objetivo: vencer a partida.',
  mate: 'Objetivo: dar xeque-mate.',
  draw: 'Objetivo: não perder (empate ou vitória).',
  promote: 'Objetivo: promover um peão antes do adversário (ou vencer).',
  survive: 'Objetivo: resistir sem perder.',
};

export default function GameScreen({ config, onFinished, onRestart }: { config: GameConfig; onFinished?: (end: EndState) => void; onRestart?: () => void }) {
  const navigate = useNavigate();
  const notation = useProgress((s) => s.settings.notation);
  const addGame = useProgress((s) => s.addGame);
  const store = useProgress();
  const startFen = config.startFen ?? START_FEN;
  const [moves, setMoves] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [end, setEnd] = useState<EndState | null>(null);
  const [orientation, setOrientation] = useState<'white' | 'black'>(config.userColor === 'w' ? 'white' : 'black');
  const [hint, setHint] = useState<[string, string] | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const token = useRef(0);
  const mounted = useRef(true);
  const badEvals = useRef(0);
  const savedRef = useRef(false);

  const { game, sans, fen, last } = useMemo(() => {
    const g = makeGame(startFen);
    const s: string[] = [];
    let lm: [string, string] | null = null;
    for (const u of moves) {
      const m = tryMove(g, u);
      if (!m) break;
      s.push(m.san);
      lm = [m.from, m.to];
    }
    return { game: g, sans: s, fen: g.fen(), last: lm };
  }, [moves, startFen]);

  const userMovesCount = useMemo(() => {
    const startTurn = startFen.split(' ')[1] as Color;
    let c = 0;
    for (let i = 0; i < moves.length; i++) {
      const turn = i % 2 === 0 ? startTurn : startTurn === 'w' ? 'b' : 'w';
      if (turn === config.userColor) c++;
    }
    return c;
  }, [moves, startFen, config.userColor]);

  useEffect(() => {
    mounted.current = true;
    getEngine()
      .init()
      .then(() => mounted.current && setEngineReady(true))
      .catch((e) => mounted.current && setEngineError(String(e?.message ?? e)));
    return () => {
      mounted.current = false;
      token.current++;
    };
  }, []);

  const finishGame = useCallback(
    (result: GameRecord['result'], reason: string, ucis: string[], sanList: string[], extra?: { passed?: boolean; goalText?: string }) => {
      if (savedRef.current) return;
      savedRef.current = true;
      token.current++;
      const userScore = result === '1/2-1/2' ? 0.5 : (result === '1-0') === (config.userColor === 'w') ? 1 : 0;
      const rec: GameRecord = {
        id: newId(),
        date: Date.now(),
        mode: config.mode,
        botId: config.bot.id,
        botName: config.bot.name,
        botElo: config.bot.elo,
        userColor: config.userColor,
        startFen,
        moves: ucis,
        sans: sanList,
        result,
        reason,
        userScore,
        exam: config.exam ? { ...config.exam, passed: !!extra?.passed } : undefined,
        title: config.title,
      };
      const saved = addGame(rec);
      if (userScore === 1) sound.success();
      else sound.end();
      const st: EndState = { result, reason, userScore, passed: extra?.passed, goalText: extra?.goalText, record: saved };
      setEnd(st);
      onFinished?.(st);
    },
    [config, startFen, addGame, onFinished],
  );

  /** Verifica fim de jogo e metas. Retorna true se terminou. */
  const checkEnd = useCallback(
    (ucis: string[]): boolean => {
      const g = makeGame(startFen);
      const sanList: string[] = [];
      let lastMove = null as ReturnType<typeof tryMove>;
      for (const u of ucis) {
        lastMove = tryMove(g, u);
        if (lastMove) sanList.push(lastMove.san);
      }
      const goal = config.goal ?? 'win';
      const uc = config.userColor;
      const moverWasUser = lastMove ? lastMove.color === uc : false;
      const userMoves = ucis.filter((_, i) => {
        const startTurn = startFen.split(' ')[1] as Color;
        const turn = i % 2 === 0 ? startTurn : startTurn === 'w' ? 'b' : 'w';
        return turn === uc;
      }).length;

      if (g.isCheckmate()) {
        const winner: Color = g.turn() === 'w' ? 'b' : 'w';
        const res = winner === 'w' ? '1-0' : '0-1';
        const userWon = winner === uc;
        const passed = goal === 'survive' || goal === 'draw' ? userWon : userWon;
        finishGame(res, 'Xeque-mate', ucis, sanList, { passed });
        return true;
      }
      if (g.isDraw() || g.isStalemate()) {
        const reason = g.isStalemate()
          ? 'Afogamento (empate)'
          : g.isThreefoldRepetition()
            ? 'Repetição tripla (empate)'
            : g.isInsufficientMaterial()
              ? 'Material insuficiente (empate)'
              : 'Regra dos 50 lances (empate)';
        finishGame('1/2-1/2', reason, ucis, sanList, { passed: goal === 'draw' || goal === 'survive' });
        return true;
      }
      if (goal === 'promote' && lastMove?.promotion) {
        if (moverWasUser) {
          const opp: Color = uc === 'w' ? 'b' : 'w';
          const hanging = g.attackers(lastMove.to, opp).length > 0 && g.attackers(lastMove.to, uc).length === 0;
          if (hanging) {
            setMessage('A nova peça pode ser capturada de graça — a promoção só conta se ela sobreviver. Continue jogando!');
          } else {
            finishGame(lastMove.color === 'w' ? '1-0' : '0-1', 'Promoveu um peão', ucis, sanList, { passed: true });
            return true;
          }
        } else {
          finishGame(lastMove.color === 'w' ? '1-0' : '0-1', 'O adversário promoveu primeiro', ucis, sanList, { passed: false });
          return true;
        }
      }
      if (config.maxMoves && userMoves >= config.maxMoves && moverWasUser) {
        if (goal === 'survive') {
          // confere com o motor se a posição continua defensável
          token.current++;
          setThinking(true);
          getEngine()
            .analyze(g.fen(), { depth: 16 })
            .then((r) => {
              if (!mounted.current) return;
              const cp = r.lines[0] ? scoreToCp(r.lines[0].score) : 0;
              const userPov = g.turn() === uc ? cp : -cp;
              setThinking(false);
              const ok = userPov > -200;
              finishGame(ok ? '1/2-1/2' : '*', ok ? `Resistiu ${config.maxMoves} lances com a posição defendida` : 'O prazo acabou, mas a posição já estava perdida', ucis, sanList, {
                passed: ok,
                goalText: ok ? undefined : 'O motor avalia a posição final como perdida para você.',
              });
            });
          return true;
        }
        if (goal === 'mate' || goal === 'promote') {
          finishGame('*', 'Limite de lances atingido', ucis, sanList, { passed: false, goalText: `Você tinha ${config.maxMoves} lances para cumprir o objetivo.` });
          return true;
        }
      }
      return false;
    },
    [config, startFen, finishGame],
  );

  const botTurn = useCallback(
    async (ucis: string[]) => {
      const my = ++token.current;
      setThinking(true);
      const g = makeGame(startFen);
      const sanList: string[] = [];
      for (const u of ucis) {
        const m = tryMove(g, u);
        if (m) sanList.push(m.san);
      }
      const t0 = Date.now();
      try {
        const useBook = startFen === START_FEN;
        const d = await chooseBotMove(g.fen(), config.bot.elo, sanList, useBook);
        const wait = Math.max(0, 450 - (Date.now() - t0));
        await new Promise((r) => setTimeout(r, wait));
        if (!mounted.current || my !== token.current) return;
        // abandono do bot quando a posição está perdida
        const goal = config.goal ?? 'win';
        if (d.evalForBot && config.bot.elo >= 1000 && (goal === 'win' || goal === 'draw') && startFen === START_FEN) {
          const cp = scoreToCp(d.evalForBot);
          badEvals.current = cp <= -700 ? badEvals.current + 1 : 0;
          if (badEvals.current >= 3 && g.moveNumber() > 15) {
            setThinking(false);
            const res = config.userColor === 'w' ? '1-0' : '0-1';
            finishGame(res, `${config.bot.name} abandonou`, ucis, sanList, { passed: true });
            return;
          }
        }
        const m = tryMove(g, d.uci);
        if (!m) throw new Error('lance inválido do motor: ' + d.uci);
        playMoveSound(m.san);
        const next = [...ucis, d.uci];
        setMoves(next);
        setThinking(false);
        checkEnd(next);
      } catch (e) {
        if (mounted.current && my === token.current) {
          setThinking(false);
          setEngineError(String((e as Error)?.message ?? e));
        }
      }
    },
    [config, startFen, checkEnd, finishGame],
  );

  // Bot começa se o aluno for o segundo a jogar
  useEffect(() => {
    if (!engineReady || end || thinking) return;
    if (game.turn() !== config.userColor && !game.isGameOver()) botTurn(moves);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engineReady]);

  const onUserMove = (from: string, to: string, promotion?: string): boolean => {
    if (end || thinking || game.turn() !== config.userColor) return false;
    const g = makeGame(fen);
    const m = tryMove(g, from + to + (promotion ?? ''));
    if (!m) return false;
    playMoveSound(m.san);
    setHint(null);
    setMessage(null);
    const next = [...moves, from + to + (m.promotion ?? '')];
    setMoves(next);
    if (!checkEnd(next)) botTurn(next);
    return true;
  };

  const resign = () => {
    setConfirmResign(false);
    const res = config.userColor === 'w' ? '0-1' : '1-0';
    finishGame(res, 'Você abandonou', moves, sans, { passed: false });
  };

  const offerDraw = async () => {
    if (thinking || end) return;
    setMessage('O adversário está pensando na proposta…');
    const r = await getEngine().analyze(fen, { depth: 10 });
    const cp = r.lines[0] ? scoreToCp(r.lines[0].score) : 0;
    const botToMove = game.turn() !== config.userColor;
    const botPov = botToMove ? cp : -cp;
    if (game.moveNumber() >= 20 && botPov < 60) {
      setMessage(null);
      finishGame('1/2-1/2', 'Empate por acordo', moves, sans, { passed: (config.goal ?? 'win') !== 'win' });
    } else setMessage(`${config.bot.name} recusou o empate.`);
  };

  const undo = () => {
    if (thinking || end) return;
    token.current++;
    let n = moves.length;
    // volta até ser a vez do aluno de novo (2 lances normalmente)
    n = Math.max(0, n - 2);
    const startTurn = startFen.split(' ')[1] as Color;
    const turnAt = (k: number) => (k % 2 === 0 ? startTurn : startTurn === 'w' ? 'b' : 'w');
    while (n > 0 && turnAt(n) !== config.userColor) n--;
    setMoves(moves.slice(0, n));
    setHint(null);
  };

  const askHint = async () => {
    if (thinking || end) return;
    setMessage('Calculando dica…');
    const r = await getEngine().analyze(fen, { depth: 12 });
    setMessage(null);
    if (r.bestMove) setHint([r.bestMove.slice(0, 2), r.bestMove.slice(2, 4)]);
  };

  const mat = materialBalance(game, config.userColor);
  const ratedPreview = useMemo(() => {
    if (config.mode !== 'rated') return null;
    const b = boundsFor(store.passedModules);
    const win = clampElo(store.elo + eloDelta(store.elo, config.bot.elo, 1, store.ratedGames), b) - store.elo;
    const loss = clampElo(store.elo + eloDelta(store.elo, config.bot.elo, 0, store.ratedGames), b) - store.elo;
    return { win, loss };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.mode, config.bot.elo]);

  const startNo = parseInt(startFen.split(' ')[5] || '1', 10);
  const startTurn = startFen.split(' ')[1] as Color;

  return (
    <div className="game-screen">
      <div className="game-main">
        <div className="player-bar">
          <span className="avatar">{config.bot.avatar}</span>
          <span className="pname">{config.bot.name}</span>
          <span className="pelo">({config.bot.elo})</span>
          {thinking && <span className="thinking">pensando…</span>}
          {mat < 0 && <span className="material">+{-mat}</span>}
        </div>
        <Board
          id="game"
          fen={fen}
          orientation={orientation}
          movable={!end && !thinking && engineReady ? config.userColor : false}
          onMove={onUserMove}
          lastMove={last}
          arrows={hint ? [[hint[0], hint[1], 'blue']] : []}
        />
        <div className="player-bar">
          <span className="avatar">🙂</span>
          <span className="pname">Você</span>
          <span className="pelo">({store.elo})</span>
          {mat > 0 && <span className="material">+{mat}</span>}
        </div>
      </div>
      <div className="game-side card">
        {config.title && <h3 className="mt0">{config.title}</h3>}
        <div className="small muted">{GOAL_TEXT[config.goal ?? 'win']}{config.maxMoves ? ` Limite: ${config.maxMoves} lances seus (${userMovesCount}/${config.maxMoves}).` : ''}</div>
        {ratedPreview && (
          <div className="small">
            Valendo ELO: vitória <b className="pos">{ratedPreview.win >= 0 ? '+' : ''}{ratedPreview.win}</b> · derrota <b className="neg">{ratedPreview.loss}</b>
          </div>
        )}
        {!engineReady && !engineError && <div className="notice">Carregando o motor Stockfish…</div>}
        {engineError && <div className="notice error">Problema com o motor: {engineError}</div>}
        {message && <div className="notice">{message}</div>}
        <div className="movelist">
          {sans.map((s, i) => {
            const ply = i + (startTurn === 'b' ? 1 : 0);
            const no = startNo + Math.floor(ply / 2);
            const color: Color = ply % 2 === 0 ? 'w' : 'b';
            return (
              <span key={i} className="ml-item">
                {color === 'w' ? <span className="ml-no">{no}.</span> : i === 0 ? <span className="ml-no">{no}...</span> : null}
                <span className="ml-san">{formatSan(s, notation, color)}</span>
              </span>
            );
          })}
          {sans.length === 0 && <span className="muted small">{game.turn() === config.userColor ? 'Sua vez de jogar.' : 'Aguardando o adversário…'}</span>}
        </div>
        {!end && (
          <div className="row gap wrap">
            <button className="btn ghost small" onClick={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}>⇅ Girar</button>
            {config.allowUndo && <button className="btn ghost small" onClick={undo} disabled={thinking || moves.length === 0}>↶ Voltar lance</button>}
            {config.allowHints && <button className="btn ghost small" onClick={askHint} disabled={thinking}>💡 Dica</button>}
            {(config.goal ?? 'win') !== 'promote' && <button className="btn ghost small" onClick={offerDraw} disabled={thinking || moves.length < 10}>½ Empate</button>}
            {!confirmResign ? (
              <button className="btn ghost small danger" onClick={() => setConfirmResign(true)}>🏳 Abandonar</button>
            ) : (
              <span className="row gap">
                <button className="btn small danger" onClick={resign}>Confirmar</button>
                <button className="btn ghost small" onClick={() => setConfirmResign(false)}>Cancelar</button>
              </span>
            )}
          </div>
        )}
        {end && (
          <div className={`result-box ${end.passed === false ? 'fail' : end.userScore === 1 || end.passed ? 'win' : 'draw'}`}>
            <div className="result-title">
              {end.userScore === 1 ? '🏆 Vitória!' : end.userScore === 0.5 ? '🤝 Empate' : end.result === '*' ? '⏱ Fim' : '❌ Derrota'}
            </div>
            <div>{end.reason}</div>
            {end.goalText && <div className="small">{end.goalText}</div>}
            {config.mode === 'exam' && (
              <div className={`exam-verdict ${end.passed ? 'pos' : 'neg'}`}>{end.passed ? '✓ Prova prática aprovada!' : '✗ Objetivo não cumprido — tente de novo.'}</div>
            )}
            {end.record?.eloAfter !== undefined && end.record.eloBefore !== undefined && (
              <div className="elo-change">
                ELO: {end.record.eloBefore} → <b>{end.record.eloAfter}</b> ({end.record.eloAfter - end.record.eloBefore >= 0 ? '+' : ''}
                {end.record.eloAfter - end.record.eloBefore})
                {end.record.eloAfter === end.record.eloBefore && end.userScore < 1 && <div className="small muted">Seu ELO está no piso certificado pela última prova aprovada.</div>}
                {end.record.eloAfter === end.record.eloBefore && end.userScore === 1 && <div className="small muted">Você está no teto do módulo atual: passe na prova para continuar subindo.</div>}
              </div>
            )}
            <div className="row gap wrap mt">
              {end.record && end.record.moves.length > 0 && (
                <button className="btn primary" onClick={() => navigate(`/analise/${end.record!.id}`)}>🔍 Analisar partida</button>
              )}
              {onRestart && <button className="btn ghost" onClick={onRestart}>↻ Jogar de novo</button>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
