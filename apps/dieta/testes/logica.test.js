// Testes da lógica da Dieta (20/12/2026). Só dados fictícios. Rodar na raiz do repositório: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");
const A = require("../alimentos.js");

const copia = x => JSON.parse(JSON.stringify(x));
const ali = id => { const a = L.alimentoPor(id); assert.ok(a, "alimento " + id + " existe"); return a; };
const perto = (x, alvo, tol, msg) => assert.ok(Math.abs(x - alvo) <= tol, (msg || "") + ` (${x} devia ficar a ${tol} de ${alvo})`);
// estado mínimo já validado, com dias de itens montados à mão
const estado = extra => L.limpar(Object.assign({ perfil: null, meta: null }, extra || {}));
// item fictício direto (sem passar pela base), para montar dias
let seq = 0;
const it = (r, kcal, mais) => Object.assign({ id: "t" + (++seq), r, a: "", n: "Comida " + seq, t: "", q: 1, m: "porção", gr: 0, kcal, p: 0, c: 0, g: 0, f: 0, alc: 0, pl: "", u: seq }, mais || {});

/* ---------- 1. base de alimentos ---------- */
test("alimentos: ids únicos, grupo válido, medidas com gramas > 0, números coerentes", () => {
  const ids = A.ALIMENTOS.map(a => a.id);
  assert.equal(new Set(ids).size, ids.length, "ids repetidos: " + ids.filter((x, i) => ids.indexOf(x) !== i).join(", "));
  assert.ok(A.ALIMENTOS.length >= 300, "a base tem os ~317 itens (eram 175): " + A.ALIMENTOS.length);
  const grupos = new Set(A.GRUPOS.map(g => g[0]));
  for (const a of A.ALIMENTOS) {
    assert.ok(grupos.has(a.t), a.id + ": grupo " + a.t);
    assert.ok(typeof a.n === "string" && a.n.trim(), a.id + ": nome");
    assert.ok(Array.isArray(a.med) && a.med.length > 0, a.id + ": tem medida caseira");
    a.med.forEach(m => assert.ok(typeof m.n === "string" && m.n && m.q > 0, a.id + ": medida " + m.n));
    for (const k of ["kcal", "p", "c", "g", "f", "alc"]) assert.ok(typeof a[k] === "number" && a[k] >= 0, a.id + ": " + k);
    assert.ok(a.p + a.c + a.g <= 100.5, a.id + ": macros somam no máximo 100 g por 100 g");
    if (a.alc) assert.equal(a.ml, 1, a.id + ": álcool só em bebida medida em ml");
    assert.ok(A.FONTES[a.s], a.id + ": fonte conhecida");
    // Atwater com fibra (fibra conta a metade) e álcool a 7 kcal/g: pega erro de digitação
    const est = 4 * a.p + 4 * (a.c - a.f / 2) + 9 * a.g + 7 * (a.ml ? a.alc : 0);
    const dif = Math.abs(est - a.kcal);
    assert.ok(dif <= 5 || dif / a.kcal <= 0.2, `${a.id}: ${a.kcal} kcal, pelos macros daria ${Math.round(est)}`);
  }
  assert.equal(L.unidade(ali("leite")), "ml"); assert.equal(L.unidade(ali("arroz")), "g");
});

/* ---------- 2. datas ---------- */
test("datas: somaDias, diasEntre e segunda atravessando mês e ano", () => {
  assert.equal(L.somaDias("2026-12-31", 1), "2027-01-01");
  assert.equal(L.somaDias("2027-01-01", -1), "2026-12-31");
  assert.equal(L.somaDias("2026-02-28", 1), "2026-03-01");
  assert.equal(L.somaDias("2028-02-28", 1), "2028-02-29", "ano bissexto");
  assert.equal(L.somaDias("2026-12-20", 0), "2026-12-20");
  assert.equal(L.diasEntre("2026-12-25", "2027-01-05"), 11);
  assert.equal(L.diasEntre("2027-01-05", "2026-12-25"), -11);
  assert.equal(L.diasEntre("2026-12-20", "2026-12-20"), 0);
  assert.equal(L.segunda("2026-12-21"), "2026-12-21", "segunda é ela mesma");
  assert.equal(L.segunda("2026-12-20"), "2026-12-14", "domingo volta 6 dias");
  assert.equal(L.segunda("2026-12-23"), "2026-12-21");
  assert.equal(L.segunda("2027-01-03"), "2026-12-28", "domingo de janeiro volta para dezembro");
  assert.equal(L.segunda("2027-01-01"), "2026-12-28");
  assert.equal(L.segunda("2026-03-01"), "2026-02-23");
  assert.equal(L.porExtenso("2026-12-20"), "domingo, 20 de dezembro");
  assert.equal(L.diaMes("2027-01-05"), "5/01");
  assert.ok(L.okData("2026-12-31") && !L.okData("2026-02-30") && !L.okData("2026-1-5") && !L.okData(20261220));
});

test("datas: fuso com horário de verão não desloca os dias (e São Paulo também)", () => {
  const antes = process.env.TZ;
  try {
    for (const tz of ["America/New_York", "America/Sao_Paulo", "Europe/Lisbon"]) {
      process.env.TZ = tz;
      assert.equal(L.somaDias("2026-03-07", 2), "2026-03-09", tz);
      assert.equal(L.diasEntre("2026-03-07", "2026-03-09"), 2, tz);
      assert.equal(L.diasEntre("2026-10-31", "2026-11-02"), 2, tz);
      assert.equal(L.somaDias("2026-11-02", -2), "2026-10-31", tz);
      assert.equal(L.segunda("2026-03-29"), "2026-03-23", tz);
      assert.equal(L.segunda("2026-11-01"), "2026-10-26", tz);
    }
  } finally { if (antes === undefined) delete process.env.TZ; else process.env.TZ = antes; }
});

/* ---------- 3. meta ---------- */
const HOJE = "2026-12-20";
const homem = (mais) => Object.assign({ sexo: "m", ano: 1996, alt: 175, ativ: 1.45, obj: "perder", ritmo: 0.5, prot: 1.8 }, mais || {});

test("meta: gasto em repouso pela Mifflin-St Jeor", () => {
  assert.equal(L.idade(homem(), HOJE), 30);
  assert.equal(L.tmb(homem(), 92, HOJE), 1869, "10·92 + 6,25·175 − 5·30 + 5 = 1868,75");
  assert.equal(L.tmb(homem({ sexo: "f" }), 92, HOJE), 1703, "mulher: −161 no lugar de +5");
  assert.equal(L.gastoCalculado(homem(), 92, HOJE), Math.round(1869 * 1.45));
});

test("meta inicial: déficit pelo ritmo, IMC ≥ 30 usa peso de IMC 27 na proteína, fibra", () => {
  const m = L.metaInicial(homem(), 92, HOJE);
  assert.equal(m.gasto, 2710);
  assert.equal(m.tmb, 1869);
  assert.equal(m.kcal, 2200, "2710 − 0,5%·92·7700/7 (506) = 2204 → 2200");
  assert.equal(m.p, Math.round(27 * 1.75 * 1.75 * 1.8), "IMC 30: proteína pelo peso de IMC 27");
  assert.equal(m.g, 61); assert.equal(m.c, 264); assert.equal(m.f, 31);
  assert.deepEqual(m.avisos, []);
  // IMC abaixo de 30: proteína = g/kg × peso
  assert.equal(L.macros(2000, homem({ prot: 2 }), 70).p, 140);
  assert.equal(L.pesoProteina(70, 175), 70);
  // fibra: 14 g a cada 1000 kcal, no mínimo 25
  assert.equal(L.macros(1200, homem(), 70).f, 25);
  assert.equal(L.macros(2500, homem(), 70).f, 35);
  // gordura no mínimo 0,6 g/kg; carboidrato nunca negativo
  const pouca = L.macros(900, homem({ prot: 2.5 }), 120);
  assert.ok(pouca.c >= 0 && pouca.g >= Math.round(L.pesoProteina(120, 175) * 0.6));
});

test("meta: déficit nunca passa de 25% do gasto nem de 1000 kcal", () => {
  const m = L.metaInicial(homem({ ritmo: 1 }), 92, HOJE);   // 1% de 92 kg = 1012 kcal/dia, mas 25% de 2710 = 677
  assert.ok(m.gasto - m.kcal <= m.gasto * 0.25 + 5, `déficit ${m.gasto - m.kcal}`);
  assert.equal(m.kcal, 2030);
  const g = L.metaInicial(homem({ alt: 190, ativ: 1.725, ritmo: 1 }), 150, HOJE);   // gasto 4387: 25% = 1097, limita em 1000
  assert.equal(g.gasto, 4387);
  assert.equal(g.kcal, 3390);
  assert.ok(g.gasto - g.kcal <= 1000);
});

test("meta: piso — nunca abaixo do gasto em repouso nem de 1500 (homem) / 1200 (mulher)", () => {
  const f = homem({ sexo: "f", alt: 155, ativ: 1.2, ritmo: 1 });
  const mf = L.metaInicial(f, 55, HOJE);
  assert.ok(mf.kcal >= L.tmb(f, 55, HOJE) && mf.kcal >= 1200, `mulher: ${mf.kcal}`);
  assert.ok(mf.avisos.includes("piso"));
  const v = homem({ ano: 1960, alt: 160, ativ: 1.2 });    // TMB 1225: piso de 1500
  const mv = L.metaInicial(v, 55, HOJE);
  assert.equal(mv.kcal, 1500); assert.ok(mv.avisos.includes("piso"));
  for (const peso of [45, 60, 80, 110, 150]) for (const sexo of ["m", "f"]) for (const ritmo of [0.25, 0.5, 0.75, 1]) {
    const p = homem({ sexo, ritmo, alt: 165 }), m = L.metaInicial(p, peso, HOJE);
    assert.ok(m.kcal >= Math.round(L.piso(p, peso, HOJE)) - 5, `${sexo} ${peso} kg ritmo ${ritmo}: ${m.kcal}`);
  }
});

test("meta: IMC < 18,5 com objetivo perder não tem déficit; ganhar dá superávit; manter = gasto", () => {
  const magro = L.metaInicial(homem({ alt: 180 }), 58, HOJE);   // IMC 17,9
  perto(magro.kcal, magro.gasto, 5, "sem déficit");
  assert.ok(magro.avisos.includes("imc"));
  const gan = L.metaInicial(homem({ obj: "ganhar", ritmo: 0.25 }), 70, HOJE);
  assert.equal(gan.kcal, Math.round((gan.gasto + 0.0025 * 70 * 7700 / 7) / 10) * 10, "superávit de 0,25% por semana");
  assert.ok(gan.kcal > gan.gasto);
  const gan2 = L.metaInicial(homem({ obj: "ganhar", ritmo: 0.5 }), 120, HOJE);
  assert.ok(gan2.kcal - gan2.gasto <= 505, "superávit no máximo 500");
  const man = L.metaInicial(homem({ obj: "manter" }), 80, HOJE);
  perto(man.kcal, man.gasto, 5);
});

test("recalcularMeta: mantém o gasto aprendido se só mudou ritmo/objetivo/alvo/proteína; recalcula se mudou o corpo", () => {
  const antigo = homem({ alvo: 80 }), metaAntiga = Object.assign(L.metaInicial(antigo, 92, HOJE), { gasto: 2500 });
  for (const mud of [{ ritmo: 0.25 }, { obj: "manter" }, { alvo: 75 }, { prot: 2.2 }]) {
    const novo = Object.assign({}, antigo, mud), m = L.recalcularMeta(novo, antigo, metaAntiga, 92, HOJE);
    assert.equal(m.gasto, 2500, JSON.stringify(mud));
    assert.deepEqual(m, L.metaDe(novo, 92, 2500, HOJE));
  }
  for (const mud of [{ alt: 180 }, { ativ: 1.55 }, { sexo: "f" }, { ano: 1990 }]) {
    const novo = Object.assign({}, antigo, mud), m = L.recalcularMeta(novo, antigo, metaAntiga, 92, HOJE);
    assert.equal(m.gasto, L.gastoCalculado(novo, 92, HOJE), JSON.stringify(mud));
  }
  assert.equal(L.recalcularMeta(antigo, null, null, 92, HOJE).gasto, L.gastoCalculado(antigo, 92, HOJE), "sem perfil antigo: calcula");
});

test("metaManual: arredonda, limita e recalcula os macros", () => {
  const m = L.metaManual(2345, homem(), 80, 2600);
  assert.equal(m.kcal, 2350); assert.equal(m.gasto, 2600); assert.equal(m.manual, true);
  const mac = L.macros(2350, homem(), 80);
  assert.deepEqual([m.p, m.g, m.c, m.f], [mac.p, mac.g, mac.c, mac.f]);
  assert.equal(L.metaManual(300, homem(), 80).kcal, 800);
  assert.equal(L.metaManual(9000, homem(), 80).kcal, 6000);
  const s = L.metaManual(1800, null, 0);
  assert.deepEqual([s.kcal, s.gasto, s.p, s.f, s.tmb], [1800, 1800, 0, 25, 0], "sem perfil: só as calorias");
});

/* ---------- 4. itens ---------- */
test("itemDe guarda cópia dos números; gramas = quantidade × medida; mi −1 é grama (ou ml)", () => {
  const a = Object.assign({}, ali("arroz"), { med: ali("arroz").med.slice() });
  const i = L.itemDe(a, 4, 0, "almoco", 1000);
  assert.deepEqual(Object.assign({}, i, { id: "x" }), { id: "x", r: "almoco", a: "arroz", n: "Arroz branco cozido", t: "cereal", q: 4, m: "colher de sopa cheia", gr: 100,
    kcal: 128, p: 2.5, c: 28.1, g: 0.2, f: 1.6, alc: 0, pl: "", u: 1000 });
  a.kcal = 999; a.p = 99;
  assert.equal(i.kcal, 128, "mudar a base não muda o histórico"); assert.equal(i.p, 2.5);
  const e = L.itemDe(ali("arroz"), 1.5, 1, "jantar", 1);
  assert.equal(e.gr, 135); assert.equal(e.m, "escumadeira"); assert.equal(e.kcal, Math.round(128 * 1.35));
  const g = L.itemDe(ali("arroz"), 150, -1, "almoco", 1);
  assert.equal(g.gr, 150); assert.equal(g.m, "g"); assert.equal(g.kcal, 192);
  assert.equal(L.itemDe(ali("leite"), 250, -1, "cafe", 1).m, "ml");
  assert.equal(L.itemDe(ali("arroz"), 1, 0, "almoco", 1, { pl: "pl:2026-12-21:almoco" }).pl, "pl:2026-12-21:almoco", "extra entra no item");
  assert.notEqual(L.itemDe(a, 1, 0, "almoco", 1).id, L.itemDe(a, 1, 0, "almoco", 1).id, "ids diferentes");
});

test("itemRapido: só nome, calorias e proteína, com limites", () => {
  const r = L.itemRapido("Marmita da rua", 750.4, 32.26, "almoco", 7);
  assert.deepEqual(Object.assign({}, r, { id: "x" }), { id: "x", r: "almoco", a: "", n: "Marmita da rua", t: "", q: 1, m: "porção", gr: 0, kcal: 750, p: 32.3, c: 0, g: 0, f: 0, alc: 0, pl: "", u: 7 });
  assert.equal(L.itemRapido("", 100, 0, "lanche", 1).n, "Rápido");
  assert.equal(L.itemRapido("x", -50, -3, "lanche", 1).kcal, 0);
  assert.equal(L.itemRapido("x", 99999, 999, "lanche", 1).kcal, 5000);
  assert.equal(L.itemRapido("x", "abc", null, "lanche", 1).kcal, 0);
  assert.equal(L.itemRapido("a".repeat(100), 1, 0, "ceia", 1).n.length, 60);
});

test("requantificar: com o alimento refaz pela base; sem ele, escala os números guardados", () => {
  const i = L.itemDe(ali("arroz"), 4, 0, "almoco", 1);
  const d = L.requantificar(i, ali("arroz"), 8, 0, 50);
  assert.equal(d.id, i.id); assert.equal(d.r, "almoco");
  assert.deepEqual([d.q, d.gr, d.kcal, d.p, d.u], [8, 200, 256, 5, 50]);
  const m = L.requantificar(i, ali("arroz"), 1, 1, 51);
  assert.deepEqual([m.q, m.m, m.gr, m.kcal], [1, "escumadeira", 90, 115]);
  const r = L.itemRapido("Pastel da feira", 400, 10, "lanche", 1);
  const r2 = L.requantificar(r, null, 2, -1, 60);
  assert.deepEqual([r2.q, r2.kcal, r2.p, r2.gr, r2.u, r2.n], [2, 800, 20, 0, 60, "Pastel da feira"]);
  const s = L.requantificar(i, null, 2, -1, 61);   // alimento sumiu da base: escala
  assert.deepEqual([s.q, s.kcal, s.gr, s.m], [2, 64, 50, "colher de sopa cheia"]);
  assert.equal(i.q, 4, "o original não muda");
});

