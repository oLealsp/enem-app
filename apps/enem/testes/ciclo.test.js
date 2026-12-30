// Ciclo de estudo (30/12/2026): a roda das matérias (ciclo-logica.js). Pesos, estado S.ciclo (limpar e mesclar), o que faz a roda andar e qual conteúdo vem.
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../ciclo-logica.js"), Q = require("../fonte/dados/questoes-conteudo.json"), ORDEM = require("../fonte/dados/trilha-ordem.json").areas, ANTES = require("../fonte/dados/ligacoes.json").antes;
const T0 = 1798600000000, MIN = 60000, H = 60 * MIN;   // T0: começo fictício do ciclo
const copia = x => JSON.parse(JSON.stringify(x));
const congela = x => { if (x && typeof x === "object") { Object.values(x).forEach(congela); Object.freeze(x); } return x; };
const conta = o => Object.fromEntries(C.AREAS.map(a => [a, o.filter(x => x === a).length]));
const grudes = o => o.filter((a, i) => o.length > 1 && a === o[(i + 1) % o.length]).length;   // vizinhos iguais, com o fim ligado no começo
const P = (MT, CN, CH, LC, RD) => ({ MT, CN, CH, LC, RD });
const areaDe = e => e.area || "";
const sessao = (n, area, min, mais) => Object.assign({ ts: T0 + n * H, area, min, titulo: "Sessão fictícia" }, mais);
const anda = (estudo, ci) => { const c = C.limpar(Object.assign({ ini: T0 }, ci)); return C.andar(c, C.eventos(estudo, areaDe, c)); };
const onde = r => [r.volta, r.feitas.length, r.fila[0].a];   // [volta, feitas, de quem é a vez]
const PADRAO = "MT CN MT LC MT CN RD MT CH LC CN CH".split(" ");

/* a trilha de verdade, no formato que o app passa para a roda: Matemática é uma fila só; "(sem disciplina)" é a Leitura (Geral) */
const SIGLA = { "Matemática": "MT", "Linguagens": "LC", "Ciências Humanas": "CH", "Ciências da Natureza": "CN" }, nomeD = d => d === "(sem disciplina)" ? "Geral" : d;
const ARV = {}; for (const a in ORDEM) { const l = Object.entries(ORDEM[a]).map(([d, x]) => ({ d: nomeD(d), l: x.map(y => y[0]) })); ARV[SIGLA[a]] = SIGLA[a] === "MT" ? [{ d: "Matemática", l: l.flatMap(x => x.l) }] : l; }
const TODOS = Object.values(ARV).flat().flatMap(x => x.l);
const d = o => Object.assign({ fin: [], vis: new Set(), est: new Set(), and: {}, antes: {}, hist: {}, acerto: {} }, o);

/* ---------- a volta ---------- */
test("roda: o padrão tem 12 vezes, começa em Matemática e nunca repete a área lado a lado, nem do fim para o começo", () => {
  const o = C.roda(C.PESOS); assert.equal(o.length, 12); assert.equal(o[0], "MT"); assert.deepEqual(conta(o), C.PESOS); assert.equal(grudes(o), 0, o.join(" ")); assert.deepEqual(o, PADRAO);
  assert.deepEqual(C.roda(), o, "sem pesos vale o padrão"); assert.deepEqual(C.roda(C.PESOS), o, "a mesma volta sempre");
});

test("roda: em todas as combinações de 0 a 8, cada área aparece o número de vezes pedido", () => {
  let n = 0; const ruins = [];
  for (let m = 0; m <= 8; m++) for (let a = 0; a <= 8; a++) for (let h = 0; h <= 8; h++) for (let l = 0; l <= 8; l++) for (let r = 0; r <= 8; r++) {
    if (!(m + a + h + l + r)) continue; n++; const p = P(m, a, h, l, r), c = conta(C.roda(p)); if (C.AREAS.some(x => c[x] !== p[x])) ruins.push(JSON.stringify(p));
  }
  assert.equal(n, 9 ** 5 - 1); assert.deepEqual(ruins, []);
});

