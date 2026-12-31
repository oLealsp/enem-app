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

/* ---------- nada é fixo (31/12/2026): cochilos, horários da pessoa, itens próprios ---------- */
const S7 = { s: 7, a: "06:30" }, na = (f, m, id, mais) => Object.assign({ id: id || "n" + f, f, m, u: 1 }, mais);
const bc = (dia, h, cfg, m, outros) => C.bateria({ dias: Object.assign({ [D]: dia }, outros), cfg }, em(h, m));
const entreV = (x, a, b, msg) => assert.ok(x >= a && x <= b, msg + ": " + x);
const TURNO = { ac: "15:00", dm: "08:00", u: 1 };

test("sem cochilo nem ajuste, a bateria é a mesma de antes de 31/12/2026 (valores calculados na versão de 30/12/2026)", () => {
  for (const [dias, h, m, ex, d, v] of [
    [{}, 9, 0, null, D, .756410142], [{}, 3, 0, null, ONTEM, .281342491], [{ [D]: S7 }, 9, 0, null, D, .756410142],
    [{ [D]: { s: 4, a: "06:00", t: 90, c: { h: 10, v: 3 } } }, 10, 0, null, D, .252625181],
    [{ [ONTEM]: { s: 5, a: "08:00", t: 120, c: { h: 22, v: 2 } }, [D]: { s: 8.5, a: "07:15" } }, 18, 30, { estudo: 150, treino: true }, D, .382757991],
    [{ [ONTEM]: { s: 9, a: "09:00" } }, 1, 15, null, ONTEM, .37585589], [{ [D]: { s: 6, t: 45, c: { h: 12, v: 0 } } }, 16, 0, { estudo: 60 }, D, .539018433],
    [{ [ONTEM]: { s: 6, a: "07:00" }, "2026-12-25": { s: 8, a: "08:00", t: 30 } }, 14, 20, null, D, .599897378]]) for (const cfg of [undefined, null, {}, "x", { ac: "", dm: "", tela: true, u: 5 }, { ac: "xx", dm: 7, it: "x" }]) {
    const b = C.bateria({ dias, cfg }, em(h, m), ex), q = JSON.stringify([dias, h, m, cfg]); assert.equal(b.d, d, q); assert.ok(Math.abs(b.v - v) < 1e-8, q + " " + b.v); assert.deepEqual(b.coch, []);
  }
});

test("sugere: sem horários da pessoa, ou com os horários de sempre dos avisos, a resposta é a mesma", () => {
  for (let h = 0; h < 24; h += .25) for (const b of [.04, .3, .5, 1]) for (const f of [[], ["estudo"], ["estudo", "ingles", "treino"]]) {
    const x = { bat: b, h, dow: 3, ciclo: MT, feitos: f, diasTreino: [3] }, s = C.sugere(x);
    for (const mais of [{ dorme: null, acorda: null, hTreino: null, hEstudo: null }, { hTreino: 18, hEstudo: 8 }, { dorme: 23 }]) assert.deepEqual(C.sugere(Object.assign({}, x, mais)), s, JSON.stringify([h, b, f, mais]));
  }
});

test("cochilo: 30 min com a bateria em uns 37% devolvem uns 5%; 3 h, uns 33%; mais minutos nunca devolvem menos", () => {
  const dia = { s: 5, a: "06:30" }, g = m => bc(Object.assign({ n: [na(18, m)] }, dia), 18).coch[0].g, b0 = bc(dia, 18).v;
  entreV(b0, .34, .4, "bateria antes"); entreV(g(30), .04, .07, "30 min"); entreV(g(180), .29, .37, "3 h"); entreV(bc(Object.assign({ n: [na(18, 30)] }, dia), 18).v - b0, .04, .07, "e a bateria sobe o mesmo");
  let antes = 0; for (const m of [5, 10, 20, 30, 45, 60, 90, 120, 180, 300, 480]) { const x = g(m); assert.ok(x > antes, m + " min: " + x); antes = x; }
  perto(bc(Object.assign({ n: [na(14, 30)] }, dia), 13, null, 59).v, bc(dia, 13, null, 59).v, "um minuto antes de acordar dele, ainda não conta"); assert.ok(bc(Object.assign({ n: [na(14, 30)] }, dia), 14).v > bc(dia, 14).v + .03, "recarrega na hora em que terminou");
  assert.deepEqual([30, 90, 91, 180].map(C.nomeSono), ["cochilo", "cochilo", "sono extra", "sono extra"]);
});

