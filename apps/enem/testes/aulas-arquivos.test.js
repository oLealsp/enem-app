// Aulas completas em arquivos separados (23/12/2026): aulas/<nome>.js, o índice do index.html e a lista do sw.js
// saem do mesmo aulas.json. Se alguém mudar o aulas.json e esquecer o build, falha aqui.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { RAIZ, nome, indice, doIndex, doSw } = require("./apoio-aulas.js");
const AULAS = require("../fonte/dados/aulas.json");
const PASTA = path.join(RAIZ, "aulas"), CS = Object.keys(AULAS);
const roda = (txt, janela) => { vm.runInNewContext(txt, { window: janela }); return JSON.parse(JSON.stringify(janela)); };

test("nome do arquivo: sem acento, espaço nem sinal, e um para cada conteúdo", () => {
  assert.equal(nome("Teorias sociológicas (Durkheim, Weber, Marx)"), "teorias-sociologicas-durkheim-weber-marx.js");
  for (const c of CS) assert.match(nome(c), /^[a-z0-9]+(-[a-z0-9]+)*\.js$/, c);
  assert.equal(new Set(CS.map(nome)).size, CS.length);
});

test("pasta aulas/: um arquivo por aula, sem faltar nem sobrar", () => {
  assert.ok(CS.length >= 9); assert.deepEqual(fs.readdirSync(PASTA).sort(), CS.map(nome).sort());
});

test("cada arquivo entrega exatamente a aula do aulas.json, e só ela", () => {
  for (const c of CS) assert.deepEqual(roda(fs.readFileSync(path.join(PASTA, nome(c)), "utf8"), {}), { AULA_DADOS: { [c]: AULAS[c] } }, c);
});

test("abrir uma aula não apaga as que já estavam na memória", () => {
  const janela = {}; let tudo; for (const c of CS) tudo = roda(fs.readFileSync(path.join(PASTA, nome(c)), "utf8"), janela);
  assert.deepEqual(tudo, { AULA_DADOS: AULAS });
});

test("índice do index.html: título, minutos, número de partes e ?v= igual ao sha256 do arquivo, na ordem do aulas.json", () => {
  const { aulas } = doIndex(); assert.deepEqual(aulas, indice(AULAS)); assert.deepEqual(Object.keys(aulas), CS);
});

test("o texto das aulas ficou fora do index.html", () => {
  const h = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
  const longo = x => (typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(longo) : []).sort((a, b) => b.length - a.length);
  for (const c of CS) for (const p of AULAS[c].partes) assert.ok(!h.includes(JSON.stringify(longo(p.b)[0]).slice(1, -1)), `${c}: ${p.n}`);
});

test("sw.js guarda as mesmas aulas do índice, com o mesmo ?v=, sem repetir", () => {
  const l = doSw(); assert.deepEqual(l, Object.values(doIndex().aulas).map(x => x.arq)); assert.equal(new Set(l).size, l.length);
});
