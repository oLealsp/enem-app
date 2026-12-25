// Testes da lógica do hub. Rodar na raiz do repositório: node --test apps/hub/testes/
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");

const ev = o => L.newEvent(o, "2026-01-01");
const hab = o => L.newHabit(Object.assign({ created: "2026-01-01" }, o));

test("datas: somar dias atravessa mês e ano", () => {
  assert.equal(L.addD("2026-01-31", 1), "2026-02-01");
  assert.equal(L.addD("2026-12-31", 1), "2027-01-01");
  assert.equal(L.addD("2026-03-01", -1), "2026-02-28");
  assert.equal(L.daysIn("2028-02"), 29);
});

test("semana da revisão começa na segunda", () => {
  assert.equal(L.weekKey("2026-12-02"), "2026-11-30"); // quarta
  assert.equal(L.weekKey("2026-11-30"), "2026-11-30"); // segunda
  assert.equal(L.weekKey("2026-12-06"), "2026-11-30"); // domingo ainda é a mesma semana
});

test("agenda: repetições", () => {
  const sem = ev({ d: "2026-12-06", r: "weekly", days: [0] }); // domingos
  assert.ok(L.occurs(sem, "2026-12-13"));
  assert.ok(!L.occurs(sem, "2026-12-14"));
  assert.ok(!L.occurs(sem, "2026-11-29"), "não acontece antes de começar");
  const mes = ev({ d: "2026-12-20", r: "monthly" });
  assert.ok(L.occurs(mes, "2027-01-20"));
  assert.ok(!L.occurs(mes, "2027-01-21"));
  const uteis = ev({ d: "2026-12-01", r: "weekdays", until: "2026-12-31", skip: ["2026-12-25"] });
  assert.ok(L.occurs(uteis, "2026-12-04"));
  assert.ok(!L.occurs(uteis, "2026-12-05"), "sábado");
  assert.ok(!L.occurs(uteis, "2026-12-25"), "dia excluído");
  assert.ok(!L.occurs(uteis, "2027-01-04"), "depois do fim");
  const ano = ev({ d: "2026-03-10", r: "yearly" });
  assert.ok(L.occurs(ano, "2027-03-10"));
});

test("agenda: próximo compromisso ignora o que já acabou hoje", () => {
  const evs = [ev({ t: "cedo", d: "2026-12-01", h: "08:00", e: "09:00" }), ev({ t: "tarde", d: "2026-12-01", h: "15:00" }), ev({ t: "amanhã", d: "2026-12-02", h: "07:00" })];
  assert.equal(L.proximoEvento(evs, "2026-12-01", "10:00").e.t, "tarde");
  assert.equal(L.proximoEvento(evs, "2026-12-01", "16:00").e.t, "amanhã");
  assert.equal(L.proximoEvento([], "2026-12-01", "10:00"), null);
});

test("hábitos: sim/não, mensurável e dia pulado", () => {
  const b = hab({ log: { "2026-01-02": 1, "2026-01-03": -1 } });
  assert.ok(L.isDone(b, "2026-01-02"));
  assert.ok(!L.isDone(b, "2026-01-03"));
  assert.equal(L.dayVal(b, "2026-01-03"), null);
  const n = hab({ type: "num", target: 60, log: { "2026-01-02": 30, "2026-01-03": 90 } });
  assert.equal(L.dayVal(n, "2026-01-02"), 0.5);
  assert.ok(!L.isDone(n, "2026-01-02"));
  assert.ok(L.isDone(n, "2026-01-03"));
  const max = hab({ type: "num", target: 2, tmode: "max", log: { "2026-01-02": 1, "2026-01-03": 3 } });
  assert.ok(L.isDone(max, "2026-01-02"));
  assert.ok(!L.isDone(max, "2026-01-03"));
});

test("hábitos: estabilidade sobe quando faz e desce devagar", () => {
  const log = {}; for (let i = 0; i < 30; i++) log[L.addD("2026-01-01", i)] = 1;
  const h = hab({ log });
  const sc = L.calcScores(h, "2026-02-15");
  assert.ok(sc["2026-01-30"] > sc["2026-01-10"], "sobe enquanto faz");
  assert.ok(sc["2026-02-15"] < sc["2026-01-30"], "cai quando para");
  assert.ok(sc["2026-01-31"] > sc["2026-01-30"] * 0.9, "um dia ruim não derruba tudo");
  assert.equal(L.scoreAt(sc, "2025-12-01"), 0);
  assert.equal(L.scoreAt(sc, "2026-03-01"), sc["2026-02-15"]);
});

