// Gera as imagens do aplicativo a partir do próprio ATLAS: figuras do widget (com progresso fictício), prévia e ícone.
// Rodar: node android/arte.js   (cerca de 20 s)
const { chromium } = require("playwright"), fs = require("fs"), { servidor } = require("../shared/testes/apoio-navegador.js"), R = __dirname + "/app/src/main/";
(async () => {
  const { srv, base } = await servidor(), b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: "America/Sao_Paulo", locale: "pt-BR", serviceWorkers: "block" }); await c.route(u => u.hostname !== "localhost", r => r.abort());
  const p = await c.newPage(); p.on("pageerror", e => console.log("ERRO", String(e).slice(0, 300)));
  await p.addInitScript(() => { sessionStorage.setItem("atlas:abriu", "1"); localStorage.setItem("atlas:trilha:resumo", JSON.stringify({ v: 1, em: 1, sims: 0, areas: { MT: { n: "Matemática", cf: 40, ct: 80 }, LC: { n: "Linguagens", cf: 12, ct: 24 }, CH: { n: "Humanas", cf: 20, ct: 40 }, CN: { n: "Natureza", cf: 18, ct: 40 } }, disc: {} })); });
  await p.goto(base + "apps/hub/"); await p.waitForFunction(() => window.CerebroTela && CerebroTela.estado().pronto, null, { timeout: 30000 }); await p.waitForTimeout(2500); await p.addScriptTag({ url: "nativo.js" });
  const f = await p.evaluate(() => HubNativo.figuras()); fs.mkdirSync(R + "assets/widget", { recursive: true });
  for (const k of Object.keys(f)) { fs.writeFileSync(R + "assets/widget/" + k + ".png", Buffer.from(f[k].split(",")[1], "base64")); console.log(k, f[k].length); }
  console.log(JSON.stringify(await p.evaluate(() => HubNativo.curva(Date.now()))).slice(0, 200));
  const folha = async (html, w, h, arq) => { const q = await b.newPage({ viewport: { width: w, height: h } }); await q.setContent("<style>*{margin:0}body{width:" + w + "px;height:" + h + "px;display:grid;place-items:center;overflow:hidden}</style>" + html); await q.waitForTimeout(150); await q.screenshot({ path: arq, omitBackground: true }); await q.close(); };
  const svg = fs.readFileSync(__dirname + "/../apps/hub/icone.svg", "utf8").replace(/<rect[^>]*>/, ""), n = R + "res/drawable-nodpi/";
  await folha('<img style="width:56%" src="data:image/svg+xml;base64,' + Buffer.from(svg).toString("base64") + '">', 432, 432, n + "icone_frente.png"); /* a prévia é o próprio desenho do widget (Widget.java), com 72% de bateria */
  const C = 2 * Math.PI * 47; await folha('<div style="position:relative;width:100%;height:100%"><svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%" fill="none"><circle cx="50" cy="50" r="47" stroke="#EDE4D0" stroke-opacity=".24" stroke-width="1.4"/><circle cx="50" cy="50" r="47" stroke="#E3B95B" stroke-width="2.7" stroke-linecap="round" stroke-dasharray="' + C * .72 + " " + C + '" transform="rotate(-90 50 50)"/></svg><img style="position:absolute;height:76%;left:50%;top:50%;transform:translate(-50%,-50%)" src="' + f["atlas-claro"] + '"></div>', 480, 480, n + "previa.png");
  fs.copyFileSync(__dirname + "/../apps/hub/avisos/barra.png", n + "barra.png"); await b.close(); srv.close(); process.exit(0);
})().catch(e => { console.log(String(e.stack).slice(0, 600)); process.exit(1); });