test("totais e porRefeicao (ordenado pela hora de anotar)", () => {
  assert.deepEqual(L.totais([]), { kcal: 0, p: 0, c: 0, g: 0, f: 0, alc: 0, n: 0 });
  assert.deepEqual(L.totais(undefined), { kcal: 0, p: 0, c: 0, g: 0, f: 0, alc: 0, n: 0 });
  const t = L.totais([{ kcal: 100, p: 0.1, c: 1, g: 2, f: 0.2 }, { kcal: 50, p: 0.2, c: 1, g: 0, f: 0.1, alc: 3 }]);
  assert.deepEqual(t, { kcal: 150, p: 0.3, c: 2, g: 2, f: 0.3, alc: 3, n: 2 }, "soma sem erro de vírgula; alc ausente conta 0");
  const S = estado({ dias: { "2026-12-20": { itens: [it("almoco", 300, { u: 30 }), it("cafe", 200, { u: 10 }), it("almoco", 100, { u: 20 })] } } });
  const pr = L.porRefeicao(S, "2026-12-20");
  assert.deepEqual(Object.keys(pr), L.IDS_REF);
  assert.deepEqual(pr.almoco.itens.map(i => i.u), [20, 30]);
  assert.equal(pr.almoco.tot.kcal, 400); assert.equal(pr.cafe.tot.kcal, 200); assert.equal(pr.ceia.tot.n, 0);
  assert.equal(L.porRefeicao(S, "2026-12-19").almoco.itens.length, 0, "dia vazio");
});

test("álcool: 1 lata de cerveja (350 ml) ≈ 144 kcal e ≈ 13,7 g de álcool; só conta álcool em ml", () => {
  const c = L.itemDe(ali("cerveja"), 1, 0, "jantar", 1);
  assert.equal(c.gr, 350); assert.equal(c.m, "lata"); assert.equal(c.kcal, 144);
  perto(c.alc, 13.7, 0.1, "álcool");
  assert.equal(L.kcalDose("cerveja"), 144);
  assert.equal(L.itemDe(ali("cerveja-zero"), 1, 0, "jantar", 1).alc, 0);
  assert.equal(L.nutrir(Object.assign({}, ali("arroz"), { alc: 5 }), 100).alc, 0, "alimento sólido nunca tem álcool");
  assert.equal(L.totais([c, c]).alc, L.totais([c]).alc * 2);
});

test("refeições: a da hora (entre as ativas) e a divisão das calorias soma 1", () => {
  assert.deepEqual([480, 650, 1000, 1200, 1300, 1439].map(m => L.refeicaoDaHora(L.REFEICOES, m)), ["cafe", "almoco", "lanche", "jantar", "ceia", "ceia"], "lanche da manhã desligado pula para o almoço");
  const semCeia = L.REFEICOES.map(r => Object.assign({}, r, { on: r.id !== "ceia" }));
  assert.equal(L.refeicaoDaHora(semCeia, 1300), "jantar", "depois da última ativa fica na última");
  assert.equal(L.refeicaoDaHora(L.REFEICOES.map(r => Object.assign({}, r, { on: false })), 600), "almoco");
  for (const refs of [L.REFEICOES, semCeia, L.REFEICOES.map(r => Object.assign({}, r, { on: true }))]) for (const tab of [L.PARTE_KCAL, L.PARTE_PROT]) {
    const pt = L.partes(refs, tab); perto(Object.values(pt).reduce((a, b) => a + b, 0), 1, 1e-9);
    assert.deepEqual(Object.keys(pt), refs.filter(r => r.on).map(r => r.id));
  }
  assert.equal(L.ativas(null).length, 5, "sem configuração: as 5 do padrão");
});

/* ---------- 5. busca ---------- */
test("buscar: sem acento, começa-com primeiro, várias palavras, grupo; alimentos próprios e apagados", () => {
  const T = L.todos([]);
  const f = L.buscar(T, "feijao");
  assert.ok(f.length >= 2 && f[0].n.startsWith("Feijão") && f[1].n.startsWith("Feijão"), f.map(a => a.n).join(" | "));
  assert.ok(f.every(a => L.tiraAcento(a.n).includes("feijao")));
  assert.deepEqual(L.buscar(T, "FEIJÃO").map(a => a.id), f.map(a => a.id), "maiúscula e acento no termo também");
  const b = L.buscar(T, "banana").map(a => a.id);
  assert.ok(b.indexOf("vitamina") > b.indexOf("banana-prata") && b.indexOf("vitamina") > b.indexOf("banana-nanica"), "começa com o termo vem antes");
  const ai = L.buscar(T, "arroz int");
  assert.equal(ai[0].id, "arroz-int", "o que começa com o termo vem primeiro");
  assert.ok(ai.every(a => L.tiraAcento(a.n.toLowerCase()).includes("arroz") && L.tiraAcento(a.n.toLowerCase()).includes("int")), "todas as palavras: " + ai.map(a => a.id));
  assert.ok(!ai.some(a => a.id === "arroz"), "arroz branco não tem 'int'");
  const fc = L.buscar(T, "cozido feijao").map(a => a.id);
  assert.ok(fc.includes("feijao") && fc.includes("feijao-preto") && !fc.includes("arroz"), "palavras em qualquer ordem");
  assert.deepEqual(L.buscar(T, "", "alcool").map(a => a.id).sort(), A.ALIMENTOS.filter(a => a.t === "alcool").map(a => a.id).sort());
  assert.deepEqual(L.buscar(T, "cerveja", "bebida"), [], "filtro de grupo");
  assert.deepEqual(L.buscar(T, "   ").length, T.length, "termo vazio devolve tudo");
  assert.deepEqual(L.buscar(T, "xyzabc"), []);
  const meus = [{ id: "m-1", n: "Feijão da vó", t: "feijao", kcal: 90, p: 5, c: 14, g: 1, f: 8, med: [{ n: "concha", q: 100 }] },
    { id: "m-2", n: "Feijão antigo", t: "feijao", kcal: 90, p: 5, c: 14, g: 1, f: 8, med: [{ n: "concha", q: 100 }], x: 1 }];
  const fm = L.buscar(L.todos(meus), "feijao").map(a => a.id);
  assert.ok(fm.includes("m-1") && !fm.includes("m-2"), "meus entram; marcados x não");
  assert.equal(L.alimentoPor("m-1", meus).n, "Feijão da vó");
  assert.equal(L.alimentoPor("m-2", meus), null);
  assert.equal(L.todos(null).length, A.ALIMENTOS.length);
});

/* ---------- 6. recentes, repetir, copiar ---------- */
test("recentes: mais frequentes nesta refeição primeiro, com a última quantidade; só 30 dias", () => {
  const ar = (d, q, u) => L.itemDe(ali("arroz"), q, 0, "almoco", u);
  const S = estado({ dias: {
    "2026-12-18": { itens: [ar("2026-12-18", 4, 100), L.itemDe(ali("feijao"), 1, 0, "almoco", 101), L.itemDe(ali("ovo"), 2, 0, "cafe", 102)] },
    "2026-12-19": { itens: [ar("2026-12-19", 5, 200), L.itemDe(ali("feijao"), 1, 0, "almoco", 201), L.itemDe(ali("ovo"), 2, 0, "cafe", 202), L.itemRapido("Pastel", 300, 8, "lanche", 203)] },
    "2026-12-20": { itens: [ar("2026-12-20", 6, 300), L.itemDe(ali("ovo"), 3, 0, "cafe", 301), L.itemDe(ali("ovo"), 1, 0, "cafe", 302)] },
    "2026-11-01": { itens: [L.itemDe(ali("pizza"), 3, 0, "almoco", 1)] } } });   // mais de 30 dias antes
  const r = L.recentes(S, "almoco", "2026-12-20");
  assert.deepEqual(r.map(i => i.a || i.n), ["arroz", "feijao", "ovo", "Pastel"]);
  assert.equal(r[0].q, 6, "última quantidade usada");
  assert.equal(r[2].q, 1, "ovo: a anotação mais nova");
  assert.ok(!r.some(i => i.a === "pizza"), "fora dos 30 dias");
  assert.deepEqual(L.recentes(S, "cafe", "2026-12-20").map(i => i.a || i.n).slice(0, 1), ["ovo"]);
  assert.equal(L.recentes(S, "almoco", "2026-12-20", 2).length, 2);
  assert.deepEqual(L.recentes(estado(), "almoco", "2026-12-20"), []);
});

test("repetirDe: última vez em até 7 dias (nunca o próprio dia); null se nada", () => {
  const S = estado({ dias: {
    "2026-12-12": { itens: [it("jantar", 500)] },
    "2026-12-17": { itens: [it("almoco", 600), it("almoco", 100), it("cafe", 300)] },
    "2026-12-20": { itens: [it("almoco", 999)] } } });
  const r = L.repetirDe(S, "2026-12-20", "almoco");
  assert.equal(r.d, "2026-12-17"); assert.deepEqual(r.itens.map(i => i.kcal), [600, 100]);
  assert.equal(L.repetirDe(S, "2026-12-20", "jantar"), null, "8 dias antes já não vale");
  assert.equal(L.repetirDe(S, "2026-12-19", "jantar").d, "2026-12-12", "7 dias antes vale");
  assert.equal(L.repetirDe(S, "2026-12-20", "ceia"), null);
});

test("copiaItens: ids novos, refeição e marca do plano, sem mexer nos originais", () => {
  const orig = [L.itemDe(ali("arroz"), 4, 0, "almoco", 1), L.itemDe(ali("feijao"), 1, 0, "almoco", 2)], antes = copia(orig);
  const c = L.copiaItens(orig, "jantar", 1000, "pl:2026-12-21:jantar");
  assert.equal(c.length, 2);
  c.forEach((x, i) => { assert.notEqual(x.id, orig[i].id); assert.equal(x.r, "jantar"); assert.equal(x.u, 1000 + i); assert.equal(x.pl, "pl:2026-12-21:jantar"); assert.equal(x.kcal, orig[i].kcal); });
  assert.notEqual(c[0].id, c[1].id);
  assert.deepEqual(orig, antes);
  assert.equal(L.copiaItens(orig, "ceia", 5)[0].pl, "", "sem plano: pl vazio");
});

/* ---------- 7. medidas e trocas ---------- */
test("medidaPara: meias unidades da medida mais perto; cai para gramas", () => {
  assert.deepEqual(L.medidaPara(ali("pao-frances"), 75), { q: 1.5, mi: 0, gr: 75 });
  assert.deepEqual(L.medidaPara(ali("pao-frances"), 100), { q: 2, mi: 0, gr: 100 });
  assert.deepEqual(L.medidaPara(ali("arroz"), 180), { q: 2, mi: 1, gr: 180 }, "2 escumadeiras, não 7 colheres");
  assert.deepEqual(L.medidaPara(ali("patinho"), 70), { q: 70, mi: -1, gr: 70 }, "meio bife (50 g) erra 29%: gramas");
  assert.deepEqual(L.medidaPara(ali("pao-frances"), 10), { q: 10, mi: -1, gr: 10 }, "menos de meia unidade: gramas");
  assert.deepEqual(L.medidaPara(ali("azeite"), 100), { q: 100, mi: -1, gr: 100 }, "mais de 6 medidas: gramas");
  assert.deepEqual(L.medidaPara(ali("azeite"), 2), { q: 0.5, mi: 1, gr: 2 }, "meia colher de chá");
  assert.deepEqual(L.medidaPara(ali("pao-frances"), 2), { q: 5, mi: -1, gr: 5 }, "no mínimo 5 g");
  assert.deepEqual(L.medidaPara(ali("patinho"), 73), { q: 75, mi: -1, gr: 75 }, "gramas de 5 em 5");
  assert.deepEqual(L.medidaPara(ali("patinho"), 123), { q: 1, mi: 0, gr: 100 }, "erro de 19% ainda aceita a medida");
});

test("trocas: mesmo grupo, calorias a 25%, nunca o próprio, respeita 'não como'", () => {
  const arroz = L.itemDe(ali("arroz"), 4, 0, "almoco", 1);
  const tr = L.trocas([], arroz, []);
  assert.ok(tr.length > 3);
  tr.forEach(x => { assert.equal(x.a.t, "cereal"); assert.notEqual(x.a.id, "arroz"); assert.ok(Math.abs(x.kcal - 128) / 128 <= 0.25, x.a.id + " " + x.kcal); });
  for (let i = 1; i < tr.length; i++) assert.ok(tr[i - 1].dif <= tr[i].dif + 1e-9, "fora de carne/leite/feijão: ordena pela diferença de calorias");
  const fr = L.itemDe(ali("frango-peito"), 1, 0, "almoco", 1);
  const tc = L.trocas([], fr, []);
  assert.equal(tc[0].a.id, "frango-cozido", "frango (32 g de proteína): o frango desfiado (31,5 g) é o mais parecido");
  assert.ok(tc.slice(0, 4).some(x => x.a.id === "camarao"), "o camarão continua entre os mais parecidos");
  for (let i = 1; i < tc.length; i++) assert.ok(Math.abs(tc[i - 1].p - fr.p) <= Math.abs(tc[i].p - fr.p) + 1e-9, "carne: proteína mais próxima primeiro");
  assert.ok(tc.some(x => x.a.id === "patinho"));
  const ovo = L.itemDe(ali("ovo"), 2, 0, "cafe", 1), to = L.trocas([], ovo, []).map(x => x.a.id);
  // alimentos da mesma família de "não como" vêm primeiro: para 2 ovos, os outros ovos abrem a lista (a base de 317 itens não os empurra para fora)
  const fOvo = new Set(L.expandeEvitar(["f:ovo"]));
  for (const id of ["ovo-mexido", "omelete", "omelete-simples", "ovo-codorna"]) assert.ok(to.includes(id), id + " aparece: " + to.join());
  const nOvos = to.filter(id => fOvo.has(id)).length;
  assert.ok(nOvos >= 4 && to.slice(0, nOvos).every(id => fOvo.has(id)), "os ovos vêm antes das carnes: " + to.join());
  // dentro dos ovos, e depois deles, a proteína mais próxima continua mandando
  const tov = L.trocas([], ovo, []);
  for (let i = 1; i < tov.length; i++) if (fOvo.has(tov[i].a.id) === fOvo.has(tov[i - 1].a.id)) assert.ok(Math.abs(tov[i - 1].p - ovo.p) <= Math.abs(tov[i].p - ovo.p) + 1e-9, "proteína mais próxima primeiro dentro de cada bloco");
  // quem evita ovo: nenhum ovo, e a lista continua cheia de carnes
  assert.ok(L.trocas([], ovo, ["f:ovo"]).length >= 10);
  const sem = L.trocas([], ovo, ["f:ovo", "patinho"]).map(x => x.a.id).concat(L.trocas([], fr, ["f:ovo", "patinho"]).map(x => x.a.id));
  assert.ok(sem.length > 5);
  for (const id of L.expandeEvitar(["f:ovo"]).concat(["patinho"])) assert.ok(!sem.includes(id), id + " não devia aparecer");
  const sp = L.trocas([], fr, ["f:peixe", "f:porco"]).map(x => x.a.id);
  assert.ok(!sp.some(id => L.expandeEvitar(["f:peixe", "f:porco"]).includes(id)));
  assert.deepEqual(L.trocas([], L.itemRapido("Rua", 500, 20, "almoco", 1), []), [], "item rápido não tem troca");
  assert.deepEqual(L.trocas([], L.itemDe(ali("cha"), 1, 0, "cafe", 1), []), [], "menos de 5 kcal: nada");
  const meus = [{ id: "m-ar", n: "Arroz da casa", t: "cereal", kcal: 130, p: 2.5, c: 28, g: 0.5, f: 1, med: [{ n: "colher", q: 25 }] }];
  assert.ok(L.trocas(meus, arroz, []).some(x => x.a.id === "m-ar"), "alimentos próprios entram nas trocas");
});

/* ---------- 8. cardápio ---------- */
const INI = "2026-12-21";
const cardapio = (kcal, prot, semente, mais) => L.montarCardapio(Object.assign({ kcal, prot, refeicoes: L.REFEICOES, evitar: [], semente, meus: [], ini: INI }, mais || {}));

test("cardápio: 7 dias, só refeições ativas, total do dia a ±15% da meta (1600/2000/2400, várias sementes)", () => {
  const ativas = L.REFEICOES.filter(r => r.on).map(r => r.id).sort();
  for (const [kcal, prot] of [[1600, 120], [2000, 150], [2400, 180], [2000, 120]]) for (const s of [1, 2, 3, 7, 42, 2026]) {
    const p = cardapio(kcal, prot, s);
    assert.equal(p.dias.length, 7); assert.equal(p.ini, INI); assert.equal(p.kcal, kcal); assert.equal(p.semente, s);
    p.dias.forEach((d, i) => {
      assert.deepEqual(Object.keys(d).sort(), ativas, `dia ${i}: refeições`);
      const t = L.totaisPlanoDia(d).kcal;
      assert.ok(Math.abs(t - kcal) <= kcal * 0.15, `${kcal} kcal, semente ${s}, dia ${i}: ${t}`);
      Object.values(d).forEach(r => { assert.ok(r.n && r.itens.length); r.itens.forEach(x => { assert.ok(L.alimentoPor(x.a)); assert.ok(x.q > 0 && x.gr > 0); }); });
    });
  }
  const tres = L.REFEICOES.map(r => Object.assign({}, r, { on: ["cafe", "almoco", "jantar"].includes(r.id) }));
  cardapio(2000, 150, 1, { refeicoes: tres }).dias.forEach(d => assert.deepEqual(Object.keys(d).sort(), ["almoco", "cafe", "jantar"]));
});