test("hábitos: sequências não quebram em dia pulado", () => {
  const h = hab({ log: { "2026-01-01": 1, "2026-01-02": 1, "2026-01-03": -1, "2026-01-04": 1, "2026-01-06": 1 } });
  const st = L.streaks(h, "2026-01-07");
  assert.equal(st[0].n, 3);
  assert.equal(st[0].s, "2026-01-01");
  assert.equal(st[0].e, "2026-01-04");
  assert.equal(st[1].n, 1);
});

test("hábitos: total do mês soma histórico importado e marcações", () => {
  const h = hab({ type: "num", target: 10, hist: { "2026-01": 100 }, log: { "2026-01-20": 15, "2026-02-01": 5 } });
  assert.equal(L.monthVal(h, "2026-01"), 115);
  assert.equal(L.totalVal(h), 120);
  assert.equal(L.freqTxt(L.newHabit({ fn: 3, fp: 7 })), "3 vezes por semana");
});

test("validação: estado inválido volta ao padrão vazio, sem dados pessoais", () => {
  const p = L.clean(null);
  assert.equal(p.nome, "");
  assert.deepEqual(p.tasks, []);
  assert.deepEqual(p.habits, []);
  assert.equal(p.impulso.nome, "");
  assert.equal(p.apps[0].u, "../enem/");
  assert.deepEqual(L.clean({ v: 99 }), L.padrao());
});

test("validação: aceita o estado do artefato antigo (v2) e o arquivo exportado", () => {
  const antigo = { v: 2, apps: [{ id: "x", n: "X", u: "https://exemplo.com", i: "wallet", c: "#123456" }, { id: "mau", n: "Mau", u: "javascript:alert(1)" }], tasks: [{ id: "t1", t: "Tarefa", l: "hoje" }], review: { week: "2026-11-30", done: { entrada: true, inexistente: true } } };
  const o = L.clean(antigo);
  assert.equal(o.v, 3);
  assert.equal(o.apps.filter(a => a.id !== "diario" && a.id !== "dieta").length, 1, "link perigoso é descartado (o Diário e a Dieta entram como apps novos)");
  assert.equal(o.apps[0].k, "app");
  assert.equal(o.tasks[0].t, "Tarefa");
  assert.deepEqual(o.review.done, { entrada: true });
  assert.equal(L.clean({ s: antigo }).tasks.length, 1, "formato {s} do banco do artefato");
  assert.equal(L.clean({ tipo: "atlas-hub", dados: o }).tasks.length, 1, "formato exportado pelo ATLAS");
});

test("validação: ajustes pessoais", () => {
  const o = L.clean({ v: 3, nome: "Fulano", revisao: [["a", "Item A"], ["", "sem id"], ["b", "  "]], evitar: ["X", 3, ""], impulso: { nome: "Vontade de algo", dicas: ["d1", ""], ajuda: "ajuda" } });
  assert.equal(o.nome, "Fulano");
  assert.deepEqual(o.revisao, [["a", "Item A"]]);
  assert.deepEqual(o.evitar, ["X"]);
  assert.deepEqual(o.impulso, { nome: "Vontade de algo", dicas: ["d1"], ajuda: "ajuda" });
});

test("links: só https ou app interno", () => {
  assert.ok(L.okLink("../enem/"));
  assert.ok(L.okLink("https://claude.ai/artifact/abc"));
  assert.ok(!L.okLink("http://x.com"));
  assert.ok(!L.okLink("../../etc"));
  assert.ok(L.linkInterno("../financeiro/"));
});

test("sincronização: decide baixar, enviar, mesclar ou nada", () => {
  assert.equal(L.decidirSync({ shaRemoto: null }), "enviar");
  assert.equal(L.decidirSync({ shaRemoto: "a", shaVisto: "a", localAtualizado: 5, base: 5 }), "nada");
  assert.equal(L.decidirSync({ shaRemoto: "b", shaVisto: "a", localAtualizado: 5, base: 5 }), "baixar");
  assert.equal(L.decidirSync({ shaRemoto: "a", shaVisto: "a", localAtualizado: 9, base: 5 }), "enviar");
  assert.equal(L.decidirSync({ shaRemoto: "b", shaVisto: "a", localAtualizado: 9, base: 5 }), "mesclar");
  assert.equal(L.decidirSync({ shaRemoto: "b", shaVisto: undefined, localAtualizado: 9, base: 0 }), "mesclar", "primeira vez num aparelho com dados");
});

