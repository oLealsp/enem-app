// Testes da sincronização compartilhada (sem rede: o fetch é simulado).
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../sync.js");

test("base64 preserva acentos e textos grandes", () => {
  const t = JSON.stringify({ t: "Revisão — ação, coração ✓", n: "x".repeat(100000) });
  assert.equal(S.deBase64(S.paraBase64(t)), t);
  assert.equal(S.deBase64("eyJh\nIjoxfQ=="), '{"a":1}', "ignora quebras de linha do GitHub");
});

test("reconhece chave do GitHub", () => {
  assert.ok(S.tokenValido("github_pat_" + "a".repeat(30)));
  assert.ok(!S.tokenValido("senha123"));
});

function simular(respostas) {
  const pedidos = [];
  S.fetch = async (u, o) => { pedidos.push({ u, o }); const r = respostas.shift(); return { ok: r.status < 300, status: r.status, json: async () => r.json }; };
  return pedidos;
}

test("ler: devolve dados e sha; null quando o arquivo ainda não existe", async () => {
  simular([{ status: 200, json: { sha: "abc", content: S.paraBase64('{"v":3}') } }]);
  assert.deepEqual(await S.ler("atlas/hub.json"), { sha: "abc", dados: { v: 3 } });
  simular([{ status: 404 }, { status: 200 }]);
  assert.equal(await S.ler("atlas/hub.json"), null);
  simular([{ status: 404 }, { status: 404 }]);
  await assert.rejects(S.ler("atlas/hub.json"), /não tem acesso/);
});

test("gravar: manda o sha anterior e avisa conflito", async () => {
  const p = simular([{ status: 200, json: { content: { sha: "novo" } } }]);
  assert.equal(await S.gravar("atlas/hub.json", { v: 3 }, "velho"), "novo");
  const body = JSON.parse(p[0].o.body);
  assert.equal(body.sha, "velho");
  assert.equal(p[0].o.method, "PUT");
  assert.ok(p[0].u.endsWith("/contents/atlas/hub.json"));
  simular([{ status: 409 }]);
  await assert.rejects(S.gravar("atlas/hub.json", {}, "x"), e => e.conflito === true);
});

test("decidir: mesma regra do ATLAS", () => {
  assert.equal(S.decidir({ shaRemoto: null }), "enviar");
  assert.equal(S.decidir({ shaRemoto: "a", shaVisto: "a", localAtualizado: 5, base: 5 }), "nada");
  assert.equal(S.decidir({ shaRemoto: "b", shaVisto: "a", localAtualizado: 5, base: 5 }), "baixar");
  assert.equal(S.decidir({ shaRemoto: "a", shaVisto: "a", localAtualizado: 9, base: 5 }), "enviar");
  assert.equal(S.decidir({ shaRemoto: "b", shaVisto: "a", localAtualizado: 9, base: 5 }), "mesclar");
});

function memoria() { const m = {}; global.localStorage = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; return m; }
const arquivo = (dados, sha) => ({ status: 200, json: { sha, content: S.paraBase64(JSON.stringify(dados)) } });

test("sincronizarArquivo: cria, baixa, junta e tenta de novo quando o arquivo muda no meio", async () => {
  const m = memoria(); let estado = { atualizado: 10, n: 1 }; const aplicados = [];
  const cfg = { arquivo: "atlas/x.json", chaveMeta: "x:sync", estado: () => estado, limpar: d => d, mesclar: (a, b) => ({ atualizado: Math.max(a.atualizado, b.atualizado), n: a.n + b.n }), aplicar: (d, c) => { estado = d; aplicados.push(c); } };
  // 1. arquivo não existe: envia
  simular([{ status: 404 }, { status: 200 }, { status: 201, json: { content: { sha: "s1" } } }]);
  assert.equal(await S.sincronizarArquivo(cfg), "enviou");
  assert.deepEqual(JSON.parse(m["x:sync"]), { sha: "s1", base: 10 });
  // 2. outro aparelho mudou: baixa
  simular([arquivo({ atualizado: 20, n: 7 }, "s2")]);
  assert.equal(await S.sincronizarArquivo(cfg), "baixou");
  assert.equal(estado.n, 7);
  // 3. os dois mudaram: junta; na primeira gravação o arquivo mudou de novo (409), na segunda dá certo
  estado = { atualizado: 30, n: 1 };
  simular([arquivo({ atualizado: 25, n: 2 }, "s3"), { status: 409 }, arquivo({ atualizado: 26, n: 3 }, "s4"), { status: 201, json: { content: { sha: "s5" } } }]);
  assert.equal(await S.sincronizarArquivo(cfg), "mesclou");
  assert.equal(estado.n, 4);
  assert.deepEqual(aplicados, ["baixou", "mesclou"]);
  delete global.localStorage;
});

test("sincronizarArquivo: mudança feita enquanto o envio está no ar não se perde (bug de 05/12/2026)", async () => {
  const m = memoria(); let estado = { atualizado: 10, n: 1 }; const enviados = [];
  const cfg = { arquivo: "atlas/x.json", chaveMeta: "x:sync", estado: () => estado, limpar: d => d,
    mesclar: (a, b) => (a.atualizado >= b.atualizado ? a : b), aplicar: d => { estado = d; } };
  const put = (sha, depois) => ({ status: 201, json: { content: { sha } }, depois });
  const respostas = [];
  S.fetch = async (u, o) => { const r = respostas.shift(); if (o && o.method === "PUT") enviados.push(JSON.parse(S.deBase64(JSON.parse(o.body).content))); if (r.depois) r.depois(); return { ok: r.status < 300, status: r.status, json: async () => r.json }; };
  // 1. envio simples; durante o PUT a pessoa muda o estado (objeto vivo, como nos apps)
  respostas.push({ status: 404 }, { status: 200 }, put("s1", () => { estado.n = 2; estado.atualizado = 20; }),
    arquivo({ atualizado: 10, n: 1 }, "s1"), put("s2"));
  assert.equal(await S.sincronizarArquivo(cfg), "enviou");
  assert.deepEqual(enviados.map(e => e.n), [1, 2], "a mudança feita no meio vai na volta seguinte");
  assert.deepEqual(JSON.parse(m["x:sync"]), { sha: "s2", base: 20 });
  // 2. junção; durante o PUT a pessoa muda de novo: a junção não pode apagar a mudança local
  enviados.length = 0; estado = { atualizado: 30, n: 3 };
  respostas.push(arquivo({ atualizado: 25, n: 9 }, "s3"), put("s4", () => { estado = { atualizado: 40, n: 4 }; }),
    arquivo({ atualizado: 30, n: 3 }, "s4"), put("s5"));
  assert.equal(await S.sincronizarArquivo(cfg), "mesclou");
  assert.equal(estado.n, 4, "a mudança local feita durante o envio continua no aparelho");
  assert.deepEqual(enviados.map(e => e.n), [3, 4], "e chega ao repositório");
  delete global.localStorage;
});