test("cochilo: quantos houver, em qualquer ordem na lista; apagado, no futuro ou estragado não conta", () => {
  const n = [na(20, 20, "c"), na(13, 30, "a"), na(16, 60, "b")], b = bc(Object.assign({ n }, S7), 21);
  assert.deepEqual(b.coch.map(c => c.id), ["a", "b", "c"]); assert.ok(b.coch.every(c => c.g > 0)); perto(b.v, bc(Object.assign({ n: n.slice().reverse() }, S7), 21).v, "a ordem não importa");
  let antes = bc(S7, 21).v; for (let k = 1; k <= 3; k++) { const v = bc(Object.assign({ n: n.slice(0, k) }, S7), 21).v; assert.ok(v > antes, k + " cochilos"); antes = v; }
  const sem = bc(S7, 12).v; for (const l of [[na(18, 60)], [na(11, 60, "x", { x: 1 })], [null, "x", {}, { id: "a" }, { id: "a", f: "11", m: 30 }, { id: "a", f: 11, m: -5 }, { id: "a", f: NaN, m: 30 }], "x", {}, null]) { const r = bc(Object.assign({ n: l }, S7), 12); perto(r.v, sem, JSON.stringify(l)); assert.deepEqual(r.coch, []); }
  assert.equal(C.porque(bc(Object.assign({ n: [na(11, 30)] }, S7), 12)), "Dormiu 7h · cochilo de 30 min"); assert.equal(C.porque(bc(Object.assign({ n: [na(11, 180)] }, S7), 12)), "Dormiu 7h · sono extra de 3h");
  assert.equal(C.porque(bc(Object.assign({ n: [na(9, 20), na(11, 30)] }, S7), 12)), "Dormiu 7h · 2 cochilos, 50 min"); assert.equal(C.porque(bc(Object.assign({ t: 60, n: [na(9, 20), na(12, 120)] }, S7), 12)), "Dormiu 7h · sono extra, 2h20 · 1h de tela");
});

test("cochilo depois da meia-noite conta no dia que ainda está aberto; e o de ontem melhora um pouco hoje", () => {
  const ont = n => ({ [ONTEM]: { s: 6, a: "07:00", n } }), b = (dias, h, m) => C.bateria(cer(dias), em(h, m));
  const c = b(ont([na(24.5, 30)]), 1); assert.equal(c.d, ONTEM); assert.ok(c.v > b(ont([]), 1).v + .03); assert.equal(c.coch.length, 1); assert.equal(b(ont([na(24.5, 30)]), 0, 20).coch.length, 0, "00:20: ainda não acordou dele");
  const hoje = n => C.bateria(cer(Object.assign({ [D]: { s: 5, a: "06:30" } }, ont(n))), em(9)).v; assert.ok(hoje([na(18, 120)]) > hoje([]), "cochilo de ontem à tarde"); assert.deepEqual(C.bateria(cer(Object.assign({ [D]: S7 }, ont([na(18, 120)]))), em(9)).coch, [], "mas não aparece na lista de hoje");
});

test("sono em duas partes: a que terminou antes de acordar de vez soma na noite, sem número próprio", () => {
  const b = bc({ s: 3, a: "07:00", n: [na(2, 180)] }, 9); assert.equal(b.sono, 6); assert.equal(b.coch[0].g, null); perto(b.v, bc({ s: 6, a: "07:00" }, 9).v, "3 h + 3 h valem 6 h"); assert.equal(C.porque(b), "Dormiu 6h");
  const c = bc({ s: 3, a: "02:00", n: [na(7, 180)] }, 9); assert.equal(c.sono, 3); assert.ok(c.coch[0].g > .2, "a segunda parte como cochilo"); entreV(b.v - c.v, -.12, .12, "contar de um jeito ou do outro dá quase o mesmo");
  const d = bc({ s: 7, a: "09:00", n: [na(9.5, 180)] }, 10); assert.equal(d.sono, 7); assert.ok(d.coch[0].g < .06, "cochilo maior que o tempo acordado conta só o que cabe: " + d.coch[0].g);
});

