// Revisão de domingo no navegador (tela de celular, dados fictícios): linha no Início, vezes da semana, o que fica salvo e o ajuste
// na semana seguinte, junto dos hábitos. (Era o teste do cartão Obra da semana, que saiu do Início em 30/12/2026.)
// Rodar na raiz do repositório: node apps/hub/testes/obra.js   (FOTO=pasta salva capturas)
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
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "America/Sao_Paulo", locale: "pt-BR" });
  await ctx.route("**/fonts.g*/**", r => r.abort()); await gh.rota(ctx);
  await ctx.addInitScript(s => { sessionStorage.setItem("atlas:abriu", "1"); if (!localStorage.getItem("atlas:hub")) localStorage.setItem("atlas:hub", s); }, JSON.stringify(estado()));
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
  const semanas = () => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).semanas || []);
  const abreDia = async () => { if (!(await pg.evaluate(() => document.getElementById("diaTodo").open))) await pg.click("#diaTodo > summary"); await pg.waitForTimeout(200); };
  const foto = async n => { if (process.env.FOTO) await pg.screenshot({ path: process.env.FOTO + "/" + n + ".png" }); };
  await pg.clock.install({ time: DOMINGO });
  await pg.goto(base + "apps/hub/"); await pg.waitForTimeout(900);

  const linha = ".ini-l [data-a=ob-rev]", dia = "#diaTodo";
  ok(await pg.isVisible(linha) && (await pg.textContent(linha)).includes("Revisão de domingo"), "domingo: a revisão é uma linha do Início, à vista");
  ok(!(await pg.textContent(".ini-l")).includes("Arquivado"), "hábito arquivado fica de fora das linhas");
  ok(!(await pg.textContent(".ini-l")).includes("Treino fictício"), "hábito que já passou do alvo da semana (4 de 3) não é cobrado nas linhas");
  await abreDia();
  ok(await pg.isVisible(dia + " [data-a=ob-rev]") && (await pg.textContent(dia + " [data-a=ob-rev]")).includes("2 minutos"), "O dia todo também tem o botão da revisão");
  ok(!(await pg.textContent(dia)).includes("Arquivado") && !(await pg.textContent(dia)).includes("Ajuste desta semana"), "sem hábito arquivado e, ainda, sem ajuste");
  await foto("revisao-inicio");

  await pg.click(linha); await pg.waitForTimeout(250);
  const txt = await pg.textContent("#panel");
  ok(txt.includes("Revisão de domingo"), "abre a revisão");
  ok(txt.includes("6 de 8 vezes"), "estudo 3/5 e treino 4 (conta 3/3): 6 de 8 vezes — " + txt.slice(0, 120));
  ok(txt.includes("(antes: 1)"), "compara com a semana anterior (1)");
  ok((await semanas()).length === 0, "só abrir não salva nada");
  await R.semRolagem(pg, "Revisão de domingo");
  await pg.fill("textarea[name=ok]", "Estudo no ônibus"); await pg.fill("textarea[name=trav]", "Cansaço à noite");
  await pg.fill("textarea[name=aj]", "Treino logo ao chegar, antes do banho"); await foto("revisao-folha");
  await pg.click("form[data-f=ob-rev] button[type=submit]"); await pg.waitForTimeout(300);
  const st = await semanas();
  ok(st.length === 1 && st[0].w === "2026-12-14" && st[0].andares === 6 && st[0].meta === 8, "revisão salva com a semana, os andares e a meta");
  ok(st[0].ok === "Estudo no ônibus" && st[0].trav === "Cansaço à noite" && st[0].aj === "Treino logo ao chegar, antes do banho", "as três respostas ficam salvas");
  ok(!(await pg.$(linha)), "revisão feita sai das linhas do Início"); await abreDia();
  ok((await pg.textContent(dia + " [data-a=ob-rev]")).includes("feita"), "botão vira revisão feita");

  // reabrir mostra o que foi escrito, e salvar de novo não duplica
  await pg.click(dia + " [data-a=ob-rev]"); await pg.waitForTimeout(250);
  ok(await pg.inputValue("textarea[name=aj]") === "Treino logo ao chegar, antes do banho" && await pg.inputValue("textarea[name=ok]") === "Estudo no ônibus", "reabrir mostra as respostas");
  await pg.click("form[data-f=ob-rev] button[type=submit]"); await pg.waitForTimeout(300);
  ok((await semanas()).length === 1, "salvar de novo não cria outra semana");

  // segunda-feira: o ajuste aparece junto dos hábitos
  await pg.clock.setSystemTime(new Date("2026-12-21T07:00:00-03:00"));
  await pg.reload(); await pg.waitForTimeout(900); await abreDia();
  const t2 = await pg.textContent(dia);
  ok(await pg.isVisible(".ob-aj") && t2.includes("Ajuste desta semana") && t2.includes("Treino logo ao chegar"), "na semana seguinte, o ajuste fica junto dos hábitos");
  ok(!(await pg.$(linha)) && (await pg.textContent(dia + " [data-a=ob-rev]")).includes("feita"), "na segunda, a revisão de domingo já feita não volta a pedir");
  const dep = await semanas(); ok(dep.length === 1 && dep[0].w === "2026-12-14" && dep[0].andares === 6 && dep[0].meta === 8 && dep[0].aj === st[0].aj, "a semana salva continua igual (6 de 8) depois de virar a semana");
  await foto("revisao-segunda");
  await pg.click(dia + " [data-a=h-open] >> nth=0"); await pg.waitForTimeout(300);
  ok((await pg.evaluate(() => location.hash)) === "#rotina", "tocar num hábito abre o detalhe em Rotina");

  // segunda sem ter feito a revisão: ainda dá para fazer
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("atlas:hub")); s.semanas = []; localStorage.setItem("atlas:hub", JSON.stringify(s)); location.hash = "inicio"; }); await pg.reload(); await pg.waitForTimeout(700);
  ok(await pg.isVisible(linha), "revisão que ficou para trás continua na linha na segunda"); await pg.click(linha); await pg.waitForTimeout(250);
  ok((await pg.textContent("#panel")).includes("6 de 8 vezes"), "e é sobre a semana que passou (6 de 8)");
  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
