// Cérebro do Início (30/12/2026): bateria, setores, sugestão e o que é guardado (dados fictícios).
// Só horas locais do aparelho, para passar em qualquer fuso. Rodar na raiz: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../cerebro-logica.js");
const L = require("../logica.js");

const D = "2026-12-30", ONTEM = "2026-12-29";                                          // quarta e terça
const em = (h, m, dia) => new Date(2026, 11, dia || 30, h, m || 0);
const cer = dias => ({ dias });
const bat = (dias, h, ex, m) => C.bateria(cer(dias), em(h, m), ex);
const perto = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, (msg || "") + " " + a + " x " + b);

/* ---------- bateria ---------- */
test("bateria: sem nenhum dado usa 7 h de sono e 6h30, e não diz que foi anotado", () => {
  for (const x of [undefined, null, {}, "x", [], { dias: null }, { dias: "x" }, { dias: {} }]) {
    const b = C.bateria(x, em(9)); assert.equal(b.sono, 7); assert.equal(b.acorda, 6.5); assert.equal(b.dito, false); assert.equal(b.d, D); assert.ok(b.v > .5 && b.v < 1, "manhã sem dado: " + b.v);
  }
  assert.equal(C.porque(bat({}, 9)), "Sono estimado em 7h");
});

test("bateria: sem anotação hoje, vale a média dos 7 dias anteriores (o oitavo não conta)", () => {
  const b = bat({ [ONTEM]: { s: 6, a: "07:00" }, "2026-12-23": { s: 8, a: "08:00" }, "2026-12-22": { s: 1, a: "03:00" } }, 9);
  assert.equal(b.sono, 7); assert.equal(b.acorda, 7.5); assert.equal(b.dito, false);
});

test("bateria: quem dormiu 4 h tem bem menos que quem dormiu 8 h, o dia inteiro", () => {
  for (const h of [7, 10, 14, 18, 22]) { const p = bat({ [D]: { s: 4, a: "06:30" } }, h).v, m = bat({ [D]: { s: 8, a: "06:30" } }, h).v; assert.ok(m - p > .1, h + "h: " + p + " x " + m); }
  let antes = -1; for (let s = 0; s <= 12; s += .5) { const v = C.carga(.3, s); assert.ok(v > antes, "mais sono, mais carga: " + s); antes = v; }
});

test("bateria: cai hora a hora ao longo do dia, e não cai antes de acordar", () => {
  let antes = 2; for (let h = 7; h < 24; h++) { const v = bat({ [D]: { s: 8, a: "06:30" } }, h).v; assert.ok(v < antes, h + "h"); antes = v; }
  perto(bat({ [D]: { s: 8, a: "09:00" } }, 6).v, bat({ [D]: { s: 8, a: "09:00" } }, 9).v, "ainda dormindo");
});

test("bateria: estudo, tela e treino gastam; estudo e tela, na proporção do tempo", () => {
  const S = { s: 8, a: "06:30" }, v = (t, ex) => bat({ [D]: Object.assign({}, S, t == null ? {} : { t }) }, 15, ex).v, b = v();
  perto(b - v(null, { estudo: 60 }), .035, "1 h de estudo"); perto(b - v(null, { estudo: 120 }), .07, "2 h de estudo");
  perto(b - v(60), .045, "1 h de tela"); perto(b - v(null, { treino: true }), .02, "treino"); perto(b - v(60, { estudo: 60, treino: true }), .1, "somam");
  perto(v(0, { estudo: 0, treino: false }), b, "zero não gasta");
  assert.equal(C.porque(bat({ [D]: { s: 6.5, a: "06:30", t: 90 } }, 15)), "Dormiu 6h30 · 1h30 de tela");
});

