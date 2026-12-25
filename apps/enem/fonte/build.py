import hashlib, json, pathlib, re, unicodedata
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
assert "/*TERMO*/{}" in src
assert "/*HAB*/{}" in src
src = src.replace("/*HAB*/{}", (d / "dados" / "habilidades.json").read_text(encoding="utf-8").replace("</", "<\\/"))
src = src.replace("/*SABER*/{}", (d / "dados" / "saber.json").read_text(encoding="utf-8"))
assert "/*FIG*/{}" in src
src = src.replace("/*FIG*/{}", (d / "dados" / "figuras.json").read_text(encoding="utf-8").replace("</", "<\\/"))
src = src.replace("/*INC*/{}", (d / "dados" / "incompletas.json").read_text(encoding="utf-8"))
src = src.replace("/*TERMO*/{}", json.dumps(termo, ensure_ascii=False))
cont = {}
for f in sorted((d / "dados").glob("conteudos-*.json")):
    for k, v in json.loads(f.read_text(encoding="utf-8")).items():
        assert k in termo, "conteúdo sem par na trilha: " + k
        cont[k] = v
# aulas em vídeo por conteúdo (sequência principal, rápidas e para aprofundar): videos.json vale sobre o vídeo antigo
vid = json.loads((d / "dados" / "videos.json").read_text(encoding="utf-8"))
for k, v in vid.items():
    # ids antigos: quem já tinha escolhido a 2ª aula (m.vid) continua nela quando ela ainda está na lista nova
    v = dict(v, vidAntes=[x[0] for x in cont[k].get("videos", [])])
    cont[k].update(v)
lig = json.loads((d / "dados" / "ligacoes.json").read_text(encoding="utf-8"))
assert all(g["c"] in termo for g in lig["glossario"]) and all(c in termo for l in lig["antes"].values() for c in l)
aulas = json.loads((d / "dados" / "aulas.json").read_text(encoding="utf-8"))
assert all(k in termo for k in aulas), "aula de um conteúdo que não está na trilha"
# cada aula completa vira um arquivo em ../aulas/, carregado só quando é aberta; no index.html fica o índice (título, minutos, partes, arquivo).
# O número depois de ?v= muda só quando o texto daquela aula muda: assim o aparelho baixa de novo apenas o que mudou.
pasta = d.parent / "aulas"
pasta.mkdir(exist_ok=True)
indice, feitos = {}, set()
for c, a in aulas.items():
    nome = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", c).encode("ascii", "ignore").decode().lower()).strip("-") + ".js"
    assert nome not in feitos, "dois conteúdos com o mesmo arquivo de aula: " + nome
    js = "// gerado por fonte/build.py a partir de fonte/dados/aulas.json\n(window.AULA_DADOS=window.AULA_DADOS||{})[" + json.dumps(c, ensure_ascii=False) + "]=" + json.dumps(a, ensure_ascii=False) + ";\n"
    (pasta / nome).write_text(js, encoding="utf-8")
    feitos.add(nome)
    indice[c] = {"t": a["t"], "min": a["min"], "n": len(a["partes"]), "arq": "aulas/" + nome + "?v=" + hashlib.sha256(js.encode()).hexdigest()[:8]}
for velho in pasta.glob("*.js"):
    if velho.name not in feitos and velho.read_text(encoding="utf-8").startswith("// gerado por fonte/build.py"):
        velho.unlink()
sw = d.parent / "sw.js"
novo_sw, n = re.subn(r"(?m)^const AULAS=\[.*\];$", lambda _: "const AULAS=" + json.dumps([x["arq"] for x in indice.values()]) + ";", sw.read_text(encoding="utf-8"))
assert n == 1, "sw.js sem a linha const AULAS=[...];"
# Redação: as 12 redações nota 1.000 e a matriz ficam em ../redacao/dossie.js (mesma ideia das aulas); no index.html, só a lista
red = json.loads((d / "dados" / "redacao.json").read_text(encoding="utf-8"))
assert all(c in termo for e in red["red"] for c in e["rep"]), "repertório de um conteúdo que não está na trilha"
js = "// gerado por fonte/build.py a partir de fonte/dados/redacao.json\nwindow.RED_DADOS=" + json.dumps(red, ensure_ascii=False) + ";\n"
(d.parent / "redacao").mkdir(exist_ok=True)
(d.parent / "redacao" / "dossie.js").write_text(js, encoding="utf-8")
red_arq = "redacao/dossie.js?v=" + hashlib.sha256(js.encode()).hexdigest()[:8]
novo_sw, n = re.subn(r"(?m)^const REDACAO=\[.*\];$", lambda _: "const REDACAO=" + json.dumps([red_arq]) + ";", novo_sw)
assert n == 1, "sw.js sem a linha const REDACAO=[...];"
assert "/*RED*/{arq:'',l:[]}" in src
src = src.replace("/*RED*/{arq:'',l:[]}", json.dumps({"arq": red_arq, "l": [{k: e[k] for k in ("id", "nome", "ano", "por")} for e in red["red"]]}, ensure_ascii=False).replace("</", "<\\/"))
sw.write_text(novo_sw, encoding="utf-8")
for marca, dado in (("/*LIGA*/{}", lig), ("/*AULAS*/{}", indice)):
    assert marca in src
    src = src.replace(marca, json.dumps(dado, ensure_ascii=False).replace("</", "<\\/"))
# peso de cada conteúdo: quantas questões oficiais (2009 a 2025) são dele
peso = {}
for c in json.loads((d / "dados" / "questoes-conteudo.json").read_text(encoding="utf-8")).values():
    peso[c] = peso.get(c, 0) + 1
assert "/*PESOC*/{}" in src and all(c in termo for c in peso if c)
src = src.replace("/*PESOC*/{}", json.dumps(peso, ensure_ascii=False))
assert "/*CONT*/{}" in src
src = src.replace("/*CONT*/{}", json.dumps(cont, ensure_ascii=False).replace("</", "<\\/"))
print("conteúdos com texto e vídeo:", len(cont))
fat = (d / "fatima.html").read_text(encoding="utf-8")
i0, i1 = fat.index("<style>"), fat.index("</style>") + len("</style>")
src = src.replace("</head>", fat[i0:i1] + "\n</head>", 1)
src = src.replace("<body>", "<body>\n<script>try{var q=localStorage.getItem('quem');document.body.className+=q==='fatima'?' modo-fatima':q==='adm'?'':' modo-gate'}catch(e){}</script>", 1)
k = src.rindex("</body>")
src = src[:k] + fat[:i0] + fat[i1:] + "\n" + src[k:]
res = src.replace("/*TAX*/{}", json.dumps(out, ensure_ascii=False))
(d / "index.html").write_text(res, encoding="utf-8")
print("ok", sum(len(s) for a in out.values() for s in a.values()), "assuntos")