test("sincronização: mesclar junta tarefas e marcações dos dois aparelhos", () => {
  const base = L.padrao();
  const celular = Object.assign(L.padrao(), { atualizado: 200, tasks: [{ id: "t1", t: "do celular" }, { id: "t3", t: "editada no celular" }],
    habits: [hab({ id: "h1", log: { "2026-01-01": 1 } })] });
  const note = Object.assign(L.padrao(), { atualizado: 100, tasks: [{ id: "t2", t: "do notebook" }, { id: "t3", t: "versão velha" }],
    habits: [hab({ id: "h1", log: { "2026-01-02": 1 } }), hab({ id: "h2" })] });
  const m = L.mesclar(note, celular);
  assert.deepEqual(m.tasks.map(t => t.id).sort(), ["t1", "t2", "t3"]);
  assert.equal(m.tasks.find(t => t.id === "t3").t, "editada no celular", "o mais novo vence");
  assert.deepEqual(Object.keys(m.habits.find(h => h.id === "h1").log).sort(), ["2026-01-01", "2026-01-02"]);
  assert.equal(m.habits.length, 2);
  assert.equal(m.atualizado, 200);
  assert.equal(base.tasks.length, 0);
});

test("sincronização: item apagado num aparelho não volta", () => {
  const a = Object.assign(L.padrao(), { atualizado: 300, tasks: [], apagados: { t1: 300 } });
  const b = Object.assign(L.padrao(), { atualizado: 100, tasks: [{ id: "t1", t: "apagada no outro" }, { id: "t2", t: "fica" }] });
  assert.deepEqual(L.mesclar(a, b).tasks.map(t => t.id), ["t2"]);
  assert.deepEqual(L.mesclar(b, a).tasks.map(t => t.id), ["t2"], "não importa a ordem");
});

test("clean: link antigo da Trilha (raiz do GitHub Pages) passa a abrir apps/enem", () => {
  const o = L.clean({ v: 3, apps: [
    { id: "trilha", n: "Trilha", u: "https://olealsp.github.io/enem-app/", i: "owl", c: "#14295F" },
    { id: "x", n: "Outro site", u: "https://exemplo.github.io/outro/", i: "link", c: "#334155" }] });
  assert.equal(o.apps[0].u, "../enem/");
  assert.equal(o.apps[1].u, "https://exemplo.github.io/outro/");
});

test("clean: projetos marcados como p:true no artefato viram k:proj; emblemas novos são aceitos", () => {
  const o = L.clean({ v: 3, apps: [
    { id: "bar", n: "Bar", u: "https://claude.ai/artifact/abc", i: "glass", c: "#3A3733", p: true },
    { id: "fin", n: "Financeiro", u: "https://claude.ai/artifact/def", i: "coin", c: "#5A4410" }] });
  assert.equal(o.apps[0].k, "proj");
  assert.equal(o.apps[1].k, "app");
  assert.equal(o.apps[1].i, "coin");
});

test("plural: 1 tarefa, 0 e 2 tarefas", () => {
  assert.equal(L.plural(1, "tarefa", "tarefas"), "1 tarefa");
  assert.equal(L.plural(0, "tarefa", "tarefas"), "0 tarefas");
  assert.equal(L.plural(2, "tarefa", "tarefas"), "2 tarefas");
});

test("agenda aberta depois da meia-noite segue para o novo hoje, mas respeita o dia escolhido", () => {
  assert.equal(L.seguirHoje("2026-12-02", "2026-12-02", "2026-12-03"), "2026-12-03");
  assert.equal(L.seguirHoje("2026-12-10", "2026-12-02", "2026-12-03"), "2026-12-10");
  assert.equal(L.seguirHoje("2026-12-02", "2026-12-02", "2026-12-02"), "2026-12-02");
});

test("links dos artefatos de Financeiro, Treino e Inglês viram os apps do repositório; Projetos ficam", () => {
  const o = L.clean({ v: 3, apps: [
    { id: "fin", n: "Financeiro", u: "https://claude.ai/artifact/AAA", i: "coin", c: "#5A4410", k: "app" },
    { id: "treino", n: "Treino", u: "https://claude.ai/artifact/BBB", i: "glove", c: "#5E2210", k: "app" },
    { id: "x1", n: "Trilha Inglês", u: "https://claude.ai/artifact/CCC", i: "scroll", c: "#0C4A4C", k: "app" },
    { id: "p", n: "Valdória", u: "https://claude.ai/artifact/DDD", i: "shield", c: "#334155", k: "proj" },
    { id: "s", n: "Site", u: "https://exemplo.com/", i: "link", c: "#334155", k: "app" }
  ] });
  assert.deepEqual(o.apps.map(a => a.u), ["../financeiro/", "../treino/", "../ingles/", "https://claude.ai/artifact/DDD", "https://exemplo.com/", "../diario/", "../dieta/"]);
  assert.ok(o.apps.slice(0, 3).every(a => L.linkInterno(a.u)), "abrem dentro do ATLAS");
});

