// Duas abas da Trilha no mesmo aparelho (24/12/2026): junta3(base, memória, aparelho) soma o que cada aba fez e respeita o que foi
// apagado de propósito. As funções são recortadas do app.src.html, como em shared/testes/dados-preservados.test.js. Dados fictícios.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const SRC = fs.readFileSync(path.join(__dirname, "../fonte/app.src.html"), "utf8");
const pega = (de, ate) => { const i = SRC.indexOf(de), f = SRC.indexOf(ate, i); assert.ok(i >= 0 && f > i, "trecho não encontrado no app.src.html: " + de); return SRC.slice(i, f); };
const janela = { Listas: require("../listas-mt.js"), Exercicios: require("../exercicios-logica.js"), Estudo: require("../estudo-logica.js"), Redacao: require("../redacao-logica.js") };
const { novo, junta3 } = new Function("window", "Listas", "Exercicios", "INC", pega("const unir=", "async function sincronizar(") + "\n" + pega("function novo(){", "const INC=") + ";return {novo,junta3}")(janela, janela.Listas, janela.Exercicios, {});

const T0 = 1797000000000, copia = x => JSON.parse(JSON.stringify(x));
const t = (q, n, ok = true) => ({ q, d: "2026-12-24", ts: T0 + n, r: "A", ok, c: "", t: 30, m: "treino" });
const estado = x => Object.assign(novo(), x);
const muda = (b, f) => { const x = copia(b); f(x); return x; };
/* junta nos dois sentidos, confere que os originais ficam como estavam e que juntar de novo (com o resultado em qualquer lado) não muda nada */
const junta = (b, m, d) => { const antes = JSON.stringify([b, m, d]), j = junta3(b, m, d), fixo = copia(j);
  assert.equal(JSON.stringify([b, m, d]), antes, "não mexe nos originais");
  assert.deepEqual(junta3(b, copia(j), d), fixo, "juntar de novo com o aparelho"); assert.deepEqual(junta3(b, m, copia(j)), fixo, "juntar de novo com a memória"); assert.deepEqual(junta3(fixo, fixo, fixo), fixo);
  return fixo; };
const nosDois = (b, f, g, confere) => { const x = muda(b, f), y = muda(b, g); confere(junta(b, x, y), "memória e aparelho"); confere(junta(b, y, x), "aparelho e memória"); };

const BASE = () => estado({
  packIds: ["enem-2020"], tent: [t("q1", 1), t("q2", 2, false)], rev: { q1: { e: 1, p: "2026-12-27", lac: false }, q2: { e: 0, p: "2026-12-25", lac: true } }, fav: { q1: "2026-12-20" }, nota: { q1: "Nota" }, risc: { q1: ["B", "C"] }, motivo: { q2: "conta" },
  sims: [{ id: "sm1", ts: T0 + 5, n: 2, ok: 1, det: [["q1", "A", "", 30, 0]] }], rep: [{ q: "q1", tipo: "Outro", txt: "", d: "2026-12-20" }], estudo: [{ ts: T0 + 3, titulo: "Aula", min: 20 }], lac: [{ duvida: "Dúvida 1", status: "Aberta" }],
  mapa: { X: { status: "Em estudo", etapas: { texto: true }, resumo: "Resumo", perg: [{ id: "p1", q: "1?", a: "1", b: 0, ult: T0 }, { id: "p2", q: "2?", a: "2", b: 0, ult: T0 }], fotos: [{ id: "f1", ts: T0 }, { id: "f2", ts: T0 + 1 }], sab: { 0: T0 }, hab: { 0: { reg: [{ ts: T0, d: "2026-12-24", t: "d", n: 10, ok: 8 }] } } } },
  listas: { soma: { v: 1, r: { 1: { 0: [1, 1, T0], 1: [0, 1, T0 + 1] } }, s: [{ ts: T0 + 2, p: 4, n: 2, ok: 1, seg: 9 }] } }, red: { sort: { r2020: { n: 1, ts: T0 } }, atual: { t: "r2020", ts: T0 }, feitas: [{ t: "r2020", ts: T0 + 1 }], lidas: {} } });