test("cochilo e relato: antes de Acabada o relato manda; depois, o cochilo alivia", () => {
  const x = (h, n, v) => bc(Object.assign({ c: { h: 14, v: v == null ? 3 : v } }, S7, n ? { n } : {}), h).v;
  const antes = x(14, [na(13, 60)]) - x(14), depois = x(16, [na(16, 60)]) - x(16); assert.ok(antes > 0 && antes < .05, "cochilou, e mesmo assim disse Acabada: " + antes); assert.ok(depois > .1, "disse Acabada e foi cochilar: " + depois);
  for (const v of [0, 1, 2, 3]) for (const f of [10, 13.9, 14.5, 16, 19]) for (const m of [10, 30, 90, 180]) if (f <= 14 || f - m / 60 >= 14) for (const h of [19, 22]) assert.ok(x(h, [na(f, m)], v) >= x(h, null, v) - 1e-9, JSON.stringify([v, f, m, h]));
});

/* dia de gente: acorda, vive, cochila sem sobrepor. Sorteio com semente fixa, para o teste ser sempre o mesmo */
const sorte = semente => { let s = semente; return (a, b) => a + (b - a) * ((s = s * 16807 % 2147483647) / 2147483647); };
test("em 4 mil dias sorteados: de 0 a 1, mais sono nunca dá menos bateria e um cochilo nunca diminui", () => {
  const r = sorte(7), um = l => l[Math.floor(r(0, l.length))];
  const dia = () => { const a = r(5, 9), x = { s: Math.round(r(4, 9) * 2) / 2, a: C.hm(a), n: [] }; if (r(0, 1) < .4) x.t = um([30, 90, 240]); if (r(0, 1) < .6) x.c = { h: r(a + .2, 22), v: um([0, 1, 2, 3]) };
    for (let i = 0; i < 3; i++) { const m = um([10, 30, 60, 90, 180]), f = r(a + m / 60 + .1, 23), ini = f - m / 60; if (x.n.every(n => f <= n.f - n.m / 60 || ini >= n.f) && !(x.c && x.c.h > ini && x.c.h < f)) x.n.push(na(f, m, "n" + i)); } return x; };
  for (let i = 0; i < 4000; i++) {
    const dias = { [D]: dia(), [ONTEM]: dia() }, q = em(Math.floor(r(9, 24)), Math.floor(r(0, 60))), v = y => C.bateria(cer(y), q).v, b = v(dias), muda = f => { const y = JSON.parse(JSON.stringify(dias)); f(y); return v(y); }, qual = () => JSON.stringify([dias, q]);
    assert.ok(b > 0 && b <= 1, qual()); for (const d of [D, ONTEM]) { assert.ok(muda(y => { y[d].s += .5; }) >= b - 1e-9, "sono " + qual()); if (dias[d].n.length) assert.ok(muda(y => { y[d].n.pop(); }) <= b + 1e-9, "cochilo " + qual()); }
  }
});

test("bug: cochilos que se sobrepõem, ou o mesmo anotado nos dois aparelhos, não podem baixar a bateria nem contar em dobro", () => {
  const v = (n, c, h) => bc(Object.assign({ n }, S7, c ? { c } : {}), h || 16).v, G = na(15.5, 120, "a"), M = na(15, 60, "b"), D2 = na(15.5, 120, "c"), leve = { h: 12, v: 0 }, acab = { h: 12, v: 3 };
  const certo = [["1 h dentro de 2 h", v([G, M]), v([G])], ["o mesmo de 2 h, duas vezes, depois de Leve", v([G, D2], leve), v([G], leve)], ["o mesmo de 30 min, duas vezes, depois de Leve", v([na(15, 30, "a"), na(15, 30, "b")], leve), v([na(15, 30, "a")], leve)], ["o mesmo de 2 h, duas vezes, depois de Acabada", v([G, D2], acab), v([G], acab)]];
  assert.deepEqual(certo.filter(([, a, b]) => Math.abs(a - b) > .002).map(([n, a, b]) => n + ": " + (a * 100).toFixed(1) + "% com os dois, " + (b * 100).toFixed(1) + "% com um"), []);
  assert.ok(v([na(14, 60, "a"), na(14.5, 60, "b")]) >= v([na(14.5, 60, "b")]) - 1e-9, "metade por cima");
});