test("aparelho novo já vem com os seis apps (Diário desde 10/12/2026, Dieta desde 20/12/2026)", () => {
  assert.deepEqual(L.padrao().apps.map(a => a.u), ["../enem/", "../financeiro/", "../treino/", "../ingles/", "../diario/", "../dieta/"]);
  assert.deepEqual(L.padrao().oferecidos, ["diario", "dieta"], "aparelho novo já vem com os dois anotados");
});

/* ---------- metas: mural, submetas e indicadores ---------- */
const RES = L.lerResumo(JSON.stringify({ v: 1, em: 1, sims: 3, areas: { MT: { n: "Matemática", cf: 20, ct: 80, q: 200, ok: 130, nota: 650 }, CN: { cf: 0, ct: 60, q: 0, ok: 0, nota: null } }, disc: { "Física": { a: "CN", cf: 5, ct: 25, q: 40, ok: 20, nota: null } } }));

test("metas antigas continuam iguais e ganham os campos novos vazios", () => {
  const g = L.clean({ v: 3, goals: [{ id: "g1", t: "Meta", why: "p", hz: "sonho", a: "Estudo", steps: [{ id: "s1", t: "x", done: true }] }] }).goals[0];
  assert.deepEqual([g.id, g.t, g.why, g.hz, g.a], ["g1", "Meta", "p", "sonho", "Estudo"]);
  assert.deepEqual(g.steps, [{ id: "s1", t: "x", done: true }]);
  assert.deepEqual([g.lista, g.destaque, g.arte, g.foto, g.data, g.subs], ["", false, "", false, "", []]);
});

test("submetas e indicadores sobrevivem à validação; valores ruins viram padrão", () => {
  const g = L.cleanGoal({ id: "g", t: "Economia", lista: "xx", arte: "relogio", destaque: true, data: "2027-11-07",
    subs: [{ id: "s", t: "Matemática afiada", inds: [{ id: "i", k: "questoes", f: "MT", alvo: 300 }, { k: "zzz", alvo: -5, atual: "3" }] }] });
  assert.equal(g.lista, ""); assert.equal(g.arte, "relogio"); assert.equal(g.destaque, true); assert.equal(g.data, "2027-11-07");
  assert.deepEqual(g.subs[0].inds[0], { id: "i", k: "questoes", f: "MT", n: "", alvo: 300, atual: 0 });
  assert.equal(g.subs[0].inds[1].k, "manual"); assert.equal(g.subs[0].inds[1].alvo, 0); assert.equal(g.subs[0].inds[1].atual, 0);
  assert.deepEqual(L.cleanGoal(JSON.parse(JSON.stringify(g))), g, "validar de novo não muda nada");
});

test("resumo da Trilha: aceita o formato v1 e recusa lixo", () => {
  assert.equal(L.lerResumo("nada"), null); assert.equal(L.lerResumo('{"v":2,"areas":{}}'), null); assert.equal(L.lerResumo(null), null);
  assert.equal(RES.sims, 3); assert.equal(RES.areas.MT.q, 200);
});

test("indicadores automáticos leem a área e a disciplina", () => {
  const v = (k, f, alvo) => L.valorInd(L.cleanInd({ k, f, alvo }), RES);
  assert.deepEqual([v("conteudos", "MT", 0).atual, v("conteudos", "MT", 0).alvo], [20, 80], "sem alvo, conteúdos vale o total da área");
  assert.equal(v("questoes", "MT", 400).pct, 0.5);
  assert.equal(v("acerto", "MT", 65).atual, 65); assert.equal(v("acerto", "MT", 65).pct, 1);
  assert.equal(v("acerto", "CN", 70).atual, null, "sem questões não há acerto");
  assert.equal(v("nota", "MT", 700).txt, "650 de 700");
  assert.equal(v("nota", "CN", 700).atual, null);
  assert.equal(v("questoes", "Física", 100).atual, 40);
  assert.equal(v("simulados", "", 6).txt, "3 de 6");
  assert.equal(L.valorInd(L.cleanInd({ k: "questoes", f: "MT", alvo: 10 }), null).atual, null, "sem resumo, sem número");
  assert.equal(L.valorInd(L.cleanInd({ k: "manual", n: "Redações", alvo: 20, atual: 5 }), null).pct, 0.25);
});

