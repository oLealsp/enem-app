// Mudança de aparelho (31/12/2026): valores do IndexedDB sem perder tipo, arquivo trancado, código, resumo e o que fica de fora. Só dados fictícios.
// Rodar na raiz: node --test. A gravação de verdade no IndexedDB está em mudanca.js e mudanca-bordas.js (navegador).
const test = require("node:test"), assert = require("node:assert/strict"), M = require("../mudanca-logica.js");
const viaTexto = async x => M.abreValor(JSON.parse(JSON.stringify(await M.guarda(x)))), u8 = b => [...new Uint8Array(b)];
const dados = x => Object.assign({ tipo: "atlas-mudanca", v: 1, gerado: "2026-12-31T12:00:00.000Z", ls: { "atlas:hub": '{"v":3,"tasks":[{"id":"a","t":"Tarefa fictícia ✓ ção"}]}' }, bancos: [] }, x), COD = "ABCD-EFGH-JKLM";
const lsFalso = o => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, todos: () => Object.fromEntries(m) }; };
/* só o bastante de IndexedDB para ler: {banco: {versao, lojas: {nome: [[chave, valor]]}}} */
const idbFalso = d => { const p = v => { const r = {}; queueMicrotask(() => { r.result = v; r.onsuccess(); }); return r; }; return { databases: async () => Object.keys(d).map(name => ({ name })), open: n => p({ version: d[n].versao || 1, objectStoreNames: Object.keys(d[n].lojas), close() { }, transaction: s => ({ objectStore: () => ({ keyPath: null, autoIncrement: false, indexNames: [], getAllKeys: () => p(d[n].lojas[s].map(x => x[0])), get: k => p((d[n].lojas[s].find(x => x[0] === k) || [])[1]) }) }) }) }; };

test("valores simples, texto com acento e emoji, listas e objetos aninhados vão e voltam iguais", async () => {
  for (const x of [null, 0, -1.5, "", "ção ✓ 😀 \u0000 \ud83e", true, false, [], {}, [[], [null, {}]], { a: { b: [1, "2", null, { c: false }] }, "": 1, "com espaço": "x", 7: "número" }]) assert.deepEqual(await viaTexto(x), x);
});

test("o que o JSON perderia: undefined, NaN, infinitos, número grande e data", async () => {
  const x = { nada: undefined, nan: NaN, mais: Infinity, menos: -Infinity, big: 12345678901234567890n, dia: new Date(5), lista: [undefined, 1, undefined] }, y = await viaTexto(x);
  assert.deepEqual(y, x); assert.ok("nada" in y && y.lista.length === 3); assert.ok(y.dia instanceof Date); assert.equal(typeof y.big, "bigint");
});

test("bytes de todo tipo, mesmo quando são um pedaço de um bloco maior", async () => {
  const b = new ArrayBuffer(24); new Uint8Array(b).set([...Array(24)].map((_, i) => i * 7 % 256)); assert.deepEqual(await viaTexto(b), b);
  for (const T of [Uint8Array, Int8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array, Float32Array, Float64Array]) { const p = new T(b, 8, 1), y = await viaTexto(p); assert.equal(y.constructor.name, T.name); assert.equal(y.length, 1, T.name); assert.deepEqual(u8(y.buffer), u8(b.slice(8, 8 + T.BYTES_PER_ELEMENT)), "só o pedaço, " + T.name); }
  const v = await viaTexto(new DataView(b, 3, 5)); assert.ok(v instanceof DataView); assert.deepEqual(u8(v.buffer), u8(b.slice(3, 8))); assert.equal((await viaTexto(new Uint8Array(0))).length, 0);
  const g = new Uint8Array(100000).map((_, i) => i % 251); assert.deepEqual(await viaTexto(g), g, "maior que um pedaço de 32 KB");
});

test("foto e áudio (Blob e File) voltam com o mesmo conteúdo, tipo e nome", async () => {
  const c = new Uint8Array(70001).map((_, i) => i % 253), y = await viaTexto({ blob: new Blob([c], { type: "audio/webm" }), f: new File([c], "foto ção.jpg", { type: "image/jpeg" }), vazio: new Blob([]) });
  assert.ok(y.blob instanceof Blob && !(y.blob instanceof File)); assert.equal(y.blob.type, "audio/webm"); assert.deepEqual(u8(await y.blob.arrayBuffer()), u8(c)); assert.ok(y.f instanceof File); assert.deepEqual([y.f.name, y.f.type, y.f.size], ["foto ção.jpg", "image/jpeg", 70001]); assert.equal(y.vazio.size, 0);
});

test("Map e Set, inclusive com objetos e datas dentro", async () => {
  const x = new Map([["a", new Set([1, "b", new Date(9)])], [{ k: 1 }, undefined], [NaN, new Map()]]); assert.deepEqual(await viaTexto(x), x); assert.deepEqual(await viaTexto(new Set()), new Set());
});

