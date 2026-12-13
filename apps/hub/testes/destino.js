// Destino no navegador (tela de celular, dados fictícios): PIN, sigilo, contagem, recaída com recorde, trancar.
// Rodar na raiz do repositório: node apps/hub/testes/destino.js
const { chromium } = require("playwright");
const { servidor, github, relatorio } = require("../../../shared/testes/apoio-navegador.js");
const R = relatorio(), ok = R.ok.bind(R);
const NOME = "Hábito fictício";

(async () => {
  const { srv, base } = await servidor(), gh = github();
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route("**/fonts.g*/**", r => r.abort()); await gh.rota(ctx);
  await ctx.addInitScript(() => sessionStorage.setItem("atlas:abriu", "1"));
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
  await pg.goto(base + "apps/hub/"); await pg.waitForTimeout(800);
  const abre = async () => { await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150); await pg.click("[data-a=destino]"); await pg.waitForTimeout(200); };

  ok(await pg.isVisible("[data-a=destino]"), "botão Destino no Início");
  await abre();
  ok(await pg.isVisible("#dp2"), "primeira vez pede para criar o PIN");
  await pg.fill("#dp1", "12"); await pg.fill("#dp2", "12"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#dmsg")).includes("4 a 8"), "PIN curto recusado");
  await pg.fill("#dp1", "2468"); await pg.fill("#dp2", "2469"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#dmsg")).includes("iguais"), "PINs diferentes recusados");
  await pg.fill("#dp1", "2468"); await pg.fill("#dp2", "2468"); await pg.press("#dp2", "Enter"); await pg.waitForTimeout(600);
  ok(await pg.isVisible("[data-a=d-novo]"), "PIN criado abre a lista (Enter funciona)");
  const cfg = await pg.evaluate(() => localStorage.getItem("atlas:destino:pin"));
  ok(cfg && !cfg.includes("2468") && cfg.includes("hash"), "só o resumo do PIN fica guardado");

  // novo item, limpo há 3 dias e 2 horas
  await pg.click("[data-a=d-novo]");
  ok((await pg.$$(".dtipo")).length === 8, "8 tipos com emblema para escolher");
  await pg.fill("#dn", NOME); await pg.click("[data-a=d-tipo][data-k=redes]"); await pg.waitForTimeout(100);
  ok(await pg.inputValue("#dn") === NOME && await pg.isVisible("#dm") && !(await pg.isVisible("#dc")), "trocar o tipo mantém o nome; Redes pede minutos por dia");
  await pg.click("[data-a=d-tipo][data-k=bebida]"); await pg.waitForTimeout(100);
  ok(await pg.isVisible("#dc"), "Bebida pede quanto gastava por dia");
  await pg.fill("#dc", "12,50");
  await pg.evaluate(() => { const d = new Date(Date.now() - (3 * 864e5 + 2 * 36e5)); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); document.getElementById("dd").value = d.toISOString().slice(0, 16); });
  await pg.click("[data-a=d-salva]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#dT")).trim() === "3", "contagem mostra 3 dias: " + await pg.textContent("#dT"));
  ok((await pg.$$eval(".dmed.on small", x => x.map(e => e.textContent))).join(",") === "1 dia,3 dias", "marcos de 1 e 3 dias conquistados");
  ok((await pg.textContent(".dganho")).includes("R$ 38,54") , "mostra o dinheiro que ficou (3 dias e 2 h × R$ 12,50 por dia): " + await pg.textContent(".dganho"));
  ok((await pg.$$("svg.demb")).length >= 1, "emblema do tipo aparece");
  ok((await pg.textContent(".dst")).includes("1 semana"), "mostra o próximo marco (1 semana)");
  await R.semRolagem(pg, "Destino aberto");

  // recaída: zera e guarda o recorde
  await pg.click("[data-a=d-recai]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#dT")).trim() === "0", "recaída zera a contagem");
  ok((await pg.textContent(".dstat")).replace(/\s/g, "").includes("Recorde3dias"), "recorde de 3 dias guardado");
  ok((await pg.$$eval(".dmed.on", x => x.length)) === 2, "marcos ganhos continuam");
  const S = await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")));
  ok(S.destino.length === 1 && S.destino[0].quedas.length === 1 && S.destino[0].tipo === "bebida" && S.destino[0].custo === 1250, "fica no estado do ATLAS com tipo e custo (sincroniza junto)");

  // sigilo: fechar tranca; nada do Destino aparece fora
  await pg.click("[data-a=d-lista]"); await pg.click("[data-a=close]"); await pg.waitForTimeout(200);
  for (const v of ["inicio", "agenda", "tarefas", "metas", "rotina"]) { await pg.evaluate(v => location.hash = v, v); await pg.waitForTimeout(150); ok(!(await pg.textContent("body")).includes(NOME), "nome não aparece em #" + v); }
  await abre();
  ok(await pg.isVisible("#dp1") && !(await pg.textContent("#panel")).includes(NOME), "reabrir pede o PIN e não mostra nada antes");
  await pg.fill("#dp1", "1111"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#dmsg")).includes("errado"), "PIN errado avisa");
  for (let i = 0; i < 4; i++) { await pg.fill("#dp1", "1111"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(450); }
  ok(await pg.isDisabled("#dp1"), "5 erros seguidos: espera");
  await pg.evaluate(() => __destino.liberar()); await pg.waitForTimeout(100);
  await pg.fill("#dp1", "2468"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#panel")).includes(NOME), "PIN certo abre");
  // sair do app tranca
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await pg.waitForTimeout(150);
  ok(!(await pg.textContent("#panel")).includes(NOME) && await pg.isVisible("#dp1"), "sair do app tranca na hora");
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); });

  // esqueci o PIN: pedido de 24 h, contagem continua
  await pg.click("[data-a=d-esqueci]"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#panel")).includes("Libera em"), "pedido de PIN novo mostra quando libera");
  await pg.evaluate(() => localStorage.setItem("atlas:destino:reset", JSON.stringify(Date.now() - 864e5 - 1000))); await pg.evaluate(() => __destino.render());
  ok(await pg.isVisible("#dp2"), "depois de 24 h deixa criar PIN novo");
  await pg.fill("#dp1", "9999"); await pg.fill("#dp2", "9999"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(600);
  ok((await pg.textContent("#panel")).includes(NOME), "PIN novo e a contagem continua lá");

  // recarregar mantém tudo
  await pg.reload(); await pg.waitForTimeout(800); await abre();
  await pg.fill("#dp1", "9999"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#panel")).includes(NOME), "depois de recarregar, abre com o PIN novo e o item continua");
  await b.close(); srv.close(); process.exit(R.fim());
})();