test("junta3: só uma aba mudou, vale a que mudou; ninguém mudou, fica igual", () => {
  const b = BASE(), x = muda(b, s => { s.perfil = "Pessoa"; s.tent.push(t("q3", 9)); s.fav = {}; });
  assert.deepEqual(junta(b, b, b), b); assert.deepEqual(junta(b, x, b), x); assert.deepEqual(junta(b, b, x), x); assert.deepEqual(junta(b, x, copia(x)), x, "as duas fizeram o mesmo");
});

test("junta3: item acrescentado nas duas abas, nenhum some", () => {
  nosDois(BASE(), s => {
    s.tent.push(t("q3", 30)); s.rev.q3 = { e: 1, p: "2026-12-27" }; s.fav.q3 = "2026-12-24"; s.nota.q3 = "A"; s.risc.q3 = ["A"]; s.sims.push({ id: "smA", ts: T0 + 30 }); s.rep.push({ q: "q3", tipo: "Outro" }); s.estudo.push({ ts: T0 + 30, titulo: "A" }); s.lac.push({ duvida: "Da A", status: "Aberta" }); s.packIds.push("enem-2021"); s.plano[1] = "MT";
    const m = s.mapa.X; m.perg.push({ id: "pA", q: "A?", a: "A" }); m.fotos.push({ id: "fA", ts: T0 + 30 }); m.sab[1] = T0 + 30; m.hab[0].reg.push({ ts: T0 + 30, d: "2026-12-24", t: "b", n: 5, ok: 5 }); m.etapas.video = true; s.mapa.SoA = { status: "Em estudo" };
    s.listas.soma.r[1][2] = [1, 1, T0 + 30]; s.listas.soma.s.push({ ts: T0 + 31, p: 0, n: 1, ok: 1, seg: 3 }); s.red.feitas.push({ t: "r2019", ts: T0 + 30 }); s.red.sort.r2019 = { n: 1, ts: T0 + 29 };
  }, s => {
    s.tent.push(t("q4", 20)); s.rev.q4 = { e: 0, p: "2026-12-25" }; s.fav.q4 = "2026-12-24"; s.nota.q4 = "B"; s.risc.q4 = ["B"]; s.sims.push({ id: "smB", ts: T0 + 20 }); s.rep.push({ q: "q4", tipo: "Outro" }); s.estudo.push({ ts: T0 + 20, titulo: "B" }); s.lac.push({ duvida: "Da B", status: "Aberta" }); s.packIds.push("enem-2022"); s.plano[2] = "CN";
    const m = s.mapa.X; m.perg.push({ id: "pB", q: "B?", a: "B" }); m.fotos.push({ id: "fB", ts: T0 + 20 }); m.sab[2] = T0 + 20; m.hab[0].reg.push({ ts: T0 + 20, d: "2026-12-24", t: "b", n: 5, ok: 4 }); m.hab[1] = { reg: [] }; m.etapas.foto = true; s.mapa.SoB = { status: "Estudado" };
    s.listas.soma.r[1][3] = [0, 1, T0 + 20]; s.listas["papel:Y"] = { v: 1, r: { 1: { 0: [1, 1, 5] } }, s: [] }; s.red.feitas.push({ t: "r2018", ts: T0 + 20 }); s.red.lidas.stela = { p: 1, mx: 1, ts: T0 + 20 };
  }, (j, n) => {
    const tem = (l, k, v) => assert.deepEqual(l.map(x => k ? x[k] : x).sort(), v.slice().sort(), n), m = j.mapa.X;
    assert.deepEqual(j.tent.map(x => x.q), ["q1", "q2", "q4", "q3"], n + ": respostas na ordem do tempo"); assert.deepEqual(j.estudo.map(x => x.titulo), ["Aula", "B", "A"]); tem(j.sims, "id", ["sm1", "smA", "smB"]); tem(j.rep, "q", ["q1", "q3", "q4"]); tem(j.lac, "duvida", ["Dúvida 1", "Da A", "Da B"]); tem(j.packIds, "", ["enem-2020", "enem-2021", "enem-2022"]);
    for (const k of ["rev", "fav", "nota", "risc"]) for (const q of ["q1", "q3", "q4"]) assert.ok(j[k][q], n + ": " + k + " " + q);
    assert.deepEqual(j.plano, { 1: "MT", 2: "CN" }); tem(m.perg, "id", ["p1", "p2", "pA", "pB"]); tem(m.fotos, "id", ["f1", "f2", "fA", "fB"]); tem(Object.keys(m.sab), "", ["0", "1", "2"]); assert.equal(m.hab[0].reg.length, 3); assert.ok(m.hab[1]); assert.deepEqual(m.etapas, { texto: true, video: true, foto: true }); assert.ok(j.mapa.SoA && j.mapa.SoB);
    tem(Object.keys(j.listas.soma.r[1]), "", ["0", "1", "2", "3"]); assert.equal(j.listas.soma.s.length, 2); assert.ok(j.listas["papel:Y"]); tem(j.red.feitas, "t", ["r2020", "r2019", "r2018"]); assert.ok(j.red.sort.r2019 && j.red.lidas.stela);
  });
});