test("turno da noite: o dia vira no meio do sono da pessoa, a madrugada é o meio do dia e a cama vem de manhã", () => {
  const b = (dia, h) => C.bateria({ dias: { [D]: { s: 7, a: "15:00" } }, cfg: TURNO }, em(h, 0, dia)), s = (dia, h) => sug({ h, bat: b(dia, h).v, dorme: 8, acorda: 15, dow: 4 }).t;
  assert.deepEqual([[30, 16], [31, 0], [31, 7], [31, 9], [31, 10], [31, 13]].map(([d, h]) => b(d, h).d), [D, D, D, D, "2026-12-31", "2026-12-31"]); assert.equal(b(31, 3).h, 27);
  let antes = 2; for (const [d, h] of [[30, 16], [30, 23], [31, 0], [31, 4], [31, 7]]) { const v = b(d, h).v; assert.ok(v < antes, d + " " + h + "h"); antes = v; }
  for (const [d, h] of [[30, 16], [30, 23], [31, 0], [31, 3], [31, 6]]) assert.notEqual(s(d, h), "Cama", h + "h"); for (const h of [7.5, 8, 12]) assert.equal(sug({ h, dorme: 8, acorda: 15 }).t, "Cama", h + "h"); assert.notEqual(sug({ h: 15, dorme: 8, acorda: 15 }).t, "Cama");
  assert.deepEqual(C.palpite({}, D, TURNO), { s: 7, a: 15 }); assert.equal(C.palpite({ [ONTEM]: { s: 5, a: "13:00" } }, D, TURNO).s, 5, "sono anotado vale mais que a janela"); assert.equal(C.palpite({ [ONTEM]: { s: 5, a: "13:00" } }, D, TURNO).a, 15, "a hora que a pessoa disse vale mais que a média");
  const n = C.bateria({ dias: { [D]: { s: 7, a: "15:00", n: [na(27, 30)] } }, cfg: TURNO }, em(4, 0, 31)); assert.equal(n.d, D); assert.equal(n.coch.length, 1); assert.ok(n.v > b(31, 4).v, "cochilo às 3h no trabalho");
  const dep = C.bateria({ dias: { [D]: { s: 7, a: "15:00", t: 300 } }, cfg: TURNO }, em(16, 0, 31)), leve = C.bateria({ dias: { [D]: { s: 7, a: "15:00" } }, cfg: TURNO }, em(16, 0, 31)); assert.ok(dep.v <= leve.v && dep.d === "2026-12-31", "o dia anterior dele pesa no seguinte");
  const deita = dm => bc({ s: 3, a: "09:00" }, 9, { ac: "09:00", dm }, 0, { [ONTEM]: { s: 7, a: "09:00" } }).v; assert.ok(deita("01:00") < deita("22:00") - .01 && deita("04:00") < deita("01:00") - .01, "deitar depois da meia-noite é fim de ontem: quanto mais tarde, mais cansado chegou à cama");
});