test("progresso da meta é a média das submetas e dos passos", () => {
  const g = L.cleanGoal({ subs: [{ inds: [{ k: "questoes", f: "MT", alvo: 400 }, { k: "simulados", alvo: 3 }] }], steps: [{ t: "a", done: true }, { t: "b" }] });
  assert.equal(L.progSub(g.subs[0], RES), 0.75);
  assert.equal(L.progMeta(g, RES), (0.75 + 0.5) / 2);
  assert.equal(L.progMeta(L.cleanGoal({ t: "só nome" }), RES), null);
});

test("modelo de submeta de estudo e dias até a data", () => {
  const m = L.modeloSub("CN");
  assert.equal(m.t, "Natureza afiada"); assert.equal(m.inds.length, 5);
  assert.deepEqual(m.inds.map(i => i.k), ["conteudos", "questoes", "acerto", "simulados", "nota"]);
  assert.equal(L.diasAte("2026-12-10", "2026-12-05"), 5); assert.equal(L.diasAte("", "2026-12-05"), null);
  assert.equal(L.diasAte("2027-03-01", "2026-12-05"), 86, "atravessa a virada do ano e o horário de verão");
});

test("sugestão para Economia: os alvos das 5 provas somam o corte de cada universidade", () => {
  L.CORTES_ECONOMIA.forEach(c => {
    const soma = c.alvos.MT + c.alvos.CN + c.alvos.CH + c.alvos.LC + c.alvos.RED;
    assert.ok(Math.abs(soma / 5 - c.corte) <= 1, c.id + ": média dos alvos " + soma / 5 + " longe do corte " + c.corte);
    Object.values(c.alvos).forEach(v => assert.ok(v <= 1000));
  });
  const s = L.sugerirEconomia("unifesp");
  assert.equal(s.corte.id, "unifesp");
  assert.deepEqual(s.subs.map(x => x.t), ["Matemática afiada", "Natureza afiada", "Humanas afiada", "Linguagens afiada", "Redação afiada"]);
  assert.equal(s.subs[0].inds.find(i => i.k === "nota").alvo, 860);
  assert.equal(s.subs[4].inds[0].n, L.RED_NOTA); assert.equal(s.subs[4].inds[0].alvo, 920);
  s.subs.forEach(x => assert.ok(x.inds.length <= 5));
  assert.equal(L.sugerirEconomia("não existe").corte.id, "fea-usp", "referência desconhecida cai no sonho");
});

test("aplicar sugestão: troca só os alvos, não perde o que foi contado e não duplica", () => {
  const g = L.cleanGoal({ t: "Passar no ENEM para Economia", subs: [
    { id: "m1", t: "Matemática afiada", inds: [{ id: "a", k: "nota", f: "MT", alvo: 700 }, { id: "b", k: "manual", n: "Listas", alvo: 10, atual: 3 }] },
    { id: "r1", t: "redação afiada", inds: [{ id: "c", k: "manual", n: "Nota da redação", alvo: 800, atual: 760 }] }] });
  const r = L.aplicarSugestao(g, L.sugerirEconomia("fea-usp").subs);
  assert.deepEqual(r, { novas: 3, atualizadas: 2 });
  assert.equal(g.subs.length, 5);
  const m = g.subs.find(x => x.id === "m1");
  assert.equal(m.inds.length, 5, "cabem só 5 indicadores");
  assert.equal(m.inds.find(i => i.id === "a").alvo, 920);
  assert.deepEqual(m.inds.find(i => i.id === "b"), { id: "b", k: "manual", f: "", n: "Listas", alvo: 10, atual: 3 }, "indicador próprio fica intacto");
  const red = g.subs.find(x => x.id === "r1");
  assert.equal(red.inds[0].atual, 760, "nota já contada fica"); assert.equal(red.inds[0].alvo, 980);
  assert.equal(red.inds.length, 2);
  L.aplicarSugestao(g, L.sugerirEconomia("fea-usp").subs);
  assert.equal(g.subs.length, 5, "sugerir de novo não duplica");
  assert.deepEqual(L.cleanGoal(JSON.parse(JSON.stringify(g))), g, "continua válido");
});

