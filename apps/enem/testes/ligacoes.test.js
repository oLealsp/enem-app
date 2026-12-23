// Ligações entre conteúdos: glossário, pré-requisitos ("antes"), marcação no texto e lembrete.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const G = require("../ligacoes.js");
const D = require("../fonte/dados/ligacoes.json");
const HAB = require("../fonte/dados/habilidades.json");
const TRILHA = require("../fonte/dados/trilha-ordem.json");
const CONT = Object.assign({}, ...["CH", "CN", "LC", "MT"].map(a => require(`../fonte/dados/conteudos-${a}.json`)));

const DISC = {};
for (const a of Object.values(TRILHA.areas)) for (const d of Object.keys(a)) for (const [c] of a[d]) DISC[c] = d === "(sem disciplina)" ? "Geral" : d;   // mesma troca do build.py
const TODOS = Object.keys(DISC);
const TEXTOS = TODOS.flatMap(c => [[c, "texto-base", (CONT[c] || {}).texto]].concat((HAB[c] || []).map((h, i) => [c, "explicação " + (i + 1), h.e]))).filter(x => x[2]);
const tira = t => t.replace(/\[\[c:[^|\]]+\|([^\]]+)\]\]/g, "$1");
const marca = (c, t) => G.marcar(t, c, DISC[c], D.glossario);

test("glossário: destino existe na trilha, disciplinas existem e as expressões são válidas", () => {
  const discs = new Set(Object.values(DISC).concat("Redação"));
  for (const g of D.glossario) {
    assert.ok(DISC[g.c], "destino não existe: " + g.c);
    for (const e of g.em || []) assert.ok(discs.has(e), `${g.c}: disciplina "${e}"`);
    for (const n of g.nao || []) assert.ok(DISC[n], `${g.c}: exceção "${n}" não existe`);
    assert.ok(g.t && !/^\||\|$|\|\|/.test(g.t), "opção vazia ligaria qualquer coisa: " + g.t);
    const re = new RegExp(`^(?:${g.t})$`, "i"); assert.ok(!re.test("") && !re.test(" "), g.t);
    assert.equal(new RegExp(`(?:${g.t})|`).exec("").length, 1, "grupo que captura desloca a posição da palavra: " + g.t);
  }
});

test("pré-requisitos: existem na trilha, nunca o próprio conteúdo, sem repetir e sem ciclo", () => {
  for (const [c, l] of Object.entries(D.antes)) {
    assert.ok(DISC[c], c); assert.ok(Array.isArray(l) && l.length, c + ": lista vazia"); assert.equal(new Set(l).size, l.length, c + ": repetido");
    for (const x of l) { assert.ok(DISC[x], `${c} pede "${x}", que não existe`); assert.notEqual(x, c); }
  }
  const estado = {};
  const visita = (c, trilho) => { if (estado[c] === 2) return; assert.notEqual(estado[c], 1, "ciclo: " + trilho.concat(c).join(" → ")); estado[c] = 1; (D.antes[c] || []).forEach(x => visita(x, trilho.concat(c))); estado[c] = 2; };
  Object.keys(D.antes).forEach(c => visita(c, []));
});

test("todos os textos-base e explicações: tirar as marcas devolve o texto original", () => {
  assert.ok(TEXTOS.length > 200); let n = 0;
  for (const [c, q, t] of TEXTOS) { const m = marca(c, t); assert.equal(tira(m), t, `${c}, ${q}`); n += G.lista(m).length; }
  assert.ok(n >= 50, "poucas ligações no app inteiro: " + n);
});

