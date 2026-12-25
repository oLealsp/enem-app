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

test("troca de aba: a tela entra pelo lado da aba tocada; primeira abertura e mesma aba, sem lado", () => {
  assert.equal(M.ladoDaAba(null, 2), 0); assert.equal(M.ladoDaAba(1, 1), 0); assert.equal(M.ladoDaAba(0, 3), 1); assert.equal(M.ladoDaAba(3, 0), -1); assert.equal(M.ladoDaAba(-1, 2), 0); assert.equal(M.ladoDaAba(2, -1), 0);
});
test("arrastar o card: toque trêmulo ou arrasto curto não responde nada; caminho longo ou gesto rápido responde", () => {
  for (const [dx, ms] of [[0, 200], [8, 5], [-30, 20], [39, 1], [90, 900], [-100, 2000]]) assert.equal(M.arrasto(dx, ms, 350), "", dx + " px em " + ms + " ms");
  assert.equal(M.arrasto(120, 900, 350), "dir"); assert.equal(M.arrasto(-120, 900, 350), "esq"); assert.equal(M.arrasto(60, 80, 350), "dir"); assert.equal(M.arrasto(-60, 80, 350), "esq"); assert.equal(M.arrasto(135, 900, 900), "dir");
  assert.equal(M.arrasto(60, 0, 350), "dir", "tempo zero não divide por zero");
});
test("puxar a folha: só fecha para baixo, com um quarto da altura ou um puxão rápido", () => {
  assert.equal(M.fechaFolha(-200, 100, 600), false); assert.equal(M.fechaFolha(0, 1, 600), false); assert.equal(M.fechaFolha(40, 10, 600), false); assert.equal(M.fechaFolha(100, 800, 600), false);
  assert.equal(M.fechaFolha(160, 900, 600), true); assert.equal(M.fechaFolha(60, 80, 600), true);
});