test("cardápio: 'não como' (famílias e alimentos soltos) nunca aparece", () => {
  const todas = L.REFEICOES.map(r => Object.assign({}, r, { on: true }));
  const listas = [["f:ovo"], ["f:lactose"], ["f:peixe"], ["f:gluten"], ["f:vermelha", "f:porco"], ["f:amendoim"], ["f:ovo", "f:lactose", "f:peixe"], ["arroz", "feijao"]];
  for (const ev of listas) for (const s of [1, 5, 9]) for (const kcal of [1600, 2400]) {
    const proibido = new Set(L.expandeEvitar(ev));
    const p = cardapio(kcal, 140, s, { evitar: ev, refeicoes: todas });
    p.dias.forEach((d, i) => Object.entries(d).forEach(([r, x]) => x.itens.forEach(item => assert.ok(!proibido.has(item.a), `${ev} semente ${s}: ${item.a} no dia ${i} (${r})`))));
  }
  assert.deepEqual(L.expandeEvitar(["f:ovo", "arroz"]).sort(), ["arroz", "clara", "crepioca", "maionese", "omelete", "omelete-simples", "ovo", "ovo-codorna", "ovo-frito", "ovo-mexido", "salada-maionese", "salpicao"]);
  // toda família só tem ids que existem
  L.FAMILIAS.forEach(f => f[2].forEach(id => assert.ok(L.alimentoPor(id), f[0] + ": " + id)));
  L.alimentosDosModelos().forEach(id => assert.ok(L.alimentoPor(id), "modelo usa " + id));
});

test("cardápio: mesma semente dá o mesmo cardápio; semente diferente muda", () => {
  assert.deepEqual(cardapio(2000, 150, 7), cardapio(2000, 150, 7));
  const nomes = p => p.dias.map(d => Object.values(d).map(x => x.n).join("|")).join("/");
  const vistos = new Set([1, 2, 3, 4, 5].map(s => nomes(cardapio(2000, 150, s))));
  assert.ok(vistos.size > 1, "sementes diferentes dão cardápios diferentes");
  assert.notEqual(nomes(cardapio(2000, 150, 1)), nomes(cardapio(2000, 150, 2)));
});

test("diaPlano (segunda = 0, domingo = 6, repete toda semana), marcaPlano e comeuDoPlano", () => {
  const p = cardapio(2000, 150, 3);
  assert.equal(L.diaPlano(p, "2026-12-21"), p.dias[0]);
  assert.equal(L.diaPlano(p, "2026-12-27"), p.dias[6]);
  assert.equal(L.diaPlano(p, "2026-12-23"), p.dias[2]);
  assert.equal(L.diaPlano(p, "2027-01-04"), p.dias[0], "outra semana, outra segunda");
  assert.equal(L.diaPlano(null, "2026-12-21"), null);
  assert.equal(L.marcaPlano("2026-12-21", "almoco"), "pl:2026-12-21:almoco");
  const S = estado({ dias: { "2026-12-21": { itens: [it("almoco", 500, { pl: "pl:2026-12-21:almoco" }), it("cafe", 300)] } } });
  assert.equal(L.comeuDoPlano(S, "2026-12-21", "almoco"), true);
  assert.equal(L.comeuDoPlano(S, "2026-12-21", "cafe"), false);
  assert.equal(L.comeuDoPlano(S, "2026-12-22", "almoco"), false, "marca de outro dia não vale");
});

test("cardápio com 3 refeições e 2400 kcal fica a ±15% da meta", () => {
  const tres = L.REFEICOES.map(r => Object.assign({}, r, { on: ["cafe", "almoco", "jantar"].includes(r.id) }));
  for (const s of [1, 2, 3]) cardapio(2400, 180, s, { refeicoes: tres }).dias.forEach((d, i) => {
    const t = L.totaisPlanoDia(d).kcal; assert.ok(Math.abs(t - 2400) <= 360, `semente ${s} dia ${i}: ${t}`); });
});

test("cardápio sem lactose a 2400 kcal fica a ±15% da meta", () => {
  for (const s of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) cardapio(2400, 144, s, { evitar: ["f:lactose"] }).dias.forEach((d, i) => {
    const t = L.totaisPlanoDia(d).kcal; assert.ok(Math.abs(t - 2400) <= 360, `semente ${s} dia ${i}: ${t}`); });
});

/* ---------- 9. peso ---------- */
test("tendência: média móvel de 10%/dia; intervalo maior dá passo maior; pesagem apagada (kg 0) é ignorada", () => {
  const p = { "2026-12-01": { kg: 90, u: 1 }, "2026-12-02": { kg: 89, u: 1 }, "2026-12-05": { kg: 88, u: 1 } };
  const t = L.tendencia(p);
  assert.deepEqual(t.map(x => x.t), [90, 89.9, 89.39], "89,9 + (1 − 0,9³)·(88 − 89,9) = 89,385");
  assert.deepEqual(t.map(x => x.kg), [90, 89, 88]);
  const comApagada = Object.assign({ "2026-12-03": { kg: 0, u: 5 }, "2026-13-01": { kg: 70 } }, p);
  assert.deepEqual(L.tendencia(comApagada), t, "kg 0 e data inválida ficam fora");
  assert.deepEqual(L.tendencia({}), []); assert.deepEqual(L.tendencia(undefined), []);
  assert.equal(L.pesoAtual({ pesos: p, perfil: { peso: 95 } }), 89.39);
  assert.equal(L.pesoAtual({ pesos: {}, perfil: { peso: 95 } }), 95, "sem pesagem: peso do perfil");
  assert.equal(L.pesoAtual({ pesos: {}, perfil: null }), null);
  assert.deepEqual(L.ultimaPesagem({ pesos: comApagada }), { d: "2026-12-05", kg: 88 });
});

test("ritmo: null com menos de 7 dias de intervalo; negativo quando perde; zero parado", () => {
  const perde = {}, parado = {};
  for (let i = 0; i < 21; i++) { const d = L.somaDias("2026-11-30", i); perde[d] = { kg: 90 - 0.1 * i }; parado[d] = { kg: 80 }; }
  const ate = "2026-12-20";
  const r = L.ritmo(L.tendencia(perde), ate);
  assert.ok(r < 0 && r > -0.8, "perdendo ~0,1 kg/dia (tendência atrasa): " + r);
  assert.equal(L.ritmo(L.tendencia(parado), ate), 0);
  const curto = { "2026-12-15": { kg: 90 }, "2026-12-17": { kg: 89.8 }, "2026-12-20": { kg: 89.5 } };
  assert.equal(L.ritmo(L.tendencia(curto), ate), null, "5 dias de intervalo");
  assert.equal(L.ritmo(L.tendencia({ "2026-12-01": { kg: 90 }, "2026-12-20": { kg: 89 } }), ate), null, "menos de 3 pontos");
});

test("previsão: data certa; null indo para o lado errado ou longe demais", () => {
  assert.deepEqual(L.previsao(90, -0.5, 85, "2026-12-20"), { d: "2027-02-28", semanas: 10 });
  assert.deepEqual(L.previsao(70, 0.25, 72, "2026-12-20"), { d: "2027-02-14", semanas: 8 }, "ganhar: 8 semanas = 56 dias");
  assert.equal(L.previsao(90, 0.5, 85, "2026-12-20"), null, "engordando com alvo menor");
  assert.equal(L.previsao(90, 0, 85, "2026-12-20"), null);
  assert.equal(L.previsao(null, -0.5, 85, "2026-12-20"), null);
  assert.equal(L.previsao(90, -0.5, 0, "2026-12-20") , null, "longe demais (mais de 3 anos)");
  assert.deepEqual(L.previsao(85.05, -0.5, 85, "2026-12-20"), { d: "2026-12-20", semanas: 0 }, "já chegou");
});

/* ---------- 10. gasto observado e revisão semanal ---------- */
// dias anotados com kcal fixa nos n dias que terminam em fim
function comidas(fim, n, kcal) { const o = {}; for (let i = 0; i < n; i++) o[L.somaDias(fim, -i)] = { itens: [it("almoco", kcal)] }; return o; }
const META = (mais) => Object.assign({ kcal: 2000, p: 150, c: 200, g: 60, f: 28, gasto: 2500, tmb: 1800, avisos: [], manual: false, desde: "2026-11-01", u: 1 }, mais || {});
const PERFIL = homem({ alvo: 80, peso: 90, u: 1 });
function ema(pesos) {   // conta da tendência refeita aqui, para não confiar só na própria função
  let t = null, ant = null; const o = {};
  Object.keys(pesos).sort().forEach(d => { const kg = pesos[d].kg; if (!(kg > 0)) return; t = t === null ? kg : t + (1 - Math.pow(0.9, Math.max(1, L.diasEntre(ant, d)))) * (kg - t); ant = d; o[d] = Math.round(t * 100) / 100; });
  return o;
}

test("gasto observado: falta dado → ok false com faltaDias/faltaPesos", () => {
  const hoje = "2026-12-22";
  const pouco = estado({ meta: META(), dias: comidas("2026-12-21", 5, 2000), pesos: { "2026-12-01": { kg: 90 }, "2026-12-10": { kg: 89.5 }, "2026-12-20": { kg: 89 } } });
  const o = L.gastoObservado(pouco, hoje);
  assert.equal(o.ok, false); assert.equal(o.dias, 5); assert.equal(o.faltaDias, 5); assert.equal(o.pesagens, 3); assert.equal(o.faltaPesos, 1);
  // dia com menos de 40% da meta não conta
  const meio = estado({ meta: META(), dias: comidas("2026-12-21", 21, 700) });
  assert.equal(L.gastoObservado(meio, hoje).dias, 0);
  // 4 pesagens mas cobrindo menos de 10 dias
  const junto = estado({ meta: META(), dias: comidas("2026-12-21", 21, 2000), pesos: { "2026-12-14": { kg: 90 }, "2026-12-16": { kg: 89.8 }, "2026-12-18": { kg: 89.7 }, "2026-12-20": { kg: 89.6 } } });
  const j = L.gastoObservado(junto, hoje);
  assert.equal(j.ok, false); assert.equal(j.faltaDias, 0); assert.ok(j.faltaPesos >= 1);
  // hoje não entra (a janela termina ontem)
  const so = estado({ meta: META(), dias: comidas("2026-12-22", 1, 2000) });
  assert.equal(L.gastoObservado(so, hoje).dias, 0);
});

test("gasto observado: média do que comeu − Δtendência × 7700 / dias", () => {
  const hoje = "2026-12-22";
  const pesos = { "2026-12-01": { kg: 90 }, "2026-12-06": { kg: 89.8 }, "2026-12-11": { kg: 89.5 }, "2026-12-16": { kg: 89.3 }, "2026-12-21": { kg: 89.0 } };
  const S = estado({ meta: META(), dias: comidas("2026-12-21", 21, 2000), pesos });
  const o = L.gastoObservado(S, hoje), t = ema(pesos);
  assert.equal(o.ok, true); assert.equal(o.dias, 21); assert.equal(o.pesagens, 5); assert.equal(o.span, 20); assert.equal(o.media, 2000);
  const esperado = Math.round(2000 - (t["2026-12-21"] - t["2026-12-01"]) * 7700 / 20);
  assert.equal(o.obs, esperado);
  assert.equal(o.obs, 2258, "perdeu 0,67 kg de tendência em 20 dias comendo 2000: gasta ~2258");
  assert.equal(o.delta, -0.67);
  const parado = estado({ meta: META(), dias: comidas("2026-12-21", 21, 2300), pesos: { "2026-12-01": { kg: 80 }, "2026-12-08": { kg: 80 }, "2026-12-15": { kg: 80 }, "2026-12-21": { kg: 80 } } });
  assert.equal(L.gastoObservado(parado, hoje).obs, 2300, "peso parado: gasto = o que comeu");
});

test("revisão semanal: só depois de 7 dias; o gasto anda metade do caminho, no máximo 250 kcal", () => {
  const hoje = "2026-12-22", pesos = { "2026-12-01": { kg: 90 }, "2026-12-08": { kg: 90 }, "2026-12-15": { kg: 90 }, "2026-12-21": { kg: 90 } };
  const S = kcal => estado({ perfil: PERFIL, meta: META(), dias: comidas("2026-12-21", 21, kcal), pesos });
  const a = L.checkin(S(2300), hoje);
  assert.equal(a.ok, true); assert.equal(a.obs, 2300); assert.equal(a.gastoAnt, 2500);
  assert.equal(a.gasto, 2400, "metade de −200");
  assert.deepEqual(a.meta, L.metaDe(PERFIL, 90, 2400, hoje)); assert.equal(a.para, a.meta.kcal); assert.equal(a.de, 2000);
  assert.equal(L.checkin(S(1500), hoje).gasto, 2250, "metade de −1000 seria −500: limita em −250");
  assert.equal(L.checkin(S(3500), hoje).gasto, 2750, "limita em +250");
  // menos de 7 dias desde a meta (sem revisões) ou desde a última revisão
  const novo = estado({ perfil: PERFIL, meta: META({ desde: "2026-12-18" }), dias: comidas("2026-12-21", 21, 2300), pesos });
  assert.equal(L.checkin(novo, hoje), null);
  assert.equal(L.checkin(novo, "2026-12-25").d, "2026-12-25", "7 dias depois de meta.desde já pode");
  const comRev = estado({ perfil: PERFIL, meta: META(), dias: comidas("2026-12-21", 21, 2300), pesos, checkins: [{ d: "2026-12-17", de: 2000, para: 2000, gasto: 2500, obs: 2500, ok: "mantido" }] });
  assert.equal(L.ultimoCheckin(comRev), "2026-12-17");
  assert.equal(L.checkin(comRev, hoje), null, "5 dias depois da última revisão");
  assert.notEqual(L.checkin(comRev, "2026-12-24"), null, "7 dias depois da última revisão já pode");
  // sem dado suficiente
  const vazio = L.checkin(estado({ perfil: PERFIL, meta: META() }), hoje);
  assert.deepEqual([vazio.ok, vazio.faltaDias, vazio.faltaPesos], [false, 10, 4]);
  assert.equal(L.checkin(estado({ meta: META() }), hoje), null, "sem perfil");
  assert.equal(L.checkin(estado({ perfil: PERFIL }), hoje), null, "sem meta");
});

test("registrarCheckin: aplicado troca a meta; mantido só guarda o gasto; sempre registra (um por dia)", () => {
  const hoje = "2026-12-22", pesos = { "2026-12-01": { kg: 90 }, "2026-12-08": { kg: 90 }, "2026-12-15": { kg: 90 }, "2026-12-21": { kg: 90 } };
  const S = estado({ perfil: PERFIL, meta: META({ manual: true }), dias: comidas("2026-12-21", 21, 2300), pesos, checkins: [{ d: "2026-12-10", de: 1900, para: 2000, gasto: 2500, obs: 2400, ok: "aplicado" }] });
  const ck = L.checkin(S, hoje), antes = copia(S);
  const ap = L.registrarCheckin(S, ck, true, 777);
  assert.equal(ap.meta.kcal, ck.para); assert.equal(ap.meta.gasto, 2400); assert.equal(ap.meta.desde, "2026-11-01"); assert.equal(ap.meta.u, 777); assert.equal(ap.meta.manual, false);
  assert.equal(ap.checkins.length, 2);
  assert.deepEqual(ap.checkins[1], { d: hoje, de: 2000, para: ck.para, gasto: 2400, obs: 2300, ok: "aplicado", u: 777 });
  const ma = L.registrarCheckin(S, ck, false, 778);
  assert.equal(ma.meta.kcal, 2000, "mantido: as calorias não mudam"); assert.equal(ma.meta.gasto, 2400); assert.equal(ma.meta.u, 778); assert.equal(ma.meta.manual, true);
  assert.equal(ma.checkins[1].ok, "mantido"); assert.equal(ma.checkins[1].u, 778, "a revisão guarda o horário da decisão");
  const de2 = L.registrarCheckin(Object.assign({}, S, { checkins: ap.checkins }), ck, false, 779);
  assert.equal(de2.checkins.length, 2, "mesmo dia substitui"); assert.equal(de2.checkins[1].ok, "mantido");
  assert.deepEqual(S, antes, "não altera o estado");
  assert.deepEqual(L.limpar(Object.assign({}, S, ap)).checkins, ap.checkins, "o registro passa pela validação");
});

