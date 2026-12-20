// Teste do aviso de versão nova em todos os apps (o Diário entrou em 10/12/2026 e a Dieta em 20/12/2026) (bug de 05/12/2026: o ATLAS, o Financeiro, o Treino e o Inglês não avisavam,
// e a Trilha só procurava ao abrir; o app aberto no celular ficava na versão velha).
// Rodar na raiz do repositório: node apps/hub/testes/versao-nova.js
// O servidor imita o GitHub Pages e, quando pedido, serve um sw.js diferente, como se uma versão nova tivesse sido publicada.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../../..");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".css": "text/css", ".woff2": "font/woff2" };
const falhas = [], erros = [];
const ok = (c, m) => { console.log((c ? "OK    " : "FALHA ") + m); if (!c) falhas.push(m); };
let novaVersao = "";
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (!u.startsWith("/atlas/")) { r.writeHead(404); return r.end(); }
  let f = path.join(RAIZ, u.slice("/atlas/".length));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" });
  if (path.basename(f) === "sw.js" && novaVersao) return r.end(fs.readFileSync(f, "utf8") + "\n// " + novaVersao);
  fs.createReadStream(f).pipe(r);
});

(async () => {
  await new Promise(r => srv.listen(0, r));
  const BASE = "http://localhost:" + srv.address().port + "/atlas/";
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route("**/fonts.g*/**", r => r.abort());
  /* GitHub falso: anota se o pedido chegou com a chave (bug de 07/12/2026: o modo offline da Trilha tirava a chave) */
  let chaveGH = [];
  await ctx.route("https://api.github.com/**", rt => { chaveGH.push(rt.request().headers().authorization || ""); rt.fulfill({ status: 404, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "{}" }); });
  for (const [app, nome, chave] of [["hub", "ATLAS", "atlas:hub"], ["financeiro", "Financeiro", "atlas:financeiro"], ["treino", "Treino", "atlas:treino"], ["ingles", "Inglês", "atlas:ingles"], ["diario", "Diário", "atlas:diario"], ["dieta", "Dieta", "atlas:dieta"], ["enem", "Trilha", null]]) {
    const pg = await ctx.newPage(); pg.on("pageerror", e => erros.push(nome + ": " + e)); pg.on("dialog", d => d.accept());
    const url = BASE + "apps/" + app + "/";
    await pg.goto(url); if (app === "enem") await pg.evaluate("localStorage.setItem('quem','adm')");
    if (app === "dieta") { await pg.click("#oPular"); await pg.waitForTimeout(200); } // aparelho zerado: o formulário da meta abre por cima
    await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(800);
    ok(await pg.evaluate(() => !!navigator.serviceWorker.controller), nome + ": modo offline ativo");
    ok(!(await pg.$("#nova-versao")), nome + ": sem versão nova, sem aviso");
    chaveGH = [];
    await pg.evaluate(() => fetch("https://api.github.com/repos/x/y/contents/teste.json", { headers: { Authorization: "Bearer teste" }, cache: "no-store" }).catch(() => { }));
    ok(chaveGH.length > 0 && chaveGH.every(h => h === "Bearer teste"), nome + ": com o modo offline ativo, o pedido ao GitHub chega com a chave " + JSON.stringify(chaveGH));
    const antes = chave ? await pg.evaluate(k => localStorage.getItem(k), chave) : null;
    novaVersao = app + "-" + Date.now();
    await pg.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); // como voltar para o app
    await pg.waitForSelector("#nova-versao", { timeout: 8000 }).catch(() => { });
    ok(!!(await pg.$("#nova-versao")), nome + ": ao voltar para o app com versão nova publicada, aparece o aviso");
    ok(pg.url() === url, nome + ": não recarrega sozinho");
    const caixa = await pg.evaluate(() => { const e = document.getElementById("nova-versao"); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.right, r.bottom, innerWidth, innerHeight, parseFloat(getComputedStyle(e).fontSize)]; });
    ok(caixa && caixa[0] >= 0 && caixa[1] <= caixa[3] && caixa[2] <= caixa[4] && caixa[5] >= 12, nome + ": aviso cabe na tela, com letra de 12 px ou mais");
    if (await pg.$("#nova-versao")) { await Promise.all([pg.waitForNavigation(), pg.click("#nova-versao")]); await pg.waitForTimeout(600); }
    ok(!(await pg.$("#nova-versao")), nome + ": tocar no aviso atualiza");
    if (chave) ok((await pg.evaluate(k => localStorage.getItem(k), chave)) !== null || antes === null, nome + ": dados continuam depois de atualizar");
    novaVersao = ""; await pg.close();
  }
  ok(erros.length === 0, "sem erros de página " + JSON.stringify(erros));
  await b.close(); srv.close();
  console.log(falhas.length ? "\nFALHAS: " + falhas.length : "\nTudo certo.");
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(1); });