test("horários da pessoa: quem dorme cedo recebe cama cedo; janela de sono entre 3 h e 10 h; treino e estudo seguem os avisos", () => {
  assert.equal(sug({ h: 20.5, dorme: 21, acorda: 5 }).t, "Cama"); assert.notEqual(sug({ h: 20.4, dorme: 21, acorda: 5 }).t, "Cama"); assert.notEqual(sug({ h: 5, dorme: 21, acorda: 5 }).t, "Cama"); assert.notEqual(sug({ h: 0, dorme: 2, acorda: 10 }).t, "Cama"); assert.equal(sug({ h: 1.5, dorme: 2, acorda: 10 }).t, "Cama");
  assert.deepEqual([["22:00", "05:00"], ["23:00", "23:30"], ["20:00", "12:00"], ["00:30", "07:15"]].map(([dm, ac]) => C.palpite({}, D, { dm, ac }).s), [7, 3, 10, 6.75]);
  assert.deepEqual([[undefined, 4.5], [{ ac: "05:00" }, 3], [{ ac: "00:30" }, 0], [{ ac: "15:00" }, 9.5], [{ ac: "" }, 4.5], [{ ac: "09:00" }, 4.5], [{ dm: "02:00" }, 4.5], [{ dm: "05:00", ac: "12:00" }, 6.5], [{ dm: "03:00", ac: "06:00" }, 4.25]].map(([c, v]) => C.virada(c)), [4.5, 3, 0, 9.5, 4.5, 4.5, 4.5, 6.5, 4.25]);
  const t = o => sug(Object.assign({ h: 7, feitos: ["estudo"] }, o)).t; assert.equal(t({ hTreino: 7 }), "Hora do treino"); assert.notEqual(t({ hTreino: 7, h: 18 }), "Hora do treino", "quem treina de manhã não é cobrado à noite"); assert.equal(t({ hTreino: 23, h: 0.5, dorme: 3, acorda: 11 }), "Hora do treino", "treino tarde passa da meia-noite");
  const m = sug({ h: 6.5, hTreino: 6.5, hEstudo: 8, ciclo: MT }); assert.equal(m.t, "Hora do treino"); assert.ok(m.s.startsWith("Primeiro o corpo")); assert.notEqual(sug({ h: 8, hTreino: 6.5, hEstudo: 8, ciclo: MT }).t, "Hora do treino", "na hora do estudo, o estudo"); assert.notEqual(sug({ h: 6.5, hTreino: 6.5, hEstudo: 8, feitos: ["treino"] }).t, "Hora do treino");
});

/* a folha diz "tudo opcional": com um só dos dois horários, o outro sai dele, com 7 h de sono no meio */
test("só um dos horários preenchido: o outro sai dele", () => {
  assert.deepEqual(C.horarios({ ac: "22:00" }), { ac: 22, dm: 15 }); assert.deepEqual(C.horarios({ dm: "05:00" }), { ac: 12, dm: 5 }); assert.deepEqual(C.horarios({}), { ac: null, dm: null });
  assert.notEqual(sug({ h: 22.5, dorme: C.horarios({ ac: "22:00" }).dm, acorda: 22 }).t, "Cama", "acorda às 22h e, meia hora depois, cama"); const v = (h, m) => C.bateria({ dias: { [ONTEM]: S7 }, cfg: { dm: "05:00" } }, em(h, m)); assert.ok(v(4, 31).v <= v(4, 29).v + .01, "dorme às 5h: às 4h31 a bateria pula de " + v(4, 29).v + " para " + v(4, 31).v);
});

test("itens próprios: gastam ou recarregam pela força e pelo tempo; apagado, sem minutos ou de outro id não conta", () => {
  const it = (t, f, x) => ({ it: [{ id: "k1", n: "Item fictício", t, f, x }] }), g = (cfg, i) => bc(Object.assign({ i }, S7), 14, cfg).v - bc(S7, 14).v;
  assert.deepEqual(C.FORCA.map(f => f[1]), [.025, .05, .09]); [0, 1, 2].forEach(f => { perto(g(it(1, f), { k1: 120 }), -2 * C.FORCA[f][1], "gasta, força " + f); perto(g(it(-1, f), { k1: 60 }), C.FORCA[f][1], "recarrega, força " + f); }); perto(g(it(1, 9), { k1: 60 }), -.05, "força que não existe vale a média");
  for (const [cfg, i] of [[it(1, 2, 1), { k1: 300 }], [it(1, 2), {}], [it(1, 2), { outro: 300 }], [it(1, 2), { k1: "x" }], [it(1, 2), null], [undefined, { k1: 300 }], [{ it: [null, "x", {}] }, { k1: 300 }]]) perto(g(cfg, i), 0, JSON.stringify([cfg, i]));
  assert.equal(bc(Object.assign({ i: { k1: 960 } }, S7), 14, it(-1, 2)).v, 1, "nunca passa de 100%"); entreV(bc(Object.assign({ i: { k1: 960 } }, S7), 14, it(1, 2)).v, 0, .05, "nem fica abaixo de 0");
});

