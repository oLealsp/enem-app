# Figuras dos textos-base (SVG desenhado à mão, sem direitos autorais), escritas em 03/12/2026.
# Gera figuras.json (embutido pelo build no marcador /*FIG*/) e coloca a linha [[fig:nome]] no texto-base,
# logo depois do título indicado. Pode rodar de novo: não duplica. Rodar de fonte/dados/: python3 figuras.py
# Classes de cor (definidas no CSS do app): l = linha, a = acento, af = preenchimento de acento,
# ok/bd = verde/vermelho, t = texto, m = texto apagado.
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))

def svg(w, h, corpo):
    return f'<svg viewBox="0 0 {w} {h}" role="img" xmlns="http://www.w3.org/2000/svg">{corpo}</svg>'

F = {}  # nome: (área, conteúdo, título depois do qual entra, legenda, svg)

F["pitagoras"] = ("MT", "Triângulos", "## Teorema de Pitágoras", "No triângulo retângulo, a hipotenusa (a) fica em frente ao ângulo reto: a² = b² + c².", svg(320, 190,
 '<polygon class="l" points="60,160 260,160 60,40"/><path class="l" d="M60 145h15v15"/>'
 '<line class="a" x1="60" y1="40" x2="260" y2="160" stroke-width="3"/>'
 '<text class="t" x="170" y="88">a (hipotenusa)</text><text class="t" x="30" y="105">b</text><text class="t" x="155" y="180">c</text>'
 '<text class="m" x="200" y="40">exemplo: 3, 4 e 5</text><text class="m" x="200" y="58">5² = 3² + 4²</text>'))

F["trigono"] = ("MT", "Trigonometria básica", "## Ideia central", "Seno, cosseno e tangente comparam os lados do triângulo retângulo a partir do ângulo θ.", svg(320, 200,
 '<polygon class="l" points="40,165 250,165 250,62"/><path class="l" d="M235 165v-15h15"/>'
 '<path class="a" d="M85 165a45 45 0 0 0 -6 -22"/><text class="t" x="92" y="157">θ</text>'
 '<text class="t" x="100" y="104">hipotenusa</text><text class="t" x="258" y="110">oposto</text><text class="t" x="120" y="186">adjacente</text>'
 '<text class="m" x="14" y="16">sen θ = oposto ÷ hipotenusa</text><text class="m" x="14" y="32">cos θ = adjacente ÷ hipotenusa</text><text class="m" x="14" y="48">tg θ = oposto ÷ adjacente</text>'))

F["funcoes"] = ("MT", "Funções (afim, quadrática, exponencial, logarítmica)", "## Ideia central", "Função afim dá uma reta; função quadrática, uma parábola. Na parábola com a > 0, o vértice é o ponto mais baixo.", svg(320, 200,
 '<line class="m l" x1="20" y1="160" x2="300" y2="160"/><line class="m l" x1="160" y1="15" x2="160" y2="190"/>'
 '<line class="a" x1="60" y1="190" x2="280" y2="30" stroke-width="2.5"/><text class="t" x="258" y="80">y = ax + b</text>'
 '<path class="ok" stroke-width="2.5" fill="none" d="M70 30 Q160 230 250 30"/><text class="t" x="20" y="28">y = ax² + bx + c</text>'
 '<circle class="af" cx="160" cy="130" r="4"/><text class="m" x="170" y="140">vértice</text>'))

F["celula"] = ("CN", "Citologia (células, organelas, DNA/RNA)", "## Ideia central", "Célula animal (eucarionte): o núcleo guarda o DNA; a mitocôndria faz a respiração celular; o ribossomo produz proteínas.", svg(320, 215,
 '<ellipse class="l" cx="160" cy="110" rx="140" ry="90"/><text class="m" x="170" y="12">membrana plasmática</text>'
 '<circle class="a" cx="150" cy="100" r="34" stroke-width="2.5"/><circle class="af" cx="150" cy="100" r="9"/><text class="t" x="120" y="152">núcleo</text>'
 '<ellipse class="ok" cx="245" cy="80" rx="26" ry="13" fill="none" stroke-width="2"/><path class="ok" fill="none" d="M225 80c6-8 10 8 16 0s10 8 16 0"/><text class="t" x="215" y="110">mitocôndria</text>'
 '<path class="l" d="M60 70c15-12 30 12 45 0M60 82c15-12 30 12 45 0M60 94c15-12 30 12 45 0"/><text class="t" x="45" y="60">retículo</text>'
 '<circle class="af" cx="90" cy="140" r="3"/><circle class="af" cx="100" cy="148" r="3"/><circle class="af" cx="80" cy="150" r="3"/><text class="t" x="55" y="172">ribossomos</text>'
 '<path class="l" d="M210 140c10-6 30-6 40 0M212 150c10-6 26-6 36 0M215 160c8-5 20-5 30 0"/><text class="t" x="180" y="182">complexo de Golgi</text>'))

