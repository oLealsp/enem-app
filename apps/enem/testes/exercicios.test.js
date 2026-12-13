// Testes da lógica de exercícios da Trilha: leitura de respostas, critério de domínio, flashcards, junção e geradores.
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../exercicios-logica.js");
require("../geradores-mt.js");
require("../geradores-cn.js");
const HAB = require("../fonte/dados/habilidades.json");

const reg = (t, n, ok, d, ts) => ({ ts, d, t, n, ok });

test("lê respostas digitadas no celular", () => {
  assert.equal(E.ler("3,5"), 3.5);
  assert.equal(E.ler("3.5"), 3.5);
  assert.equal(E.ler("7/2"), 3.5);
  assert.equal(E.ler("−4"), -4);
  assert.equal(E.ler("-2/3"), -2 / 3);
  assert.equal(E.ler("1.200"), 1200, "ponto de milhar");
  assert.equal(E.ler("1.234,56"), 1234.56);
  // bug de 07/12/2026: "0.125" (teclado com ponto) virava 125, como se o ponto fosse de milhar
  assert.equal(E.ler("0.125"), 0.125);
  assert.equal(E.ler("-0.250"), -0.25);
  assert.equal(E.ler("12.500"), 12500, "milhar continua valendo");
  assert.ok(E.conferir({ t: "num", r: 0.125 }, "0.125").ok);
  assert.equal(E.ler("R$ 12,50"), 12.5);
  assert.equal(E.ler("15%"), 15);
  assert.equal(E.ler("x = 3"), 3);
  assert.equal(E.ler("12 cm"), 12);
  assert.ok(Number.isNaN(E.ler("")));
  assert.ok(Number.isNaN(E.ler("abc")));
  assert.ok(Number.isNaN(E.ler("3/0")));
});

test("confere número, fração e alternativa", () => {
  assert.ok(E.conferir({ t: "num", r: 66.29 }, "66,29").ok);
  assert.ok(!E.conferir({ t: "num", r: 66.29 }, "66,3").ok);
  assert.ok(E.conferir({ t: "num", r: 7.33, tol: 0.011 }, "7,33").ok);
  assert.ok(E.conferir({ t: "num", r: 2161.5, tol: 0.005 }, "2.161,50").ok);
  const fr = { t: "frac", r: [31, 15] };
  assert.ok(E.conferir(fr, "31/15").ok);
  const q = E.conferir(fr, "62/30");
  assert.ok(!q.ok && q.quase, "valor certo sem simplificar avisa");
  assert.ok(E.conferir({ t: "frac", r: [1, 4] }, "0,25").ok, "decimal vale quando não exige fração");
  assert.ok(!E.conferir({ t: "frac", r: [1, 3], soFracao: true }, "0,3333333333").ok);
  assert.ok(E.conferir({ t: "frac", r: [6, 3] }, "2").ok, "fração inteira aceita o inteiro");
  assert.ok(E.conferir({ t: "alt", c: 2 }, 2).ok);
  assert.ok(!E.conferir({ t: "alt", c: 2 }, 1).ok);
  assert.ok(E.conferir({ t: "num", r: 3 }, "abc").invalida);
});

test("domínio por diagnóstico: 9 de 10 pula a habilidade", () => {
  assert.equal(E.estadoTreino({ reg: [reg("d", 10, 9, "2026-12-05", 1)] }).via, "diag");
  const e = E.estadoTreino({ reg: [reg("d", 10, 8, "2026-12-05", 1)] });
  assert.ok(!e.dom);
  assert.match(e.falta, /2 blocos/);
  assert.match(E.estadoTreino({}).falta, /diagnóstico/);
});

test("domínio por treino: 90% em blocos de 20, em 2 dias diferentes, com 60 exercícios no total", () => {
  const mesmoDia = { reg: [reg("d", 10, 5, "2026-12-05", 1), reg("b", 20, 19, "2026-12-05", 2), reg("b", 20, 20, "2026-12-05", 3), reg("b", 20, 18, "2026-12-05", 4)] };
  const e1 = E.estadoTreino(mesmoDia);
  assert.ok(!e1.dom, "três blocos bons no mesmo dia não bastam");
  assert.match(e1.falta, /outro dia/);
  assert.ok(E.precisaOutroDia(mesmoDia, "2026-12-05"));
  const doisDias = { reg: mesmoDia.reg.concat([reg("b", 20, 18, "2026-12-06", 5)]) };
  const e2 = E.estadoTreino(doisDias);
  assert.ok(e2.dom); assert.equal(e2.via, "treino"); assert.equal(e2.diaDom, "2026-12-06");
  assert.equal(e2.feitos, 90); assert.equal(e2.acertos, 80);
  const poucos = { reg: [reg("b", 20, 20, "2026-12-05", 1), reg("b", 20, 20, "2026-12-06", 2)] };
  const e3 = E.estadoTreino(poucos);
  assert.ok(!e3.dom, "dois blocos (40) não chegam ao mínimo de 60");
  assert.match(e3.falta, /mais 20 exercícios/);
  const ruim = { reg: [reg("b", 20, 17, "2026-12-05", 1), reg("b", 20, 17, "2026-12-06", 2), reg("b", 20, 17, "2026-12-07", 3)] };
  assert.ok(!E.estadoTreino(ruim).dom, "85% não chega à meta");
  const parcial = { reg: [reg("p", 12, 12, "2026-12-05", 1), reg("b", 20, 19, "2026-12-05", 2), reg("b", 20, 19, "2026-12-06", 3), reg("r", 10, 9, "2026-12-07", 4)] };
  assert.ok(E.estadoTreino(parcial).dom, "treino interrompido e revisão contam no total, não como bloco");
});

test("flashcard: domina lembrando em 2 dias diferentes, volta amanhã e depois em 3 dias", () => {
  const h0 = {};
  assert.ok(E.estadoCard(h0, "2026-12-05").devido);
  const h1 = { reg: [reg("c", 1, 1, "2026-12-05", 1)] };
  const e1 = E.estadoCard(h1, "2026-12-05");
  assert.ok(!e1.dom && !e1.devido); assert.equal(e1.prox, "2026-12-06");
  assert.ok(E.estadoCard(h1, "2026-12-06").devido);
  const h2 = { reg: h1.reg.concat([reg("c", 1, 1, "2026-12-05", 2)]) };
  assert.ok(!E.estadoCard(h2, "2026-12-05").dom, "duas vezes no mesmo dia não basta");
  const h3 = { reg: h1.reg.concat([reg("c", 1, 1, "2026-12-06", 3)]) };
  const e3 = E.estadoCard(h3, "2026-12-06");
  assert.ok(e3.dom); assert.equal(e3.prox, "2026-12-09");
  const h4 = { reg: h3.reg.concat([reg("c", 1, 0, "2026-12-09", 4)]) };
  const e4 = E.estadoCard(h4, "2026-12-09");
  assert.ok(!e4.dom && e4.devido, "esqueceu: volta a ser devido no mesmo dia");
});

test("flashcard dominado volta para manutenção em 7, 21 e 60 dias (revisão de 13/12/2026)", () => {
  const r = (d, ok, ts) => reg("c", 1, ok, d, ts);
  let h = { reg: [r("2026-12-01", 1, 1), r("2026-12-02", 1, 2)] };
  let e = E.estadoCard(h, "2026-12-04");
  assert.ok(e.dom && !e.devido && !e.manut && e.prox === "2026-12-05");
  e = E.estadoCard(h, "2026-12-05"); assert.ok(e.dom && e.manut && !e.devido, "dominado: manutenção, não conta como pendente do treino");
  h = { reg: h.reg.concat(r("2026-12-05", 1, 3)) }; assert.equal(E.estadoCard(h, "2026-12-05").prox, "2026-12-12", "3º dia lembrado: volta em 7");
  h = { reg: h.reg.concat(r("2026-12-12", 1, 4)) }; assert.equal(E.estadoCard(h, "2026-12-12").prox, "2027-01-02", "4º: 21 dias");
  h = { reg: h.reg.concat(r("2027-01-02", 1, 5)) }; assert.equal(E.estadoCard(h, "2027-01-02").prox, "2027-03-03", "5º em diante: 60 dias");
  h = { reg: h.reg.concat(r("2027-03-03", 0, 6)) }; e = E.estadoCard(h, "2027-03-03");
  assert.ok(!e.dom && e.devido && !e.manut, "esqueceu na manutenção: volta para o treino");
});

