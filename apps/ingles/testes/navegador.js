// Teste do Inglês num navegador de verdade (tela de celular, GitHub simulado).
// Rodar na raiz do repositório: node apps/ingles/testes/navegador.js
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/ingles/";
  const R = relatorio(), ok = R.ok.bind(R), gh = github();
  const b = await chromium.launch();
  const novo = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, permissions: ["clipboard-read", "clipboard-write"] });
    await ctx.route(/fonts\.(googleapis|gstatic)|youtube|ytimg/, r => r.abort()); await gh.rota(ctx);
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e)));
    return { ctx, pg };
  };
  const est = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:ingles") || "null"));
  let { ctx, pg } = await novo();
  await pg.goto(URL); await pg.waitForTimeout(500);
  const html = await pg.content();
  ok(!/window\.claude|askClaude|claude\.use/.test(html), "nada da IA do Claude no código");
  ok((await pg.getAttribute("a.voltar", "href")) === "../hub/", "botão ← ATLAS volta ao hub");
  // visual Gravura: fundo carvão, abas fixas embaixo
  const gv = await pg.evaluate(() => { const n = document.querySelector("nav#tabs"), r = n.getBoundingClientRect(); return [getComputedStyle(document.body).backgroundColor, getComputedStyle(n).position, Math.round(r.bottom), innerHeight, document.documentElement.dataset.app]; });
  ok(gv[0] === "rgb(26, 25, 23)" && gv[1] === "fixed" && Math.abs(gv[2] - gv[3]) <= 1 && gv[4] === "ingles", "visual Gravura: fundo carvão, abas embaixo, acento do app " + JSON.stringify(gv));
  for (const t of ["hoje", "trilha", "leitura", "progresso", "metodo"]) { await pg.click(`#tabs [data-tab=${t}]`); await pg.waitForTimeout(200); await R.semRolagem(pg, "aba " + t); }

  // dúvida da unidade: copia o pedido, cola a resposta e ela fica guardada
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(200);
  await pg.click("[data-act=openu], [data-act=unit]"); await pg.waitForTimeout(300);
  await pg.fill("#uq", "Quando uso is e quando uso are?"); await pg.click("[data-act=uask]"); await pg.waitForTimeout(300);
  const copiado = await pg.evaluate(() => navigator.clipboard.readText());
  ok(copiado.includes("Quando uso is e quando uso are?") && copiado.includes("professor de inglês"), "pergunta vai para a área de transferência com o contexto da unidade");
  ok((await pg.textContent("#uqa")).includes("Gemini"), "explica onde colar o pedido");
  await pg.fill("#uqr", "Use is com he, she e it; are com you, we e they."); await pg.click("[data-act=uask-ok]"); await pg.waitForTimeout(300);
  ok((await pg.textContent("#view")).includes("Use is com he, she e it"), "resposta colada fica guardada na unidade");

  // texto novo: pedido copiado, resposta colada vira texto da lista
  await pg.click("#tabs [data-tab=leitura]"); await pg.waitForTimeout(200);
  await pg.click("[data-act=gen]"); await pg.waitForTimeout(300);
  ok((await pg.evaluate(() => navigator.clipboard.readText())).includes("Return only JSON"), "pedido do texto novo copiado");
  await pg.fill("#gres", "lixo"); await pg.click("[data-act=gen-ok]"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#gres-m")).includes("Não reconheci"), "resposta inválida avisa");
  const txt = { t: "The history of coffee", p: ["Coffee comes from Ethiopia.", "It spread to Yemen and then to the world.", "Today, Brazil is the largest producer."], g: [["spread", "espalhou-se"]], q: [["Where does coffee come from?", ["Brazil", "Ethiopia", "Yemen"], 1, "Primeiro parágrafo.", "Leia o começo."]] };
  await pg.fill("#gres", "Claro! Aqui está:\n```json\n" + JSON.stringify(txt) + "\n```"); await pg.click("[data-act=gen-ok]"); await pg.waitForTimeout(400);
  ok((await est(pg)).gen.length === 1 && (await est(pg)).gen[0].t === "The history of coffee", "texto colado entra na lista de leitura");
  await pg.evaluate(() => { const x = document.querySelector("#run [data-act=x], #run [data-act=quit], #run [data-act=close]"); if (x) x.click(); });
  await pg.waitForTimeout(200); await pg.evaluate(() => { const x = document.querySelector("#run [data-act=quit]"); if (x) x.click(); });

  // exportar e importar (inclusive o backup copiado do app antigo)
  await pg.goto(URL); await pg.waitForTimeout(300); await pg.click("#tabs [data-tab=progresso]"); await pg.waitForTimeout(200);
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-act=exp-arq]")]);
  const exp = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
  ok(exp.tipo === "atlas-ingles" && exp.dados.gen.length === 1, "exportar baixa um arquivo JSON: " + dl.suggestedFilename());
  const antigo = path.join(os.tmpdir(), "ingles-antigo.json");
  fs.writeFileSync(antigo, JSON.stringify({ v: 2, updated: 5, placement: { ok: 12, n: 20 }, units: { u1: { st: "done", best: 7 } }, qs: { "u1-0": { ok: 2, n: 2 } }, review: [], texts: {}, gen: [], evals: [], days: { "2026-11-30": { app: 600, duo: 10, gem: 5, done: true } }, cal: { c: { ok: 2, n: 2 }, d: { ok: 0, n: 0 }, g: { ok: 0, n: 0 } }, ust: {} }));
  await pg.setInputFiles("#impf", antigo); await pg.waitForTimeout(300);
  const e1 = await est(pg);
  ok(e1.placement && e1.placement.ok === 12 && e1.units.u1.st === "done" && e1.days["2026-11-30"].app === 600, "importa o backup do app antigo");
  await pg.click("#tabs [data-tab=progresso]"); await pg.waitForTimeout(200);
  await pg.fill("#impTxt", fs.readFileSync(antigo, "utf8").replace('"ok":12', '"ok":13')); await pg.click("[data-act=imp-txt]"); await pg.waitForTimeout(300);
  ok((await est(pg)).placement.ok === 13, "importa o backup colado do app antigo");

  // sincronização
  await pg.click("#tabs [data-tab=progresso]"); await pg.waitForTimeout(200);
  await pg.fill("#sytk", TK); await pg.click("[data-act=sy-ligar]"); await pg.waitForTimeout(800);
  const rem = gh.ler("atlas/ingles.json");
  ok(rem && rem.units && rem.units.u1 && rem.units.u1.st === "done", "envia o progresso para atlas/ingles.json");
  ok(!JSON.stringify(rem).includes(TK), "a chave não vai para o arquivo");
  const o = await novo();
  await o.ctx.addInitScript(tk => localStorage.setItem("atlas:sync-token", tk), TK);
  await o.pg.goto(URL); await o.pg.waitForTimeout(900);
  const e2 = await est(o.pg);
  ok(e2 && e2.placement && e2.placement.ok === 13, "notebook recebe o progresso do celular");
  ok((await o.pg.textContent("#sync")).includes("Sincronizado"), "status mostra Sincronizado");

  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(await p2.isVisible("#tabs").catch(() => false), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
