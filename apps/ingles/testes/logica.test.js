// Testes da lógica do Inglês. Rodar na raiz do repositório: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../logica.js");

test("nível pelo número de unidades", () => {
  assert.equal(I.nivel(0), "A1"); assert.equal(I.nivel(8), "A2"); assert.equal(I.nivel(28), "B2"); assert.equal(I.nivel(50), "C1+");
  assert.equal(I.nivelLeitura(5), "A2"); assert.equal(I.nivelLeitura(25), "B2");
});

test("revisão espaçada: erro volta amanhã; acerto com certeza sobe 1, 3, 7, 14 e sai", () => {
  const S = I.padrao(), h = "2026-12-03";
  I.registrarResposta(S, { qid: "u1-0", tag: "unit", ok: false, conf: "c", hint: 0 }, h);
  assert.deepEqual(S.review[0], { q: "u1-0", box: 0, due: "2026-12-04", cw: true });
  assert.equal(S.qs["u1-0"].cw, 1, "erro com certeza fica marcado");
  const dias = [];
  for (let i = 0; i < 4; i++) { I.registrarResposta(S, { qid: "u1-0", tag: "rev", ok: true, conf: "c", hint: 0 }, h); if (S.review[0]) dias.push(S.review[0].due); }
  assert.deepEqual(dias, ["2026-12-06", "2026-12-10", "2026-12-17"]);
  assert.equal(S.review.length, 0, "sai da fila depois da 4ª");
  assert.deepEqual(S.cal.c, { ok: 4, n: 5 });
});

test("acerto no chute ou com dica é frágil e entra na revisão", () => {
  const S = I.padrao(), h = "2026-12-03";
  I.registrarResposta(S, { qid: "u2-1", tag: "unit", ok: true, conf: "g", hint: 0 }, h);
  assert.equal(S.qs["u2-1"].fr, 1); assert.equal(S.review[0].due, "2026-12-05");
  I.registrarResposta(S, { qid: "u2-2", tag: "unit", ok: true, conf: "c", hint: 1 }, h);
  assert.equal(S.cal.c.n, 0, "com dica não conta na calibração");
  assert.equal(I.pendentes(S, "2026-12-05").length, 2);
});

test("texto colado da IA: aceita com ```json e texto em volta; recusa formato errado", () => {
  const bom = { t: "Coffee", p: ["Para one.", "Para two."], g: [["bean", "grão"]], q: [["Why?", ["a", "b", "c"], 1, "Porque.", "Veja o 2º parágrafo."]] };
  const t = I.lerTextoGerado("Aqui está:\n```json\n" + JSON.stringify(bom) + "\n```\nBons estudos!", "eco", "B1", 123);
  assert.equal(t.id, "g123"); assert.equal(t.t, "Coffee"); assert.equal(t.lv, "B1"); assert.equal(t.q[0][2], 1); assert.ok(t.ai);
  assert.equal(I.lerTextoGerado("não sei", "eco", "B1"), null);
  assert.equal(I.lerTextoGerado(JSON.stringify(Object.assign({}, bom, { q: [["?", ["a", "b"], 5]] })), "eco", "B1"), null, "gabarito fora das opções");
});

test("limpar aceita o backup do app antigo e descarta lixo", () => {
  const o = I.limpar({ v: 2, updated: 50, qs: { "u1-0": { ok: 1, n: 2 }, x: "lixo" }, review: [{ q: "u1-0", due: "2026-12-04" }, { q: 3 }], days: { "2026-12-01": { app: 300, duo: 10, gem: 5, done: true }, ruim: {} } });
  assert.equal(o.atualizado, 50, "usa o updated antigo como atualizado");
  assert.deepEqual(Object.keys(o.qs), ["u1-0"]); assert.equal(o.review.length, 1);
  assert.deepEqual(Object.keys(o.days), ["2026-12-01"]);
  assert.equal(I.limpar({ tipo: "atlas-ingles", dados: { updated: 9 } }).atualizado, 9, "arquivo exportado pelo app");
});

test("mesclar: não perde minutos, questões, textos gerados nem avaliações", () => {
  const a = I.limpar({ atualizado: 10, days: { "2026-12-01": { app: 600, duo: 0, gem: 0 } }, qs: { "u1-0": { ok: 3, n: 4 } }, gen: [{ id: "g1", p: [], q: [] }], evals: [{ d: "2026-11-28", ok: 7, n: 10 }], units: { u1: { st: "done" } } });
  const b = I.limpar({ atualizado: 20, days: { "2026-12-01": { app: 120, duo: 10, gem: 0 }, "2026-12-02": { app: 60 } }, qs: { "u1-0": { ok: 1, n: 1 } }, gen: [{ id: "g2", p: [], q: [] }], evals: [{ d: "2026-12-05", ok: 8, n: 10 }], units: { u2: { st: "try" } } });
  const m = I.mesclar(a, b);
  assert.deepEqual(m.days["2026-12-01"], { app: 600, duo: 10, gem: 0, done: false });
  assert.ok(m.days["2026-12-02"]);
  assert.equal(m.qs["u1-0"].n, 4);
  assert.deepEqual(m.gen.map(t => t.id), ["g1", "g2"]);
  assert.equal(m.evals.length, 2);
  assert.deepEqual(Object.keys(m.units).sort(), ["u1", "u2"]);
  assert.equal(m.atualizado, 20);
});

test("cartão do inglês: minutos do dia (trilha + Duolingo + Gemini), dias seguidos e semana de segunda a domingo", () => {
  const S = { days: { "2026-12-03": { app: 600, duo: 10, gem: 0, done: true }, "2026-12-04": { app: 0, duo: 5, gem: 0 }, "2026-12-05": { app: 900, duo: 10, gem: 10, done: true } } };
  const d = I.resumoCartao(S, "2026-12-05", "dia", { nivel: "A2", sessao: "Gramática feita" });
  assert.equal(d.titulo, "Gramática feita"); assert.deepEqual(d.destaque, { v: "35", u: "de 30 min" });
  assert.deepEqual(d.stats.map(x => x.v), ["15 min", "10 min", "10 min", "A2"]);
  assert.deepEqual(d.selos, ["30 minutos fechados", "3 dias seguidos"]);
  assert.deepEqual(d.barras.v, [0, 0, 0, 20, 5, 35, 0]); assert.equal(d.barras.meta, 30); assert.equal(d.barras.marca, 5);
  const s = I.resumoCartao(S, "2026-12-05", "semana", { nivel: "A2" });
  assert.deepEqual(s.destaque, { v: "60", u: "min na semana" }); assert.deepEqual(s.stats.map(x => x.v), ["2", "3/7", "9 min", "A2"]);
  assert.equal(s.sub, "30 de novembro a 6 de dezembro");
  assert.equal(I.diasSeguidos(S.days, "2026-12-06"), 3, "hoje ainda vazio não quebra a sequência");
  assert.equal(I.resumoCartao({ days: {} }, "2026-12-05", "dia").titulo, "Inglês de hoje");
});

/* bug de 07/12/2026: a validação guardava só os últimos 150 dias de estudo */
test("limpar guarda o histórico de dias inteiro", () => {
  const days = {};
  for (let i = 0; i < 400; i++) { const d = new Date(2025, 0, 1 + i); days[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")] = { app: 600, done: true }; }
  const s = I.limpar({ days });
  assert.equal(Object.keys(s.days).length, 400);
  assert.ok(s.days["2025-01-01"].done, "o dia mais antigo continua");
});
