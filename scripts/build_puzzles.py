#!/usr/bin/env python3
"""Monta src/data/puzzles.json a partir dos arquivos brutos (deduplica, valida e recalibra o rating).

Rating estimado = esforço de busca que o Stockfish precisa para achar o 1º lance (nós)
                  + tamanho da solução + lance "quieto" + sacrifício − peça solta.
Uso: python3 scripts/build_puzzles.py scripts/out/puzzles_raw.jsonl scripts/out/mates_raw.jsonl
"""
import hashlib
import json
import math
import random
import sys
from collections import Counter

import chess
import chess.engine

ENGINE = "/usr/games/stockfish"
srcs = sys.argv[1:] or ["scripts/out/puzzles_raw.jsonl"]
rng = random.Random(42)
eng = chess.engine.SimpleEngine.popen_uci(ENGINE)
eng.configure({"Threads": 1, "Hash": 32})


def nodes_needed(board, move):
    for n in (32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072):
        if eng.play(board, chess.engine.Limit(nodes=n)).move == move:
            return n
    return 262144


seen, out = set(), []
for src in srcs:
    try:
        lines = open(src).readlines()
    except FileNotFoundError:
        continue
    for line in lines:
        try:
            r = json.loads(line)
        except Exception:
            continue
        key = r["fen"].rsplit(" ", 2)[0]
        if key in seen:
            continue
        b = chess.Board(r["fen"])
        mvs = [chess.Move.from_uci(u) for u in r["moves"].split()]
        ok = True
        for mv in mvs:
            if mv not in b.legal_moves:
                ok = False
                break
            b.push(mv)
        if not ok or len(mvs) < 2:
            continue
        seen.add(key)
        start = chess.Board(r["fen"])
        start.push(mvs[0])
        first = mvs[1]
        themes = set(r["themes"])
        n_solver = len(mvs) // 2
        nn = nodes_needed(start, first)
        quiet = not start.is_capture(first) and not start.gives_check(first)
        rating = 450 + 140 * math.log2(nn / 32) + 230 * (n_solver - 1)
        if quiet:
            rating += 220
        if "sacrifice" in themes:
            rating += 160
        if "hangingPiece" in themes:
            rating -= 160
        if "mateIn1" in themes:
            rating -= 60
        if start.is_capture(first) and not start.is_en_passant(first):
            cap = start.piece_at(first.to_square)
            if cap and cap.piece_type == chess.QUEEN and "hangingPiece" in themes:
                rating -= 80
        rating = int(max(400, min(2900, rating + rng.randint(-50, 50))))
        pid = hashlib.sha1(key.encode()).hexdigest()[:8]
        out.append({"id": pid, "fen": r["fen"], "moves": r["moves"], "rating": rating, "themes": sorted(themes)})

eng.quit()
out.sort(key=lambda p: p["rating"])
json.dump(out, open("src/data/puzzles.json", "w"), separators=(",", ":"))
c = Counter(t for p in out for t in p["themes"])
print(len(out), "puzzles;", dict(c.most_common(30)))
print(sorted(Counter((p["rating"] // 200) * 200 for p in out).items()))
