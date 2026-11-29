#!/usr/bin/env python3
"""
Gerador de puzzles táticos verificados pelo Stockfish.

Método (semelhante ao usado por grandes sites para gerar puzzles a partir de partidas reais):
  1. Partidas de autojogo do Stockfish em níveis fracos (Skill Level baixo) produzem erros humanos.
  2. Cada posição é analisada a plena força (MultiPV 2). Quando o adversário acaba de errar e
     existe UM único lance que ganha (grande diferença para o 2º melhor), temos um puzzle.
  3. A solução é estendida enquanto o lance do resolvedor continuar sendo único.
  4. Temas são marcados com heurísticas (garfo, cravada, espeto, mate do corredor ...).
  5. A dificuldade é estimada pelo esforço de busca (nós) que o motor precisa para achar o lance.

Saída: JSON compacto em src/data/puzzles.json
Uso: python3 scripts/gen_puzzles.py --games 400 --workers 4
"""
import argparse
import json
import math
import multiprocessing as mp
import os
import random
import sys
import time

import chess
import chess.engine

ENGINE = os.environ.get("STOCKFISH", "/usr/games/stockfish")
VALUES = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 100}

OPENINGS = [
    "e4 e5 Nf3 Nc6 Bc4", "e4 e5 Nf3 Nc6 Bb5", "e4 e5 Nf3 Nc6 d4", "e4 c5 Nf3 d6 d4", "e4 c5 Nf3 Nc6",
    "e4 e6 d4 d5", "e4 c6 d4 d5", "e4 d5 exd5 Qxd5", "d4 d5 c4 e6", "d4 d5 c4 c6", "d4 Nf6 c4 g6",
    "d4 Nf6 c4 e6 Nc3 Bb4", "c4 e5", "Nf3 d5 g3", "e4 e5 f4", "e4 e5 Nc3", "d4 d5 Bf4", "e4 g6",
    "e4 Nf6", "d4 f5", "e4 e5 Nf3 d6", "e4 e5 Nf3 Nf6", "e4 c5 c3", "e4 e5 Bc4", "d4 e6 c4 b6",
]


def win(cp):
    return 1.0 / (1.0 + math.exp(-0.00368208 * cp))


def score_w(score: chess.engine.PovScore, color):
    s = score.pov(color)
    if s.is_mate():
        m = s.mate()
        return 1.0 if m > 0 else 0.0
    return win(max(-2000, min(2000, s.score())))


def material(board: chess.Board, color):
    total = 0
    for pt, v in VALUES.items():
        if pt == chess.KING:
            continue
        total += v * (len(board.pieces(pt, color)) - len(board.pieces(pt, not color)))
    return total


def play_game(eng: chess.engine.SimpleEngine, rng: random.Random):
    board = chess.Board()
    line = rng.choice(OPENINGS).split()
    cut = rng.randint(2, len(line))
    for san in line[:cut]:
        board.push_san(san)
    sk_w, sk_b = rng.randint(0, 12), rng.randint(0, 12)
    blunder_p = rng.uniform(0.10, 0.22)
    while not board.is_game_over(claim_draw=True) and board.ply() < 160:
        sk = sk_w if board.turn == chess.WHITE else sk_b
        mv = None
        if rng.random() < blunder_p and board.ply() > 8:
            # erro "plausível": um dos lances candidatos que perde entre ~1,2 e 6 peões
            eng.configure({"Skill Level": 20})
            n_legal = board.legal_moves.count()
            infos = eng.analyse(board, chess.engine.Limit(depth=8), multipv=min(12, n_legal))
            if infos and "score" in infos[0]:
                pov = board.turn
                best = infos[0]["score"].pov(pov).score(mate_score=3000)
                deep = {i["pv"][0]: best - i["score"].pov(pov).score(mate_score=3000) for i in infos if "pv" in i}
                if rng.random() < 0.6:
                    # erro tático "sutil": parece bom numa busca rasa, mas perde material de verdade
                    sh = eng.analyse(board, chess.engine.Limit(depth=1), multipv=min(12, n_legal))
                    sbest = sh[0]["score"].pov(pov).score(mate_score=3000)
                    shallow_ok = {i["pv"][0] for i in sh if "pv" in i and sbest - i["score"].pov(pov).score(mate_score=3000) <= 90}
                    cands = [m for m, loss in deep.items() if m in shallow_ok and 230 <= loss <= 1500]
                else:
                    cands = [m for m, loss in deep.items() if 250 <= loss <= 1200]
                if cands:
                    mv = rng.choice(cands)
            if mv is None and rng.random() < 0.3:
                mv = rng.choice(list(board.legal_moves))
        if mv is None:
            eng.configure({"Skill Level": sk})
            mv = eng.play(board, chess.engine.Limit(time=0.01 + 0.01 * rng.random())).move
        board.push(mv)
    return board


