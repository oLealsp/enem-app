// Redação (23/12/2026): temas oficiais, sorteio, estado S.red (limpar e mesclar), dados do dossiê e arquivos gerados pelo build.
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const R = require("../redacao-logica.js"), { sha8 } = require("./apoio-aulas.js");
const RAIZ = path.join(__dirname, ".."), ler = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const D = JSON.parse(ler("fonte/dados/redacao.json"));
const TRILHA = new Set(Object.values(JSON.parse(ler("fonte/dados/trilha-ordem.json")).areas).flatMap(d => Object.values(d)).flat().map(x => x[0]));
const T0 = 1797000000000, IDS = R.TEMAS.map(t => t.id), INEP = "https://download.inep.gov.br/";
const copia = x => JSON.parse(JSON.stringify(x));
const congela = x => { if (x && typeof x === "object") { Object.values(x).forEach(congela); Object.freeze(x); } return x; };
const unicos = l => new Set(l).size === l.length;
// acaso com semente, para a falha se repetir igual
const acaso = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const CHEIO = () => ({
  sort: { r2026: { n: 2, ts: T0 }, p2010: { n: 1, ts: T0 + 5, futuro: "a" }, z2031: { n: 1, ts: T0 + 6 } },
  atual: { t: "p2010", ts: T0 + 5, futuro: 1 },
  feitas: [{ t: "r2026", ts: T0 + 100 }, { t: "p2010", ts: T0 + 200, ap: 1 }, { t: "z2031", ts: T0 + 300, nota: 920 }],
  lidas: { stela: { p: 3, mx: 3, ts: T0 + 400, fim: T0 + 390 }, gabriel: { p: 1, mx: 2, ts: T0 + 500, marca: [1, 2] }, nova: { p: 1, mx: 1, ts: T0 + 600 } },
  campoNovo: { x: [1] }
});

/* ---------- temas ---------- */
test("temas: 47, com ids e textos únicos, ano, eixo e aplicação", () => {
  assert.equal(R.TEMAS.length, 47); assert.ok(unicos(IDS), "id repetido");
  assert.ok(unicos(R.TEMAS.map(t => t.t.trim().toLowerCase())), "tema repetido");
  for (const t of R.TEMAS) {
    assert.match(t.id, /^[a-z]\d{4}$/); assert.equal(+t.id.slice(1), t.ano, t.id); assert.ok(t.ano >= 1998 && t.ano <= 2026 && t.ano !== 2008, t.id);
    assert.ok(t.t === t.t.trim() && t.t.length > 8 && t.ap && R.EIXOS[t.eixo], t.id); assert.equal(R.tema(t.id), t);
  }
  const reg = R.TEMAS.filter(t => t.ap === "Aplicação regular").map(t => t.ano).sort();
  assert.deepEqual(reg, Array.from({ length: 29 }, (_, i) => 1998 + i).filter(a => a !== 2008), "um tema regular por ano, menos 2008");
  assert.equal(R.tema("nao-existe"), null); assert.equal(R.tema(undefined), null);
});
test("temas: todo link é https do download.inep.gov.br e abre na página da proposta", () => {
  for (const t of R.TEMAS) {
    const u = new URL(t.url); assert.equal(u.origin + "/", INEP, t.id); assert.match(u.pathname, /\.pdf$/, t.id); assert.doesNotMatch(t.url, /\s/, t.id);
    assert.ok(Number.isInteger(t.pg) && t.pg >= 1 && t.pg < 80, t.id); assert.equal(u.hash, "#page=" + t.pg, t.id); assert.equal(t.url.split("#").length, 2, t.id);
  }
  assert.ok(unicos(R.TEMAS.map(t => t.url)), "dois temas com a mesma prova");
});
test("temas: os conteúdos de cada eixo existem na Trilha, e todo eixo é usado", () => {
  for (const [k, e] of Object.entries(R.EIXOS)) { assert.ok(e.n && e.c.length >= 3 && unicos(e.c), k); for (const c of e.c) assert.ok(TRILHA.has(c), `${k}: ${c}`); assert.ok(R.TEMAS.some(t => t.eixo === k), "eixo sem tema: " + k); }
});

