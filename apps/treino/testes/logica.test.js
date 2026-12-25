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

/* ---------- exercícios extras ---------- */
test("extras: validação guarda os três tipos e descarta só o que está quebrado", () => {
  const d = T.limparSessao({ extras: [
    { id: "ab1", q: "depois", k: "serie", ex: "abdominal", s: 3, v: 15 },
    { id: "al1", q: "antes", k: "guia", t: "Alongamento", it: [["crianca", 40], ["cobra", 30]] },
    { id: "rd1", q: "depois", k: "round", r: 2, len: 120, rest: 60 },
    { id: "ruim", k: "serie", ex: "<script>" }, { k: "round" }, { id: "g0", k: "guia", it: [] }] });
  assert.deepEqual(d.extras.map(x => x.id), ["ab1", "al1", "rd1"]);
  assert.deepEqual(d.extras[1].it, [["crianca", 40], ["cobra", 30]]);
  assert.equal(d.extras[0].q, "depois"); assert.equal(d.extras[1].q, "antes");
  assert.deepEqual(T.limparSessao(JSON.parse(JSON.stringify(d))), d, "validar de novo não muda nada");
  assert.equal("extras" in T.limparSessao({ sets: {} }), false, "sessão sem extras continua igual a antes");
  assert.equal(T.limparExtra({ id: "x1", k: "serie", ex: "flexao", s: 99, v: -3 }).s, 10, "séries entre 1 e 10");
});

test("extras: chaves das séries não colidem com as do plano e o número da série é lido certo", () => {
  const x = { id: "ab1", k: "serie", ex: "abdominal" };
  assert.equal(T.chaveSerieExtra(x, 0), "abdominal#xab1.0");
  assert.equal("abdominal#xab1.0".split("#")[0], "abdominal", "a evolução por exercício conta o extra");
  assert.equal(T.serieDaChave("abdominal#xab1.2"), 2); assert.equal(T.serieDaChave("flexao#1"), 1);
  assert.equal(T.chaveExtra("abdominal#xab1.2"), true); assert.equal(T.chaveExtra("abdominal#1"), false);
});

test("extras: tirar um extra apaga só o que foi anotado nele", () => {
  const d = { sets: { "abdominal#0": "12", "abdominal#xab1.0": "15", "abdominal#xab1.1": "14" }, done: { "abdominal#xab1.0": true, "abdominal#0": true },
    chk: { "b0#1": true, "xal1#0": true }, rounds: { "b2#0": true, "xrd1#0": true },
    extras: [{ id: "ab1", q: "depois", k: "serie", ex: "abdominal", s: 3, v: 15 }, { id: "al1", q: "antes", k: "guia", t: "", it: [["cobra", 30]] }, { id: "rd1", q: "depois", k: "round", r: 1, len: 120, rest: 60 }] };
  T.tirarExtra(d, "ab1");
  assert.deepEqual(d.sets, { "abdominal#0": "12" }); assert.deepEqual(d.done, { "abdominal#0": true });
  T.tirarExtra(d, "al1"); T.tirarExtra(d, "rd1");
  assert.deepEqual(d.chk, { "b0#1": true }); assert.deepEqual(d.rounds, { "b2#0": true }); assert.deepEqual(d.extras, []);
});

test("extras: numerosSessao conta as séries e os rounds extras no cartão", () => {
  const n = T.numerosSessao({ sets: { "flexao#0": "10", "abdominal#xab1.0": "15" }, done: { "flexao#0": true, "abdominal#xab1.0": true }, rounds: { "xrd1#0": true } }, {});
  assert.equal(n.series, 2); assert.equal(n.reps, 25); assert.equal(n.rounds, 1);
});

/* ---------- plano de 3 dias (25/12/2026) ---------- */
const antigo = () => T.limpar({ start: "2026-12-01", sessions: {
  1: { status: "completa", prova: { flexoes: "16" }, u: 1 }, 2: { status: "completa", u: 2 }, 6: { status: "parcial", notes: "Fisgada no abdômen, parei", u: 6 },
  8: { status: "completa", sets: { "flexao#0": "10", "flexao#1": "10" }, rpe: "9", u: 8 } } });
const comP3 = (S, dia) => { S.p3 = T.novoP3(S, dia); return S; };

