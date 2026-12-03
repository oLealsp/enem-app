# Aplica as explicações (e correções de assunto) de fonte/dados/explicacoes.json aos pacotes em packs/.
# Sobe a versão de cada pacote alterado, para quem já baixou receber a atualização.
# Rodar de apps/enem/: python3 fonte/explicar.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(AQUI, "..", "packs")
E = json.load(open(os.path.join(AQUI, "dados", "explicacoes.json"), encoding="utf-8"))
idx = json.load(open(os.path.join(PACKS, "index.json"), encoding="utf-8"))
por_ano = {}
for qid, v in E.items():
    por_ano.setdefault(qid[4:8], {})[qid] = v
for ano, itens in sorted(por_ano.items()):
    f = os.path.join(PACKS, f"enem-{ano}.json")
    d = json.load(open(f, encoding="utf-8"))
    mudou = 0
    for q in d["questoes"]:
        v = itens.get(q["id"])
        if not v:
            continue
        for campo in ("explicacao", "assunto", "disciplina"):
            if campo in v and q.get(campo) != v[campo]:
                q[campo] = v[campo]
                mudou += 1
        if "assunto" in v:
            q["classificacao"] = {"metodo": "manual", "confianca": 1.0}
    faltou = set(itens) - {q["id"] for q in d["questoes"]}
    assert not faltou, faltou
    if mudou:
        d["versao"] = d["versao"] + 1
        for o in idx:
            if o["ano"] == int(ano):
                o["versao"] = d["versao"]
        open(f, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print(ano, len(itens), "questões,", mudou, "campos alterados, versão", d["versao"])
json.dump(idx, open(os.path.join(PACKS, "index.json"), "w", encoding="utf-8"), ensure_ascii=False)