def analyse(eng, board, depth, multipv=2):
    infos = eng.analyse(board, chess.engine.Limit(depth=depth), multipv=multipv)
    return infos


def nodes_needed(eng, board, move):
    for n in (32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072):
        r = eng.play(board, chess.engine.Limit(nodes=n))
        if r.move == move:
            return n
    return 262144


# ---------------- Temas ----------------

def attacked_targets(board: chess.Board, sq, color):
    """Peças inimigas atacadas pela peça em sq que valem a pena (mais valiosas ou indefesas)."""
    piece = board.piece_at(sq)
    res = []
    for t in board.attacks(sq):
        tp = board.piece_at(t)
        if tp and tp.color != color:
            if tp.piece_type == chess.KING or VALUES[tp.piece_type] > VALUES[piece.piece_type] or not board.attackers(not color, t):
                if tp.piece_type != chess.PAWN or not board.attackers(not color, t):
                    res.append(t)
    return res


def line_behind(board: chess.Board, sq, target):
    """Primeira peça atrás de target, na linha sq->target."""
    ray = chess.ray(sq, target)
    if not ray:
        return None
    df = chess.square_file(target) - chess.square_file(sq)
    dr = chess.square_rank(target) - chess.square_rank(sq)
    step_f = (df > 0) - (df < 0)
    step_r = (dr > 0) - (dr < 0)
    f, r = chess.square_file(target) + step_f, chess.square_rank(target) + step_r
    while 0 <= f < 8 and 0 <= r < 8:
        s = chess.square(f, r)
        if board.piece_at(s):
            return s
        f += step_f
        r += step_r
    return None


