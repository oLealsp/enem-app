// Avisos do ATLAS: o que conta como "já feito hoje" (dados fictícios). Só horários locais, para passar em qualquer fuso.
const test = require("node:test");
const assert = require("node:assert/strict");
const A = require("../avisos.js");

const D = "2026-12-23", ONTEM = "2026-12-22";                                  // quarta e terça
const ms = (h, m, dia) => new Date(2026, 11, dia || 23, h, m || 0).getTime();  // dezembro de 2026, hora do aparelho
const AGORA = ms(21, 0);
const f = (dados, agora) => A.feitos(dados, agora || AGORA);
const hub = (...habits) => ({ habits });
const h = (id, n, v, o) => Object.assign({ id, n, log: v === undefined ? {} : { [D]: v } }, o);

test("sem dados ou com dados estragados não quebra e não dá nada por feito", () => {
  for (const x of [undefined, null, {}, "x", 5, [], { hub: null, dieta: null, treino: null, ingles: null, trilha: null }, { hub: "x", dieta: 1, treino: "x", ingles: [], trilha: true },
    { hub: { habits: [null, {}, { n: 3 }], avisos: { l: [null, {}] } }, dieta: { dias: { [D]: null }, cfg: { refeicoes: [null, {}] } }, treino: { sessions: { 1: null } }, ingles: { days: { [D]: null } }, trilha: { hoje: null } },
    { hub: { habits: {}, avisos: null }, dieta: { dias: null, cfg: null }, treino: { sessions: null }, ingles: { days: null }, trilha: { hoje: { d: D, b: "x" } } },
    { dieta: { dias: { [D]: { itens: [null, {}, { r: "outra" }] } } } }]) assert.deepEqual(f(x), [], JSON.stringify(x));
});

test("um app com dados estragados não esconde o que foi feito nos outros", () => {
  assert.deepEqual(f({ hub: "x", dieta: { dias: { [D]: { itens: [{ r: "almoco" }] } } }, treino: null }), ["almoco"]);
});

test("hábito achado pelo nome: cama ou quarto, leitura, estudo, inglês e treino", () => {
  const casos = { cama: ["Arrumar a cama", "Arrumar o quarto"], leitura: ["Leitura", "Ler 10 folhas", "Livro da vez"], estudo: ["ENEM", "Estudar"], ingles: ["Inglês", "ingles"], treino: ["Boxe", "Treino", "Musculação"] };
  for (const id of Object.keys(casos)) for (const n of casos[id]) {
    assert.equal(A.habitoDe(hub(h("h1", n)), id)?.id, "h1", id + ": " + n);
    assert.deepEqual(f({ hub: hub(h("h1", n, 1)) }), [id], n + " marcado hoje");
  }
  assert.equal(A.habitoDe(hub(h("h1", "Beber água"), h("h2", "Camarão na sexta")), "cama"), null, "não confunde com pedaço de palavra");
  assert.equal(A.habitoDe(hub(h("h1", "Almoço")), "almoco"), null, "refeição não tem hábito");
  for (const x of [null, undefined, {}, "x", { habits: "x" }]) assert.equal(A.habitoDe(x, "cama"), null);
});

test("hábito escolhido na tela Avisos vale mais que o nome; se sumiu ou foi arquivado, volta para o nome", () => {
  const H = (escolhido, extra) => ({ habits: [h("a", "Arrumar a cama"), h("b", "Primeira vitória", 1, extra)], avisos: { l: [{ id: "cama", hab: escolhido }] } });
  assert.equal(A.habitoDe(H("b"), "cama").id, "b");
  assert.deepEqual(f({ hub: H("b") }), ["cama"], "vale a marcação do escolhido");
  assert.equal(A.habitoDe(H(""), "cama").id, "a");
  assert.equal(A.habitoDe(H("sumiu"), "cama").id, "a");
  assert.equal(A.habitoDe(H("b", { arch: true }), "cama").id, "a");
  assert.deepEqual(f({ hub: H("b", { arch: true }) }), []);
});

test("hábito arquivado não conta", () => {
  assert.equal(A.habitoDe(hub(h("a", "Leitura", 1, { arch: true })), "leitura"), null);
  assert.deepEqual(f({ hub: hub(h("a", "Leitura", 1, { arch: true })) }), []);
  assert.equal(A.habitoDe(hub(h("a", "Leitura", 1, { arch: true }), h("b", "Ler")), "leitura").id, "b");
});