test("junta3: apagado em uma e intacto na outra continua apagado (e o que a outra acrescentou fica)", () => {
  nosDois(BASE(), s => { s.tent.shift(); delete s.fav.q1; delete s.nota.q1; delete s.rev.q1; delete s.motivo.q2; s.risc.q1 = ["C"]; s.lac = []; s.rep = []; s.packIds = []; s.mapa.X.perg.shift(); s.mapa.X.fotos.pop(); },
    s => { s.tent.push(t("q9", 50)); s.fav.q9 = "2026-12-24"; s.mapa.X.perg.push({ id: "p9", q: "9?", a: "9" }); s.mapa.X.fotos.push({ id: "f9", ts: T0 + 9 }); s.risc.q9 = ["A"]; s.perfil = "Outra"; },
    j => { assert.deepEqual(j.tent.map(x => x.q), ["q2", "q9"]); assert.deepEqual(j.fav, { q9: "2026-12-24" }); assert.deepEqual([j.nota, j.motivo, j.lac, j.rep, j.packIds], [{}, {}, [], [], []]); assert.deepEqual(Object.keys(j.rev), ["q2"]);
      assert.deepEqual(j.mapa.X.perg.map(x => x.id), ["p2", "p9"]); assert.deepEqual(j.mapa.X.fotos.map(x => x.id), ["f1", "f9"]); assert.deepEqual(j.risc, { q1: ["C"], q9: ["A"] }); assert.equal(j.perfil, "Outra"); });
});

test("junta3: apagado em uma e mudado na outra fica, com a mudança", () => {
  nosDois(BASE(), s => { s.mapa.X.perg.shift(); s.nota = {}; s.rev = {}; s.lac = []; delete s.mapa.X.hab; },
    s => { s.mapa.X.perg[0].b = 2; s.mapa.X.perg[0].ult = T0 + 99; s.nota.q1 = "Nota nova"; s.rev.q1 = { e: 2, p: "2026-12-31" }; s.lac[0].status = "Resolvida"; s.mapa.X.hab[0].reg.push({ ts: T0 + 7, d: "2026-12-24", t: "b", n: 5, ok: 5 }); },
    j => { assert.deepEqual(j.mapa.X.perg.map(x => [x.id, x.b]).sort(), [["p1", 2], ["p2", 0]]); assert.deepEqual(j.nota, { q1: "Nota nova" }); assert.deepEqual(j.rev, { q1: { e: 2, p: "2026-12-31" } }); assert.equal(j.lac[0].status, "Resolvida"); assert.equal(j.mapa.X.hab[0].reg.length, 2); });
});

