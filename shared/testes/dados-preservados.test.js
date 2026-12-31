// Prioridade do repositório: nenhuma informação se perde. Cada app valida o estado ao abrir, importar e sincronizar
// (limpar/clean). Estes testes passam um estado completo e realista por essa validação e exigem que nada suma.
// Ao acrescentar um campo novo num app, acrescente-o aqui também.
const test = require("node:test");
const assert = require("node:assert/strict");
const ida = (L, fn, x) => L[fn](JSON.parse(JSON.stringify(L[fn](x))));

test("Treino: treinos, séries, provas, notas, conquistas e cronômetro em andamento sobrevivem", () => {
  const T = require("../../apps/treino/logica.js");
  const x = { v: 1, start: "2026-12-01", rest: 75, pu: 5, atualizado: 9, tab: "treino", sel: 3, unlocked: { 2: true }, badges: { primeiro: "2026-12-01" },
    cron: { day: 3, t0: 1796300000000, base: 120 },
    sessions: { 1: { sets: { "flexao#0": "12", "flexao#1": 10 }, done: { "flexao#0": true }, chk: { "b0#1": true }, rounds: { "b2#0": true }, prova: { flexoes: "15", alcance: "pés" },
      status: "completa", secs: 1800, rpe: "7", energy: "8", quality: "9", notes: "Joelho bem", u: 4,
      extras: [{ id: "ab1", q: "depois", k: "serie", ex: "abdominal", s: 3, v: 15 }, { id: "al1", q: "antes", k: "guia", t: "Alongamento", it: [["crianca", 40]] }, { id: "rd1", q: "depois", k: "round", r: 2, len: 120, rest: 60 }] } } };
  const o = T.limpar(x);
  assert.deepEqual(ida(T, "limpar", x), o, "validar de novo não muda nada");
  assert.deepEqual(o.sessions[1], x.sessions[1]);
  assert.deepEqual(o.cron, x.cron, "cronômetro em andamento");
  for (const k of ["start", "rest", "pu", "atualizado", "tab", "sel", "unlocked", "badges"]) assert.deepEqual(o[k], x[k], k);
});

test("Inglês: unidades, questões, revisões, textos, dias, calibração e prova de nível sobrevivem", () => {
  const I = require("../../apps/ingles/logica.js");
  const x = { v: 2, updated: 7, atualizado: 7, placement: { ok: 12, n: 20, d: "2026-12-01" }, units: { u1: { st: "done", best: 7 } }, ust: { u1: { log: { pre: "2026-12-01" }, pre: true, notes: "dúvida", qa: [["p", "r"]] } },
    qs: { "u1-0": { ok: 2, n: 3, last: "2026-12-02", lc: "c", fr: 1 } }, review: [{ q: "u1-0", box: 1, due: "2026-12-05" }], texts: { t1: { score: 3, n: 4 } },
    gen: [{ id: "g1", th: "eco", lv: "B1", t: "T", p: ["a"], g: [["a", "b"]], q: [["?", ["a", "b"], 0, "e", "d"]], ai: true }], evals: [{ d: "2026-11-29", ok: 7, n: 10, pts: 6.5 }],
    days: { "2026-12-01": { app: 600, duo: 10, gem: 5, done: true, kind: "gram" } }, cal: { c: { ok: 5, n: 6 }, d: { ok: 1, n: 2 }, g: { ok: 0, n: 1 } },
    curso: { aulas: { b1s1d1: { i: 4, rv: ["t0.3"], r: { v0: { ok: true }, 3: { ok: false, t: "he train" }, 16: { seg: 40, trav: 2, txt: "I like" } }, seg: 300, em: 5, fim: "2026-12-24", aberta: true, res: [{ d: "2026-12-24", em: 4, ok: 9, n: 12, ar: { frases: [5, 6], ouvir: [0, 0], ler: [4, 6] }, seg: 900, fala: { seg: 50, trav: 1, txt: "hi", pal: 1 } }] } },
      rev: { "b1s1d1.12": { box: 1, due: "2026-12-28", em: 5 } } } };  // Plano de 6 meses (24/12/2026)
  const o = I.limpar(x);
  assert.deepEqual(ida(I, "limpar", x), o);
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
});

