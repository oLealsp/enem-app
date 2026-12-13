# Gera habilidades.json (explicação, exemplo e gerador ou flashcard de cada item de "O que você precisa saber")
# e coloca a disciplina "Matemática básica" na trilha (trilha-ordem.json) e no roteiro (saber.json).
# Rodar de dentro de fonte/dados: python3 fonte_habilidades.py
import json, pathlib
from fonte_hab_mt import BASICA, MT
from fonte_hab_cn import CN
from fonte_hab_ch import CH1, CH2
from fonte_hab_ch2 import CH3
from fonte_hab_lc import LC

d = pathlib.Path(__file__).parent
saber = json.loads((d / "saber.json").read_text(encoding="utf-8"))
ordem = json.loads((d / "trilha-ordem.json").read_text(encoding="utf-8"))

# 1. Matemática básica: roteiro e lugar na trilha (disciplina própria, antes de "Matemática"; não muda os códigos MAT do caderno)
hab = {}
for nome, termo, itens in BASICA:
    saber[nome] = [t for t, _ in itens]
    hab[nome] = [h for _, h in itens]
mt = ordem["areas"]["Matemática"]
basica = [[nome, termo] for nome, termo, _ in BASICA]
ordem["areas"]["Matemática"] = {"Matemática básica": basica, **{k: v for k, v in mt.items() if k != "Matemática básica"}}

# 2. Matemática e Natureza: uma habilidade por item do roteiro, na mesma ordem
for fonte in (MT, CN):
    for c, l in fonte.items():
        assert c in saber, "conteúdo sem roteiro: " + c
        assert len(l) == len(saber[c]), f"{c}: {len(l)} habilidades para {len(saber[c])} itens do roteiro"
        hab[c] = l

# 3. Humanas e Linguagens (13/12/2026): só cards de memória, um por item do roteiro, na mesma ordem
for fonte in (CH1, CH2, CH3, LC):
    for c, l in fonte.items():
        assert c in saber, "conteúdo sem roteiro: " + c
        assert c not in hab, "conteúdo repetido: " + c
        assert len(l) == len(saber[c]), f"{c}: {len(l)} cards para {len(saber[c])} itens do roteiro"
        hab[c] = [{"f": f, "v": v} for f, v in l]

for c, l in hab.items():
    for i, h in enumerate(l):
        assert ("g" in h and h.get("e") and h.get("x")) or (h.get("f") and h.get("v")), f"{c} #{i} incompleto"

(d / "habilidades.json").write_text(json.dumps(hab, ensure_ascii=False, indent=0), encoding="utf-8")
(d / "saber.json").write_text(json.dumps(saber, ensure_ascii=False), encoding="utf-8")
(d / "trilha-ordem.json").write_text(json.dumps(ordem, ensure_ascii=False, indent=1), encoding="utf-8")
ng = sum(1 for l in hab.values() for h in l if "g" in h)
print(f"habilidades: {sum(len(l) for l in hab.values())} em {len(hab)} conteúdos ({ng} com exercícios, {sum(len(l) for l in hab.values()) - ng} flashcards)")