/* ---------- 11. semana, sequência, gráfico ---------- */
test("semana, sequência e série de calorias", () => {
  const S = estado({ meta: META(), dias: {
    "2026-12-14": { itens: [it("almoco", 1900)] }, "2026-12-15": { itens: [it("almoco", 2500)] }, "2026-12-17": { itens: [it("almoco", 2150), it("cafe", 50, { p: 30 })] },
    "2026-12-19": { itens: [it("almoco", 1000)] }, "2026-12-20": { itens: [it("almoco", 1800)] }, "2026-12-13": { itens: [it("almoco", 2000)] } } });
  const s = L.semana(S, "2026-12-14");
  assert.deepEqual(s.dias.map(d => d.d), ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
  assert.equal(s.meta, 2000); assert.equal(s.registrados, 5);
  assert.deepEqual(s.dias.map(d => d.dentro), [true, false, false, true, false, false, true], "±10% da meta");
  assert.equal(s.dentro, 3);
  assert.equal(s.mediaKcal, Math.round((1900 + 2500 + 2200 + 1000 + 1800) / 5));
  assert.equal(s.mediaP, 6);
  assert.equal(s.dias[3].kcal, 2200); assert.equal(s.dias[2].reg, false);
  assert.equal(L.semana(estado(), "2026-12-14").mediaKcal, 0, "semana vazia");
  assert.equal(L.semana(estado(), "2026-12-14").dias.some(d => d.dentro), false, "sem meta nada fica 'dentro'");
  // sequência: conta para trás a partir de hoje (ou de ontem, se hoje ainda está vazio)
  assert.equal(L.sequencia(S, "2026-12-20"), 2);
  assert.equal(L.sequencia(S, "2026-12-21"), 2, "hoje vazio: conta até ontem");
  assert.equal(L.sequencia(S, "2026-12-15"), 3, "13, 14 e 15");
  assert.equal(L.sequencia(S, "2026-12-23"), 0);
  const g = L.serieKcal(S, "2026-12-20", 4);
  assert.deepEqual(g.map(x => [x.d, x.kcal, x.reg]), [["2026-12-17", 2200, true], ["2026-12-18", 0, false], ["2026-12-19", 1000, true], ["2026-12-20", 1800, true]]);
  assert.equal(L.serieKcal(S, "2026-12-20", 30).length, 30);
});

/* ---------- 12. bebida ---------- */
test("bebidaPoupada: o que deixou de beber desde a data, descontando o álcool anotado depois", () => {
  const hoje = "2026-12-14", b = { desde: "2026-12-01", cerveja: 12, destilado: 0, vinho: 0, caipirinha: 0, u: 1 };
  const lata = L.itemDe(ali("cerveja"), 1, 0, "jantar", 5);
  const S = estado({ bebida: b, dias: { "2026-12-05": { itens: [lata, it("almoco", 700)] }, "2026-11-30": { itens: [L.itemDe(ali("cerveja"), 6, 0, "jantar", 1)] } } });
  const o = L.bebidaPoupada(S, hoje);
  assert.equal(o.kcalSemana, 12 * 144); assert.equal(o.dias, 14); assert.equal(o.previsto, 3456);
  assert.equal(o.bebido, 144, "só a lata depois de 'desde'; comida não conta");
  assert.equal(o.poupado, 3312); assert.equal(o.latas, 23); assert.equal(o.gordura, 430);
  perto(o.doses, 1, 0.05, "uma lata ≈ uma dose de 14 g");
  assert.equal(L.bebidaPoupada(estado({ bebida: Object.assign({}, b, { desde: "" }) }), hoje), null, "sem data");
  assert.equal(L.bebidaPoupada(estado({ bebida: Object.assign({}, b, { cerveja: 0 }) }), hoje), null, "sem doses");
  assert.equal(L.bebidaPoupada(estado(), hoje), null, "sem bebida");
  assert.equal(L.bebidaPoupada(estado({ bebida: Object.assign({}, b, { desde: "2026-12-20" }) }), hoje), null, "data no futuro");
  const muito = estado({ bebida: Object.assign({}, b, { cerveja: 1 }), dias: { "2026-12-02": { itens: [L.itemDe(ali("cerveja"), 10, 0, "jantar", 1)] } } });
  assert.equal(L.bebidaPoupada(muito, hoje).poupado, 0, "nunca negativo");
  const mix = L.kcalSemanaBebida({ cerveja: 2, destilado: 1, vinho: 1, caipirinha: 1 });
  assert.equal(mix, 2 * 144 + Math.round(231 * 0.5) + Math.round(85 * 1.5) + 220);
});

/* ---------- 13. dados (Prioridade nº 1) ---------- */
function estadoCompleto() {
  const refs = L.REFEICOES.map(r => Object.assign({}, r));
  refs.find(r => r.id === "lanche-m").on = true;
  refs.find(r => r.id === "ceia").on = false;
  refs.find(r => r.id === "jantar").n = "Janta";
  const plano = Object.assign(L.montarCardapio({ kcal: 2200, prot: 150, refeicoes: refs, evitar: ["f:peixe"], semente: 4, meus: [], ini: "2026-12-21" }), { u: 1796950000000 });
  return {
    v: 1, atualizado: 1796960000000,
    perfil: { sexo: "m", ano: 1996, alt: 175, peso: 92, alvo: 80, ativ: 1.55, obj: "perder", ritmo: 0.75, prot: 2, u: 1796900000000 },
    meta: { kcal: 2200, p: 149, c: 264, g: 61, f: 31, gasto: 2710, tmb: 1869, avisos: ["piso"], manual: false, desde: "2026-12-01", u: 1796900000001 },
    cfg: { refeicoes: refs, evitar: ["f:peixe", "beterraba"], copos: 10, aguaMeta: 2800,
      recip: [{ id: "copo", n: "Copo", ml: 250 }, { id: "garrafinha", n: "Garrafinha", ml: 500 }, { id: "r-termica", n: "Garrafa térmica", ml: 750 }], u: 1796900000002 },
    dias: {
      "2026-12-19": { itens: [
        { id: "a1", r: "cafe", a: "pao-frances", n: "Pão francês", t: "cereal", q: 1.5, m: "unidade", gr: 75, kcal: 225, p: 6, c: 44, g: 2.3, f: 1.7, alc: 0, pl: "pl:2026-12-19:cafe", u: 1796880000000 },
        { id: "a3", r: "lanche-m", a: "", n: "Coxinha da cantina", t: "", q: 1, m: "porção", gr: 0, kcal: 320, p: 11, c: 0, g: 0, f: 0, alc: 0, pl: "", u: 1796885000000 },
        { id: "a2", r: "jantar", a: "cerveja", n: "Cerveja comum (pilsen)", t: "alcool", q: 2, m: "lata", gr: 700, kcal: 287, p: 2.1, c: 23.1, g: 0, f: 0, alc: 27.3, pl: "", u: 1796890000000 }],
        // começou no formato antigo (6 copos = 1500 ml) e depois ganhou goles em ml: n antigo fica guardado
        agua: { n: 6, ml: 2250, reg: [{ t: 1796889000000, ml: 500, n: "Garrafinha" }, { t: 1796890000001, ml: 250, n: "Copo" }], u: 1796890000001 } },
      "2026-12-20": { itens: [{ id: "a4", r: "almoco", a: "m-1", n: "Feijão da vó", t: "feijao", q: 1, m: "concha", gr: 100, kcal: 90, p: 5, c: 14, g: 1, f: 8, alc: 0, pl: "", u: 1796950000000 }] },
      "2026-12-18": { itens: [], agua: { n: 3, ml: 750, u: 1796800000000 } } },
    pesos: { "2026-12-01": { kg: 92.4, u: 1796100000000 }, "2026-12-08": { kg: 91.85, u: 1796700000000 }, "2026-12-15": { kg: 0, u: 1796800000000 }, "2026-12-19": { kg: 91.2, u: 1796880000000 } },
    meus: [{ id: "m-1", n: "Feijão da vó", t: "feijao", kcal: 90, p: 5, c: 14, g: 1, f: 8, med: [{ n: "concha", q: 100 }, { n: "colher", q: 20 }], s: "P", ml: 0, alc: 0, u: 1796000000000 },
      { id: "m-2", n: "Cerveja artesanal IPA", t: "alcool", kcal: 60, p: 0.5, c: 4, g: 0, f: 0, med: [{ n: "garrafa", q: 500 }], s: "P", ml: 1, alc: 5.5, u: 1796000000001 }],
    salvas: [{ id: "s1", n: "Café de treino", r: "cafe", itens: [{ a: "ovo", n: "Ovo cozido", t: "carne", q: 2, m: "unidade", gr: 100, kcal: 146, p: 13.3, c: 0.6, g: 9.5, f: 0, alc: 0 }], u: 1796500000000 },
      { id: "s2", n: "Qualquer hora", r: "", itens: [{ a: "", n: "Barra", t: "", q: 1, m: "porção", gr: 0, kcal: 200, p: 20, c: 0, g: 0, f: 0, alc: 0 }], u: 1796500000001 }],
    plano,
    bebida: { desde: "2026-12-01", cerveja: 12, destilado: 2, vinho: 0, caipirinha: 1, u: 1796100000000 },
    checkins: [{ d: "2026-12-08", de: 2200, para: 2200, gasto: 2710, obs: 2650, ok: "mantido", u: 1796300000000 }, { d: "2026-12-15", de: 2200, para: 2150, gasto: 2660, obs: 2600, ok: "aplicado", u: 1796700000000 }],
    apagados: ["a0", "m-0", "s0"]
  };
}

test("dados: limpar(padrao()) é estável; aceita o arquivo exportado {tipo:'atlas-dieta', dados}", () => {
  assert.deepEqual(L.limpar(L.padrao()), L.padrao());
  assert.deepEqual(L.limpar(null), L.padrao()); assert.deepEqual(L.limpar("lixo"), L.padrao());
  const x = estadoCompleto();
  assert.deepEqual(L.limpar({ tipo: "atlas-dieta", dados: x }), L.limpar(x));
  assert.equal(L.limpar(L.padrao()).cfg.refeicoes.filter(r => r.on).length, 5);
});

test("dados: estado completo passa por limpar duas vezes sem perder nenhum campo", () => {
  const x = estadoCompleto(), antes = copia(x);
  const o = L.limpar(x);
  assert.deepEqual(x, antes, "limpar não altera a entrada");
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
  assert.deepEqual(Object.keys(o).sort(), Object.keys(x).sort(), "nenhuma chave nova ou faltando");
  assert.deepEqual(L.limpar(copia(o)), o, "validar de novo não muda nada");
  assert.equal(o.pesos["2026-12-15"].kg, 0, "pesagem apagada continua apagada (não volta na sincronização)");
  assert.deepEqual(o.cfg.refeicoes.find(r => r.id === "jantar"), { id: "jantar", n: "Janta", on: true });
  assert.equal(o.cfg.refeicoes.find(r => r.id === "ceia").on, false);
});

test("dados: campos inválidos são descartados sem derrubar o resto; formato antigo de pesagem (número)", () => {
  const x = estadoCompleto();
  x.dias["2026-02-30"] = { itens: [it("almoco", 100)] };
  x.dias["2026-12-17"] = { itens: [null, "lixo", Object.assign(it("xyz", 100), { kcal: "muito" })] };
  x.dias["2026-12-16"] = "lixo";
  x.pesos["ontem"] = { kg: 80 }; x.pesos["2026-12-10"] = 91.5; x.pesos["2026-12-11"] = { kg: "x" }; x.pesos["2026-12-12"] = { kg: 999 };
  x.meus.push({ id: "m-3", n: "  " }, null, { n: "Sem id", t: "inventado", kcal: 50, med: [{ n: "x", q: 0 }, { q: 10 }] });
  x.salvas.push({ id: "s3", n: "Vazia", itens: [] }, { id: "s4" }, null);
  x.checkins.push({ d: "dia 3", de: 1 }, null);
  x.apagados.push(3, "", null);
  const o = L.limpar(x), bom = L.limpar(estadoCompleto());
  assert.ok(!o.dias["2026-02-30"] && !o.dias["2026-12-16"]);
  assert.equal(o.dias["2026-12-17"].itens.length, 1, "o item com refeição e kcal ruins é consertado, os lixos saem");
  assert.deepEqual([o.dias["2026-12-17"].itens[0].r, o.dias["2026-12-17"].itens[0].kcal], ["almoco", 0]);
  assert.deepEqual(o.pesos["2026-12-10"], { kg: 91.5, u: 0 }, "pesagem guardada só como número");
  assert.ok(!o.pesos.ontem && !o.pesos["2026-12-11"] && !o.pesos["2026-12-12"]);
  assert.equal(o.meus.length, 3);
  assert.deepEqual([o.meus[2].t, o.meus[2].med, o.meus[2].n], ["pronto", [{ n: "porção", q: 10 }], "Sem id"]);
  assert.ok(o.meus[2].id.startsWith("m-"));
  assert.deepEqual(o.salvas, bom.salvas); assert.deepEqual(o.checkins, bom.checkins); assert.deepEqual(o.apagados, bom.apagados);
  for (const k of ["perfil", "meta", "cfg", "plano", "bebida"]) assert.deepEqual(o[k], bom[k], k);
  for (const d of Object.keys(bom.dias)) assert.deepEqual(o.dias[d], bom.dias[d], d);
  // partes ruins sozinhas
  const r = L.limpar({ perfil: { alt: "x" }, meta: { kcal: -5 }, cfg: { refeicoes: L.REFEICOES.map(x => Object.assign({}, x, { on: false })) }, plano: { dias: "x" }, bebida: "x", dias: [], pesos: null, meus: {}, checkins: "x" });
  assert.deepEqual([r.perfil, r.meta, r.plano, r.bebida], [null, null, null, null]);
  assert.deepEqual(r.cfg.refeicoes.filter(x => x.on).map(x => x.id), ["almoco"], "nenhuma refeição ligada: liga o almoço");
  assert.deepEqual([r.dias, r.pesos, r.meus, r.checkins], [{}, {}, [], []]);
});

test("dados: perfil sem peso alvo (alvo 0), sem peso (0) ou com altura 0 não vira 30 kg / 120 cm", () => {
  const p = L.limparPerfil({ sexo: "m", ano: 1996, alt: 175, peso: 92, alvo: 0, ativ: 1.45, obj: "manter", ritmo: 0, prot: 1.8, u: 1 });
  assert.equal(p.alvo, 0, "alvo 0 = sem alvo");
  assert.equal(L.limparPerfil({ sexo: "m", ano: 1996, alt: 175, peso: 0, alvo: 80 }).peso, 0, "peso 0 = ainda não informado");
  assert.equal(L.limparPerfil({ sexo: "m", alt: 0 }), null, "altura 0 é perfil inválido (hoje vira 120 cm)");
});

test("dados: perfil fora da faixa vira 'não informado' (peso/alvo 0) e altura fora de 120–230 invalida; limites valem", () => {
  const base = { sexo: "m", ano: 1996, alt: 175, peso: 92, alvo: 80, ativ: 1.45, obj: "perder", ritmo: 0.5, prot: 1.8, u: 1 };
  const P = mais => L.limparPerfil(Object.assign({}, base, mais));
  assert.deepEqual([P({ peso: 400 }).peso, P({ peso: 29.9 }).peso, P({ peso: -5 }).peso, P({ peso: "92" }).peso], [0, 0, 0, 0]);
  assert.deepEqual([P({ alvo: 351 }).alvo, P({ alvo: 10 }).alvo], [0, 0]);
  assert.deepEqual([P({ peso: 30 }).peso, P({ peso: 350 }).peso, P({ alvo: 30 }).alvo], [30, 350, 30], "os limites são aceitos");
  assert.deepEqual([P({ alt: 119 }), P({ alt: 231 }), P({ alt: "175" })], [null, null, null]);
  assert.deepEqual([P({ alt: 120 }).alt, P({ alt: 230 }).alt], [120, 230]);
  assert.deepEqual(L.limparPerfil(P({})), P({}), "perfil válido passa igual de novo");
});

test("dados: dia só com água fica se tiver n, ml ou u; sem u (formato antigo) também; água zerada e sem horário sai", () => {
  const o = L.limpar({ dias: {
    "2026-12-10": { itens: [], agua: { n: 5 } },
    "2026-12-11": { agua: { n: 3, u: 0 } },
    "2026-12-12": { itens: [], agua: { n: 0, u: 1796000000000 } },
    "2026-12-13": { itens: [], agua: { n: 0, u: 0 } },
    "2026-12-14": { itens: [], agua: {} },
    "2026-12-15": { itens: [] },
    "2026-12-16": { itens: [], agua: { ml: 600 } },
    "2026-12-17": { itens: [], agua: { ml: 0, reg: [], u: 1796100000000 } },
    "2026-12-18": { itens: [], agua: { ml: 0, u: 0 } } } });
  assert.deepEqual(o.dias["2026-12-10"], { itens: [], agua: { n: 5, ml: 1250, u: 0 } }, "água sem u: guardada com u 0, 5 copos = 1250 ml");
  assert.deepEqual(o.dias["2026-12-11"], { itens: [], agua: { n: 3, ml: 750, u: 0 } });
  assert.deepEqual(o.dias["2026-12-12"], { itens: [], agua: { n: 0, ml: 0, u: 1796000000000 } }, "zerou a água de propósito: fica (vence na sincronização)");
  assert.deepEqual(o.dias["2026-12-16"], { itens: [], agua: { ml: 600, u: 0 } }, "formato novo sem u: fica pelo ml");
  assert.deepEqual(o.dias["2026-12-17"], { itens: [], agua: { ml: 0, reg: [], u: 1796100000000 } }, "formato novo zerado de propósito: fica pelo u");
  assert.deepEqual(Object.keys(o.dias).sort(), ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-16", "2026-12-17"]);
  assert.deepEqual(L.limpar(copia(o)), o, "validar de novo não muda nada");
  const m = L.mesclar(o, L.padrao());
  assert.deepEqual(m.dias, o.dias, "a junção com aparelho vazio mantém os dias só com água");
});

/* mesclar */
function doisAparelhos() {
  const a = estadoCompleto(), b = estadoCompleto();
  // a: anotou um item novo; b: editou o pão (mais novo) e apagou a cerveja de propósito
  a.dias["2026-12-20"].itens.push({ id: "a5", r: "jantar", a: "ovo", n: "Ovo cozido", t: "carne", q: 2, m: "unidade", gr: 100, kcal: 146, p: 13.3, c: 0.6, g: 9.5, f: 0, alc: 0, pl: "", u: 1796960000000 });
  b.dias["2026-12-19"].itens[0] = Object.assign({}, b.dias["2026-12-19"].itens[0], { q: 2, gr: 100, kcal: 300, u: 1796970000000 });
  b.dias["2026-12-19"].itens = b.dias["2026-12-19"].itens.filter(i => i.id !== "a2"); b.apagados.push("a2");
  // pesagens: a apagou a de 08/12 depois; b corrigiu a de 19/12 depois; b pesou em 20/12
  a.pesos["2026-12-08"] = { kg: 0, u: 1796990000000 };
  b.pesos["2026-12-19"] = { kg: 91.1, u: 1796990000001 }; b.pesos["2026-12-20"] = { kg: 90.9, u: 1796990000002 };
  // perfil e plano mais novos em a; meta, cfg e bebida mais novos em b
  a.perfil = Object.assign({}, a.perfil, { ritmo: 0.5, u: 1796990000000 });
  a.plano = Object.assign({}, a.plano, { semente: 9, u: 1796990000000 });
  b.meta = Object.assign({}, b.meta, { kcal: 2100, u: 1796990000000 });
  b.cfg = Object.assign({}, b.cfg, { copos: 12, aguaMeta: 3000, u: 1796990000000 });
  b.bebida = Object.assign({}, b.bebida, { cerveja: 6, u: 1796990000000 });
  // água: a bebeu mais depois
  a.dias["2026-12-19"].agua = { n: 6, ml: 2750, reg: a.dias["2026-12-19"].agua.reg.concat([{ t: 1796995000000, ml: 500, n: "Garrafinha" }]), u: 1796995000000 };
  // checkins: cada um tem uma revisão que o outro não tem
  a.checkins.push({ d: "2026-12-22", de: 2150, para: 2100, gasto: 2600, obs: 2500, ok: "aplicado", u: 1796990000000 });
  b.checkins = b.checkins.filter(c => c.d !== "2026-12-08");
  // alimentos próprios e refeições salvas: b editou m-1, a criou m-9, b apagou s2
  b.meus[0] = Object.assign({}, b.meus[0], { kcal: 95, u: 1796990000000 });
  a.meus.push({ id: "m-9", n: "Cuscuz da tia", t: "cereal", kcal: 120, p: 2, c: 25, g: 1, f: 2, med: [{ n: "fatia", q: 100 }], s: "P", ml: 0, alc: 0, u: 1796990000000 });
  b.salvas = b.salvas.filter(s => s.id !== "s2"); b.apagados.push("s2");
  return { a, b };
}
const ordena = o => Object.assign({}, o, { meus: o.meus.slice().sort((x, y) => (x.id < y.id ? -1 : 1)), salvas: o.salvas.slice().sort((x, y) => (x.id < y.id ? -1 : 1)), apagados: o.apagados.slice().sort() });

test("mesclar: itens se juntam pelo id, o mais novo vence, apagados não voltam", () => {
  const { a, b } = doisAparelhos(), m = L.mesclar(a, b);
  const d19 = m.dias["2026-12-19"].itens, d20 = m.dias["2026-12-20"].itens;
  assert.deepEqual(d19.map(i => i.id), ["a3", "a1"], "ordenado pela hora; a cerveja apagada não volta");
  assert.equal(d19.find(i => i.id === "a1").kcal, 300, "a edição mais nova vence");
  assert.deepEqual(d20.map(i => i.id), ["a4", "a5"], "item novo de um aparelho entra");
  assert.deepEqual(m.dias["2026-12-19"].agua, a.dias["2026-12-19"].agua, "água mais nova vence (ml, goles e o n antigo juntos)");
  assert.equal(L.aguaDia(m, "2026-12-19"), 2750);
  assert.deepEqual(m.dias["2026-12-18"], { itens: [], agua: { n: 3, ml: 750, u: 1796800000000 } }, "dia só com água continua");
  assert.ok(m.apagados.includes("a2") && m.apagados.includes("s2") && m.apagados.includes("a0"));
  // o aparelho antigo que ainda tem a cerveja não a traz de volta numa segunda junção
  const m2 = L.mesclar(m, estadoCompleto());
  assert.ok(!m2.dias["2026-12-19"].itens.some(i => i.id === "a2"));
  assert.ok(!m2.salvas.some(s => s.id === "s2"));
});

test("mesclar: pesagem, perfil, meta, cfg, plano, bebida, alimentos próprios e salvas — o mais novo vence; revisões se juntam por data", () => {
  const { a, b } = doisAparelhos(), m = L.mesclar(a, b);
  assert.deepEqual(m.pesos["2026-12-08"], { kg: 0, u: 1796990000000 }, "apagar a pesagem (kg 0) depois vence");
  assert.deepEqual(m.pesos["2026-12-19"], { kg: 91.1, u: 1796990000001 });
  assert.deepEqual(m.pesos["2026-12-20"], { kg: 90.9, u: 1796990000002 });
  assert.deepEqual(m.pesos["2026-12-01"], a.pesos["2026-12-01"]);
  assert.equal(m.perfil.ritmo, 0.5); assert.equal(m.plano.semente, 9);
  assert.equal(m.meta.kcal, 2100); assert.equal(m.cfg.copos, 12); assert.equal(m.cfg.aguaMeta, 3000); assert.equal(m.bebida.cerveja, 6);
  assert.deepEqual(m.cfg.recip, a.cfg.recip, "os recipientes vêm junto com a cfg");
  assert.deepEqual(m.cfg.refeicoes, L.limpar(b).cfg.refeicoes, "a cfg vence inteira, com nomes e refeições desligadas");
  assert.equal(m.meus.find(x => x.id === "m-1").kcal, 95); assert.ok(m.meus.some(x => x.id === "m-9")); assert.ok(m.meus.some(x => x.id === "m-2"));
  assert.deepEqual(m.salvas.map(s => s.id), ["s1"]);
  assert.deepEqual(m.checkins.map(c => c.d), ["2026-12-08", "2026-12-15", "2026-12-22"]);
  assert.equal(m.atualizado, Math.max(a.atualizado, b.atualizado));
  // perfil nulo de um lado não apaga o do outro
  assert.deepEqual(L.mesclar(Object.assign({}, a, { perfil: null, meta: null }), b).perfil, L.limpar(b).perfil);
});

test("mesclar: a com b e b com a dão o mesmo conteúdo; não altera as entradas; resultado passa por limpar igual", () => {
  const { a, b } = doisAparelhos(), ca = copia(a), cb = copia(b);
  const ab = L.mesclar(a, b), ba = L.mesclar(b, a);
  assert.deepEqual(a, ca, "a não muda"); assert.deepEqual(b, cb, "b não muda");
  assert.deepEqual(ordena(ab), ordena(ba));
  assert.deepEqual(L.limpar(copia(ab)), ab, "o resultado já é válido");
  assert.deepEqual(L.mesclar(ab, ab), ab, "juntar consigo mesmo não muda nada");
  assert.deepEqual(L.mesclar(L.padrao(), L.limpar(a)), L.limpar(a), "juntar com um aparelho vazio não perde nada");
  assert.deepEqual(L.mesclar(a, { tipo: "atlas-dieta", dados: b }), ab, "aceita o arquivo exportado");
});

test("mesclar: mesma data de revisão nos dois aparelhos dá o mesmo resultado nos dois sentidos", () => {
  const a = estadoCompleto(), b = estadoCompleto();
  a.checkins.push({ d: "2026-12-22", de: 2150, para: 2100, gasto: 2600, obs: 2500, ok: "aplicado" });
  b.checkins.push({ d: "2026-12-22", de: 2150, para: 2150, gasto: 2600, obs: 2500, ok: "mantido" });
  assert.deepEqual(L.mesclar(a, b).checkins, L.mesclar(b, a).checkins);
});

test("revisões: formato antigo sem u vira u 0; na mesma data vence a com decisão, depois a mais nova, depois 'aplicado'", () => {
  const ck = (ok, u, para) => Object.assign({ d: "2026-12-22", de: 2150, para, gasto: 2600, obs: 2500, ok }, u === undefined ? {} : { u });
  assert.equal(L.limpar({ checkins: [ck("aplicado", undefined, 2100)] }).checkins[0].u, 0, "sem u: 0");
  assert.equal(L.limpar({ checkins: [ck("aplicado", -3, 2100)] }).checkins[0].u, 0, "u negativo: 0");
  const junta = (x, y) => { const A = L.mesclar({ checkins: [x] }, { checkins: [y] }).checkins, B = L.mesclar({ checkins: [y] }, { checkins: [x] }).checkins;
    assert.deepEqual(A, B, "igual nos dois sentidos"); assert.equal(A.length, 1, "uma por data"); return A[0]; };
  assert.equal(junta(ck("", 900, 2000), ck("mantido", 5, 2150)).ok, "mantido", "com decisão vence sem decisão, mesmo mais velha");
  assert.equal(junta(ck("aplicado", 5, 2100), ck("mantido", 9, 2150)).ok, "mantido", "a decisão mais nova vence");
  assert.equal(junta(ck("aplicado", 9, 2100), ck("mantido", 5, 2150)).ok, "aplicado");
  assert.equal(junta(ck("mantido", undefined, 2150), ck("aplicado", undefined, 2100)).ok, "aplicado", "sem u nos dois: 'aplicado' desempata");
  assert.equal(junta(ck("mantido", 1796000000000, 2150), ck("aplicado", undefined, 2100)).ok, "mantido", "a que tem horário vence a antiga sem horário");
});

test("revisões: empate total (mesma data, mesma decisão, mesmo u, números diferentes) dá o mesmo nos dois sentidos (desempate pelo JSON)", () => {
  const x = { checkins: [{ d: "2026-12-22", de: 2150, para: 2100, gasto: 2600, obs: 2500, ok: "aplicado", u: 5 }] };
  const y = { checkins: [{ d: "2026-12-22", de: 2150, para: 2050, gasto: 2550, obs: 2450, ok: "aplicado", u: 5 }] };
  assert.deepEqual(L.mesclar(x, y).checkins, L.mesclar(y, x).checkins);
});

/* ---------- 13. degraus até o peso alvo (20/12/2026) ---------- */
const kgs = dg => dg.lista.map(x => x.kg);
// estado só com o que degraus usa: pesagens e o peso alvo do perfil
const comPesos = (pesos, alvo) => ({ pesos, perfil: alvo === undefined ? null : { alvo } });

test("degraus: null sem pesagem, sem perfil, sem alvo ou com alvo a menos de 0,5 kg do começo", () => {
  const H = "2026-12-20", um = { [H]: { kg: 94.5, u: 1 } };
  assert.equal(L.degraus(comPesos({}, 80), H, 2), null, "sem pesagens");
  assert.equal(L.degraus(comPesos(undefined, 80), H, 2), null, "pesos ausente");
  assert.equal(L.degraus(comPesos(um), H, 2), null, "sem perfil");
  assert.equal(L.degraus({ pesos: um, perfil: { sexo: "m" } }, H, 2), null, "perfil sem alvo (formato antigo)");
  assert.equal(L.degraus(comPesos(um, 0), H, 2), null, "alvo 0 = sem alvo");
  assert.equal(L.degraus(comPesos(um, 94.1), H, 2), null, "alvo a 0,4 kg");
  assert.equal(L.degraus(comPesos(um, 94.9), H, 2), null, "alvo a 0,4 kg para cima");
  assert.equal(L.degraus(comPesos({ [H]: { kg: 0, u: 3 } }, 80), H, 2), null, "só pesagem apagada (kg 0)");
  const meio = L.degraus(comPesos(um, 94), H, 2);
  assert.ok(meio && kgs(meio).join() === "94", "alvo a exatamente 0,5 kg já vale e o único degrau é o alvo: " + JSON.stringify(meio && kgs(meio)));
});

test("degraus: descendo de 94,5 a 80 → 92, 90 … 80 (redondos, o primeiro ≥ 1 kg abaixo, o último é o alvo)", () => {
  const H = "2026-12-20", dg = L.degraus(comPesos({ [H]: { kg: 94.5, u: 1 } }, 80), H, 2);
  assert.deepEqual(kgs(dg), [92, 90, 88, 86, 84, 82, 80]);
  assert.deepEqual([dg.ini, dg.alvo, dg.atual, dg.pct, dg.feitos], [94.5, 80, 94.5, 0, 0]);
  assert.ok(dg.lista.every(x => !x.feito && x.d === "" && x.prev === false), "uma pesagem só: sem ritmo, sem data prevista");
  // passo padrão é 2
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 80), H)), [92, 90, 88, 86, 84, 82, 80], "sem passo = 2 kg");
  // degrau a menos de 1 kg do alvo some
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 81.3), H, 2)), [92, 90, 88, 86, 84, 81.3], "82 fica a 0,7 kg de 81,3 e sai");
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 81), H, 2)), [92, 90, 88, 86, 84, 82, 81], "82 fica a 1 kg de 81 e continua");
  // o primeiro degrau é redondo e fica pelo menos 1 kg abaixo do começo, para vários começos
  for (const ini of [95, 94.9, 94, 93.5, 93.2, 93, 92.99, 90.1]) {
    const l = kgs(L.degraus(comPesos({ [H]: { kg: ini } }, 70), H, 2));
    assert.ok(l[0] <= ini - 1 && l[0] > ini - 3 && l[0] % 2 === 0, "começo " + ini + " → primeiro " + l[0]);
    for (let i = 1; i < l.length; i++) assert.ok(l[i] < l[i - 1], "sempre descendo: " + l.join());
    assert.equal(l[l.length - 1], 70);
  }
  // passo de 5
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 80), H, 5)), [90, 85, 80], "passo 5: 90, 85 e o alvo");
});