test("Financeiro: valores, listas, meses, confirmações, extrato, cenário, verba, compras, lançamentos, categorias, histórico, gastos planejados, trilha e caixinhas sobrevivem", () => {
  const F = require("../../apps/financeiro/logica.js");
  const x = { v: 1, atualizado: 9, saldo: -29413, extra: 500, limite: 33000, juros: 7, dia: 45000, meta: { v: 10000, mes: "2027-02" },
    renda: [{ id: "r1", n: "Salário", v: 86033, nota: "5º dia útil" }], faixas: [],
    fixos: [{ id: "x1", n: "TIM", v: 8650, on: false, nota: "dia 15", desde: "", tipo: "fixa", max: 0, venc: 15, ate: "", parc: 0, campo: "c5" },
      { id: "x2", n: "Aluguel", v: 70000, on: true, nota: "", desde: "2027-01", tipo: "fixa", max: 0, venc: 10, ate: "2027-12", parc: 0, campo: "c5" },
      { id: "x3", n: "Fatura", v: 90000, on: true, nota: "", desde: "", tipo: "variavel", max: 100000, venc: 0, ate: "", parc: 0, campo: "c20" },
      { id: "x4", n: "Parcela", v: 34700, on: true, nota: "faltam 4", desde: "2027-01", tipo: "parcelada", max: 0, venc: 25, ate: "", parc: 4, campo: "c20" },
      { id: "x5", n: "Irmã", v: 60000, on: true, nota: "", desde: "2026-12", tipo: "unica", max: 0, venc: 7, ate: "", parc: 0, campo: "" }],
    campos: [{ id: "c5", n: "Salário", tipo: "util", d: 5, renda: "r1" }, { id: "c20", n: "Adiantamento", tipo: "dia", d: 20, renda: "" }], pend: [{ id: "p1", n: "Irmã", v: 30000, pago: true, nota: "" }],
    conf: [{ id: "c1", t: "Conferir Google", ok: true }], meses: { "2026-12": { rec: { r1: "860,33", r2: "" }, pago: { x1: true, x2: false }, val: { x1: 9230, x2: null }, obs: { x1: "paguei na conta da sobrinha", x3: "" } } },  // pago false e rec "" = desfeito de propósito (19/12/2026)
    extrato: [{ d: "2026-10-01", n: "Juros", v: -1510, c: "juros" }], tab: "2026-12",
    cen: "previsto", cenCfg: { cons: { r: 4, c: 12 }, pess: { r: 20, c: 40 } },
    verba: [{ id: "v1", n: "Investir", modo: "pct", v: 10, compra: false }, { id: "v2", n: "Aparência", modo: "valor", v: 10000, compra: true }],
    compras: [{ id: "k1", n: "Relógio", preco: 30000, link: "https://loja.exemplo/relogio", cat: "v2", feito: "" }, { id: "k2", n: "Creme", preco: 4000, link: "", cat: "v2", feito: "2026-12-05" }],
    lanc: [{ id: "l1", d: "2026-12-10", v: -4590, cat: "g1", obs: "almoço com o pessoal", em: 1796900000000 }, { id: "l2", d: "2026-12-09", v: 10000, cat: "r9", obs: "freela", em: 1796800000000 }],
    cats: [{ id: "g1", n: "Restaurante", tipo: "gasto", desp: "x3" }, { id: "g2", n: "Ônibus", tipo: "gasto", desp: "" }, { id: "r9", n: "Freela", tipo: "receita", desp: "" },
      { id: "v1", n: "Investir", tipo: "gasto", desp: "" }, { id: "v2", n: "Aparência", tipo: "gasto", desp: "" }],
    movs: [{ id: "m1", d: "2026-12-08", em: 1796700000000, v: -8650, t: "conta", txt: "TIM paga" }, { id: "m2", d: "2026-12-08", em: 1796700001000, v: 86033, t: "renda", txt: "Recebido · Salário" }, { id: "m3", d: "2026-12-09", em: 1796750000000, v: -120, t: "ajuste", txt: "Saldo corrigido à mão" },
      { id: "m4", d: "2026-12-18", em: 1796960000000, v: -5000, t: "caixa", txt: "Guardado · Férias", cx: "cx1" }],
    // caixinhas (18/12/2026): uma que paga uma conta e uma sem destino
    caixas: [{ id: "cx1", n: "Férias", paga: "x4", ini: 20000, em: 1796955000000 }, { id: "cx2", n: "Reserva", paga: "", ini: 0, em: 1796955001000 }],
    plan: [{ id: "q1", d: "2026-12-12", v: -20000, cat: "g1", obs: "rolê de sábado", em: 1796950000000 }, { id: "q2", d: "2027-01-09", v: -5000, cat: "", obs: "", em: 1796950001000 }],
    apagados: ["l0", "m0"],
    trilha: { feitas: { "m1e1": "2026-12-14" }, missoes: { "m1e1": "2026-12-15" }, resp: { "m1e1l1q1": { n: 2, ok: true, nivel: 1, ult: "2026-12-14", prox: "2026-12-21" }, "m1e1l2q2": { n: 1, ok: false, nivel: 0, ult: "2026-12-14", prox: "2026-12-14" } },
      atual: { e: "m1e2", passo: "l1", y: 840, aq: ["m1e1l2q2"], r: { "m1e1l2q2": 1 }, ok: 1, tot: 2, ini: "2026-12-20" } },
    // quando cada parte foi mexida (17/12/2026); "*" = atualizado
    mud: { saldo: 8, extra: 3, limite: 3, juros: 3, dia: 3, meta: 4, renda: 3, faixas: 3, fixos: 9, campos: 6, pend: 7, conf: 7, meses: 9, extrato: 5, cen: 3, cenCfg: 3, verba: 2, compras: 2, cats: 1, caixas: 8, "*": 9 } };
  assert.deepEqual(Object.keys(x.mud).filter(k => k !== "*").sort(), F.MUD_CHAVES.slice().sort(), "o teste cobre todas as partes do mud");
  const o = F.limpar(x);
  assert.deepEqual(ida(F, "limpar", x), o);
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
});

test("Financeiro: mud (17/12/2026) sobrevive à validação, à exportação e à junção; formato antigo ganha tudo no atualizado", () => {
  const F = require("../../apps/financeiro/logica.js");
  const mud = {}; F.MUD_CHAVES.forEach((k, i) => { mud[k] = 1796000000000 + i; }); mud["*"] = 1796500000000;
  const x = { atualizado: 1796500000000, saldo: 1000, fixos: [{ id: "f1", n: "Conta", v: 100 }], mud };
  assert.deepEqual(F.limpar(x).mud, mud, "limpar guarda um mud válido");
  assert.deepEqual(F.limpar({ tipo: "atlas-financeiro", dados: x }).mud, mud, "no arquivo exportado");
  assert.deepEqual(ida(F, "limpar", x), F.limpar(x), "validar de novo não muda nada");
  // junção com um aparelho de formato antigo mais velho: o mud de cada parte fica com o maior
  const m = F.limpar(F.mesclar(F.limpar(x), { atualizado: 1796000000005, saldo: 5, fixos: [] }));
  F.MUD_CHAVES.forEach(k => assert.equal(m.mud[k], Math.max(mud[k], 1796000000005), k));
  assert.equal(m.mud["*"], m.atualizado);
  // formato antigo (sem mud): tudo conta como mexido no atualizado dele
  const v = F.limpar({ atualizado: 77, saldo: 1 });
  F.MUD_CHAVES.forEach(k => assert.equal(v.mud[k], 77, k)); assert.equal(v.mud["*"], 77);
});

test("Financeiro: envelopes da verba (formato até 13/12/2026) viram categorias com o mesmo id e a fila de compras continua ligada", () => {
  const F = require("../../apps/financeiro/logica.js");
  const x = { cats: [{ id: "g1", n: "Restaurante", tipo: "gasto", desp: "" }], verba: [{ id: "v1", n: "Sair", modo: "pct", v: 10, compra: false }, { id: "v2", n: "Aparência", modo: "valor", v: 10000, compra: true }],
    compras: [{ id: "k1", n: "Relógio", preco: 30000, link: "", cat: "v2", feito: "" }] };
  const o = F.limpar(x);
  assert.deepEqual(o.verba, x.verba, "verba igual");
  assert.deepEqual(o.compras, x.compras, "compras iguais");
  assert.deepEqual(o.cats.map(c => c.id), ["g1", "v1", "v2"]);
  assert.deepEqual(o.cats.find(c => c.id === "v2"), { id: "v2", n: "Aparência", tipo: "gasto", desp: "" });
  assert.deepEqual(F.limpar(o), o, "limpar de novo não muda nada");
  // arquivo sem lista de categorias: padrão + envelopes
  const p = F.limpar({ verba: x.verba });
  assert.ok(p.cats.some(c => c.id === "cg-alim") && p.cats.some(c => c.id === "v1"));
});

