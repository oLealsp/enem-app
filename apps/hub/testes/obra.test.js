// Obra da semana (Início): andares por hábito feito, alvo pela frequência, semanas anteriores e revisão de domingo.
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");
const hab = (o) => L.cleanHabit(L.newHabit(Object.assign({ id: "h1", n: "Estudo", created: "2026-11-01" }, o)));

test("Obra: cada dia feito da semana (segunda a domingo) é um andar; o futuro fica de fora", () => {
  const h = hab({ log: { "2026-12-13": 1, "2026-12-14": 1, "2026-12-15": 1, "2026-12-16": 1 } });
  const p = L.placarSemana([h], "2026-12-16");
  assert.equal(p.ini, "2026-12-14");
  assert.equal(p.andares, 3, "domingo 13 é da semana anterior");
  assert.deepEqual(p.itens[0].dias, [true, true, true, null, null, null, null]);
  assert.equal(p.meta, 7);
});

test("Obra: alvo sai da frequência e andar a mais não conta", () => {
  const h = hab({ fn: 3, fp: 7, log: { "2026-12-14": 1, "2026-12-15": 1, "2026-12-16": 1, "2026-12-17": 1 } });
  assert.equal(L.alvoSemana(h), 3);
  const p = L.placarSemana([h], "2026-12-20");
  assert.equal(p.itens[0].feitos, 4); assert.equal(p.andares, 3); assert.equal(p.pct, 1);
});

test("Obra: hábito numérico conta com qualquer registro; de limite, só dentro do limite; pulado e arquivado não contam", () => {
  const n = hab({ type: "num", target: 60, log: { "2026-12-14": 15, "2026-12-15": 0, "2026-12-16": -1 } });
  const m = hab({ id: "h2", type: "num", tmode: "max", target: 30, log: { "2026-12-14": 20, "2026-12-15": 90 } });
  const a = hab({ id: "h3", arch: true, log: { "2026-12-14": 1 } });
  const p = L.placarSemana([n, m, a], "2026-12-16");
  assert.deepEqual(p.itens.map(i => i.feitos), [1, 1]);
  assert.equal(p.itens.length, 2);
});

test("Obra: semanas anteriores, da mais recente para trás", () => {
  const h = hab({ log: { "2026-12-08": 1, "2026-12-09": 1, "2026-12-01": 1 } });
  const s = L.semanasAntes([h], "2026-12-16", 3);
  assert.deepEqual(s.map(x => [x.ini, x.andares]), [["2026-12-07", 2], ["2026-11-30", 1], ["2026-11-23", 0]]);
});

test("Revisão de domingo: no domingo a semana atual, na segunda a anterior, nos outros dias nenhuma", () => {
  assert.equal(L.semanaParaRevisar("2026-12-20"), "2026-12-14");
  assert.equal(L.semanaParaRevisar("2026-12-21"), "2026-12-14");
  assert.equal(L.semanaParaRevisar("2026-12-17"), "");
});

test("Revisão de domingo: valida, junta pela semana (vale a mais recente) e o ajuste aparece na semana seguinte", () => {
  assert.equal(L.cleanSemana({ w: "x" }), null);
  const a = [{ w: "2026-12-14", ok: "a", trav: "", aj: "velho", andares: 5, meta: 35, u: 1 }];
  const b = [{ w: "2026-12-14", ok: "b", trav: "", aj: "novo", andares: 6, meta: 35, u: 2 }, { w: "2026-12-07", ok: "", trav: "", aj: "", andares: 1, meta: 35, u: 1 }];
  const j = L.juntaSemanas(a, b);
  assert.deepEqual(j.map(x => x.w), ["2026-12-07", "2026-12-14"]);
  assert.equal(j[1].aj, "novo");
  assert.equal(L.ajusteAtual(j, "2026-12-22").aj, "novo", "na semana seguinte");
  assert.equal(L.ajusteAtual(j, "2026-12-29"), null, "duas semanas depois sai");
});

test("Revisão de domingo: a sincronização junta as revisões dos dois aparelhos", () => {
  const A = L.clean(Object.assign(L.padrao(), { atualizado: 1, semanas: [{ w: "2026-12-07", ok: "x", trav: "", aj: "", andares: 1, meta: 7, u: 5 }] }));
  const B = L.clean(Object.assign(L.padrao(), { atualizado: 2, semanas: [{ w: "2026-12-14", ok: "y", trav: "", aj: "z", andares: 3, meta: 7, u: 6 }] }));
  assert.deepEqual(L.mesclar(A, B).semanas.map(x => x.w), ["2026-12-07", "2026-12-14"]);
  assert.deepEqual(L.clean(Object.assign(L.padrao(), {})).semanas, []);
});