test("junta3: zerar numa aba e responder uma questão nova na outra: só a resposta nova fica", () => {
  nosDois(BASE(), s => Object.assign(s, { tent: [], rev: {}, fav: {}, nota: {}, risc: {}, sims: [], rep: [] }), s => { s.tent.push(t("q7", 70)); s.rev.q7 = { e: 1, p: "2026-12-27" }; },
    (j, n) => { assert.deepEqual(j.tent, [t("q7", 70)], n); assert.deepEqual(j.rev, { q7: { e: 1, p: "2026-12-27" } }); assert.deepEqual([j.fav, j.nota, j.risc, j.sims, j.rep], [{}, {}, {}, [], []]); assert.deepEqual(j.mapa, BASE().mapa, "a Trilha não é zerada"); assert.deepEqual(j.listas, BASE().listas); });
});

test("junta3: listas, registro [acertou, vezes, quando] vale inteiro o mais novo", () => {
  nosDois(BASE(), s => { s.listas.soma.r[1][1] = [1, 2, T0 + 500]; s.listas.soma.r[1][0] = [0, 2, T0 + 100]; s.listas.soma.v = 2; s.listas.soma.r[2] = { 0: [1, 1, T0 + 600] }; }, s => { s.listas.soma.r[1][1] = [0, 3, T0 + 400]; s.listas.soma.r[1][5] = [1, 1, T0 + 401]; },
    j => { assert.deepEqual(j.listas.soma.r, { 1: { 0: [0, 2, T0 + 100], 1: [1, 2, T0 + 500], 5: [1, 1, T0 + 401] }, 2: { 0: [1, 1, T0 + 600] } }); assert.equal(j.listas.soma.v, 2); });
});

test("junta3: aula, tema atual, status, resumo, rascunho e revisão mudados nas duas", () => {
  const b = muda(BASE(), s => { s.mapa.X.aula = { p: 1, ab: { "0-0": 1 }, ts: T0 }; s.rasc = { X: "Rascunho" }; });
  nosDois(b, s => { Object.assign(s.mapa.X, { status: "Estudado", resumo: "Resumo bem maior", aula: { p: 2, ab: { "0-0": 1, "2-0": 1 }, alt: "C", ts: T0 + 10 } }); s.red.atual = { t: "r2015", ts: T0 + 10 }; s.rev.q1 = { e: 3, p: "2027-01-07" }; s.rasc.X = "Rascunho com mais texto"; s.nota.q1 = "Nota mais comprida"; },
    s => { Object.assign(s.mapa.X, { status: "Em revisão", resumo: "Curto.", aula: { p: 1, mx: 6, ab: { "0-0": 1, "5-1": 1 }, esc: 1, ts: T0 + 20 } }); s.red.atual = { t: "r2016", ts: T0 + 20 }; s.rev.q1 = { e: 0, p: "2026-12-25", lac: true }; s.rasc.X = "R"; s.nota.q1 = "N"; },
    (j, n) => { const m = j.mapa.X; assert.deepEqual(m.aula, { p: 1, mx: 6, ab: { "0-0": 1, "2-0": 1, "5-1": 1 }, alt: "C", esc: 1, ts: T0 + 20 }, n); assert.equal(m.status, "Em revisão"); assert.equal(m.resumo, "Resumo bem maior"); assert.deepEqual(j.red.atual, { t: "r2016", ts: T0 + 20 });
      assert.deepEqual(j.rev.q1, { e: 0, p: "2026-12-25", lac: true }, "a revisão mais próxima, inteira"); assert.equal(j.rasc.X, "Rascunho com mais texto"); assert.equal(j.nota.q1, "Nota mais comprida"); });
  // sab: o toque mais recente vale, também quando desmarcou (sinal negativo)
  nosDois(b, s => { s.mapa.X.sab[0] = -(T0 + 50); }, s => { s.mapa.X.sab[0] = T0 + 40; }, j => assert.equal(j.mapa.X.sab[0], -(T0 + 50)));
});