test("pulado de propósito (-1) cala o aviso; zero, vazio ou só ontem não", () => {
  assert.deepEqual(f({ hub: hub(h("a", "Leitura", -1)) }), ["leitura"]);
  assert.deepEqual(f({ hub: hub(h("a", "Leitura", 12)) }), ["leitura"]);
  assert.deepEqual(f({ hub: hub(h("a", "Leitura", 0)) }), []);
  assert.deepEqual(f({ hub: hub(h("a", "Leitura")) }), []);
  assert.deepEqual(f({ hub: hub({ id: "a", n: "Leitura" }) }), [], "sem log");
  assert.deepEqual(f({ hub: hub({ id: "a", n: "Leitura", log: { [ONTEM]: 1 } }) }), []);
});

test("Dieta: refeição com algo anotado hoje conta; a de ontem não", () => {
  const dieta = { dias: { [D]: { itens: [{ r: "cafe" }, { r: "cafe" }, { r: "lanche-m" }] }, [ONTEM]: { itens: [{ r: "jantar" }] } } };
  assert.deepEqual(f({ dieta }), ["cafe", "lanche-m"]);
  assert.deepEqual(f({ dieta: { dias: { [D]: { itens: A.REFEICOES.map(r => ({ r })) } } } }), A.REFEICOES.slice().sort(), "as seis refeições");
});

test("Dieta: refeição desligada no app não gera lembrete", () => {
  const dieta = { cfg: { refeicoes: [{ id: "ceia", on: false }, { id: "almoco", on: true }, { id: "jantar" }] } };
  assert.equal(A.refeicaoDesligada(dieta, "ceia"), true);
  for (const r of ["almoco", "jantar", "cafe"]) assert.equal(A.refeicaoDesligada(dieta, r), false, r);
  for (const x of [null, undefined, {}, "x", { cfg: null }, { cfg: {} }]) assert.equal(A.refeicaoDesligada(x, "ceia"), false);
  assert.deepEqual(f({ dieta }), ["ceia"]);
});

test("os ids das refeições são os mesmos da Dieta e dos avisos do ATLAS", () => {
  const T = require("../../apps/dieta/logica.js"), L = require("../../apps/hub/logica.js");
  const daDieta = T.padrao().cfg.refeicoes.map(r => r.id);
  assert.deepEqual(A.REFEICOES.slice().sort(), daDieta.slice().sort());
  assert.deepEqual(L.AVISOS_DEF.filter(a => a.app === "dieta").map(a => a.id).sort(), A.REFEICOES.slice().sort());
});

test("Treino: completa ou parcial mexida hoje conta; não feito, de ontem ou sem hora, não", () => {
  const t = s => f({ treino: { sessions: { 7: s } } });
  for (const status of ["completa", "parcial"]) {
    assert.deepEqual(t({ status, u: ms(20, 40) }), ["treino"], status + " hoje");
    assert.deepEqual(t({ status, u: ms(0, 0) }), ["treino"], status + " no primeiro minuto do dia");
    assert.deepEqual(t({ status, u: ms(23, 59, 22) }), [], status + " ontem às 23h59");
    assert.deepEqual(t({ status }), [], status + " sem u (formato antigo)");
  }
  for (const status of ["nao", "", undefined]) assert.deepEqual(t({ status, u: ms(20) }), [], String(status));
  assert.deepEqual(f({ treino: { sessions: { 6: { status: "completa", u: ms(20, 0, 22) }, 7: { status: "parcial", u: ms(20) } } } }), ["treino"], "um de ontem e um de hoje");
});

test("Inglês: sessão feita ou 10 minutos somando app (segundos), Duolingo e Gemini (minutos)", () => {
  const i = (x, dia) => f({ ingles: { days: { [dia || D]: x } } });
  assert.deepEqual(i({ done: true }), ["ingles"]);
  assert.deepEqual(i({ app: 600 }), ["ingles"]);
  assert.deepEqual(i({ app: 599 }), []);
  assert.deepEqual(i({ app: 240, duo: 3, gem: 3 }), ["ingles"]);
  assert.deepEqual(i({ app: 0, duo: 9, gem: 0, done: false }), []);
  assert.deepEqual(i({ duo: 10 }), ["ingles"]);
  assert.deepEqual(i({ done: true }, ONTEM), []);
});

test("Trilha: um bloco é o estudo; dois, ou um que termina das 18h em diante, também o complementar", () => {
  const t = (b, d) => f({ trilha: { hoje: { d: d || D, b } } });
  assert.deepEqual(t([]), []);
  assert.deepEqual(t([[ms(7, 30), ms(8, 30)]]), ["estudo"]);
  assert.deepEqual(t([[ms(7, 30), ms(8, 30)], [ms(12), ms(12, 20)]]), ["complementar", "estudo"]);
  assert.deepEqual(t([[ms(17), ms(17, 59)]]), ["estudo"], "terminou 17h59");
  assert.deepEqual(t([[ms(17), ms(18)]]), ["complementar", "estudo"], "terminou 18h");
  assert.deepEqual(t([[ms(21), ms(21, 40)]]), ["complementar", "estudo"]);
});