/* ---------- sorteio ---------- */
const seq = (red, n, rnd, t = T0) => { const l = []; for (let i = 0; i < n; i++) { red = R.sortear(red, t + i, rnd); l.push(red.atual.t); } return { red, l }; };
test("sorteio: em 47 não repete nenhum, e as voltas seguintes também não, nunca o mesmo duas vezes seguidas", () => {
  for (let s = 0; s < 60; s++) {
    const { red, l } = seq(undefined, 47 * 3, acaso(s));
    for (let v = 0; v < 3; v++) assert.deepEqual([...l.slice(47 * v, 47 * (v + 1))].sort(), [...IDS].sort(), `semente ${s}, volta ${v + 1}`);
    l.forEach((x, i) => assert.ok(!i || x !== l[i - 1], `semente ${s}: ${x} duas vezes seguidas`));
    assert.ok(IDS.every(id => red.sort[id].n === 3));
  }
  for (const [n, f] of [["0", () => 0], ["quase 1", () => 0.9999999], ["1", () => 1]]) assert.ok(unicos(seq(undefined, 47, f).l), "acaso " + n);
  assert.ok(unicos(seq(undefined, 47).l), "com o Math.random de verdade");
});
test("sorteio: guarda a hora e o tema atual, e todo tema pode sair primeiro", () => {
  const r = R.sortear({}, T0, () => 0); assert.deepEqual(r.atual, { t: r.atual.t, ts: T0 }); assert.deepEqual(r.sort, { [r.atual.t]: { n: 1, ts: T0 } });
  assert.deepEqual(new Set(IDS.map((_, i) => R.sortear({}, T0, () => (i + 0.5) / 47).atual.t)), new Set(IDS));
});
test("sorteio: depois de escolher na lista, o escolhido não volta antes dos outros", () => {
  for (let s = 0; s < 40; s++) {
    const a = seq(undefined, 10, acaso(s)), id = IDS.find(x => !a.l.includes(x)), e = R.escolher(a.red, id, T0 + 50);
    assert.deepEqual(e.atual, { t: id, ts: T0 + 50 }); assert.equal(e.sort[id].n, 1);
    const b = seq(e, 36, acaso(s + 1000), T0 + 60); assert.deepEqual([...a.l, id, ...b.l].sort(), [...IDS].sort(), "semente " + s);
    // escolher de novo um que já saiu: ele fica na frente da conta e só volta depois de todos
    const f = R.escolher(b.red, a.l[0], T0 + 200); assert.equal(f.sort[a.l[0]].n, 2);
    const c = seq(f, 46, acaso(s + 2000), T0 + 300); assert.ok(!c.l.includes(a.l[0]) && unicos(c.l), "semente " + s);
  }
  const antes = R.limpar(CHEIO()); assert.deepEqual(R.escolher(CHEIO(), "nao-existe", T0), antes, "tema desconhecido não muda nada");
});
test("sorteio: estado vazio, estragado, antigo ou com tema de versão nova continua certo", () => {
  for (const x of [undefined, null, {}, [], "x", { sort: null, atual: null }, { sort: [], atual: "r2026" }, { atual: { t: "z2031", ts: 1 }, sort: { z2031: { n: 9, ts: 1 } } }]) assert.deepEqual([...seq(x, 47, acaso(3)).l].sort(), [...IDS].sort(), JSON.stringify(x));
  const so = { sort: Object.fromEntries(IDS.slice(0, 46).map(id => [id, { n: 1, ts: 1 }])), atual: { t: IDS[0], ts: 1 } };
  assert.equal(R.sortear(so, T0).atual.t, IDS[46], "falta um: sai ele");
  const txt = copia(CHEIO()); txt.sort.r2026.n = "2"; assert.equal(R.limpar(txt).sort.r2026.n, 2, "número guardado como texto");
  const r = R.sortear(CHEIO(), T0 + 900); assert.deepEqual(r.sort.z2031, CHEIO().sort.z2031); assert.deepEqual(r.feitas, R.limpar(CHEIO()).feitas); assert.deepEqual(r.campoNovo, { x: [1] });
});
test("restam: quantos faltam na volta", () => {
  assert.equal(R.restam(undefined), 47); let r; for (let i = 1; i < 47; i++) { r = R.sortear(r, T0 + i); assert.equal(R.restam(r), 47 - i); } assert.equal(R.restam(R.sortear(r, T0 + 99)), 47, "volta nova");
});