test("roda: pesos estranhos não travam nem perdem vezes", () => {
  assert.deepEqual(C.roda(P(0, 0, 0, 0, 0)), PADRAO, "tudo zero volta ao padrão");
  assert.deepEqual(C.roda(P(0, 0, 3, 0, 0)), ["CH", "CH", "CH"], "uma área só"); assert.deepEqual(C.roda(P(0, 0, 0, 0, 1)), ["RD"], "uma vez só");
  const semMt = C.roda(P(0, 3, 2, 2, 1)); assert.ok(!semMt.includes("MT")); assert.equal(semMt.length, 8); assert.equal(grudes(semMt), 0, semMt.join(" "));
  const muita = C.roda(P(8, 1, 1, 1, 1)); assert.deepEqual(conta(muita), P(8, 1, 1, 1, 1)); assert.equal(grudes(muita), 4, "8 de 12: quatro repetições é o mínimo possível");
  for (const x of [null, "x", 7, [], { MT: "4" }, { MT: NaN, CN: Infinity }]) assert.deepEqual(C.roda(x), PADRAO, "valor inválido vira o padrão: " + JSON.stringify(x));
  assert.deepEqual(conta(C.roda({ MT: 99, CN: -3, CH: 2.4, LC: 1.6, RD: 1 })), P(8, 0, 2, 2, 1), "acima de 8, negativo e quebrado são ajustados");
});

/* defeito corrigido em 30/12/2026: a troca de lugares parava antes da solução */
test("roda: quando dá para não repetir a área em seguida, ela não repete (4 1 1 1 1 repetia Matemática do fim para o começo)", () => {
  const ruins = [];
  for (let m = 0; m <= 8; m++) for (let a = 0; a <= 8; a++) for (let h = 0; h <= 8; h++) for (let l = 0; l <= 8; l++) for (let r = 0; r <= 8; r++) {
    const n = m + a + h + l + r, mx = Math.max(m, a, h, l, r); if (n < 2) continue; const o = C.roda(P(m, a, h, l, r)); if (grudes(o) > (mx === n ? n : Math.max(0, 2 * mx - n))) ruins.push([m, a, h, l, r].join(" ") + " = " + o.join(" "));
  }
  assert.equal(grudes(C.roda(P(4, 1, 1, 1, 1))), 0, C.roda(P(4, 1, 1, 1, 1)).join(" ")); assert.equal(ruins.length, 0, ruins.length + " combinações, ex.: " + ruins.slice(0, 3).join(" | "));
});

/* ---------- estado S.ciclo ---------- */
/* apontado pelo guardião em 30/12/2026: um aparelho nesta versão não pode apagar campo criado por uma versão mais nova */
test("limpar e mesclar: campo de uma versão mais nova fica, na raiz e em cada marca", () => {
  const novo = { ini: T0, u: 5, pesos: P(4, 3, 2, 2, 1), marcas: [{ ts: T0 + 1, a: "MT", t: "ok", nota: "x" }], meta: { n: 3 } }, velho = { ini: T0, u: 9, pesos: P(8, 0, 2, 2, 1), marcas: [{ ts: T0 + 1, a: "MT", t: "ok" }] };
  assert.deepEqual(C.limpar(novo).meta, { n: 3 }); assert.equal(C.limpar(novo).marcas[0].nota, "x");
  for (const m of [C.mesclar(novo, velho), C.mesclar(velho, novo)]) { assert.deepEqual(m.meta, { n: 3 }); assert.equal(m.marcas.length, 1); assert.equal(m.marcas[0].nota, "x"); assert.equal(m.pesos.MT, 8); }
});
test("mesclar: ligar ou desligar num aparelho não desfaz os pesos ajustados no outro", () => {
  const A = { ini: T0 + 9, u: 100, pesos: P(8, 1, 1, 1, 1) }, B = { ini: T0, u: 0, off: true, uo: 200, pesos: P(4, 3, 2, 2, 1) };
  for (const m of [C.mesclar(A, B), C.mesclar(B, A)]) { assert.deepEqual(m.pesos, P(8, 1, 1, 1, 1)); assert.equal(m.off, true); assert.equal(m.ini, T0 + 9); assert.equal(m.uo, 200); assert.equal(m.u, 100); }
  assert.equal(C.mesclar({ ini: T0, u: 3, off: true }, { ini: T0, u: 7, off: false }).off, false, "sem uo (não deveria existir), vale a configuração mais recente");
});