test("Trilha: resumo de ontem ou do formato antigo (sem hoje) não conta", () => {
  assert.deepEqual(f({ trilha: { hoje: { d: ONTEM, b: [[ms(7, 0, 22), ms(8, 0, 22)], [ms(21, 0, 22), ms(22, 0, 22)]] } } }), []);
  assert.deepEqual(f({ trilha: { v: 1, em: AGORA, sims: 2, areas: {}, disc: {} } }), []);
});

test("vira o dia à meia-noite do aparelho, inclusive no Ano-Novo", () => {
  const ing = { days: { "2026-12-31": { done: true } } };
  assert.deepEqual(A.feitos({ ingles: ing }, new Date(2026, 11, 31, 23, 59).getTime()), ["ingles"]);
  assert.deepEqual(A.feitos({ ingles: ing }, new Date(2027, 0, 1, 0, 0).getTime()), []);
});

test("tudo junto sai em ordem, sem repetir, e não muda os dados", () => {
  const dados = { hub: hub(h("a", "Arrumar a cama", 1), h("b", "Treino", 1), h("c", "Inglês", 1)), dieta: { dias: { [D]: { itens: [{ r: "almoco" }] } } },
    treino: { sessions: { 1: { status: "completa", u: ms(20) } } }, ingles: { days: { [D]: { done: true } } }, trilha: { hoje: { d: D, b: [[ms(7), ms(8)]] } } };
  const antes = JSON.stringify(dados);
  assert.deepEqual(f(dados), ["almoco", "cama", "estudo", "ingles", "treino"]);
  assert.equal(JSON.stringify(dados), antes);
});

/* ---------- ciclo de estudo (30/12/2026): os avisos de estudo dizem a matéria da vez ---------- */
const PAC = () => [{ id: "cama", m: 420, dias: [1], tit: "Bom dia", txts: ["a", "b"], url: "u" }, { id: "estudo", m: 480, dias: [1, 2], tit: "Hora do estudo", txts: ["Senta e abre a Trilha.", "x"], url: "e" }, { id: "complementar", m: 1080, dias: [2], tit: "Complementar", txts: ["Mais um pouco."], url: "e" }];
const cic = ciclo => ({ ciclo });

test("comCiclo: Matemática, disciplina de Natureza e Redação sem conteúdo", () => {
  const t = c => { const p = A.comCiclo(PAC(), cic(c)); return [p[1].tit, p[1].txts, p[2].tit, p[2].txts]; };
  assert.deepEqual(t({ a: "MT", n: "Matemática", c: "Razão e proporção", et: "aula completa" }), ["A vez é de Matemática", ["Razão e proporção. Agora: aula completa."], "Mais um bloco: Matemática", ["Razão e proporção. Agora: aula completa."]]);
  assert.deepEqual(t({ a: "MT", n: "Frações" }), ["A vez é de Matemática", ["Frações."], "Mais um bloco: Matemática", ["Frações."]], "conteúdo que vem em n");
  assert.deepEqual(t({ a: "CN", n: "Química", c: "Estequiometria", et: "questões" }).slice(0, 2), ["A vez é de Química", ["Estequiometria. Agora: questões."]]);
  assert.deepEqual(t({ a: "RD", n: "Redação", et: "sortear um tema" }).slice(0, 2), ["A vez é de Redação", ["Sortear um tema."]]);
  assert.deepEqual(t({ a: "RD", n: "Redação" }), ["A vez é de Redação", ["Senta e abre a Trilha."], "Mais um bloco: Redação", ["Mais um pouco."]], "sem etapa, fica o texto comum");
});

test("comCiclo: sem roda ou com a roda quebrada ficam os textos comuns", () => {
  for (const x of [undefined, null, {}, "x", cic(null), cic("x"), cic([]), cic({}), cic({ a: "XX", n: "Outra" }), cic({ n: "Química", c: "Mol" })]) assert.deepEqual(A.comCiclo(PAC(), x), PAC(), JSON.stringify(x));
  for (const c of [{ a: "CH", n: 5, c: {}, et: [] }, { a: "CH", n: null, c: null, et: null }]) { const p = A.comCiclo(PAC(), cic(c)); assert.equal(p[1].tit, "A vez é de Humanas"); assert.deepEqual(p[1].txts, ["Senta e abre a Trilha."]); }
});

test("comCiclo: só muda título e texto do estudo; os outros avisos e o pacote original ficam iguais", () => {
  const p = PAC(), r = A.comCiclo(p, cic({ a: "LC", n: "Literatura", c: "Modernismo", et: "resumo" }));
  assert.deepEqual(p, PAC(), "original intacto"); assert.deepEqual(r[0], PAC()[0]); assert.equal(r.length, 3);
  for (const i of [1, 2]) for (const k of ["id", "m", "dias", "url"]) assert.deepEqual(r[i][k], PAC()[i][k], k);
});