test("Financeiro: gastos que variam do formato antigo viram despesas variáveis sem perder nada", () => {
  const F = require("../../apps/financeiro/logica.js");
  const o = F.limpar({ fixos: [{ id: "x1", n: "TIM", v: 8650, on: true, nota: "", desde: "" }], faixas: [{ id: "f1", n: "Fatura", min: 100000, max: 90000, nota: "cartão" }],
    meses: { "2026-12": { rec: {}, pago: { f1: true } } } });
  assert.deepEqual(o.faixas, []);
  assert.deepEqual(o.fixos[0], { id: "x1", n: "TIM", v: 8650, on: true, nota: "", desde: "", tipo: "fixa", max: 0, venc: 0, ate: "", parc: 0, campo: "" });
  assert.deepEqual(o.fixos[1], { id: "f1", n: "Fatura", v: 90000, on: true, nota: "cartão", desde: "", tipo: "variavel", max: 100000, venc: 0, ate: "", parc: 0, campo: "" });
  assert.equal(o.meses["2026-12"].pago.f1, true);
  assert.deepEqual(F.limpar(JSON.parse(JSON.stringify(o))), o, "validar de novo não muda nada");
});

test("Financeiro: mês do formato antigo (só rec e pago) continua igual e ganha valor e observação vazios", () => {
  const F = require("../../apps/financeiro/logica.js");
  const o = F.limpar({ meses: { "2026-11": { rec: { r: "840,00" }, pago: { tim: true } } } });
  assert.deepEqual(o.meses["2026-11"], { rec: { r: "840,00" }, pago: { tim: true }, val: {}, obs: {} });
});

test("ATLAS: tarefas, agenda, metas, hábitos com registros e ajustes sobrevivem", () => {
  const L = require("../../apps/hub/logica.js");
  const base = L.padrao();
  const x = Object.assign(base, { nome: "Pessoa", atualizado: 9,
    tasks: [{ id: "t1", t: "Tarefa", l: "hoje", a: "Casa", done: false, doneAt: "", foco: true }],
    events: [L.newEvent({ id: "e1", t: "Evento", d: "2026-12-06", h: "20:00", r: "weekly", days: [6] })],
    goals: [{ id: "g1", t: "Meta", why: "porque", hz: "sonho", a: "Estudo", steps: [{ id: "s1", t: "passo", done: true }],
      lista: "", destaque: true, arte: "relogio", foto: true, data: "2027-11-07",
      subs: [{ id: "u1", t: "Matemática afiada", inds: [{ id: "i1", k: "questoes", f: "MT", n: "", alvo: 300, atual: 0 }, { id: "i2", k: "manual", f: "", n: "Redações", alvo: 20, atual: 4 }] }], ref: "fea-usp" },
      { id: "g2", t: "Lugar", why: "", hz: "sonho", a: "", steps: [], lista: "ir", destaque: false, arte: "mar", foto: false, data: "", subs: [], ref: "" }],
    habits: [L.newHabit({ id: "h1", n: "Ler", type: "num", unit: "folhas", target: 10, created: "2026-11-01", log: { "2026-12-01": 12 }, notes: { "2026-12-01": "bom" } })],
    contagens: [{ id: "c1", t: "ENEM", d: "2027-11-07", h: "13:30", p: true, ini: "2026-12-07" }, { id: "c2", t: "Viagem", d: "2027-07-10", h: "", p: false, ini: "" }],
    destino: [{ id: "d1", n: "Apelido", ini: 1796900000000, rec: 864000000, quedas: [1796000000000, 1796900000000], criado: 1795000000000, tipo: "bebida", custo: 1500,
      // recaída apagada e o que as outras custaram (28/12/2026); a segunda teve o custo apagado e só guarda a marca da edição
      fora: [1796500000000], det: { 1796000000000: { g: 8000, m: 90, x: ["comer", "dormir"], o: "ligar para alguém", u: 1796000500000 }, 1796900000000: { u: 1796900500000 } } }, { id: "d2", n: "Outro", ini: 1796900000000, rec: 0, quedas: [], criado: 1796900000000, tipo: "redes", min: 90 }],
    semanas: [{ w: "2026-12-07", ok: "manhã cedo", trav: "cansaço", aj: "celular na cozinha", andares: 10, meta: 35, u: 1797000000000 }],
    // avisos no celular (23/12/2026): tudo diferente do padrão
    avisos: { u: 1797100000000, l: L.AVISOS_DEF.map((a, i) => ({ id: a.id, on: i % 2 === 1, h: "0" + (i % 10) + ":07", dias: i ? [0, 3] : [], hab: a.hab ? "h1" : "", u: 1797100000000 - i })) },
    // cérebro do Início (30/12/2026): sono, hora em que acordou, tela à toa e como está a cabeça; zero é resposta e não some
    cerebro: { dias: { "2026-12-29": { s: 7.5, a: "06:45", t: 90, c: { h: 24.5, v: 3 }, u: 1798500000000 }, "2026-12-30": { s: 0, a: "00:00", t: 0, c: { h: 0, v: 0 }, u: 1798600000000 }, "2026-12-28": { t: 30, u: 1798400000000 },
      /* 31/12/2026: cochilos (um apagado, um depois da meia-noite) e minutos dos itens próprios, num dia só com eles também */
      "2026-12-31": { s: 6, u: 1798700000000, n: [{ id: "co1", f: 14.5, m: 30, u: 1798690000000 }, { id: "co2", f: 24.333, m: 180, u: 1798700000000 }, { id: "co3", f: 9, m: 20, u: 1798700000000, x: 1 }], i: { it1: 90, it2: 0 } }, "2026-12-27": { n: [{ id: "co4", f: 0, m: 10, u: 1 }], u: 1 }, "2026-12-26": { i: { it1: 30 }, u: 1 } },
      cfg: { ac: "15:00", dm: "08:00", tela: false, u: 1798700000000, it: [{ id: "it1", n: "Item fictício", t: 1, f: 2, u: 1798700000000 }, { id: "it2", n: "Outro fictício", t: -1, f: 0, u: 1798600000000, x: 1 }] } } });
  const o = L.clean(x);
  assert.deepEqual(L.clean(JSON.parse(JSON.stringify(o))), o, "validar de novo não muda nada");
  assert.equal(o.nome, "Pessoa");
  assert.deepEqual(o.tasks, x.tasks);
  assert.equal(o.events[0].t, "Evento"); assert.equal(o.events[0].r, "weekly");
  assert.deepEqual(o.goals, x.goals, "metas, mural, submetas e indicadores");
  assert.equal(o.habits[0].log["2026-12-01"], 12); assert.equal(o.habits[0].notes["2026-12-01"], "bom");
  assert.deepEqual(o.contagens, x.contagens, "contagem regressiva do Início");
  assert.deepEqual(o.destino, x.destino, "Destino: contagem, recorde, recaídas (e as apagadas), o que custaram, tipo, custo e tempo");
  assert.deepEqual(L.clean(L.mesclar(L.clean({ v: 3, atualizado: 99, destino: [{ id: "d1", n: "Apelido", ini: 1796900000000, rec: 864000000, quedas: [1796000000000, 1796500000000, 1796900000000], criado: 1795000000000, tipo: "bebida", custo: 1500 }] }), o)).destino[0], Object.assign({}, x.destino[0], { rec: 1000000000 }), "junção com um aparelho que não conhece os campos novos: custo fica e a apagada não volta");
  assert.deepEqual(o.semanas, x.semanas, "revisões de domingo (Obra da semana)");
  assert.deepEqual(o.avisos, x.avisos, "avisos: horários, dias, ligado e hábito escolhido");
  assert.deepEqual(L.clean(L.mesclar(L.clean({ v: 3, atualizado: 99 }), o)).avisos, x.avisos, "avisos sobrevivem à junção com um aparelho que não os conhece");
  assert.deepEqual(o.cerebro, x.cerebro, "cérebro: sono, acordar, tela, cabeça, cochilos e itens de cada dia, e o que a pessoa ajustou");
  for (const semCer of [L.clean({ v: 3, atualizado: 99 }), Object.assign(L.clean({ v: 3, atualizado: 99 }), { cerebro: undefined })]) for (const m of [L.mesclar(semCer, o), L.mesclar(o, semCer)]) assert.deepEqual(L.clean(m).cerebro, x.cerebro, "cérebro sobrevive à junção com um aparelho que não o conhece");
  assert.deepEqual(L.trocaCerebro(L.clean({ v: 3, nome: "arquivo antigo" }).cerebro, o.cerebro), x.cerebro, "importar um arquivo de antes do cérebro não apaga o que foi anotado");
  assert.deepEqual(L.trocaCerebro({ dias: { "2026-11-01": { s: 5, u: 3 } } }, o.cerebro).cfg, x.cerebro.cfg, "importar um arquivo de antes dos horários próprios não apaga os horários nem os itens");
  assert.deepEqual(o.apps, x.apps, "apps (o Diário e a Dieta já vêm no padrão)"); assert.deepEqual(o.oferecidos, ["diario", "dieta"]);
});

