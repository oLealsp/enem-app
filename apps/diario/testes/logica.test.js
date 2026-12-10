// Testes da lógica do Diário (dados fictícios). Rodar na raiz do repositório: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");
const cr = globalThis.crypto;

test("datas: por extenso, grade do mês começa no domingo", () => {
  assert.equal(L.porExtenso("2026-12-10"), "quinta, 10 de dezembro");
  const g = L.gradeMes("2026-12"); assert.equal(g.length % 7, 0); assert.equal(g[2], "2026-12-01"); assert.equal(g[0], "");
  assert.equal(L.somaDias("2026-12-31", 1), "2027-01-01"); assert.equal(L.nomeMes("2026-12"), "Dezembro de 2026");
});

test("palavras, etiquetas e ligações [[...]] entre páginas", () => {
  assert.equal(L.palavras("Hoje fui ao rio, e o rio-mar estava d'água."), 9);
  assert.equal(L.palavras(""), 0);
  assert.deepEqual(L.lerTags("ideias, #Voo, voo , redação"), ["ideias", "Voo", "redação"]);
  const P = [{ id: "a", t: "Máquina de voar", txt: "Asas como as do [[Morcego]] e [[Pássaros]]. [[morcego]]", tags: [], margem: [] },
    { id: "b", t: "Morcego", txt: "ver [[Maquina de voar]]", tags: ["bichos"], margem: [{ t: "olhar à noite" }] }];
  const l = L.ligacoes(P, "a");
  assert.deepEqual(l.vai, [{ n: "Morcego", id: "b" }, { n: "Pássaros", id: "" }], "liga sem repetir; página que ainda não existe fica sem id");
  assert.deepEqual(l.vem, [{ n: "Morcego", id: "b" }], "acento e maiúscula não importam");
});

test("busca no título, texto, etiquetas e margem, sem acento; fixadas primeiro", () => {
  const P = [{ id: "a", t: "Água", txt: "", tags: ["rio"], margem: [], fixa: false, editada: 5 }, { id: "b", t: "Voo", txt: "agua do mar", tags: [], margem: [], fixa: true, editada: 1 },
    { id: "c", t: "Luz", txt: "", tags: [], margem: [{ t: "sombra na água" }], fixa: false, editada: 9 }];
  assert.deepEqual(L.buscar(P, "AGUA").map(p => p.id), ["b", "c", "a"]);
  assert.deepEqual(L.buscar(P, "", "Rio").map(p => p.id), ["a"]);
  assert.deepEqual(L.etiquetas(P), [{ t: "rio", n: 1 }]);
});

test("hábitos do ATLAS: mesma regra de feito do ATLAS; arquivados ficam de fora", () => {
  const hub = { habits: [{ id: "h1", n: "Treinar", type: "bool", log: { "2026-12-01": 1, "2026-12-02": -1 } },
    { id: "h2", n: "Ler", type: "num", target: 10, tmode: "min", log: { "2026-12-01": 12, "2026-12-02": 5 } },
    { id: "h3", n: "Celular", type: "num", target: 60, tmode: "max", log: { "2026-12-01": 30, "2026-12-02": 90 } },
    { id: "h4", n: "Velho", type: "bool", arch: true, log: {} }] };
  const hs = L.habitosDoHub(hub);
  assert.deepEqual(hs.map(h => h.n), ["Treinar", "Ler", "Celular"]);
  assert.deepEqual(hs.map(h => [L.feito(h, "2026-12-01"), L.feito(h, "2026-12-02")]), [[true, false], [true, false], [true, false]]);
  assert.deepEqual(L.habitosDoHub(null), []); assert.deepEqual(L.habitosDoHub({ habits: "x" }), []);
});