const CHEIO = () => ({ ini: T0, u: T0 + 5, off: true, pesos: P(5, 0, 8, 1, 2), marcas: [{ ts: T0 + 10, a: "MT", t: "ok" }, { ts: T0 + 20, a: "CN", t: "pulo", ap: true }, { ts: T0 + 30, a: "RD", t: "pulo" }] });
const VAZIO = { ini: 0, u: 0, off: false, pesos: P(4, 3, 2, 2, 1), marcas: [] };

test("limpar: nenhum campo válido se perde, e validar de novo não muda nada", () => {
  const x = congela(CHEIO()); assert.deepEqual(C.limpar(x), CHEIO()); assert.deepEqual(C.limpar(copia(C.limpar(x))), CHEIO());
  assert.deepEqual(C.limpar({ ini: T0 }), Object.assign({}, VAZIO, { ini: T0 }), "começo do ciclo, como o app cria");
});

test("limpar: undefined, null e valores estranhos viram o padrão, sem estragar o resto", () => {
  for (const x of [undefined, null, 0, "texto", [], {}, { ini: "ontem", u: NaN, off: "sim", pesos: "x", marcas: {} }, { ini: -1, u: -1, off: 1, pesos: null, marcas: null }]) assert.deepEqual(C.limpar(x), VAZIO, JSON.stringify(x));
  assert.deepEqual(C.limpar({ ini: T0, pesos: { MT: 6, CN: "3", XX: 9 } }).pesos, P(6, 3, 2, 2, 1), "peso estranho vira o padrão dele; os outros ficam"); assert.deepEqual(C.limpar({ pesos: P(0, 0, 0, 0, 0) }).pesos, C.PESOS, "tudo zero não deixa a roda vazia");
  const m = { ts: T0, a: "MT", t: "ok" }; assert.deepEqual(C.limpar({ marcas: [null, "x", { ts: 0, a: "MT", t: "ok" }, { ts: T0, a: "OU", t: "ok" }, { ts: T0, a: "MT", t: "outro" }, m, copia(m)] }).marcas, [m], "marca inválida sai, repetida fica uma vez");
  const p = C.limpar(null).pesos; p.MT = 0; assert.equal(C.PESOS.MT, 4, "mexer no resultado não muda o padrão");
});

const dosDois = (a, b, espera, msg) => { congela(a); congela(b); for (const m of [C.mesclar(a, b), C.mesclar(b, a)]) assert.deepEqual(m, espera, msg); };
test("mesclar: a configuração mais nova vale inteira, em qualquer ordem", () => {
  const velho = { ini: T0, u: T0 + 100, off: false, pesos: P(4, 3, 2, 2, 1), marcas: [] }, novo = { ini: T0 + 200, u: T0 + 200, off: true, pesos: P(1, 0, 5, 2, 0), marcas: [] };
  dosDois(velho, novo, novo, "pesos, começo e desligado vêm do mesmo aparelho"); dosDois({ ini: T0 - 900 }, novo, novo, "quem nunca mexeu não puxa o começo para trás");
  dosDois({ ini: 0, u: T0 + 300, pesos: P(2, 2, 2, 2, 2) }, velho, { ini: T0, u: T0 + 300, off: false, pesos: P(2, 2, 2, 2, 2), marcas: [] }, "sem começo no mais novo, vale o do outro");
});

test("mesclar: sem mudança nos dois, vale o começo mais antigo; aparelho sem ciclo não apaga nada", () => {
  dosDois({ ini: T0 + 50 }, { ini: T0 }, Object.assign({}, VAZIO, { ini: T0 })); dosDois({ ini: 0 }, { ini: T0 }, Object.assign({}, VAZIO, { ini: T0 }), "começo zerado não conta como o mais antigo");
  for (const v of [undefined, null, {}]) dosDois(CHEIO(), v, CHEIO()); assert.deepEqual(C.mesclar(null, undefined), VAZIO); assert.deepEqual(C.mesclar(CHEIO(), CHEIO()), CHEIO(), "juntar com ele mesmo não muda nada");
});

