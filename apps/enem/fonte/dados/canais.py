# Canais de referência da Trilha (pedido do dono em 03/12/2026):
#   Física   → Universo Narrado (Felipe Guisoli)
#   Biologia → Biologia com Samuel Cunha
# O app mostra, no passo da videoaula de cada conteúdo dessas disciplinas, um botão que abre o canal já pesquisando
# o tema (constante CANAL no app.src.html). Aqui entram, como PRIMEIRA aula, os vídeos do canal conferidos um a um;
# as aulas que já existiam continuam como alternativas ("Outra aula").
# Pode rodar de novo: não duplica. Rodar de apps/enem/fonte/: python3 dados/canais.py  (depois, python3 build.py)
import json, os
ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "conteudos-CN.json")

# vídeos conferidos (título e canal confirmados em pesquisa, 03/12/2026)
PRIMEIRA = {
    "A Ciência da Biologia": ["eFKBRvEs8lU", "Introdução à Biologia (Biologia com Samuel Cunha)"],
    "Água e sais minerais": ["lsTGLmiBrnk", "Componentes químicos da célula: água e sais minerais (Biologia com Samuel Cunha)"],
    "Citologia (células, organelas, DNA/RNA)": ["N33jWXzV8RU", "Introdução à citologia (Biologia com Samuel Cunha)"],
    "Imunologia": ["pJnPe3M013w", "Sistema imunológico: imunidade inata e adaptativa (Biologia com Samuel Cunha)"],
}

out = json.load(open(ARQ, encoding="utf-8"))
for c, v in PRIMEIRA.items():
    assert c in out, "conteúdo não existe: " + c
    vs = [x for x in out[c]["videos"] if x[0] != v[0]]
    out[c]["videos"] = [v] + vs
json.dump(out, open(ARQ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(PRIMEIRA), "conteúdos com aula do canal de referência em primeiro")