test("junção entre aparelhos une registros e nunca apaga", () => {
  const a = { 0: { reg: [reg("d", 10, 6, "2026-12-05", 1), reg("b", 20, 19, "2026-12-05", 2)], nota: "meu" }, 2: { reg: [reg("c", 1, 1, "2026-12-05", 9)] } };
  const b = { 0: { reg: [reg("d", 10, 6, "2026-12-05", 1), reg("b", 20, 18, "2026-12-06", 3)], extra: 1 }, 1: { reg: [reg("p", 5, 5, "2026-12-06", 4)] } };
  const m = E.mesclarHab(a, b);
  assert.deepEqual(m[0].reg.map(r => r.ts), [1, 2, 3], "sem repetir o registro igual");
  assert.equal(m[0].nota, "meu"); assert.equal(m[0].extra, 1, "campos desconhecidos dos dois lados ficam");
  assert.equal(m[1].reg.length, 1); assert.equal(m[2].reg.length, 1);
  assert.deepEqual(E.mesclarHab(m, m), m, "juntar de novo não muda nada");
  assert.ok(E.estadoTreino(m[0]).diasBons.length === 2);
  assert.deepEqual(E.mesclarHab(undefined, a)[2], a[2]);
});

test("validação tira só registros quebrados", () => {
  const h = E.limparHab({ 0: { reg: [reg("b", 20, 19, "2026-12-05", 1), { ts: "x" }, null, reg("z", 1, 1, "2026-12-05", 2)], outro: [1] }, 1: "lixo", 2: [] });
  assert.deepEqual(Object.keys(h), ["0"]);
  assert.equal(h[0].reg.length, 1); assert.deepEqual(h[0].outro, [1]);
  assert.deepEqual(E.limparHab(null), {});
  const x = { 3: { reg: [reg("c", 1, 0, "2026-12-01", 5)], v: 2 } };
  assert.deepEqual(E.limparHab(JSON.parse(JSON.stringify(E.limparHab(x)))), E.limparHab(x));
});

test("modo de estudo por matéria e etapas que contam para finalizar", () => {
  assert.equal(E.modoDe("Matemática básica"), "treino");
  assert.equal(E.modoDe("Matemática"), "treino");
  assert.equal(E.modoDe("Biologia"), "conceito");
  assert.equal(E.modoDe("História"), "aplicar");
  assert.equal(E.modoDe("Português"), "interpretar");
  assert.equal(E.modoDe("Geral"), "interpretar");
  assert.equal(E.modoDe("Qualquer"), "aplicar");
  assert.deepEqual(E.requisitos("treino", true, true), ["hab", "q"]);
  assert.deepEqual(E.requisitos("treino", true, false), ["hab"], "Matemática básica não tem questão do ENEM própria");
  assert.deepEqual(E.requisitos("conceito", true, true), ["texto", "video", "hab", "q"]);
  assert.deepEqual(E.requisitos("aplicar", false, true), ["video", "texto", "resumo", "q"]);
  assert.deepEqual(E.requisitos("interpretar", false, true), ["texto", "q"]);
  assert.equal(E.MINQ_MODO.interpretar, 10);
});

