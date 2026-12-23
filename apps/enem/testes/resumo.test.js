// Testes do resumo do estudo para o cartão de compartilhar (dados fictícios).
const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../resumo-logica.js");

test("cartão do estudo: minutos, questões, acerto, conteúdos finalizados e sequência", () => {
  const S = { tent: [{ q: "a", d: "2026-12-05", ok: true }, { q: "b", d: "2026-12-05", ok: true }, { q: "c", d: "2026-12-05", ok: false }, { q: "d", d: "2026-12-04", ok: true }, { q: "e", d: "2026-11-29", ok: false }],
    estudo: [{ data: "2026-12-05", min: 30 }, { data: "2026-12-03", min: 40 }],
    mapa: { "Probabilidade": { status: "Estudado", fim: "2026-12-05" }, "Funções": { status: "Em andamento", fim: "2026-12-05" }, "Juros": { status: "Consolidado", fim: "2026-12-01" } } };
  const d = R.resumoCartao(S, "2026-12-05", "dia", { focoMin: 5, minimoOk: true });
  assert.deepEqual(d.destaque, { v: "35", u: "min de estudo" }, "sessão em andamento conta");
  assert.deepEqual(d.stats.map(x => x.v), ["3", "67%", "1", "3 dias"]);
  assert.deepEqual(d.selos, ["Mínimo cumprido", ""]);

  assert.equal(d.barras.marca, 5); assert.equal(d.barras.v[3], 40); assert.equal(d.barras.v[5], 35);
  const s = R.resumoCartao(S, "2026-12-05", "semana");
  assert.deepEqual(s.stats.map(x => x.v), ["4", "75%", "2", "3/7"], "semana de seg 30/11 a dom 6/12");
  assert.deepEqual(s.destaque, { v: "70", u: "min de estudo" });
  const v = R.resumoCartao({ tent: [{ q: "a", d: "2026-12-05", ok: false }] }, "2026-12-05", "dia");
  assert.deepEqual(v.destaque, { v: "1", u: "questão" }); assert.equal(v.barras.titulo, "Questões na semana"); assert.equal(v.stats[1].v, "0%");
});

test("blocosDia: junta sessões e questões com menos de 1 hora entre elas; 1 hora ou mais abre outro bloco", () => {
  const D = "2026-12-23", t = (h, m) => new Date(2026, 11, 23, h, m || 0).getTime(), q = (h, m, d) => ({ q: "a", d: d || D, ts: t(h, m), ok: true });
  const b = (estudo, tent) => R.blocosDia({ estudo, tent }, D);
  assert.deepEqual(R.blocosDia({}, D), [], "estado vazio"); assert.deepEqual(b([], []), []);
  assert.deepEqual(b([{ data: D, min: 40, ts: t(8, 20), ini: t(7, 30), fim: t(8, 15) }]), [[t(7, 30), t(8, 15)]], "usa início e fim quando existem");
  assert.deepEqual(b([{ data: D, min: 40, ts: t(8, 20) }]), [[t(7, 40), t(8, 20)]], "sem início e fim, conta os minutos para trás");
  assert.deepEqual(b([{ data: D, min: 30, ts: t(8) }], [q(8, 59), q(9, 30)]), [[t(7, 30), t(9, 30)]], "encadeia as questões");
  assert.deepEqual(b([{ data: D, min: 30, ts: t(8) }], [q(9)]), [[t(7, 30), t(8)], [t(9), t(9)]], "1 hora exata separa");
  assert.deepEqual(b([{ data: D, min: 30, ts: t(21, 30) }, { data: D, min: 30, ts: t(8) }]), [[t(7, 30), t(8)], [t(21), t(21, 30)]], "fora de ordem");
  assert.deepEqual(b([{ data: D, min: 120, ts: t(10) }], [q(8, 30)]), [[t(8), t(10)]], "questão dentro da sessão não encurta o bloco");
});

test("blocosDia: ignora outro dia, sessão sem hora (formato antigo) e sem minutos, e não muda o estado", () => {
  const D = "2026-12-23", ts = new Date(2026, 11, 23, 8).getTime();
  const S = { estudo: [{ data: "2026-12-22", min: 30, ts }, { data: D, min: 30 }, { data: D, min: 0, ts }, { data: D, ts }], tent: [{ q: "a", d: "2026-12-22", ts, ok: true }, { q: "b", d: D, ok: true }] }, antes = JSON.stringify(S);
  assert.deepEqual(R.blocosDia(S, D), []); assert.equal(JSON.stringify(S), antes);
  const u = { estudo: [], tent: [{ d: D, ts }, { d: D, ts: ts + 60000 }] }, antesU = JSON.stringify(u);
  assert.deepEqual(R.blocosDia(u, D), [[ts, ts + 60000]]); assert.equal(JSON.stringify(u), antesU);
});
