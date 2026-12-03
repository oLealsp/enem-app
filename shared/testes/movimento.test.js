// Partes puras das animações (shared/movimento.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../movimento.js");

test("contagem começa no valor antigo, desacelera e termina exatamente no novo", () => {
  assert.equal(M.passoContagem(100, 200, 0), 100);
  assert.equal(M.passoContagem(100, 200, 1), 200);
  assert.equal(M.passoContagem(100, 200, 2), 200, "não passa do fim");
  assert.ok(M.passoContagem(100, 200, 0.5) > 150, "anda mais rápido no começo");
  assert.equal(M.passoContagem(500, 300, 1), 300, "funciona descendo");
  assert.equal(M.fmtInteiro(1490), (1490).toLocaleString("pt-BR"));
});

test("vibração ligada por padrão; só desliga com '0'", () => {
  assert.equal(M.vibracaoLigada(null), true);
  assert.equal(M.vibracaoLigada("1"), true);
  assert.equal(M.vibracaoLigada("0"), false);
});

test("confete: quantidade, cores em rodízio e direções dentro dos limites", () => {
  const p = M.pecasConfete(12, ["a", "b", "c"], 7);
  assert.equal(p.length, 12);
  assert.deepEqual(p.slice(0, 4).map(x => x.cor), ["a", "b", "c", "a"]);
  assert.ok(p.every(x => Math.abs(x.dx) <= 180 && x.dy >= 120 && x.dy <= 440 && Math.abs(x.r) <= 360 && Math.abs(x.x) <= 40));
  assert.deepEqual(M.pecasConfete(5, ["a"], 7), M.pecasConfete(5, ["a"], 7), "mesma semente, mesmo confete");
});