test("mesclar: marcas se somam sem repetir, em ordem, e a desfeita continua desfeita", () => {
  const ok = (n, a, mais) => Object.assign({ ts: T0 + n, a, t: "ok" }, mais), a = { ini: T0, marcas: [ok(1, "MT"), ok(3, "CH"), ok(5, "CN", { ap: true })] }, b = { ini: T0, u: T0 + 9, marcas: [ok(5, "CN"), ok(3, "CH"), ok(2, "LC"), ok(1, "MT", { ap: true })] };
  dosDois(a, b, Object.assign({}, VAZIO, { ini: T0, u: T0 + 9, marcas: [ok(1, "MT", { ap: true }), ok(2, "LC"), ok(3, "CH"), ok(5, "CN", { ap: true })] }));
  const m = C.mesclar(a, b); assert.deepEqual(C.mesclar(m, a), m, "o aparelho atrasado juntar de novo não muda nada"); assert.deepEqual(C.mesclar(b, m), m);
});

/* ---------- o que faz a roda andar ---------- */
test("andar: roda nova começa na volta 1, com Matemática, e uma sessão de 20 min ou mais vale uma vez", () => {
  assert.deepEqual(onde(anda([])), [1, 0, "MT"]); assert.equal(anda([]).n, 12); assert.deepEqual(onde(anda(undefined)), [1, 0, "MT"], "sem histórico de estudo");
  assert.deepEqual(onde(anda([sessao(1, "MT", 19)])), [1, 0, "MT"], "19 min ainda não"); assert.deepEqual(onde(anda([sessao(1, "MT", 20)])), [1, 1, "CN"], "20 min");
  const r = anda([sessao(1, "MT", 180)]); assert.deepEqual(onde(r), [1, 1, "CN"], "3 horas também valem uma vez"); assert.deepEqual(r.feitas, [0]); assert.equal(r.fila.length, 11);
});

test("andar: sessões curtas da mesma área se somam, sem misturar com as outras", () => {
  assert.deepEqual(onde(anda([sessao(1, "MT", 10), sessao(2, "MT", 10)])), [1, 1, "CN"]); assert.deepEqual(onde(anda([sessao(1, "MT", 10), sessao(2, "CN", 10)])), [1, 0, "MT"], "10 de cada área não vale");
  const r = anda([sessao(1, "MT", 10), sessao(2, "CN", 15), sessao(3, "MT", 12)]); assert.deepEqual(onde(r), [1, 1, "CN"]); assert.equal(r.soma.CN, 15, "os 15 min de Natureza continuam valendo"); assert.equal(r.soma.MT, 0, "depois da vez, a soma recomeça");
  assert.deepEqual(onde(anda([sessao(3, "MT", 12), sessao(1, "MT", 10)])), [1, 1, "CN"], "a ordem da lista não importa, só o horário");
});

test("andar: estudar uma área fora de ordem marca a vez dela e não muda a atual", () => {
  const r = anda([sessao(1, "CH", 25)]); assert.deepEqual(onde(r), [1, 1, "MT"]); assert.deepEqual(r.feitas, [8], "a primeira vez de Humanas na volta"); assert.equal(r.fila.filter(x => x.a === "CH").length, 1);
  const s = anda([sessao(1, "RD", 25), sessao(2, "RD", 25)]); assert.deepEqual(onde(s), [1, 1, "MT"], "segunda Redação na mesma volta não tira a vez de ninguém"); assert.deepEqual(s.feitas, [6]);
  assert.deepEqual(onde(anda([sessao(1, "OU", 60), sessao(2, "", 60)])), [1, 0, "MT"], "estudo de fora das áreas não mexe na roda");
});