F["circuito"] = ("CN", "Eletricidade e eletromagnetismo", "## Ideia central", "Em série, a mesma corrente passa por tudo e, se uma lâmpada queima, todas apagam. Em paralelo (como na casa), cada aparelho recebe a mesma tensão e funciona sozinho.", svg(320, 190,
 '<text class="t" x="20" y="20">Série</text><rect class="l" x="20" y="35" width="120" height="70" fill="none"/>'
 '<line class="a" x1="20" y1="60" x2="20" y2="80" stroke-width="5"/><line class="l" x1="12" y1="66" x2="28" y2="66"/>'
 '<circle class="af" cx="65" cy="35" r="7"/><circle class="af" cx="105" cy="35" r="7"/><circle class="af" cx="140" cy="70" r="7"/>'
 '<text class="m" x="20" y="125">mesma corrente</text><text class="m" x="20" y="142">tensão se divide</text>'
 '<text class="t" x="180" y="20">Paralelo</text><rect class="l" x="180" y="35" width="120" height="110" fill="none"/>'
 '<line class="a" x1="180" y1="80" x2="180" y2="100" stroke-width="5"/>'
 '<line class="l" x1="220" y1="35" x2="220" y2="145"/><line class="l" x1="260" y1="35" x2="260" y2="145"/>'
 '<circle class="af" cx="220" cy="90" r="7"/><circle class="af" cx="260" cy="90" r="7"/><circle class="af" cx="300" cy="90" r="7"/>'
 '<text class="m" x="180" y="165">mesma tensão</text><text class="m" x="180" y="182">corrente se divide</text>'))

F["onda"] = ("CN", "Ondas e acústica", "## Ideia central", "Comprimento de onda (λ) é a distância entre duas cristas; amplitude é a altura da crista. v = λ · f.", svg(320, 170,
 '<line class="m l" x1="10" y1="85" x2="310" y2="85" stroke-dasharray="4 4"/>'
 '<path class="a" fill="none" stroke-width="2.5" d="M10 85 Q40 25 70 85 T130 85 T190 85 T250 85 T310 85"/>'
 '<line class="l" x1="40" y1="40" x2="160" y2="40"/><path class="l" d="M40 34v12M160 34v12"/><text class="t" x="92" y="30">λ</text>'
 '<line class="ok" x1="40" y1="55" x2="40" y2="85" stroke-width="2"/><text class="t" x="8" y="110">amplitude</text>'
 '<text class="m" x="30" y="140">crista no alto, vale embaixo</text><text class="m" x="30" y="160">frequência (f): ondas por segundo</text>'))

F["olho"] = ("CN", "Óptica (espelhos, lentes)", "## O olho e os defeitos da visão", "Na miopia, a imagem se forma antes da retina. A lente divergente afasta o foco e ele cai sobre a retina.", svg(320, 210,
 '<text class="t" x="10" y="18">Miopia</text><circle class="l" cx="210" cy="60" r="45"/><path class="a" d="M255 30a50 50 0 0 1 0 60" stroke-width="3"/><text class="m" x="268" y="30">retina</text>'
 '<path class="l" d="M10 40H170L230 60M10 80H170L230 60"/><circle class="bd" cx="230" cy="60" r="4" fill="none" stroke-width="2"/><text class="m" x="200" y="120">foco antes da retina</text>'
 '<text class="t" x="10" y="148">Corrigida</text><path class="ok" fill="none" stroke-width="2" d="M100 140q-10 30 0 60M112 140q10 30 0 60M100 140h12M100 200h12"/>'
 '<circle class="l" cx="210" cy="170" r="35"/><path class="a" d="M245 145a40 40 0 0 1 0 50" stroke-width="3"/>'
 '<path class="l" d="M10 160H106L175 158L246 170M10 180H106L175 182L246 170"/><circle class="ok" cx="246" cy="170" r="4" fill="none" stroke-width="2"/>'
 '<text class="m" x="88" y="135">lente divergente</text>'))