test("comCiclo: com nomes enormes, título e texto cabem no servidor de avisos (80 e 200) sem serem cortados lá", () => {
  const g = "Palavra ".repeat(60); for (const a of ["MT", "CN", "CH", "LC", "RD"]) for (const c of [{ a, n: g, c: g + "x", et: g }, { a, n: g, et: g }, { a, n: "Química", c: g, et: g }, { a, et: g }])
    for (const v of A.comCiclo(PAC(), cic(c)).slice(1)) { assert.ok(v.tit.length <= 80, v.tit.length + ""); assert.ok(v.txts.length === 1 && v.txts[0].length > 0 && v.txts[0].length <= 200, v.txts[0].length + ""); }
});

/* a parte de navegador roda aqui com localStorage e fetch de mentira */
function navegador(guarda, responde) {
  const g = Object.assign({}, guarda), ped = [], src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../avisos.js"), "utf8");
  const janela = {}, ctx = { window: janela, console, addEventListener() { }, document: { addEventListener() { } }, setTimeout() { }, setInterval() { },
    localStorage: { getItem: k => (k in g ? g[k] : null), setItem: (k, v) => { g[k] = String(v); }, removeItem: k => { delete g[k]; } },
    fetch: async (u, o) => { ped.push(JSON.parse(o.body)); return responde ? responde(ped.length) : { ok: true, json: async () => ({ ok: true }) }; } };
  require("node:vm").runInNewContext(src, ctx);
  return { A: janela.AtlasAvisos, g, ped, roda: c => { g["atlas:trilha:resumo"] = JSON.stringify({ v: 1, ciclo: c }); } };
}
const LIG = on => ({ "atlas:avisos": JSON.stringify({ url: "https://avisos.exemplo/", senha: "s", id: "cel", on }) });
const MAT = { a: "MT", n: "Matemática", c: "Razão", et: "aula" }, NAT = { a: "CN", n: "Química", c: "Mol", et: "aula" };

test("contarCiclo: só reenvia quando a vez muda, com os horários e a data do pacote guardado", async () => {
  const n = navegador(LIG(true)); n.roda(MAT); n.A.guardaPacote({ u: 7, fuso: "America/Sao_Paulo", avisos: PAC() });
  await n.A.contarCiclo(); assert.equal(n.ped.length, 0, "a vez é a mesma do pacote");
  n.roda(NAT); await Promise.all([n.A.contarCiclo(), n.A.contarCiclo()]); assert.equal(n.ped.length, 1, "mudou: um envio só, mesmo chamado duas vezes");
  const p = n.ped[0]; assert.deepEqual([p.acao, p.u, p.fuso, p.avisos.length, p.avisos[1].tit, p.avisos[1].m], ["config", 7, "America/Sao_Paulo", 3, "A vez é de Química", 480]);
  await n.A.contarCiclo(); assert.equal(n.ped.length, 1, "já enviado"); assert.deepEqual(JSON.parse(n.g["atlas:avisos:pac"]).avisos, PAC(), "o pacote guardado continua com os textos comuns");
  n.roda(Object.assign({}, NAT, { et: "questões" })); await n.A.contarCiclo(); assert.equal(n.ped.length, 2, "etapa nova também conta");
  n.roda(null); await n.A.contarCiclo(); assert.equal(n.ped.length, 3); assert.equal(n.ped[2].avisos[1].tit, "Hora do estudo", "roda desligada volta aos textos comuns");
});

test("contarCiclo: sem internet tenta de novo na próxima volta", async () => {
  let cai = true; const n = navegador(LIG(true), () => { if (cai) throw new Error("sem rede"); return { ok: true, json: async () => ({ ok: true }) }; });
  n.roda(MAT); n.A.guardaPacote({ u: 1, fuso: "x", avisos: PAC() }); n.roda(NAT); await n.A.contarCiclo(); cai = false; await n.A.contarCiclo(); await n.A.contarCiclo(); assert.equal(n.ped.length, 2, "uma falha, um envio certo e mais nada");
});

test("contarCiclo: com avisos desligados, sem ligação ou sem pacote, nada sai do aparelho", async () => {
  for (const g of [LIG(false), {}, { "atlas:avisos": "x" }]) { const n = navegador(g); n.roda(MAT); n.A.guardaPacote({ u: 1, fuso: "x", avisos: PAC() }); n.roda(NAT); await n.A.contarCiclo(); assert.equal(n.ped.length, 0); }
  for (const pac of [null, "x", "{}", '{"avisos":"x"}']) { const n = navegador(Object.assign(LIG(true), pac ? { "atlas:avisos:pac": pac } : {})); n.roda(NAT); await n.A.contarCiclo(); assert.equal(n.ped.length, 0, String(pac)); }
});