test("degraus: subindo (ganhar) de 94,5 a 100 → 96, 98, 100; ini é a primeira tendência arredondada", () => {
  const H = "2026-12-20", dg = L.degraus(comPesos({ [H]: { kg: 94.5 } }, 100), H, 2);
  assert.deepEqual(kgs(dg), [96, 98, 100]);
  assert.equal(dg.pct, 0);
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 99.3), H, 2)), [96, 98, 99.3], "98 a 1,3 kg do alvo continua");
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 94.5 } }, 98.6), H, 2)), [96, 98.6], "98 a 0,6 kg do alvo sai");
  assert.equal(L.degraus(comPesos({ "2026-12-01": { kg: 94.53 }, "2026-12-02": { kg: 90 } }, 100), "2026-12-02", 2).ini, 94.5, "ini = primeira tendência (94,53 → 94,5), não a última");
});

test("degraus: no máximo 12, e o último é sempre o alvo", () => {
  const H = "2026-12-20";
  const d1 = L.degraus(comPesos({ [H]: { kg: 150 } }, 80), H, 2);
  assert.equal(d1.lista.length, 12, "150 → 80 de 2 em 2 daria 35 degraus: " + kgs(d1).join());
  assert.equal(kgs(d1)[11], 80);
  assert.deepEqual(kgs(d1).slice(0, 11), [148, 146, 144, 142, 140, 138, 136, 134, 132, 130, 128]);
  const d2 = L.degraus(comPesos({ [H]: { kg: 60 } }, 120), H, 2);
  assert.equal(d2.lista.length, 12); assert.equal(kgs(d2)[11], 120);
  // exatamente 12 cabe inteiro: 104,5 → 80 = 102 … 82 (11) + 80
  assert.deepEqual(kgs(L.degraus(comPesos({ [H]: { kg: 104.5 } }, 80), H, 2)), [102, 100, 98, 96, 94, 92, 90, 88, 86, 84, 82, 80]);
});

test("degraus: feito pela tendência, com a data em que a tendência cruzou; previsto pela previsão no ritmo atual", () => {
  // tendência: 95 → 93,70 (dia 10) → 91,29 (dia 20) → 89,15 (dia 30)
  const d0 = "2026-11-20", D = n => L.somaDias(d0, n), H = D(30);
  const pesos = { [D(0)]: { kg: 95, u: 1 }, [D(10)]: { kg: 93, u: 1 }, [D(20)]: { kg: 90, u: 1 }, [D(30)]: { kg: 88, u: 1 } };
  const t = ema(pesos);
  assert.ok(t[D(10)] <= 94 && t[D(10)] > 92 && t[D(20)] <= 92 && t[D(20)] > 90 && t[D(30)] <= 90 && t[D(30)] > 88, "(conferência) " + JSON.stringify(t));
  const S = L.limpar({ perfil: homem({ peso: 95, alvo: 80, u: 1 }), pesos });
  const dg = L.degraus(S, H, 2);
  assert.deepEqual(kgs(dg), [94, 92, 90, 88, 86, 84, 82, 80]);
  assert.equal(dg.atual, t[D(30)]);
  assert.equal(dg.feitos, 3);
  assert.deepEqual(dg.lista.slice(0, 3).map(x => [x.kg, x.feito, x.d, x.prev]), [[94, true, D(10), false], [92, true, D(20), false], [90, true, D(30), false]], "cada degrau com o dia em que a tendência passou dele");
  const kgSem = L.ritmo(L.tendencia(pesos), H);
  assert.ok(kgSem < 0, "perdendo: " + kgSem);
  for (const x of dg.lista.slice(3)) {
    const pv = L.previsao(dg.atual, kgSem, x.kg, H);
    assert.equal(x.feito, false);
    assert.equal(x.d, pv ? pv.d : "", x.kg + " kg: data de previsao()");
    assert.equal(x.prev, !!pv);
  }
  assert.ok(dg.lista[3].prev && dg.lista[3].d > H, "88 kg tem data prevista depois de hoje: " + dg.lista[3].d);
  for (let i = 4; i < dg.lista.length; i++) if (dg.lista[i].d && dg.lista[i - 1].d) assert.ok(dg.lista[i].d >= dg.lista[i - 1].d, "datas previstas em ordem");
  perto(dg.pct, (95 - dg.atual) / 15, 0.001, "pct = caminho andado / caminho total");
  assert.ok(dg.pct > 0 && dg.pct < 1);
});