test("plano de 3 dias: o que já foi feito fica igual e os novos continuam a numeração", () => {
  const S = comP3(antigo(), "2026-12-25"), l = T.montarPlano(S, "2026-12-25"), velhos = T.montarSlots("2026-12-01");
  assert.equal(S.p3.n0, 8);
  l.slice(0, 8).forEach((s, i) => { assert.equal(s.velho, true); assert.equal(s.iso, velhos[i].iso); assert.equal(s.type, velhos[i].type); });
  const nv = l.slice(8);
  assert.equal(nv.length, 36); assert.deepEqual(l.map(s => s.n), l.map((_, i) => i + 1), "numeração sem furo");
  assert.ok(nv.every(s => [1, 3, 5].includes(s.wd)), "só seg, qua e sex");
  assert.deepEqual(nv.slice(0, 4).map(s => s.type), ["A", "B", "C", "A"], "já tem prova: começa treinando");
  assert.deepEqual(nv.filter(s => s.type === "PROVA").map(s => s.k), [12, 24, 36]);
  assert.deepEqual([...new Set(nv.map(s => s.phase))], [1, 2, 3]);
});

test("plano de 3 dias: aparelho novo começa pela prova", () => {
  const S = comP3(T.limpar({ start: "2027-01-04" }), "2027-01-04"), l = T.montarPlano(S, "2027-01-04");
  assert.equal(l.length, 36); assert.equal(l[0].type, "PROVA"); assert.equal(l[0].iso, "2027-01-04"); assert.equal(l[1].type, "B");
});

test("plano de 3 dias: a fila anda pelo treino feito, e falta não abre furo", () => {
  const S = comP3(antigo(), "2026-12-25");
  assert.equal(T.montarPlano(S, "2027-01-08")[8].iso, "2027-01-08", "duas semanas parado: o mesmo treino, hoje");
  assert.equal(T.montarPlano(S, "2027-01-08")[8].type, "A");
  S.sessions[9] = { status: "completa", d: "2026-12-26", tp: "A" }; // sábado: fora dos dias marcados, vale igual
  const l = T.montarPlano(S, "2026-12-27");
  assert.equal(l[8].iso, "2026-12-26"); assert.equal(l[9].type, "B"); assert.equal(l[9].iso, "2026-12-28");
  S.sessions[9].d = "2026-12-27";
  assert.equal(T.montarPlano(S, "2026-12-27")[9].iso, "2026-12-30", "treinou no domingo: segunda é descanso");
  const antes = T.montarPlano(S, "2026-12-27")[8].type; S.p3.dias = [2, 4, 6];
  assert.equal(T.montarPlano(S, "2026-12-27")[8].type, antes, "mudar os dias não muda o treino feito");
  assert.ok(T.montarPlano(S, "2026-12-27").slice(9).every(s => [2, 4, 6].includes(s.wd)));
});

test("plano de 3 dias: depois dos 36 treinos o ciclo continua, e o plano nunca esconde um registro", () => {
  const S = comP3(T.limpar({ start: "2026-12-01" }), "2026-12-25");
  for (let i = 1; i <= 36; i++) S.sessions[i] = { status: "completa", d: "2026-12-25", tp: "A" };
  assert.equal(T.montarPlano(S, "2027-04-01").length, 48);
  const M = comP3(antigo(), "2026-12-25"); M.start = "2027-03-01"; // início mudado depois
  const l = T.montarPlano(M, "2026-12-25"); Object.keys(M.sessions).forEach(n => assert.ok(l.find(s => s.n === +n), "treino " + n));
  M.sessions[70] = { status: "completa", d: "2027-06-01", tp: "B" };
  assert.ok(T.montarPlano(M, "2027-06-02").find(s => s.n === 70));
});

test("treinos seguidos: até 4 dias entre um e outro", () => {
  const S = comP3(T.limpar({ start: "2026-12-01" }), "2026-12-01");
  ["2026-12-01", "2026-12-07", "2026-12-09", "2026-12-11", "2026-12-15"].forEach((d, i) => { S.sessions[i + 1] = { status: "completa", d, tp: "A" }; });
  const l = T.montarPlano(S, "2026-12-16");
  assert.equal(T.seguidos(l, S.sessions, "2026-12-16"), 4, "o furo de 6 dias corta");
  assert.equal(T.seguidos(l, S.sessions, "2026-12-20"), 0, "5 dias parado");
});