test("todo gerador cria exercícios válidos e aceita a própria resposta", () => {
  for (const id of Object.keys(E.GEN)) {
    for (let s = 1; s <= 60; s++) {
      const ex = E.gerar(id, s * 104729);
      const txt = ex.p + " " + ex.sol + " " + (ex.alts || []).join(" ");
      assert.ok(ex.p && ex.sol, id);
      assert.doesNotMatch(txt, /\bNaN\b|undefined|Infinity|\[object/, id);
      if (ex.t === "alt") { assert.ok(ex.alts.length >= 2 && new Set(ex.alts).size === ex.alts.length, id); assert.ok(E.conferir(ex, ex.c).ok, id); }
      else if (ex.t === "frac") { const g = E.mdc(ex.r[0], ex.r[1]), n = ex.r[0] / g, d = ex.r[1] / g; assert.ok(E.conferir(ex, d === 1 ? String(n) : n + "/" + d).ok, id + " " + ex.p); }
      else assert.ok(E.conferir(ex, E.fmt(ex.r, 6)).ok, id + " " + ex.p);
    }
  }
});

test("mesma semente gera os mesmos exercícios; a lista não repete enunciado", () => {
  assert.deepEqual(E.gerar("fSoma", 42), E.gerar("fSoma", 42));
  const l = E.lista("tabuada", 20, 7);
  assert.equal(l.length, 20);
  assert.equal(new Set(l.map(x => x.p)).size, 20);
  const mix = E.lista(["soma", "subtracao", "tabuada"], 10, 3);
  assert.deepEqual([...new Set(mix.slice(0, 3).map(x => x.g))].sort(), ["soma", "subtracao", "tabuada"], "revisão intercalada começa passando por todos");
});

test("habilidades: todo gerador citado existe e todo item tem explicação ou resposta", () => {
  for (const [c, l] of Object.entries(HAB)) {
    for (const [i, h] of l.entries()) {
      if (h.g) assert.ok(E.GEN[h.g], `${c} #${i}: gerador ${h.g}`);
      else assert.ok(h.f && h.v, `${c} #${i}: flashcard sem pergunta ou resposta`);
      if (h.g) assert.ok(h.e && h.x, `${c} #${i}: falta explicação ou exemplo`);
    }
  }
});

/* ---------- níveis, dica e resolução (08/12/2026) ---------- */
const V = require("../visual.js");
const comNivel = Object.keys(E.GEN).filter(E.temNiveis);

test("nível adaptativo: sobe com 3 acertos seguidos, desce com 2 erros seguidos", () => {
  const ok = { ok: true }, er = { ok: false };
  assert.equal(E.nivelAgora([], 1), 1);
  assert.equal(E.nivelAgora([ok, ok], 1), 1);
  assert.equal(E.nivelAgora([ok, ok, ok], 1), 2);
  assert.equal(E.nivelAgora([ok, ok, ok, ok, ok, ok], 1), 3);
  assert.equal(E.nivelAgora([ok, ok, ok, ok, ok, ok, ok, ok, ok], 1), 3, "não passa do 3");
  assert.equal(E.nivelAgora([ok, ok, ok, er, er], 1), 1, "dois erros seguidos descem");
  assert.equal(E.nivelAgora([ok, ok, er, ok], 2), 2, "erro zera a sequência de acertos");
  assert.equal(E.nivelAgora([er, er], 1), 1, "não desce do 1");
  assert.equal(E.nivelAgora([null, ok, ok, ok], 2), 3, "posições vazias são ignoradas");
  assert.equal(E.nivelInicial("diag", {}), 2);
  assert.equal(E.nivelInicial("rev", {}), 2);
  assert.equal(E.nivelInicial("bloco", {}), 1);
  assert.equal(E.nivelInicial("bloco", { reg: [reg("b", 20, 19, "2026-12-05", 1)] }), 2, "já teve bloco bom: começa no 2");
});

test("domínio nos itens com níveis exige acertos no nível 3; registros antigos (sem n3) valem como antes", () => {
  const antigo = { reg: [reg("d", 10, 9, "2026-12-05", 1)] };
  assert.ok(E.estadoTreino(antigo, true).dom, "o que já estava dominado continua dominado");
  const r3 = (t, n, ok, d, ts, n3) => Object.assign(reg(t, n, ok, d, ts), { n3 });
  assert.ok(!E.estadoTreino({ reg: [r3("d", 10, 9, "2026-12-08", 1, 2)] }, true).dom, "9/10 sem chegar ao nível 3 não pula");
  assert.ok(E.estadoTreino({ reg: [r3("d", 10, 9, "2026-12-08", 1, 5)] }, true).dom, "9/10 com 5 no nível 3 pula");
  const fracos = { reg: [r3("b", 20, 19, "2026-12-07", 1, 3), r3("b", 20, 19, "2026-12-08", 2, 3), r3("b", 20, 20, "2026-12-09", 3, 4)] };
  const e = E.estadoTreino(fracos, true);
  assert.ok(!e.dom, "blocos com 90% no nível fácil não dominam");
  assert.match(e.falta, /nível 3/);
  const bons = { reg: [r3("b", 20, 19, "2026-12-07", 1, 12), r3("b", 20, 18, "2026-12-08", 2, 9), r3("p", 20, 20, "2026-12-08", 3, 10)] };
  assert.ok(E.estadoTreino(bons, true).dom);
  assert.deepEqual(E.registro("b", 20, 19, "2026-12-08", 5, 8), { ts: 5, d: "2026-12-08", t: "b", n: 20, ok: 19, n3: 8 });
  assert.deepEqual(E.registro("b", 20, 19, "2026-12-08", 5), { ts: 5, d: "2026-12-08", t: "b", n: 20, ok: 19 }, "sem nível, sem n3");
});

test("n3 sobrevive à validação e à junção entre aparelhos", () => {
  const a = { 0: { reg: [Object.assign(reg("b", 20, 19, "2026-12-08", 1), { n3: 9 })] } };
  const b = { 0: { reg: [reg("b", 20, 18, "2026-12-07", 2)] } };
  assert.equal(E.limparHab(a)[0].reg[0].n3, 9);
  const m = E.mesclarHab(a, b);
  assert.equal(m[0].reg.length, 2);
  assert.equal(m[0].reg.find(x => x.ts === 1).n3, 9);
});

test("os exercícios com níveis trazem dica, como pensar, passo a passo e o porquê das alternativas", () => {
  assert.ok(comNivel.length >= 15, comNivel.length + " geradores com níveis");
  for (const id of comNivel) for (let nv = 1; nv <= 3; nv++) for (let s = 1; s <= 80; s++) {
    const ex = E.gerar(id, s * 7919, nv), txt = JSON.stringify(ex);
    assert.equal(ex.nv, nv, id);
    assert.ok(ex.dica && ex.como.length && ex.passos.length, `${id} nv${nv}: falta dica, como ou passos`);
    assert.doesNotMatch(txt, /\bNaN\b|undefined|null|Infinity|\[object/, `${id} nv${nv} s${s}`);
    const resp = ex.t === "alt" ? ex.c : ex.t === "frac" ? E.fracStr(ex.r[0], ex.r[1]) : E.fmt(ex.r, 8);
    assert.ok(E.conferir(ex, resp).ok, `${id} nv${nv}: não aceita a própria resposta (${E.plano(ex.p)})`);
    if (ex.alts) { assert.ok(ex.alts.length >= 4, id); assert.equal(new Set(ex.alts.map(E.plano)).size, ex.alts.length, `${id}: alternativas repetidas`); }
    if (ex.porque) for (const k of Object.keys(ex.porque)) assert.ok(ex.alts.includes(k), `${id}: porquê de alternativa que não existe`);
    for (const v of [...(ex.vis || []), ...(ex.fig || [])]) assert.ok(V.html(v).length > 50, `${id}: visual ${v.t} não desenhou`);
  }
});

test("sessão sem repetição: nenhum enunciado+resposta repetido e a mesma resposta não volta em seguida", () => {
  for (const id of comNivel) for (const nv of [1, 2, 3]) for (const s of [3, 17, 99]) {
    const l = E.sessao([{ i: 0, g: id }], 20, s, nv);
    assert.equal(l.length, 20);
    const k = l.map(E.chave);
    assert.equal(new Set(k).size, 20, `${id} nv${nv}: repetido`);
  }
  // o caso da foto: "Qual destes números é irracional?" não repete a mesma resposta seguida
  const l = E.sessao([{ i: 0, g: "nRacIrr" }], 20, 5, 1);
  for (let i = 1; i < l.length; i++) assert.notEqual(E.resposta(l[i]), E.resposta(l[i - 1]));
  assert.ok(new Set(l.map(E.resposta)).size >= 12, "respostas variadas no bloco");
});

test("ajustar troca o próximo exercício pelo do nível certo, sem repetir", () => {
  const l = E.sessao([{ i: 2, g: "nSinais" }], 10, 11, 1);
  assert.equal(E.ajustar(l, 1, 1, 5), null, "mesmo nível: não troca");
  const novo = E.ajustar(l, 1, 3, 5);
  assert.equal(novo.nv, 3); assert.equal(novo.hi, 2); assert.equal(novo.g, "nSinais");
  assert.ok(!l.slice(0, 1).some(x => E.plano(x.p) === E.plano(novo.p)));
  const semNivel = Object.keys(E.GEN).find(g => !E.temNiveis(g));
  if (semNivel) assert.equal(E.ajustar(E.sessao([{ i: 0, g: semNivel }], 5, 1), 1, 3, 5), null, "gerador sem níveis não muda");
});

test("erros da auditoria de 08/12/2026", () => {
  // resposta mostrada tem que ser aceita pela conferência (0,000764 aparecia como 0,0008)
  for (const id of Object.keys(E.GEN)) for (let s = 1; s <= 120; s++) {
    const ex = E.gerar(id, s * 13);
    if (ex.t === "num") assert.ok(E.conferir(ex, E.resposta(ex)).ok, `${id}: a resposta mostrada (${E.resposta(ex)}) não confere com ${ex.r}`);
    // nenhuma alternativa errada pode valer o mesmo número que a certa (0,5 e 0,50)
    if (ex.alts) { const v = ex.alts.map(a => E.ler(a)), c = v[ex.c]; if (Number.isFinite(c)) assert.ok(!v.some((x, i) => i !== ex.c && Math.abs(x - c) < 1e-12), `${id}: duas alternativas certas ${ex.alts}`); }
  }
  // stDesvio não mistura alternativas de perguntas diferentes
  for (let s = 1; s <= 200; s++) { const ex = E.gerar("stDesvio", s); if (/somarmos 2/.test(ex.p)) assert.ok(!ex.alts.some(a => /time/.test(a)), ex.alts.join(" | ")); }
});

/* ---------- Biologia com níveis (08/12/2026) ---------- */
test("Biologia: a resposta bate com as casas destacadas no quadro de Punnett", () => {
  let vistos = 0;
  for (const id of ["biMendel", "biSangue"]) for (let nv = 1; nv <= 3; nv++) for (let s = 1; s <= 150; s++) {
    const ex = E.gerar(id, s * 104729, nv), q = (ex.vis || []).find(v => v.t === "punnett");
    if (!q || ex.t !== "frac" || /Sabendo|sorteia-se|dois filhos/.test(ex.p)) continue;
    const leg = V.legenda(q), soma = q.marca.reduce((a, g) => { const m = leg.match(new RegExp("(?:: | · )" + g + " (\\d+)/(\\d+)")); assert.ok(m, `${id}: ${g} fora do quadro (${leg})`); return a + m[1] / m[2]; }, 0);
    assert.ok(Math.abs(soma - ex.r[0] / ex.r[1]) < 1e-9, `${id} nv${nv}: quadro dá ${soma}, resposta ${ex.r.join("/")} — ${E.plano(ex.p)}`);
    vistos++;
  }
  assert.ok(vistos > 300, "testou " + vistos);
});

test("Biologia: pegadinhas clássicas com a resposta certa", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 3000; s++) { const ex = E.gerar(id, s, nv); if (re.test(ex.p)) return ex; } throw new Error("não achou " + re); };
  assert.equal(E.resposta(acha("biMendel", 2, /heterozigoto/)), "2/3", "dominante sorteado: 2/3 heterozigoto, não 1/2");
  assert.equal(E.resposta(acha("biMendel", 3, /AaBb × AaBb.*pelo preto e pelo curto/)), "9/16");
  assert.equal(E.resposta(acha("biSangue", 3, /Sabendo que nasceu um menino/)), "1/2");
  assert.equal(E.resposta(acha("biSangue", 3, /menino daltônico, entre todos/)), "1/4");
  assert.equal(E.resposta(acha("biSangue", 1, /tipo O pode RECEBER/)), "Só O");
  assert.equal(E.resposta(acha("biSangue", 2, /paciente AB\+ pode receber/)), "O−, O+, A−, A+, B−, B+, AB−, AB+");
  assert.equal(E.resposta(acha("biSangue", 2, /paciente O− pode receber/)), "O−");
  const en = acha("biEnergia", 3, /10% dos produtores para os herbívoros e de 20%/), E0 = +E.plano(en.p).match(/fixam ([\d.]+)/)[1].replace(/\./g, "");
  assert.equal(en.r, E0 * 0.1 * 0.2, "porcentagens se multiplicam");
});

