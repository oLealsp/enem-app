// Teste do Treino num navegador de verdade (tela de celular, dados fictícios, GitHub simulado).
// Rodar na raiz do repositório: node apps/treino/testes/navegador.js
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/treino/";
  const R = relatorio(), ok = R.ok.bind(R), gh = github();
  const b = await chromium.launch();
  const novo = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); await gh.rota(ctx);
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e)));
    return { ctx, pg };
  };
  let { ctx, pg } = await novo();
  await pg.goto(URL); await pg.waitForTimeout(500);
  const html = await pg.content();
  ok(!/claude/i.test(html), "nada do Claude na página");
  ok((await pg.getAttribute("a.voltar", "href")) === "../hub/", "botão ← ATLAS volta ao hub");
  ok(await pg.isVisible("#tabs"), "abas aparecem");
  const hoje = await pg.evaluate(() => { const d = new Date(), p = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); });
  ok(!(await pg.evaluate(() => localStorage.getItem("atlas:treino"))) || !Object.keys(JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino"))).sessions).length, "abre sem dados (nada pessoal no código)");
  // visual Gravura: fundo carvão, abas fixas embaixo
  const gv = await pg.evaluate(() => { const n = document.querySelector("#tabs"), r = n.getBoundingClientRect(); return [getComputedStyle(document.body).backgroundColor, getComputedStyle(n).position, Math.round(r.bottom), innerHeight, document.documentElement.dataset.app]; });
  ok(gv[0] === "rgb(26, 25, 23)" && gv[1] === "fixed" && Math.abs(gv[2] - gv[3]) <= 1 && gv[4] === "treino", "visual Gravura: fundo carvão, abas embaixo, acento do app " + JSON.stringify(gv));
  for (const t of ["trilha", "treino", "lib", "dados"]) { await pg.click(`#tabs [data-tab=${t}]`); await pg.waitForTimeout(250); await R.semRolagem(pg, "aba " + t); }
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(200);
  ok((await pg.inputValue("#start")) === hoje, "trilha começa hoje num aparelho novo");

  // anota uma série, recarrega e continua lá
  await pg.click("#tabs [data-tab=treino]"); await pg.waitForTimeout(300);
  const temSerie = await pg.$("input[data-k]");
  if (temSerie) { await temSerie.fill("12"); await pg.waitForTimeout(700); }
  else { await pg.click("[data-status=parcial]"); await pg.waitForTimeout(300); }
  await pg.reload(); await pg.waitForTimeout(400);
  const est = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino")));
  ok(Object.keys(est.sessions).length >= 1 && est.atualizado > 0, "o que foi anotado continua depois de recarregar");

  // exportar
  await pg.click("#tabs [data-tab=dados]"); await pg.waitForTimeout(250);
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-act=exp-arq]")]);
  const exp = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
  ok(exp.tipo === "atlas-treino" && /^atlas-treino-\d{4}-\d{2}-\d{2}\.json$/.test(dl.suggestedFilename()), "exportar baixa um arquivo JSON: " + dl.suggestedFilename());

  // importar o formato do artefato antigo
  const antigo = path.join(os.tmpdir(), "treino-antigo.json");
  fs.writeFileSync(antigo, JSON.stringify({ inicio: "2026-12-01", sessoes: { 1: { status: "completa", secs: 1500, prova: { flexoes: "15", agach: "30", mergulho: "12", prancha: "60" }, u: 1 }, 2: { status: "completa", secs: 1600, u: 2 } } }));
  await pg.setInputFiles("#impf", antigo); await pg.waitForTimeout(400);
  const imp = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino")));
  ok(imp.start === "2026-12-01" && imp.sessions[1].status === "completa" && imp.sessions[2], "importa a exportação do app antigo");
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(250);
  ok((await pg.textContent("#view")).includes("Médio"), "categoria calculada a partir da prova importada");
  await pg.click("#tabs [data-tab=dados]"); await pg.waitForTimeout(200);
  await pg.fill("#impTxt", JSON.stringify({ inicio: "2026-11-30", sessoes: { 1: { status: "parcial", u: 3 } } })); await pg.click("[data-act=imp-txt]"); await pg.waitForTimeout(300);
  ok(JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino"))).start === "2026-11-30", "importa o JSON colado do app antigo");
  await pg.setInputFiles("#impf", antigo); await pg.waitForTimeout(300);

  // sincronização com o GitHub simulado
  await pg.click("#tabs [data-tab=dados]"); await pg.waitForTimeout(200);
  await pg.fill("#sytk", "senha"); await pg.click("[data-act=sy-ligar]"); await pg.waitForTimeout(200);
  ok(!(await pg.evaluate(() => localStorage.getItem("atlas:sync-token"))), "recusa o que não é chave do GitHub");
  await pg.fill("#sytk", TK); await pg.click("[data-act=sy-ligar]"); await pg.waitForTimeout(800);
  const rem = gh.ler("atlas/treino.json");
  ok(rem && rem.sessions && rem.sessions[1] && rem.sessions[1].status === "completa", "envia o treino para atlas/treino.json");
  ok(!JSON.stringify(rem).includes(TK), "a chave não vai para o arquivo");

  // outro aparelho recebe e junta
  const o = await novo();
  await o.ctx.addInitScript(tk => localStorage.setItem("atlas:sync-token", tk), TK);
  await o.pg.goto(URL); await o.pg.waitForTimeout(900);
  const e2 = JSON.parse(await o.pg.evaluate(() => localStorage.getItem("atlas:treino")));
  ok(e2.start === "2026-12-01" && e2.sessions[2] && e2.sessions[2].status === "completa", "notebook recebe os treinos do celular");
  ok((await o.pg.textContent("#sync")).includes("sincronizado"), "status mostra sincronizado");

  // segurança: cronômetro sobrevive a fechar o app; cópia automática e restauração
  await pg.click("#tabs [data-tab=treino]"); await pg.waitForTimeout(200);
  await pg.click("[data-act=sw]"); await pg.waitForTimeout(300);
  await pg.evaluate(() => { window.__trilha.S.cron.t0 -= 120000; localStorage.setItem("atlas:treino", JSON.stringify(window.__trilha.S)); });
  await pg.reload(); await pg.waitForTimeout(600);
  const swt = await pg.textContent("#swt");
  ok(/^0[2-9]:|^1\d:/.test(swt), "cronômetro continua depois de fechar e abrir o app: " + swt);
  await pg.click("[data-act=sw]"); await pg.waitForTimeout(200);
  const ses = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino")));
  ok(!ses.cron && Object.values(ses.sessions).some(x => x.secs >= 120), "pausar grava o tempo no treino");
  await pg.evaluate(() => { const l = JSON.parse(localStorage.getItem("atlas:treino:copias")); l[0].dados.start = "2026-11-02"; localStorage.setItem("atlas:treino:copias", JSON.stringify(l)); });
  await pg.click("#tabs [data-tab=dados]"); await pg.waitForTimeout(200);
  pg.once("dialog", d => d.accept());
  await pg.click("[data-act=rest-copia]"); await pg.waitForTimeout(300);
  const rs = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino")));
  const cps = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino:copias")));
  ok(rs.start === "2026-11-02" && cps.some(c => c.rotulo === "antes de restaurar"), "restaurar cópia funciona e guarda o estado anterior");

  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(await p2.isVisible("#tabs").catch(() => false), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
