#!/usr/bin/env python3
"""Minerador de puzzles de mate (2 a 5 lances) a partir de autojogo do Stockfish.
Cada lance do resolvedor é verificado como único (nenhuma alternativa dá mate tão rápido).
Uso: python3 scripts/gen_mates.py --games 300 --workers 3"""
import argparse, json, multiprocessing as mp, os, random, sys, time
import chess, chess.engine
sys.path.insert(0, os.path.dirname(__file__))
from gen_puzzles import ENGINE, play_game, material, tag_themes  # noqa: E402


def unique_mate_line(eng, board, depth):
    """Retorna a linha de mate (UCI) se cada lance do resolvedor for o único mate mais rápido."""
    solver = board.turn
    b = board.copy()
    line = []
    for _ in range(12):
        if b.is_checkmate():
            return line
        if b.turn == solver:
            infos = eng.analyse(b, chess.engine.Limit(depth=depth), multipv=2)
            s1 = infos[0]["score"].pov(solver)
            if not (s1.is_mate() and s1.mate() > 0):
                return None
            if len(infos) > 1:
                s2 = infos[1]["score"].pov(solver)
                # no último lance, qualquer mate é aceito pelo app
                if s2.is_mate() and s2.mate() > 0 and s2.mate() <= s1.mate() and s1.mate() > 1:
                    return None
            mv = infos[0]["pv"][0]
        else:
            info = eng.analyse(b, chess.engine.Limit(depth=depth), multipv=1)[0]
            mv = info["pv"][0]
        line.append(mv)
        b.push(mv)
    return line if b.is_checkmate() else None


def worker(args):
    seed, n_games, out_path = args
    rng = random.Random(seed)
    play = chess.engine.SimpleEngine.popen_uci(ENGINE)
    eng = chess.engine.SimpleEngine.popen_uci(ENGINE)
    eng.configure({"Threads": 1, "Hash": 64})
    found = 0
    with open(out_path, "a") as fh:
        for g in range(n_games):
            final = play_game(play, rng)
            b = chess.Board()
            positions = []
            for mv in final.move_stack:
                positions.append((b.copy(), mv))
                b.push(mv)
            last = -10
            for idx, (pos, mv) in enumerate(positions):
                after = pos.copy(); after.push(mv)
                if idx < 8 or after.is_game_over() or idx - last < 3:
                    continue
                if abs(material(after, chess.WHITE)) > 6:
                    continue
                info = eng.analyse(after, chess.engine.Limit(depth=10))
                s = info["score"].pov(after.turn)
                if not (s.is_mate() and 2 <= s.mate() <= 5):
                    continue
                line = unique_mate_line(eng, after, 16)
                if not line or len(line) < 3:
                    continue
                themes = tag_themes(after, line)
                n = (len(line) + 1) // 2
                quiet = not after.is_capture(line[0]) and not after.gives_check(line[0])
                rating = 900 + 260 * (n - 1) + (250 if quiet else 0) + (150 if "sacrifice" in themes else 0) + rng.randint(-60, 60)
                fh.write(json.dumps({"fen": pos.fen(), "moves": " ".join([mv.uci()] + [m.uci() for m in line]), "rating": int(min(2800, rating)), "themes": sorted(themes)}) + "\n")
                fh.flush()
                found += 1
                last = idx
            print(f"[m{seed}] jogo {g + 1}/{n_games} mates={found}", file=sys.stderr, flush=True)
    play.quit(); eng.quit()
    return found


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--games", type=int, default=300)
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--out", default="scripts/out/mates_raw.jsonl")
    a = ap.parse_args()
    per = a.games // a.workers
    with mp.Pool(a.workers) as p:
        print("total", sum(p.map(worker, [(5000 + i, per, a.out) for i in range(a.workers)])))