test("Física e Química: contas conferidas em casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 4000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  const el = acha("fiNewton", 3, /60 kg .* acelera para cima a 2/); assert.equal(el.r, 720, "N = m(g + a)");
  const pm = acha("fiVisao", 3, /enxerga nítido só até 0,5 m/); assert.equal(pm.r, -2, "miopia: V = −1/d");
  const hp = acha("fiVisao", 3, /a partir de 1 m/); assert.equal(hp.r, 3, "hipermetropia: V = 4 − 1/dp");
  const ph = acha("quPH", 2, /pH 2 e outra tem pH 5/); assert.equal(ph.r, 1000, "3 unidades de pH = 1000 vezes");
  const iso = acha("quIso", 2, /¹²C \(Z = 6\) é isótono de um átomo de N/); assert.equal(iso.r, 6, "isótonos: mesmo número de nêutrons");
  const fa = acha("quMistura", 2, /^Num recipiente há: água, óleo e areia\. Quantas fases/); assert.equal(fa.r, 3);
});

test("Energia: arredondamento certo e conservação", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 4000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  // 2,75 kW × 15 h × 0,70 = 28,875 → 28,88 (antes o ponto flutuante dava 28,87)
  assert.equal(acha("fiConta", 3, /5\.500 W na posição inverno.*30 minutos.*R\$ 0,70/).r, 28.88);
  assert.equal(acha("fiConserv", 1, /a 80 m de altura numa montanha-russa/).r, 40, "v = √(2gh), a massa não importa");
  assert.equal(acha("fiEnergia", 2, /Se a velocidade ficar 3 vezes maior/).r % 9, 0, "energia × 9");
});

test("Termologia: contas conferidas em casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("fiRend", 3, /fonte quente a 527 °C e uma fonte fria a 27 °C/).r, 62.5, "Carnot em kelvin, não em °C");
  assert.equal(acha("fiCalor", 3, /400 g de água a 80 °C com 200 g de água a 20 °C/).r, 60, "média ponderada pelas massas");
  assert.equal(acha("fiCalor", 3, /200 g de gelo a −10 °C em água a 50 °C/).r, 27000, "três etapas: 1.000 + 16.000 + 10.000");
  assert.equal(acha("fiDilat", 3, /tanque de aço .* 60 L .* sobe 10 °C/).r, 578.4, "dilatação aparente");
  assert.equal(acha("fiPrimeiraLei", 2, /recebe 200 J de trabalho e, ao mesmo tempo, cede 800 J/).r, -600, "sinais da 1ª lei");
  assert.equal(acha("fiTemp", 2, /subiu 50 °C\. Qual foi essa variação em °F/).r, 90, "variação: sem o +32");
  assert.equal(acha("fiTemp", 3, /marca −20 °X no gelo fundindo e 220 °X .* temperatura é 25 °C/).r, 40);
});

test("Óptica e ondas: contas conferidas em casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("fiEspelho", 2, /a 20 cm de um espelho côncavo com raio de curvatura de 30 cm/).r, 60, "Gauss com f = R/2");
  assert.equal(E.resposta(acha("fiEspelho", 3, /a 10 cm de um espelho côncavo de distância focal 12 cm\. Como/)), "Virtual, direita e maior");
  assert.equal(E.resposta(acha("fiEspelho", 3, /espelho convexo/)), "Virtual, direita e menor");
  assert.equal(acha("fiSom", 2, /ouve o eco 4 s depois/).r, 680, "eco: ida e volta");
  assert.equal(acha("fiSom", 3, /de 50 dB para 70 dB/).r, 100, "20 dB = intensidade × 100");
  assert.equal(acha("fiTipoOnda", 3, /transmite em 100 MHz/).r, 3);
});

test("Soluções, estequiometria e orgânica: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("quConc", 3, /H₂SO₄ concentrado .* 98% em massa e densidade 1,8/).r, 18, "1 L: 1.800 g × 98% ÷ 98");
  assert.equal(acha("quDil", 2, /adicionada a 100 mL de solução 10 mol\/L para ela ficar com 5 mol\/L/).r, 100, "água adicionada, não o volume final");
  assert.equal(acha("quDil", 3, /1 parte de suco com 4 partes de água\. O suco concentrado tem 500/).r, 100, "1 + 4 partes");
  assert.equal(acha("quEsteq", 2, /CH₄ \+ 2 O₂ → CO₂ \+ 2 H₂O, 80 g de CH₄ reagem\. Quantos gramas de H₂O/).r, 180, "massa → mol → proporção → massa");
  assert.equal(E.resposta(acha("quFuncao", 2, /^CH₃–CO–CH₃:/)), "Cetona");
  assert.equal(E.resposta(acha("quFuncao", 3, /esterificação/)), "Éster");
  for (let s = 1; s < 400; s++) { const ex = E.gerar("quEsteq", s, 3); assert.ok(!/de (O₂|H₂|N₂|CH₄|C₃H₈|CO) com \d+% de pureza/.test(ex.p), "pureza só em reagente sólido ou líquido: " + ex.p); }
});

test("Operações básicas: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(E.resposta(acha("divResto", 3, /^Hoje é domingo\. .* daqui a 143 dias/)), "quarta", "143 = 20 semanas + 3 dias");
  assert.equal(acha("div2", 3, /^2\.718 ÷ 9$/).r, 302, "zero no meio do quociente");
  assert.equal(acha("divisib", 3, /^O número 3_20 é divisível por 9/).r, 4);
  assert.equal(acha("mult2", 3, /84 × 101/).r, 8484);
  for (let s = 1; s < 300; s++) { const ex = E.gerar("probMult", s, 3); if (/atacado/.test(ex.p)) assert.ok(ex.r > 0, "atacado sempre mais barato"); }
});

test("Expressões, decimais e unidades: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("quadCubo", 2, /^−7²$/).r, -49, "sem parênteses o expoente pega só o 7");
  assert.equal(acha("quadCubo", 2, /^\(−7\)²$/).r, 49);
  assert.equal(acha("uTempo", 2, /^1,2 h = quantos minutos/).r, 72, "1,2 h = 72 min, não 1 h 20 min");
  assert.equal(E.resposta(acha("uTempo", 3, /começa às 9h45 e dura 1 h 50 min/)), "11h35");
  assert.equal(acha("decSoma", 2, /^14 − 12,03$/).r, 1.97);
  assert.equal(acha("uCap", 3, /2 m × 0,8 m × 0,5 m/).r, 800);
});

test("Potenciação e radiciação: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("pProp", 3, /^Escreva 32⁵ · 4³ ÷ 2³ como uma potência de base 2/).r, 28, "25 + 6 − 3");
  assert.equal(E.resposta(acha("pRaiz", 2, /^Calcule √18 \+ √50\./)), "8√2", "3√2 + 5√2");
  assert.equal(E.resposta(acha("pRaiz", 1, /^Simplifique √108\./)), "6√3");
  assert.equal(E.resposta(acha("pRacional", 3, /^Racionalize 4\/\(√11 \+ 3\)\./)), "2(√11 − 3)", "11 − 9 = 2 embaixo");
  assert.equal(E.resposta(acha("pNotCient", 3, /^\(4 × 10⁵\) · \(4 × 10⁻¹\)/)), "1,6 × 10⁵", "16 × 10⁴ ajustado");
  const z = acha("pZeroNeg", 2, /^\(1\/7\)⁻¹/); assert.equal(z.passos.at(-1), "= 7.", "resultado final 7, não 7/1");
});