test('objeto que já tem "$t" não é confundido com etiqueta', async () => {
  for (const x of [{ $t: "d", v: 5 }, { $t: undefined }, { $t: "nada disso" }, { $t: { $t: "o", v: { $t: "s" } } }, [{ $t: "u" }], { a: { $t: null, b: new Date(1) } }, new Map([["$t", { $t: "m", v: [] }]])]) assert.deepEqual(await viaTexto(x), x);
  assert.throws(() => M.abreValor({ $t: "zz", v: 1 }), /tipo desconhecido/);
});

test('objeto com a chave "__proto__" (vindo de um JSON) não perde nada e não muda o protótipo', async () => {
  for (const t of ['{"__proto__":{"a":1},"b":2}', '{"__proto__":"texto","b":2}', '{"x":[{"__proto__":null}]}', '{"$t":"u","__proto__":5}', '{"constructor":1,"toString":"x","hasOwnProperty":null}']) { const y = await viaTexto(JSON.parse(t)); assert.equal(JSON.stringify(y), t); assert.equal(Object.getPrototypeOf(y), Object.prototype); } assert.equal({}.a, undefined);
});

test("data inválida continua inválida (e não vira 1970)", async () => { const y = await viaTexto({ d: new Date(NaN) }); assert.ok(y.d instanceof Date && isNaN(y.d), "veio " + y.d); });

test("código: 12 letras em três grupos, sem 0, 1, O e I, e nunca o mesmo", () => {
  const l = Array.from({ length: 400 }, M.codigo), usadas = new Set(l.join("").replace(/-/g, "")); for (const c of l) assert.match(c, /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/); assert.equal(new Set(l).size, l.length); assert.equal(usadas.size, 32, "usa o alfabeto inteiro");
});

test("código digitado: espaço, traço, minúscula, 0 no lugar de O e 1 no lugar de I dão no mesmo", () => {
  for (const c of ["abcd-efgh-jklm", " ABCD EFGH JKLM ", "ABCDEFGHJKLM", "ab cd–ef.gh/jk\nlm", "\u200babcdefghjklm\t"]) assert.equal(M.limpaCodigo(c), "ABCDEFGHJKLM", JSON.stringify(c)); assert.equal(M.limpaCodigo("0o1i"), "OOII"); for (const c of [null, undefined, "", "---"]) assert.equal(M.limpaCodigo(c), "");
});

test("trancar e destrancar: volta igual, com o código de vários jeitos; nada fica legível; dois arquivos nunca são iguais", async () => {
  const d = dados({ bancos: [{ nome: "b", versao: 3, pulados: 0, lojas: [{ nome: "l", chave: null, auto: false, idx: [], itens: [["k", await M.guarda({ a: new Date(1) })]] }] }] }), a = await M.trancar(d, COD), b = await M.trancar(d, COD), t = Buffer.from(await a.arrayBuffer()).toString("latin1");
  assert.deepEqual(await M.destrancar(a, COD), d); assert.deepEqual(await M.destrancar(a, " abcd efgh  jklm "), d); assert.ok(t.startsWith("ATLASMUD1") && !/atlas:|Tarefa|tasks/.test(t)); assert.notDeepEqual(u8(await a.arrayBuffer()).slice(9, 40), u8(await b.arrayBuffer()).slice(9, 40), "sal e vetor novos");
  const o = await M.trancar(d, "OI2O-I222-2222"); assert.deepEqual(await M.destrancar(o, "0120-1222-2222"), d, "0 e 1 no lugar de O e I");
});

test("código errado, arquivo cortado, com 1 byte trocado ou com sobra: avisa e não devolve nada", async () => {
  const u = new Uint8Array(await (await M.trancar(dados(), COD)).arrayBuffer()), n = u.length, conf = /código não confere|incompleto/, nao = /não é um arquivo de mudança/;
  for (const c of ["ABCD-EFGH-JKLN", "ABCD-EFGH-JKL", "", undefined]) await assert.rejects(M.destrancar(new Blob([u]), c), conf);
  for (const k of [n - 1, n - 16, 60, 53]) await assert.rejects(M.destrancar(new Blob([u.subarray(0, k)]), COD), conf, "cortado em " + k); for (const k of [52, 9, 3, 0]) await assert.rejects(M.destrancar(new Blob([u.subarray(0, k)]), COD), nao, "cortado em " + k);
  for (const k of [9, 24, 25, 36, 37, n >> 1, n - 1]) { const x = u.slice(); x[k] ^= 1; await assert.rejects(M.destrancar(new Blob([x]), COD), conf, "byte " + k); } const x = u.slice(); x[0] ^= 1; await assert.rejects(M.destrancar(new Blob([x]), COD), nao); await assert.rejects(M.destrancar(new Blob([u, "x"]), COD), conf);
});