F["maquina"] = ("CN", "Termodinâmica", "## Máquinas térmicas", "A máquina recebe Q₁ da fonte quente, transforma parte em trabalho (τ) e joga o resto (Q₂) na fonte fria: τ = Q₁ − Q₂.", svg(320, 210,
 '<rect class="bd" x="90" y="10" width="140" height="40" rx="10" fill="none" stroke-width="2"/><text class="t" x="113" y="35">fonte quente</text>'
 '<circle class="l" cx="160" cy="105" r="28"/><text class="t" x="138" y="110">motor</text>'
 '<rect class="a" x="90" y="160" width="140" height="40" rx="10" fill="none" stroke-width="2"/><text class="t" x="121" y="185">fonte fria</text>'
 '<path class="bd" stroke-width="3" d="M160 50v24"/><path class="bd af" d="M153 70l7 8 7-8z"/><text class="t" x="168" y="66">Q₁</text>'
 '<path class="a" stroke-width="2" d="M160 133v24"/><path class="af" d="M153 152l7 8 7-8z"/><text class="t" x="168" y="150">Q₂</text>'
 '<path class="ok" stroke-width="3" d="M188 105h70"/><path class="ok" fill="currentColor" d="M254 98l8 7-8 7z"/><text class="t" x="266" y="110">τ</text>'
 '<text class="m" x="10" y="110">rendimento</text><text class="m" x="10" y="128">η = τ ÷ Q₁</text>'))

F["pilha"] = ("CN", "Eletroquímica", "## Pilha (célula galvânica)", "Pilha de Daniell: o zinco (ânodo, −) se oxida e se desgasta; o cobre (cátodo, +) recebe elétrons e se deposita. Os elétrons andam pelo fio do zinco para o cobre.", svg(320, 210,
 '<path class="l" fill="none" d="M20 90v100h110V90M190 90v100h110V90"/>'
 '<rect class="a" x="62" y="60" width="16" height="110" fill="none" stroke-width="2"/><rect class="ok" x="242" y="60" width="16" height="110" fill="none" stroke-width="2"/>'
 '<path class="l" fill="none" d="M100 190V115h120v75" stroke-width="6" opacity=".5"/><text class="m" x="125" y="100">ponte salina</text>'
 '<path class="l" fill="none" d="M70 60V25h180v35"/><path class="af" d="M150 19l10 6-10 6z"/><text class="t" x="120" y="16">elétrons →</text>'
 '<text class="t" x="25" y="205">Zn: ânodo (−)</text><text class="t" x="190" y="205">Cu: cátodo (+)</text>'
 '<text class="m" x="24" y="183">oxidação</text><text class="m" x="230" y="183">redução</text>'))

import math
def _curvas():
    N0, r, K = 4.0, 0.33, 100.0
    X = lambda t: 40 + t * 13          # t de 0 a 20 -> x de 40 a 300
    Y = lambda n: 170 - n * 1.0        # n de 0 a 150 -> y de 170 a 20
    j, s_ = [], []
    for i in range(0, 201):
        t = i / 10
        nj = N0 * math.exp(r * t)
        if nj <= 150: j.append(f"{X(t):.1f},{Y(nj):.1f}")
        ns = K / (1 + (K - N0) / N0 * math.exp(-r * t))
        s_.append(f"{X(t):.1f},{Y(ns):.1f}")
    return " ".join(j), " ".join(s_), Y(K)