test("degraus: pct sempre entre 0 e 1; indo para o lado errado não tem previsão; passou do alvo = tudo feito", () => {
  const d0 = "2026-11-20", D = n => L.somaDias(d0, n);
  // engordando com alvo menor: pct 0 e nenhuma data prevista
  const sobe = {}; for (let i = 0; i <= 21; i++) sobe[D(i)] = { kg: 90 + 0.1 * i };
  const a = L.degraus(comPesos(sobe, 80), D(21), 2);
  assert.ok(a.atual > a.ini, "(conferência) tendência subiu");
  assert.equal(a.pct, 0, "pct não fica negativo");
  assert.ok(a.lista.every(x => !x.feito && x.d === "" && !x.prev), "sem previsão indo para o lado errado");
  // passou do alvo: pct 1, todos feitos (o alvo com o dia em que a tendência chegou nele)
  const desce = { [D(0)]: { kg: 84 }, [D(40)]: { kg: 70 } };
  const b = L.degraus(comPesos(desce, 80), D(40), 2);
  assert.deepEqual(kgs(b), [82, 80]);
  assert.equal(b.pct, 1, "pct não passa de 1");
  assert.equal(b.feitos, 2);
  assert.ok(b.lista.every(x => x.feito && x.d === D(40) && !x.prev));
  // ganhar, já no caminho
  const g = {}; for (let i = 0; i <= 21; i++) g[D(i)] = { kg: 70 + 0.15 * i };
  const c = L.degraus(comPesos(g, 76), D(21), 2);
  assert.ok(c.pct > 0 && c.pct < 1, "pct no meio: " + c.pct);
  assert.ok(c.lista.filter(x => !x.feito).every(x => x.prev && x.d >= D(21)), "ganhando: os que faltam têm data prevista (a menos de 0,1 kg = hoje)");
  assert.equal(c.lista[c.lista.length - 1].kg, 76);
});

test("degraus: formato antigo de pesagem (número) e pesagem apagada passam pelo limpar e contam certo", () => {
  const S = L.limpar({ perfil: homem({ peso: 95, alvo: 80, u: 1 }), pesos: { "2026-12-01": 94.5, "2026-12-02": { kg: 0, u: 9 } } });
  const dg = L.degraus(S, "2026-12-20", 2);
  assert.deepEqual(kgs(dg), [92, 90, 88, 86, 84, 82, 80]);
  assert.equal(dg.ini, 94.5);
  // não mexe no estado
  const antes = JSON.stringify(S); L.degraus(S, "2026-12-20", 2); assert.equal(JSON.stringify(S), antes);
});

/* ---------- 14. zero lactose, substitutos e modelos novos (20/12/2026) ---------- */
const ZL = ["leite-zl-desn", "leite-zl", "leite-zl-int", "iogurte-zl", "iogurte-grego-zl", "iogurte-prot-zl", "bebida-prot-zl", "minas-zl", "mussarela-zl", "requeijao-zl", "creme-leite-zl", "whey-iso", "cafe-leite-zl", "vitamina-zl"];

test("alimentos novos: versões zero lactose e bebidas vegetais existem, fora da família 'leite e derivados'; ids antigos continuam", () => {
  const lac = new Set(L.expandeEvitar(["f:lactose"]));
  for (const id of ZL.concat(["omelete-simples", "bebida-soja", "bebida-amendoa"])) { ali(id); assert.ok(!lac.has(id), id + " não pode estar em f:lactose"); }
  for (const id of ["leite-zl-desn", "leite-zl", "leite-zl-int", "cafe-leite-zl", "bebida-soja", "bebida-amendoa"]) assert.equal(L.unidade(ali(id)), "ml", id + " é medido em ml");
  // os ids da base antiga (usados no histórico e nos testes) não somem
  for (const id of ["leite", "leite-desn", "iogurte-nat", "minas", "ovo", "omelete", "arroz", "feijao", "frango-peito", "patinho", "pao-frances", "cerveja", "vinho", "castanha-para", "camarao"]) ali(id);
});

test("SUBSTITUTOS: original e substituto existem, mesmo grupo; os de leite caem fora de f:lactose; omelete vira omelete simples (que é ovo)", () => {
  const lac = new Set(L.expandeEvitar(["f:lactose"])), ovo = new Set(L.expandeEvitar(["f:ovo"]));
  for (const [de, para] of Object.entries(L.SUBSTITUTOS)) {
    assert.equal(ali(de).t, ali(para).t, de + " → " + para + ": mesmo grupo de troca");
    assert.ok(lac.has(de), de + " está em f:lactose (por isso tem substituto)");
    assert.ok(!lac.has(para), para + " (substituto de " + de + ") não tem lactose");
  }
  assert.equal(L.SUBSTITUTOS.omelete, "omelete-simples");
  assert.ok(ovo.has("omelete-simples"), "omelete simples continua sendo ovo");
  assert.equal(L.SUBSTITUTOS.leite, "leite-zl-desn", "leite vira o desnatado zero lactose (preferência: desnatado ou zero lactose)");
  assert.equal(L.SUBSTITUTOS["leite-desn"], "leite-zl-desn");
});

test("podeComer: ele mesmo, o substituto, ou null quando o substituto também é evitado", () => {
  const lac = new Set(L.expandeEvitar(["f:lactose"])), ovo = new Set(L.expandeEvitar(["f:ovo"])), os2 = new Set(L.expandeEvitar(["f:lactose", "f:ovo"]));
  assert.equal(L.podeComer("arroz", new Set()), "arroz");
  assert.equal(L.podeComer("leite", new Set()), "leite", "sem restrição: o próprio");
  assert.equal(L.podeComer("arroz", lac), "arroz");
  assert.equal(L.podeComer("leite", lac), "leite-zl-desn");
  assert.equal(L.podeComer("iogurte-nat", lac), "iogurte-zl");
  assert.equal(L.podeComer("minas", lac), "minas-zl");
  assert.equal(L.podeComer("cafe-leite", lac), "cafe-leite-zl");
  assert.equal(L.podeComer("parmesao", lac), null, "sem substituto: null");
  assert.equal(L.podeComer("omelete", lac), "omelete-simples", "omelete tem queijo; a simples não");
  assert.equal(L.podeComer("omelete", ovo), null, "quem não come ovo não ganha omelete simples");
  assert.equal(L.podeComer("omelete", os2), null);
  assert.equal(L.podeComer("leite", new Set(["leite", "leite-zl-desn"])), null, "substituto evitado à mão: null");
  assert.equal(L.podeComer("leite-zl-desn", new Set(["leite-zl-desn"])), null, "o próprio zero lactose evitado (sem substituto)");
});

test("montarRefeicao: com 'não como' troca pelo substituto e mantém as calorias; sem substituto o item some", () => {
  const mod = L.MODELOS.cafe.find(m => m[0] === "Pão com ovo mexido")[1];
  const sem = L.montarRefeicao(mod, 450, 25, [], []), lac = L.montarRefeicao(mod, 450, 25, [], L.expandeEvitar(["f:lactose"]));
  assert.ok(sem.some(i => i.a === "cafe-leite"));
  assert.ok(lac.some(i => i.a === "cafe-leite-zl") && !lac.some(i => i.a === "cafe-leite"), lac.map(i => i.a).join());
  assert.equal(lac.length, sem.length, "nenhum item perdido");
  // uma refeição sozinha anda em meias medidas (o dia é que fica a ±15%): aqui, a 20% do alvo
  for (const k of [450, 500, 600]) { const t = L.totais(L.montarRefeicao(mod, k, 25, [], L.expandeEvitar(["f:lactose"]))).kcal; assert.ok(Math.abs(t - k) <= k * 0.2, `alvo ${k}: ${t}`); }
  const jan = L.MODELOS.jantar.find(m => m[0] === "Omelete com salada e pão")[1];
  assert.deepEqual(L.montarRefeicao(jan, 500, 30, [], L.expandeEvitar(["f:lactose"])).map(i => i.a).sort(), ["omelete-simples", "pao-frances", "salada"]);
  assert.ok(!L.montarRefeicao(jan, 500, 30, [], L.expandeEvitar(["f:lactose", "f:ovo"])).some(i => /omelete|ovo/.test(i.a)), "sem ovo: o omelete some, não vira omelete simples");
});

test("cardápio sem lactose: usa as versões zero lactose e nenhum item da família, em várias metas e sementes", () => {
  const todas = L.REFEICOES.map(r => Object.assign({}, r, { on: true })), lac = new Set(L.expandeEvitar(["f:lactose"])), vistos = new Set();
  for (const kcal of [1400, 2000, 2800]) for (let s = 1; s <= 8; s++) {
    cardapio(kcal, kcal * 0.075, s, { evitar: ["f:lactose"], refeicoes: todas }).dias.forEach((d, i) => Object.entries(d).forEach(([r, x]) => x.itens.forEach(it => {
      assert.ok(!lac.has(it.a), `${kcal} kcal semente ${s} dia ${i} ${r}: ${it.a} tem lactose`);
      vistos.add(it.a); })));
  }
  for (const id of ["leite-zl-desn", "iogurte-zl", "minas-zl", "cafe-leite-zl", "iogurte-prot-zl"]) assert.ok(vistos.has(id), id + " aparece no cardápio sem lactose");
  // o padrão (sem restrição) continua com os originais
  const v0 = new Set(); for (let s = 1; s <= 8; s++) cardapio(2000, 150, s, { refeicoes: todas }).dias.forEach(d => Object.values(d).forEach(x => x.itens.forEach(it => v0.add(it.a))));
  assert.ok(v0.has("iogurte-nat") || v0.has("leite-desn"), "sem restrição os laticínios comuns continuam");
});

test("cardápio sem lactose e sem ovo: nada das duas famílias; o omelete nunca vira omelete simples; refeições continuam cheias", () => {
  const todas = L.REFEICOES.map(r => Object.assign({}, r, { on: true })), proib = new Set(L.expandeEvitar(["f:lactose", "f:ovo"]));
  for (const kcal of [1600, 2400]) for (let s = 1; s <= 10; s++) {
    const p = cardapio(kcal, 140, s, { evitar: ["f:lactose", "f:ovo"], refeicoes: todas });
    p.dias.forEach((d, i) => {
      assert.deepEqual(Object.keys(d).sort(), todas.map(r => r.id).sort(), `semente ${s} dia ${i}: todas as refeições têm sugestão`);
      Object.entries(d).forEach(([r, x]) => {
        assert.notEqual(x.n, "Omelete com salada e pão", "o modelo do omelete é pulado");
        x.itens.forEach(it => assert.ok(!proib.has(it.a), `semente ${s} dia ${i} ${r}: ${it.a}`)); });
    });
  }
});

test("modelos novos: crepioca com frango, alcatra, iogurte proteico, wrap de frango; ceia 'Fruta' virou 'Iogurte com mamão'", () => {
  const nomes = r => L.MODELOS[r].map(m => m[0]);
  assert.ok(nomes("cafe").includes("Crepioca com frango"));
  assert.ok(nomes("almoco").includes("Arroz, feijão, alcatra e legumes"));
  assert.ok(nomes("lanche").includes("Iogurte proteico com banana e aveia"));
  assert.ok(nomes("jantar").includes("Wrap de frango com salada"));
  assert.ok(nomes("ceia").includes("Iogurte com mamão") && nomes("ceia").includes("Iogurte proteico"));
  assert.ok(!nomes("ceia").includes("Fruta"), "a ceia 'Fruta' saiu");
  // todo modelo tem fonte de proteína (p) ou base (c) para se ajustar, e papéis válidos
  Object.entries(L.MODELOS).forEach(([r, l]) => l.forEach(([n, its]) => {
    assert.ok(its.length && its.every(x => ["p", "c", "x"].includes(x[3]) && x[1] > 0), r + " / " + n);
    assert.ok(its.some(x => x[3] !== "x"), r + " / " + n + ": algo se ajusta");
  }));
  // os modelos novos chegam ao cardápio
  const todas = L.REFEICOES.map(r => Object.assign({}, r, { on: true })), vistos = new Set();
  for (let s = 1; s <= 20; s++) cardapio(2000, 150, s, { refeicoes: todas }).dias.forEach(d => Object.values(d).forEach(x => vistos.add(x.n)));
  for (const n of ["Crepioca com frango", "Arroz, feijão, alcatra e legumes", "Iogurte proteico com banana e aveia", "Wrap de frango com salada", "Iogurte com mamão"]) assert.ok(vistos.has(n), n + " aparece em algum cardápio");
});

test("castanha-do-pará: sempre 1 unidade fixa (papel x) nos modelos e no cardápio, em qualquer meta (nunca mais de 2)", () => {
  Object.values(L.MODELOS).forEach(l => l.forEach(([n, its]) => its.filter(x => x[0] === "castanha-para").forEach(x => {
    assert.equal(x[3], "x", n + ": castanha-do-pará é fixa"); assert.equal(x[1], 1, n + ": 1 unidade"); })));
  const todas = L.REFEICOES.map(r => Object.assign({}, r, { on: true })), poucas = L.REFEICOES.map(r => Object.assign({}, r, { on: ["lanche-m", "almoco", "ceia"].includes(r.id) }));
  let achou = 0;
  for (const refs of [todas, poucas]) for (const kcal of [1200, 2000, 3200, 4500]) for (let s = 1; s <= 12; s++)
    cardapio(kcal, kcal * 0.075, s, { refeicoes: refs }).dias.forEach(d => Object.values(d).forEach(x => x.itens.filter(it => it.a === "castanha-para").forEach(it => {
      achou++;
      assert.ok(it.q <= 2, `${kcal} kcal: ${it.q} castanhas-do-pará`);
      assert.equal(it.q, 1, `${kcal} kcal semente ${s}: 1 unidade`); assert.equal(it.m, "unidade"); assert.equal(it.gr, 4);
    })));
  assert.ok(achou > 0, "(conferência) a castanha-do-pará apareceu em algum cardápio");
});

/* ---------- 15. água em ml (20/12/2026) ---------- */
const comAgua = (agua, mais) => L.limpar(Object.assign({ dias: { "2026-12-20": { itens: [], agua } } }, mais || {}));

test("água: constantes, recipientes padrão e frações", () => {
  assert.equal(L.COPO_ANTIGO, 250); assert.equal(L.AGUA_ML_KG, 35);
  assert.deepEqual(L.RECIPIENTES.map(r => [r.id, r.ml]), [["copo", 250], ["americano", 190], ["garrafinha", 500], ["garrafa", 1000]]);
  assert.ok(L.RECIPIENTES.every(r => r.n));
  assert.deepEqual(L.FRACOES.map(f => f[0]), [0.25, 0.5, 0.75, 1]);
  assert.deepEqual(L.padrao().cfg.recip, L.RECIPIENTES, "o padrão traz os 4 recipientes");
  assert.equal(L.padrao().cfg.aguaMeta, 0, "padrão: meta automática");
});

test("metaAgua: 35 ml/kg (peso da proteína), arredonda a 50, entre 1500 e 4000; sem peso 2000; -1 sem cartão; >0 à mão", () => {
  const S = (peso, alt, aguaMeta, pesos) => ({ cfg: { aguaMeta }, perfil: alt ? homem({ alt, peso, u: 1 }) : null, pesos: pesos || {} });
  assert.deepEqual(L.metaAgua(S(70, 175, 0)), { ml: 2450, auto: true, kg: 70 }, "70 kg × 35 = 2450");
  assert.equal(L.metaAgua(S(71.3, 175, 0)).ml, 2500, "2495,5 arredonda para 2500");
  assert.equal(L.metaAgua(S(71.2, 175, 0)).ml, 2500, "2492 arredonda para 2500");
  assert.equal(L.metaAgua(S(70.6, 175, 0)).ml, 2450, "2471 arredonda para 2450");
  const ob = L.metaAgua(S(120, 175, 0));
  assert.equal(ob.kg, 82.7, "IMC ≥ 30: usa o peso de IMC 27 (27 × 1,75²)"); assert.equal(ob.ml, 2900);
  assert.equal(L.metaAgua(S(40, 160, 0)).ml, 1500, "mínimo 1500");
  assert.equal(L.metaAgua({ cfg: { aguaMeta: 0 }, perfil: null, pesos: { "2026-12-20": { kg: 130, u: 1 } } }).ml, 4000, "máximo 4000 (sem altura usa o peso)");
  assert.equal(L.metaAgua(S(90, 175, 0, { "2026-12-19": { kg: 80, u: 1 } })).ml, 2800, "a tendência das pesagens vale mais que o peso do perfil");
  assert.deepEqual(L.metaAgua({ cfg: { aguaMeta: 0 }, perfil: null, pesos: {} }), { ml: 2000, auto: true, kg: 0 }, "sem peso: 2000");
  assert.deepEqual(L.metaAgua(S(0, 175, 0)), { ml: 2000, auto: true, kg: 0 }, "peso 0 = não informado: 2000");
  assert.deepEqual(L.metaAgua(S(70, 175, -1)), { ml: 0, auto: false, kg: 0 }, "-1: sem cartão");
  assert.deepEqual(L.metaAgua(S(70, 175, 3100)), { ml: 3100, auto: false, kg: 0 }, "à mão");
  assert.equal(L.metaAgua(L.padrao()).ml, 2000, "estado novo: automática sem peso");
  assert.equal(L.metaAgua({ pesos: {} }).ml, 2000, "sem cfg: automática");
});