test("arquivo de uma versão mais nova pede para atualizar; arquivo que não é da mudança é recusado", async () => {
  await assert.rejects(M.destrancar(await M.trancar(dados({ v: 2 }), COD), COD), /versão mais nova/); await assert.rejects(M.destrancar(await M.trancar({ tipo: "atlas-mudanca", v: 2, partes: ["formato que ainda não existe"] }, COD), COD), /versão mais nova/, "formato novo, sem os campos de hoje");
  for (const d of [null, 5, [], {}, { tipo: "outro", v: 1, ls: {}, bancos: [] }, { tipo: "atlas-mudanca", v: 1, ls: {} }, { tipo: "atlas-mudanca", v: 1, bancos: [] }]) await assert.rejects(M.destrancar(await M.trancar(d, COD), COD), /não tem os dados/);
});

test("juntar: leva tudo, menos a ligação dos avisos deste aparelho, a cópia de antes e as provas que vêm do site", async () => {
  const ls = lsFalso({ "atlas:hub": "{}", "atlas:hub:copias": "[]", "atlas:avisos": "x", "atlas:avisos:ult": "x", "atlas:avisos:pac": "x", "atlas:avisosx": "fica", "sync-token": "chave-ficticia", quem: "adm", vazia: "" });
  const idb = idbFalso({ "atlas-mudanca": { lojas: { antes: [["ult", {}]] } }, "enem-questoes": { versao: 1, lojas: { kv: [["estado", { v: 2 }], ["pack:enem-2009", 1], ["pack:enem-2025", 1], ["pack:enem-2025-extra", { q: 1 }], ["pack:meu", { q: 2 }], ["foto:x", "data:,"], ["enem-2020", 3]] } }, outro: { versao: 4, lojas: { kv: [["pack:enem-2009", "de outro banco"]] } } });
  const d = await M.juntar(ls, idb, Date.UTC(2026, 11, 31)); assert.deepEqual([d.tipo, d.v, d.gerado], ["atlas-mudanca", 1, "2026-12-31T00:00:00.000Z"]); assert.deepEqual(d.ls, { "atlas:hub": "{}", "atlas:hub:copias": "[]", "atlas:avisosx": "fica", "sync-token": "chave-ficticia", quem: "adm", vazia: "" });
  assert.deepEqual(d.bancos.map(b => [b.nome, b.versao, b.pulados]), [["enem-questoes", 1, 2], ["outro", 4, 0]]); assert.deepEqual(d.bancos[0].lojas[0].itens.map(i => i[0]), ["estado", "pack:enem-2025-extra", "pack:meu", "foto:x", "enem-2020"]); assert.equal(d.bancos[1].lojas[0].itens.length, 1, "a regra vale só para o banco da Trilha");
  for (const k of ["atlas:avisos", "atlas:avisos:ult"]) assert.ok(M.FICA(k)); for (const k of ["atlas:avisosx", "atlas:hub", "x:atlas:avisos", ""]) assert.ok(!M.FICA(k));
});

test("aplicar e conferir: o que o arquivo não traz fica; nem um arquivo montado à mão mexe nos avisos deste aparelho; diferença é apontada", async () => {
  const ls = lsFalso({ "so-aqui": "1", "atlas:hub": "velho", "atlas:avisos": "daqui" }), d = dados({ ls: { "atlas:hub": "novo", "atlas:avisos": "de fora", outra: "" } }), idb = idbFalso({}); await M.aplicar(d, ls, idb);
  assert.deepEqual(ls.todos(), { "so-aqui": "1", "atlas:hub": "novo", "atlas:avisos": "daqui", outra: "" }); assert.deepEqual(await M.conferir(d, ls, idb), { n: 2, ruim: [] }); ls.setItem("outra", "x"); assert.deepEqual((await M.conferir(d, ls, idb)).ruim, ["outra"]);
});

