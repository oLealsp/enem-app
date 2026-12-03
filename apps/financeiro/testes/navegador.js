// Teste do Financeiro num navegador de verdade (tela de celular, dados fictícios, GitHub simulado).
// Rodar na raiz do repositório: node apps/financeiro/testes/navegador.js
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/financeiro/";
  const R = relatorio(), ok = R.ok.bind(R), gh = github();
  const b = await chromium.launch();
  const novo = async () => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); await gh.rota(ctx);
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
    return { ctx, pg };
  };
  const est = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:financeiro") || "null"));
  let { ctx, pg } = await novo();
  await pg.goto(URL); await pg.waitForTimeout(400);
  ok(!/claude|notion/i.test(await pg.content()), "nada do Claude nem do Notion na página");
  ok((await pg.getAttribute("a.voltar", "href")) === "../hub/", "botão ← ATLAS volta ao hub");
  ok(await pg.isVisible("#vazio"), "aparelho novo mostra como começar (nada pessoal no código)");
  ok((await pg.textContent("#hSaldo")).includes("R$ 0,00"), "saldo começa zerado");
  await R.semRolagem(pg, "tela vazia");

  // preenche como uma pessoa faria
  await pg.click("#irSim"); await pg.waitForTimeout(500);
  await pg.fill("#f-saldo", "-200,00"); await pg.fill("#f-limite", "300"); await pg.fill("#f-dia", "300"); await pg.fill("#f-meta", "100");
  const prox = await pg.evaluate(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 2); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
  await pg.fill("#f-metames", prox); await pg.dispatchEvent("#f-metames", "change");
  await pg.click("[data-add=renda]"); await pg.keyboard.type("Salário"); await pg.fill("#lRenda .inp input", "2.000,00");
  await pg.click("[data-add=fixos]"); await pg.keyboard.type("Aluguel"); await pg.fill("#lFixos .inp input", "800");
  await pg.click("[data-add=faixas]"); await pg.keyboard.type("Cartão"); const fx = await pg.$$("#lFaixas .inp input"); await fx[0].fill("400"); await fx[1].fill("600");
  await pg.click("[data-add=pend]"); await pg.keyboard.type("Empréstimo"); await pg.fill("#lPend .inp input", "100");
  await pg.click("h1"); await pg.waitForTimeout(400);
  ok(await pg.isHidden("#vazio"), "com dados, some o aviso de começar");
  ok((await pg.textContent("#sobra")).includes("R$ 300,00") && (await pg.textContent("#sobra")).includes("R$ 500,00"), "sobra por mês no pior e no melhor caso: " + await pg.textContent("#sobra"));
  ok((await pg.textContent("#hLim")).includes("Limite usado R$ 200,00"), "uso do limite");
  ok((await pg.$$("#svgProj path")).length >= 2, "gráfico da previsão desenhado");
  ok((await pg.textContent("#lblFim")).includes("pior caso"), "rótulo do mês da meta");
  await R.semRolagem(pg, "simular preenchido");
  // pendência paga sai da conta; desfazer remoção
  const antes = await pg.textContent("#pendTot");
  await pg.click("#lPend .st"); await pg.waitForTimeout(200);
  ok(antes.includes("100,00") && (await pg.textContent("#pendTot")).includes("R$ 0,00"), "marcar Pago tira a pendência da previsão");
  await pg.click("#lFixos .x"); await pg.waitForTimeout(150); await pg.click("#undoBtn"); await pg.waitForTimeout(150);
  ok((await est(pg)).fixos.length === 1, "desfazer volta o gasto removido");
  // acompanhamento do mês
  await pg.check("#mes .chk input"); await pg.fill("#mes .rowin input", "1.900,00"); await pg.waitForTimeout(400);
  ok((await pg.textContent("#mDif")).includes("Abaixo do previsto em R$ 100,00"), "previsto x realizado do mês");
  // para confirmar
  await pg.fill("#confIn", "Cobrança desconhecida de R$ 12"); await pg.click("#confForm button"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#conf")).includes("Cobrança desconhecida"), "anota item para confirmar");
  await pg.reload(); await pg.waitForTimeout(400);
  const e1 = await est(pg);
  ok(e1.saldo === -20000 && e1.renda[0].v === 200000 && e1.faixas[0].max === 60000 && e1.conf.length === 1, "tudo continua depois de recarregar");

  // extrato CSV
  const csv = path.join(os.tmpdir(), "extrato-teste.csv");
  fs.writeFileSync(csv, "data;descrição;valor;categoria\n01/11/2026;Juros limite;-15,00;juros\n06/11/2026;Salário;2.000,00;salario\n07/11/2026;Mercado;-150,00;comida\n09/11/2026;Aluguel;-800,00;moradia\n");
  await pg.click("[data-imp=csv]"); await pg.setInputFiles("#impf", csv); await pg.waitForTimeout(500);
  ok(await pg.isVisible("#extCheio"), "extrato importado aparece");
  ok((await pg.textContent("#cats")).includes("Moradia") && (await pg.textContent("#kpis")).includes("R$ 15,00"), "categorias e juros calculados do extrato");
  ok((await pg.$$("#svgSaldo path")).length >= 3, "saldo dia a dia desenhado");
  await pg.click("[data-imp=csv]"); await pg.setInputFiles("#impf", csv); await pg.waitForTimeout(300);
  ok((await est(pg)).extrato.length === 4, "importar o mesmo extrato de novo não duplica");
  await R.semRolagem(pg, "com extrato");

  // exportar / importar
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#expBtn")]);
  const expf = await dl.path(); const exp = JSON.parse(fs.readFileSync(expf, "utf8"));
  ok(exp.tipo === "atlas-financeiro" && exp.dados.extrato.length === 4, "exportar baixa um arquivo JSON: " + dl.suggestedFilename());
  await pg.click("#zerar"); await pg.waitForTimeout(300);
  ok((await est(pg)).renda.length === 0, "apagar tudo zera");
  await pg.click("[data-imp=json]"); await pg.setInputFiles("#impf", expf); await pg.waitForTimeout(400);
  ok((await est(pg)).renda.length === 1 && (await est(pg)).extrato.length === 4, "importar o arquivo exportado devolve tudo");

  // sincronização
  await pg.fill("#sytk", TK); await pg.click("#syForm button"); await pg.waitForTimeout(800);
  const rem = gh.ler("atlas/financeiro.json");
  ok(rem && rem.renda && rem.renda[0].n === "Salário", "envia para atlas/financeiro.json");
  ok(!JSON.stringify(rem).includes(TK), "a chave não vai para o arquivo");
  const o = await novo();
  await o.ctx.addInitScript(tk => localStorage.setItem("atlas:sync-token", tk), TK);
  await o.pg.goto(URL); await o.pg.waitForTimeout(900);
  ok((await est(o.pg)).saldo === -20000 && (await o.pg.textContent("#hSaldo")).includes("200,00"), "notebook recebe os dados do celular");
  ok((await o.pg.textContent("#status")).includes("Sincronizado"), "status mostra Sincronizado");

  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(((await p2.textContent("#hSaldo").catch(() => "")) || "").includes("200,00"), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