test("andar: deixar para depois manda para o fim da volta; pular a última fecha a volta", () => {
  const pulo = (n, a) => ({ ts: T0 + n * H, a, t: "pulo" }), r = anda([], { marcas: [pulo(1, "MT")] });
  assert.deepEqual(onde(r), [1, 0, "CN"]); assert.equal(r.fila.length, 12, "ninguém some"); assert.deepEqual(r.fila.at(-1), { i: 0, a: "MT" });
  const uma = { pesos: P(1, 1, 0, 0, 0) }, f = anda([sessao(1, "MT", 25)], Object.assign({ marcas: [pulo(2, "CN")] }, uma)); assert.deepEqual(onde(f), [2, 0, "MT"], "só faltava ela: a volta fecha");
  assert.deepEqual(onde(anda([], { pesos: P(0, 0, 0, 0, 1), marcas: [pulo(1, "RD"), pulo(2, "RD")] })), [3, 0, "RD"], "uma vez só na roda não trava");
  const ok = anda([], { marcas: [{ ts: T0 + H, a: "MT", t: "ok" }] }); assert.deepEqual(onde(ok), [1, 1, "CN"], "Já estudei anda uma vez");
  assert.deepEqual(onde(anda([], { marcas: [{ ts: T0 + H, a: "MT", t: "ok", ap: true }, Object.assign(pulo(2, "MT"), { ap: true })] })), [1, 0, "MT"], "marca desfeita não vale");
});

test("eventos: Finalizado sem sessão por perto vale uma vez; com sessão por perto não conta duas", () => {
  const fim = (n, area) => ({ ts: T0 + n * H, area, titulo: "Finalizado: Conteúdo fictício" });
  assert.deepEqual(onde(anda([fim(5, "MT")])), [1, 1, "CN"], "sozinho"); assert.deepEqual(onde(anda([fim(5, "MT"), fim(9, "MT")])), [1, 2, "CN"], "dois conteúdos finalizados, duas vezes");
  assert.deepEqual(onde(anda([sessao(4, "MT", 25), fim(5, "MT")])), [1, 1, "CN"], "uma hora depois da sessão"); assert.deepEqual(onde(anda([fim(4.8, "MT"), sessao(5, "MT", 25)])), [1, 1, "CN"], "durante a sessão");
  assert.deepEqual(onde(anda([sessao(4, "MT", 25), fim(7, "MT")])), [1, 1, "CN"], "no limite de 3 horas"); assert.deepEqual(onde(anda([sessao(4, "MT", 25), fim(7.1, "MT")])), [1, 2, "CN"], "mais de 3 horas depois: outra vez");
  assert.deepEqual(onde(anda([sessao(4, "CN", 25), fim(5, "MT")])), [1, 2, "MT"], "sessão de outra área não esconde o finalizado"); assert.deepEqual(onde(anda([Object.assign(fim(5, "MT"), { min: 0 }), { ts: T0 + H, area: "MT", titulo: "Revisão 1: Conteúdo fictício" }])), [1, 1, "CN"], "outros registros sem minutos não contam");
  const pausada = sessao(5, "MT", 25, { ini: T0 + 2 * H }); assert.deepEqual(onde(anda([fim(3, "MT"), pausada])), [1, 1, "CN"], "sessão pausada: vale o começo guardado (ini)");
});

/* defeito corrigido em 30/12/2026: o treino registra a própria duração e o cronômetro registra a sessão inteira; os dois juntos andavam duas vezes */
test("eventos: treino feito dentro do cronômetro da mesma área é o mesmo tempo, e vale uma vez só", () => {
  const foco = { ts: T0 + 30 * MIN, ini: T0, fim: T0 + 30 * MIN, min: 30, area: "MT", titulo: "Conteúdo fictício" }, treino = (fim, min) => ({ ts: T0 + fim * MIN, area: "MT", min, titulo: "Treino: item fictício" });
  assert.deepEqual(onde(anda([treino(20, 15), foco])), [1, 1, "CN"], "treino de 15 min dentro de 30");
  assert.deepEqual(onde(anda([treino(28, 22), foco])), [1, 1, "CN"], "treino de 22 min dentro de 30"); assert.deepEqual(onde(anda([treino(13, 11), treino(28, 11), foco])), [1, 1, "CN"], "dois treinos de 11 min dentro de 30");
});