test("bateria: o relato Acabada puxa para baixo na hora e perde força; Leve puxa para cima; antes da hora dele não conta", () => {
  const S = { s: 8, a: "06:30" }, com = (v, h) => bat({ [D]: Object.assign({ c: { h: 12, v } }, S) }, h).v, sem = h => bat({ [D]: S }, h).v;
  perto(com(3, 12), sem(12) + .7 * (.18 - sem(12)), "vale 70% na hora");
  assert.ok(com(3, 12) < sem(12) - .2); assert.ok(com(0, 12) > sem(12));
  let antes = Infinity; for (const h of [12, 14, 17, 20, 23]) { const dif = sem(h) - com(3, h); assert.ok(dif > 0 && dif < antes, h + "h: ainda puxa, cada vez menos"); antes = dif; }
  assert.ok(antes < .1, "11 h depois quase não pesa: " + antes);
  perto(com(3, 11), sem(11), "antes do relato");
  const ordem = [0, 1, 2, 3].map(v => com(v, 12)); assert.deepEqual(ordem.slice().sort((a, b) => b - a), ordem, "Leve > Normal > Cansada > Acabada");
});

test("bateria: depois da meia-noite sem anotação ainda é ontem; 4h30 ou anotar hoje vira o dia", () => {
  const dias = { [ONTEM]: { s: 8, a: "07:00" } };
  const m = C.bateria(cer(dias), em(1, 0)); assert.equal(m.d, ONTEM); assert.equal(m.h, 25); assert.equal(m.dito, true);
  assert.ok(m.v < C.bateria(cer(dias), em(23, 59, 29)).v, "continua caindo na virada");
  assert.ok(C.bateria(cer(dias), em(23, 59, 29)).v - C.bateria(cer(dias), em(0, 0)).v < .01, "sem salto à meia-noite");
  assert.equal(C.bateria(cer(dias), em(4, 29)).d, ONTEM); assert.equal(C.bateria(cer(dias), em(4, 30)).d, D);
  assert.equal(C.bateria(cer(Object.assign({ [D]: { s: 4, a: "03:30" } }, dias)), em(4, 0)).d, D, "acordou às 3h30 e anotou");
  assert.equal(C.bateria(cer({}), new Date(2027, 0, 1, 1, 0)).d, "2026-12-31", "virada do ano");
  const r = C.bateria(cer({ [ONTEM]: { s: 8, a: "07:00", c: { h: 24.5, v: 3 } } }), em(1, 0)); assert.ok(r.v < m.v, "relato feito de madrugada (h 24,5) conta");
});

test("bateria: nunca passa de 0 a 1 nem vira NaN, com qualquer combinação e com dados estragados", () => {
  const ss = [undefined, 0, 3, 8, 24], as = [undefined, "00:00", "06:30", "23:59", "xx"], ts = [undefined, 0, 1440], cs = [undefined, { h: 0, v: 0 }, { h: 29.9, v: 3 }, { h: 10, v: 9 }, {}, "x"], exs = [undefined, null, {}, { estudo: 900, treino: true }, { estudo: NaN }];
  for (const s of ss) for (const a of as) for (const t of ts) for (const c of cs) for (const ex of exs) for (const h of [0, 4, 5, 12, 23]) {
    const b = C.bateria(cer({ [D]: { s, a, t, c }, [ONTEM]: { s, a, t, c } }), em(h, 59), ex);
    assert.ok(b.v >= 0 && b.v <= 1, JSON.stringify([s, a, t, c, ex, h, b.v])); assert.ok(Number.isFinite(b.sono) && Number.isFinite(b.acorda) && Number.isFinite(b.tela));
  }
  for (const lixo of [null, "x", 5, [], { s: "8", a: 7, t: "x" }, { s: NaN, t: Infinity }]) { const v = bat({ [D]: lixo, [ONTEM]: lixo }, 12).v; assert.ok(v >= 0 && v <= 1, JSON.stringify(lixo) + " " + v); }
});

test("horas e relógio por extenso", () => {
  assert.deepEqual([0, .5, 1, 1.5, 7, 7.25].map(C.horas), ["0 min", "30 min", "1h", "1h30", "7h", "7h15"]);
  assert.deepEqual([0, 6.5, 7.25, 23.75, 24].map(C.hm), ["00:00", "06:30", "07:15", "23:45", "00:00"]);
});