test("Razão e proporção: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  for (let s = 1; s < 400; s++) { const ex = E.gerar("rPropFund", s, 2), [, a, b, c] = E.plano(ex.p).match(/^(\d+)\/([\d.]+) = (\d+)\/x/); assert.equal(+a * ex.r, +b.replace(".", "") * +c, "a/b = c/x confere: " + E.plano(ex.p)); }
  assert.equal(acha("rDivProp", 3, /inversamente .* Ana 4, Bruno 6\. Quanto recebe Bruno/).r * 5, acha("rDivProp", 3, /inversamente .* Ana 4, Bruno 6\. Quanto recebe Bruno/).p.match(/R\$ ([\d.]+)/)[1].replace(".", "") * 2, "1/4 e 1/6 → 3 e 2");
  assert.equal(E.resposta(acha("rDirInv", 3, /x = 2, 4, 6, y = 28, 24, 20/)), "Não são proporcionais (uma diminui, mas o produto não é constante)");
  assert.equal(E.resposta(acha("rDirInv", 1, /táxi/)), "Muda, mas não na mesma proporção (não são proporcionais)", "bandeirada: não é proporcional");
  assert.equal(acha("r3Simples", 3, /fez 5\/8 de uma obra em 10 dias/).r, 6, "pergunta o que falta");
  assert.equal(acha("rRazao", 3, /razão entre meninos e meninas é de 3 para 2\. Se há 20 alunos, quantos são as meninas/).r, 8);
});

test("Regra de três composta: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("r3Comp", 2, /^7 operários fazem 28 m de muro em 4 dias\. Quantos dias 9 operários levam para fazer 81 m/).r, 9);
  assert.equal(acha("r3Comp", 3, /^8 operários, trabalhando 8 horas por dia, constroem 1\.408 m² .* 11 dias\. Quantos dias 5 operários, trabalhando 10 horas por dia, .* 800 m²/).r, 8);
  assert.equal(E.resposta(acha("r3cDirInv", 3, /^4 torneiras iguais enchem 400 L em 5 minutos\. Quantos minutos 3 torneiras levam para encher 320 L/)), "x = 5 · (4/3) · (320/400)", "torneiras invertida, litros direta");
  assert.equal(E.resposta(acha("r3cDirInv", 1, /colheita, o número de dias .* aumentarmos o número de trabalhadores/)), "Diminui");
  for (let s = 1; s < 300; s++) assert.equal(E.gerar("r3cDirInv", s, 3).alts.length, 4, "4 contas diferentes");
});

test("Porcentagem e juros simples: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("pcFator", 3, /desconto de 20%, um produto passou a custar R\$ 192,00/).r, 240, "dividir pelo fator, não somar 20%");
  assert.equal(acha("pcSucess", 1, /3 aumentos seguidos de 10%/).r, 33.1);
  assert.equal(acha("pcSucess", 3, /aumento de 25% e, depois, desconto de 25%/).r, -6.25);
  assert.equal(acha("pcSucess", 3, /redução de 20%\. Que aumento/).r, 25);
  assert.equal(E.resposta(acha("pcVar", 3, /passou de 8% para 10%/)), "+25%", "2 pontos percentuais = 25%");
  assert.equal(acha("pcJuros", 3, /^A juros simples de 2,5% ao mês, em quantos meses um capital dobra/).r, 40);
  assert.equal(acha("pcValor", 3, /200 famílias, 25% têm carro, e 20% dessas/).r, 10, "porcentagem de porcentagem");
});

test("Escalas e gráficos: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("esEscala", 3, /escala 1 : 200\), uma sala é um retângulo de 4 cm por 9 cm/).r, 144, "converte os lados antes de multiplicar");
  assert.equal(E.resposta(acha("esEscala", 3, /escala 3 vezes maior .* 20 cm²/)), "180", "área × k²");
  assert.equal(E.resposta(acha("esEscala", 2, /^Num mapa, 3 cm representam 3 km reais/)), "1 : 100.000");
  for (let s = 1; s < 300; s++) { const ex = E.gerar("esVariacao", s, 1 + s % 2); assert.ok(!/\d,\d+ (matrículas|em \d{4})/.test(E.plano(ex.p)), "matrículas inteiras: " + ex.p); }
  for (let s = 1; s < 200; s++) { const ex = E.gerar("esGrafico", s, 3), v = E.plano(ex.p).match(/: (\d+)/g).map(x => +x.slice(2)), pc = v.slice(1).map((x, i) => (x - v[i]) / v[i]), i = pc.indexOf(Math.max(...pc)); assert.equal(E.resposta(ex), `De ${["Jan", "Fev", "Mar", "Abr", "Mai"][i]} para ${["Jan", "Fev", "Mar", "Abr", "Mai"][i + 1]}`); }
});

test("Equações: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("eqTraduzir", 3, /^Plano A: R\$ 50 .* R\$ 0,50 .* Plano B: R\$ 80 .* R\$ 0,25/).r, 120);
  assert.equal(acha("eqTraduzir", 3, /1\/2 para o filho mais velho, 1\/3 .* R\$ 600 restantes/).r, 3600);
  assert.equal(acha("eqSistema", 2, /24 cabeças e 84 pés\. Quantas galinhas/).r, 6);
  assert.equal(acha("eqSistema", 3, /vendeu 60 ingressos e arrecadou R\$ 2\.650\. A inteira custa R\$ 50 .* Quantas inteiras/).r, 46);
  assert.equal(E.resposta(acha("eqProdNot", 2, /^\(2x \+ 6\)²/)), "4x² + 24x + 36", "o 2 também vai ao quadrado");
  assert.equal(acha("eqProdNot", 3, /^Calcule de cabeça: 54² − 48²/).r, 612);
  for (let s = 1; s < 300; s++) for (const nv of [2, 3]) assert.doesNotMatch(E.gerar("eqIsolar", s, nv).passos.join(" "), /[^\d]1x|−1\(/, "sem 1x nem −1(");
});

test("Conjuntos: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("cjSoA", 3, /dobro de elementos de B, n\(A ∩ B\) = 7 e n\(A ∪ B\) = 32/).r, 13);
  assert.equal(acha("cjPesquisa", 3, /92 pessoas, 64 gostam de música, 59 gostam de dança e 7 não gostam .* APENAS um/).r, 47);
  assert.equal(E.resposta(acha("cjOper", 3, /^A = \{4, 5, 6, 8\}, B = \{1, 2, 5, 7\} e C = \{1, 2, 4, 9\}\. Quanto é \(A ∪ B\) − C/)), "{5, 6, 7, 8}");
  assert.equal(E.resposta(acha("cjSimb", 3, /^∅ __ ℕ$/)), "⊂", "vazio está contido em todo conjunto");
  assert.equal(E.resposta(acha("cjSimb", 3, /^√9 __ ℕ$/)), "∈");
  for (let s = 1; s < 300; s++) { const ex = E.gerar("cjOper", s, 3); assert.equal(new Set(ex.alts).size, ex.alts.length); assert.ok(ex.alts.length >= 4); }
});

test("Equação do 2º grau e inequações: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("q2Bhaskara", 3, /^2x² \+ 3x − 35 = 0\. Qual é a menor raiz/).r, -5);
  assert.equal(acha("q2Bhaskara", 3, /^2x² \+ 3x − 35 = 0\. Qual é a maior raiz/).r, 3.5);
  assert.equal(E.resposta(acha("q2SomaProd", 3, /^Qual equação tem raízes 8 e −3\?/)), "x² − 5x − 24 = 0");
  assert.equal(acha("q2Delta", 3, /maior valor inteiro de k para que x² \+ 4x \+ k = 0/).r, 3, "k = 4 dá Δ = 0: não serve");
  assert.equal(acha("q2Ineq", 3, /^Quantos números inteiros satisfazem x² \+ 3x < 0/).r, 2);
  assert.equal(acha("q2Ineq", 2, /^−2x \+ 11 < −15\./).r, 14, "dividir por negativo vira o sinal");
  assert.equal(acha("q2Area", 3, /jardim retangular de 11 m por 4 m .* 228 m²/).r, 4);
  for (let s = 1; s < 200; s++) for (const g of ["q2Bhaskara", "q2SomaProd", "q2Delta"]) assert.doesNotMatch(E.plano(E.gerar(g, s, 1 + s % 3).p), /[+−] 0x|(^|[^\d])1x|\+ −/, "equação bem escrita");
});

