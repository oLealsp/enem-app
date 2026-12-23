// Servidor dos avisos (Cloudflare Worker) rodando no Node, com KV em memória e serviço de push simulado.
// O "celular" do teste decifra a mensagem como o Chrome faria; ele mesmo é conferido com o exemplo oficial da RFC 8291.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path"), { pathToFileURL } = require("url");
const fs = require("fs"), sub = globalThis.crypto.subtle, te = new TextEncoder();
const b = s => new Uint8Array(Buffer.from(s, "base64url")), u = x => Buffer.from(x).toString("base64url"), cat = (...p) => new Uint8Array(Buffer.concat(p.map(x => Buffer.from(x))));

async function decifrar(corpo, privJwk, pub, auth) {
  const sal = corpo.slice(0, 16), n = corpo[20], as = corpo.slice(21, 21 + n), c = corpo.slice(21 + n);
  const hk = async (s, k, i, l) => new Uint8Array(await sub.deriveBits({ name: "HKDF", hash: "SHA-256", salt: s, info: i }, await sub.importKey("raw", k, "HKDF", false, ["deriveBits"]), l * 8));
  const priv = await sub.importKey("jwk", privJwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
  const seg = new Uint8Array(await sub.deriveBits({ name: "ECDH", public: await sub.importKey("raw", as, { name: "ECDH", namedCurve: "P-256" }, false, []) }, priv, 256));
  const ikm = await hk(auth, seg, cat(te.encode("WebPush: info\0"), pub, as), 32);
  const k = await sub.importKey("raw", await hk(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["decrypt"]);
  const p = new Uint8Array(await sub.decrypt({ name: "AES-GCM", iv: await hk(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12) }, k, c));
  assert.equal(p[p.length - 1], 2, "marca de último registro"); return Buffer.from(p.slice(0, -1)).toString("utf8");
}
test("o celular do teste decifra o exemplo da RFC 8291", async () => {
  const pub = b("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4");
  const jwk = { kty: "EC", crv: "P-256", d: "q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94", x: u(pub.slice(1, 33)), y: u(pub.slice(33)) };
  const m = b("DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");
  assert.equal(await decifrar(m, jwk, pub, b("BTBZMqHH6r4Tts7J_aSIgg")), "When I grow up, I want to be a watermelon");
});

const SENHA = "senha-ficticia", FUSO = "America/Sao_Paulo";
async function montar(t) {
  const src = fs.readFileSync(path.join(__dirname, "../servidor/worker.js"), "utf8");
  const W = (await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"))).default;
  const m = new Map(), env = { SENHA, DADOS: { get: async (k, tp) => (m.has(k) ? (tp === "json" ? JSON.parse(m.get(k)) : m.get(k)) : null), put: async (k, v) => { m.set(k, v); }, delete: async k => { m.delete(k); }, list: async ({ prefix }) => ({ keys: [...m.keys()].filter(k => k.startsWith(prefix)).map(name => ({ name })) }) } };
  const par = await sub.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), pub = new Uint8Array(await sub.exportKey("raw", par.publicKey)), jwk = await sub.exportKey("jwk", par.privateKey), auth = crypto.getRandomValues(new Uint8Array(16));
  const X = { m, env, W, chegou: [], pedidos: [], status: 201 };
  t.mock.method(globalThis, "fetch", async (url, o) => { X.pedidos.push({ url, o }); if (X.status < 300) X.chegou.push(JSON.parse(await decifrar(o.body, jwk, pub, auth))); return new Response(null, { status: X.status }); });
  X.pedir = async (acao, extra) => { const r = await W.fetch(new Request("https://s.exemplo/", { method: "POST", body: JSON.stringify(Object.assign({ acao, senha: SENHA, id: "ap-1" }, extra)) }), env); return { s: r.status, j: await r.json(), cors: r.headers.get("access-control-allow-origin") }; };
  X.minuto = async iso => { let p; await W.scheduled({ scheduledTime: Date.parse(iso) }, env, { waitUntil: x => { p = x; } }); await p; };
  X.sub = { endpoint: "https://push.exemplo/abc", keys: { p256dh: u(pub), auth: u(auth) } };
  return X;
}
const L = require("../logica.js");
const pacote = u => ({ u: u || 1, fuso: FUSO, avisos: L.pacoteAvisos(L.avisosPadrao(), "https://x.exemplo/atlas/apps/hub/") });

test("almoço chega 13h de São Paulo, cifrado e assinado; anotado, não chega", async t => {
  const X = await montar(t), ch = (await X.pedir("chave")).j.chave;
  assert.equal((await X.pedir("ligar", { sub: X.sub })).s, 200); assert.equal((await X.pedir("config", pacote())).s, 200);
  await X.minuto("2026-12-23T15:59:00Z"); assert.equal(X.chegou.length, 0, "12h59 não é hora");
  await X.minuto("2026-12-23T16:00:41Z"); assert.equal(X.chegou.length, 1);
  assert.equal(X.chegou[0].t, "Almoço"); assert.equal(X.chegou[0].u, "https://x.exemplo/atlas/apps/dieta/"); assert.ok(X.chegou[0].b);
  const h = X.pedidos[0].o.headers, [, tok, k] = h.Authorization.match(/^vapid t=(.+), k=(.+)$/); assert.equal(k, ch); assert.equal(h["Content-Encoding"], "aes128gcm");
  const [a, c, s] = tok.split("."), pk = await sub.importKey("raw", b(k), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  assert.ok(await sub.verify({ name: "ECDSA", hash: "SHA-256" }, pk, b(s), te.encode(a + "." + c)), "assinatura VAPID vale");
  assert.equal(JSON.parse(Buffer.from(c, "base64url")).aud, "https://push.exemplo");
  await X.pedir("feito", { d: "2026-12-24", feitos: ["almoco"] });
  await X.minuto("2026-12-24T16:00:00Z"); assert.equal(X.chegou.length, 1, "anotado não avisa");
  await X.pedir("feito", { d: "2026-12-24", feitos: [] });
  await X.minuto("2026-12-24T16:00:00Z"); assert.equal(X.chegou.length, 2, "desfeito volta a avisar");
});
test("o feito de um aparelho vale para os dois, e o texto muda de um dia para o outro", async t => {
  const X = await montar(t); await X.pedir("ligar", { sub: X.sub }); await X.pedir("config", pacote());
  await X.pedir("feito", { id: "ap-2", d: "2026-12-23", feitos: ["treino"] }); await X.pedir("feito", { d: "2026-12-23", feitos: [] });
  await X.minuto("2026-12-23T21:00:00Z"); assert.equal(X.chegou.length, 0);
  await X.minuto("2026-12-24T21:00:00Z"); await X.minuto("2026-12-25T21:00:00Z"); assert.equal(X.chegou.length, 2); assert.notEqual(X.chegou[0].b, X.chegou[1].b);
});
test("sábado: só o que falta; domingo só leitura; 22h30 ainda é o mesmo dia em São Paulo", async t => {
  const X = await montar(t); await X.pedir("ligar", { sub: X.sub }); await X.pedir("config", pacote());
  await X.pedir("feito", { d: "2026-12-26", feitos: ["estudo", "ceia"] });
  await X.minuto("2026-12-26T12:00:00Z"); assert.match(X.chegou[0].b, /^Ainda falta: treino\. /);
  await X.minuto("2026-12-27T01:30:00Z"); assert.equal(X.chegou.length, 1, "ceia de sábado feita");
  for (let m = 0; m < 1440; m++) await X.minuto(new Date(Date.parse("2026-12-27T03:00:00Z") + m * 60000).toISOString());
  assert.deepEqual(X.chegou.slice(1).map(x => x.t), ["Hora da leitura"]);
});
test("dois avisos no mesmo minuto viram um só; inscrição morta é apagada; versão velha dos horários não vence", async t => {
  const X = await montar(t); await X.pedir("ligar", { sub: X.sub }); const p = pacote(5); p.avisos.forEach(a => { if (a.id === "treino") a.m = 780; });
  await X.pedir("config", p); await X.pedir("config", pacote(3));
  await X.minuto("2026-12-23T16:00:00Z"); assert.equal(X.chegou.length, 1); assert.equal(X.chegou[0].t, "Almoço · Hora do treino");
  X.status = 410; await X.minuto("2026-12-23T16:00:00Z"); assert.equal(X.m.has("sub:ap-1"), false);
});
test("sem a senha certa nada muda; entradas ruins são recusadas; falta de configuração é dita", async t => {
  const X = await montar(t);
  const r = await X.pedir("config", Object.assign(pacote(), { senha: "outra" })); assert.equal(r.s, 401); assert.equal(r.cors, "*"); assert.equal(X.m.size, 0);
  assert.equal((await X.pedir("ligar", { sub: { endpoint: "http://x", keys: {} } })).s, 400);
  assert.equal((await X.pedir("config", { avisos: [], fuso: "Lua/Mar" })).s, 400);
  assert.equal((await X.pedir("feito", { d: "../x", feitos: [] })).s, 400);
  assert.equal((await X.pedir("teste")).s, 404);
  delete X.env.SENHA; assert.equal((await X.pedir("chave")).s, 503);
});