test("tela à toa desligada: os minutos ficam guardados, não gastam nem aparecem; ligar de novo volta a contar", () => {
  const x = Object.assign({ t: 120 }, S7), off = bc(x, 14, { tela: false }), on = bc(x, 14, { tela: true }); perto(off.v, bc(S7, 14).v, "não gasta"); assert.equal(off.tela, 0); assert.equal(C.porque(off), "Dormiu 7h"); perto(on.v, off.v - .09, "ligada de novo");
  assert.equal(L.cleanCerebro({ dias: { [D]: x }, cfg: { tela: false, u: 5 } }).dias[D].t, 120);
});

test("dado estragado em cochilos, itens e horários: de 0 a 1, sem NaN e sem erro", () => {
  const ns = [undefined, "x", [na(0, 960)], [na(47.9, 960)], [na(12, 1e9)], [na(-5, 30)], [na(12, 30), na(12, 30), na(12, 30)], [null, { f: Infinity, m: 5 }]], is = [undefined, "x", [], { k1: 1e9 }, { k1: -1e9 }, { k1: NaN }], cfgs = [undefined, 5, [], TURNO, { ac: "00:00", dm: "00:00" }, { ac: "23:59" }, { dm: "99:99" }, { ac: 7, it: [{ id: "k1", t: "x", f: "y" }] }, { it: { a: 1 } }], cs = [undefined, { h: 11, v: 0 }, { h: "x", v: 3 }, { v: 1 }];
  for (const n of ns) for (const i of is) for (const cfg of cfgs) for (const c of cs) for (const h of [0, 7, 12, 23]) { const b = C.bateria({ dias: { [D]: { s: 6, n, i, c }, [ONTEM]: { n, i, c } }, cfg }, em(h, 30)), q = JSON.stringify([n, i, cfg, c, h]); assert.ok(b.v >= 0 && b.v <= 1, q + b.v); assert.ok(b.coch.every(k => k.g === null || (k.g >= 0 && k.g <= 1)), q); assert.ok(!/NaN|undefined/.test(C.porque(b)), q); }
});

test("quando: parte com avanço e sem data diz que falta a data, não que não começou", () => {
  assert.equal(C.quando(null, true), "sem data ainda"); assert.equal(C.quando(null, false), "ainda não começou"); assert.equal(C.quando(0, true), "hoje"); assert.equal(C.quando(3, true), "há 3 dias");
});

/* ---------- guardar e juntar o que é novo ---------- */
const NOVO = () => ({ dias: { [D]: { s: 7, a: "06:30", u: 50, n: [{ id: "a", f: 14, m: 30, u: 10 }, { id: "b", f: 24.5, m: 20, u: 50, x: 1 }], i: { k1: 60, k2: 0 } } }, cfg: { ac: "15:00", dm: "08:00", tela: false, u: 50, it: [{ id: "k1", n: "Item fictício", t: -1, f: 2, u: 20 }, { id: "k2", n: "Outro", t: 1, f: 0, u: 50, x: 1 }] } });