/* ---------- setores ---------- */
const NOMES = ["Matemática", "Linguagens", "Humanas", "Natureza", "Inglês", "Redação", "Corpo"];
const set = (dados, n) => C.setores(dados, D).find(x => x.n === n);
const SET = { MT: { pr: .4, cf: 20, ct: 80, an: 3, ult: D }, CN: { pr: 0, cf: 0, ct: 60, an: 0, ult: null }, RD: { cf: 2, ct: 10, pr: .2, ult: ONTEM } };

test("setores: sem nada, os sete vazios e sem erro", () => {
  for (const x of [undefined, null, {}, "x", { trilha: null, ingles: null, treino: null }, { trilha: {}, ingles: {}, treino: {}, habTreino: {} }, { trilha: { set: {}, areas: {} } }, { trilha: { set: { MT: null }, areas: { MT: "x" } }, ingles: { curso: null, days: null }, treino: { sessions: { 1: null } }, habTreino: null }]) {
    const s = C.setores(x, D); assert.deepEqual(s.map(y => y.n), NOMES); for (const y of s) { assert.equal(y.lv, 0, y.n); assert.equal(y.dias, null); assert.equal(y.fraco, false); assert.ok(y.txt && y.u && y.k); }
    assert.equal(C.total(s), 0);
  }
  assert.equal(set({}, "Matemática").txt, "Abra a Trilha uma vez para contar"); assert.equal(set({}, "Redação").txt, "Sem redação ainda"); assert.equal(set({}, "Redação").u, "../enem/#redacao");
});

test("setores: lê trilha.set; no resumo antigo, sem set, cai para trilha.areas", () => {
  const m = set({ trilha: { set: SET, areas: { MT: { cf: 1, ct: 80 } } } }, "Matemática"); assert.equal(m.lv, .4); assert.equal(m.txt, "20 de 80 conteúdos fechados, 3 em andamento"); assert.equal(m.dias, 0);
  assert.equal(set({ trilha: { set: SET } }, "Natureza").lv, 0); assert.equal(set({ trilha: { set: SET } }, "Redação").txt, "2 de 10 redações");
  const a = set({ trilha: { v: 1, em: 1, sims: 0, areas: { MT: { n: "Matemática", cf: 8, ct: 80 } } } }, "Matemática"); assert.equal(a.lv, .1); assert.equal(a.txt, "8 de 80 conteúdos fechados"); assert.equal(a.dias, null); assert.equal(a.fraco, false, "sem data não diz que enfraqueceu");
  const parte = { trilha: { set: { MT: SET.MT }, areas: { LC: { cf: 5, ct: 50 } } } }; assert.equal(set(parte, "Linguagens").lv, .1, "área que falta no set vem de areas");
  assert.equal(set({ trilha: L.lerResumo(JSON.stringify({ v: 1, em: 1, sims: 0, areas: {}, set: SET })) }, "Matemática").lv, .4, "passa pela leitura do resumo do ATLAS");
  assert.equal(set({ trilha: { set: { MT: { pr: 5, ct: 1 } } } }, "Matemática").lv, 1, "nunca passa de 100%");
});

test("setores: até 4 dias não enfraquece; depois cai devagar até 55% e nunca some", () => {
  const n = d => set({ trilha: { set: { MT: { pr: .8, ct: 80, cf: 64, ult: C.soma(D, -d) } } } }, "Matemática");
  for (const d of [0, 1, 4]) assert.equal(n(d).lv, .8, d + " dias");
  let antes = .8; for (const d of [5, 10, 30, 90, 200]) { const v = n(d).lv; assert.ok(v < antes && v >= .8 * .55, d + " dias: " + v); antes = v; }
  assert.ok(Math.abs(n(3000).lv - .44) < 1e-6, "piso de 55%"); assert.equal(n(3000).cheio, .8, "o que foi aprendido continua");
  assert.deepEqual([4, 10, 11].map(d => n(d).fraco), [false, false, true]); assert.equal(C.resta(null), 1);
  assert.equal(set({ trilha: { set: { MT: { pr: .8, ct: 80, ult: "2027-01-05" } } } }, "Matemática").dias, 0, "data adiante (fuso) conta como hoje");
  assert.equal(set({ trilha: { set: { MT: { pr: .8, ct: 80, ult: "ontem" } } } }, "Matemática").lv, .8, "data estragada não derruba");
  assert.deepEqual([null, 0, 1, 7].map(C.quando), ["ainda não começou", "hoje", "ontem", "há 7 dias"]);
});

