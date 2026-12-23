// Aula completa (aula.js + aulas.json) e aulas em vídeo (videos.json).
const test = require("node:test");
const assert = require("node:assert/strict");
const A = require("../aula.js");
const AULAS = require("../fonte/dados/aulas.json");
const VID = require("../fonte/dados/videos.json");
const TRILHA = require("../fonte/dados/trilha-ordem.json");
const CONT = Object.assign({}, ...["CH", "CN", "LC", "MT"].map(a => require(`../fonte/dados/conteudos-${a}.json`)));
const EXISTE = new Set(Object.values(TRILHA.areas).flatMap(a => Object.values(a).flat().map(x => x[0])));

const blocos = Object.entries(AULAS).flatMap(([c, a]) => a.partes.flatMap((p, i) => p.b.map((b, j) => ({ c, b, o: `${c}, parte ${i + 1}, bloco ${j + 1} (${b[0]})` }))));
const textos = x => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(textos) : []);
const cor = /^#[0-9A-Fa-f]{6}$/;

test("aulas: conteúdo existe e tem texto-base (o resumo), título, tempo e partes com nome", () => {
  assert.ok(Object.keys(AULAS).length >= 1);
  for (const [c, a] of Object.entries(AULAS)) { assert.ok(EXISTE.has(c) && CONT[c] && CONT[c].texto, c); assert.ok(a.t && a.min > 0 && a.partes.length > 1, c); for (const p of a.partes) assert.ok(p.n && p.b.length, c); }
});