test("cleanCerebro: cochilos, itens e horários ficam como vieram, até o que uma versão mais nova acrescentar; só o item ruim sai", () => {
  assert.deepEqual(L.cleanCerebro(NOVO()), NOVO()); assert.deepEqual(L.clean(JSON.parse(JSON.stringify(L.clean({ v: 3, cerebro: NOVO() })))).cerebro, NOVO());
  const f = NOVO(); f.dias[D].n[0].lugar = "sofá"; f.cfg.novo = { z: 1 }; f.cfg.it[0].cor = "#fff"; assert.deepEqual(L.cleanCerebro(f), f);
  const lim = { dias: { [D]: { u: 1, n: [na(0, 1), na(47.9, 960, "z")], i: { a: 0, b: 1440 } } } }; assert.deepEqual(L.cleanCerebro(lim), lim, "os limites valem");
  const ruim = L.cleanCerebro({ dias: { [D]: { s: 7, u: 1, n: [na(14, 30, "bom"), na(48, 30), na(-1, 30), na(14, 0, "z"), na(14, 961, "y"), { id: "a b", f: 1, m: 1 }, { id: "constructor", f: 1, m: 1 }, { f: 1, m: 1 }, null, 5], i: JSON.parse('{"bom":30,"__proto__":5,"constructor":9,"neg":-1,"txt":"9","muito":1441}') } }, cfg: { ac: "25:00", dm: "8h", tela: "nao", it: [null, { n: "sem id" }, { id: "k9", n: 5, t: "x", f: 7 }], u: "x", novo: 1 } });
  assert.deepEqual(ruim, { dias: { [D]: { s: 7, u: 1, n: [na(14, 30, "bom")], i: { bom: 30 } } }, cfg: { novo: 1, u: 0, it: [{ id: "k9", n: "", t: 1, f: 1, u: 0 }] } });
  for (const c of [null, [], "x", 5, {}, { u: 9 }, { it: [] }]) assert.deepEqual(L.cleanCerebro({ dias: {}, cfg: c }), { dias: {} }, JSON.stringify(c)); assert.deepEqual(L.cleanCerebro({ dias: {}, cfg: { ac: "", u: 5 } }).cfg, { ac: "", u: 5 }, "apagar o horário também é uma escolha guardada");
});

test("dois aparelhos no mesmo dia: cochilos, minutos e itens diferentes se somam; o mesmo vale o mais recente", () => {
  const cel = { dias: { [D]: { s: 7, u: 10, n: [na(14, 30, "a")], i: { k1: 30, k2: 10 } } }, cfg: { ac: "07:00", u: 10, it: [{ id: "k1", n: "Item 1", t: 1, f: 1, u: 10 }] } };
  const tab = { dias: { [D]: { t: 60, u: 20, n: [na(18, 20, "b"), na(14, 45, "a", { u: 9 })], i: { k2: 90, k3: 5 } } }, cfg: { dm: "22:00", u: 20, it: [{ id: "k1", n: "Item 1 novo", t: 1, f: 2, u: 20 }, { id: "k2", n: "Item 2", t: -1, f: 0, u: 15 }] } }, antes = JSON.stringify([cel, tab]);
  const quer = { dias: { [D]: { s: 7, t: 60, u: 20, n: [na(14, 45, "a", { u: 9 }), na(18, 20, "b")], i: { k1: 30, k2: 90, k3: 5 } } }, cfg: { ac: "07:00", dm: "22:00", u: 20, it: [{ id: "k1", n: "Item 1 novo", t: 1, f: 2, u: 20 }, { id: "k2", n: "Item 2", t: -1, f: 0, u: 15 }] } };
  assert.deepEqual(L.juntaCerebro(cel, tab), quer); assert.deepEqual(L.juntaCerebro(tab, cel), quer, "a ordem não importa"); assert.deepEqual(L.juntaCerebro(quer, cel), quer, "juntar de novo não muda nem duplica"); assert.equal(JSON.stringify([cel, tab]), antes, "não muda os originais");
  for (const x of [undefined, {}, { dias: {} }, { dias: { [D]: { s: 5, u: 99 } } }]) for (const m of [L.juntaCerebro(NOVO(), x), L.juntaCerebro(x, NOVO())]) { assert.deepEqual(m.cfg, NOVO().cfg); assert.deepEqual(m.dias[D].n, NOVO().dias[D].n); assert.deepEqual(m.dias[D].i, NOVO().dias[D].i); }
});

test("cochilo ou item apagado não volta pelo aparelho que ainda o tem, nem quando o dia de lá é mais novo", () => {
  const cel = { dias: { [D]: { u: 30, n: [na(14, 30, "a", { u: 30, x: 1 })], i: { k1: 45 } } }, cfg: { u: 30, it: [{ id: "k1", n: "Item", t: 1, f: 1, u: 30, x: 1 }] } }, tab = { dias: { [D]: { s: 8, u: 99, n: [na(14, 30, "a", { u: 10 })] } }, cfg: { dm: "22:00", u: 99, it: [{ id: "k1", n: "Item", t: 1, f: 1, u: 10 }] } };
  for (const m of [L.juntaCerebro(cel, tab), L.juntaCerebro(tab, cel)]) { assert.equal(m.dias[D].n.length, 1); assert.equal(m.dias[D].n[0].x, 1); assert.deepEqual(C.itens(m.cfg), []); assert.equal(m.dias[D].i.k1, 45, "os minutos do item apagado ficam guardados"); assert.deepEqual(C.bateria(m, em(20)).coch, []); }
  const e = L.juntaIds([na(14, 30, "a", { u: 5 })], [na(14, 30, "a", { u: 5, x: 1 })]); assert.equal(e[0].x, 1, "na mesma hora, apagado vence"); assert.deepEqual(L.juntaIds(), []); assert.deepEqual(L.juntaIds(undefined, [na(1, 5, "a")]), [na(1, 5, "a")]);
});