test("aguaMl e aguaDia: ml no formato novo; n × 250 no antigo; ml vence n (mesmo zerado)", () => {
  assert.equal(L.aguaMl(null), 0); assert.equal(L.aguaMl(undefined), 0); assert.equal(L.aguaMl({}), 0); assert.equal(L.aguaMl("5"), 0);
  assert.equal(L.aguaMl({ n: 5, u: 1 }), 1250, "formato antigo: 5 copos");
  assert.equal(L.aguaMl({ ml: 600 }), 600);
  assert.equal(L.aguaMl({ n: 5, ml: 1700 }), 1700, "com os dois, vale o ml");
  assert.equal(L.aguaMl({ n: 5, ml: 0 }), 0, "tirou tudo depois da migração: 0, não volta aos 5 copos");
  assert.equal(L.aguaMl({ n: "5" }), 0);
  const S = comAgua({ n: 4, u: 1 });
  assert.equal(L.aguaDia(S, "2026-12-20"), 1000); assert.equal(L.aguaDia(S, "2026-12-21"), 0, "dia sem nada");
});

test("beberAgua: soma ml, guarda cada gole com nome e hora, espelho em copos (n = ml ÷ 250), cria o dia sem mexer nos itens; recusa ≤ 0, > 5000 e total > 20000", () => {
  const S = L.limpar({}), d = "2026-12-20";
  assert.equal(L.beberAgua(S, d, 250, 1000, "Copo"), true);
  assert.deepEqual(S.dias[d], { itens: [], agua: { ml: 250, n: 1, reg: [{ t: 1000, ml: 250, n: "Copo" }], u: 1000 } });
  assert.equal(L.beberAgua(S, d, 375, 2000, "Garrafinha ¾"), true);
  assert.equal(L.beberAgua(S, d, 189.6, 3000, "Copo americano"), true, "arredonda o ml");
  assert.equal(L.aguaDia(S, d), 815); assert.equal(S.dias[d].agua.u, 3000);
  assert.equal(S.dias[d].agua.n, 3, "espelho para a versão antiga: 815 ml ≈ 3 copos");
  assert.deepEqual(S.dias[d].agua.reg.map(g => [g.ml, g.n]), [[250, "Copo"], [375, "Garrafinha ¾"], [190, "Copo americano"]]);
  const antes = copia(S);
  for (const ml of [0, -100, 0.4, NaN, Infinity, 5001, 5000.6, null, undefined, "abc"]) assert.equal(L.beberAgua(S, d, ml, 9000, "x"), false, "recusa " + ml);
  assert.deepEqual(S, antes, "recusado não muda nada");
  assert.equal(L.beberAgua(S, d, 5000, 4000, "Galão"), true, "5000 aceita"); assert.equal(S.dias[d].agua.n, 23, "5815 ml ≈ 23 copos");
  const T = L.limpar({}); for (let i = 0; i < 4; i++) L.beberAgua(T, d, 5000, i + 1, "g");
  assert.equal(L.aguaDia(T, d), 20000, "exatamente 20000 aceita"); assert.equal(T.dias[d].agua.n, 80, "espelho no máximo: 80 copos");
  assert.deepEqual(L.limparAgua(copia(T.dias[d].agua)), T.dias[d].agua, "o espelho cabe no limite do limparAgua (0 a 80)");
  assert.equal(L.beberAgua(T, d, 1, 99, "g"), false, "passaria de 20000"); assert.equal(L.aguaDia(T, d), 20000);
  // nome cortado em 30, nome ausente vira ""
  const N = L.limpar({}); L.beberAgua(N, d, 100, 1, "x".repeat(50)); L.beberAgua(N, d, 100, 2);
  assert.deepEqual(N.dias[d].agua.reg.map(g => g.n.length), [30, 0]);
  // no máximo 80 goles guardados (o total continua certo)
  const M = L.limpar({}); for (let i = 1; i <= 90; i++) L.beberAgua(M, d, 50, i, "gole");
  assert.equal(M.dias[d].agua.reg.length, 80); assert.equal(M.dias[d].agua.reg[0].t, 11, "ficam os 80 mais novos"); assert.equal(L.aguaDia(M, d), 4500); assert.equal(M.dias[d].agua.n, 18);
  // arredondamento do espelho: 125 ml → 1 (meio copo arredonda para cima), 120 → 0
  const R = L.limpar({}); L.beberAgua(R, d, 120, 1, "g"); assert.equal(R.dias[d].agua.n, 0); L.beberAgua(R, d, 5, 2, "g"); assert.equal(R.dias[d].agua.n, 1);
  // dia com itens: os itens ficam
  const I = estado({ dias: { [d]: { itens: [it("almoco", 500)] } } }); L.beberAgua(I, d, 500, 5, "Garrafinha");
  assert.equal(I.dias[d].itens.length, 1); assert.equal(L.aguaDia(I, d), 500);
});

test("beberAgua no formato antigo ({n, u}): soma em cima de n × 250 e o n vira o espelho do total", () => {
  const S = comAgua({ n: 4, u: 100 }), d = "2026-12-20";
  assert.equal(L.beberAgua(S, d, 500, 200, "Garrafinha"), true);
  assert.equal(L.aguaDia(S, d), 1500, "4 copos (1000) + 500");
  assert.equal(S.dias[d].agua.n, 6, "a versão antiga lê 6 copos (1500 ml), não os 4 de antes");
  assert.deepEqual(S.dias[d].agua.reg, [{ t: 200, ml: 500, n: "Garrafinha" }]);
  // sem passar pelo limpar (dado cru do formato antigo)
  const C = { dias: { [d]: { itens: [], agua: { n: 2, u: 1 } } } };
  L.beberAgua(C, d, 250, 2, "Copo"); assert.equal(L.aguaDia(C, d), 750); assert.equal(C.dias[d].agua.n, 3);
});

test("tirarAgua: tira o último gole e devolve quanto; formato antigo sem goles tira 250; nunca fica negativo", () => {
  const S = L.limpar({}), d = "2026-12-20";
  assert.equal(L.tirarAgua(S, d, 1), 0, "dia sem nada: 0");
  assert.deepEqual(S.dias, {}, "e não cria o dia");
  L.beberAgua(S, d, 250, 10, "Copo"); L.beberAgua(S, d, 500, 20, "Garrafinha");
  assert.equal(L.tirarAgua(S, d, 30), 500, "tira a garrafinha (o último)");
  assert.deepEqual(S.dias[d].agua, { ml: 250, n: 1, reg: [{ t: 10, ml: 250, n: "Copo" }], u: 30 });
  assert.equal(L.tirarAgua(S, d, 40), 250); assert.equal(L.aguaDia(S, d), 0); assert.equal(S.dias[d].agua.u, 40); assert.equal(S.dias[d].agua.n, 0, "espelho zerado também");
  const antes = copia(S);
  assert.equal(L.tirarAgua(S, d, 50), 0, "zerado: 0"); assert.deepEqual(S, antes, "zerado: não muda nada (nem o u)");
  assert.ok(L.limpar(copia(S)).dias[d], "zerou de propósito: o dia fica pelo u (vence na sincronização)");
  // formato antigo: 3 copos, sem goles
  const A2 = comAgua({ n: 3, u: 5 });
  assert.equal(L.tirarAgua(A2, d, 6), 250); assert.equal(L.aguaDia(A2, d), 500); assert.equal(A2.dias[d].agua.n, 2, "espelho: a versão antiga lê 2 copos");
  // misto: 1 copo antigo + 1 gole novo de 190
  const B = comAgua({ n: 1, u: 5 }); L.beberAgua(B, d, 190, 6, "Copo americano");
  assert.equal(B.dias[d].agua.n, 2, "440 ml ≈ 2 copos");
  assert.equal(L.tirarAgua(B, d, 7), 190); assert.equal(B.dias[d].agua.n, 1);
  assert.equal(L.tirarAgua(B, d, 8), 250); assert.equal(L.tirarAgua(B, d, 9), 0); assert.equal(L.aguaDia(B, d), 0); assert.equal(B.dias[d].agua.n, 0);
  // nunca negativo: total menor que o gole a tirar
  const C = comAgua({ ml: 100, u: 5 });
  assert.equal(L.tirarAgua(C, d, 6), 100, "só 100 ml anotados: tira 100, não 250"); assert.equal(L.aguaDia(C, d), 0);
  const G = comAgua({ ml: 300, reg: [{ t: 1, ml: 1000, n: "Garrafa" }], u: 5 });
  assert.equal(L.tirarAgua(G, d, 6), 300, "gole maior que o total: tira só o total"); assert.equal(L.aguaDia(G, d), 0);
});

test("tirarAgua com t (Desfazer de 'Anotei'): t inexistente devolve 0 e não muda nada; com t tira aquele gole, mesmo havendo um mais novo", () => {
  const d = "2026-12-20";
  const S = L.limpar({});
  assert.equal(L.tirarAgua(S, d, 5, 10), 0, "dia sem nada, com t: 0"); assert.deepEqual(S.dias, {}, "e não cria o dia");
  L.beberAgua(S, d, 250, 10, "Copo"); L.beberAgua(S, d, 500, 20, "Garrafinha"); L.beberAgua(S, d, 190, 30, "Copo americano");
  const antes = copia(S);
  for (const t of [11, 0, 999, "20", null]) {
    assert.equal(L.tirarAgua(S, d, 40, t), 0, "t inexistente (" + JSON.stringify(t) + "): 0");
    assert.deepEqual(S, antes, "t inexistente (" + JSON.stringify(t) + "): nada muda (nem ml, nem goles, nem u)");
  }
  // o gole de t=20 (garrafinha) sai, o mais novo (copo americano, t=30) fica
  assert.equal(L.tirarAgua(S, d, 50, 20), 500, "tira os 500 ml da garrafinha");
  assert.deepEqual(S.dias[d].agua, { ml: 440, n: 2, reg: [{ t: 10, ml: 250, n: "Copo" }, { t: 30, ml: 190, n: "Copo americano" }], u: 50 });
  assert.equal(L.tirarAgua(S, d, 60, 20), 0, "o mesmo t de novo: já saiu, 0");
  assert.equal(L.aguaDia(S, d), 440);
  // dois goles com o mesmo t: tira só um (o último com aquele horário)
  const D = L.limpar({}); L.beberAgua(D, d, 250, 7, "Copo"); L.beberAgua(D, d, 300, 7, "Outro valor"); L.beberAgua(D, d, 100, 8, "x");
  assert.equal(L.tirarAgua(D, d, 9, 7), 300); assert.deepEqual(D.dias[d].agua.reg.map(g => g.ml), [250, 100]); assert.equal(L.aguaDia(D, d), 350);
  // formato antigo sem goles: com t não há o que desfazer (devolve 0, não tira um copo às cegas)
  const A3 = L.limpar({ dias: { [d]: { itens: [], agua: { n: 3, u: 5 } } } }), a3 = copia(A3);
  assert.equal(L.tirarAgua(A3, d, 6, 5), 0); assert.deepEqual(A3, a3);
  // sem t continua tirando o último
  assert.equal(L.tirarAgua(S, d, 70), 190, "sem t: o último (copo americano)");
});

test("limparAgua: migra {n, u} para ml guardando n; filtra goles ruins; limites; idempotente", () => {
  assert.equal(L.limparAgua(null), null); assert.equal(L.limparAgua("x"), null); assert.equal(L.limparAgua(5), null);
  assert.deepEqual(L.limparAgua({ n: 5, u: 1796000000000 }), { ml: 1250, n: 5, u: 1796000000000 }, "{n:5,u} → 1250 ml, n guardado");
  assert.deepEqual(L.limparAgua({ n: 5 }), { ml: 1250, n: 5, u: 0 });
  assert.deepEqual(L.limparAgua({}), { ml: 0, u: 0 });
  assert.deepEqual(L.limparAgua({ ml: 30000, u: -4 }), { ml: 20000, u: 0 }, "ml no máximo 20000; u negativo vira 0");
  assert.deepEqual(L.limparAgua({ ml: 812.6 }), { ml: 813, u: 0 }, "ml inteiro");
  assert.equal(L.limparAgua({ n: 80 }).n, 80, "n (copos ou espelho) até 80");
  assert.equal(L.limparAgua({ n: 81 }).n, 80, "acima de 80 vira 80"); assert.equal(L.limparAgua({ n: -2 }).n, 0, "negativo vira 0");
  assert.equal(L.limparAgua({ n: 81 }).ml, 20000, "ml de 81 copos (20250) fica no máximo 20000");
  const g = L.limparAgua({ ml: 900, u: 9, reg: [{ t: 1, ml: 250, n: "Copo" }, null, "x", { t: 2, ml: 0 }, { t: 3, ml: -5 }, { ml: "250" }, { t: 4, ml: 9000, n: 7 }, { t: "x", ml: 400.4, n: "y".repeat(40) }] });
  assert.deepEqual(g.reg, [{ t: 1, ml: 250, n: "Copo" }, { t: 4, ml: 5000, n: "" }, { t: 0, ml: 400, n: "y".repeat(30) }]);
  const muitos = { ml: 9000, reg: Array.from({ length: 100 }, (_, i) => ({ t: i, ml: 90, n: "g" })), u: 1 };
  const lm = L.limparAgua(muitos);
  assert.equal(lm.reg.length, 80); assert.equal(lm.reg[0].t, 20, "ficam os 80 mais novos");
  for (const a of [{ n: 5, u: 1 }, { ml: 600, reg: [{ t: 1, ml: 600, n: "Garrafinha" }], u: 2 }, { n: 3, ml: 0, reg: [], u: 3 }, muitos, { ml: 30000 }])
    assert.deepEqual(L.limparAgua(copia(L.limparAgua(a))), L.limparAgua(a), "idempotente: " + JSON.stringify(a).slice(0, 60));
  const entrada = { n: 5, u: 1 }, c = copia(entrada); L.limparAgua(entrada); assert.deepEqual(entrada, c, "não altera a entrada");
});

test("limpar: migração do dia antigo {n:5,u} → 1250 ml guardando n, e a meta de água continua batendo", () => {
  const S = L.limpar({ cfg: { copos: 8, u: 1 }, dias: { "2026-12-01": { itens: [it("almoco", 400)], agua: { n: 5, u: 1796000000000 } } } });
  assert.deepEqual(S.dias["2026-12-01"].agua, { ml: 1250, n: 5, u: 1796000000000 });
  assert.equal(L.aguaDia(S, "2026-12-01"), 1250);
  assert.equal(S.dias["2026-12-01"].itens.length, 1);
  assert.deepEqual(L.limpar(copia(S)), S, "validar de novo não muda nada");
  assert.deepEqual(L.mesclar(S, L.padrao()).dias, S.dias, "junção com aparelho vazio mantém");
});

test("limparRecipientes: vazio ou inválido → os 4 padrão (cópia); válidos ficam; no máximo 8; limites de ml e nome", () => {
  for (const x of [undefined, null, "x", [], [null, "x", { n: "Sem ml" }, { n: "Pequeno", ml: 5 }, { n: "  ", ml: 300 }, { ml: 300 }]])
    assert.deepEqual(L.limparRecipientes(x), L.RECIPIENTES, "padrão para " + JSON.stringify(x));
  const p = L.limparRecipientes([]); p[0].ml = 1; assert.equal(L.RECIPIENTES[0].ml, 250, "devolve cópia: mexer nela não muda o padrão");
  const meus = [{ id: "copo", n: "Copo", ml: 250 }, { id: "r-termica", n: "  Garrafa térmica  ", ml: 750 }, { id: "r-gal", n: "Galão", ml: 9000 }, { id: "r-x", n: "Xícara", ml: 120.6 }, { n: "Pequeno", ml: 9 }];
  assert.deepEqual(L.limparRecipientes(meus), [{ id: "copo", n: "Copo", ml: 250 }, { id: "r-termica", n: "Garrafa térmica", ml: 750 }, { id: "r-gal", n: "Galão", ml: 5000 }, { id: "r-x", n: "Xícara", ml: 121 }]);
  const sem = L.limparRecipientes([{ n: "Caneca", ml: 350 }]);
  assert.ok(sem[0].id.startsWith("r-"), "sem id ganha um: " + sem[0].id);
  assert.deepEqual(L.limparRecipientes(copia(sem)), sem, "e o id fica na segunda vez");
  assert.equal(L.limparRecipientes(Array.from({ length: 12 }, (_, i) => ({ id: "r" + i, n: "R" + i, ml: 100 + i }))).length, 8);
  assert.equal(L.limparRecipientes([{ id: "x".repeat(40), n: "y".repeat(40), ml: 300 }])[0].n.length, 30);
});

test("limparCfg: migra copos → aguaMeta (0 → -1, 8 → automática, outro → copos × 250); aguaMeta presente: <0 → -1, 0, 500 a 8000", () => {
  const C = c => L.limparCfg(c);
  assert.equal(C({ copos: 0 }).aguaMeta, -1, "0 copos (cartão escondido) = sem cartão");
  assert.equal(C({ copos: 8 }).aguaMeta, 0, "8 (o padrão antigo) = automática");
  assert.equal(C({ copos: 10 }).aguaMeta, 2500); assert.equal(C({ copos: 6 }).aguaMeta, 1500); 
  assert.equal(C({ copos: 30 }).aguaMeta, 7500); assert.equal(C({ copos: 99 }).aguaMeta, 7500, "copos acima de 30 viram 30");
  assert.equal(C({}).aguaMeta, 0, "cfg antiga sem copos: copos 8 → automática");
  assert.equal(C(null).aguaMeta, 0); assert.equal(C({ copos: "x" }).aguaMeta, 0);
  for (const [v, e] of [[-1, -1], [-50, -1], [0, 0], [300, 500], [500, 500], [2750.4, 2750], [8000, 8000], [9000, 8000]])
    assert.equal(C({ copos: 10, aguaMeta: v }).aguaMeta, e, "aguaMeta " + v);
  assert.equal(C({ copos: 0, aguaMeta: 2000 }).aguaMeta, 2000, "com aguaMeta, os copos não mandam mais");
  assert.equal(C({ copos: 12, aguaMeta: 0 }).copos, 12, "o campo antigo copos continua guardado");
  assert.deepEqual(C({ copos: 8 }).recip, L.RECIPIENTES, "sem recip: os 4 padrão");
  const r = [{ id: "r-t", n: "Térmica", ml: 750 }]; assert.deepEqual(C({ recip: r }).recip, r);
  // idempotente: o resultado (já migrado) não migra de novo
  for (const c of [{ copos: 0 }, { copos: 8 }, { copos: 10 }, { copos: 2 }, { copos: 3, aguaMeta: 300 }, { aguaMeta: -7 }, { recip: [{ n: "Caneca", ml: 350 }] }]) {
    const o = C(c); assert.deepEqual(C(copia(o)), o, "duas vezes igual: " + JSON.stringify(c));
  }
  // a meta migrada bate com a de antes: 10 copos = 2500 ml à mão
  assert.deepEqual(L.metaAgua({ cfg: C({ copos: 10 }), pesos: {} }), { ml: 2500, auto: false, kg: 0 });
  assert.equal(L.metaAgua({ cfg: C({ copos: 0 }), pesos: {} }).ml, 0, "quem escondia o cartão continua sem cartão");
});

