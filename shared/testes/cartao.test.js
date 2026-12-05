// Testes do cartão de compartilhar (lógica pura; o desenho é testado no navegador).
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../cartao.js");

test("cartão: limita os números, normaliza as barras pela meta e cai na cor padrão", () => {
  const n = C.normalizar({ cor: "vermelho", titulo: "x".repeat(50), stats: [1, 2, 3, 4, 5].map(i => ({ k: "N" + i, v: i })), barras: { r: ["S", "T", "Q"], v: [10, 40, -5], meta: 30, marca: 1 }, selos: ["a", "", "b", "c"] });
  assert.equal(n.cor, "#D9B45A"); assert.equal(n.profunda, "#3A342A", "sem cor profunda, usa a neutra");
  assert.equal(C.normalizar({ profunda: "#14295F" }).profunda, "#14295F"); assert.equal(n.titulo.length, 30); assert.equal(n.stats.length, 4); assert.deepEqual(n.stats[0], { k: "N1", v: "1" });
  assert.deepEqual(n.barras.h, [0.25, 1, 0]); assert.equal(n.barras.meta, 0.75); assert.equal(n.barras.marca, 1);
  assert.deepEqual(n.selos, ["a", "b"]);
  const m = C.normalizar({ barras: { v: [0, 0], meta: 0 } });
  assert.deepEqual(m.barras.h, [0, 0], "semana zerada não divide por zero"); assert.equal(m.barras.marca, -1);
  assert.equal(C.normalizar(null).barras, null);
  assert.equal(C.nomeArquivo("treino", "semana", "2026-12-05"), "atlas-treino-semana-2026-12-05.png");
});