/* defeito corrigido em 30/12/2026: na sessão longa, o que sobrava do cronômetro passava de 20 min e contava outra vez */
test("eventos: sessão longa com treino dentro vale uma vez, igual à sessão longa sem treino", () => {
  const foco = min => ({ ts: T0 + min * MIN, ini: T0, area: "MT", min, titulo: "Conteúdo fictício" }), treino = (fim, min) => ({ ts: T0 + fim * MIN, area: "MT", min, titulo: "Treino: item fictício" });
  assert.deepEqual(onde(anda([foco(50)])), [1, 1, "CN"], "50 min sem treino"); assert.deepEqual(onde(anda([treino(28, 22), foco(50)])), [1, 1, "CN"], "50 min com treino de 22"); assert.deepEqual(onde(anda([treino(22, 20), treino(45, 20), foco(60)])), [1, 1, "CN"], "60 min com dois treinos de 20");
});

test("historico: a matéria só entra quando a vez fecha, para não trocar no meio (Física parada aos 12 min não vira Química)", () => {
  const s = (n, d, min, x) => Object.assign({ ts: T0 + n * H, ini: T0 + n * H - min * MIN, area: "CN", disciplina: d, min, titulo: "Conteúdo fictício" }, x), h = l => C.historico(l, e => e.area, e => e.disciplina);
  assert.deepEqual(h([s(1, "Física", 12)]), {}, "12 min: a vez continua de Física"); assert.deepEqual(h([s(1, "Física", 12), s(3, "Física", 10)]), { CN: ["Física"] }, "fechou com 22");
  assert.deepEqual(h([s(1, "Física", 25), s(2, "Química", 25), s(3, "Física", 5)]), { CN: ["Física", "Química"] }); assert.deepEqual(h([s(1, "Biologia", 0, { titulo: "Finalizado: Conteúdo fictício", ini: undefined })]), { CN: ["Biologia"] }, "finalizado sem sessão também conta");
  assert.deepEqual(h([null, {}, { ts: "x" }]), {}); assert.deepEqual(h(), {});
});

/* defeito corrigido em 30/12/2026: a sessão curta por perto escondia o "Finalizado" sem chegar aos 20 min, e a vez não andava (ou voltava atrás) */
test("eventos: finalizar um conteúdo e terminar uma sessão de 10 min vale uma vez", () => {
  const fim = { ts: T0 + 9 * MIN, area: "MT", titulo: "Finalizado: Conteúdo fictício", min: 0 }, curta = { ts: T0 + 10 * MIN, ini: T0, area: "MT", min: 10, titulo: "Conteúdo fictício" };
  assert.deepEqual(onde(anda([fim])), [1, 1, "CN"], "antes de terminar a sessão"); assert.deepEqual(onde(anda([fim, curta])), [1, 1, "CN"], "depois de terminar");
});

test("eventos: nada de antes do começo do ciclo conta, e registro quebrado não derruba", () => {
  const antes = [sessao(-1, "MT", 60), { ts: T0 - 5, area: "CN", titulo: "Finalizado: Antigo" }]; assert.deepEqual(onde(anda(antes, { marcas: [{ ts: T0 - 9, a: "MT", t: "ok" }] })), [1, 0, "MT"]); assert.deepEqual(onde(anda([sessao(0, "MT", 20)])), [1, 1, "CN"], "no instante do começo já conta");
  const c = C.limpar({ ini: T0 }); assert.deepEqual(C.eventos([null, {}, { ts: "ontem", area: "MT", min: 30 }, sessao(1, "MT", "25"), sessao(2, "MT", "x")], areaDe, c), [{ ts: T0 + H, a: "MT", min: 25 }], "minutos em texto valem; sem número, não");
});

