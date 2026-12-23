// Listas de Matemática e de Natureza (listas-mt.js): conteúdo das listas, contas refeitas por outro caminho e progresso (S.listas).
const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const E = require("../exercicios-logica.js");
require("../geradores-mt.js");
require("../geradores-cn.js");
const L = require("../listas-mt.js");
const HAB = require("../fonte/dados/habilidades.json");
const TRILHA = require("../fonte/dados/trilha-ordem.json");

const CONT = Object.values(TRILHA.areas).flatMap(a => Object.values(a).flat().map(x => x[0]));
const MAT = Object.values(TRILHA.areas["Matemática"]).flat().map(x => x[0]);
const itens = c => (HAB[c] || []).map((h, i) => ({ i, g: h.g }));
const PAPEIS = MAT.filter(c => (HAB[c] || []).some(h => h.g));   // o mesmo critério de lsPapeis() no app
const NAT = Object.values(TRILHA.areas["Ciências da Natureza"]).flat().map(x => x[0]).filter(c => (HAB[c] || []).some(h => h.g));
const NOPAPEL = PAPEIS.concat(NAT), IDS = L.CABECA.map(l => l.id).concat(NOPAPEL.map(c => "papel:" + c));
const lista = (id, v) => id.startsWith("papel:") ? L.papel(id.slice(6), itens(id.slice(6)), v) : L.cabeca(id, v);
const TODAS = IDS.map(id => [id, lista(id)]);
const VOLTAS = [2, 3, 4, 5, 6], NOVAS = VOLTAS.flatMap(v => IDS.map(id => [id, lista(id, v), v]));   // as listas seguintes (v = número da lista)
const copia = x => JSON.parse(JSON.stringify(x));