test("padrões: humor nos dias com e sem o hábito (pelo menos 3 de cada lado), sequência e resumo", () => {
  const S = L.limpar({ dias: {} }), log = {};
  for (let i = 0; i < 10; i++) { const d = L.somaDias("2026-12-10", -i); const treinou = i % 2 === 0; S.dias[d] = L.limparDia({ humor: treinou ? 5 : 3, txt: "dia " + i, emo: treinou ? ["focado"] : ["cansado"] }); if (treinou) log[d] = 1; }
  const hs = L.habitosDoHub({ habits: [{ id: "t", n: "Treinar", type: "bool", log }, { id: "x", n: "Novo", type: "bool", log: { "2026-12-10": 1 } }] });
  const r = L.humorPorHabito(S, hs, "2026-12-10", 30);
  assert.deepEqual(r[0], { id: "t", n: "Treinar", com: 5, sem: 3, nCom: 5, nSem: 4, ok: true, dif: 2 }, "o dia antes do primeiro registro do hábito não conta");
  assert.equal(r[1].ok, false, "hábito novo sem dias suficientes não compara");
  assert.equal(L.sequencia(S, "2026-12-10"), 10); assert.equal(L.sequencia(S, "2026-12-11"), 10, "hoje em branco ainda conta a sequência até ontem");
  const e = L.emocoesFrequentes(S, "2026-12-10", 30); assert.deepEqual(e, [{ e: "cansado", n: 5, humor: 3 }, { e: "focado", n: 5, humor: 5 }]);
  const re = L.resumo(S, "2026-12-10"); assert.equal(re.media30, 4); assert.equal(re.sequencia, 10); assert.equal(re.escritos, 10); assert.equal(re.palavras, 20);
});

test("limpar: dia vazio não fica guardado, lixo sai, nada válido se perde", () => {
  const x = { v: 1, atualizado: 7, trancar: 5, apagados: ["p0"],
    dias: { "2026-12-10": { humor: 4, emo: ["calmo", "grato"], txt: "Escrevi muito hoje.", bom: "Café com a família", em: 99 }, "2026-12-09": { humor: 0, emo: [], txt: "", bom: "" }, "xx": { humor: 3 } },
    paginas: [{ id: "p1", t: "Máquina de voar", txt: "Asas [[Morcego]]", tags: ["ideias"], margem: [{ id: "m1", t: "testar com papel", em: 3 }], fixa: true, criada: 1, editada: 2 }] };
  const o = L.limpar(x);
  assert.deepEqual(Object.keys(o.dias), ["2026-12-10"]);
  assert.deepEqual(o.dias["2026-12-10"], x.dias["2026-12-10"]);
  assert.deepEqual(o.paginas, x.paginas); assert.equal(o.trancar, 5); assert.deepEqual(o.apagados, ["p0"]);
  assert.deepEqual(L.limpar(JSON.parse(JSON.stringify(o))), o, "validar de novo não muda nada");
  assert.deepEqual(L.limpar({ tipo: "atlas-diario", dados: x }), o, "aceita o arquivo exportado");
  assert.equal(L.limpar({ trancar: 7 }).trancar, 1);
});

test("importar junta: dias pelo mais recente, páginas pela editada por último; apagada continua apagada", () => {
  const a = L.limpar({ dias: { "2026-12-10": { humor: 2, txt: "aqui", em: 5 }, "2026-12-08": { humor: 3, em: 1 } }, paginas: [{ id: "p1", t: "A", txt: "nova", editada: 9 }, { id: "p2", t: "B", editada: 1 }], apagados: ["p3"] });
  const b = L.limpar({ dias: { "2026-12-10": { humor: 5, txt: "lá", em: 3 }, "2026-12-07": { humor: 4, em: 1 } }, paginas: [{ id: "p1", t: "A", txt: "velha", editada: 2 }, { id: "p3", t: "C", editada: 9 }, { id: "p4", t: "D", editada: 1 }] });
  const o = L.juntar(a, b);
  assert.equal(o.dias["2026-12-10"].txt, "aqui"); assert.ok(o.dias["2026-12-07"] && o.dias["2026-12-08"]);
  assert.deepEqual(o.paginas.map(p => p.id + ":" + p.txt), ["p1:nova", "p2:", "p4:"]);
});

test("senha: só o resumo fica guardado; código de recuperação confere sem traço e sem maiúscula", async () => {
  const cod = L.novoCodigo(cr); assert.match(cod, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const cfg = await L.criarSenha(cr, "lua cheia 42", cod);
  assert.ok(L.okCfgSenha(cfg)); assert.ok(!JSON.stringify(cfg).includes("lua")); assert.ok(!JSON.stringify(cfg).includes(cod));
  assert.equal(await L.confere(cr, cfg, "lua cheia 42"), true); assert.equal(await L.confere(cr, cfg, "lua cheia 43"), false);
  assert.equal(await L.confereCodigo(cr, cfg, cod.toLowerCase().replace(/-/g, " ")), true); assert.equal(await L.confereCodigo(cr, cfg, "AAAA-BBBB-CCCC"), false);
  assert.equal(await L.confere(cr, null, "x"), false);
});