test("aulas: só tipos de bloco conhecidos, e nenhum bloco sai vazio", () => {
  for (const [c, a] of Object.entries(AULAS)) for (const t of A.tipos(a)) assert.ok(A.TIPOS.includes(t), `${c}: tipo "${t}"`);
  for (const { b, o } of blocos) { const h = A.parte({ partes: [{ b: [b] }] }, 0, {}); assert.ok(h.replace(/<[^>]*>/g, "").trim(), o); assert.ok(!/undefined|NaN|null|\[object/.test(h), o); assert.ok(!/\[\[|\]\]|\*\*/.test(h), o + ": marca que não virou nada: " + (h.match(/.{0,30}(\[\[|\]\]|\*\*).{0,30}/) || [""])[0]); }
});

test("aulas: toda fala tem autor, texto e fonte; depoimento tem fonte", () => {
  for (const { b, o } of blocos) {
    if (b[0] === "fala") { assert.equal(b.length, 4, o); assert.ok(b[1].trim() && b[2].trim() && b[3].trim(), o); assert.match(b[3], /\d{4}|Lema|Discurso|Curso/, o + ": fonte sem data nem obra"); assert.ok(!/^["“]|["”]$/.test(b[2]), o + ": aspas em dobro"); }
    if (b[0] === "depoimento") assert.ok(b[1].length && b[1].every(x => x.length === 2 && x[0] && x[1]) && b[2].trim(), o);
  }
});

test("aulas: questão tem 5 letras e gabarito que existe, com explicação; escolha e pausa completas; cores válidas", () => {
  for (const { b, o } of blocos) {
    if (b[0] === "questao") { assert.deepEqual(b[1].map(x => x[0]), ["A", "B", "C", "D", "E"], o); assert.ok(b[1].every(x => x[1]), o); assert.ok(b[1].some(x => x[0] === b[2]), o + ": gabarito " + b[2]); assert.ok(b[3].length && b[3].every(Boolean), o); }
    if (b[0] === "pausa") assert.ok(b[1] && b[2], o);
    if (b[0] === "escolha") assert.ok(b[2].length > 1 && b[2].every(x => x.length === 4 && x.every(Boolean)), o);
    if (b[0] === "capa") { assert.match(b[1], cor, o); assert.match(b[2], /^<svg [\s\S]*<\/svg>$/, o); assert.ok(/aria-label="[^"]+"/.test(b[2]) && !/<script|\son\w+=|href="(?!#)/i.test(b[2]), o); }
    if (b[0] === "cartoes") for (const x of b[1]) assert.match(x[2], cor, o);
    if (b[0] === "barras") for (const [t, a, z, tot, k] of b[2]) assert.ok(t && tot && a >= 0 && z > a && z <= 24 && cor.test(k), o);
  }
});

test("aulas: o gabarito da questão do ENEM é o mesmo do pacote oficial", () => {
  const fs = require("node:fs"), path = require("node:path"), dir = path.join(__dirname, "../packs"), limpo = s => String(s).replace(/\s+/g, " ").trim();
  for (const { b, o } of blocos.filter(x => x.b[0] === "questao")) {
    const certa = limpo(b[1].find(x => x[0] === b[2])[1]), trecho = certa.slice(1, 60); let achou = 0;   // sem a 1ª letra: no pacote a frase começa com maiúscula
    for (const f of fs.readdirSync(dir).filter(f => /^enem-\d{4}\.json$/.test(f))) { const s = fs.readFileSync(path.join(dir, f), "utf8"); if (!s.includes(trecho)) continue;
      for (const q of JSON.parse(s).questoes) if (JSON.stringify(q.alternativas).includes(trecho)) { achou++; assert.equal(q.gabarito, b[2], `${o}: ${q.id}`); } }
    assert.ok(achou, o + ": questão não encontrada nos pacotes");
  }
});

test("aulas: ligações levam a conteúdos que existem (nunca à própria aula) e sites só em https", () => {
  let n = 0;
  for (const { c, b, o } of blocos) for (const t of textos(b)) {
    for (const [, d, w] of t.matchAll(/\[\[c:([^|\]]*)\|([^\]]*)\]\]/g)) { assert.ok(EXISTE.has(d), `${o}: "${d}"`); assert.notEqual(d, c, o); assert.ok(w.trim(), o); n++; }
    for (const [, u] of t.matchAll(/\[\[l:([^|\]]*)\|/g)) assert.equal(new URL(u).protocol, "https:", o);
  }
  assert.ok(n > 0);
});

test("inline: negrito, itálico, ligação e site; endereço que não é https não vira link", () => {
  assert.equal(A.inline("**a** e *b*"), "<b>a</b> e <i>b</i>");
  assert.equal(A.inline("[[c:Cultura e identidade|cultura]]"), '<a class="lg" href="#conteudo" data-act="lg" data-v="Cultura e identidade">cultura</a>');
  assert.equal(A.inline("[[l:https://a.exemplo/x|site]]"), '<a href="https://a.exemplo/x" target="_blank" rel="noopener">site</a>');
  for (const u of ["http://a.exemplo", "javascript:alert(1)", "data:text/html,x", "//a.exemplo"]) assert.ok(!/<a/.test(A.inline(`[[l:${u}|x]]`)), u);
  for (const v of [undefined, null, ""]) assert.equal(A.inline(v), "");
});

test("HTML escapado em todos os tipos de bloco", () => {
  const X = '<img src=x onerror=alert(1)>"&', M = { p: ["p", X], h: ["h", X], chave: ["chave", X], capa: ["capa", "#000000", "<svg></svg>", X, X], fala: ["fala", X, X, X], legenda: ["legenda"], depoimento: ["depoimento", [[X, X]], X],
    barras: ["barras", X, [[X, 1, 2, X, "#000000"]], X], fluxo: ["fluxo", [X]], cartoes: ["cartoes", [[X, X, "#000000"]]], lista: ["lista", [X]], pausa: ["pausa", X, X], escolha: ["escolha", X, [[X, X, X, X], [X, X, X, X]]], questao: ["questao", [["A", X], ["B", X]], "A", [X]] };
  assert.deepEqual(Object.keys(M).sort(), A.TIPOS.slice().sort(), "tipo de bloco novo: acrescente aqui");
  for (const t of A.TIPOS) for (const est of [{}, { ab: { "0-0": 1 }, esc: 1, alt: "B" }]) { const h = A.parte({ partes: [{ b: [M[t]] }] }, 0, est); assert.ok(!h.includes("<img"), t); if (t !== "legenda") assert.ok(h.includes("&lt;img src=x onerror=alert(1)&gt;&quot;&amp;"), t); }
  assert.ok(!/"[^"]*" onx=/.test(A.inline('[[c:a" onx="1|b]]')), "aspas não saem do atributo");
});

test("parte: guarda o que está aberto, a opção e a letra; estado estranho não quebra", () => {
  const a = { partes: [{ b: [["pausa", "P?", "R."], ["escolha", "E:", [["um", "a", "b", "c"], ["dois", "d", "e", "f"]]], ["questao", [["A", "x"], ["B", "y"]], "B", ["porque"]], ["tipo-de-amanha", 1]] }] };
  const h0 = A.parte(a, 0); assert.ok(!h0.includes("R.") && !h0.includes("porque") && h0.includes('data-v="0-0"'), "resposta escondida antes de tocar");
  const h1 = A.parte(a, 0, { ab: { "0-0": 1 }, esc: 1, alt: "A" }); assert.ok(h1.includes("R.") && h1.includes("A resposta é a letra B.") && h1.includes("porque")); assert.match(h1, /data-v="1" aria-pressed="true"/);
  assert.match(A.parte(a, 0, { alt: "B" }), /Isso, letra B\./); assert.match(A.parte(a, 0, { esc: 99 }), /data-v="1" aria-pressed="true"/); assert.match(A.parte(a, 0, { esc: "x" }), /data-v="0" aria-pressed="true"/);
});

test("vídeos: conteúdo existe, id de 11 caracteres, título, canal e nenhum id repetido no mesmo conteúdo", () => {
  assert.ok(Object.keys(VID).length >= 80);
  for (const [c, v] of Object.entries(VID)) {
    assert.ok(EXISTE.has(c) && CONT[c], c); assert.ok(v.videos && v.videos.length, c + ": sem sequência principal");
    for (const k of Object.keys(v)) assert.ok(["videos", "rapidas", "aprofundar"].includes(k), `${c}: grupo "${k}"`);
    const ids = [];
    for (const k of Object.keys(v)) { assert.ok(v[k].length, `${c}: ${k} vazio`); for (const x of v[k]) { assert.match(x[0], /^[\w-]{11}$/, c); assert.ok(x[1].trim() && x[2].trim() && typeof x[3] === "string", `${c}: ${x[0]}`); assert.ok(!/<|&\w+;/.test(x[1] + x[2]), `${c}: ${x[1]}`); ids.push(x[0]); } }
    assert.equal(new Set(ids).size, ids.length, c + ": vídeo repetido");
  }
});
