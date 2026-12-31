// Navegador: tela Hoje da Trilha fora do ciclo (primeira abertura vazia, abas em 390 px, cronômetro que volta, lacunas, blocos de tempo e nome). O ciclo tem o teste dele: ciclo-navegador.js.
// Rodar: node apps/enem/testes/hoje-navegador.js   (não roda no node --test; dados fictícios; sem internet de fora; cerca de 10 s; sai com 1 se algo falhar)
// Substitui fonte/teste_hoje.py e fonte/teste_sem_dados.py, que esperavam a tela de antes do ciclo de estudo (30/12/2026).
const { chromium } = require("playwright"), fs = require("node:fs"), path = require("node:path");
const { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js"), SEED = require("../fonte/teste_seed.json");
const R = relatorio(), ok = (n, c, v) => R.ok(!!c, n + (c || v === undefined ? "" : " · veio " + JSON.stringify(v)));

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/enem/", b = await chromium.launch(), fim = c => { srv.close(); process.exit(c); };
  setTimeout(() => { console.log("FALHA passou de 1 minuto"); fim(1); }, 58000).unref();
  const w = (p, ms) => p.waitForTimeout(ms || 120), S = (p, f) => p.evaluate(`(()=>{const S=__t.S();return ${f}})()`), txt = p => p.textContent("#app");
  const pronto = async p => { await p.waitForFunction(() => window.__t && document.querySelector("#app").children.length); await w(p, 250); };
  const aparelho = async seed => {   // cada um é um aparelho novo; seed = dados fictícios, como se já usasse
    const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: "block" }); await ctx.route(u => u.hostname !== "localhost", r => r.abort());
    await ctx.addInitScript(s => { if (s) window.__SEED_TESTE = s; try { localStorage.getItem("quem") || localStorage.setItem("quem", "adm"); } catch (e) {} }, seed || null);
    const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300))); await p.goto(URL + "#hoje"); await pronto(p); return p;
  };
  const vai = async (p, h) => { await p.evaluate(h => { if (location.hash === h) render(); else location.hash = h; }, h); await w(p, 200); };
  const toca = async (p, act, v) => { await p.locator(`#app [data-act="${act}"]` + (v === undefined ? "" : `[data-v="${v}"]`)).first().click(); await w(p, 200); };

  try {
    /* ---------- quem abre pela primeira vez começa vazio ---------- */
    const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"); ok("index.html sem dados exportados do Notion", !/Notion (Diário|Dúvidas|Mapa)/.test(html));
    let p = await aparelho(); ok("primeira abertura sem diário nem lacunas", await S(p, "!S.estudo.length&&!S.lac.length")); ok("trilha sem progresso pré-carregado", await S(p, "!Object.values(S.mapa).some(m=>m.inicio)"));
    ok("a tela Hoje já diz de quem é a vez", /A vez é de/.test(await txt(p)) && await p.locator("[data-act=ea-ir]").count() === 1);
    for (const h of ["hoje", "trilha", "questoes", "desempenho", "dados"]) { await vai(p, "#" + h); await R.semRolagem(p, "vazio, #" + h); }

    /* ---------- quem já usa: dados carregados e o cartão de próximo passo ---------- */
    p = await aparelho(SEED); const n = await S(p, "[S.estudo.length,S.lac.length,Object.keys(S.mapa).length]"); ok("diário, lacunas e mapa carregados", n[0] === SEED.diario.sessoes.length && n[1] === SEED.lacunas.lacunas.length && n[2] >= 30, n);
    ok("com conteúdo em estudo, só a vez da roda, sem cartão repetido de próximo passo", !/Próximo passo/.test(await txt(p)));
    await p.evaluate(() => Object.values(__t.S().mapa).forEach(m => { if (m.status === "Em estudo") m.status = "Estudado"; })); await vai(p, "#hoje");
    ok("sem conteúdo em estudo, mostra a lacuna aberta", /Próximo passo\s*Lacuna: /.test(await txt(p)));

    /* ---------- cronômetro pela lacuna ---------- */
    const duvida = await S(p, "S.lac.find(l=>l.status!=='Resolvida').duvida"); await toca(p, "foco"); ok("Estudar isto liga o cronômetro na lacuna", await p.locator("#ft").count() === 1 && (await txt(p)).includes(duvida) && await S(p, "S.foco.rot") === duvida);
    const ini = await S(p, "S.foco.ini"); await p.evaluate(() => __t.flush()); await w(p); await p.reload(); await pronto(p); ok("e ele volta depois de recarregar", await p.locator("#ft").count() === 1 && await S(p, "S.foco&&S.foco.ini") === ini);
    await p.evaluate(() => { __t.S().foco.ini -= 7 * 60000; }); await vai(p, "#hoje"); await toca(p, "foco-fim"); const e = await S(p, "(e=>[S.estudo.length,e.metodo,e.min,e.titulo,S.foco])(S.estudo.at(-1))");
    ok("terminar registra a sessão com os minutos", e[0] === n[0] + 1 && e[1] === "Foco" && e[2] === 7 && e[3] === duvida && !e[4], e); ok("e o mínimo de hoje conta esses minutos", await p.getAttribute("[data-contar=min-hoje]", "data-valor") === "7");
    const ab = await S(p, "S.lac.filter(l=>l.status!=='Resolvida').length"); await toca(p, "lac-ok"); ok("Já resolvi fecha a lacuna e não apaga nada", await S(p, "S.lac.filter(l=>l.status!=='Resolvida').length") === ab - 1 && await S(p, "S.lac.length") === n[1]);

    /* ---------- blocos de tempo e nome ---------- */
    for (const [k, t] of [["casa", "25 min, e pode passar"], ["onibus", "30 min, e pode passar"], ["livre", "livre, sem limite"]]) { await toca(p, "bloco", k); ok("bloco " + k + ": " + t, (await txt(p)).includes("Cronômetro: " + t)); }
    await p.evaluate(() => __t.flush()); await w(p); await p.reload(); await pronto(p); ok("o bloco escolhido volta depois de recarregar", await S(p, "S.bloco") === "livre"); await R.semRolagem(p, "Hoje no bloco Livre");
    await vai(p, "#dados"); await p.locator("#perfil").evaluate(el => { const d = el.closest("details"); if (d && !d.open) d.querySelector(":scope > summary").click(); }); await p.fill("#perfil", "Rafa"); await vai(p, "#hoje"); ok("o nome aparece na saudação", /Olá, Rafa\./.test(await txt(p)));
  } catch (e) { R.ok(false, "o teste parou: " + String(e.stack).slice(0, 500)); }
  await b.close(); fim(R.fim());
})();