test("setores: Inglês pelas aulas do bloco e pelo último dia com 5 minutos", () => {
  const aulas = {}; for (let i = 0; i < 5; i++) aulas["b1s1d" + i] = { fim: ONTEM }; aulas.aberta = { i: 3 };
  const s = set({ ingles: { curso: { aulas }, days: { [ONTEM]: { app: 300 }, [D]: { app: 299 }, "2027-01-02": { done: true } } } }, "Inglês");
  assert.equal(s.lv, .25); assert.equal(s.txt, "5 de 20 aulas do bloco"); assert.equal(s.dias, 1); assert.equal(s.app, "Inglês");
  for (let i = 0; i < 30; i++) aulas["x" + i] = { fim: D }; assert.equal(set({ ingles: { curso: { aulas } } }, "Inglês").lv, 1); assert.equal(set({ ingles: { curso: { aulas } } }, "Inglês").txt, "20 de 20 aulas do bloco");
});

test("setores: Corpo conta 4 semanas, parcial vale meio e o mesmo dia não conta duas vezes", () => {
  const u = (dia, h) => new Date(2026, 11, dia, h || 20).getTime();
  const s = set({ treino: { sessions: { 1: { status: "completa", u: u(30, 7) }, 2: { status: "parcial", u: u(28) }, 3: { status: "nao", u: u(27) }, 4: { status: "completa", u: u(2) }, 5: { status: "completa" } } }, habTreino: { [D]: 1, "2026-12-26": 1, "2026-12-25": -1, "2027-01-03": 1 } }, "Corpo");
  assert.equal(s.txt, "3 treinos em 4 semanas"); perto(s.lv, 2.5 / 16); assert.equal(s.dias, 0);
  assert.equal(set({ habTreino: { "2026-12-03": 1 } }, "Corpo").txt, "1 treino em 4 semanas", "27 dias atrás ainda entra");
  const v = set({ habTreino: { "2026-12-02": 1 } }, "Corpo"); assert.equal(v.txt, "0 treinos em 4 semanas"); assert.equal(v.lv, 0); assert.equal(v.dias, 28);
});

test("total é a média dos sete; a tinta exagera só o desenho", () => {
  perto(C.total(C.setores({ trilha: { set: { MT: { pr: .7, ct: 10, ult: D } } } }, D)), .1); assert.equal(C.total([]), 0);
  assert.equal(C.tinta(0), 0); assert.equal(C.tinta(1), 1); assert.ok(C.tinta(.1) > .1 && C.tinta(.1) < 1); assert.equal(C.tinta(-1), 0); assert.equal(C.tinta(9), 1);
});

/* ---------- a vez e a sugestão ---------- */
const MT = { a: "MT", n: "Matemática", c: "Razão e proporção", et: "aula completa" }, QUI = { a: "CN", n: "Química", c: "Estequiometria", et: "questões" };
const sug = o => C.sugere(Object.assign({ bat: .8, h: 9, dow: 3, ciclo: null, feitos: [], diasTreino: [1, 3, 5], evento: null }, o));

test("vez: matéria, disciplina de Natureza com o conteúdo, Redação sem conteúdo e sem roda", () => {
  assert.equal(C.vez(null), null); assert.deepEqual(C.vez(MT), { nome: "Matemática", cont: "Razão e proporção" }); assert.deepEqual(C.vez(QUI), { nome: "Química", cont: "Estequiometria" });
  assert.deepEqual(C.vez({ a: "RD", n: "Redação" }), { nome: "Redação", cont: "" }); assert.deepEqual(C.vez({ a: "MT", n: "Frações" }), { nome: "Matemática", cont: "Frações" }); assert.deepEqual(C.vez({ a: "CH" }), { nome: "Humanas", cont: "" });
});