def tag_themes(start: chess.Board, moves):
    """start = posição com o resolvedor a jogar; moves = solução (resolvedor, adversário, ...)."""
    themes = set()
    color = start.turn
    b = start.copy()
    for i, mv in enumerate(moves):
        mover = b.turn
        is_solver = mover == color
        piece = b.piece_at(mv.from_square)
        captured = b.piece_at(mv.to_square)
        if b.is_en_passant(mv):
            themes.add("enPassant")
        before = b.copy()
        b.push(mv)
        if not is_solver:
            continue
        if mv.promotion:
            themes.add("promotion")
            if mv.promotion != chess.QUEEN:
                themes.add("underPromotion")
        if before.is_castling(mv):
            themes.add("castling")
        if len(b.checkers()) >= 2:
            themes.add("doubleCheck")
        # candidatos de tema: só confirmados se um lance posterior do resolvedor capturar o alvo
        cand = []
        for sq in chess.SquareSet(b.occupied_co[color]):
            if sq == mv.to_square:
                continue
            p = b.piece_at(sq)
            if p.piece_type not in (chess.BISHOP, chess.ROOK, chess.QUEEN):
                continue
            new = b.attacks(sq) - before.attacks(sq)
            tg = {t for t in new if b.piece_at(t) and b.piece_at(t).color != color and (b.piece_at(t).piece_type == chess.KING or VALUES[b.piece_at(t).piece_type] >= 3)}
            if tg:
                cand.append(("discoveredAttack", tg))
        if piece.piece_type != chess.KING:
            tg = [t for t in attacked_targets(b, mv.to_square, color) if b.piece_at(t).piece_type != chess.PAWN]
            if len(tg) >= 2:
                cand.append(("fork", set(tg)))
        if piece.piece_type in (chess.BISHOP, chess.ROOK, chess.QUEEN):
            for t in b.attacks(mv.to_square):
                tp = b.piece_at(t)
                if not tp or tp.color == color:
                    continue
                behind = line_behind(b, mv.to_square, t)
                if behind is None:
                    continue
                bp = b.piece_at(behind)
                if bp.color == color:
                    continue
                vt, vb = VALUES[tp.piece_type], VALUES[bp.piece_type]
                if vb > vt and bp.piece_type != chess.PAWN:
                    cand.append(("pin", {t}))
                elif vt > vb and tp.piece_type in (chess.KING, chess.QUEEN, chess.ROOK) and bp.piece_type != chess.PAWN:
                    cand.append(("skewer", {behind}))
        rest = moves[i + 1:]
        later_caps = {m.to_square for j, m in enumerate(rest) if j % 2 == 1}
        ends_mate = False
        tmp = b.copy()
        for m in rest:
            tmp.push(m)
        ends_mate = tmp.is_checkmate()
        for name, tg in cand:
            if tg & later_caps:
                themes.add(name)
            elif name == "fork" and ends_mate and rest:
                themes.add(name)
        if i == 0 and b.is_check() and not b.is_checkmate() and len(b.checkers()) == 1 and mv.to_square not in b.checkers() and rest:
            themes.add("discoveredAttack")
        # sacrifício: peça cai em casa atacada sem ganhar material equivalente
        if piece.piece_type != chess.PAWN and not mv.promotion:
            cap_v = VALUES[captured.piece_type] if captured else 0
            attackers = b.attackers(not color, mv.to_square)
            if attackers and VALUES[piece.piece_type] - cap_v >= 2:
                min_att = min(VALUES[b.piece_at(a).piece_type] for a in attackers)
                defenders = b.attackers(color, mv.to_square)
                if min_att < VALUES[piece.piece_type] or not defenders:
                    themes.add("sacrifice")
        if i == 0 and captured and not before.attackers(not color, mv.to_square) and len(moves) <= 1:
            themes.add("hangingPiece")
    if b.is_checkmate():
        themes.add("mate")
        n = (len(moves) + 1) // 2
        themes.add(f"mateIn{min(n, 5)}")
        k = b.king(b.turn)
        rank = chess.square_rank(k)
        last = moves[-1]
        mp_ = b.piece_at(last.to_square)
        if mp_.piece_type == chess.KNIGHT:
            neigh = [s for s in chess.SquareSet(chess.BB_KING_ATTACKS[k])]
            if all(b.piece_at(s) and b.piece_at(s).color == b.turn for s in neigh):
                themes.add("smotheredMate")
        if (rank == 0 and b.turn == chess.WHITE) or (rank == 7 and b.turn == chess.BLACK):
            if mp_.piece_type in (chess.ROOK, chess.QUEEN) and chess.square_rank(last.to_square) == rank:
                themes.add("backRankMate")
    # fase
    pieces = sum(len(start.pieces(pt, c)) for pt in (chess.KNIGHT, chess.BISHOP, chess.ROOK, chess.QUEEN) for c in (True, False))
    if pieces <= 4:
        themes.add("endgame")
        if all(not start.pieces(pt, c) for pt in (chess.KNIGHT, chess.BISHOP, chess.QUEEN) for c in (True, False)):
            if start.pieces(chess.ROOK, True) or start.pieces(chess.ROOK, False):
                themes.add("rookEndgame")
            else:
                themes.add("pawnEndgame")
    elif start.fullmove_number <= 12:
        themes.add("opening")
    else:
        themes.add("middlegame")
    n_solver = (len(moves) + 1) // 2
    themes.add({1: "oneMove", 2: "short", 3: "long"}.get(n_solver, "veryLong"))
    if "mate" not in themes:
        gain = material(b, color) - material(start, color)
        if gain >= 1:
            themes.add("advantage" if gain < 5 else "crushing")
    return themes