/* ---------- calculadora independente: lê o enunciado e refaz a conta em fração exata (BigInt) ---------- */
const F = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } assert.ok(d !== 0n, "divisão por zero"); let a = n < 0n ? -n : n, b = d; while (b) [a, b] = [b, a % b]; return { n: n / a, d: d / a }; };
const mais = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), neg = a => F(-a.n, a.d), vezes = (a, b) => F(a.n * b.n, a.d * b.d), divi = (a, b) => F(a.n * b.d, a.d * b.n);
const igual = (a, b) => a.n === b.n && a.d === b.d, num = a => Number(a.n) / Number(a.d);
const dec = s => { const [i, c = ""] = s.replace(/\./g, "").split(","); return F(BigInt(i + c), 10n ** BigInt(c.length)); };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function calc(txt, x) {   // x: valor da letra, para testar a equação por substituição
  const t = txt.match(/\d[\d.]*(?:,\d+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[−+×÷/()√x]/g) || []; let i = 0;
  assert.equal(t.join(""), txt.replace(/\s/g, ""), "sobrou símbolo sem ler em: " + txt);
  const atomo = () => { const k = t[i++]; let v;
    if (k === "−") return neg(pot());
    if (k === "√") { v = atomo(); const r = BigInt(Math.round(Math.sqrt(Number(v.n)))); assert.ok(v.d === 1n && r * r === v.n, "raiz não exata: " + txt); return F(r); }
    if (k === "(") { v = soma(); assert.equal(t[i++], ")"); } else if (k === "x") v = x; else v = dec(k);
    return v; };
  const pot = () => { let v = atomo(); if (t[i] && SUP.includes(t[i][0])) { const e = +[...t[i++]].map(c => SUP.indexOf(c)).join(""); let r = F(1n); for (let k = 0; k < e; k++) r = vezes(r, v); v = r; } return v; };
  const barra = () => { let v = pot(); while (t[i] === "/") { i++; v = divi(v, pot()); } return v; };   // 3/4 é um número só
  const junto = () => { let v = barra(); while (t[i] === "x" || t[i] === "(") v = vezes(v, barra()); return v; };   // 3x, 3(x + 2)
  const prod = () => { let v = junto(); while (t[i] === "×" || t[i] === "÷") v = t[i++] === "×" ? vezes(v, junto()) : divi(v, junto()); return v; };
  const soma = () => { let v = prod(); while (t[i] === "+" || t[i] === "−") v = t[i++] === "+" ? mais(v, prod()) : mais(v, neg(prod())); return v; };
  const v = soma(); assert.equal(i, t.length, "não leu até o fim: " + txt); return v;
}
const cem = F(100n);
/* devolve true/false (resposta confere) ou null (enunciado desconhecido) */
function confere(p, r) {
  let m;
  if ((m = p.match(/^(.+) = (.+)\. Quanto vale x\?$/))) return igual(calc(m[1], r), calc(m[2], r));
  if ((m = p.match(/^(.+) × \? = (.+)$/))) return igual(vezes(calc(m[1]), r), calc(m[2]));
  if ((m = p.match(/^(\S+)\/(\S+) = \?\/(\S+)\. Que número falta\?$/))) return igual(divi(dec(m[1]), dec(m[2])), divi(r, dec(m[3])));
  if ((m = p.match(/^(\S+)\/(\S+) = (\S+)\/\?\. Que número falta\?$/))) return igual(divi(dec(m[1]), dec(m[2])), divi(dec(m[3]), r));
  if ((m = p.match(/^(\S+) de um número é (\S+)\. Qual é o número\?$/))) return igual(vezes(calc(m[1]), r), dec(m[2]));
  if ((m = p.match(/^(\S+)% de (\S+)$/))) return igual(vezes(r, cem), vezes(dec(m[1]), dec(m[2])));
  if ((m = p.match(/^(\S+) de (\S+)$/))) return igual(vezes(calc(m[1]), dec(m[2])), r);
  if ((m = p.match(/^R\$ (\S+) com (\S+)% de (desconto|aumento)\. Quanto fica\?$/))) return igual(vezes(r, cem), vezes(dec(m[1]), m[3] === "aumento" ? mais(cem, dec(m[2])) : mais(cem, neg(dec(m[2])))));
  if ((m = p.match(/^(\S+) é quantos por cento de (\S+)\?$/))) return igual(vezes(dec(m[1]), cem), vezes(r, dec(m[2])));
  if ((m = p.match(/^(\S+) (?:cadernos|lanches) custam R\$ (\S+)\. Quanto custam (\S+), em reais\?$/))) return igual(vezes(r, dec(m[1])), vezes(dec(m[2]), dec(m[3])));
  if ((m = p.match(/^(\S+) pessoas fazem um serviço em (\S+) dias\. Em quantos dias (\S+) pessoas fazem\?$/))) return igual(vezes(r, dec(m[3])), vezes(dec(m[1]), dec(m[2])));
  if ((m = p.match(/^A (\S+) km\/h, quantos km você anda em (\S+) minutos\?$/))) return igual(vezes(r, F(60n)), vezes(dec(m[1]), dec(m[2])));
  if (/^[\d.,\s⁰¹²³⁴⁵⁶⁷⁸⁹−+×÷/()√]+$/.test(p)) return igual(calc(p), r);
  return null;
}

test("a calculadora do teste sabe fazer conta (senão ela não prova nada)", () => {
  const v = s => num(calc(s));
  assert.equal(v("4 + 3 × 5"), 19); assert.equal(v("−7 − 4"), -11); assert.equal(v("−3 × (−5) − 2"), 13);
  assert.equal(v("3² + √49 × 2"), 23); assert.equal(v("2/3 ÷ 4/5"), 10 / 12); assert.equal(v("1.200 ÷ 0,5"), 2400); assert.equal(v("12 × 3 ÷ 4"), 9);
  assert.equal(confere("3(x + 2) = 21. Quanto vale x?", F(5n)), true); assert.equal(confere("3(x + 2) = 21. Quanto vale x?", F(6n)), false);
  assert.equal(confere("x/4 + 1 = 3. Quanto vale x?", F(8n)), true); assert.equal(confere("20% de 50", F(11n)), false);
  assert.equal(confere("pergunta que ninguém conhece", F(1n)), null);
});

test("17 listas de cabeça com 100 exercícios (5 passos de 20); no papel, 28 de Matemática e 21 de Natureza com 50 (15, 20 e 15); da 1ª à 6ª lista", () => {
  assert.equal(L.CABECA.length, 17); assert.equal(PAPEIS.length, 28); assert.equal(NAT.length, 21); assert.equal(new Set(IDS).size, 66);
  assert.equal(new Set(L.CABECA.map(l => l.id)).size, 17, "ids sem repetir");
  for (const [id, l] of TODAS.concat(NOVAS)) {
    const ps = L.passosDe(id), papel = id.startsWith("papel:");
    assert.equal(l.length, papel ? 50 : 100, id);
    assert.deepEqual(ps.map(p => p.n), papel ? [15, 20, 15] : [20, 20, 20, 20, 20], id);
    assert.deepEqual(ps.map(p => p.ini), papel ? [0, 15, 35] : [0, 20, 40, 60, 80], id);
    ps.forEach((p, i) => { assert.ok(p.t, id + ": passo sem nome"); for (let k = p.ini; k < p.ini + p.n; k++) assert.equal(l[k].passo, i, `${id} #${k}`); });
  }
  for (const l of L.CABECA) if (l.id !== "mistura") assert.ok(CONT.includes(l.c), l.id + " aponta para um conteúdo que existe: " + l.c);
  assert.equal(L.cabeca("nao-existe"), null); assert.equal(L.papel("Conteúdo sem treino", []), null); assert.deepEqual(L.passosDe("nao-existe"), []);
});

test("nenhuma lista repete exercício", () => {
  for (const [id, l] of TODAS.concat(NOVAS)) { const v = new Set(); for (const x of l) { const k = id.startsWith("papel:") ? E.chave(x) : x.p; assert.ok(!v.has(k), `${id}: repetido "${k}"`); v.add(k); } }
});

test("toda resposta é número finito e a conferência aceita a resposta mostrada", () => {
  for (const [id, l, v] of TODAS.concat(NOVAS)) l.forEach((x, k) => {
    const o = `${id}, lista ${v || 1} #${k + 1}: ${x.p}`;
    assert.ok(x.p && !/undefined|NaN|null|Infinity/.test(x.p), o);
    if (x.t === "alt") { assert.ok(Number.isInteger(x.c) && x.c >= 0 && x.c < x.alts.length, o); assert.equal(new Set(x.alts).size, x.alts.length, o); assert.ok(E.conferir(x, String(x.c)).ok, o); assert.ok(!E.conferir(x, String((x.c + 1) % x.alts.length)).ok, o); return; }
    if (x.t === "frac") assert.ok(x.r.length === 2 && x.r.every(Number.isFinite) && x.r[1] !== 0, o); else assert.ok(Number.isFinite(x.r), o);
    const r = E.conferir(x, E.resposta(x)); assert.ok(r.ok, `${o} → ${E.resposta(x)} (${r.msg || "recusada"})`);
    assert.ok(!E.conferir(x, "987654").ok, o + ": aceitou resposta errada");
    if (!id.startsWith("papel:")) assert.ok(E.resposta(x).length <= 16, o + ": cabe no teclado (16 toques)");
  });
});

test("de cabeça: as 10.200 contas das listas 1 a 6, refeitas por outro caminho, dão a mesma resposta", () => {
  let n = 0;
  for (const v0 of [1, ...VOLTAS]) for (const l of L.CABECA) L.cabeca(l.id, v0).forEach((x, k) => {
    const o = `${l.id}, lista ${v0} #${k + 1}: ${x.p} → ${E.resposta(x)}`, r = x.t === "frac" ? F(BigInt(x.r[0]), BigInt(x.r[1])) : dec(String(Math.abs(x.r)).replace(".", ","));
    const v = confere(x.p, x.t !== "frac" && x.r < 0 ? neg(r) : r);
    assert.notEqual(v, null, o + ": enunciado que o teste não sabe refazer");
    assert.ok(v, o); n++;
    if (x.t === "frac") assert.ok(Number(r.n) === x.r[0] && Number(r.d) === x.r[1], o + ": fração já simplificada");
    assert.ok(x.dica, o + ": sem dica");
  });
  assert.equal(n, 10200);
});

test("no papel: as contas que são só número também conferem", () => {
  let n = 0;
  for (const c of PAPEIS) for (const x of L.papel(c, itens(c))) {
    if (x.t === "alt") continue;
    const p = E.plano(x.p).replace(/ = \?$/, "").replace(/^(?:Calcule|Quanto é)[: ]+/, "").replace(/[.?]$/, "").trim();
    if (!/^[\d.,\s⁰¹²³⁴⁵⁶⁷⁸⁹−+×÷/()√]+$/.test(p) || !/[−+×÷√⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(p)) continue;
    let v; try { v = num(calc(p)); } catch (e) { continue; }   // raiz não exata etc.: fora do alcance desta calculadora
    const r = x.t === "frac" ? x.r[0] / x.r[1] : x.r;
    assert.ok(Math.abs(v - r) <= (x.tol || 1e-9) + 1e-9, `${c}: ${x.p} → ${E.resposta(x)}, e a conta dá ${v}`); n++;
  }
  assert.ok(n >= 20, "poucas contas conferidas: " + n);
});

const entregam = v => {
  const ruins = [];
  for (const l of L.CABECA) for (const x of L.cabeca(l.id, v)) {
    const i = (" " + x.dica).search(new RegExp("[^\\d.,]" + x.p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\d,])"));
    if (i >= 0 && new RegExp("= ?" + E.resposta(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\d,/])").test(x.dica.slice(i))) ruins.push(`${l.id}, lista ${v}: "${x.p}" com a dica "${x.dica}"`);
  }
  return ruins;
};
test("a dica não entrega a resposta do próprio exercício", () => assert.deepEqual(entregam(1), []));
test("a dica não entrega a resposta do próprio exercício nas listas 2 a 50", () => assert.deepEqual(Array.from({ length: 49 }, (_, i) => i + 2).flatMap(entregam), []));

/* ---------- listas sem fim: terminou a 1, vem a 2 com contas novas ---------- */
/* Tetos medidos em 23/12/2026: nestes há menos contas possíveis do que duas listas pedem; nos outros, nenhuma se repete. */
const TETO = { tabuada: 48, pot: 53, prop: 10, "papel:Tabela periódica e ligações químicas": 6 };
test("lista nova: contas diferentes das da lista anterior, menos onde não há contas que cheguem", () => {
  for (const [id, l, v] of NOVAS) {
    const ant = new Set(lista(id, v - 1).map(E.chave)), n = l.filter(x => ant.has(E.chave(x))).length;
    assert.ok(n <= (TETO[id] || 0), `${id}, lista ${v}: ${n} repetidas da anterior`);
    assert.notDeepEqual(l.map(x => x.p), lista(id, v - 1).map(x => x.p), `${id}, lista ${v}: igual à anterior`);
  }
});

test("número de lista inválido vale 1; número enorme monta sem travar", () => {
  for (const id of ["soma", "mistura", "papel:Triângulos", "papel:Atomística"]) {
    for (const v of [0, -1, 2.5, "x", "2", null, NaN, Infinity, undefined]) assert.equal(lista(id, v), lista(id, 1), `${id}, v = ${v}`);
    const t = Date.now();
    for (const v of [50, 51, 1e6, 1e6 + 1]) { const l = lista(id, v); assert.equal(l.length, id.startsWith("papel:") ? 50 : 100, `${id}, v = ${v}`); assert.equal(new Set(l.map(E.chave)).size, l.length, `${id}, v = ${v}: repetido`); }
    assert.ok(Date.now() - t < 5000, id + ": demorou demais");
  }
  assert.equal(L.cabeca("nao-existe", 2), null); assert.equal(L.papel("Conteúdo sem treino", [], 2), null);
});

/* ---------- as listas são fixas ---------- */
const digital = l => crypto.createHash("sha1").update(l.map(x => x.p + "|" + E.resposta(x)).join("\n")).digest("hex").slice(0, 10);
const DIGITAIS = {
  "soma": "6c70d669e7", "sub": "4889b1d28a", "somasub": "935f34eacc", "tabuada": "408fc2d017", "mult": "fa16dd09fd", "div": "58320d9cf5",
  "ordem": "f82c557683", "pot": "ae0eba531b", "fracde": "bbfaa57a6c", "fracsoma": "b2b7ca125f", "fracmult": "18cdb8af6f", "dec": "3697e484e6",
  "porc": "a26db346ff", "neg": "8126d8a464", "eq": "4d7a350dbb", "prop": "a9da64eab7", "mistura": "c23647ae02", "papel:Adição e subtração": "26ef10db96",
  "papel:Multiplicação e tabuada": "a82f4594f7", "papel:Divisão": "55c5d431da", "papel:Expressões numéricas": "f08ddfc7c3",
  "papel:Números primos, MMC e MDC": "08de54d27d", "papel:Números decimais": "f7adc820b8", "papel:Unidades de medida": "df35363918",
  "papel:Números inteiros, racionais, irracionais": "ec89263a85", "papel:Frações e operações fundamentais": "f592cb5810",
  "papel:Potenciação, radiciação e propriedades": "743f3605a3", "papel:Razão, proporção e regra de três": "e00478f950",
  "papel:Regra de três composta": "ad5ebc3ce9", "papel:Porcentagem e juros simples": "ed0f5026bb", "papel:Razão, escalas e gráficos": "60b5d98d18",
  "papel:Equações do 1º grau e manipulação algébrica": "c51a2f2a37", "papel:Conjuntos e operações": "3f57e37c09",
  "papel:Equação do 2º grau e inequações": "2f67a5dea7", "papel:Funções (afim, quadrática, exponencial, logarítmica)": "bd9578bb25",
  "papel:Juros compostos e financiamentos": "24e1afc222", "papel:Estatística (média, mediana, moda, desvio padrão)": "ae6915fe6d",
  "papel:Introdução à Geometria Plana": "19525323b2", "papel:Triângulos": "db030ccc74", "papel:Teorema de Tales": "ab754d8827",
  "papel:Geometria plana: áreas e perímetros": "f9107b6b8b", "papel:Geometria espacial: volumes e sólidos": "2fda39046d",
  "papel:Trigonometria básica": "b672d540f8", "papel:Análise combinatória": "60d34e80c3", "papel:Probabilidade": "54e68fb826",
  "papel:Genética e evolução": "b234864354", "papel:Ecologia (cadeias, ciclos, impactos)": "a2f7679bc6",
  "papel:Conceito básico da física": "ed02564c58", "papel:Análise Dimensional": "3383031142", "papel:Cinemática (MRU, MRUV)": "0002f17b27",
  "papel:Dinâmica (leis de Newton)": "607d71a003", "papel:Energia, trabalho e potência": "8fb6771e6d", "papel:Termometria": "9d8f3602e7",
  "papel:Calorimetria": "cc2f9a564f", "papel:Dilatometria": "cb59eb9d82", "papel:Termodinâmica": "ad7d569bbe",
  "papel:Óptica (espelhos, lentes)": "f3322707b7", "papel:Ondas e acústica": "50797252b2", "papel:Eletricidade e eletromagnetismo": "d0412f978a",
  "papel:Matéria e suas transformações": "b2fa4a5dc4", "papel:Química geral (matéria, substâncias, misturas)": "52f61b09d5",
  "papel:Atomística": "5d39396244", "papel:Tabela periódica e ligações químicas": "306e6ce054",
  "papel:Reações químicas e balanceamento": "6f250c4764", "papel:Química físico-química (soluções, pH, concentração, estequiometria)": "11dfe3de7f",
  "papel:Química orgânica (funções, reações, hidrocarbonetos)": "fc7fc2ecef"
};
const DIGITAIS2 = {   // a 2ª lista de cada uma
  "soma": "773c2fbf23", "sub": "31fb2e2338", "somasub": "5d56ef99fc", "tabuada": "0edcf11275", "mult": "23023cfc35", "div": "2f400da2f7",
  "ordem": "eebba44ce7", "pot": "81bdad0d92", "fracde": "4f1e333139", "fracsoma": "63b462be97", "fracmult": "8bb4a4632b", "dec": "a878ca3fd0",
  "porc": "846e54cd76", "neg": "024645cc94", "eq": "4edf47ff05", "prop": "731caadfc5", "mistura": "5bb64cbfdf",
  "papel:Adição e subtração": "0873d484f9", "papel:Multiplicação e tabuada": "5b17f9005b", "papel:Divisão": "ab4123e8cf",
  "papel:Expressões numéricas": "20e6fdd667", "papel:Números primos, MMC e MDC": "9e5fe16cfb", "papel:Números decimais": "67b54aae03",
  "papel:Unidades de medida": "10e57449df", "papel:Números inteiros, racionais, irracionais": "cbb7e37bb3",
  "papel:Frações e operações fundamentais": "f36eda716d", "papel:Potenciação, radiciação e propriedades": "56df815986",
  "papel:Razão, proporção e regra de três": "76e4c33f0f", "papel:Regra de três composta": "d88d9bf786",
  "papel:Porcentagem e juros simples": "466dfe1236", "papel:Razão, escalas e gráficos": "09f4726810",
  "papel:Equações do 1º grau e manipulação algébrica": "adb3c7d3ff", "papel:Conjuntos e operações": "9453fdcbd7",
  "papel:Equação do 2º grau e inequações": "2d626b10b9", "papel:Funções (afim, quadrática, exponencial, logarítmica)": "f3e88687d4",
  "papel:Juros compostos e financiamentos": "f29a5c3b49", "papel:Estatística (média, mediana, moda, desvio padrão)": "de5f90cf22",
  "papel:Introdução à Geometria Plana": "75eeab02e1", "papel:Triângulos": "6ffbf94591", "papel:Teorema de Tales": "ce4e62f885",
  "papel:Geometria plana: áreas e perímetros": "68ffcff156", "papel:Geometria espacial: volumes e sólidos": "f3f86f06b2",
  "papel:Trigonometria básica": "ef86f7912c", "papel:Análise combinatória": "4e486c4696", "papel:Probabilidade": "93344ff811",
  "papel:Genética e evolução": "84da4d69f6", "papel:Ecologia (cadeias, ciclos, impactos)": "e1fe366ade",
  "papel:Conceito básico da física": "ebbe201286", "papel:Análise Dimensional": "351bcaf120", "papel:Cinemática (MRU, MRUV)": "e3b50d8316",
  "papel:Dinâmica (leis de Newton)": "72dfe11dae", "papel:Energia, trabalho e potência": "0a3715aa7c", "papel:Termometria": "1e9355101e",
  "papel:Calorimetria": "1fbbdcc418", "papel:Dilatometria": "a2d1a41f58", "papel:Termodinâmica": "5c4699f169",
  "papel:Óptica (espelhos, lentes)": "01a7d212bc", "papel:Ondas e acústica": "435ad8ac82", "papel:Eletricidade e eletromagnetismo": "e9f19f5ec6",
  "papel:Matéria e suas transformações": "ab3e39e800", "papel:Química geral (matéria, substâncias, misturas)": "5f2e02a65b",
  "papel:Atomística": "f99ecc0cfd", "papel:Tabela periódica e ligações químicas": "925b991ff0",
  "papel:Reações químicas e balanceamento": "04d6064f20", "papel:Química físico-química (soluções, pH, concentração, estequiometria)": "64a5338cb7",
  "papel:Química orgânica (funções, reações, hidrocarbonetos)": "83eef2b5b8"
};
test("impressão digital: nenhuma lista mudou (a resposta guardada aponta para a posição do exercício)", () => {
  for (const [v, DIG] of [[1, DIGITAIS], [2, DIGITAIS2]]) {
  const agora = Object.fromEntries(IDS.map(id => [id, digital(lista(id, v))]));
  const mudou = Object.keys(agora).filter(id => agora[id] !== DIG[id]);
  assert.deepEqual(mudou, [], "Estas listas (nº " + v + ") mudaram. Se elas já foram publicadas, NÃO troque a impressão digital: crie a lista nova com outro id e deixe a antiga como estava, senão as respostas guardadas do dono passam a apontar para outros exercícios. Digitais agora: " + JSON.stringify(Object.fromEntries(mudou.map(id => [id, agora[id]]))));
  assert.deepEqual(Object.keys(DIG).filter(id => !agora[id]), [], "lista que sumiu: o progresso dela ficaria sem exercícios");
  }
});

/* monta tudo noutro processo, na ordem pedida (ids de trás para a frente, listas em `vs`), e devolve as que saíram diferentes */
const difere = (antes, vs) => {
  const o = JSON.parse(execFileSync(process.execPath, ["-e", `${antes};const E=require("./exercicios-logica.js");require("./geradores-mt.js");require("./geradores-cn.js");const L=require("./listas-mt.js"),H=require("./fonte/dados/habilidades.json"),c=require("crypto");
  const d=l=>c.createHash("sha1").update(l.map(x=>x.p+"|"+E.resposta(x)).join("\\n")).digest("hex").slice(0,10),o={};
  for(const v of ${JSON.stringify(vs)})for(const id of ${JSON.stringify(IDS)}.reverse()){const p=id.slice(6);o[id+"#"+v]=d(id.startsWith("papel:")?L.papel(p,H[p].map((h,i)=>({i,g:h.g})),v):L.cabeca(id,v))}console.log(JSON.stringify(o))`], { cwd: require("node:path").join(__dirname, ".."), encoding: "utf8" }));
  assert.equal(Object.keys(o).length, IDS.length * vs.length);
  return Object.keys(o).filter(k => { const [id, v] = k.split("#"); return o[k] !== digital(lista(id, +v)); });
};

test("determinismo: outro processo, montando em outra ordem (a 4ª antes da 1ª), chega às mesmas listas", () => assert.deepEqual(difere("", [4, 1, 6, 2]), []));

test("determinismo: a ordem não depende do último dígito do Math.log2, que varia de navegador para navegador", () =>
  assert.deepEqual(difere("Math.log2=x=>Math.log(x)/Math.LN2", [4, 1, 2]), [], "peso() desempata contas parecidas (12 + 34 e 34 + 12) pelo erro de arredondamento do Math.log2; noutro motor (Safari, Firefox) a posição pode trocar"));

/* ---------- progresso ---------- */
const cheio = () => ({ soma: { v: 2, r: { 1: { 0: [1, 1, 100], 5: [0, 3, 110] }, 2: { 0: [1, 1, 200] } }, s: [{ ts: 100, p: 0, n: 2, ok: 1, seg: 30, futuro: "x" }], extra: "campo desconhecido" },
  "papel:Triângulos": { v: 1, r: { 1: { 49: [1, 2, 300] } }, s: [] }, "lista-de-versao-futura": { v: 1, r: { 1: { 3: [1, 1, 5, "a mais"] } }, s: [], z: { a: 1 } } });

test("limpar: preserva tudo que é válido, inclusive lista e campo desconhecidos", () => {
  const x = cheio(), antes = copia(x), o = L.limpar(x);
  assert.deepEqual(o, antes); assert.deepEqual(x, antes, "não mexe no original"); assert.deepEqual(L.limpar(copia(o)), o, "validar de novo não muda nada");
});

test("limpar: aceita lixo sem quebrar e sem levar junto o que é bom", () => {
  for (const x of [undefined, null, 0, "", "texto", [], [1], true, NaN]) assert.deepEqual(L.limpar(x), {}, String(x));
  assert.deepEqual(L.limpar({ a: null, b: 3, c: [], d: "x" }), {});
  assert.deepEqual(L.limpar({ soma: {} }), { soma: { v: 1, r: {}, s: [] } });
  const o = L.limpar({ soma: { v: "2", r: { 1: { 0: [1, 1, 10], 1: "x", 2: [1], 3: [null, 1, 2], 4: null }, 2: 7 }, s: [null, 4, { ts: "ontem" }, { ts: 9, p: 0, n: 1, ok: 1, seg: 3 }] } });
  assert.deepEqual(o, { soma: { v: 1, r: { 1: { 0: [1, 1, 10] } }, s: [{ ts: 9, p: 0, n: 1, ok: 1, seg: 3 }] } });
  for (const v of [0, -1, 1.5, null]) assert.equal(L.limpar({ soma: { v } }).soma.v, 1);
});

test("mesclar: une dois aparelhos, a resposta mais recente vale e as voltas anteriores ficam", () => {
  const a = { soma: { v: 1, r: { 1: { 0: [1, 1, 100], 1: [0, 1, 110], 2: [1, 2, 500] } }, s: [{ ts: 120, p: 0, n: 3, ok: 2, seg: 9 }] }, sub: { v: 1, r: { 1: { 7: [1, 1, 5] } }, s: [] } };
  const b = { soma: { v: 2, r: { 1: { 1: [1, 2, 300], 2: [0, 1, 90], 3: [1, 1, 95] }, 2: { 0: [0, 1, 400] } }, s: [{ ts: 120, p: 0, n: 3, ok: 2, seg: 9 }, { ts: 60, p: 1, n: 1, ok: 1, seg: 4 }] }, div: { v: 1, r: {}, s: [] } };
  const ca = copia(a), cb = copia(b), m = L.mesclar(a, b);
  assert.deepEqual(m.soma.r, { 1: { 0: [1, 1, 100], 1: [1, 2, 300], 2: [1, 2, 500], 3: [1, 1, 95] }, 2: { 0: [0, 1, 400] } });
  assert.equal(m.soma.v, 2); assert.deepEqual(m.soma.s.map(z => z.ts), [60, 120], "sessões sem duplicar, em ordem");
  assert.deepEqual(Object.keys(m).sort(), ["div", "soma", "sub"]);
  assert.deepEqual([a, b], [ca, cb], "não mexe nos originais");
  assert.deepEqual(L.mesclar(b, a), m, "a ordem dos aparelhos não importa");
  assert.deepEqual(L.mesclar(m, a), m, "juntar de novo não muda nada"); assert.deepEqual(L.mesclar(m, m), m);
});

test("mesclar: aparelho vazio, antigo (sem listas) ou quebrado não apaga nada; campo desconhecido fica", () => {
  const x = cheio();
  for (const v of [undefined, null, {}, [], "x", { soma: null }]) { assert.deepEqual(L.mesclar(x, v), x); assert.deepEqual(L.mesclar(v, x), x); }
  const so = { soma: { v: 1, r: {}, s: [] } };
  assert.equal(L.mesclar(so, x).soma.extra, "campo desconhecido"); assert.equal(L.mesclar(x, so).soma.extra, "campo desconhecido");
});

test("anotar, resumo e fila: novos, errados e o passo certo", () => {
  const S = {}, ps = L.passosDe("soma");
  assert.deepEqual(L.resumo(S, "soma", 100), { feitos: 0, ok: 0, n: 100, errados: 0, volta: 1 }); assert.deepEqual(L.resumo(undefined, "soma", 100).feitos, 0);
  assert.equal(L.fila(S, "soma", 0, 20, "novos").length, 20); assert.deepEqual(L.fila(S, "soma", 0, 20, "errados"), []);
  L.anotar(S, "soma", 0, true, 10); L.anotar(S, "soma", 19, false, 11); L.anotar(S, "soma", 20, false, 12);
  assert.deepEqual(L.resumo(S, "soma", 100), { feitos: 3, ok: 1, n: 100, errados: 2, volta: 1 });
  assert.deepEqual(L.resumoPasso(S, "soma", ps[0]), { feitos: 2, ok: 1, n: 20 }, "a 20ª é do passo 1"); assert.deepEqual(L.resumoPasso(S, "soma", ps[1]), { feitos: 1, ok: 0, n: 20 }, "a 21ª é do passo 2");
  const f = L.fila(S, "soma", 0, 20, "novos"); assert.equal(f.length, 18); assert.ok(!f.includes(0) && !f.includes(19));
  assert.deepEqual(L.fila(S, "soma", 0, 20, "errados"), [19]); assert.deepEqual(L.fila(S, "soma", 0, 100, "errados"), [19, 20]);
  assert.deepEqual(L.anotar(S, "soma", 19, true, 30), [1, 2, 30], "conta as tentativas"); assert.deepEqual(L.fila(S, "soma", 0, 20, "errados"), []);
  assert.deepEqual(L.limpar(copia(S)), S, "o que anotar grava passa inteiro pela validação");
  const t0 = Date.now(); assert.ok(L.anotar(S, "sub", 0, true)[2] >= t0, "sem hora informada, usa a de agora");
});

test("novaVolta: começa do zero sem apagar a volta anterior", () => {
  const S = {}; for (let k = 0; k < 100; k++) L.anotar(S, "soma", k, k !== 3, k + 1); S.soma.s.push({ ts: 1, p: 0, n: 20, ok: 19, seg: 60 });
  const v1 = copia(S.soma.r[1]); L.novaVolta(S, "soma");
  assert.deepEqual(L.resumo(S, "soma", 100), { feitos: 0, ok: 0, n: 100, errados: 0, volta: 2 }); assert.equal(L.fila(S, "soma", 0, 20, "novos").length, 20);
  L.anotar(S, "soma", 3, true, 999); assert.deepEqual(S.soma.r[2], { 3: [1, 1, 999] });
  assert.deepEqual(S.soma.r[1], v1, "a primeira volta continua inteira"); assert.equal(S.soma.s.length, 1);
  assert.deepEqual(L.mesclar(S, { soma: { v: 1, r: { 1: { 3: [1, 2, 5000] } }, s: [] } }).soma.r[2], { 3: [1, 1, 999] }, "outro aparelho ainda na 1ª volta não mexe na 2ª");
  assert.equal(L.novaVolta({}, "soma"), undefined);
});

test("anotar, atual e resumoPasso na lista pedida: a rodada começada na 2 responde na 2, mesmo com a volta já na 3", () => {
  const S = { soma: { v: 3, r: { 1: { 0: [1, 1, 5] }, 2: { 0: [0, 1, 10] }, 3: { 0: [1, 1, 20] } }, s: [] } }, p = L.passosDe("soma")[0], r1 = copia(S.soma.r[1]), r3 = copia(S.soma.r[3]);
  assert.deepEqual(L.anotar(S, "soma", 0, true, 30, 2), [1, 2, 30]); L.anotar(S, "soma", 1, false, 31, 2);
  assert.deepEqual(L.atual(S, "soma", 2), { 0: [1, 2, 30], 1: [0, 1, 31] }); assert.deepEqual(L.resumoPasso(S, "soma", p, 2), { feitos: 2, ok: 1, n: 20 });
  assert.deepEqual([S.soma.r[1], S.soma.r[3], S.soma.v], [r1, r3, 3], "as outras listas e a volta não mudam");
  assert.deepEqual(L.atual(S, "soma", 9), {}); assert.deepEqual(L.resumoPasso(S, "soma", p, 9), { feitos: 0, ok: 0, n: 20 });
  assert.deepEqual(L.limpar(copia(S)), S, "passa inteiro pela validação");
});

test("rodada salva antes de existir o número da lista (S.lsAt sem v): vale a lista atual", () => {
  const p = L.passosDe("sub")[0], at = { id: "sub", ps: 0, fila: [0, 1], i: 1 }, S = { sub: { v: 2, r: { 1: { 0: [1, 1, 5] }, 2: { 0: [1, 1, 9] } }, s: [{ ts: 5, p: 0, n: 1, ok: 1, seg: 4 }] } };
  assert.equal(L.atual(S, "sub", at.v), S.sub.r[2]); L.anotar(S, "sub", 1, false, 10, at.v);
  assert.deepEqual(S.sub.r, { 1: { 0: [1, 1, 5] }, 2: { 0: [1, 1, 9], 1: [0, 1, 10] } }); assert.deepEqual(L.resumoPasso(S, "sub", p, at.v), { feitos: 2, ok: 1, n: 20 });
  const N = {}; L.anotar(N, "div", 0, true, 1, undefined); assert.deepEqual(N, { div: { v: 1, r: { 1: { 0: [1, 1, 1] } }, s: [] } });
});