test("sugere: cama de noite tarde, de madrugada e às 20h30 com bateria baixa", () => {
  for (const o of [{ h: 22.5 }, { h: 23.9 }, { h: 0 }, { h: 3.9 }, { h: 20.5, bat: .35 }]) { const s = sug(o); assert.equal(s.t, "Cama", JSON.stringify(o)); assert.equal(s.ac, "refoco"); assert.equal(s.u, undefined); }
  assert.notEqual(sug({ h: 22.4 }).t, "Cama"); assert.notEqual(sug({ h: 20.5, bat: .36 }).t, "Cama"); assert.notEqual(sug({ h: 20.4, bat: .3 }).t, "Cama"); assert.notEqual(sug({ h: 4 }).t, "Cama");
});

test("sugere: bateria muito baixa pede descanso antes de tudo", () => {
  const s = sug({ bat: .25, ciclo: MT, evento: { t: "Reunião", e: "10:00" } }); assert.equal(s.t, "Melhor descansar"); assert.equal(s.ac, "sos"); assert.notEqual(sug({ bat: .26 }).t, "Melhor descansar");
});

test("sugere: estudo primeiro, no tamanho da bateria, com a matéria da vez ou sem roda", () => {
  assert.deepEqual([.6, .59, .42, .41].map(b => sug({ bat: b, ciclo: MT }).t), ["Hora de foco total", "Dá para um bloco", "Dá para um bloco", "Um bloco curto"]);
  const s = sug({ ciclo: QUI }); assert.equal(s.s, "Química: Estequiometria"); assert.equal(s.b, "Estudar Química"); assert.equal(s.u, "../enem/#hoje"); assert.equal(s.k, "owl");
  assert.equal(sug({ bat: .3, ciclo: MT }).s, "25 min de Matemática: Razão e proporção"); assert.equal(sug({ bat: .3 }).s, "25 min e pausa.");
  for (const c of [null, undefined, {}, { n: "x" }]) { const x = sug({ ciclo: c }); assert.equal(x.b, "Abrir a Trilha"); assert.equal(x.s, "O ENEM vem primeiro"); }
  assert.equal(sug({ h: 18, feitos: ["cama", "ingles", "treino"], ciclo: MT }).b, "Estudar Matemática", "o resto feito não tira o estudo da frente");
});

test("sugere: compromisso em andamento aparece com a hora de fim, e o estudo vem depois", () => {
  const e = sug({ evento: { t: "Dentista", e: "10:00" }, ciclo: MT }); assert.equal(e.t, "Dentista"); assert.equal(e.s, "Até 10:00. Depois, a vez é de Matemática: Razão e proporção."); assert.equal(e.b, "Estudar Matemática");
  assert.equal(sug({ evento: { t: "Dentista" } }).s, "Depois, a Trilha."); assert.notEqual(sug({ evento: { t: "Dentista", e: "10:00" }, feitos: ["estudo"] }).t, "Dentista");
});

test("sugere: treino depois do estudo, só nos dias dele e das 15h às 21h30", () => {
  const t = o => sug(Object.assign({ h: 18, feitos: ["estudo"] }, o)); const s = t(); assert.equal(s.t, "Hora do treino"); assert.equal(s.u, "../treino/"); assert.equal(s.k, "glove");
  assert.ok(t({ bat: .3 }).s.includes("parcial"));
  for (const o of [{ dow: 2 }, { dow: 0 }, { h: 14.9 }, { h: 21.5 }, { feitos: ["estudo", "treino"] }, { diasTreino: [] }, { diasTreino: undefined }]) assert.notEqual(t(o).t, "Hora do treino", JSON.stringify(o));
  assert.equal(t({ h: 15 }).t, "Hora do treino"); assert.notEqual(t({ feitos: [] }).t, "Hora do treino", "sem estudo, o estudo vem antes");
});