def build_solution(eng, board: chess.Board, first: chess.Move, depth):
    """Estende a linha enquanto o lance do resolvedor for único. Retorna lista de lances ou None."""
    color = board.turn
    b = board.copy()
    moves = [first]
    b.push(first)
    for _ in range(6):
        if b.is_game_over():
            break
        # resposta do adversário
        info = eng.analyse(b, chess.engine.Limit(depth=depth), multipv=1)[0]
        if "pv" not in info:
            break
        reply = info["pv"][0]
        b2 = b.copy()
        b2.push(reply)
        if b2.is_game_over():
            moves.append(reply)
            b = b2
            break
        infos = eng.analyse(b2, chess.engine.Limit(depth=depth), multipv=2)
        if len(infos) < 2:
            # lance forçado: aceita se ainda vencedor
            moves += [reply, infos[0]["pv"][0]]
            b = b2
            b.push(infos[0]["pv"][0])
            continue
        w1 = score_w(infos[0]["score"], color)
        w2 = score_w(infos[1]["score"], color)
        s1 = infos[0]["score"].pov(color)
        is_mate_line = s1.is_mate() and s1.mate() > 0
        unique = (w1 - w2 >= 0.25) or (is_mate_line and not (infos[1]["score"].pov(color).is_mate() and infos[1]["score"].pov(color).mate() > 0))
        if not unique:
            break
        nxt = infos[0]["pv"][0]
        moves += [reply, nxt]
        b = b2
        b.push(nxt)
        if (len(moves) + 1) // 2 >= 4 and not is_mate_line:
            break
    # termina sempre num lance do resolvedor
    if len(moves) % 2 == 0:
        moves = moves[:-1]
    return moves


def material_gain_ok(eng, board, moves, depth):
    color = board.turn
    b = board.copy()
    for m in moves:
        b.push(m)
    if b.is_checkmate():
        return True
    # deixa o adversário responder (recaptura) e mede material
    if not b.is_game_over():
        info = eng.analyse(b, chess.engine.Limit(depth=depth), multipv=1)[0]
        if "pv" in info:
            b2 = b.copy()
            b2.push(info["pv"][0])
            # se ainda há captura óbvia do resolvedor, considere-a
            return material(b2, color) - material(board, color) >= 2 or score_w(info["score"], color) > 0.97
    return material(b, color) - material(board, color) >= 2