test("andar: volta completa recomeça na mesma ordem", () => {
  const seq = C.roda(), volta = n => seq.map((a, i) => sessao(n * 12 + i + 1, a, 25)); let l = [];
  volta(0).forEach((e, i) => { assert.equal(onde(anda(l))[2], seq[i], "vez " + (i + 1)); l.push(e); }); assert.deepEqual(onde(anda(l)), [2, 0, "MT"]); assert.deepEqual(anda(l).fila.map(x => x.a), seq);
  l = l.concat(volta(1), sessao(30, "MT", 25)); assert.deepEqual(onde(anda(l)), [3, 1, "CN"]);
  assert.deepEqual(anda(congela(copia(l))), anda(l), "a mesma lista dá sempre a mesma posição, sem mexer nela");
});

/* ---------- qual conteúdo e qual matéria ---------- */
test("vistos: o que vem antes de um conteúdo finalizado conta como visto", () => {
  const antes = { C: ["B"], B: ["A"], A: [], D: ["C", "X"] }; assert.deepEqual([...C.vistos(["C"], antes)].sort(), ["A", "B", "C"]); assert.deepEqual([...C.vistos([], antes)], []); assert.deepEqual([...C.vistos(["Z"], null)], ["Z"]);
  assert.deepEqual([...C.vistos(["P"], { P: ["Q"], Q: ["P"] })].sort(), ["P", "Q"], "dependência em círculo não trava");
  const v = C.vistos(["Frações e operações fundamentais"], ANTES); assert.ok(v.has("Adição e subtração") && v.has("Multiplicação e tabuada"), "quem fechou Frações não volta para a tabuada");
});

test("conteudo: em andamento, depois aberto com a base pronta, depois o próximo com a base pronta", () => {
  const L = ["a", "b", "c", "e"], antes = { b: ["a"], c: ["b"] };
  assert.deepEqual(C.conteudo(L, d({ antes })), { c: "a", pronto: true }); assert.deepEqual(C.conteudo(L, d({ antes, est: new Set(["e"]) })), { c: "e", pronto: true }, "já aberto e com base");
  assert.deepEqual(C.conteudo(L, d({ antes, est: new Set(["c"]) })), { c: "a", pronto: true }, "aberto sem a base espera"); assert.deepEqual(C.conteudo(L, d({ antes, est: new Set(["c"]), vis: new Set(["a", "b"]) })), { c: "c", pronto: true });
  assert.deepEqual(C.conteudo(L, d({ antes, est: new Set(["e"]), and: { b: 5, c: 9 } })), { c: "c", pronto: true }, "em andamento vem primeiro, o mais recente"); assert.deepEqual(C.conteudo(L, d({ antes, vis: new Set(["c"]), and: { c: 9 } })), { c: "a", pronto: true }, "finalizado sai mesmo com sessão recente");
  assert.deepEqual(C.conteudo(["c", "b"], d({ antes })), { c: "c", pronto: false }, "sem nenhum pronto: o primeiro da ordem, avisando"); assert.deepEqual(C.conteudo(L, d({ vis: new Set(L) })), { c: "", pronto: false }, "tudo finalizado"); assert.deepEqual(C.conteudo([], d()), { c: "", pronto: false });
});

test("materia: a mais cobrada primeiro, reveza, e errar mais aumenta a vez", () => {
  const CN = [{ d: "Biologia", l: ["b"] }, { d: "Física", l: ["f"] }, { d: "Química", l: ["q"] }], m = (hist, ac, o) => (C.materia(CN, hist, ac, d(o)) || {}).d;
  assert.equal(m([]), "Biologia"); assert.equal(m(["Biologia"]), "Física"); assert.equal(m(["Biologia", "Física"]), "Química"); assert.equal(m(["Biologia", "Física", "Química"]), "Biologia");
  assert.equal(m(["Biologia"], { "Física": { n: 20, ok: 18 }, "Química": { n: 20, ok: 4 } }), "Química", "quem mais erra passa na frente"); assert.equal(m(["Biologia"], { "Química": { n: 9, ok: 0 } }), "Física", "menos de 10 respostas ainda não pesa");
  assert.deepEqual(C.materia([{ d: "Eletiva", l: ["x"] }], [], undefined, d()), { d: "Eletiva", c: "x" }, "matéria criada pelo dono"); assert.equal(C.materia([], [], {}, d()), null);
});

