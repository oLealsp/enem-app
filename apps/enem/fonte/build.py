import json, pathlib
d = pathlib.Path(__file__).parent
ordem = json.loads((d / "dados" / "trilha-ordem.json").read_text(encoding="utf-8"))["areas"]
tax = {A: {D: [c for c, _ in l] for D, l in ds.items()} for A, ds in ordem.items()}
termo = {c: t for ds in ordem.values() for l in ds.values() for c, t in l}
cod = {"Linguagens": "LC", "Ciências Humanas": "CH", "Ciências da Natureza": "CN", "Matemática": "MT"}
out = {}
for area, discs in tax.items():
    out[cod[area]] = {("Geral" if k == "(sem disciplina)" else k): v for k, v in discs.items()}
src = (d / "app.src.html").read_text(encoding="utf-8")
assert "/*TAX*/{}" in src
seed = {"diario": json.loads((d / "dados" / "diario.json").read_text(encoding="utf-8")), "mapa": json.loads((d / "dados" / "mapa-progresso.json").read_text(encoding="utf-8")), "lacunas": json.loads((d / "dados" / "lacunas.json").read_text(encoding="utf-8"))}
assert "/*SEED*/{}" in src
assert "/*TERMO*/{}" in src
src = src.replace("/*SABER*/{}", (d / "dados" / "saber.json").read_text(encoding="utf-8"))
src = src.replace("/*INC*/{}", (d / "dados" / "incompletas.json").read_text(encoding="utf-8"))
src = src.replace("/*TERMO*/{}", json.dumps(termo, ensure_ascii=False))
cont = {}
for f in sorted((d / "dados").glob("conteudos-*.json")):
    for k, v in json.loads(f.read_text(encoding="utf-8")).items():
        assert k in termo, "conteúdo sem par na trilha: " + k
        cont[k] = v
assert "/*CONT*/{}" in src
src = src.replace("/*CONT*/{}", json.dumps(cont, ensure_ascii=False).replace("</", "<\\/"))
print("conteúdos com texto e vídeo:", len(cont))
fat = (d / "fatima.html").read_text(encoding="utf-8")
i0, i1 = fat.index("<style>"), fat.index("</style>") + len("</style>")
src = src.replace("</head>", fat[i0:i1] + "\n</head>", 1)
src = src.replace("<body>", "<body>\n<script>try{var q=localStorage.getItem('quem');document.body.className+=q==='fatima'?' modo-fatima':q==='adm'?'':' modo-gate'}catch(e){}</script>", 1)
k = src.rindex("</body>")
src = src[:k] + fat[:i0] + fat[i1:] + "\n" + src[k:]
res = src.replace("/*TAX*/{}", json.dumps(out, ensure_ascii=False)).replace("/*SEED*/{}", json.dumps(seed, ensure_ascii=False).replace("</", "<\\/"))
(d / "index.html").write_text(res, encoding="utf-8")
print("ok", sum(len(s) for a in out.values() for s in a.values()), "assuntos")