_J, _S, _YK = _curvas()
F["populacao"] = ("CN", "Conceitos básicos em Ecologia e dinâmica de populações", "## Crescimento populacional", "Sem limites, a população cresce em J. Com a resistência do meio, a curva vira um S e para na capacidade de suporte.", svg(320, 200,
 '<line class="l" x1="40" y1="170" x2="300" y2="170"/><line class="l" x1="40" y1="170" x2="40" y2="15"/>'
 '<text class="m" x="250" y="190">tempo</text><text class="m" x="10" y="12">nº de indivíduos</text>'
 f'<line class="a" x1="40" y1="{_YK}" x2="300" y2="{_YK}" stroke-dasharray="5 4"/><text class="m" x="150" y="{_YK-6}">capacidade de suporte</text>'
 f'<polyline class="bd" fill="none" stroke-width="2.5" points="{_J}"/><text class="t" x="70" y="40">J: potencial biótico</text>'
 f'<polyline class="ok" fill="none" stroke-width="2.5" points="{_S}"/><text class="t" x="165" y="150">S: crescimento real</text>'))

F["cadeia"] = ("CN", "Ecologia (cadeias, ciclos, impactos)", "## Ideia central", "Numa cadeia alimentar, a seta aponta para quem come. A cada nível, só cerca de 10% da energia passa adiante.", svg(320, 140,
 '<rect class="ok" x="5" y="50" width="62" height="36" rx="8" fill="none" stroke-width="2"/><text class="t" x="15" y="73">capim</text>'
 '<rect class="l" x="87" y="50" width="62" height="36" rx="8" fill="none"/><text class="t" x="94" y="73">gafanh.</text>'
 '<rect class="l" x="169" y="50" width="62" height="36" rx="8" fill="none"/><text class="t" x="181" y="73">sapo</text>'
 '<rect class="a" x="251" y="50" width="62" height="36" rx="8" fill="none" stroke-width="2"/><text class="t" x="260" y="73">cobra</text>'
 '<path class="l" d="M67 68h16M149 68h16M231 68h16"/><path class="af" d="M80 63l7 5-7 5zM162 63l7 5-7 5zM244 63l7 5-7 5z"/>'
 '<text class="m" x="5" y="110">produtor</text><text class="m" x="87" y="110">consumidor 1º</text><text class="m" x="190" y="110">2º</text><text class="m" x="260" y="110">3º</text>'
 '<text class="m" x="5" y="30">energia: 100%</text><text class="m" x="110" y="30">≈10%</text><text class="m" x="190" y="30">≈1%</text><text class="m" x="260" y="30">≈0,1%</text>'))

F["aquecimento"] = ("CN", "Matéria e suas transformações", "## Mudanças de estado", "Curva de aquecimento da água: nos patamares (fusão e ebulição) a temperatura não muda, porque o calor é usado para mudar de estado.", svg(320, 200,
 '<line class="l" x1="40" y1="175" x2="305" y2="175"/><line class="l" x1="40" y1="175" x2="40" y2="15"/>'
 '<text class="m" x="230" y="194">tempo (calor)</text><text class="m" x="8" y="12">temperatura</text>'
 '<path class="a" fill="none" stroke-width="2.5" d="M45 165L80 130H140L190 55H260L300 25"/>'
 '<text class="t" x="85" y="122">fusão: 0 °C</text><text class="t" x="185" y="74">ebulição: 100 °C</text>'
 '<text class="m" x="86" y="158">sólido</text><text class="m" x="168" y="112">líquido</text><text class="m" x="236" y="38">gás</text>'))

out = {k: {"svg": v[4], "leg": v[3]} for k, v in F.items()}
json.dump(out, open(os.path.join(AQUI, "figuras.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
mud = 0
for area in sorted({v[0] for v in F.values()}):
    arq = os.path.join(AQUI, f"conteudos-{area}.json")
    C = json.load(open(arq, encoding="utf-8"))
    for nome, (ar, cont, apos, _, _) in F.items():
        if ar != area:
            continue
        t = C[cont]["texto"]
        marca = f"[[fig:{nome}]]"
        if marca in t:
            continue
        ln = t.split("\n")
        assert apos in ln, (cont, apos)
        i = ln.index(apos) + 1
        while i < len(ln) and not ln[i].startswith("## "):
            i += 1
        ln.insert(i, marca)   # no fim da seção, antes do próximo título
        C[cont]["texto"] = "\n".join(ln)
        mud += 1
    json.dump(C, open(arq, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(F), "figuras;", mud, "marcadores novos nos textos")