test("junta3: campo desconhecido, em qualquer nível, é preservado e juntado", () => {
  const b = Object.assign(BASE(), { futuro: { a: [1, { b: "ç" }], z: 0 } });
  nosDois(b, s => { s.futuro.novoA = [["x"]]; s.mapa.X.campoA = { k: 0 }; s.tent[0].extra = "A"; s.zeroA = 0; s.vazioA = ""; }, s => { s.futuro.novoB = false; s.mapa.X.campoB = null; s.outroB = { ts: 5 }; },
    j => { assert.deepEqual(j.futuro, { a: [1, { b: "ç" }], z: 0, novoA: [["x"]], novoB: false }); assert.deepEqual(j.mapa.X.campoA, { k: 0 }); assert.equal(j.mapa.X.campoB, null); assert.equal(j.tent[0].extra, "A"); assert.equal(j.zeroA, 0); assert.equal(j.vazioA, ""); assert.deepEqual(j.outroB, { ts: 5 }); });
});

test("junta3: exercício, lista e foco em andamento nas duas: cada aba segue com o seu, sem misturar", () => {
  const a = { exAt: { c: "X", i: 0, k: 2, l: [{ t: "num" }] }, lsAt: { id: "soma", v: 1, i: 3, res: { 0: 1 } }, foco: { ini: T0, min: 25, rot: "A" } }, d = { exAt: { c: "Y", i: 1, k: 0, l: [{ t: "alt" }] }, lsAt: { id: "sub", v: 2, i: 0, res: {} }, foco: { ini: T0 + 9, min: 30, rot: "B" } }, b = BASE();
  const x = Object.assign(copia(b), copia(a)), y = Object.assign(copia(b), copia(d)), j = junta(b, x, y), k = junta(b, y, x);
  for (const c of ["exAt", "lsAt", "foco"]) { assert.deepEqual(j[c], a[c], c); assert.deepEqual(k[c], d[c], c); }
  // terminado numa aba, parado na outra: não volta
  const com = Object.assign(copia(b), copia(a)); nosDois(com, s => { s.foco = null; s.exAt = null; s.estudo.push({ ts: T0 + 80, titulo: "Foco" }); }, s => { s.perfil = "Pessoa"; }, r => { assert.equal(r.foco, null); assert.equal(r.exAt, null); assert.equal(r.estudo.length, 2); assert.equal(r.perfil, "Pessoa"); });
});

test("junta3: foco terminado numa aba não volta porque a outra, parada, marcou que o mínimo foi cumprido", () => {
  const b = Object.assign(BASE(), { foco: { ini: T0, min: 25, rot: "Foco", pz: 0 } });
  nosDois(b, s => { s.foco = null; s.estudo.push({ ts: T0 + 80, titulo: "Foco", min: 20 }); }, s => { s.foco.avisou = 1; }, (j, n) => { assert.equal(j.foco, null, n + ": o foco já registrado voltou a contar"); assert.equal(j.estudo.length, 2); });
});