def worker(args):
    seed, n_games, depth, out_path = args
    rng = random.Random(seed)
    play_eng = chess.engine.SimpleEngine.popen_uci(ENGINE)
    play_eng.configure({"Threads": 1, "Hash": 16})
    eng = chess.engine.SimpleEngine.popen_uci(ENGINE)
    eng.configure({"Threads": 1, "Hash": 64})
    probe = chess.engine.SimpleEngine.popen_uci(ENGINE)
    probe.configure({"Threads": 1, "Hash": 16})
    found = 0
    with open(out_path, "a") as fh:
        for g in range(n_games):
            try:
                final = play_game(play_eng, rng)
            except Exception as e:  # noqa
                print("game error", e, file=sys.stderr)
                continue
            replay = chess.Board()
            positions = []
            for mv in final.move_stack:
                positions.append((replay.copy(), mv))
                replay.push(mv)
            last_puzzle_ply = -10
            shallow = []  # avaliação rápida de cada posição (ponto de vista das brancas)
            for pos, mv in positions:
                try:
                    inf = eng.analyse(pos, chess.engine.Limit(depth=8), multipv=1)[0]
                    shallow.append(score_w(inf["score"], chess.WHITE))
                except Exception:
                    shallow.append(0.5)
            shallow.append(None)
            for idx, (pos, mv) in enumerate(positions):
                if idx < 6:
                    continue
                after = pos.copy()
                after.push(mv)
                if after.is_game_over():
                    break
                solver = after.turn
                wa = shallow[idx + 1]
                if wa is None:
                    break
                w_pre_s = shallow[idx] if solver == chess.WHITE else 1 - shallow[idx]
                w_aft_s = wa if solver == chess.WHITE else 1 - wa
                if w_aft_s - w_pre_s < 0.2 and w_aft_s < 0.9:
                    continue
                try:
                    infos = analyse(eng, after, depth)
                    pre = eng.analyse(pos, chess.engine.Limit(depth=depth - 1), multipv=1)[0]
                except Exception:
                    continue
                if not infos or "pv" not in infos[0]:
                    continue
                w1 = score_w(infos[0]["score"], solver)
                w2 = score_w(infos[1]["score"], solver) if len(infos) > 1 else 0.0
                w_pre = score_w(pre["score"], solver)
                s1 = infos[0]["score"].pov(solver)
                is_mate = s1.is_mate() and s1.mate() > 0
                cond_blunder = w_pre < 0.72 and w1 - w_pre >= 0.2
                cond_unique = (w1 - w2 >= 0.25 and w1 >= 0.75) or (is_mate and s1.mate() <= 4)
                if is_mate and len(infos) > 1:
                    s2 = infos[1]["score"].pov(solver)
                    # mate em 1 com várias soluções é aceitável (qualquer mate é aceito no app)
                    if s2.is_mate() and s2.mate() > 0 and s1.mate() > 1:
                        cond_unique = False
                if not (cond_blunder and cond_unique) or idx - last_puzzle_ply < 4:
                    continue
                first = infos[0]["pv"][0]
                try:
                    sol = build_solution(eng, after, first, depth)
                    if not sol or not material_gain_ok(eng, after, sol, depth):
                        continue
                    nn = nodes_needed(probe, after, first)
                except Exception as e:  # noqa
                    print("err", e, file=sys.stderr)
                    continue
                themes = tag_themes(after, sol)
                n_solver = (len(sol) + 1) // 2
                quiet = not after.is_capture(first) and not after.gives_check(first)
                rating = 350 + 170 * math.log2(nn / 16) + 140 * (n_solver - 1) + (180 if quiet else 0)
                if "sacrifice" in themes:
                    rating += 120
                if "hangingPiece" in themes:
                    rating -= 120
                if "mateIn1" in themes:
                    rating -= 100
                rating = int(max(400, min(2800, rating + rng.randint(-40, 40))))
                rec = {
                    "fen": pos.fen(),
                    "moves": " ".join([mv.uci()] + [m.uci() for m in sol]),
                    "rating": rating,
                    "themes": sorted(themes),
                }
                fh.write(json.dumps(rec) + "\n")
                fh.flush()
                found += 1
                last_puzzle_ply = idx
            print(f"[w{seed}] jogo {g + 1}/{n_games} puzzles={found}", file=sys.stderr, flush=True)
    for e in (play_eng, eng, probe):
        e.quit()
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--games", type=int, default=200)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--depth", type=int, default=13)
    ap.add_argument("--raw", default="scripts/out/puzzles_raw.jsonl")
    ap.add_argument("--seed", type=int, default=int(time.time()))
    args = ap.parse_args()
    os.makedirs(os.path.dirname(args.raw), exist_ok=True)
    per = max(1, args.games // args.workers)
    jobs = [(args.seed + i, per, args.depth, args.raw) for i in range(args.workers)]
    with mp.Pool(args.workers) as pool:
        total = sum(pool.map(worker, jobs))
    print("total puzzles:", total)


if __name__ == "__main__":
    main()