test("todos os textos: destino existe, nunca o próprio conteúdo, cada tema uma vez, no máximo 8, fora de títulos e figuras", () => {
  for (const [c, q, t] of TEXTOS) {
    const o = `${c}, ${q}`, m = marca(c, t), l = G.lista(m);
    assert.ok(l.length <= G.MAX && G.MAX === 8, o); assert.equal(new Set(l.map(x => x[0])).size, l.length, o + ": tema repetido");
    for (const [d, w] of l) { assert.ok(DISC[d], o + ": " + d); assert.notEqual(d, c, o); assert.ok(w.trim(), o); }
    for (const li of m.split("\n")) { if (/^(## |\[\[fig:)/.test(li)) assert.ok(!li.includes("[[c:"), o + ": " + li); assert.ok(!/\[\[c:[^\]]*\[\[/.test(li), o + ": ligação dentro de ligação: " + li); }
    assert.equal(marca(c, m).split("[[c:").length, m.split("[[c:").length, o + ": marcar de novo não acrescenta");
  }
});

const GL = [{ t: "frações|fração", c: "Fração" }, { t: "raiz quadrada", c: "Raiz" }, { t: "raiz", c: "Raízes em geral" }, { t: "lei", c: "Lei", em: ["História"] }, { t: "área", c: "Área", nao: ["Círculo"] }];
const mk = (t, c = "X", d = "Matemática", max) => G.marcar(t, c, d, GL, max);

test("só a primeira ocorrência, palavra inteira, sem diferença de maiúscula", () => {
  assert.equal(mk("Uma fração e outra fração.\nMais frações."), "Uma [[c:Fração|fração]] e outra fração.\nMais frações.");
  assert.equal(mk("Fração no começo"), "[[c:Fração|Fração]] no começo");
  assert.equal(mk("refração e infrações não são ligação"), "refração e infrações não são ligação");
  assert.equal(mk("áreas não, área sim"), "áreas não, [[c:Área|área]] sim");
});

test("títulos e figuras ficam de fora; negrito, lista e exemplo aceitam", () => {
  assert.equal(mk("## Fração\n[[fig:raiz]]\n- **fração** aqui"), "## Fração\n[[fig:raiz]]\n- **[[c:Fração|fração]]** aqui");
  assert.equal(mk("> a raiz quadrada"), "> a [[c:Raiz|raiz quadrada]]", "a expressão maior vence, sem sobrepor");
});

test("respeita a ligação escrita à mão: não repete o tema nem entra dentro dela", () => {
  assert.equal(mk("[[c:Fração|parte]] é fração"), "[[c:Fração|parte]] é fração");
  assert.equal(mk("[[c:Outro|a fração]] e depois"), "[[c:Outro|a fração]] e depois");
});

test("próprio conteúdo, disciplina, exceção e limite", () => {
  assert.equal(mk("fração", "Fração"), "fração"); assert.equal(mk("a lei"), "a lei"); assert.equal(mk("a lei", "X", "História"), "a [[c:Lei|lei]]"); assert.equal(mk("a área", "Círculo"), "a área");
  assert.equal(G.lista(mk("fração, raiz quadrada e área", "X", "Matemática", 2)).length, 2);
  const dez = Array.from({ length: 10 }, (_, i) => ({ t: "tema" + "abcdefghij"[i], c: "C" + i }));
  assert.deepEqual(G.lista(G.marcar(dez.map(g => g.t).join(" "), "X", "", dez)).map(x => x[0]), dez.slice(0, 8).map(g => g.c), "fica com as 8 primeiras do texto");
});

test("texto vazio, sem glossário ou sem marcas não quebra", () => {
  for (const v of [undefined, null, ""]) { assert.equal(G.marcar(v, "X", "", GL), ""); assert.deepEqual(G.lista(v), []); }
  assert.equal(G.marcar("fração", "X", "", undefined), "fração"); assert.equal(G.lembrete(undefined, undefined), ""); assert.equal(G.lembrete({}, []), "");
});

test("lembrete: a ideia central, sem figura e sem a parte seguinte; sem texto, a primeira explicação", () => {
  assert.equal(G.lembrete({ texto: "## Ideia central\nA.\n[[fig:x]]\n\n- B\n## Outra\nC" }), "A.\n- B");
  assert.equal(G.lembrete(null, [{ f: "card" }, { e: "Explica." }]), "Explica.");
});

test("lembrete com conteúdo para todos os 129 conteúdos (senão a janela abre em branco)", () => {
  assert.equal(TODOS.length, 129);
  assert.deepEqual(TODOS.filter(c => G.lembrete(CONT[c], HAB[c]).trim().length < 30), []);
});

test("o index.html publicado foi montado com o ligacoes.json, o aulas.json e o videos.json atuais", () => {
  const h = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), linha = i => h.slice(i, h.indexOf("\n", i));
  const m = linha(h.indexOf("const LIGA=")).match(/^const LIGA=(\{.*\}),AULAS=(\{.*\});$/);
  assert.ok(m, "marcadores LIGA e AULAS");
  assert.deepEqual(JSON.parse(m[1]), D); assert.deepEqual(JSON.parse(m[2]), require("../fonte/dados/aulas.json"));
  const V = require("../fonte/dados/videos.json");
  for (const c of Object.keys(V)) for (const k of Object.keys(V[c])) assert.ok(h.includes(`"${V[c][k][0][0]}"`), `${c}: ${k}`);
});