test("Diário: dias (humor, emoções, texto, coisa boa), páginas com etiquetas e margem, tranca e apagados sobrevivem", () => {
  const D = require("../../apps/diario/logica.js");
  const x = { v: 1, atualizado: 9, trancar: 0, apagados: ["d0"],
    dias: { "2026-12-10": { humor: 4, emo: ["focado", "grato", "uma palavra minha"], txt: "Estudei de manhã.\nTreinei à tarde.", bom: "Almoço com a família", em: 1796900000000 },
      "2026-12-09": { humor: 0, emo: [], txt: "Só escrevi.", bom: "", em: 1796800000000 } },
    paginas: [{ id: "p1", t: "Máquina de voar", txt: "Asas como as do [[Morcego]].", tags: ["ideias", "invenções"], margem: [{ id: "m1", t: "olhar o voo à noite", em: 1796900000000 }], fixa: true, criada: 1796700000000, editada: 1796900000000 }] };
  const o = D.limpar(x);
  assert.deepEqual(ida(D, "limpar", x), o);
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
});

test("Trilha (enem): registro de treino com n3 (acertos no nível 3) e registros antigos sobrevivem à validação e à junção", () => {
  const E = require("../../apps/enem/exercicios-logica.js");
  const novo = { ts: 2, d: "2026-12-08", t: "b", n: 20, ok: 19, n3: 9 }, antigo = { ts: 1, d: "2026-12-05", t: "d", n: 10, ok: 9 };
  const hab = { 0: { reg: [antigo, novo], extra: "campo desconhecido" } };
  const o = E.limparHab(JSON.parse(JSON.stringify(hab)));
  assert.deepEqual(o[0].reg, [antigo, novo]);
  assert.equal(o[0].extra, "campo desconhecido");
  const m = E.mesclarHab(o, { 0: { reg: [antigo] } });
  assert.deepEqual(m[0].reg, [antigo, novo], "junção não perde o n3 nem duplica");
  assert.ok(E.estadoTreino({ reg: [antigo] }, true).dom, "domínio antigo continua valendo");
});

/* Trilha: a junção e o backup moram no app.src.html, misturados com a tela. O teste recorta as funções do arquivo e roda as de verdade. */
function trilhaDoFonte() {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../apps/enem/fonte/app.src.html"), "utf8");
  const pega = (de, ate) => { const i = src.indexOf(de), f = src.indexOf(ate, i); assert.ok(i >= 0 && f > i, "trecho não encontrado no app.src.html: " + de); return src.slice(i, f); };
  const corpo = pega("const unir=", "async function sincronizar(") + "\n" + pega("function novo(){", "const INC=") + "\n" + pega("function textoBackup(){", "/* =====");
  const janela = { Listas: require("../../apps/enem/listas-mt.js"), Exercicios: require("../../apps/enem/exercicios-logica.js"), Redacao: require("../../apps/enem/redacao-logica.js"), Ciclo: require("../../apps/enem/ciclo-logica.js") };
  return new Function("window", "Listas", "Exercicios", "Ciclo", "INC", "hoje", "save", "let S={};" + corpo + ";return {novo,mescla,mesclaMapa,CAMPOS_SYNC,backup:x=>{S=x;return JSON.parse(textoBackup())}}")(janela, janela.Listas, janela.Exercicios, janela.Ciclo, {}, () => "2026-12-23", () => {});
}
const LISTAS = () => ({
  soma: { v: 2, r: { 1: { 0: [1, 1, 1797000000000], 99: [0, 3, 1797000000500] }, 2: { 0: [0, 1, 1797100000000] } }, s: [{ ts: 1797000000900, p: 0, n: 20, ok: 19, seg: 64, futuro: 1 }], extra: "campo desconhecido" },
  "papel:Triângulos": { v: 1, r: { 1: { 49: [1, 2, 1797000001000] } }, s: [] } });

