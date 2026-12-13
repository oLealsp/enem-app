# Liga cada questão oficial ao seu conteúdo da Trilha (fonte/dados/questoes-conteudo.json, revisado à mão em 13/12/2026).
# Põe "assunto" (= nome do conteúdo na trilha-ordem.json), "disciplina" e classificacao {metodo: "revisada"}.
# Sobe a versão de cada pacote alterado. Rodar de apps/enem/: python3 fonte/ligar_conteudos.py
# Questões de espanhol e as poucas sem conteúdo que sirva ficam sem assunto (não entram em nenhum conteúdo).
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(AQUI, "..", "packs")
MAPA = json.load(open(os.path.join(AQUI, "dados", "questoes-conteudo.json"), encoding="utf-8"))
ordem = json.load(open(os.path.join(AQUI, "dados", "trilha-ordem.json"), encoding="utf-8"))["areas"]
DISC = {x[0]: d for ds in ordem.values() for d, l in ds.items() for x in l}
assert all(c in DISC for c in MAPA.values()), [c for c in MAPA.values() if c not in DISC]
CLASS = {"metodo": "revisada", "confianca": 1.0, "data": "2026-12-13"}
idx = json.load(open(os.path.join(PACKS, "index.json"), encoding="utf-8"))
vistos = set()
for o in idx:
    f = os.path.join(PACKS, o["arquivo"])
    d = json.load(open(f, encoding="utf-8"))
    mudou = 0
    for q in d["questoes"]:
        c = MAPA.get(q["id"])
        if not c:
            continue
        vistos.add(q["id"])
        if q.get("assunto") != c or q.get("disciplina") != DISC[c] or (q.get("classificacao") or {}).get("metodo") != "revisada":
            q["assunto"], q["disciplina"], q["classificacao"] = c, DISC[c], dict(CLASS)
            mudou += 1
    if mudou:
        d["versao"] += 1
        o["versao"] = d["versao"]
        open(f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    o["classificadas"] = sum(1 for q in d["questoes"] if q.get("assunto"))
    print(o["ano"], mudou, "questões religadas, versão", d["versao"])
assert vistos == set(MAPA), set(MAPA) - vistos
json.dump(idx, open(os.path.join(PACKS, "index.json"), "w", encoding="utf-8"), ensure_ascii=False)
