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