test("Funções: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(E.resposta(acha("fnAfimLei", 3, /pelos pontos \(2, 12\) e \(5, 18\)/)), "y = 2x + 8");
  assert.equal(acha("fnCoef", 3, /após 1 h tinha 143 L e após 6 h, 78 L/).r, 12);
  assert.equal(acha("fnVertice", 3, /h\(t\) = −5t² \+ 40t/).r, 80);
  assert.equal(acha("fnVertice", 3, /Com 52 m de cerca/).r, 169, "área máxima é o quadrado");
  assert.equal(acha("fnExpo", 3, /césio-137 .* 1\/8 da massa/).r, 90);
  assert.equal(acha("fnLog", 2, /log 2 = 0,3 e log 3 = 0,48\. Quanto vale log 18\?/).r, 1.26);
  assert.equal(acha("fnLog", 2, /log 2 = 0,301 e log 3 = 0,477\. Quanto vale log 5\?/).r, 0.699, "log 5 = 1 − log 2");
  assert.equal(E.resposta(acha("fnTipo", 3, /y = 2, 6, 18, 54, 162/)), "Exponencial");
  for (let s = 1; s < 200; s++) { const ex = E.gerar("fnExpo", s, 1); assert.doesNotMatch(ex.passos.at(-1), new RegExp("\\(" + E.fmt(ex.r) + "\\)"), "o \"errado\" não pode dar a resposta certa"); }
});

test("Juros compostos: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("jcMontante", 3, /para ter R\$ 8\.470,00 daqui a 2 meses/).r, 7000, "dividir por 1,1², não tirar 20%");
  assert.equal(acha("jcVsSimples", 2, /R\$ 4\.000,00 a 5% ao mês por 3 meses/).r, 30.5);
  assert.equal(acha("jcAvistaPrazo", 3, /R\$ 1\.750,00 à vista, ou R\$ 875,00 de entrada mais R\$ 910,00/).r, 4, "juros só sobre o que ficou devendo");
  assert.equal(E.resposta(acha("jcAvistaPrazo", 3, /3% de desconto à vista\. Seu dinheiro rende 1% ao mês/)), "Pagar à vista com desconto");
  assert.equal(acha("jcEquiv", 3, /R\$ 1\.000,00 virou R\$ 1\.690,00 em 2 meses/).r, 30, "raiz, não metade");
  assert.equal(acha("jcEquiv", 1, /cresce 10% ao mês, .* depois de 2 meses/).r, 21);
});

test("Estatística: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); if (re.test(E.plano(ex.p))) return ex; } throw new Error("não achou " + re); };
  assert.equal(acha("stMediana", 3, /nota 5: 8 alunos · nota 6: 3 alunos · nota 7: 2 alunos · nota 8: 1 aluno · nota 9: 2 alunos/).r, 5.5);
  assert.equal(acha("stMediana", 2, /^Qual é a mediana de: 10; 7; 3; 8; 16; 3; 30; 19\?/).r, 9, "ordena antes");
  assert.equal(acha("stDesvio", 2, /^Os valores 34, 36, 40, 42 têm média 38\. Qual é a variância/).r, 10);
  assert.equal(acha("stDesvio", 3, /desvio padrão das notas de uma turma é 3\. O professor somou 2 pontos/).r, 3, "somar não muda o desvio");
  assert.equal(E.resposta(acha("stMedida", 3, /todos receberem um aumento/)), "As duas mudam");
  assert.equal(acha("stMedia", 3, /média de idade de 6 pessoas é 24 anos\. Uma pessoa de 37 anos sai/).r, 21.4);
  assert.equal(acha("stFreq", 2, /0 filhos: 2 famílias · 1 filho: 11 famílias · 2 filhos: 2 famílias · 3 filhos: 5 famílias\. Qual é a média/).r, 1.5);
  const respostas = new Set(); for (let s = 1; s < 60; s++) respostas.add(E.resposta(E.gerar("stMedida", s, 3))); assert.ok(respostas.size >= 3, "a resposta do nível 3 varia");
});

test("Ângulos: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 6000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(Number)]; } throw new Error("não achou " + re); };
  let [ex, [d]] = acha("gaComp", 3, /excede o seu complemento em (\d+)°/); assert.equal(ex.r, (90 + d) / 2);
  [ex] = acha("gaComp", 3, /suplemento de um ângulo é igual a 3 vezes o seu complemento/); assert.equal(ex.r, 45);
  [ex] = acha("gaComp", 3, /igual ao triplo do seu complemento/); assert.equal(ex.r, 67.5);
  [ex, [d]] = acha("gaComp", 2, /suplemento do complemento de um ângulo de (\d+)°/); assert.equal(ex.r, 90 + d);
  [ex, [d]] = acha("gaParalelas", 1, /mede (\d+)°\. Quanto mede o ângulo colateral interno/); assert.equal(ex.r, 180 - d);
  [ex, [d]] = acha("gaParalelas", 1, /mede (\d+)°\. Quanto mede o ângulo alterno interno/); assert.equal(ex.r, d);
  const [a, b] = acha("gaParalelas", 3, /fazem (\d+)° com a reta de cima e (\d+)°/)[1]; assert.equal(acha("gaParalelas", 3, new RegExp(`fazem ${a}° com a reta de cima e ${b}°`))[0].r, a + b);
  [ex] = acha("gaSomaInt", 2, /soma dos ângulos internos de um polígono é 1\.440°/); assert.equal(ex.r, 10);
  [ex, [d]] = acha("gaSomaInt", 2, /diagonais tem um polígono convexo de (\d+) lados/); assert.equal(ex.r, d * (d - 3) / 2);
  [ex] = acha("gaRegular", 1, /cada ângulo interno de um pentágono regular/); assert.equal(ex.r, 108);
  [ex] = acha("gaRegular", 2, /interno de um polígono regular mede 150°\. Quantos lados/); assert.equal(ex.r, 12);
  [ex] = acha("gaRegular", 3, /um octógono regular, outro octógono regular e um terceiro/); assert.equal(ex.r, 4);
  [ex] = acha("gaRegular", 3, /um quadrado regular, um hexágono regular e um terceiro/); assert.equal(ex.r, 12);
  // o nome do par de ângulos confere com as posições desenhadas
  for (let s = 1; s < 300; s++) { const q = E.gerar("gaParalelas", s, 3); if (!q.fig) continue; const [m1, m2] = q.fig[0].marcas.map(m => m.pos), nome = E.resposta(q);
    const tipo = m1 % 4 === m2 % 4 ? "Correspondentes" : (m1 > 2 && m1 < 7) === (m2 > 2 && m2 < 7) ? ((m1 > 2 && m1 < 7) ? "internos" : "externos") : "?";
    assert.ok(nome.includes(tipo), `${s}: ${m1},${m2} → ${nome}`); }
});