const RED = () => ({
  sort: { r2024: { n: 2, ts: 1797000000000 }, p2016: { n: 1, ts: 1797000000300 } }, atual: { t: "p2016", ts: 1797000000300 },
  feitas: [{ t: "r2024", ts: 1797000000100 }, { t: "p2016", ts: 1797000000400, ap: 1 }],   // ap: apagada de propósito (Desfazer)
  lidas: { stela: { p: 3, mx: 3, ts: 1797000000600, fim: 1797000000600 }, gabriel: { p: 1, mx: 2, ts: 1797000000700 } }, extra: "campo desconhecido" });

test("Trilha (23/12/2026): Redação (temas sorteados, tema atual, escritas, apagadas e leituras) sobrevive à validação, à junção e à cópia em texto", () => {
  const L = require("../../apps/enem/redacao-logica.js"), T = trilhaDoFonte(), x = RED();
  assert.deepEqual(L.limpar(x), x); assert.deepEqual(ida(L, "limpar", x), x, "validar de novo não muda nada");
  assert.deepEqual(L.limpar(T.novo().red), T.novo().red, "estado novo já é válido"); assert.deepEqual(L.limpar(undefined), T.novo().red, "estado de antes da Redação ganha o campo vazio");
  const a = Object.assign(T.novo(), { red: RED() }), velho = T.novo(); delete velho.red;   // aparelho (ou arquivo do GitHub) com a versão antiga, sem o campo
  for (const m of [T.mescla(a, velho), T.mescla(velho, a), T.mescla(a, T.novo()), T.mescla(T.novo(), a)]) assert.deepEqual(m.red, x, "aparelho sem Redação não apaga nada");
  assert.deepEqual(T.mescla(velho, velho).red, T.novo().red);
  const b = Object.assign(T.novo(), { red: { sort: { r2024: { n: 1, ts: 1796000000000 }, r2019: { n: 1, ts: 1797000000900 } }, atual: { t: "r2019", ts: 1797000000900 }, feitas: [{ t: "p2016", ts: 1797000000400 }, { t: "r2019", ts: 1797000000950 }], lidas: { stela: { p: 1, mx: 1, ts: 1797000000990 }, luisa: { p: 1, mx: 1, ts: 5 } } } }), antes = JSON.stringify([a, b]);
  for (const m of [T.mescla(a, b).red, T.mescla(b, a).red]) assert.deepEqual(m, { sort: { r2024: { n: 2, ts: 1797000000000 }, p2016: x.sort.p2016, r2019: { n: 1, ts: 1797000000900 } }, atual: { t: "r2019", ts: 1797000000900 },
    feitas: [x.feitas[0], x.feitas[1], { t: "r2019", ts: 1797000000950 }], lidas: { stela: { p: 1, mx: 3, ts: 1797000000990, fim: 1797000000600 }, gabriel: x.lidas.gabriel, luisa: { p: 1, mx: 1, ts: 5 } }, extra: "campo desconhecido" }, "une os dois; a apagada continua apagada");
  assert.equal(JSON.stringify([a, b]), antes, "não mexe nos originais");
  assert.deepEqual(L.limpar(T.backup(a).red), x, "cópia em texto"); assert.ok(T.CAMPOS_SYNC.includes("red"), "vai na sincronização");
});

const CICLO = () => ({ ini: 1798600000000, u: 1798600000500, off: true, pesos: { MT: 5, CN: 3, CH: 0, LC: 2, RD: 1 },
  marcas: [{ ts: 1798600001000, a: "MT", t: "ok" }, { ts: 1798600002000, a: "CN", t: "pulo" }, { ts: 1798600003000, a: "RD", t: "ok", ap: true }] });   // ap: desfeita de propósito

test("Trilha (30/12/2026): ciclo de estudo (começo, pesos, desligado, marcas e desfeitas) sobrevive à validação, à junção e à cópia em texto, sem mexer no plano da semana", () => {
  const L = require("../../apps/enem/ciclo-logica.js"), T = trilhaDoFonte(), x = CICLO(), plano = { 1: "MT", 3: "CN" };
  assert.deepEqual(L.limpar(x), x); assert.deepEqual(ida(L, "limpar", x), x, "validar de novo não muda nada"); assert.equal(T.novo().ciclo, null, "estado novo: o app começa o ciclo ao abrir");
  const a = Object.assign(T.novo(), { ciclo: CICLO(), plano }), velho = Object.assign(T.novo(), { plano: { 5: "RD" } }); delete velho.ciclo;   // aparelho (ou arquivo do GitHub) com a versão antiga, sem o campo
  for (const m of [T.mescla(a, velho), T.mescla(velho, a), T.mescla(a, T.novo()), T.mescla(T.novo(), a)]) { assert.deepEqual(m.ciclo, x, "aparelho sem ciclo não apaga nada"); assert.equal(m.plano[1], "MT"); assert.equal(m.plano[3], "CN"); }
  assert.equal(T.mescla(a, velho).plano[5], "RD"); assert.equal(T.mescla(velho, velho).ciclo, null, "dois aparelhos antigos: continua sem ciclo, sem erro");
  const b = Object.assign(T.novo(), { ciclo: { ini: 1798600009000, u: 1798600009000, off: false, pesos: { MT: 2, CN: 2, CH: 2, LC: 2, RD: 2 }, marcas: [{ ts: 1798600002000, a: "CN", t: "pulo", ap: true }, { ts: 1798600009500, a: "LC", t: "ok" }] } }), antes = JSON.stringify([a, b]);
  for (const m of [T.mescla(a, b).ciclo, T.mescla(b, a).ciclo]) assert.deepEqual(m, Object.assign({}, b.ciclo, { marcas: [x.marcas[0], b.ciclo.marcas[0], x.marcas[2], b.ciclo.marcas[1]] }), "vale a configuração mais nova; as marcas dos dois se somam e a desfeita continua desfeita");
  assert.equal(JSON.stringify([a, b]), antes, "não mexe nos originais");
  assert.deepEqual(L.limpar(T.backup(a).ciclo), x, "cópia em texto"); assert.ok(T.CAMPOS_SYNC.includes("ciclo"), "vai na sincronização");
});

