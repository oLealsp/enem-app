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