test("junta3: sem base (aba antiga, ou primeira vez) só soma: nada some de nenhum dos lados", () => {
  const cheio = BASE(), velho = muda(BASE(), s => { s.tent = [t("q8", 80)]; s.fav = { q8: "2026-12-24" }; s.mapa.X.perg.pop(); s.mapa.X.fotos = []; s.lac = []; s.estudo = []; s.listas = {}; s.sims = []; s.perfil = "Antiga"; });
  for (const b of [{}, null, undefined]) for (const [x, y] of [[cheio, velho], [velho, cheio]]) { const j = junta(b, x, y);
    assert.deepEqual(j.tent.map(z => z.q).sort(), ["q1", "q2", "q8"]); assert.deepEqual(Object.keys(j.fav).sort(), ["q1", "q8"]); assert.equal(j.mapa.X.perg.length, 2); assert.equal(j.mapa.X.fotos.length, 2); assert.equal(j.lac.length, 1); assert.equal(j.estudo.length, 1); assert.equal(j.sims.length, 1); assert.deepEqual(j.listas, cheio.listas); }
  const vazio = novo(); for (const [x, y] of [[cheio, vazio], [vazio, cheio]]) assert.deepEqual(junta({}, x, y), cheio, "aparelho recém-criado");
  const nomeado = Object.assign(BASE(), { perfil: "Pessoa" }); for (const [x, y] of [[nomeado, vazio], [vazio, nomeado]]) assert.equal(junta({}, x, y).perfil, "Pessoa", "o nome vazio de uma aba sem nada gravado não apaga o nome escrito na outra");
});

test("junta3: elementos repetidos numa lista não somem", () => {
  const r = { q: "q1", tipo: "Outro", txt: "", d: "2026-12-24" }, b = estado({ rep: [r], tent: [t("q1", 1), t("q1", 1)], risc: { q1: ["A", "A"] } });
  nosDois(b, s => { s.rep.push(copia(r)); }, s => { s.rep.push({ q: "q2", tipo: "Outro" }); s.tent.push(t("q2", 2)); s.risc.q1.push("B"); }, j => { assert.equal(j.rep.filter(x => x.q === "q1").length, 2); assert.equal(j.rep.length, 3); assert.equal(j.tent.length, 3); assert.deepEqual(j.risc.q1, ["A", "A", "B"]); });
  nosDois(b, s => { s.risc.q1 = ["A"]; }, s => { s.risc.q1.push("C"); }, j => assert.deepEqual(j.risc.q1, ["A", "C"], "tirar um dos repetidos tira só um"));
});

test("junta3: mil mudanças sorteadas nas duas abas: nada acrescentado some e nada apagado volta", () => {
  let x = 7; const rnd = n => (x = (x * 48271) % 2147483647) % n;
  for (let volta = 0; volta < 100; volta++) { const b = estado({ tent: Array.from({ length: 12 }, (_, i) => t("b" + i, i)), fav: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["b" + i, "2026-12-01"])) }), saiu = new Set(), entrou = [];
    const lado = n => muda(b, s => { for (let k = 0; k < 5; k++) { if (rnd(2)) { const q = n + k; s.tent.push(t(q, 100 + rnd(50))); s.fav[q] = "2026-12-24"; entrou.push(q); } else { const q = "b" + rnd(12); s.tent = s.tent.filter(z => z.q !== q); delete s.fav[q]; saiu.add(q); } } });
    const quer = (m, d) => { const j = junta(b, m, d), certo = [...Array.from({ length: 12 }, (_, i) => "b" + i).filter(q => !saiu.has(q)), ...entrou].sort(); assert.deepEqual(j.tent.map(z => z.q).sort(), certo); assert.deepEqual(Object.keys(j.fav).sort(), certo); assert.ok(j.tent.every((z, i) => !i || j.tent[i - 1].ts <= z.ts)); };
    const m = lado("m"), d = lado("d"); quer(m, d); quer(d, m); }
});