test("materia: a que ainda não tem a base pronta espera se houver outra; finalizada sai", () => {
  const CN = [{ d: "Biologia", l: ["b"] }, { d: "Física", l: ["f"] }], antes = { b: ["conta"], f: [] };
  assert.deepEqual(C.materia(CN, ["Física", "Física"], {}, d({ antes })), { d: "Física", c: "f" }, "Biologia espera, mesmo há mais tempo parada"); assert.deepEqual(C.materia(CN, ["Física"], {}, d({ antes, vis: new Set(["conta"]) })), { d: "Biologia", c: "b" });
  assert.deepEqual(C.materia(CN, [], {}, d({ antes, vis: new Set(["f"]) })), { d: "Biologia", c: "b" }, "só sobrou a sem base: não fica sem nada"); assert.equal(C.materia(CN, [], {}, d({ vis: new Set(["b", "f"]) })), null);
});

test("proximos, com a trilha de verdade: as três matérias de Natureza aparecem uma vez por volta, e Redação vem sem conteúdo", () => {
  const p = C.proximos(anda([]), 24, congela({ arv: ARV, antes: ANTES, hist: {}, acerto: {}, and: {}, vis: new Set(), est: new Set() })); assert.equal(p.length, 24);
  for (const v of [p.slice(0, 12), p.slice(12)]) { assert.deepEqual(v.map(x => x.a), PADRAO); assert.deepEqual(v.filter(x => x.a === "CN").map(x => x.d).sort(), ["Biologia", "Física", "Química"]); assert.deepEqual(new Set(v.filter(x => x.a === "CH").map(x => x.d)).size, 2, "Humanas não repete a matéria na volta"); }
  for (const x of p) { assert.equal(x.n, C.NOMES[x.a]); if (x.a === "RD") assert.deepEqual([x.d, x.c], ["", ""]); else { assert.ok(ARV[x.a].some(m => m.d === x.d && m.l.includes(x.c)), JSON.stringify(x)); assert.deepEqual((ANTES[x.c] || []), [], x.c + " vem antes da base"); } }
});

test("proximos: segue de onde a roda está, continua na volta seguinte e respeita o histórico da matéria", () => {
  const o = { arv: ARV, antes: ANTES, hist: { CN: ["Biologia"] }, acerto: {}, and: {}, vis: new Set(), est: new Set() }, r = anda(C.roda().slice(0, 10).map((a, i) => sessao(i + 1, a, 25))), p = C.proximos(r, 4, o);
  assert.deepEqual(p.map(x => x.a), ["CN", "CH", "MT", "CN"]); assert.equal(p[0].d, "Física", "Biologia acabou de ser estudada"); assert.equal(p[3].d, "Química"); assert.deepEqual(o.hist, { CN: ["Biologia"] }, "não mexe no histórico"); assert.equal(r.fila.length, 2, "nem na fila");
});

test("tudo finalizado não quebra: a vez aparece sem conteúdo", () => {
  const p = C.proximos(anda([]), 12, d({ arv: ARV, antes: ANTES, vis: C.vistos(TODOS, ANTES), est: new Set(TODOS), and: { [TODOS[0]]: 5 } })); assert.deepEqual(p.map(x => x.a), PADRAO); assert.ok(p.every(x => x.c === "" && x.d === ""));
  assert.ok(C.proximos(anda([]), 5, { arv: {} , vis: new Set(), est: new Set(), and: {} }).every(x => x.c === ""), "área sem nenhuma matéria");
});

/* ---------- dados ---------- */
test("QUESTOES bate com a contagem das questões do app por matéria", () => {
  const disc = {}, n = {}; for (const a in ORDEM) for (const x in ORDEM[a]) for (const [c] of ORDEM[a][x]) disc[c] = nomeD(x);
  for (const [q, c] of Object.entries(Q)) { assert.ok(disc[c], `${q}: "${c}" não está na trilha`); n[disc[c]] = (n[disc[c]] || 0) + 1; }
  assert.ok(n["Matemática"] > 0); delete n["Matemática"]; delete n["Matemática básica"];   // Matemática é uma fila só: não disputa a vez com outra matéria
  assert.deepEqual(C.QUESTOES, n);
});