test("Triângulos: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(Number)]; } throw new Error("não achou " + re); };
  let [ex, v] = acha("trClassif", 3, /lados de (\d+), (\d+), (\d+) cm/); { const [a, b, c] = v.sort((x, y) => x - y), d = c * c - a * a - b * b; assert.equal(E.resposta(ex), c >= a + b ? "Não forma triângulo" : d === 0 ? "Retângulo" : d < 0 ? "Acutângulo" : "Obtusângulo"); }
  [ex] = acha("trClassif", 3, /lados de (?:25, 24, 7|7, 24, 25|24, 7, 25|25, 7, 24|7, 25, 24|24, 25, 7) cm/); assert.equal(E.resposta(ex), "Retângulo");
  [ex, v] = acha("trClassif", 2, /medem (\d+)° e (\d+)°\. Pelos ângulos/); { const c = 180 - v[0] - v[1], M = Math.max(...v, c); assert.equal(E.resposta(ex), M < 90 ? "Acutângulo" : M === 90 ? "Retângulo" : "Obtusângulo"); }
  [ex] = acha("trSoma", 3, /proporcionais a 2, 3 e 4\. Quanto mede o maior/); assert.equal(ex.r, 80);
  [ex, v] = acha("trSoma", 2, /isósceles, o ângulo entre os lados iguais mede (\d+)°/); assert.equal(ex.r, (180 - v[0]) / 2);
  [ex, v] = acha("trSoma", 3, /externo mede (\d+)° e um dos internos não adjacentes a ele mede (\d+)°/); assert.equal(ex.r, v[0] - v[1]);
  [ex] = acha("trPitag", 3, /escada de 25 dm .* pé a 7 dm .* escorrega 4 dm/); assert.equal(ex.r, 8);
  [ex, v] = acha("trPitag", 3, /caixa tem (\d+) cm × (\d+) cm × (\d+) cm/); assert.equal(ex.r, Math.hypot(...v));
  [ex] = acha("trPitag", 3, /base de 12 m e altura de 8 m/); assert.equal(ex.r, 10);
  [ex] = acha("trSemel", 2, /AD = 4, DB = 2 e DE = 6\. Quanto mede BC/); assert.equal(ex.r, 9, "compara AD com AB inteiro");
  [ex, v] = acha("trSemel", 3, /área de um triângulo é (\d+) vezes .* lado de (\d+) cm/); assert.equal(ex.r, Math.sqrt(v[0]) * v[1], "lado cresce com a raiz da área");
  [ex] = acha("trSemel", 3, /AD = 2 cm e DB = 2 cm\. O triângulo ADE tem (\d+) cm²/); assert.equal(ex.r, 3 * E.plano(ex.p).match(/ADE tem (\d+)/)[1]);
  [ex] = acha("trSombra", 3, /pessoa de 1,5 m está a 9 m de um poste de luz de 6 m/); assert.equal(ex.r, 3);
  [ex] = acha("trSombra", 2, /vareta de 50 cm, .* sombra de 25 cm\. .* sombra de (\d+) m/); assert.equal(ex.r, 2 * E.plano(ex.p).match(/prédio faz sombra de (\d+)/)[1]);
});

test("Teorema de Tales: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(x => Number(x.replace(",", ".")))]; } throw new Error("não achou " + re); };
  let [ex, v] = acha("taProp", 1, /medem (\d+) cm e (\d+) cm; .* mede ([\d,]+) cm/); assert.ok(Math.abs(ex.r - v[1] * v[2] / v[0]) < 1e-9);
  [ex, v] = acha("taProp", 2, /medem x \+ (\d+) e (\d)x − (\d); .* medem (\d+) e (\d+)\./); { const [p, q, m, A, B] = v; assert.equal(B * (ex.r + p), A * (q * ex.r - m)); }
  [ex] = acha("taProp", 3, /AD = 4 cm, DB = 2 cm e AE = 10 cm/); assert.equal(ex.r, 5, "AD/DB = AE/EC");
  [ex] = acha("taProp", 3, /AB = 6 cm, AC = 9 cm e BC = 10 cm/); assert.equal(ex.r, 4, "bissetriz: BD/DC = AB/AC");
  [ex] = acha("taTerreno", 2, /medem 10 m, 20 m e 30 m\. A frente total para a rua B mede 72 m\. Quanto mede a frente do terreno 3/); assert.equal(ex.r, 36);
  [ex, v] = acha("taTerreno", 3, /medem (\d+) m, (\d+) m e (\d+) m\. O terreno 1 tem ([\d,]+) m/); assert.ok(Math.abs(ex.r - (v[0] + v[1] + v[2]) * v[3] / v[0]) < 1e-6);
});

test("Áreas e perímetros: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(x => Number(x.replace(/\./g, "").replace(",", ".")))]; } throw new Error("não achou " + re); };
  let [ex, v] = acha("arFig", 2, /trapézio de bases (\d+) m e (\d+) m e altura (\d+) m/); assert.equal(ex.r, (v[0] + v[1]) * v[2] / 2);
  [ex, v] = acha("arFig", 2, /perímetro de (\d+) m e um dos lados mede (\d+) m/); assert.equal(ex.r, v[1] * (v[0] / 2 - v[1]));
  [ex] = acha("arFig", 3, /sala de 10 m por 6 m .* placas quadradas de 30 cm/); assert.equal(ex.r, 667, "arredonda para cima");
  [ex] = acha("arFig", 3, /parede de 5 m por 3 m vai receber duas demãos .* rende 12 m²/); assert.equal(ex.r, 3, "2,5 latas → compra 3");
  [ex, v] = acha("arCirc", 2, /Use π = 3\. Uma mesa redonda tem (\d+) dm de diâmetro/); assert.equal(ex.r, 3 * (v[0] / 2) ** 2, "usa o raio");
  [ex] = acha("arCirc", 3, /pizza grande tem 40 cm de diâmetro e uma pequena tem 20 cm/); assert.equal(ex.r, 4);
  [ex] = acha("arCirc", 3, /Use π = 3\. Em volta de um canteiro circular de raio 3 m .* raio 5 m/); assert.equal(ex.r, 48);
  [ex] = acha("arComp", 3, /piscina retangular de 8 m por 4 m vai ganhar uma calçada de 1 m/); assert.equal(ex.r, 28, "calçada dos dois lados");
  [ex] = acha("arComp", 2, /Use π = 3\. Num quadrado de lado 10 cm/); assert.equal(ex.r, 25);
  [ex] = acha("arConv", 1, /^2 m² são quantos cm²/); assert.equal(ex.r, 20000);
  [ex] = acha("arConv", 3, /escala 1:100, uma sala aparece como um retângulo de 4 cm por 3 cm/); assert.equal(ex.r, 12);
  [ex] = acha("arAmpl", 2, /lado de um quadrado aumenta 10%/); assert.equal(ex.r, 21);
  [ex] = acha("arAmpl", 3, /base aumentada em 20% e a altura reduzida em 20%/); assert.equal(ex.r, 4);
  [ex] = acha("arAmpl", 3, /escala 1:100\.000, uma fazenda ocupa (\d+) cm²/); assert.equal(ex.r, Number(E.plano(ex.p).match(/ocupa (\d+) cm²/)[1]), "1 cm² = 1 km²");
});

test("Geometria espacial: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(x => Number(x.replace(/\./g, "").replace(",", ".")))]; } throw new Error("não achou " + re); };
  let [ex] = acha("spSolido", 2, /Quantas arestas tem um prisma hexagonal/); assert.equal(ex.r, 18);
  [ex] = acha("spSolido", 2, /Quantas arestas tem uma pirâmide pentagonal/); assert.equal(ex.r, 10);
  [ex] = acha("spSolido", 3, /planificação de um sólido tem 1 polígono de 5 lados e 5 triângulos/); assert.equal(E.resposta(ex), "Pirâmide pentagonal");
  [ex] = acha("spSolido", 3, /Um prisma tem 24 arestas\. Quantas faces/); assert.equal(ex.r, 10);
  [ex] = acha("spPrisma", 2, /π = 3\. Uma lata cilíndrica tem 10 cm de diâmetro e (\d+) cm de altura/); assert.equal(ex.r, 75 * Number(E.plano(ex.p).match(/e (\d+) cm de altura/)[1]), "usa o raio 5");
  [ex] = acha("spPrisma", 3, /Todas as medidas de uma caixa foram multiplicadas por 2/); assert.equal(ex.r, 8);
  [ex] = acha("spPrisma", 3, /O raio de uma lata cilíndrica foi multiplicado por 3/); assert.equal(ex.r, 9);
  [ex] = acha("spPiram", 3, /lado da base 6 m, e a altura de cada face triangular \(o apótema da pirâmide\) mede 5 m/); assert.equal(ex.r, 48, "altura 4 por Pitágoras");
  [ex] = acha("spPiram", 3, /casquinhas cônicas de mesmo raio e altura (\d+) cm/); { const H = Number(E.plano(ex.p).match(/altura (\d+) cm\. Quantas/)[1]), hc = Number(E.plano(ex.p).match(/mesmo raio e altura (\d+) cm/)[1]); assert.equal(ex.r, 3 * H / hc); }
  [ex] = acha("spPiram", 2, /esfera de raio 3 cm/); assert.equal(ex.r, 108);
  [ex] = acha("spCap", 2, /caixa-d'água tem 2 m × 1,5 m × 1 m/); assert.equal(ex.r, 3000);
  [ex] = acha("spCap", 3, /piscina de 10 m × 5 m × 1,5 m .* 100 litros por minuto/); assert.equal(ex.r, 12.5);
  [ex] = acha("spEuler", 2, /6 faces quadrangulares e 8 faces triangulares\. Quantas arestas/); assert.equal(ex.r, 24);
  [ex] = acha("spEuler", 3, /12 faces pentagonais e 20 faces hexagonais\. Quantos vértices/); assert.equal(ex.r, 60, "bola de futebol");
  [ex] = acha("spEuler", 3, /20 vértices, e de cada vértice saem 3 arestas\. Quantas faces/); assert.equal(ex.r, 12);
});

