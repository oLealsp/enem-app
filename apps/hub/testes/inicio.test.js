// Início com ação da hora, sono em dois toques e hábitos preenchidos pelos apps (25/12/2026). Rodar na raiz: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");
const ms = (d, h) => { const [a, b, c] = d.split("-").map(Number), [x, y] = h.split(":").map(Number); return new Date(a, b - 1, c, x, y).getTime(); };
const SEG = "2026-12-28"; // segunda-feira
const acao = (h, feitos, o) => L.acaoDaHora(Object.assign({ agora: ms((o || {}).d || SEG, h), avisos: L.avisosPadrao(), feitos: feitos || [] }, o));

test("ação da hora: uma coisa só, na ordem das metas, e some quando foi feita", () => {
  assert.equal(acao("08:10").acao.id, "estudo"); assert.equal(acao("12:40").acao.id, "estudo", "o ENEM atrasado vem antes do almoço");
  assert.equal(acao("08:10", ["estudo"]).acao.id, "cama"); assert.equal(acao("18:10", ["estudo"]).acao.id, "treino");
  const tudo = L.avisosPadrao().l.map(a => a.id); assert.equal(acao("22:30", tudo).acao, null);
  assert.ok(acao("08:10").tambem.length <= 2 && acao("08:10").depois.length <= 3);
});

test("ação da hora: treino só nos dias do Treino e nunca tarde demais; sábado vale o horário livre", () => {
  assert.ok(!acao("18:10", ["estudo"], { treino: [2, 4] }).acao || acao("18:10", ["estudo"], { treino: [2, 4] }).acao.id !== "treino");
  assert.notEqual(acao("22:00", ["estudo"]).acao.id, "treino", "quatro horas depois, não propõe treinar");
  assert.equal(acao("09:10", [], { d: "2026-12-26" }).acao.id, "estudo", "sábado: estudo a partir do aviso de sábado");
  const av = L.avisosPadrao(); av.l.find(a => a.id === "estudo").on = false; assert.notEqual(acao("08:10", [], { avisos: av }).acao.id, "estudo", "aviso desligado não vira cobrança");
});

test("sono: dois toques, depois da meia-noite é a mesma noite, e desfazer não volta", () => {
  let l = L.deitar([], ms("2026-12-29", "00:30")); assert.equal(l[0].id, "s-2026-12-28"); assert.ok(L.dormindo(l, ms("2026-12-29", "06:00")));
  l = L.acordar(l, ms("2026-12-29", "07:00")); assert.equal(L.dormindo(l, ms("2026-12-29", "07:01")), null);
  const r = L.resumoSono(l, "2026-12-29"); assert.equal(r.n, 1); assert.equal(r.horas, 6.5); assert.equal(r.acorda, 420); assert.equal(L.horasTxt(r.horas), "6h30");
  assert.deepEqual(L.acordar([], ms(SEG, "07:00")), [], "acordar sem ter marcado não inventa noite");
  assert.equal(L.dormindo(L.deitar([], ms("2026-12-27", "23:00")), ms(SEG, "16:00")), null, "noite esquecida não fica aberta para sempre");
  const d = L.deitar([], ms(SEG, "23:00")), x = L.desfazSono(d, ms(SEG, "23:01"));
  assert.equal(L.dormindo(L.juntaSono(x, d), ms(SEG, "23:05")), null); assert.equal(L.dormindo(L.juntaSono(d, x), ms(SEG, "23:05")), null);
});

test("sono: noite escrita à mão, média e regularidade de 7 noites", () => {
  assert.equal(L.noiteManual("2026-12-29", "23:10", "06:40", 1).id, "s-2026-12-28"); assert.equal(L.noiteManual("2026-12-29", "01:00", "08:00", 1).id, "s-2026-12-28");
  assert.equal((n => (n.ate - n.de) / 36e5)(L.noiteManual("2026-12-29", "01:00", "08:00", 1)), 7); assert.equal(L.noiteManual("x", "1", "2", 1), null);
  let l = []; for (let i = 1; i <= 10; i++) l = L.juntaSono(l, [L.noiteManual("2026-12-" + (10 + i), "23:00", i % 2 ? "06:00" : "08:00", i)]);
  const r = L.resumoSono(l, "2026-12-20"); assert.equal(r.n, 7); assert.ok(r.varia > 55 && r.varia < 62); assert.ok(r.horas > 7.8 && r.horas < 8.2);
});