test("Trilha (31/12/2026): sessão registrada depois, corrigida ou apagada: vai na sincronização e na cópia; a apagada não volta e nenhuma outra some", () => {
  const T = trilhaDoFonte(), s = (ts, titulo, x) => Object.assign({ ts, titulo, min: 30, area: "MT" }, x), dep = s(30, "Anotada depois", { reg: 90, ini: 1, fim: 30 }), a = Object.assign(T.novo(), { estudo: [s(20, "B"), dep], estFora: { "10|A": 100 } }), velho = Object.assign(T.novo(), { estudo: [s(10, "A"), s(20, "B"), s(40, "C")] }); delete velho.estFora;
  for (const m of [T.mescla(a, velho), T.mescla(velho, a)]) { assert.deepEqual(m.estudo, [s(20, "B"), dep, s(40, "C")]); assert.deepEqual(m.estFora, { "10|A": 100 }); }
  assert.deepEqual(T.mescla(velho, velho).estudo.length, 3, "dois aparelhos antigos: nada some"); assert.deepEqual(T.novo().estFora, {}); assert.deepEqual(T.backup(a).estFora, a.estFora, "cópia em texto"); assert.ok(T.CAMPOS_SYNC.includes("estFora"), "vai na sincronização");
  const volta = Object.assign(T.novo(), { estudo: [s(10, "A")], estFora: { "10|A": -200 } }); for (const m of [T.mescla(a, volta), T.mescla(volta, a)]) assert.ok(m.estudo.some(e => e.titulo === "A"), "restaurada de uma cópia: volta em todos os aparelhos");
});

test("Trilha (31/12/2026): sessão corrigida (org = chave da primeira versão, cor = quando): em qualquer ordem fica uma versão só, a última, e nada além dela some", () => {
  const T = trilhaDoFonte(), s = (ts, titulo, x) => Object.assign({ ts, titulo, min: 30, area: "MT" }, x), junto = (x, y) => [T.mescla(x, y), T.mescla(y, x)];
  const nova = s(12, "A certa", { org: "10|A", cor: 100, extra: "campo desconhecido" }), novo = Object.assign(T.novo(), { estudo: [nova, s(20, "B")], estFora: { "10|A": 100 } }), velho = Object.assign(T.novo(), { estudo: [s(10, "A"), s(20, "B"), s(40, "C")] }); delete velho.estFora;
  for (const m of junto(novo, velho)) assert.deepEqual(m.estudo, [nova, s(20, "B"), s(40, "C")], "a versão antiga não volta e org, cor e o campo desconhecido ficam");
  const outra = Object.assign(T.novo(), { estudo: [s(15, "A de novo", { org: "10|A", cor: 200 }), s(50, "D")], estFora: { "10|A": 200 } });
  for (const m of junto(novo, outra)) assert.deepEqual(m.estudo.map(e => e.titulo).sort(), ["A de novo", "B", "D"], "corrigida nos dois aparelhos: vale a última, uma vez só");
  assert.deepEqual(T.backup(novo).estudo, novo.estudo, "cópia em texto leva org e cor");
});

test("Trilha (23/12/2026): listas de Matemática (voltas, respostas, tentativas, rodadas) sobrevivem à validação e à junção", () => {
  const L = require("../../apps/enem/listas-mt.js"), x = LISTAS();
  assert.deepEqual(L.limpar(x), x); assert.deepEqual(ida(L, "limpar", x), x, "validar de novo não muda nada");
  for (const vazio of [undefined, null, {}]) { assert.deepEqual(L.mesclar(x, vazio), x, "junção com aparelho sem listas"); assert.deepEqual(L.mesclar(vazio, x), x); }
  const outro = { soma: { v: 1, r: { 1: { 1: [1, 1, 1797000000100], 99: [1, 4, 1797000009000] } }, s: [{ ts: 1797000009100, p: 4, n: 1, ok: 1, seg: 5 }] } }, m = L.mesclar(x, outro);
  assert.deepEqual(m.soma.r[1], { 0: x.soma.r[1][0], 1: outro.soma.r[1][1], 99: outro.soma.r[1][99] }, "une as respostas; a mais recente vale");
  assert.deepEqual(m.soma.r[2], x.soma.r[2]); assert.equal(m.soma.v, 2); assert.equal(m.soma.s.length, 2); assert.equal(m.soma.extra, "campo desconhecido"); assert.deepEqual(m["papel:Triângulos"], x["papel:Triângulos"]);
});

test("Trilha (23/12/2026): aparelhos em listas diferentes (um na 2, outro na 3) juntam sem perder nenhuma resposta", () => {
  const L = require("../../apps/enem/listas-mt.js"), T = trilhaDoFonte(), cheia = (t, n = 100) => Object.fromEntries(Array.from({ length: n }, (_, k) => [k, [k % 9 ? 1 : 0, 1, t + k]]));
  const N = "papel:Química orgânica (funções, reações, hidrocarbonetos)", t1 = 1797000000000, t2 = 1797100000000, t3 = 1797200000000;
  const a = { soma: { v: 2, r: { 1: cheia(t1), 2: Object.assign(cheia(t2, 40), { 0: [1, 2, t3 + 900] }) }, s: [{ ts: t1 + 200, v: 1, p: 4, n: 20, ok: 18, seg: 60 }, { ts: t3 + 950, v: 2, p: 0, n: 1, ok: 1, seg: 3 }] }, [N]: { v: 1, r: { 1: { 0: [1, 1, t1] } }, s: [] } };
  const b = { soma: { v: 3, r: { 1: cheia(t1), 2: cheia(t2), 3: cheia(t3, 5) }, s: [{ ts: t1 + 200, v: 1, p: 4, n: 20, ok: 18, seg: 60 }, { ts: t3 + 10, v: 3, p: 0, n: 5, ok: 4, seg: 12 }] }, [N]: { v: 2, r: { 1: cheia(t1 + 1, 50), 2: { 49: [0, 1, t2] } }, s: [] } };
  const ea = Object.assign(T.novo(), { listas: a }), eb = Object.assign(T.novo(), { listas: b }), antes = JSON.stringify([ea, eb]);
  for (const m of [T.mescla(ea, eb).listas, T.mescla(eb, ea).listas]) {
    assert.equal(m.soma.v, 3); assert.equal(m[N].v, 2);
    assert.deepEqual(m.soma.r, { 1: b.soma.r[1], 2: Object.assign({}, b.soma.r[2], { 0: [1, 2, t3 + 900] }), 3: b.soma.r[3] }, "a errada refeita no aparelho atrasado vale, na lista dela");
    assert.deepEqual(m[N].r, b[N].r); assert.deepEqual(m.soma.s, [a.soma.s[0], b.soma.s[1], a.soma.s[1]], "rodadas com o número da lista, sem duplicar");
    assert.deepEqual(L.limpar(m), m); assert.deepEqual(ida(L, "limpar", m), m); assert.deepEqual(L.mesclar(m, a), m, "o aparelho atrasado juntar de novo não muda nada");
  }
  assert.equal(JSON.stringify([ea, eb]), antes, "não mexe nos originais");
});