/* como a versão de 30/12/2026 limpa e junta: guarda o campo que não conhece, mas no mesmo dia troca a lista inteira pela do mais recente */
const velhaJunta = (a, b) => { const o = Object.assign({}, b, a, { dias: {} }); new Set([...Object.keys(a.dias), ...Object.keys(b.dias)]).forEach(d => { const p = a.dias[d] || {}, q = b.dias[d] || {}; o.dias[d] = (q.u || 0) > (p.u || 0) ? Object.assign({}, p, q) : Object.assign({}, q, p); }); return JSON.parse(JSON.stringify(o)); };
test("aparelho com a versão antiga no meio: nada anotado no novo se perde e o apagado não volta", () => {
  const cel = { dias: { [D]: { s: 7, u: 50, n: [na(14, 30, "a", { u: 50, x: 1 }), na(17, 20, "b", { u: 50 })], i: { k1: 30 } } }, cfg: NOVO().cfg };
  for (const velho of [{ dias: { [D]: { s: 8, u: 99 } } }, { dias: { [D]: { s: 8, u: 99, n: [na(14, 30, "a", { u: 10 })], i: { k1: 5 } } }, cfg: { ac: "09:00", u: 1 } }, { dias: {} }]) for (const arq of [velhaJunta(velho, cel), velhaJunta(cel, velho)]) for (const m of [L.juntaCerebro(arq, cel), L.juntaCerebro(cel, arq)]) {
    assert.deepEqual(m.dias[D].n, cel.dias[D].n, JSON.stringify(arq)); assert.ok("k1" in m.dias[D].i); assert.deepEqual(m.cfg, cel.cfg); assert.equal(m.dias[D].s, velho.dias[D] ? 8 : 7, "e o sono corrigido lá vale");
  }
});

test("trocaCerebro: arquivo sem horários, ou sem dias, mantém o que já existe daquela parte", () => {
  const at = NOVO(), dias = { "2026-11-01": { s: 5, u: 3 } }, cfg = { ac: "09:00", u: 1 }; assert.deepEqual(L.trocaCerebro({ dias }, at), { dias, cfg: at.cfg }); assert.deepEqual(L.trocaCerebro({ dias: {}, cfg }, at), { dias: at.dias, cfg }); assert.deepEqual(L.trocaCerebro({ dias, cfg }, at), { dias, cfg }); assert.deepEqual(L.trocaCerebro(undefined, at), at); assert.deepEqual(at, NOVO());
});

test("apagado continua apagado: nem uma edição mais nova, feita em outro aparelho que ainda não sabia, traz o cochilo de volta", () => {
  const L = require("../logica.js"), a = [{ id: "k1", f: 15, m: 30, u: 10, x: 1 }], b = [{ id: "k1", f: 15, m: 60, u: 99 }];
  for (const r of [L.juntaIds(a, b), L.juntaIds(b, a)]) { assert.equal(r.length, 1); assert.equal(r[0].x, 1); } assert.equal(L.juntaIds([{ id: "k1", m: 30, u: 5 }], b)[0].m, 60, "sem apagar, vale o mais recente");
});

test("quem diz que acorda às 9h e um dia acorda às 6h anota em hoje, não por cima de ontem", () => {
  for (const cfg of [{ ac: "09:00" }, { dm: "02:00" }, { ac: "08:00", dm: "01:00" }]) assert.equal(C.bateria({ dias: { [ONTEM]: { s: 8, a: "09:00" } }, cfg }, em(6, 30)).d, D, JSON.stringify(cfg));
});
