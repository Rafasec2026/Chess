#!/usr/bin/env python3
"""Converte scripts/out/puzzles_raw.jsonl em src/data/puzzles.json (deduplicado e validado).
Uso: python3 scripts/build_puzzles.py [raw.jsonl ...]"""
import hashlib, json, sys
import chess

srcs = sys.argv[1:] or ["scripts/out/puzzles_raw.jsonl"]
seen, out = set(), []
for src in srcs:
    for line in open(src):
        try:
            r = json.loads(line)
        except Exception:
            continue
        key = r["fen"].rsplit(" ", 2)[0]
        if key in seen:
            continue
        b = chess.Board(r["fen"])
        ok = True
        for u in r["moves"].split():
            mv = chess.Move.from_uci(u)
            if mv not in b.legal_moves:
                ok = False
                break
            b.push(mv)
        if not ok or len(r["moves"].split()) < 2:
            continue
        seen.add(key)
        pid = hashlib.sha1(key.encode()).hexdigest()[:8]
        out.append({"id": pid, "fen": r["fen"], "moves": r["moves"], "rating": r["rating"], "themes": r["themes"]})
out.sort(key=lambda p: p["rating"])
json.dump(out, open("src/data/puzzles.json", "w"), separators=(",", ":"))
from collections import Counter
c = Counter(t for p in out for t in p["themes"])
print(len(out), "puzzles;", dict(c.most_common(20)))
bands = Counter((p["rating"] // 200) * 200 for p in out)
print(sorted(bands.items()))