test("junta3: foco com o campo ausente ou nulo não dá erro nem ressuscita", () => {
  const f = { ini: T0, min: 25, rot: "Foco" }, com = Object.assign(BASE(), { foco: f }), sem = BASE(); delete sem.foco; const nulo = Object.assign(BASE(), { foco: null, perfil: "Pessoa" });
  for (const [x, y] of [[sem, nulo], [nulo, sem]]) for (const b of [com, sem, nulo, {}]) { const j = junta3(b, x, y); assert.ok(!j.foco, "sem foco dos dois lados"); assert.equal(j.tent.length, 2); }
  const mexeu = muda(com, s => { s.foco.pausa = T0 + 9; }); for (const fim of [sem, nulo]) for (const [x, y] of [[mexeu, fim], [fim, mexeu]]) assert.ok(!junta3(com, x, y).foco, "terminado numa aba e pausado na outra");
  const outro = Object.assign(BASE(), { foco: { ini: T0 + 500, min: 30, rot: "Novo" } }); for (const [x, y] of [[outro, nulo], [nulo, outro]]) assert.equal(junta3(com, x, y).foco.ini, T0 + 500, "foco novo, começado depois, fica");
});

test("junta3: dúvida resolvida em qualquer das abas continua resolvida, com ou sem base", () => {
  const b = BASE(), res = muda(b, s => { s.lac[0].status = "Resolvida"; s.lac[0].resolvida = "2026-12-24"; }), aberta = muda(b, s => { s.perfil = "Pessoa"; s.lac[0].nota = "x"; });
  for (const base of [b, {}, null]) for (const [x, y] of [[res, aberta], [aberta, res]]) { const j = junta(base, x, y); assert.equal(j.lac.length, 1); assert.deepEqual(j.lac[0], Object.assign({ nota: "x" }, res.lac[0])); }
});

test("junta3: etapas.texto e etapas.resumo (sim ou não) não seguem a regra do texto mais comprido", () => {
  const b = muda(BASE(), s => { s.mapa.X.etapas = { texto: true, resumo: true }; });
  nosDois(b, s => { s.mapa.X.etapas.texto = false; s.mapa.X.etapas.resumo = false; }, s => { s.mapa.X.etapas.video = true; }, j => assert.deepEqual(j.mapa.X.etapas, { texto: false, resumo: false, video: true }, "desmarcada numa aba fica desmarcada"));
  const sim = { mapa: { X: { etapas: { texto: true, resumo: true } } } }, nao = { mapa: { X: { etapas: { texto: false, resumo: false } } } }; for (const [x, y] of [[sim, nao], [nao, sim]]) assert.deepEqual(junta({}, x, y), x, "sem base, vale a desta aba, e não a palavra mais comprida");
  assert.equal(junta({}, { mapa: { X: { resumo: "Curto" } } }, { mapa: { X: { resumo: "Bem mais comprido" } } }).mapa.X.resumo, "Bem mais comprido", "o resumo escrito segue a regra");
});

test("junta3: pausas da aula (nt), resposta de antes (pre), card da pausa e tempo de revisão, nas duas abas", () => {
  const card = (k, n) => ({ id: "au-" + k, q: "?", a: "!", b: 0, due: "2026-12-26", ult: T0 + n });
  const b = muda(BASE(), s => { s.mapa.X.aula = { p: 0, ab: {}, ts: T0 }; s.cfg = { revMin: 15 }; });
  nosDois(b, s => { s.mapa.X.aula = { p: 1, ab: {}, nt: { "0-1": 3, "0-2": 1 }, pre: { q: "q1", r: "B" }, ts: T0 + 10 }; s.mapa.X.perg.push(card("0-2", 10)); s.cfg.revMin = 20; },
    s => { s.mapa.X.aula = { p: 2, ab: {}, nt: { "2-0": 2 }, ts: T0 + 20 }; s.mapa.X.perg.push(card("2-0", 20)); },
    (j, n) => { const m = j.mapa.X; assert.deepEqual(m.aula.nt, { "0-1": 3, "0-2": 1, "2-0": 2 }, n); assert.deepEqual(m.aula.pre, { q: "q1", r: "B" }, n); assert.deepEqual(m.perg.map(p => p.id).sort(), ["au-0-2", "au-2-0", "p1", "p2"], n); assert.equal(j.cfg.revMin, 20, n); });
});
