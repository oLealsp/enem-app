// Plano de 6 meses num navegador de verdade: teste inicial, aula inteira, parar no meio, gravação, tradução ao tocar, sincronização e offline.
// Rodar na raiz: node apps/ingles/testes/curso-navegador.js  (com CURSO_SAIDA=pasta guarda as telas)
const { chromium } = require("playwright");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");
const C = require("../curso.js"), L = require("../logica.js"), SAIDA = process.env.CURSO_SAIDA;

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/ingles/", R = relatorio(), ok = R.ok.bind(R), gh = github();
  const b = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const novo = async () => { const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, permissions: ["microphone", "clipboard-read", "clipboard-write"] }); await ctx.route(/fonts\.(googleapis|gstatic)|youtube|ytimg/, r => r.abort()); await gh.rota(ctx); const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); return { ctx, pg }; };
  const est = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:ingles") || "null"));
  const foto = async (pg, n) => { if (SAIDA) await pg.screenshot({ path: SAIDA + "/" + n + ".png" }); };
  const clica = (pg, s) => pg.click("#run " + s, { timeout: 4000 });
  /* faz os passos da aula aberta até o passo "ate" (ou até o fim); erra = chaves que devem sair erradas */
  async function fazer(pg, id, ate, erra) {
    const vistos = new Set();
    for (let g = 0; g < 80; g++) {
      const reg = (await est(pg)).curso.aulas[id]; if (!reg.aberta) return; if (ate != null && reg.i >= ate) return;
      const it = L.passosAula(C, id, reg)[reg.i], p = it.p, mal = (erra || []).includes(it.ch), tst = C.aula(id).tipo === "teste";
      if (!vistos.has(p.k)) { vistos.add(p.k); await R.semRolagem(pg, id + " passo " + p.k); await foto(pg, id + "-" + p.k); }
      if (p.k === "q") { await clica(pg, `[data-c=op][data-i="${mal ? (p.a + 1) % p.o.length : p.a}"]`); if (!tst) await clica(pg, "[data-c=prox]"); }
      else if (p.k === "f" || p.k === "dit") {
        for (const w of p.en[0].split(" ").slice(0, mal ? 1 : 99)) await pg.evaluate(w => [...document.querySelectorAll("#run .bankw .tok:not([disabled])")].find(x => x.textContent === w).click(), w);
        await clica(pg, "[data-c=conf]"); if (!tst) { if (!vistos.has("conf")) { vistos.add("conf"); await foto(pg, id + "-conferido"); } await clica(pg, "[data-c=prox]"); }
      }
      else if (p.k === "papo") { await clica(pg, "[data-c=feito]"); await clica(pg, "[data-c=nota][data-n=bem]"); }
      else if (p.k === "fala") { await clica(pg, "[data-c=gravar]"); await pg.waitForSelector("#crono"); await pg.waitForTimeout(1200); await clica(pg, "[data-c=parar]"); await pg.waitForSelector("#run audio"); await foto(pg, id + "-fala2");
        if (tst) { await clica(pg, "[data-c=trav][data-i='1']"); await pg.fill("#ftxt", "I work and I study today."); await clica(pg, "[data-c=prox]"); } else await clica(pg, "[data-c=nota][data-n=esforco]"); }
      else await clica(pg, "[data-c=prox]");
    }
  }
  const { ctx, pg } = await novo(); await pg.goto(URL); await pg.waitForTimeout(500); await foto(pg, "hoje");
  ok((await pg.textContent("#view .session")).includes("Teste inicial"), "Hoje abre com o teste inicial");
  await R.semRolagem(pg, "Hoje");
  await pg.click("#view [data-c=abrir][data-id=t0]"); await fazer(pg, "t0", 5, ["2"]);
  await pg.reload(); await pg.waitForTimeout(400);
  ok((await pg.textContent("#view .session")).includes("Continuar o teste") && (await est(pg)).curso.aulas.t0.i === 5, "fechou no meio: o teste continua do mesmo passo");
  await pg.click("#view [data-c=abrir][data-id=t0]"); await fazer(pg, "t0", null, ["2"]); await foto(pg, "t0-fim");
  let e = await est(pg), t = e.curso.aulas.t0;
  ok(t.fim && t.res[0].ar.frases[0] === 9 && t.res[0].ar.ouvir[0] === 5 && t.res[0].fala.pal === 6 && t.res[0].fala.trav === 1, "teste guardado com placar por área e fala " + JSON.stringify(t.res[0].ar));
  await clica(pg, "[data-c=copres]"); ok((await pg.evaluate(() => navigator.clipboard.readText())).includes("Frases 9/10"), "copiar resultado");
  await clica(pg, "[data-c=abrir][data-id=b1s1d1]"); await clica(pg, "[data-c=prox]"); ok((await est(pg)).curso.aulas.b1s1d1.i === 1, "do teste, começa a Aula 1");
  await fazer(pg, "b1s1d1", 4); await clica(pg, ".pl[data-p=wrestling]").catch(() => R.ok(false, "palavra tocável"));
  ok((await pg.textContent("#palb")).includes("luta agarrada"), "tocar na palavra mostra a tradução"); await foto(pg, "palavra");
  await fazer(pg, "b1s1d1", null, ["13"]); await foto(pg, "aula-fim"); ok((await pg.textContent("#run")).includes("Aula concluída"), "aula 1 inteira"); await clica(pg, "[data-c=sair]"); await foto(pg, "hoje-feito");
  ok((await pg.textContent("#view .session")).includes("Feita"), "Hoje mostra a aula feita"); e = await est(pg);
  ok(Object.values(e.days).some(d => d.done && d.kind === "curso"), "o dia conta como feito"); ok(e.curso.rev["b1s1d1.13"], "o erro entrou na revisão");
  // todas as outras aulas, do começo ao fim
  // (em 5 aparelhos ao mesmo tempo, para o teste ser rápido; o principal faz só o teste do bloco, com as outras já marcadas)
  const resto = C.AULAS.slice(2), grupos = [0, 1, 2, 3, 4].map(g => resto.filter((a, i) => i % 5 === g && a.tipo !== "teste"));
  const percorre = async (pg, l) => { for (const a of l) { await pg.click("#tabs [data-tab=trilha]"); await pg.$$eval("details.sem", l => l.forEach(d => d.open = true)); await pg.click(`#view [data-c=abrir][data-id=${a.id}]`); await fazer(pg, a.id); ok((await est(pg)).curso.aulas[a.id].fim, a.id + " do começo ao fim"); await clica(pg, "[data-c=sair]"); } };
  await Promise.all(grupos.map(async l => { const n = await novo(); await n.pg.goto(URL); await n.pg.waitForTimeout(300); await percorre(n.pg, l); await n.ctx.close(); }));
  await pg.evaluate(ids => { const s = JSON.parse(localStorage.getItem("atlas:ingles")); ids.forEach(id => s.curso.aulas[id] = { i: 0, rv: [], r: {}, seg: 9, em: 1, fim: "2026-12-24", aberta: false, res: [{ d: "2026-12-24", ok: 1, n: 1 }] }); localStorage.setItem("atlas:ingles", JSON.stringify(s)); }, grupos.flat().map(a => a.id));
  await pg.reload(); await pg.waitForTimeout(400); await percorre(pg, resto.slice(-1));
  await pg.click("#tabs [data-tab=trilha]"); await pg.waitForTimeout(1500); await R.semRolagem(pg, "Trilha"); await foto(pg, "trilha");
  await pg.click("#tabs [data-tab=progresso]"); await pg.waitForSelector("#gravs audio"); await pg.waitForTimeout(1200); await foto(pg, "progresso");
  ok(await pg.$$eval("#gravs audio", l => l.length) === 2, "as gravações dos dois testes ficam no aparelho");
  await pg.click("#tabs [data-tab=hoje]"); ok((await pg.textContent("#view .session")).includes("Bloco 1 concluído"), "fim do bloco");
  // sem som: pula a parte de ouvir sem contar contra
  const s = await novo(); await s.pg.goto(URL); await s.pg.click("#view [data-c=abrir][data-id=t0]"); await fazer(s.pg, "t0", 11); await clica(s.pg, "[data-c=semsom]"); await fazer(s.pg, "t0");
  ok((await est(s.pg)).curso.aulas.t0.res[0].ar.ouvir[1] === 0, "sem som: a área de ouvir fica de fora");
  // sincronização entre dois aparelhos
  for (const x of [pg, s.pg]) { await x.evaluate(tk => localStorage.setItem("atlas:sync-token", tk), TK); await x.reload(); await x.waitForTimeout(1200); }
  const m = (await est(s.pg)).curso; ok(m.aulas.b1s4d5 && m.aulas.b1s4d5.fim && m.aulas.t0.res.length === 2, "o outro aparelho recebe as aulas e junta os testes"); ok(!JSON.stringify(gh.ler("atlas/ingles.json")).includes("blob"), "a gravação não vai para a sincronização");
  // um aparelho com a versão antiga manda o arquivo sem as aulas: aqui elas ficam e voltam para o GitHub
  { const g = gh.arquivos["atlas/ingles.json"], j = JSON.parse(g.txt); delete j.curso; j.atualizado = Date.now() + 5; g.txt = JSON.stringify(j); g.sha++; await pg.reload(); await pg.waitForTimeout(4500);
    ok((await est(pg)).curso.aulas.b1s4d5.fim && (gh.ler("atlas/ingles.json").curso || { aulas: {} }).aulas.b1s4d5, "arquivo da versão antiga não apaga as aulas"); }
  // e o aparelho antigo, ao atualizar, junta de novo em vez de achar que já viu
  { await s.pg.evaluate(() => { const x = JSON.parse(localStorage.getItem("atlas:ingles")); delete x.curso; localStorage.setItem("atlas:ingles", JSON.stringify(x)); }); await s.pg.reload(); await s.pg.waitForTimeout(1500);
    ok(((await est(s.pg)).curso || { aulas: {} }).aulas.b1s4d5, "aparelho que estava na versão antiga recebe as aulas ao atualizar"); }
  // sair no meio da gravação de um teste não joga a fala fora
  { const n = await novo(); await n.pg.goto(URL); await n.pg.click("#view [data-c=abrir][data-id=t0]"); await fazer(n.pg, "t0", 24); await clica(n.pg, "[data-c=gravar]"); await n.pg.waitForSelector("#crono"); await n.pg.waitForTimeout(1100); await clica(n.pg, "[data-c=sair]"); await n.pg.waitForTimeout(500);
    await n.pg.click("#view [data-c=abrir][data-id=t0]"); ok(await n.pg.waitForSelector("#run audio", { timeout: 3000 }).catch(() => null), "saiu gravando: a fala do teste está lá ao voltar"); }
  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(600); await ctx.setOffline(true); const o = await ctx.newPage(); await o.goto(URL).catch(() => { }); await o.waitForTimeout(500);
  ok(await o.isVisible("#view .session").catch(() => false), "abre sem internet, com as aulas");
  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