test("hábitos preenchidos pelos apps: marca hoje e ontem, respeita o que foi escrito ou apagado à mão", () => {
  const hs = { estudo: L.newHabit({ id: "e", type: "num", unit: "minutos", target: 60, created: "2026-12-01" }), treino: L.newHabit({ id: "t", created: "2026-12-01" }), ingles: L.newHabit({ id: "i", created: "2026-12-01" }) }, achar = id => hs[id];
  const D = { treino: { sessions: { 9: { status: "completa", d: "2026-12-27", u: 1 } } }, ingles: { days: { [SEG]: { app: 700 } } }, trilha: { hoje: { d: SEG, b: [[0, 30 * 6e4], [36e5, 36e5 + 15 * 6e4]] } } };
  assert.equal(L.preencherHabitos(D, SEG, achar), 3);
  assert.equal(hs.estudo.log[SEG], 45); assert.equal(hs.treino.log["2026-12-27"], 1); assert.equal(hs.treino.log[SEG], undefined); assert.equal(hs.ingles.log[SEG], 1);
  assert.equal(L.preencherHabitos(D, SEG, achar), 0, "de novo não muda nada");
  D.trilha.hoje.b.push([72e5, 72e5 + 10 * 6e4]); L.preencherHabitos(D, SEG, achar); assert.equal(hs.estudo.log[SEG], 55, "estudou mais: o valor automático sobe");
  hs.estudo.log[SEG] = 80; D.trilha.hoje.b.push([1e8, 1e8 + 90 * 6e4]); L.preencherHabitos(D, SEG, achar); assert.equal(hs.estudo.log[SEG], 80, "escrito à mão fica");
  delete hs.ingles.log[SEG]; L.preencherHabitos(D, SEG, achar); assert.equal(hs.ingles.log[SEG], undefined, "apagado à mão não volta");
  hs.treino.log["2026-12-27"] = -1; L.preencherHabitos(D, SEG, achar); assert.equal(hs.treino.log["2026-12-27"], -1, "dia pulado fica pulado");
  const folhas = L.newHabit({ id: "f", type: "num", unit: "folhas", created: "2026-12-01" }); L.preencherHabitos(D, SEG, id => (id === "estudo" ? folhas : null)); assert.deepEqual(folhas.log, {}, "não põe minutos em hábito de folhas");
});

test("semana fecha com 80% dos andares", () => {
  const h = L.newHabit({ id: "a", created: "2026-12-01" }), g = L.newHabit({ id: "b", created: "2026-12-01", fn: 3, fp: 7 }); // 7 + 3 = 10 andares
  for (let i = 0; i < 6; i++) h.log[L.addD(SEG, i)] = 1; g.log[SEG] = 1;
  let p = L.placarSemana([h, g], "2027-01-03"); assert.equal(p.meta, 10); assert.equal(p.basta, 8); assert.equal(p.fechou, false);
  g.log["2026-12-30"] = 1; p = L.placarSemana([h, g], "2027-01-03"); assert.equal(p.fechou, true); assert.equal(L.placarSemana([], SEG).fechou, false);
});

test("sincronização: sono, marcas automáticas e lote não somem com um aparelho de versão antiga", () => {
  const S = L.clean({ v: 3, atualizado: 5, habits: [{ id: "h", n: "Estudo", log: { [SEG]: 1 }, au: { [SEG]: 1 }, created: "2026-12-01" }], sono: L.deitar([], ms(SEG, "23:00")), avisos: Object.assign(L.avisosPadrao(), { u: 3, lote: false, lu: 3 }) });
  const V = JSON.parse(JSON.stringify(S)); delete V.sono; delete V.habits[0].au; delete V.avisos.lote; delete V.avisos.lu; V.atualizado = 9; V.nome = "novo";
  for (const o of [L.daNuvem(S, V), L.clean(L.mesclar(S, V)), L.clean(L.mesclar(V, S))]) { assert.equal(o.sono.length, 1); assert.deepEqual(o.habits[0].au, { [SEG]: 1 }); assert.equal(o.avisos.lote, false); assert.equal(o.nome, "novo"); }
  const A = L.clean({ v: 3, sono: L.acordar(S.sono, ms("2026-12-29", "07:00")) }); assert.ok(L.mesclar(S, A).sono[0].ate > 0 && L.mesclar(A, S).sono[0].ate > 0, "vale a noite mexida por último");
});