test("sugere: depois do estudo e do treino, inglês; à noite, dia fechado; de dia, mais um bloco", () => {
  assert.equal(sug({ h: 18, feitos: ["estudo", "treino"] }).u, "../ingles/"); assert.equal(sug({ h: 10, feitos: ["estudo"] }).t, "Agora o inglês");
  const f = ["estudo", "treino", "ingles"], n = sug({ h: 21, feitos: f }); assert.equal(n.t, "Dia fechado"); assert.equal(n.ac, "refoco"); assert.ok(n.s.includes("livro")); assert.ok(sug({ h: 20, feitos: f.concat("leitura") }).s.includes("leitura feitos"));
  assert.equal(sug({ h: 19.9, feitos: f, ciclo: QUI }).t, "Mais um bloco, se quiser"); assert.equal(sug({ h: 16, feitos: f, ciclo: QUI }).s, "A próxima da roda é Química: Estequiometria."); assert.equal(sug({ h: 16, bat: .45, feitos: f }).t, "O principal já foi"); assert.ok(sug({ h: 16, feitos: f }).s.startsWith("Revisão"));
});

test("sugere: em qualquer hora, bateria e dia sai título, frase, botão e um destino que existe", () => {
  for (let h = 0; h < 24; h += .5) for (const b of [.04, .3, .5, 1]) for (const c of [null, MT, { a: "RD" }]) for (const f of [undefined, ["estudo"], ["estudo", "ingles", "treino"]]) for (const dow of [0, 3]) {
    const s = C.sugere({ bat: b, h, dow, ciclo: c, feitos: f, diasTreino: [3] }), q = JSON.stringify([h, b, c, f, dow, s]);
    assert.ok(s.t && s.s && s.b && s.k, q); assert.ok(!!s.u !== !!s.ac, q); assert.ok(!/undefined|null|NaN/.test(s.t + s.s + s.b), q); if (s.ac) assert.ok(["refoco", "sos"].includes(s.ac), q);
  }
});

/* ---------- o que é guardado ---------- */
const CHEIO = () => ({ dias: { [ONTEM]: { s: 7.5, a: "06:45", t: 90, c: { h: 21.5, v: 2 }, u: 1798500000000 }, [D]: { s: 4, u: 1798600000000 } } });

test("cleanCerebro: guarda o que é válido, inclusive zero, e descarta só o campo ruim", () => {
  assert.deepEqual(L.cleanCerebro(CHEIO()), CHEIO()); assert.deepEqual(L.cleanCerebro(L.cleanCerebro(CHEIO())), CHEIO());
  for (const x of [undefined, null, "x", 5, [], {}, { dias: null }, { dias: "x" }, { dias: [1, 2] }, { dias: { ontem: { s: 7 }, "2026-13-45x": { s: 7 }, [D]: null, [ONTEM]: "x" } }]) assert.deepEqual(L.cleanCerebro(x), { dias: {} }, JSON.stringify(x));
  assert.deepEqual(L.cleanCerebro({ dias: { [D]: { s: 0, a: "00:00", t: 0, c: { h: 0, v: 0 }, u: 1 } } }).dias[D], { s: 0, a: "00:00", t: 0, c: { h: 0, v: 0 }, u: 1 });
  assert.deepEqual(L.cleanCerebro({ dias: { [D]: { s: 25, a: "7h", t: 90, c: { h: 30, v: 1 } } } }).dias[D], { t: 90, u: 0 });
  assert.deepEqual(L.cleanCerebro({ dias: { [D]: { s: "8", a: "25h", t: -1, c: { h: 5, v: 4 }, u: 9 } } }), { dias: {} }); assert.deepEqual(L.cleanCerebro({ dias: { [D]: { s: 24, t: 1440, c: { h: 29.9, v: 3 }, u: 2 } } }).dias[D], { s: 24, t: 1440, c: { h: 29.9, v: 3 }, u: 2 }, "relato de madrugada (hora acima de 24)");
});