test("limpar com o formato novo inteiro (aguaMeta, recip, agua.ml e agua.reg) é idempotente e não perde nada", () => {
  const x = estadoCompleto();
  x.cfg.aguaMeta = -1;
  x.dias["2026-12-20"].agua = { ml: 1190, reg: [{ t: 1796950000001, ml: 1000, n: "Garrafa" }, { t: 1796950000002, ml: 190, n: "Copo americano" }], u: 1796950000002 };
  const o = L.limpar(copia(x));
  for (const k of Object.keys(x)) assert.deepEqual(o[k], x[k], k);
  assert.deepEqual(L.limpar(copia(o)), o);
  assert.deepEqual(L.limpar({ tipo: "atlas-dieta", dados: copia(x) }), o, "arquivo exportado");
  assert.deepEqual(L.mesclar(L.padrao(), copia(x)), o, "junção com aparelho vazio");
});

test("mesclar água: a mais nova (pelo u) vence com os goles; formato antigo de um aparelho desatualizado também entra", () => {
  const d = "2026-12-20", A = L.limpar({}), B = L.limpar({});
  L.beberAgua(A, d, 500, 100, "Garrafinha"); L.beberAgua(B, d, 250, 50, "Copo"); L.beberAgua(B, d, 250, 60, "Copo");
  const ab = L.mesclar(A, B), ba = L.mesclar(B, A);
  assert.deepEqual(ab.dias[d].agua, A.dias[d].agua, "A mexeu por último"); assert.deepEqual(ba.dias[d], ab.dias[d], "igual nos dois sentidos");
  L.tirarAgua(B, d, 200);
  assert.deepEqual(L.mesclar(A, B).dias[d].agua, { ml: 250, n: 1, reg: [{ t: 50, ml: 250, n: "Copo" }], u: 200 }, "tirar depois também vence (com o espelho)");
  // aparelho ainda na versão antiga gravou {n, u} mais novo
  const velho = { dias: { [d]: { itens: [], agua: { n: 7, u: 300 } } } };
  const m = L.mesclar(A, velho);
  assert.equal(L.aguaDia(m, d), 1750, "7 copos = 1750 ml"); assert.equal(m.dias[d].agua.n, 7);
  // e o aparelho antigo, que só lê n, vê perto do certo o que o novo anotou
  assert.equal(L.mesclar(velho, A).dias[d].agua.n, 7);
  const C = L.limpar({}); L.beberAgua(C, d, 1000, 400, "Garrafa"); L.beberAgua(C, d, 500, 401, "Garrafinha ½");
  assert.equal(L.mesclar(velho, C).dias[d].agua.n, 6, "1500 ml do aparelho novo = 6 copos para o antigo");
});

test("mesclar cfg: lado de versão antiga (sem recip no dado bruto) vence pelo u, mas aguaMeta e recip vêm do lado novo", () => {
  const novo = estadoCompleto(), velho = estadoCompleto();
  const r = novo.cfg.recip;
  delete velho.cfg.recip; delete velho.cfg.aguaMeta;
  velho.cfg = Object.assign({}, velho.cfg, { copos: 6, evitar: ["f:ovo"], u: novo.cfg.u + 1000 });   // antigo mexeu por último
  for (const m of [L.mesclar(novo, velho), L.mesclar(velho, novo)]) {
    assert.deepEqual(m.cfg.evitar, ["f:ovo"], "a cfg mais nova (do antigo) vence");
    assert.equal(m.cfg.copos, 6); assert.equal(m.cfg.u, novo.cfg.u + 1000);
    assert.equal(m.cfg.aguaMeta, 2800, "não vira 1500 (6 copos migrados)"); assert.deepEqual(m.cfg.recip, r, "recipientes próprios não somem");
  }
  assert.deepEqual(L.mesclar(novo, velho).cfg, L.mesclar(velho, novo).cfg, "igual nos dois sentidos");
  // novo mais recente: vence inteiro, como sempre
  const velho2 = estadoCompleto(); delete velho2.cfg.recip; delete velho2.cfg.aguaMeta; velho2.cfg.u = novo.cfg.u - 1000; velho2.cfg.copos = 6;
  assert.deepEqual(L.mesclar(novo, velho2).cfg, L.limpar(novo).cfg);
  // os dois antigos: migração normal pelos copos (nada a proteger)
  const v1 = estadoCompleto(), v2 = estadoCompleto(); [v1, v2].forEach(x => { delete x.cfg.recip; delete x.cfg.aguaMeta; }); v2.cfg.u += 5; v2.cfg.copos = 6;
  const m2 = L.mesclar(v1, v2); assert.equal(m2.cfg.aguaMeta, 1500); assert.deepEqual(m2.cfg.recip, L.RECIPIENTES);
  // os dois novos: o mais novo vence inteiro, com a meta e os recipientes dele
  const n2 = estadoCompleto(); n2.cfg = Object.assign({}, n2.cfg, { aguaMeta: -1, recip: [{ id: "copo", n: "Copo", ml: 250 }], u: novo.cfg.u + 1 });
  const m3 = L.mesclar(novo, n2); assert.equal(m3.cfg.aguaMeta, -1); assert.deepEqual(m3.cfg.recip, [{ id: "copo", n: "Copo", ml: 250 }]);
  // arquivo exportado do lado novo também conta como novo
  assert.equal(L.mesclar(velho, { tipo: "atlas-dieta", dados: novo }).cfg.aguaMeta, 2800);
});

// Bug achado pelo testador e corrigido (20/12/2026): 1 copo migrava para 250 ml e virava 500 na segunda validação.
test("limparCfg: 1 copo no formato antigo migra direto para o mínimo (500 ml) e não muda na segunda validação", () => {
  const o = L.limparCfg({ copos: 1, u: 1 });
  assert.equal(o.aguaMeta, 500, "copos × 250 também respeita o mínimo de 500");
  assert.deepEqual(L.limparCfg(copia(o)), o, "validar de novo não muda nada");
  const S = L.limpar({ cfg: { copos: 1, u: 1 } });
  assert.deepEqual(L.limpar(copia(S)), S, "limpar do estado inteiro também é idempotente");
});

// Achados do testador (20/12/2026), corrigidos: alimentos com ovo, cevada, amêndoa e carne entram nas famílias de "não como".
test("famílias: rótulos; ovo (maionese, salpicão), glúten de trigo e cevada (cervejas), amêndoa, prato feito; manteiga fora da lactose de propósito", () => {
  const fam = id => new Set(L.expandeEvitar([id])), rot = id => L.FAMILIAS.find(f => f[0] === id)[1];
  assert.equal(rot("f:gluten"), "Glúten (trigo, cevada)"); assert.equal(rot("f:lactose"), "Lactose (troca por zero lactose)");
  for (const id of ["maionese", "salada-maionese", "salpicao"]) assert.ok(fam("f:ovo").has(id), id + " tem ovo");
  for (const id of ["cerveja", "chope", "cerveja-zero", "puro-malte", "ipa"]) assert.ok(fam("f:gluten").has(id), id + " tem cevada");
  for (const id of ["pao-queijo", "polvilho", "bisc-arroz", "farinha-mand", "tapioca"]) assert.ok(!fam("f:gluten").has(id), id + " não tem glúten");
  assert.ok(fam("f:amendoim").has("bebida-amendoa") && fam("f:amendoim").has("amendoa"));
  assert.ok(fam("f:vermelha").has("marmita-pf"), "prato feito com carne");
  for (const id of ["manteiga", "pao-chapa"]) assert.ok(!fam("f:lactose").has(id), id + ": quase sem lactose, fica de fora de propósito");
  L.FAMILIAS.forEach(f => f[2].forEach(id => assert.ok(L.alimentoPor(id), f[0] + ": " + id)));
  // valem nas trocas: quem não come glúten não recebe cerveja como troca de vinho
  const vinho = L.itemDe(ali("vinho"), 1, 0, "jantar", 1);
  assert.ok(!L.trocas([], vinho, ["f:gluten"]).some(x => fam("f:gluten").has(x.a.id)));
});

/* ---------- daNuvem: o que vem da nuvem ao só baixar (20/12/2026) ---------- */
test("daNuvem: arquivo de versão antiga (cfg sem recip) junta e não apaga meta, recipientes nem goles; novo substitui", () => {
  const U = 1797000000000, D = "2026-12-20";
  const caneca = { id: "r-caneca", n: "Caneca 400", ml: 400 };
  const local = L.limpar({ cfg: { aguaMeta: 3000, recip: [caneca], u: U - 1000 },
    dias: { [D]: { itens: [], agua: { ml: 400, n: 2, reg: [{ t: U, ml: 400, n: "Caneca 400" }], u: U } } } });
  // aparelho v3: cfg sem aguaMeta e sem recip, com u mais novo; água em copos com o mesmo u
  const v3 = { v: 1, cfg: { refeicoes: [], evitar: ["beterraba"], copos: 8, u: U + 5000 }, dias: { [D]: { itens: [], agua: { n: 2, u: U } } } };
  const confere = (o, msg) => {
    assert.equal(o.cfg.aguaMeta, 3000, msg + ": meta 3000 mantida");
    assert.deepEqual(o.cfg.recip, [caneca], msg + ": Caneca mantida");
    assert.equal(L.aguaDia(o, D), 400, msg + ": 400 ml mantidos");
    assert.deepEqual(o.dias[D].agua.reg, [{ t: U, ml: 400, n: "Caneca 400" }], msg + ": gole (reg) mantido");
    assert.deepEqual(o.cfg.evitar, ["beterraba"], msg + ": o resto da cfg mais nova vence");
    assert.equal(o.cfg.u, U + 5000);
  };
  const r = L.daNuvem(copia(local), copia(v3));
  confere(r, "remoto v3");
  assert.deepEqual(L.limpar(copia(r)), r, "idempotente com limpar");
  // arquivo exportado
  const rArq = L.daNuvem(copia(local), { tipo: "atlas-dieta", dados: copia(v3) });
  confere(rArq, "arquivo exportado v3");
  assert.deepEqual(L.limpar(copia(rArq)), rArq, "idempotente com limpar (arquivo)");
  // remoto novo (com recip) substitui como antes
  const novo = { cfg: { aguaMeta: 2000, recip: [{ id: "copo", n: "Copo", ml: 250 }], u: U + 9000 }, dias: { [D]: { itens: [], agua: { ml: 250, u: U + 9000 } } } };
  const rNovo = L.daNuvem(copia(local), copia(novo));
  assert.deepEqual(rNovo, L.limpar(copia(novo)), "remoto novo: igual a limpar(remoto)");
  assert.equal(rNovo.cfg.aguaMeta, 2000); assert.equal(L.aguaDia(rNovo, D), 250);
  assert.deepEqual(L.daNuvem(copia(local), { tipo: "atlas-dieta", dados: copia(novo) }), L.limpar(copia(novo)), "arquivo novo também substitui");
  // local nulo: só valida o remoto
  assert.deepEqual(L.daNuvem(null, copia(v3)), L.limpar(copia(v3)), "local nulo + v3");
  assert.deepEqual(L.daNuvem(null, copia(novo)), L.limpar(copia(novo)), "local nulo + novo");
  assert.deepEqual(L.daNuvem(undefined, null), L.padrao(), "nada dos dois lados: estado padrão");
});

/* ---------- ritmo conforme o treino, modo mínimo e fibra (25/12/2026) ---------- */
const baseR = cfg => { const p = { sexo: "m", ano: 2000, alt: 180, peso: 70, ativ: 1.375, obj: "ganhar", ritmo: 0.5, prot: 1.8, u: 1 }; return L.limpar({ perfil: p, meta: Object.assign(L.metaInicial(p, 70, "2026-12-28"), { desde: "2026-12-01", u: 1 }), cfg: cfg || {} }); };
test("ritmo: sem 3 treinos por semana sugere ganhar mais devagar; com treino firme, sugere voltar; nunca muda sozinho", () => {
  const S = baseR(), H = "2026-12-28", tr = n => Array.from({ length: n }, (_, i) => L.somaDias(H, -2 * i));
  const c = L.conselhoRitmo(S, [], H); assert.equal(c.para, 0.25); assert.ok(c.kcalPara < c.kcalDe); assert.equal(c.meta.gasto, S.meta.gasto, "o gasto aprendido fica");
  assert.equal(S.perfil.ritmo, 0.5, "só sugere"); assert.equal(L.conselhoRitmo(S, tr(6), H), null, "3 por semana: está certo");
  S.perfil.ritmo = 0.25; assert.equal(L.conselhoRitmo(S, tr(6), H).para, 0.5); assert.equal(L.conselhoRitmo(S, tr(2), H), null);
  assert.equal(L.conselhoRitmo(S, null, H), null, "sem o app Treino, não opina");
  S.perfil.ritmo = 0.5; S.cfg.rit = { d: "2026-12-20", u: 1 }; assert.equal(L.conselhoRitmo(S, [], H), null, "respondeu Manter: 14 dias sem perguntar"); assert.ok(L.conselhoRitmo(S, [], "2027-01-03"));
  const P = baseR(); P.perfil.obj = "perder"; assert.equal(L.conselhoRitmo(P, [], H), null); const M = baseR(); M.meta.manual = true; assert.equal(L.conselhoRitmo(M, [], H), null, "meta do nutricionista não é mexida");
});

test("modo mínimo: conta 3 pesagens da semana e a proteína; as porções respeitam o que o dono não come", () => {
  const S = baseR({ evitar: ["frango-peito"] }), H = "2026-12-30"; S.pesos = { "2026-12-28": { kg: 70, u: 1 }, "2026-12-30": { kg: 70.2, u: 1 }, "2026-12-27": { kg: 70, u: 1 }, "2026-12-29": { kg: 0, u: 2 } };
  const fr = L.alimentoPor("frango-peito"); S.dias[H] = { itens: [L.itemDe(fr, 1, 0, "almoco", 1)] };
  const m = L.minimo(S, H); assert.equal(m.pesagens, 2, "só a semana de hoje, sem as apagadas"); assert.ok(m.pesouHoje); assert.equal(m.falta, Math.round(m.alvo - S.dias[H].itens[0].p));
  const l = L.porcoesRicas(S, "p", 8, 8); assert.equal(l.length, 8); assert.ok(!l.some(x => x.a.id === "frango-peito") && l.every(x => x.g >= 8 && x.kcal <= 450 && !x.a.alc));
});

test("fibra: média dos dias anotados por inteiro e do cardápio; avisa abaixo de 75% da meta", () => {
  const S = baseR(), H = "2026-12-30", arroz = L.alimentoPor("arroz-branco") || L.buscar(L.todos([]), "arroz branco", "")[0];
  assert.equal(L.fibra(S, H).comida, null, "sem dias anotados não inventa média");
  for (let i = 1; i <= 3; i++) S.dias[L.somaDias(H, -i)] = { itens: [L.itemRapido("Prato", 2000, 60, "almoco", i)] };
  const f = L.fibra(S, H); assert.equal(f.comida, 0); assert.ok(f.baixa); assert.equal(f.plano, null); assert.ok(arroz);
  assert.equal(L.fibra(L.limpar({}), H), null);
});

test("cfg nova (modo mínimo e ritmo mantido) sobrevive à validação, à junção e a aparelho de versão antiga", () => {
  const cp = x => JSON.parse(JSON.stringify(x)), S = L.limpar({ cfg: { min: true, minU: 50, rit: { d: "2026-12-25", u: 40 }, recip: [{ id: "copo", n: "Copo", ml: 250 }], u: 50 } });
  assert.equal(S.cfg.min, true); assert.deepEqual(S.cfg.rit, { d: "2026-12-25", u: 40 }); assert.deepEqual(L.limpar(cp(S)), S);
  const V = cp(S); delete V.cfg.min; delete V.cfg.minU; delete V.cfg.rit; V.cfg.u = 99;
  for (const o of [L.mesclar(S, V), L.mesclar(V, S), L.daNuvem(S, V)]) { assert.equal(o.cfg.min, true); assert.equal(o.cfg.minU, 50); assert.equal(o.cfg.rit.d, "2026-12-25"); assert.equal(o.cfg.u, 99); }
  const D = cp(S); delete D.cfg.min; D.cfg.minU = 60; assert.equal(L.mesclar(S, D).cfg.min, undefined, "desligar depois vale"); assert.equal(L.mesclar(D, S).cfg.min, undefined);
});