test("Trilha (23/12/2026): junção de aparelhos do app (mescla) leva listas, aulas assistidas e o ponto da aula", () => {
  const T = trilhaDoFonte(), base = T.novo(); assert.deepEqual(base.listas, {}, "estado novo já tem listas");
  const a = Object.assign(T.novo(), { listas: LISTAS(), mapa: {
    X: { status: "Em estudo", etapas: { video: true }, vid: 1, va: "aaaaaaaaaaa", vs: { v1: 100, v2: -300, v3: 50 }, aula: { p: 2, ab: { "0-1": 1 }, esc: 1, ts: 10 } },
    Antigo: { status: "Em estudo", etapas: { video: true }, vid: 1 } } });
  const b = Object.assign(T.novo(), { mapa: { X: { status: "Estudado", etapas: { texto: true }, vs: { v1: -200, v2: 200, v4: 70 }, aula: { p: 5, ab: {}, alt: "C", ts: 20 } }, Antigo: { status: "Em estudo", etapas: {} }, SoB: { status: "Em estudo", vs: { v9: 1 }, aula: { p: 1, ts: 3 } } } });
  delete b.listas;   // aparelho com a versão antiga do app
  for (const m of [T.mescla(a, b), T.mescla(b, a)]) {
    assert.deepEqual(m.listas, LISTAS());
    assert.deepEqual(m.mapa.X.vs, { v1: -200, v2: -300, v3: 50, v4: 70 }, "assistida ou desmarcada: vale o toque mais recente");
    assert.deepEqual(m.mapa.X.aula, { p: 5, ab: { "0-1": 1 }, esc: 1, alt: "C", ts: 20, mx: 5 }, "ponto da aula mais recente, com as pausas e respostas dos dois");
    assert.deepEqual(m.mapa.X.etapas, { video: true, texto: true }); assert.equal(m.mapa.X.va, "aaaaaaaaaaa"); assert.equal(m.mapa.X.vid, 1);
    assert.deepEqual(m.mapa.Antigo, { status: "Em estudo", etapas: { video: true }, vid: 1, revs: 0, perg: [], fotos: [] }, "assistido no formato antigo (sem vs) continua valendo");
    assert.deepEqual(m.mapa.SoB, b.mapa.SoB, "conteúdo que só existe num aparelho");
  }
});

test("Trilha (23/12/2026): abrir a aula em outro aparelho não apaga o ponto, as pausas nem a resposta", () => {
  const T = trilhaDoFonte(), jt = (x, y) => [[x, y], [y, x]].map(([p, q]) => T.mescla(Object.assign(T.novo(), { mapa: { X: { aula: p } } }), Object.assign(T.novo(), { mapa: { X: { aula: q } } })).mapa.X.aula);
  const cheia = { p: 5, ab: { "5-0": 1 }, alt: "C", esc: 1, ts: 1000 };
  for (const m of jt({ p: 0, ab: {}, ts: 0 }, cheia)) assert.deepEqual(m, Object.assign({ mx: 5 }, cheia), "só abriu: nada muda");
  for (const m of jt({ p: 1, ab: { "1-0": 1 }, mx: 1, ts: 2000 }, cheia)) assert.deepEqual(m, { p: 1, ab: { "5-0": 1, "1-0": 1 }, alt: "C", esc: 1, mx: 5, ts: 2000 }, "continuou no outro: abre onde usou por último e guarda até onde chegou (mx)");
});

test("Trilha (23/12/2026): link próprio de vídeo continua valendo depois de sincronizar com a escolha antiga", () => {
  const T = trilhaDoFonte(), a = Object.assign(T.novo(), { mapa: { X: { va: "", lkVideo: "https://youtu.be/dQw4w9WgXcQ" } } }), b = Object.assign(T.novo(), { mapa: { X: { va: "JBP0ryUtJmg" } } });
  assert.equal(T.mescla(a, b).mapa.X.va, ""); assert.equal(T.mescla(a, b).mapa.X.lkVideo, "https://youtu.be/dQw4w9WgXcQ");
});

test("Trilha (23/12/2026): sincronização e cópia em texto levam todo o progresso, inclusive listas, motivo, incompletas, plano, Redação e ciclo", () => {
  const T = trilhaDoFonte();
  for (const k of ["tent", "rev", "fav", "nota", "risc", "motivo", "sims", "rep", "estudo", "mapa", "lac", "plano", "incom", "listas", "red", "ciclo"]) assert.ok(T.CAMPOS_SYNC.includes(k), "CAMPOS_SYNC sem " + k);
  const x = Object.assign(T.novo(), { tent: [{ q: "q1", ts: 1 }], rev: { q1: 1 }, fav: { q1: 1 }, nota: { q1: "n" }, risc: { q1: 1 }, sims: [{ id: "s", ini: 5, ts: 9 }], rep: [1], estudo: [{ ts: 1, titulo: "t" }], perfil: "p", lac: [{ duvida: "d" }],
    mapa: { X: { vs: { v1: -5 }, va: "v1", aula: { p: 1, ts: 2 } } }, motivo: { q1: "distração" }, incom: { q2: 1 }, plano: { 1: "MT" }, listas: LISTAS(), red: RED(), ciclo: CICLO(), rasc: { X: "rascunho do resumo" } });
  const bk = T.backup(JSON.parse(JSON.stringify(x))); assert.equal(bk.tipo, "progresso-enem"); assert.deepEqual(bk.rasc, x.rasc, "rascunho de resumo");
  for (const k of T.CAMPOS_SYNC) if (!["packIds", "seedOk"].includes(k)) assert.deepEqual(bk[k], x[k], "cópia em texto sem " + k);   // provas baixadas se baixam de novo
});