test("juntaCerebro: dia por dia, vale o mais recente, e o campo que só um tem não se perde", () => {
  const a = { dias: { [D]: { s: 6, a: "06:00", u: 10 }, "2026-12-01": { s: 8, u: 1 } } }, b = { dias: { [D]: { s: 7, t: 60, c: { h: 9, v: 1 }, u: 20 }, "2026-12-02": { t: 30, u: 2 } } }, antes = JSON.stringify([a, b]);
  const quer = { dias: { [D]: { s: 7, a: "06:00", t: 60, c: { h: 9, v: 1 }, u: 20 }, "2026-12-01": { s: 8, u: 1 }, "2026-12-02": { t: 30, u: 2 } } };
  assert.deepEqual(L.juntaCerebro(a, b), quer); assert.deepEqual(L.juntaCerebro(b, a), quer, "a ordem não importa"); assert.equal(JSON.stringify([a, b]), antes, "não muda os originais"); assert.deepEqual(L.juntaCerebro(quer, a), quer, "juntar de novo não muda");
  for (const x of [undefined, null, {}, "x", { dias: {} }]) { assert.deepEqual(L.juntaCerebro(CHEIO(), x), CHEIO()); assert.deepEqual(L.juntaCerebro(x, CHEIO()), CHEIO()); }
  assert.equal(L.juntaCerebro({ dias: { [D]: { s: 6, u: 5 } } }, { dias: { [D]: { s: 9, u: 5 } } }).dias[D].s, 6, "empate: vale o primeiro");
});

test("trocaCerebro: arquivo de antes do cérebro mantém o que já foi anotado; arquivo com cérebro vale", () => {
  for (const x of [undefined, null, {}, { dias: {} }, L.clean({ v: 3, tasks: [] }).cerebro]) assert.deepEqual(L.trocaCerebro(x, CHEIO()), CHEIO());
  const n = { dias: { "2026-11-01": { s: 5, u: 3 } } }; assert.deepEqual(L.trocaCerebro(n, CHEIO()), n); assert.deepEqual(L.trocaCerebro(undefined, undefined), { dias: {} });
});

test("mesclar dois aparelhos junta o cérebro nos dois sentidos, e um aparelho com a versão antiga não apaga", () => {
  const a = L.clean({ v: 3, atualizado: 10, cerebro: { dias: { [D]: { s: 6, u: 10 } } } }), b = L.clean({ v: 3, atualizado: 20, cerebro: { dias: { [D]: { t: 45, u: 20 }, [ONTEM]: { s: 8, u: 4 } } } });
  for (const m of [L.mesclar(a, b), L.mesclar(b, a)]) assert.deepEqual(m.cerebro, { dias: { [D]: { s: 6, t: 45, u: 20 }, [ONTEM]: { s: 8, u: 4 } } });
  const velho = L.clean({ v: 3, atualizado: 99 }); for (const x of [velho, Object.assign({}, velho, { cerebro: undefined })]) for (const m of [L.mesclar(a, x), L.mesclar(x, a)]) assert.deepEqual(m.cerebro, a.cerebro);
});

test("resumo da Trilha: ciclo, set e hoje passam; resumo antigo dá null, sem erro", () => {
  const r = L.lerResumo(JSON.stringify({ v: 1, em: 1, sims: 0, areas: {}, ciclo: QUI, set: SET, hoje: { d: D, b: [] } })); assert.deepEqual(r.ciclo, QUI); assert.deepEqual(r.set, SET); assert.equal(r.hoje.d, D);
  const v = L.lerResumo(JSON.stringify({ v: 1, em: 1, sims: 0, areas: {}, ciclo: "x", set: 5 })); assert.equal(v.ciclo, null); assert.equal(v.set, null); assert.equal(v.hoje, null);
});

test("cleanCerebro e juntaCerebro: campo de uma versão mais nova fica, na raiz e em cada dia", () => {
  const H = require("../logica.js"), novo = { dias: { "2026-12-30": { s: 7, u: 5, humor: "bom" } }, alvo: { s: 8 } }, velho = { dias: { "2026-12-30": { s: 6, u: 9 } } };
  assert.deepEqual(H.cleanCerebro(novo), novo);
  for (const m of [H.juntaCerebro(novo, velho), H.juntaCerebro(velho, novo)]) { assert.deepEqual(m.alvo, { s: 8 }); assert.deepEqual(m.dias["2026-12-30"], { s: 6, u: 9, humor: "bom" }); }
});