/* ---------- escreveu e desfazer ---------- */
test("já escrevi: marca uma vez por sorteio, desfazer apaga só aquela, e escrever de novo vale", () => {
  assert.deepEqual(R.escreveu({}, T0).feitas, [], "sem tema não marca");
  let r = R.escolher({}, "r2020", T0); assert.equal(R.feitaAtual(r), null); r = R.escreveu(r, T0 + 10); r = R.escreveu(r, T0 + 11); assert.deepEqual(r.feitas, [{ t: "r2020", ts: T0 + 10 }], "tocar duas vezes não duplica"); assert.equal(R.feitaAtual(r).ts, T0 + 10);
  const d = R.desfazer(r, "r2020", String(T0 + 10)); assert.equal(R.feitaAtual(d), null); assert.deepEqual(R.feitas(d), []); assert.equal(d.feitas.length, 1, "apagada fica anotada, para a sincronização"); assert.equal(d.atual.t, "r2020", "o tema continua");
  const e = R.escreveu(d, T0 + 20); assert.deepEqual(R.feitas(e).map(f => f.ts), [T0 + 20]);
  assert.deepEqual(R.desfazer(e, "r2019", T0 + 20), e, "outro tema"); assert.deepEqual(R.desfazer(e, "r2020", 5), e, "outra hora");
  const g = R.escolher(e, "r2020", T0 + 30); assert.equal(R.feitaAtual(g), null, "sorteado de novo: a redação antiga não conta como a de agora"); assert.deepEqual(R.feitas(R.escreveu(g, T0 + 40)).map(f => f.ts), [T0 + 40, T0 + 20], "da mais nova para a mais velha");
});

/* ---------- limpar ---------- */
test("limpar: indefinido, vazio e estragado viram um estado que funciona", () => {
  const vazio = { sort: {}, atual: { t: "", ts: 0 }, feitas: [], lidas: {} };
  for (const x of [undefined, null, 0, "", "texto", [], [1], true, {}, { sort: 1, atual: [], feitas: {}, lidas: "x" }, { sort: { a: null, b: 3, c: [] }, atual: { t: 5 }, feitas: [null, 1, "x", {}, { t: 3, ts: 1 }], lidas: { a: 1 } }]) assert.deepEqual(R.limpar(x), vazio, JSON.stringify(x));
  assert.deepEqual(R.limpar({ sort: { r2020: { n: "x", ts: null } }, lidas: { stela: { p: 2 } } }), { sort: { r2020: { n: 0, ts: 0 } }, atual: { t: "", ts: 0 }, feitas: [], lidas: { stela: { p: 2, mx: 2, ts: 0 } } }, "campo que falta é completado, o que vale fica");
});
test("limpar: não descarta nada válido, guarda campos e temas desconhecidos, e repetir não muda", () => {
  const x = CHEIO(), o = R.limpar(congela(CHEIO())); assert.deepEqual(o, x); assert.deepEqual(R.limpar(o), o); assert.deepEqual(R.limpar(copia(o)), o, "depois de salvar e abrir");
  assert.deepEqual(R.feitas(o).map(f => f.t), ["z2031", "r2026"]);
});