test("Dieta (20/12/2026): perfil, meta, refeições renomeadas, não como, dias com itens e água, pesagens (apagada kg 0), alimentos próprios, refeições salvas, cardápio, bebida, revisões e apagados sobrevivem", () => {
  const D = require("../../apps/dieta/logica.js");
  const refs = D.REFEICOES.map(r => Object.assign({}, r, r.id === "jantar" ? { n: "Janta" } : r.id === "ceia" ? { on: false } : r.id === "lanche-m" ? { on: true } : {}));
  const plano = Object.assign(D.montarCardapio({ kcal: 2100, prot: 150, refeicoes: refs, evitar: ["f:lactose"], semente: 3, meus: [], ini: "2026-12-21" }), { u: 1796950000000 });
  const x = { v: 1, atualizado: 1796960000000,
    perfil: { sexo: "f", ano: 1999, alt: 163, peso: 74.5, alvo: 65, ativ: 1.375, obj: "perder", ritmo: 0.5, prot: 1.6, u: 1796900000000 },
    meta: { kcal: 1750, p: 119, c: 190, g: 49, f: 25, gasto: 2120, tmb: 1450, avisos: [], manual: true, desde: "2026-12-01", u: 1796900000001 },
    cfg: { refeicoes: refs, evitar: ["f:lactose", "jilo"], copos: 9, aguaMeta: 2750,
      recip: [{ id: "copo", n: "Copo", ml: 250 }, { id: "garrafa", n: "Garrafa", ml: 1000 }, { id: "r-caneca", n: "Caneca do trabalho", ml: 400 }], u: 1796900000002 },
    dias: { "2026-12-19": { itens: [
        { id: "a1", r: "cafe", a: "tapioca", n: "Tapioca (goma hidratada)", t: "cereal", q: 1, m: "tapioca média", gr: 60, kcal: 144, p: 0, c: 35.4, g: 0, f: 0.3, alc: 0, pl: "pl:2026-12-19:cafe", u: 1796880000000 },
        { id: "a2", r: "lanche-m", a: "", n: "Salgado da cantina", t: "", q: 1, m: "porção", gr: 0, kcal: 310, p: 9, c: 0, g: 0, f: 0, alc: 0, pl: "", u: 1796885000000 },
        { id: "a3", r: "jantar", a: "vinho", n: "Vinho tinto seco", t: "alcool", q: 1, m: "taça (150 ml)", gr: 150, kcal: 128, p: 0.2, c: 3.9, g: 0, f: 0, alc: 14.3, pl: "", u: 1796890000000 }],
      agua: { n: 7, ml: 2150, reg: [{ t: 1796889000000, ml: 400, n: "Caneca do trabalho" }], u: 1796890000001 } },   // 7 copos antigos (1750 ml) + 400 ml
      "2026-12-18": { itens: [], agua: { n: 4, ml: 1000, u: 1796800000000 } },
      "2026-12-17": { itens: [], agua: { ml: 0, reg: [], u: 1796700000005 } } },
    pesos: { "2026-12-01": { kg: 75.2, u: 1796100000000 }, "2026-12-08": { kg: 0, u: 1796700000000 }, "2026-12-19": { kg: 74.4, u: 1796880000000 } },
    meus: [{ id: "m-1", n: "Bolo de caneca", t: "doce", kcal: 280, p: 8, c: 35, g: 11, f: 3, med: [{ n: "caneca", q: 120 }], s: "P", ml: 0, alc: 0, u: 1796000000000 }],
    salvas: [{ id: "s1", n: "Café de sempre", r: "cafe", itens: [{ a: "cuscuz", n: "Cuscuz de milho cozido", t: "cereal", q: 1, m: "fatia média", gr: 120, kcal: 136, p: 2.6, c: 30.4, g: 0.8, f: 2.5, alc: 0 }], u: 1796500000000 }],
    plano,
    bebida: { desde: "2026-12-01", cerveja: 0, destilado: 1, vinho: 4, caipirinha: 2, u: 1796100000000 },
    checkins: [{ d: "2026-12-15", de: 1800, para: 1750, gasto: 2120, obs: 2050, ok: "aplicado", u: 1796700000000 }],
    apagados: ["a0", "s0"] };
  const o = D.limpar(x);
  assert.deepEqual(ida(D, "limpar", x), o, "validar de novo não muda nada");
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
  assert.deepEqual(D.limpar({ tipo: "atlas-dieta", dados: x }), o, "arquivo exportado");
  const m = D.mesclar(x, D.padrao());
  for (const k of Object.keys(x)) if (k !== "dias") assert.deepEqual(m[k], x[k], "junção com aparelho vazio: " + k);
  assert.deepEqual(m.dias, x.dias, "junção com aparelho vazio: dias");
});

test("Dieta: formato antigo da água (copos) migra para ml sem perder o número de copos", () => {
  const D = require("../../apps/dieta/logica.js");
  const o = D.limpar({ cfg: { copos: 10, u: 5 }, dias: { "2026-12-10": { itens: [], agua: { n: 5, u: 1796000000000 } }, "2026-12-11": { agua: { n: 3 } } } });
  assert.deepEqual(o.dias["2026-12-10"].agua, { ml: 1250, n: 5, u: 1796000000000 }, "5 copos = 1250 ml, n guardado");
  assert.deepEqual(o.dias["2026-12-11"].agua, { ml: 750, n: 3, u: 0 }, "sem u também fica");
  assert.equal(o.cfg.copos, 10, "copos antigo guardado"); assert.equal(o.cfg.aguaMeta, 2500, "meta de 10 copos = 2500 ml à mão");
  assert.equal(D.limpar({ cfg: { copos: 0 } }).cfg.aguaMeta, -1, "0 copos: continua sem cartão");
  assert.equal(D.limpar({ cfg: { copos: 8 } }).cfg.aguaMeta, 0, "8 copos (padrão antigo): automática");
  assert.deepEqual(ida(D, "limpar", o), o, "validar de novo não muda nada");
});