test("distância do corte: média com as notas que existem e quanto falta", () => {
  const g = L.cleanGoal({ ref: "fea-usp" });
  L.aplicarSugestao(g, L.sugerirEconomia("fea-usp").subs);
  assert.equal(L.distanciaCorte(L.cleanGoal({}), null), null, "sem referência não mostra nada");
  const vazio = L.distanciaCorte(g, null);
  assert.equal(vazio.media, null); assert.equal(vazio.n, 0); assert.equal(vazio.corte.corte, 839);
  const R = { em: 1, sims: 0, disc: {}, areas: { MT: { nota: 700 }, CH: { nota: 650 }, CN: { nota: null }, LC: {} } };
  g.subs.find(x => x.t === "Redação afiada").inds[0].atual = 880;
  const d = L.distanciaCorte(g, R);
  assert.equal(d.n, 3); assert.equal(d.media, Math.round((700 * 3 + 650 * 2 + 880 * 2) / 7), "Matemática pesa 3; Redação e Humanas, 2"); assert.equal(d.faltam, 839 - d.media);
  assert.equal(d.provas.find(p => p.f === "CN").atual, null);
  R.areas = { MT: { nota: 950 }, CH: { nota: 900 }, CN: { nota: 900 }, LC: { nota: 900 } };
  assert.equal(L.distanciaCorte(g, R).faltam, 0); assert.equal(L.distanciaCorte(g, R).pct, 1);
});

/* bug de 07/12/2026: a validação cortava a lista em 500 tarefas, 500 eventos e 60 metas, e o que se perdia era o mais novo */
test("clean não corta tarefas, eventos e metas novas de listas grandes", () => {
  const tasks = Array.from({ length: 800 }, (_, i) => ({ id: "t" + i, t: "tarefa " + i, l: "hoje", done: i < 700 }));
  const events = Array.from({ length: 700 }, (_, i) => ({ id: "e" + i, t: "evento " + i, d: "2026-01-01" }));
  const goals = Array.from({ length: 90 }, (_, i) => ({ id: "g" + i, t: "meta " + i, lista: i % 2 ? "ir" : "" }));
  const s = L.clean({ v: 3, tasks, events, goals });
  assert.equal(s.tasks.length, 800); assert.equal(s.tasks[799].id, "t799", "a tarefa mais nova fica");
  assert.equal(s.events.length, 700); assert.equal(s.events[699].id, "e699");
  assert.equal(s.goals.length, 90); assert.equal(s.goals[89].id, "g89");
});

/* bug de 07/12/2026: na sincronização, Resets, Refocos e recomeços feitos no aparelho mais antigo sumiam */
test("mesclar junta Resets, Refocos e recomeços dos dois aparelhos", () => {
  const a = L.clean({ v: 3, atualizado: 100, resets: ["2026-12-01", "2026-12-03"], refocos: ["2026-12-02"], restarts: ["2026-11-30"] });
  const b = L.clean({ v: 3, atualizado: 200, resets: ["2026-12-03", "2026-12-03", "2026-12-05"], refocos: [], restarts: ["2026-12-04"] });
  const m = L.mesclar(a, b);
  assert.deepEqual(m.resets, ["2026-12-01", "2026-12-03", "2026-12-03", "2026-12-05"], "no mesmo dia vale a maior contagem");
  assert.deepEqual(m.refocos, ["2026-12-02"]);
  assert.deepEqual(m.restarts, ["2026-11-30", "2026-12-04"]);
  assert.deepEqual(L.mesclar(m, m).resets, m.resets, "juntar de novo não duplica");
});

/* ---------- contagem regressiva ---------- */
const momentoLocal = (a, m, d, h, mi) => new Date(a, m - 1, d, h || 0, mi || 0).getTime();

test("contagem: dias, horas e minutos até a data (minutos arredondam para cima)", () => {
  const c = { id: "c1", t: "ENEM", d: "2027-11-07", h: "13:30", p: true };
  const f = L.faltaPara(c, momentoLocal(2027, 11, 5, 10, 0));
  assert.deepEqual([f.dias, f.horas, f.min, f.passou], [2, 3, 30, false]);
  const g = L.faltaPara(c, momentoLocal(2027, 11, 7, 13, 29) + 1000);
  assert.deepEqual([g.dias, g.horas, g.min, g.passou], [0, 0, 1, false], "faltando 59 s ainda mostra 1 min");
  const sem = L.faltaPara({ d: "2027-01-01", h: "" }, momentoLocal(2026, 12, 31, 23, 0));
  assert.deepEqual([sem.dias, sem.horas, sem.min], [0, 1, 0], "sem hora conta até o começo do dia");
});

test("contagem: data que passou diz se é hoje e há quantos dias foi", () => {
  const c = { d: "2027-11-07", h: "13:30" };
  const hoje = L.faltaPara(c, momentoLocal(2027, 11, 7, 18, 0));
  assert.equal(hoje.passou, true); assert.equal(hoje.hoje, true);
  const depois = L.faltaPara(c, momentoLocal(2027, 11, 10, 9, 0));
  assert.equal(depois.hoje, false); assert.equal(depois.diasPassados, 3);
});