test("dor: lê a marca e a anotação, dura até 'Já passou' e troca os exercícios", () => {
  assert.equal(T.dorDe({ notes: "Fisgada no abdômen" }), "abdomen"); assert.equal(T.dorDe({ notes: "sem dor no joelho" }), "");
  assert.equal(T.dorDe({ notes: "Joelho bem" }), ""); assert.equal(T.dorDe({ dor: "nada", notes: "doeu o ombro ontem" }), "", "a marca vale mais que o texto");
  assert.equal(T.dorDe({ dor: "ombro" }), "ombro");
  const S = comP3(antigo(), "2026-12-25"), l = T.montarPlano(S, "2026-12-25");
  assert.deepEqual(T.doresAtivas(l, S.sessions, {}).map(x => [x.r, x.d]), [["abdomen", "2026-12-08"]]);
  assert.equal(T.doresAtivas(l, S.sessions, { abdomen: "2026-12-25" }).length, 0);
  S.sessions[9] = { status: "completa", d: "2026-12-28", tp: "A", dor: "abdomen" };
  assert.equal(T.doresAtivas(T.montarPlano(S, "2026-12-29"), S.sessions, { abdomen: "2026-12-25" }).length, 1, "voltou a doer depois");
  Object.keys(T.TROCA).forEach(r => Object.keys(T.TROCA[r]).forEach(e => { const x = T.semDor(e, [r]); assert.ok(x === "" || !(x in T.TROCA[r]), r + ": " + e + " → " + x); }));
  for (const a of Object.keys(T.TROCA)) for (const b of Object.keys(T.TROCA)) ["flexao", "agachamento", "remada_mochila", "elev_pernas"].forEach(e => { const x = T.semDor(e, [a, b]); assert.ok(x === "" || (!(x in T.TROCA[a]) && !(x in T.TROCA[b])), [a, b, e, x].join()); });
});

test("carga: sobe quando sobrou, mantém quando pesou, desce no limite", () => {
  const u = (v, rpe) => ({ ult: { v, rpe } });
  assert.equal(T.alvoSerie(u([10, 10], 8)).alvo, 11); assert.equal(T.alvoSerie(u([10, 10], 6)).alvo, 12);
  assert.equal(T.alvoSerie(u([10, 10], 9)).alvo, 10); assert.equal(T.alvoSerie(u([10, 10], 10)).alvo, 8);
  assert.equal(T.alvoSerie(Object.assign(u([40], 7), { seg: true })).alvo, 45, "segundos sobem de 5 em 5");
  const t = T.alvoSerie(Object.assign(u([15, 15], 7), { teto: 15 })); assert.equal(t.sobe, true); assert.equal(t.alvo, 15);
  assert.equal(T.alvoSerie({ base: 20, fase: 1 }).alvo, 12, "primeira vez: 60% da prova");
  assert.equal(T.alvoSerie({ base: 1, fase: 1 }).alvo, 5, "nunca abaixo do mínimo");
  const S = antigo(); assert.deepEqual(T.ultimaVez("flexao", S.sessions, 9).v, [10, 10]); assert.equal(T.ultimaVez("flexao", S.sessions, 8), null);
});

test("junção: o plano de 3 dias não some quando o outro aparelho tem a versão antiga", () => {
  const S = comP3(antigo(), "2026-12-25"); S.pu = 5; S.dorOk = { abdomen: "2026-12-26" };
  const V = antigo(); V.pu = 99;
  for (const m of [T.mesclar(S, V), T.mesclar(V, S)]) { const o = T.limpar(m); assert.equal(o.p3.n0, 8); assert.equal(o.dorOk.abdomen, "2026-12-26"); }
  const O = comP3(antigo(), "2026-12-26"); O.p3.n0 = 6; O.pu = 100; // o outro aparelho começou o plano sem os últimos treinos
  assert.equal(T.limpar(T.mesclar(S, O)).p3.n0, 8, "vale o que conhece mais treinos antigos");
});

test("aparelho com a versão antiga: o plano, a dor e o peso voltam, e o treino novo não vira treino antigo", () => {
  const S = comP3(antigo(), "2026-12-25"); S.sessions[9] = { status: "completa", d: "2026-12-26", tp: "A", dor: "nada", kg: { remada_mochila: "5" }, u: 9 }; S.dorOk = { abdomen: "2026-12-26" };
  const velha = JSON.parse(JSON.stringify(T.limpar(S))); delete velha.p3; delete velha.dorOk; ["d", "tp", "dor", "kg"].forEach(k => delete velha.sessions[9][k]);
  velha.sessions[9].notes = "escrito no aparelho antigo"; velha.sessions[9].u = 10; velha.pu = 50;
  for (const o of [T.daNuvem(S, velha), T.limpar(T.mesclar(S, velha)), T.limpar(T.mesclar(velha, S))]) {
    assert.equal(o.p3.n0, 8); assert.equal(o.sessions[9].tp, "A"); assert.equal(o.sessions[9].d, "2026-12-26"); assert.deepEqual(o.sessions[9].kg, { remada_mochila: "5" });
    assert.equal(o.sessions[9].notes, "escrito no aparelho antigo"); assert.equal(o.dorOk.abdomen, "2026-12-26");
  }
});