/* ---------- mesclar ---------- */
const sorteiaEstado = rnd => {   // aparelho fictício: horas sempre diferentes, como toques de verdade
  const n = k => Math.floor(rnd() * k), ts = () => T0 + n(1e12), alguns = (l, f) => Object.fromEntries(l.filter(() => rnd() < 0.5).map(k => [k, f()]));
  return R.limpar({ sort: alguns(IDS.slice(0, 8), () => ({ n: 1 + n(4), ts: ts() })), atual: rnd() < 0.2 ? { t: "", ts: 0 } : { t: IDS[n(8)], ts: ts() },
    feitas: [0, 1, 2, 3, 4, 5].filter(() => rnd() < 0.5).map(i => Object.assign({ t: IDS[i], ts: T0 + i }, rnd() < 0.3 ? { ap: 1 } : {})),
    lidas: alguns(D.red.slice(0, 5).map(e => e.id), () => { const p = n(4); return Object.assign({ p, mx: p + n(4 - p), ts: ts() }, rnd() < 0.4 ? { fim: ts() } : {}); }) });
};
test("mesclar: dá o mesmo nos dois sentidos, em qualquer ordem de aparelhos, e repetir não muda (300 casos)", () => {
  const rnd = acaso(23);
  for (let i = 0; i < 300; i++) {
    const a = congela(sorteiaEstado(rnd)), b = congela(sorteiaEstado(rnd)), c = congela(sorteiaEstado(rnd)), m = R.mesclar(a, b);
    assert.deepEqual(R.mesclar(b, a), m, "caso " + i); assert.deepEqual(R.mesclar(m, a), m); assert.deepEqual(R.mesclar(b, m), m); assert.deepEqual(R.mesclar(a, a), a); assert.deepEqual(R.limpar(m), m);
    assert.deepEqual(R.mesclar(R.mesclar(a, b), c), R.mesclar(a, R.mesclar(b, c)), "três aparelhos, caso " + i);
    for (const x of [a, b]) {
      for (const k in x.sort) assert.ok(m.sort[k].n >= x.sort[k].n && m.sort[k].ts >= x.sort[k].ts);
      for (const f of x.feitas) { const g = m.feitas.filter(z => z.t === f.t && z.ts === f.ts); assert.equal(g.length, 1); assert.ok(!f.ap || g[0].ap, "apagada voltou"); }
      for (const k in x.lidas) { const l = m.lidas[k]; assert.ok(l.mx >= x.lidas[k].mx && l.ts >= x.lidas[k].ts && (!x.lidas[k].fim || l.fim >= x.lidas[k].fim)); if (l.ts === x.lidas[k].ts) assert.equal(l.p, x.lidas[k].p, "ponto mais recente"); }
    }
  }
});
test("mesclar: apagada continua apagada mesmo com o outro aparelho atrasado; aparelho sem o campo não tira nada", () => {
  const a = R.escreveu(R.escolher({}, "r2020", T0), T0 + 10), b = R.desfazer(a, "r2020", T0 + 10);
  for (const m of [R.mesclar(a, b), R.mesclar(b, a), R.mesclar(R.mesclar(a, b), a)]) { assert.deepEqual(m.feitas, [{ t: "r2020", ts: T0 + 10, ap: 1 }]); assert.equal(R.feitaAtual(m), null); }
  for (const v of [undefined, null, {}]) { assert.deepEqual(R.mesclar(CHEIO(), v), CHEIO()); assert.deepEqual(R.mesclar(v, CHEIO()), CHEIO()); }
});
test("mesclar: leitura abre onde parou por último, sem perder até onde chegou, o fim nem campo desconhecido", () => {
  const a = { lidas: { stela: { p: 3, mx: 3, ts: T0, fim: T0 - 1, so: "a" } } }, b = { lidas: { stela: { p: 1, mx: 2, ts: T0 + 9 } }, campoNovo: 1 };
  for (const m of [R.mesclar(a, b), R.mesclar(b, a)]) { assert.deepEqual(m.lidas.stela, { p: 1, mx: 3, ts: T0 + 9, fim: T0 - 1, so: "a" }); assert.equal(m.campoNovo, 1); }
  assert.equal(R.mesclar({ atual: { t: "r2019", ts: 5 } }, { atual: { t: "r2020", ts: 6 } }).atual.t, "r2020"); assert.equal(R.mesclar({ atual: { t: "r2019", ts: 7 } }, { atual: { t: "r2020", ts: 6 } }).atual.t, "r2019");
});
test("nenhuma função altera o estado que recebe", () => {
  const x = congela(CHEIO()), y = congela({ sort: { r2026: { n: 1, ts: 1 } }, lidas: { stela: { p: 0, mx: 1, ts: T0 + 999 } }, feitas: [{ t: "p2010", ts: T0 + 200 }] });
  R.limpar(x); R.mesclar(x, y); R.mesclar(y, x); R.sortear(x, T0); R.escolher(x, "r2026", T0); R.escreveu(R.escolher(x, "r2026", T0 + 999), T0 + 1000); R.escreveu(x, T0 + 1000); R.desfazer(x, "r2026", T0 + 100); R.feitas(x); R.feitaAtual(x); R.restam(x);
  assert.deepEqual(x, CHEIO());   // congelado: qualquer escrita também teria dado erro
});