test("contagem: a principal é a marcada; sem marca, a mais próxima; as passadas vão para o fim", () => {
  const agora = momentoLocal(2027, 1, 1);
  const a = { id: "a", t: "A", d: "2027-06-01", h: "", p: false }, b = { id: "b", t: "B", d: "2027-02-01", h: "", p: false };
  const foi = { id: "f", t: "Foi", d: "2026-12-01", h: "", p: false }, m = { id: "m", t: "M", d: "2027-11-07", h: "13:30", p: true };
  let r = L.ordemContagens([a, foi, m, b], agora);
  assert.equal(r.principal.id, "m"); assert.deepEqual(r.outras.map(x => x.id), ["b", "a", "f"]);
  r = L.ordemContagens([a, foi, b], agora);
  assert.equal(r.principal.id, "b", "sem principal marcada, vale a próxima");
  assert.equal(L.ordemContagens([], agora).principal, null);
});

test("contagem: validação guarda as datas, aceita estado antigo sem contagens e descarta só o que não tem data", () => {
  const D = L.padrao(); delete D.contagens;
  assert.deepEqual(L.clean(D).contagens, [], "estado de antes da contagem");
  const o = L.clean(Object.assign(L.padrao(), { contagens: [{ id: "c1", t: "ENEM", d: "2027-11-07", h: "13:30", p: true }, { id: "c2", t: "Viagem", d: "2027-07-10" }, { t: "quebrada", d: "ontem" }] }));
  assert.deepEqual(o.contagens, [{ id: "c1", t: "ENEM", d: "2027-11-07", h: "13:30", p: true, ini: "" }, { id: "c2", t: "Viagem", d: "2027-07-10", h: "", p: false, ini: "" }]);
  assert.deepEqual(L.clean(JSON.parse(JSON.stringify(o))).contagens, o.contagens, "validar de novo não muda nada");
});

test("contagem: sincronização junta as datas dos dois aparelhos, respeita o apagado e mantém uma principal", () => {
  const a = Object.assign(L.padrao(), { atualizado: 10, contagens: [{ id: "c1", t: "ENEM", d: "2027-11-07", h: "", p: true }, { id: "c3", t: "Apagar", d: "2027-03-01", h: "", p: false }] });
  const b = Object.assign(L.padrao(), { atualizado: 20, apagados: { c3: 15 }, contagens: [{ id: "c2", t: "Viagem", d: "2027-07-10", h: "", p: true }] });
  const o = L.mesclar(a, b);
  assert.deepEqual(o.contagens.map(c => c.id).sort(), ["c1", "c2"]);
  assert.deepEqual(o.contagens.filter(c => c.p).map(c => c.id), ["c2"], "vale a principal do aparelho mais novo");
});

test("contagem: caminho percorrido desde o começo (areia da ampulheta)", () => {
  const c = { d: "2027-01-11", h: "", ini: "2027-01-01" };
  assert.equal(L.caminhoContagem(c, momentoLocal(2027, 1, 1)), 0);
  assert.equal(L.caminhoContagem(c, momentoLocal(2027, 1, 6)), 0.5);
  assert.equal(L.caminhoContagem(c, momentoLocal(2027, 2, 1)), 1, "depois da data fica cheio");
  assert.equal(L.caminhoContagem({ d: "2027-01-11", h: "", ini: "" }, momentoLocal(2027, 1, 6)), null, "contagem antiga, sem começo");
  assert.equal(L.caminhoContagem({ d: "2027-01-01", h: "", ini: "2027-01-01" }, momentoLocal(2026, 12, 1)), 1, "começo no próprio dia");
  assert.equal(L.clean(Object.assign(L.padrao(), { contagens: [{ id: "c", t: "x", d: "2027-01-11", ini: "2027-01-01" }] })).contagens[0].ini, "2027-01-01", "o começo é guardado");
});

