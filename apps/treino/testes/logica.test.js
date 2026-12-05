// Testes da lógica do Treino. Rodar na raiz do repositório: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../logica.js");

test("12 semanas de seg a sex: 60 treinos, provas no 1º dia e nas sextas das semanas 4, 8 e 12", () => {
  const s = T.montarSlots("2026-12-01"); // terça
  assert.equal(s[0].iso, "2026-12-01"); assert.equal(s[0].type, "PROVA");
  assert.equal(s.length, 59, "começou na terça: a segunda da 1ª semana fica de fora");
  const provas = s.filter(x => x.type === "PROVA").map(x => x.week);
  assert.deepEqual(provas, [1, 4, 8, 12]);
  assert.ok(s.every(x => x.wd >= 1 && x.wd <= 5), "sem fim de semana");
  assert.deepEqual([...new Set(s.map(x => x.phase))], [1, 2, 3]);
});

test("início no sábado pula para segunda", () => {
  const s = T.montarSlots("2026-12-05");
  assert.equal(s[0].iso, "2026-12-07"); assert.equal(s.length, 60);
});

test("nível dos testes e categoria geral", () => {
  const f = T.TESTS[0];
  assert.equal(T.lvl(f, ""), null); assert.equal(T.lvl(f, 4), 0); assert.equal(T.lvl(f, 15), 2); assert.equal(T.lvl(f, 40), 4);
  assert.equal(T.lvl(T.TESTS[5], 10), 0, "cansaço 10 = Mosca"); assert.equal(T.lvl(T.TESTS[5], 3), 4);
  assert.equal(T.lvl(T.TESTS[4], "pés"), 3);
  assert.equal(T.provaCats({ flexoes: 15, agach: 30 }).geral, null, "menos de 4 testes não dá categoria geral");
  const c = T.provaCats({ flexoes: 15, agach: 30, mergulho: 12, prancha: 60 });
  assert.equal(c.forca, 2); assert.equal(c.geral, 2); assert.equal(T.CATS[c.geral], "Médio");
});

test("sequência: hoje sem treino não quebra; um dia sem treino quebra", () => {
  const s = T.montarSlots("2026-12-07");
  const ses = { 1: { status: "completa" }, 2: { status: "completa" }, 3: { status: "completa" } };
  assert.equal(T.sequencia(s, ses, "2026-12-10"), 3, "quinta, ainda sem treino");
  assert.equal(T.sequencia(s, ses, "2026-12-11"), 0, "sexta: a quinta passou em branco");
});

test("limpar aceita a exportação do artefato antigo e descarta lixo", () => {
  const o = T.limpar({ inicio: "2026-12-01", sessoes: { 1: { status: "completa", secs: 1800, sets: { "flexao#0": "12", x: "<b>" }, notas: "ok", energia: 7 }, 999: {}, abc: {} } });
  assert.equal(o.start, "2026-12-01");
  assert.deepEqual(Object.keys(o.sessions), ["1"]);
  assert.equal(o.sessions[1].notes, "ok"); assert.equal(o.sessions[1].energy, "7");
  assert.deepEqual(o.sessions[1].sets, { "flexao#0": "12" });
  assert.equal(T.limpar({ start: "2026-02-31" }).start, "", "data inválida");
  assert.equal(T.limpar({ tipo: "atlas-treino", dados: { start: "2026-12-07" } }).start, "2026-12-07", "arquivo exportado pelo app");
});

test("mesclar: cada treino pelo mais recente; conquistas somam", () => {
  const a = T.limpar({ start: "2026-12-01", pu: 5, badges: { primeiro: "2026-12-01" }, sessions: { 1: { status: "completa", u: 10 }, 2: { status: "parcial", u: 50 } }, atualizado: 50 });
  const b = T.limpar({ start: "2026-12-01", pu: 9, badges: { seq5: "2026-12-08" }, sessions: { 1: { status: "parcial", u: 5 }, 2: { status: "completa", u: 60 }, 3: { status: "completa", u: 70 } }, atualizado: 70 });
  const m = T.mesclar(a, b);
  assert.equal(m.sessions[1].status, "completa"); assert.equal(m.sessions[2].status, "completa"); assert.equal(m.sessions[3].status, "completa");
  assert.deepEqual(Object.keys(m.badges).sort(), ["primeiro", "seq5"]);
  assert.equal(m.atualizado, 70);
});

test("cartão do treino: dia e semana com minutos, séries, repetições (sem contar segundos), rounds e esforço", () => {
  const sl = T.montarSlots("2026-11-30");
  const ses = { 2: { sets: { "flexao#0": "12", "flexao#1": "10", "prancha#0": "40" }, done: { "flexao#0": true, "flexao#1": true }, rounds: { "b1#0": true, "b1#1": true }, secs: 1920, rpe: "8", status: "completa" },
    3: { sets: {}, done: { "agach#0": true }, rpe: "6", status: "parcial" } };
  const ex = { tipos: { BOXE: "Boxe técnico" }, unid: { prancha: "s" }, seq: 2 };
  const d = T.resumoCartao(sl, ses, 2, "dia", ex);
  assert.equal(d.titulo, "Boxe técnico"); assert.deepEqual(d.destaque, { v: "32", u: "min de treino" });
  assert.deepEqual(d.stats.map(x => x.v), ["3", "22", "2", "8/10"], "a prancha (segundos) não entra nas repetições");
  assert.deepEqual(d.selos, ["Treino completo", "2 treinos seguidos"]);
  assert.deepEqual(d.barras.v, [0, 32, 0, 0, 0]); assert.equal(d.barras.marca, 1);
  const s = T.resumoCartao(sl, ses, 3, "semana", ex);
  assert.equal(s.titulo, "Semana 1"); assert.deepEqual(s.destaque, { v: "1", u: "de 5 treinos" });
  assert.deepEqual(s.stats.map(x => x.v), ["32", "22", "2", "7,0"]);
  assert.equal(s.sub, "Fase 1 · 30 de novembro a 4 de dezembro");
  const z = T.resumoCartao(sl, {}, 4, "dia", ex);
  assert.deepEqual(z.destaque, { v: "0", u: "séries" }); assert.equal(z.stats[3].v, "–");
});

test("cartão do treino: no dia de prova mostra a categoria em vez de séries", () => {
  const sl = T.montarSlots("2026-11-30");
  const c = T.resumoCartao(sl, { 1: { prova: { flexoes: "20", agach: "35", mergulho: "12", prancha: "60", alcance: "canela", cansaco: "6" }, status: "completa", secs: 1500 } }, 1, "dia", {});
  assert.equal(c.titulo, "Categoria Médio"); assert.deepEqual(c.destaque, { v: "25", u: "min de prova" });
  assert.deepEqual(c.stats.map(x => x.k), ["Geral", "Força", "Flexibilidade", "Cardio"]); assert.equal(c.selos[0], "Prova concluída");
  assert.equal(T.resumoCartao(sl, {}, 1, "dia", {}).titulo, "Prova de nível", "sem resultados ainda");
});
