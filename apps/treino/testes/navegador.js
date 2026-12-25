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
  ok(gv[0] === "rgb(26, 25, 23)" && gv[1] === "fixed" && gv[3] - gv[2] >= 0 && gv[3] - gv[2] <= 14 && gv[4] === "treino", "visual Gravura: fundo carvão, abas embaixo, acento do app " + JSON.stringify(gv));
  for (const t of ["trilha", "treino", "lib", "dados"]) { await pg.click(`#tabs [data-tab=${t}]`); await pg.waitForTimeout(250); await R.semRolagem(pg, "aba " + t); }
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(200);
  ok(await pg.evaluate(h => { const s = window.__trilha.S, l = window.__trilha.slots(); return s.p3.n0 === 0 && s.p3.em === h && l.length === 36 && l[0].type === "PROVA" && l[0].iso >= h; }, hoje), "aparelho novo: plano de 3 dias começa hoje, com 36 treinos e a prova no primeiro");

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
  ok(imp.p3 && imp.p3.n0 === 2, "a importação antiga ganha o plano de 3 dias sem mexer no que foi feito");
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(250);
  ok(await pg.isVisible("[data-dob=velho]"), "os treinos de antes do plano continuam numa parte própria");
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
  ok(e2.p3 && e2.p3.n0 === 2, "o plano chega igual no outro aparelho");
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

  // animações (aprovadas em 03/12/2026): só visual, os dados continuam iguais
  await pg.click("#tabs [data-tab=treino]"); await pg.waitForTimeout(300);
  for (let i = 0; i < 12 && !(await pg.$("[data-chk]:not(.on)")); i++) { const nx = await pg.$("[data-nav='1']"); if (!nx) break; await nx.click(); await pg.waitForTimeout(200); }
  ok(await pg.evaluate(() => document.querySelectorAll(".blk:not(.fechado):not(.extra)").length === 1), "só o bloco da vez abre sozinho");
  for (const x of await pg.$$(".blk.fechado > .bt")) await x.click();
  await pg.waitForTimeout(450);
  const chk = await pg.$("[data-chk]:not(.on)");
  if (chk) {
    const k = await chk.getAttribute("data-chk"); await chk.click(); await pg.waitForTimeout(60);
    ok(await pg.evaluate(k => document.querySelector(`[data-chk="${k}"]`).classList.contains("mv-pop"), k), "série marcada dá um pulo");
    ok(await pg.evaluate(() => document.querySelector("#rb").classList.contains("mv-anelp")), "descanso começa e o botão vira um anel de progresso");
    const p0 = await pg.evaluate(() => +getComputedStyle(document.querySelector("#rb")).getPropertyValue("--mv-p")); await pg.waitForTimeout(1300);
    const p1 = await pg.evaluate(() => +getComputedStyle(document.querySelector("#rb")).getPropertyValue("--mv-p"));
    ok(p0 > p1 && p1 > 0, "o anel esvazia com o tempo (" + p0.toFixed(0) + " → " + p1.toFixed(0) + ")");
    await pg.evaluate(() => { const S = window.__trilha.S; });
    const salvo = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:treino")));
    ok(Object.values(salvo.sessions).some(x => x.done && x.done[k]), "a série marcada fica salva");
    await pg.click("#rb"); await pg.waitForTimeout(100);
    ok(!(await pg.evaluate(() => document.querySelector("#rb").classList.contains("mv-anelp"))), "parar o descanso tira o anel");
  } else ok(false, "achei uma série para marcar");
  await pg.click("[data-status=completa]"); await pg.waitForTimeout(80);
  ok(await pg.evaluate(() => document.querySelectorAll(".mv-confete").length > 10), "treino completo solta confete");
  await pg.waitForTimeout(1500);
  ok(await pg.evaluate(() => !document.querySelector(".mv-confete")), "o confete some sozinho");
  await pg.waitForSelector("#cartao-ov", { timeout: 3000 }).catch(() => { });
  ok(await pg.isVisible("#cartao-ov"), "treino completo abre o cartão para o story");
  await pg.click("#cartao-ov [data-cv=x]"); await pg.waitForTimeout(100);
  await pg.click("#tabs [data-tab=dados]"); await pg.waitForTimeout(250);
  ok(await pg.isChecked("#vibOn"), "Vibração ao tocar começa ligada");
  await pg.uncheck("#vibOn"); ok(await pg.evaluate(() => localStorage.getItem("atlas:vibrar")) === "0", "desligar a vibração fica guardado");
  await pg.check("#vibOn");
  {
    const qc = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); await qc.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    const q = await qc.newPage(); q.on("pageerror", e => R.erros.push(String(e)));
    await q.goto(URL); await q.waitForTimeout(400); await q.click("#tabs [data-tab=treino]"); await q.waitForTimeout(300);
    await q.click("[data-status=completa]"); await q.waitForTimeout(80);
    ok(await q.evaluate(() => !document.querySelector(".mv-confete")), "reduzir movimento: sem confete");
    await q.waitForTimeout(900);
    const est = JSON.parse(await q.evaluate(() => localStorage.getItem("atlas:treino")));
    ok(Object.values(est.sessions).some(x => x.status === "completa"), "reduzir movimento: o treino conclui igual");
    await qc.close();
  }

  // exercícios extras antes e depois do treino: entram no treino do dia sem mexer no que já foi anotado no plano
  {
    const xc = await b.newContext({ viewport: { width: 390, height: 844 } }); await xc.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    const x = await xc.newPage(); x.on("pageerror", e => R.erros.push(String(e))); x.on("dialog", d => d.accept());
    await xc.addInitScript(() => { if (!localStorage.getItem("atlas:treino")) localStorage.setItem("atlas:treino", JSON.stringify({ v: 1, start: "2026-11-30", tab: "treino", sel: 2, sessions: { 2: { sets: { "flexao#0": "11" }, done: { "flexao#0": true }, chk: { "b0#0": true }, u: Date.now() - 6e4 } } })); });
    await x.goto(URL); await x.waitForTimeout(500);
    const tot0 = +(await x.textContent("#prog")).split(" de ")[1].split(" ")[0];
    await x.click(".gas [data-at=abd]"); await x.waitForTimeout(150);
    await x.click(".gas [data-at=round]"); await x.waitForTimeout(150); await x.click(".gas [data-at=round]"); await x.waitForTimeout(150);
    await x.click("[data-act=xnovo][data-q=antes]"); await x.waitForTimeout(150);
    await x.fill("#xbusca", "cobra"); await x.waitForTimeout(100);
    ok((await x.$$("#xlib .xli")).length === 1, "Extras: a busca da folha filtra a biblioteca");
    await x.click("#xlib .xli"); await x.waitForTimeout(150); await R.semRolagem(x, "treino com extras");
    const sec = await x.$$eval("section.blk", s => s.map(e => (e.classList.contains("extra") ? "x:" : "") + e.querySelector("h3").textContent));
    ok(sec[0] === "x:Cobra" && sec[sec.length - 2] === "x:Abdominal" && sec[sec.length - 1] === "x:Rounds extras de sombra", "Extras: o de antes fica no topo e os de depois no fim (" + sec.join(" | ") + ")");
    const tot1 = +(await x.textContent("#prog")).split(" de ")[1].split(" ")[0];
    ok(tot1 === tot0 + 1 + 3 + 2, "Extras: entram na contagem do treino (" + tot0 + " → " + tot1 + ")");
    const ab = await x.$("section.extra:has(h3:text-is('Abdominal'))");
    await (await ab.$("input[data-k]")).fill("15"); await (await ab.$("[data-chk]")).click(); await x.waitForTimeout(300);
    await (await ab.$("[data-act=xmais]")).click(); await x.waitForTimeout(150);
    ok((await x.textContent("section.extra:has(h3:text-is('Abdominal')) .xstep span")) === "4 séries", "Extras: + põe mais uma série");
    await x.reload(); await x.waitForTimeout(500);
    let e = JSON.parse(await x.evaluate(() => localStorage.getItem("atlas:treino"))).sessions[2];
    const kab = Object.keys(e.sets).find(k => k.startsWith("abdominal#x"));
    ok(e.extras.length === 3 && e.extras.find(y => y.k === "round").r === 2 && kab && e.sets[kab] === "15" && e.done[kab], "Extras: ficam salvos com o que foi anotado depois de recarregar");
    ok(e.sets["flexao#0"] === "11" && e.done["flexao#0"] && e.chk["b0#0"], "Extras: o que já estava anotado no plano continua no lugar");
    ok(await x.isVisible("section.extra:has(h3:text-is('Abdominal')) [data-chk].on"), "Extras: a série marcada aparece marcada depois de recarregar");
    await x.click("section.extra:has(h3:text-is('Abdominal')) [data-act=xdel]"); await x.waitForTimeout(200);
    e = JSON.parse(await x.evaluate(() => localStorage.getItem("atlas:treino"))).sessions[2];
    ok(e.extras.length === 2 && !Object.keys(e.sets).some(k => k.startsWith("abdominal#x")) && e.sets["flexao#0"] === "11", "Extras: Tirar apaga só o extra e o que foi anotado nele");
    await xc.close();
  }

  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(await p2.isVisible("#tabs").catch(() => false), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