/* ---------- dossiê ---------- */
test("dossiê: 12 redações, cada uma com quatro parágrafos, cinco comentários da banca, tema, cartilha e repertório que existem", () => {
  assert.equal(D.red.length, 12); assert.ok(unicos(D.red.map(e => e.id)) && unicos(D.red.map(e => e.nome)) && unicos(D.red.map(e => e.txt[0])));
  for (const e of D.red) {
    assert.match(e.id, /^[a-z-]+$/); assert.equal(e.txt.length, 4, e.id); assert.equal(e.par.length, 4, e.id); assert.equal(e.banca.length, 5, e.id); for (const x of [...e.txt, ...e.banca, e.por, e.nome]) assert.ok(typeof x === "string" && x.trim() === x && x, e.id);
    const t = R.tema(e.tema); assert.ok(t && t.ano === e.ano && t.ap === "Aplicação regular", e.id + ": tema");
    const u = new URL(D.cart[e.cart]); assert.equal(u.origin + "/", INEP); assert.match(u.pathname, /\.pdf$/); assert.ok(u.pathname.includes(e.cart), "o link é o da cartilha " + e.cart); assert.ok(+e.cart > e.ano && Number.isInteger(e.pag) && e.pag > 0, e.id);
    assert.ok(e.rep.length && unicos(e.rep) && e.copie.length && e.evite.length, e.id); for (const c of e.rep) assert.ok(TRILHA.has(c), `${e.id}: ${c}`);
  }
});
test("dossiê: todo trecho citado é cópia literal do parágrafo dele, e os cinco elementos estão na conclusão", () => {
  let n = 0;
  for (const e of D.red) {
    e.par.forEach((p, i) => { assert.ok(p.f && p.n.length, `${e.id}, parágrafo ${i + 1}`); for (const [q, obs] of p.n) { n++; assert.ok(q.length > 3 && e.txt[i].includes(q), `${e.id}, parágrafo ${i + 1}: ${q}`); assert.ok(obs && obs.trim()); } });
    assert.deepEqual(Object.keys(e.c5).sort(), ["acao", "agente", "detalhe", "efeito", "meio"], e.id); for (const k in e.c5) assert.ok(e.c5[k].length > 3 && e.txt[3].includes(e.c5[k]), `${e.id}, ${k}: ${e.c5[k]}`);
  }
  assert.ok(n >= 12 * 4, "trechos: " + n);
});
test("dossiê: o que as redações têm em comum bate com uma contagem independente", () => {
  const palavras = D.red.map(e => { let n = 0; for (const p of e.txt) for (const w of p.split(/\s/)) if (w) n++; return n; });
  D.red.forEach((e, i) => assert.equal(e.n, palavras[i], "palavras de " + e.id));
  const c = { total: 0, par4: 0, duas: 0, abre: 0, prop2: 0, prop1: 0, volta: 0, desvios: 0, ademais: 0, portanto: 0 }; let soma = 0;
  for (const e of D.red) {
    c.total++; if (e.txt.length === 4) c.par4++; if (e.d.duas === 1) c.duas++; if (e.d.abre === 1) c.abre++; if (e.d.agentes === 2) c.prop2++; else c.prop1++; if (e.d.volta === 1) c.volta++;
    if (!/^Nenhum/.test(e.banca[0])) c.desvios++;   // pelo comentário da banca, e não pela marca
    if (e.txt[2].startsWith("Ademais")) c.ademais++; if (e.txt[3].startsWith("Portanto")) c.portanto++;
  }
  for (const n of palavras) soma += n; palavras.sort((a, b) => a - b);
  assert.deepEqual(R.comum(D.red), Object.assign(c, { min: palavras[0], max: palavras[11], media: Math.round(soma / 120) * 10 }));
  assert.equal(R.comum(D.red).prop1 + R.comum(D.red).prop2, 12);
});
test("como a nota é dada: cinco competências, cada uma com os seis níveis, o que zera e a lista de conferir", () => {
  const N = D.nota; assert.deepEqual(N.comp.map(c => c.n), ["1", "2", "3", "4", "5"]); assert.equal(N.como.length, 2); assert.ok(new URL(N.fonte.url).href.startsWith(INEP) && N.fonte.t);
  for (const c of N.comp) { assert.deepEqual(c.nv.map(x => x[0]), [200, 160, 120, 80, 40, 0], c.t); assert.ok(c.t && c.olha && c.chega.length && c.nv.every(x => x[1])); }
  assert.ok(N.zero.length && N.antes.length && N.bolso);
});

