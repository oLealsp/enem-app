import json, pathlib
d = pathlib.Path(__file__).parent
tax = json.loads((d / "dados" / "taxonomia-mapa.json").read_text(encoding="utf-8"))["areas"]
cod = {"Linguagens": "LC", "Ciências Humanas": "CH", "Ciências da Natureza": "CN", "Matemática": "MT"}
out = {}
for area, discs in tax.items():
    out[cod[area]] = {("Geral" if k == "(sem disciplina)" else k): v for k, v in discs.items()}
src = (d / "app.src.html").read_text(encoding="utf-8")
assert "/*TAX*/{}" in src
seed = {"diario": json.loads((d / "dados" / "diario.json").read_text(encoding="utf-8")), "mapa": json.loads((d / "dados" / "mapa-progresso.json").read_text(encoding="utf-8")), "lacunas": json.loads((d / "dados" / "lacunas.json").read_text(encoding="utf-8"))}
assert "/*SEED*/{}" in src
res = src.replace("/*TAX*/{}", json.dumps(out, ensure_ascii=False)).replace("/*SEED*/{}", json.dumps(seed, ensure_ascii=False).replace("</", "<\\/"))
(d / "index.html").write_text(res, encoding="utf-8")
print("ok", sum(len(s) for a in out.values() for s in a.values()), "assuntos")