test("Trigonometria: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(x => Number(x.replace(/\./g, "").replace(",", ".")))]; } throw new Error("não achou " + re); };
  let [ex] = acha("tgDef", 1, /oposto ao ângulo α mede 3, o adjacente mede 4 e a hipotenusa mede 5\. Quanto vale a tangente/); assert.equal(E.conferir(ex, "3/4").ok, true);
  [ex] = acha("tgDef", 2, /sen α = 5\/13\. Quanto vale cos α/); assert.equal(E.conferir(ex, "12/13").ok, true);
  [ex] = acha("tgDef", 3, /tg α = 3\/4 e o cateto adjacente a α mede 8 cm\. Quanto mede a hipotenusa/); assert.equal(ex.r, 10);
  [ex] = acha("tgNotaveis", 2, /Calcule sen 30° \+ cos 60°/); assert.equal(E.conferir(ex, "1").ok, true);
  [ex] = acha("tgNotaveis", 2, /Calcule sen² 60° − cos² 60°/); assert.equal(E.conferir(ex, "1/2").ok, true);
  [ex, [d]] = acha("tgNotaveis", 3, /pé dela está a (\d+) m do muro/); assert.equal(ex.r, 2 * d, "cos 60° = 1/2");
  [ex] = acha("tgNotaveis", 1, /Qual ângulo, entre 0° e 90°, tem seno igual a √3\/2/); assert.equal(E.resposta(ex), "60°");
  [ex] = acha("tgAltura", 2, /olhos a 1,6 m do chão está a 20 m de uma árvore e vê o topo sob 37°/); assert.equal(ex.r, 16.6, "soma a altura dos olhos");
  [ex] = acha("tgAltura", 3, /anda 100 m em direção à torre/); assert.equal(ex.r, 86.5);
  [ex] = acha("tgRad", 3, /ponteiros de um relógio às 3h40\?/); assert.equal(ex.r, 130, "o ponteiro das horas também anda");
  [ex] = acha("tgRad", 3, /ponteiros de um relógio às 9h\?/); assert.equal(ex.r, 90);
  [ex] = acha("tgRad", 3, /ponteiro dos minutos percorre em 20 minutos/); assert.equal(E.conferir(ex, "2/3").ok, true);
  [ex] = acha("tgRad", 1, /^3π\/2 rad são quantos graus/); assert.equal(ex.r, 270);
});

test("Análise combinatória: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(Number)]; } throw new Error("não achou " + re); };
  let [ex] = acha("coPFC", 2, /Quantos números de 3 algarismos distintos existem/); assert.equal(ex.r, 648, "o 0 não vai na frente");
  [ex] = acha("coPFC", 2, /senhas de 4 dígitos \(0 a 9\) existem sem repetir/); assert.equal(ex.r, 5040);
  [ex] = acha("coPFC", 3, /números pares de 3 algarismos distintos/); assert.equal(ex.r, 328);
  [ex] = acha("coPFC", 3, /números ímpares de 4 algarismos distintos/); assert.equal(ex.r, 2240);
  [ex] = acha("coPerm", 2, /anagramas tem a palavra BANANA/); assert.equal(ex.r, 60);
  [ex] = acha("coPerm", 2, /anagramas tem a palavra MATEMATICA/); assert.equal(ex.r, 151200);
  [ex] = acha("coPerm", 3, /^5 amigos .* querem ficar juntos/); assert.equal(ex.r, 48);
  [ex] = acha("coPerm", 3, /^5 amigos .* NÃO podem ficar lado a lado/); assert.equal(ex.r, 72);
  [ex] = acha("coPerm", 3, /maneiras 6 pessoas .* mesa redonda/); assert.equal(ex.r, 120);
  [ex] = acha("coArrComb", 2, /comissões de 3 pessoas podem ser formadas com 10 pessoas/); assert.equal(ex.r, 120);
  [ex] = acha("coArrComb", 3, /5 meninos e 4 meninas\. Quantas comissões com 2 meninos e 2 meninas/); assert.equal(ex.r, 60);
  [ex] = acha("coArrComb", 3, /5 meninos e 4 meninas\. Quantas comissões de 3 pessoas têm pelo menos uma menina/); assert.equal(ex.r, 74);
  [ex] = acha("coProb", 2, /andar 3 quarteirões para a direita e 2 para cima/); assert.equal(ex.r, 10);
  [ex] = acha("coProb", 2, /10 times, e cada time joga .* duas vezes/); assert.equal(ex.r, 90);
  [ex] = acha("coProb", 3, /sorteiam-se 3 números entre 10\. Quem acerta/); assert.equal(E.conferir(ex, "1/120").ok, true);
});

test("Probabilidade: casos conhecidos", () => {
  const acha = (id, nv, re) => { for (let s = 1; s < 8000; s++) { const ex = E.gerar(id, s, nv); const m = E.plano(ex.p).match(re); if (m) return [ex, m.slice(1).map(Number)]; } throw new Error("não achou " + re); };
  const ok = (ex, t) => assert.equal(E.conferir(ex, t).ok, true, E.plano(ex.p) + " → " + t);
  let [ex] = acha("prSimples", 2, /dois dados, qual é a probabilidade de a soma ser 7/); ok(ex, "1/6");
  [ex] = acha("prSimples", 2, /dois dados, qual é a probabilidade de a soma ser 2\?/); ok(ex, "1/36");
  [ex] = acha("prSimples", 2, /número de 1 a 100\. .* múltiplo de 8/); ok(ex, "3/25");
  [ex] = acha("prComp", 2, /Lançando 2 dados, qual é a probabilidade de sair pelo menos um 6/); ok(ex, "11/36");
  [ex] = acha("prComp", 2, /moeda 3 vezes, .* pelo menos uma cara/); ok(ex, "7/8");
  [ex] = acha("prComp", 3, /chuta 2 questões .* 5 alternativas/); ok(ex, "9/25");
  [ex] = acha("prIndep", 3, /3 bolas pretas e 2 brancas\. Tiram-se duas, sem reposição/); ok(ex, "3/10");
  [ex] = acha("prIndep", 3, /2 bolas azuis e 2 vermelhas\. Tiram-se duas, com reposição\. .* cores diferentes/); ok(ex, "1/2");
  [ex] = acha("prIndep", 3, /sair primo ou par/); ok(ex, "5/6");
  [ex] = acha("prCond", 3, /a soma deu 8\. .* pelo menos um dos dados mostrar 6/); ok(ex, "2/5");
  [ex] = acha("prCond", 3, /doença atinge 1% de uma população de 10\.000 pessoas\. Um teste dá positivo em 90% dos doentes e também, por engano, em 5%/); ok(ex, "2/13");
  [ex] = acha("prCond", 2, /sabe-se que saiu um número par\. .* maior que 3/); ok(ex, "2/3");
});