test("Diário (10/12/2026): entra uma vez em Meus apps de quem já usa o ATLAS; tirado, não volta", () => {
  const velho = { v: 3, apps: [{ id: "trilha", n: "Trilha", u: "../enem/", i: "owl", c: "#14295F", k: "app" }, { id: "p1", n: "Barbearia", u: "https://exemplo.com/", i: "scissors", c: "#334155", k: "proj" }] };
  const o = L.clean(velho);
  assert.deepEqual(o.apps.map(a => a.id), ["trilha", "p1", "diario", "dieta"]);
  assert.deepEqual(o.apps[2], { id: "diario", n: "Diário", u: "../diario/", i: "quill", c: "#3A2350", k: "app" });
  assert.deepEqual(o.oferecidos, ["diario", "dieta"]);
  assert.deepEqual(L.clean(JSON.parse(JSON.stringify(o))), o, "validar de novo não muda nada");
  // tirou o Diário: não volta, nem depois de validar de novo
  const t = JSON.parse(JSON.stringify(o)); t.apps = t.apps.filter(a => a.id !== "diario"); t.apagados = { diario: 5 };
  assert.ok(!L.clean(t).apps.some(a => a.id === "diario"));
  delete t.apagados.diario; assert.ok(!L.clean(t).apps.some(a => a.id === "diario"), "já oferecido: não volta mesmo sem o registro de apagado");
  // aparelho que já tinha um link para ../diario/ não ganha outro
  assert.equal(L.clean({ v: 3, apps: [{ id: "x", n: "Meu diário", u: "../diario/", i: "book", c: "#334155" }] }).apps.filter(a => a.u === "../diario/").length, 1);
  // junção: oferecidos se somam
  const a = Object.assign(L.padrao(), { atualizado: 2, oferecidos: [] }), b = Object.assign(L.padrao(), { atualizado: 1 });
  assert.deepEqual(L.mesclar(a, b).oferecidos, ["diario", "dieta"]);
});

test("Dieta (20/12/2026): entra uma vez no fim de Meus apps de quem já usa o ATLAS; tirada, não volta", () => {
  // quem já tinha o Diário (oferecido em 10/12) ganha só a Dieta, no fim
  const velho = { v: 3, oferecidos: ["diario"], apps: [{ id: "trilha", n: "Trilha", u: "../enem/", i: "owl", c: "#14295F", k: "app" }, { id: "diario", n: "Diário", u: "../diario/", i: "quill", c: "#3A2350", k: "app" }, { id: "p1", n: "Barbearia", u: "https://exemplo.com/", i: "scissors", c: "#334155", k: "proj" }] };
  const o = L.clean(velho);
  assert.deepEqual(o.apps.map(a => a.id), ["trilha", "diario", "p1", "dieta"]);
  assert.deepEqual(o.apps[3], { id: "dieta", n: "Dieta", u: "../dieta/", i: "pom", c: "#5A1A2E", k: "app" });
  assert.deepEqual(o.oferecidos, ["diario", "dieta"]);
  assert.ok(L.ICONES_APP.includes("pom"), "o ícone pom é aceito");
  assert.deepEqual(L.clean(JSON.parse(JSON.stringify(o))), o, "validar de novo não muda nada");
  // quem tirou o Diário de propósito ganha a Dieta, mas o Diário não volta
  const semDiario = L.clean({ v: 3, oferecidos: ["diario"], apps: [{ id: "trilha", n: "Trilha", u: "../enem/", i: "owl", c: "#14295F", k: "app" }] });
  assert.deepEqual(semDiario.apps.map(a => a.id), ["trilha", "dieta"]);
  // tirou a Dieta: não volta, nem depois de validar de novo
  const t = JSON.parse(JSON.stringify(o)); t.apps = t.apps.filter(a => a.id !== "dieta"); t.apagados = { dieta: 5 };
  assert.ok(!L.clean(t).apps.some(a => a.id === "dieta"));
  delete t.apagados.dieta; assert.ok(!L.clean(t).apps.some(a => a.id === "dieta"), "já oferecida: não volta mesmo sem o registro de apagado");
  // aparelho que já tinha um link para ../dieta/ não ganha outro (só é anotado)
  const comLink = L.clean({ v: 3, oferecidos: ["diario"], apps: [{ id: "x", n: "Minha dieta", u: "../dieta/", i: "book", c: "#334155" }] });
  assert.equal(comLink.apps.filter(a => a.u === "../dieta/").length, 1);
  assert.ok(comLink.oferecidos.includes("dieta"));
  // junção entre um aparelho que já viu a Dieta e outro antigo: oferecidos se somam e ela não aparece duas vezes
  const a = L.clean(velho), b = Object.assign(L.clean({ v: 3, oferecidos: ["diario"], apps: [] }), { atualizado: 1 });
  a.atualizado = 2;
  const m = L.mesclar(a, b);
  assert.deepEqual(m.oferecidos.slice().sort(), ["diario", "dieta"]);
  assert.equal(m.apps.filter(x => x.id === "dieta").length, 1);
});