test("resumo: conta certo, com singular e plural, e aguenta dados vazios ou estranhos", () => {
  const kv = itens => [{ nome: "enem-questoes", lojas: [{ nome: "kv", itens }] }], r = (ls, bancos) => M.resumo({ ls: ls || {}, bancos: bancos || [] }); assert.deepEqual(r(), []);
  for (const v of ["", "{", "null", "5", '"x"', "[]", "[1,2]", '{"tasks":null,"habits":5,"goals":"abc","events":{}}']) assert.deepEqual(r({ "atlas:hub": v, "atlas:treino": v, "atlas:dieta": v, "atlas:ingles": v }), [], v);
  for (const e of [undefined, null, 5, "x", [], {}, { estudo: null, tent: 3 }]) assert.deepEqual(r({}, kv([["estado", e]])), []); for (const b of [[], [{ nome: "enem-questoes", lojas: [] }], [{ nome: "x", lojas: [{ nome: "kv", itens: [] }] }], kv([[5, 1], [null, 1], [["a", 1], 2]])]) assert.deepEqual(r({}, b), []);
  assert.deepEqual(r({ "atlas:hub": '{"tasks":[1],"habits":[1,2],"goals":[1],"events":[1,2]}', "atlas:treino": '{"sessions":{"1":{}}}', "atlas:dieta": '{"dias":{"a":1,"b":1}}', "atlas:ingles": '{"days":{"a":1}}' }, kv([["estado", { estudo: [1, 2], tent: [1] }], ["foto:1", "x"]]).concat({ nome: "a", lojas: [{ nome: "fotos", itens: [["m", 1]] }, { nome: "gravacoes", itens: [["g", 1]] }] })),
    ["2 sessões de estudo", "1 questão respondida", "1 tarefa", "2 hábitos", "1 meta", "2 compromissos", "1 treino", "2 dias de dieta", "1 dia de inglês", "3 fotos e áudios"]);
  assert.deepEqual(r({ "atlas:diario": "Segredo fictício", "atlas:destino:pin": "x" }), [], "o Diário e o Destino não aparecem");
});

/* localStorage com limite de letras, como o do celular */
const lsCheio = (o, max) => { const m = new Map(Object.entries(o)), soma = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => (m.has(k) ? m.get(k) : null), removeItem: k => { m.delete(k); },
  setItem: (k, v) => { const era = m.get(k); m.set(k, String(v)); if (soma() > max) { if (era === undefined) m.delete(k); else m.set(k, era); throw new Error("QuotaExceededError"); } }, todos: () => Object.fromEntries(m) }; };

test("falta de espaço no meio: volta tudo como estava, nos dois sentidos, e avisa em português", async () => {
  const era = { "atlas:hub": "h".repeat(40), "atlas:treino": "t".repeat(10), "atlas:avisos": "daqui" }, ls = lsCheio(era, 140), d = dados({ ls: { "atlas:hub": "H", "atlas:treino": "T".repeat(30), "atlas:dieta": "D".repeat(20), "atlas:ingles": "I".repeat(90) } });
  await assert.rejects(M.aplicar(d, ls, idbFalso({})), /Falta espaço no aparelho\. Nada mudou aqui/); assert.deepEqual(ls.todos(), era, "nem o que já tinha sido gravado fica pela metade");
  await assert.rejects(M.restaurar(d, ls, idbFalso({})), /Falta espaço/); assert.deepEqual(ls.todos(), era, "voltar a uma cópia que não cabe também não muda nada");
});

test("troca que só cabe depois de encolher o que já existe: grava do menor crescimento para o maior", async () => {
  const ls = lsCheio({ "atlas:hub": "h".repeat(80), "atlas:treino": "t" }, 130), novo = { "atlas:treino": "T".repeat(80), "atlas:hub": "H" }; await M.aplicar(dados({ ls: novo }), ls, idbFalso({})); assert.deepEqual(ls.todos(), novo);
});

test("voltar a uma cópia: fica exatamente o que havia nela, sem tocar na ligação dos avisos", async () => {
  const ls = lsCheio({ "atlas:hub": "de fora", "atlas:dieta": "chegou depois", "atlas:avisos": "daqui", "atlas:avisos:ult": "1" }, 1e6); await M.restaurar(dados({ ls: { "atlas:hub": "de antes", "atlas:treino": "de antes", "atlas:avisos": "velho" } }), ls, idbFalso({}));
  assert.deepEqual(ls.todos(), { "atlas:hub": "de antes", "atlas:treino": "de antes", "atlas:avisos": "daqui", "atlas:avisos:ult": "1" });
});

test("temDados: conta o que o resumo não mostra (Destino, datas, revisões, cérebro, Diário, Financeiro), e aparelho vazio é vazio", () => {
  const t = hub => M.temDados({ ls: { "atlas:hub": JSON.stringify(hub) }, bancos: [] }); for (const h of [{}, null, 5, [], { tasks: [], destino: [], contagens: [], semanas: [], cerebro: { dias: {} } }]) assert.equal(t(h), false, JSON.stringify(h));
  for (const h of [{ destino: [{ id: "x" }] }, { contagens: [{ id: "x" }] }, { semanas: [{ w: "2026-12-28" }] }, { cerebro: { dias: { "2026-12-31": { s: 7 } } } }, { tasks: [{ id: "a" }] }]) assert.equal(t(h), true, JSON.stringify(h));
  assert.equal(M.temDados({ ls: {}, bancos: [] }), false); assert.equal(M.temDados({ ls: { "atlas:hub": "{" }, bancos: [] }), false); for (const k of ["atlas:diario", "atlas:financeiro"]) assert.equal(M.temDados({ ls: { [k]: "x" }, bancos: [] }), true, k);
});
