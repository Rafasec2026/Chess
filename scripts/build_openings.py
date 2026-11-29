#!/usr/bin/env python3
"""Gera src/data/openings.json a partir do dataset CC0 lichess-org/chess-openings (TSV a..e).
Uso: python3 -I scripts/build_openings.py <pasta_com_tsv> src/data/openings.json"""
import json, re, sys

FAMILIES = {
    "Sicilian Defense": "Defesa Siciliana", "Ruy Lopez": "Abertura Espanhola (Ruy López)", "French Defense": "Defesa Francesa",
    "Queen's Gambit Declined": "Gambito da Dama Recusado", "Queen's Gambit Accepted": "Gambito da Dama Aceito",
    "Queen's Gambit": "Gambito da Dama", "Italian Game": "Abertura Italiana", "English Opening": "Abertura Inglesa",
    "King's Gambit Accepted": "Gambito do Rei Aceito", "King's Gambit Declined": "Gambito do Rei Recusado", "King's Gambit": "Gambito do Rei",
    "King's Indian Defense": "Defesa Índia do Rei", "Caro-Kann Defense": "Defesa Caro-Kann", "Nimzo-Indian Defense": "Defesa Nimzo-Índia",
    "Queen's Pawn Game": "Jogo do Peão da Dama", "Semi-Slav Defense": "Defesa Semi-Eslava", "Dutch Defense": "Defesa Holandesa",
    "Benoni Defense": "Defesa Benoni", "Grünfeld Defense": "Defesa Grünfeld", "Queen's Indian Defense": "Defesa Índia da Dama",
    "Alekhine Defense": "Defesa Alekhine", "Scotch Game": "Abertura Escocesa", "Indian Defense": "Defesa Índia",
    "Slav Defense": "Defesa Eslava", "Petrov's Defense": "Defesa Petrov", "Four Knights Game": "Jogo dos Quatro Cavalos",
    "Zukertort Opening": "Abertura Zukertort", "Scandinavian Defense": "Defesa Escandinava", "Philidor Defense": "Defesa Philidor",
    "Réti Opening": "Abertura Réti", "Nimzowitsch Defense": "Defesa Nimzowitsch", "Vienna Game": "Abertura Vienense",
    "Bishop's Opening": "Abertura do Bispo", "Modern Defense": "Defesa Moderna", "King's Pawn Game": "Jogo do Peão do Rei",
    "Catalan Opening": "Abertura Catalã", "Pirc Defense": "Defesa Pirc", "Bird Opening": "Abertura Bird",
    "Tarrasch Defense": "Defesa Tarrasch", "Polish Opening": "Abertura Polonesa", "Bogo-Indian Defense": "Defesa Bogo-Índia",
    "King's Indian Attack": "Ataque Índio do Rei", "Center Game": "Jogo Central", "Ponziani Opening": "Abertura Ponziani",
    "Old Indian Defense": "Defesa Índia Antiga", "Trompowsky Attack": "Ataque Trompowsky", "Benko Gambit": "Gambito Benko",
    "Benko Gambit Accepted": "Gambito Benko Aceito", "Englund Gambit": "Gambito Englund", "Latvian Gambit": "Gambito Letão",
    "London System": "Sistema Londres", "Two Knights Defense": "Defesa dos Dois Cavalos", "Elephant Gambit": "Gambito Elefante",
    "Owen Defense": "Defesa Owen", "Hungarian Opening": "Abertura Húngara", "Grob Opening": "Abertura Grob",
    "Van Geet Opening": "Abertura Van Geet", "Blackmar-Diemer Gambit": "Gambito Blackmar-Diemer", "Danish Gambit": "Gambito Dinamarquês",
    "Evans Gambit": "Gambito Evans", "Giuoco Piano": "Giuoco Piano", "Budapest Defense": "Defesa Budapeste",
    "Colle System": "Sistema Colle", "Torre Attack": "Ataque Torre", "Richter-Veresov Attack": "Ataque Richter-Veresov",
    "Rat Defense": "Defesa do Rato", "Horwitz Defense": "Defesa Horwitz", "Englund Gambit Declined": "Gambito Englund Recusado",
    "Nimzo-Larsen Attack": "Ataque Nimzo-Larsen", "Mieses Opening": "Abertura Mieses", "Saragossa Opening": "Abertura Saragoça",
    "Center Game Accepted": "Jogo Central Aceito", "Kádas Opening": "Abertura Kádas", "Amar Opening": "Abertura Amar",
    "Pterodactyl Defense": "Defesa Pterodáctilo", "Neo-Grünfeld Defense": "Defesa Neo-Grünfeld", "St. George Defense": "Defesa São Jorge",
}
SUFFIX = [("Variation", "Variante"), ("Attack", "Ataque"), ("Gambit", "Gambito"), ("Defense", "Defesa"),
          ("System", "Sistema"), ("Line", "Linha"), ("Opening", "Abertura"), ("Countergambit", "Contragambito")]
WORDS = {"Accepted": "Aceito", "Declined": "Recusado", "Main": "Principal", "Exchange": "das Trocas", "Advance": "do Avanço",
         "Classical": "Clássica", "Modern": "Moderna", "Closed": "Fechada", "Open": "Aberta", "Fianchetto": "Fianchetto",
         "Dragon": "Dragão", "Accelerated": "Acelerado", "Normal": "Normal", "Symmetrical": "Simétrica", "Reversed": "Invertida"}


def tr_segment(seg: str) -> str:
    seg = seg.strip()
    if seg in FAMILIES:
        return FAMILIES[seg]
    for en, pt in SUFFIX:
        if seg.endswith(" " + en):
            core = seg[: -len(en) - 1]
            if pt in ("Variante", "Linha", "Defesa", "Abertura"):
                core = " ".join(WORDS.get(w, w) for w in core.split())
            return f"{pt} {core}"
    return " ".join(WORDS.get(w, w) for w in seg.split())


def tr(name: str) -> str:
    fam, _, rest = name.partition(":")
    out = tr_segment(fam)
    if rest:
        out += ": " + ", ".join(tr_segment(x) for x in rest.split(","))
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    rows = []
    for f in "abcde":
        with open(f"{src}/{f}.tsv", encoding="utf-8") as fh:
            next(fh)
            for line in fh:
                eco, name, pgn = line.rstrip("\n").split("\t")
                moves = [t for t in pgn.split() if not re.match(r"^\d+\.", t)]
                rows.append([eco, tr(name), " ".join(moves)])
    rows.sort(key=lambda r: (len(r[2].split()), r[2]))
    with open(dst, "w", encoding="utf-8") as fh:
        json.dump(rows, fh, ensure_ascii=False, separators=(",", ":"))
    print(len(rows), "aberturas")


main()
