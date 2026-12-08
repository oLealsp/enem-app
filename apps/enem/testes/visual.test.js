// Testes dos visuais da Trilha (visual.js): texto com fração empilhada, desenhos e controles dos exploradores.
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../visual.js");
const E = require("../exercicios-logica.js");
require("../geradores-mt.js");
require("../geradores-cn.js");

test("fração empilhada no texto e escape de HTML", () => {
  const h = V.texto("x = ⟦3∕4⟧ <b>");
  assert.match(h, /<span class="fr"><span class="fr-n">3<\/span><span class="fr-d">4<\/span><\/span>/);
  assert.match(h, /&lt;b&gt;/);
  assert.equal(E.plano("⟦3∕4⟧ + ⟦6 + 8 − 3∕12⟧"), "3/4 + (6 + 8 − 3)/12");
  assert.equal(E.fr(-3, 4), "⟦−3∕4⟧");
});

test("todo tipo de desenho gera SVG ou tabela", () => {
  const ex = { reta: { t: "reta", min: -3, max: 3, pts: [{ x: 1, rot: "1" }], saltos: [{ de: 0, passo: 1, n: 2 }] }, mmc: { t: "mmc", a: 4, b: 6 }, barras: { t: "barras", fr: [[3, 4], [5, 4]] },
    pizza: { t: "pizza", n: 3, d: 8 }, conjuntos: { t: "conjuntos", x: "√2", em: "I" }, tabela: { t: "tabela", cab: ["a"], lin: [["⟦1∕2⟧"]] }, fatoracao: { t: "fatoracao", ns: [12, 18], mdc: true },
    conta: { t: "conta", op: "+", a: 478, b: 356, r: 834 }, venn: { t: "venn", a: 1, ab: 2, b: 3 }, grafico: { t: "grafico", tipo: "quad", a: 1, b: 0, c: -4 }, colunas: { t: "colunas", rot: ["a", "b"], val: [1, 2] },
    porcento: { t: "porcento", p: 35 }, ret: { t: "ret", w: 5, h: 3 }, tri: { t: "tri", a: 3, b: 4 }, circ: { t: "circ" }, caixa: { t: "caixa" }, trig: { t: "trig", A: 50, B: 70, ra: "50°", rb: "70°", rc: "x", la: "8", par: 0.4, rp: "DE" }, slots: { t: "slots", v: [10, 9, 8], tot: 720 }, urna: { t: "urna", bolas: [{ n: 3, cor: "a", rot: "azuis" }, { n: 2, cor: "b", rot: "verdes" }] }, dados: { t: "dados", marca: [[1, 6], [6, 1]], soma: true }, relogio: { t: "relogio", h: 3, m: 40, arco: true }, ciclo: { t: "ciclo", g: 135, rot: "3π/4" }, solido: { t: "solido", tipo: "cil", nivel: 0.5 }, fig: { t: "fig", forma: "trap", w: 10, h: 4, b: 6, lw: "10", lh: "4", lb: "6" }, tales: { t: "tales", s1: [2, 3, 4], r2: ["x", "6", "8"] }, angulo: { t: "angulo", tipo: "paralelas", a: 60, marcas: [{ pos: 1, rot: "60°" }, { pos: 7, rot: "x", cor: "b" }] },
    punnett: { t: "punnett", p1: "AaBb", p2: "aabb" }, piramide: { t: "piramide", niveis: [{ rot: "P", v: 100 }, { rot: "C", v: 10 }] }, ph: { t: "ph", v: 3 }, termo: { t: "termo", c: -10 },
    atomo: { t: "atomo", p: 17, n: 18, sim: "Cl" }, circuito: { t: "circuito", tipo: "serie", rs: [2, 3], u: 10 }, olho: { t: "olho", defeito: "miopia" }, onda: { t: "onda", n: 2 },
    forcas: { t: "forcas", fs: [{ v: 5, ang: 0 }, { v: 2, ang: 180 }] }, doacao: { t: "doacao", foco: "AB" }, fases: { t: "fases", camadas: [{ rot: "a", h: 1 }, { rot: "b", h: 1, graos: true }] },
    linha: { t: "linha", ev: [{ a: 1500, rot: "x" }, { a: 1822, rot: "y" }] } };
  for (const t of Object.keys(V.DESENHO)) {
    assert.ok(ex[t], "falta exemplo de " + t);
    const h = V.html(ex[t]);
    assert.ok(/<svg|<table/.test(h), t);
    assert.doesNotMatch(h, /NaN|undefined/, t);
  }
  for (const tipo of ["comp", "sup", "opv", "paralelas", "poligono"]) { const h = V.html({ t: "angulo", tipo, a: 35, n: 7, ra: "35°", rb: "x", marcas: [{ pos: 3, rot: "y" }] }); assert.match(h, /<svg/, tipo); assert.doesNotMatch(h, /NaN|undefined/, tipo); }
  assert.match(V.html(ex.fatoracao), /v-dest/, "MDC marca os primos que dividiram todos");
  assert.match(V.legenda(ex.mmc), /MMC\(4, 6\) = 12/);
  assert.match(V.legenda({ t: "punnett", p1: "Aa", p2: "Aa" }), /AA 1\/4 · Aa 2\/4 · aa 1\/4/);
  assert.match(V.legenda({ t: "termo", c: 100 }), /373 K = 212 °F/);
  assert.match(V.legenda({ t: "circuito", tipo: "paralelo", rs: [6, 3], u: 12 }), /Req = 2 Ω; i = U\/Req = 6 A/);
});

test("exploradores: controles mudam o desenho e a legenda, sem quebrar", () => {
  for (const [g, s] of Object.entries(V.EXPLORA)) {
    if (!/fatorar|mdc|nClassif|nRacIrr/.test(g)) assert.ok(E.GEN[g], "explorador de gerador inexistente: " + g);
    assert.ok(V.html(s).length > 100, g);
    for (const c of s.ctl || []) for (const v of [c.min, c.max]) {
      const o = V.atualizar(s, c.k, v);
      assert.doesNotMatch(V.desenho(o) + V.legenda(V.prepara(o)), /NaN|undefined|Infinity/, `${g}: ${c.k} = ${v}`);
    }
  }
  const m = V.atualizar(V.EXPLORA.mmc, "a", 5);
  assert.equal(m.a, 5); assert.equal(V.EXPLORA.mmc.a, 4, "não muda o original");
  assert.match(V.legenda(m), /MMC\(5, 6\) = 30/);
});
