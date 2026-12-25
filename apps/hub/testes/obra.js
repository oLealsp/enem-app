// Obra da semana no navegador (tela de celular, dados fictícios): andares, revisão de domingo e ajuste no Início.
// Rodar na raiz do repositório: node apps/hub/testes/obra.js   (FOTO=1 salva capturas em /tmp)
const { chromium } = require("playwright");
const { servidor, github, relatorio } = require("../../../shared/testes/apoio-navegador.js");
const R = relatorio(), ok = R.ok.bind(R);
const DOMINGO = new Date("2026-12-20T09:00:00-03:00");
const estado = () => ({ v: 3, nome: "Teste", atualizado: 1, habits: [
  { id: "ha", n: "Estudo fictício", type: "num", unit: "min", target: 60, fn: 5, fp: 7, c: "#2F7BEA", created: "2026-11-01",
    log: { "2026-12-08": 30, "2026-12-14": 20, "2026-12-15": 45, "2026-12-17": 15 } },
  { id: "hb", n: "Treino fictício", type: "bool", target: 1, fn: 3, fp: 7, c: "#E0533D", created: "2026-11-01",
    log: { "2026-12-15": 1, "2026-12-16": 1, "2026-12-18": 1, "2026-12-19": 1 } },
  { id: "hc", n: "Arquivado", type: "bool", target: 1, fn: 1, fp: 1, c: "#0E9AA7", arch: true, log: { "2026-12-15": 1 } }] });

(async () => {
  const { srv, base } = await servidor(), gh = github();
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route("**/fonts.g*/**", r => r.abort()); await gh.rota(ctx);
  await ctx.addInitScript(s => { sessionStorage.setItem("atlas:abriu", "1"); if (!localStorage.getItem("atlas:hub")) localStorage.setItem("atlas:hub", s); }, JSON.stringify(estado()));
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
  await pg.clock.install({ time: DOMINGO });
  await pg.goto(base + "apps/hub/"); await pg.waitForTimeout(900);

  const card = ".obra";
  ok(await pg.isVisible(card), "cartão Obra da semana no Início");
  const txt = await pg.textContent(card);
  ok(txt.includes("6 de 8 andares"), "estudo 3/5 e treino 4 (conta 3/3): 6 de 8 andares — " + txt.slice(0, 80));
  ok(txt.includes("Semana passada: 1 andar"), "semana anterior aparece");
  ok(!txt.includes("Arquivado"), "hábito arquivado fica de fora");
  ok(txt.includes("4/3"), "mostra quando passou do alvo");
  ok(await pg.isVisible("[data-a=ob-rev]"), "domingo: botão da revisão");
  if (process.env.FOTO) { await pg.waitForTimeout(2500); await pg.locator(card).screenshot({ path: "/tmp/obra-cartao.png" }); }

  await pg.click("[data-a=ob-rev]"); await pg.waitForTimeout(250);
  ok((await pg.textContent("#panel")).includes("Revisão de domingo"), "abre a revisão");
  await pg.fill("textarea[name=ok]", "Estudo no ônibus"); await pg.fill("textarea[name=trav]", "Cansaço à noite");
  await pg.fill("textarea[name=aj]", "Treino logo ao chegar, antes do banho");
  if (process.env.FOTO) await pg.screenshot({ path: "/tmp/obra-revisao.png" });
  await pg.click("form[data-f=ob-rev] button[type=submit]"); await pg.waitForTimeout(300);
  const st = await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).semanas);
  ok(st && st.length === 1 && st[0].w === "2026-12-14" && st[0].andares === 6 && st[0].meta === 8, "revisão salva com a semana e os andares");
  ok((await pg.textContent(card)).includes("feita"), "botão vira revisão feita");

  // segunda-feira: o ajuste aparece no Início
  await pg.clock.setSystemTime(new Date("2026-12-21T07:00:00-03:00"));
  await pg.reload(); await pg.waitForTimeout(900);
  const t2 = await pg.textContent(card);
  ok(t2.includes("Ajuste desta semana") && t2.includes("Treino logo ao chegar"), "na semana seguinte, o ajuste fica no Início");
  ok(t2.includes("Semana passada: 6 andares"), "semana passada atualizou");
  ok(t2.includes("feita"), "na segunda, a revisão de domingo já feita não volta a pedir");
  if (process.env.FOTO) await pg.locator(card).screenshot({ path: "/tmp/obra-segunda.png" });
  await pg.click(".ob-c[data-id=hb]"); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).habits.find(h => h.id === "hb").log["2026-12-21"]) === 1, "o círculo marca o hábito de hoje num toque");
  await pg.click(".ob-r .ob-nm >> nth=0"); await pg.waitForTimeout(300);
  ok((await pg.evaluate(() => location.hash)) === "#rotina", "tocar num hábito abre o detalhe em Rotina");
  await b.close(); srv.close(); process.exit(R.fim());
})();