/* ---------- arquivos gerados ---------- */
const linha = (txt, ini) => { const l = txt.split("\n").filter(x => x.startsWith(ini)); assert.equal(l.length, 1, `uma linha "${ini}"`); return JSON.parse(l[0].slice(ini.length).replace(/;$/, "")); };
test("gerado: dossie.js, índice do index.html e sw.js batem com o redacao.json, com o mesmo ?v=", () => {
  const js = ler("redacao/dossie.js"), j = { window: {} }; vm.runInNewContext(js, j); assert.deepEqual(copia(j.window), { RED_DADOS: D }, "rode o build.py"); assert.deepEqual(fs.readdirSync(path.join(RAIZ, "redacao")), ["dossie.js"]);
  const arq = "redacao/dossie.js?v=" + sha8(fs.readFileSync(path.join(RAIZ, "redacao/dossie.js"))), html = ler("index.html"), sw = ler("sw.js");
  assert.deepEqual(linha(html, "const REDI="), { arq, l: D.red.map(({ id, nome, ano, por }) => ({ id, nome, ano, por })) }); assert.deepEqual(linha(sw, "const REDACAO="), [arq]);
  assert.match(sw.split("\n")[0], /'redacao-logica\.js'/, "a lógica está na lista fixa do modo offline"); assert.match(html, /<script src="redacao-logica\.js"><\/script>/);
});
test("gerado: o index.html não carrega o texto das redações, só o índice", () => {
  const html = ler("index.html"), js = ler("redacao/dossie.js"), dentro = (h, s) => h.includes(s) || h.includes(JSON.stringify(s).slice(1, -1));
  for (const e of D.red) for (const x of [...e.txt.flatMap(p => [p.slice(0, 50), p.slice(-50)]), ...e.copie, ...e.par.flatMap(p => p.n.map(q => q[1]))].filter(x => x.length > 30)) { assert.ok(dentro(js, x), "não achou nem no dossiê: " + x); assert.ok(!dentro(html, x), `${e.id} no index.html: ${x}`); }
});
