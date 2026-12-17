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
  // despesas (07/12/2026): adicionar abre os detalhes com o nome em foco
  const campoD = async (i, k, v) => { const id = (await est(pg)).fixos[i].id, sel = '[data-f="' + id + ':' + k + '"]'; await pg.fill(sel, v); await pg.dispatchEvent(sel, "change"); await pg.waitForTimeout(150); };
  const tipoD = async (i, t) => { const id = (await est(pg)).fixos[i].id; await pg.click('[data-f="' + id + ':n"] ~ .tipos >> text=' + t); await pg.waitForTimeout(250); };
  await pg.click("#addDesp"); await pg.keyboard.type("Aluguel"); await pg.waitForTimeout(400); await campoD(0, "v", "800");
  await pg.click("#addDesp"); await pg.keyboard.type("Cartão"); await pg.waitForTimeout(400);
  await tipoD(1, "Variável"); await campoD(1, "v", "400"); await campoD(1, "max", "600");
  await pg.click("[data-add=pend]"); await pg.keyboard.type("Empréstimo"); await pg.fill("#lPend .inp input", "100");
  await pg.click("h1"); await pg.waitForTimeout(400);
  ok(await pg.isVisible("#t-planejar") && await pg.isHidden("#t-inicio"), "Começar leva para a aba Planejar");
  ok(await pg.isHidden("#vazio"), "com dados, some o aviso de começar");
  ok((await pg.textContent("#sobra")).includes("R$ 300,00") && (await pg.textContent("#sobra")).includes("R$ 500,00"), "sobra por mês no pior e no melhor caso: " + await pg.textContent("#sobra"));
  ok((await pg.textContent("#hLim")).includes("Limite usado R$ 200,00"), "uso do limite");
  await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(300);
  ok((await pg.$$("#svgProj path")).length >= 2, "gráfico da previsão desenhado no Início");
  const hero = await pg.evaluate(() => { const h = document.querySelector(".hero2"); return [getComputedStyle(h).backgroundImage.includes("gradient"), getComputedStyle(document.querySelector("#hSaldo")).color]; });
  ok(hero[0] && hero[1] === "rgb(233, 223, 196)", "cartão principal na cor da moeda, saldo em marfim");
  const nb = await pg.evaluate(() => { const n = document.getElementById("nav"), r = n.getBoundingClientRect(); return [getComputedStyle(n).position, Math.round(r.bottom), innerHeight, n.querySelectorAll("a").length]; });
  ok(nb[0] === "fixed" && Math.abs(nb[1] - nb[2]) <= 1 && nb[3] === 6, "barra com 6 abas embaixo (Compras entrou)");
  await pg.click("[data-ir=planejar]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#lblFim")).includes("pior caso"), "rótulo do mês da meta");
  await R.semRolagem(pg, "simular preenchido");
  // pendência paga sai da conta; desfazer remoção
  const antes = await pg.textContent("#pendTot");
  await pg.click("#lPend .st"); await pg.waitForTimeout(200);
  ok(antes.includes("100,00") && (await pg.textContent("#pendTot")).includes("R$ 0,00"), "marcar Pago tira a pendência da previsão");
  await pg.click("#lDesp .ddet .perigo"); await pg.waitForTimeout(150); ok((await est(pg)).fixos.length === 1, "remover a despesa");
  await pg.click("#undoBtn"); await pg.waitForTimeout(150);
  ok((await est(pg)).fixos.length === 2, "desfazer volta a despesa removida");
  ok((await est(pg)).fixos[1].tipo === "variavel" && (await est(pg)).fixos[1].max === 60000, "despesa variável com mínimo e máximo");
  // acompanhamento do mês
  await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(200);
  // saldo de hoje acompanha o mês (08/12/2026): conta paga sai, renda recebida entra, e o aviso deixa voltar
  ok((await pg.textContent("#hEm")) === "Atualizado hoje", "o cartão diz quando o saldo foi atualizado");
  await pg.check("#mes .chk input"); await pg.waitForTimeout(300);
  { const s1 = (await est(pg)).saldo; ok(s1 < -20000 && (await pg.textContent("#aviso")).includes("Não descontar"), "conta deste mês marcada paga sai do saldo: " + s1); }
  await pg.click("#aviso button"); await pg.waitForTimeout(200);
  ok((await est(pg)).saldo === -20000, "Não descontar volta o saldo");
  await pg.uncheck("#mes .chk input"); await pg.waitForTimeout(200);
  ok((await est(pg)).saldo > -20000, "desmarcar devolve ao saldo"); await pg.click("#aviso button"); await pg.waitForTimeout(200);
  await pg.check("#mes .chk input"); await pg.waitForTimeout(200); await pg.click("#aviso button"); await pg.waitForTimeout(200);
  await pg.fill("#mes .rowin input", "1.900,00"); await pg.press("#mes .rowin input", "Tab"); await pg.waitForTimeout(400);
  ok((await est(pg)).saldo === 170000 && (await pg.textContent("#aviso")).includes("Não somar"), "renda recebida neste mês entra no saldo");
  await pg.click("#aviso button"); await pg.waitForTimeout(200);
  ok((await est(pg)).saldo === -20000, "Não somar volta o saldo");
  ok((await pg.textContent("#mDif")).includes("Abaixo do previsto em R$ 100,00"), "previsto x realizado do mês");
  // gasto fixo "a partir de" (07/12/2026): não aparece no mês atual, aparece do mês dele em diante e entra na previsão só a partir dele
  const mesQueVem = await pg.evaluate(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
  await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
  const sobraAntes = await pg.textContent("#sobra");
  await pg.click("#addDesp"); await pg.keyboard.type("Parcela nova"); await pg.waitForTimeout(400); await campoD(2, "v", "50");
  await campoD(2, "desde", mesQueVem);
  ok((await est(pg)).fixos[2].desde === mesQueVem, "a partir de fica salvo (" + mesQueVem + ")");
  ok((await pg.textContent("#sobra")) !== sobraAntes && (await pg.textContent("#sobra")).includes("R$ 250,00"), "a partir do mês que vem, a sobra por mês já desconta: " + await pg.textContent("#sobra"));
  ok((await pg.textContent("#lDesp")).includes("começa em"), "no mês atual a despesa mostra quando começa");
  await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(250);
  ok(!(await pg.textContent("#mes")).includes("Parcela nova"), "no mês atual o gasto que ainda não começou não aparece");
  await pg.click("#tabs button:nth-child(2)"); await pg.waitForTimeout(250);
  ok((await pg.textContent("#mes")).includes("Parcela nova paga"), "no mês que vem ele aparece para marcar");
  await pg.click("#tabs button:nth-child(1)"); await pg.waitForTimeout(150);
  await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
  // parcelada termina sozinha
  await tipoD(2, "Parcelada"); await campoD(2, "parc", "1");
  ok((await est(pg)).fixos[2].tipo === "parcelada" && (await est(pg)).fixos[2].parc === 1 && (await pg.textContent("#lDesp")).includes("Termina sozinha"), "parcelada com nº de parcelas e fim");
  // campos de pagamento e sugestão
  await pg.click("#criaCampos"); await pg.waitForTimeout(250);
  ok((await est(pg)).campos.length === 1 && (await est(pg)).campos[0].renda === (await est(pg)).renda[0].id, "um campo por renda, ligado a ela");
  await pg.click("#cfgCampos summary"); await pg.click("#addCampo"); await pg.keyboard.type("Adiantamento"); await pg.waitForTimeout(400);
  ok((await est(pg)).campos[1].tipo === "dia" && (await est(pg)).campos[1].d === 20, "campo novo: dia 20 do mês");
  await campoD(0, "venc", "25");
  const antesSug = (await est(pg)).fixos.map(f => f.campo).join();
  await pg.click("#sugDesp"); await pg.waitForTimeout(200);
  ok(await pg.isVisible("#sugBox") && (await pg.textContent("#sugBox")).includes("Aluguel (dia 25)"), "sugestão mostra antes o que muda");
  ok((await est(pg)).fixos.map(f => f.campo).join() === antesSug, "nada muda antes de Aplicar");
  await pg.click("#sugOk"); await pg.waitForTimeout(250);
  const ca = await est(pg);
  ok(ca.fixos[0].campo === ca.campos[1].id, "aplicar: o aluguel do dia 25 vai para o campo do dia 20");
  await pg.click("#sugVolta"); await pg.waitForTimeout(200);
  ok((await est(pg)).fixos.map(f => f.campo).join() === antesSug, "desfazer a sugestão volta como estava");
  await pg.click("#sugDesp"); await pg.waitForTimeout(150); await pg.click("#sugOk"); await pg.waitForTimeout(200); await pg.click("#sugNao");
  ok((await pg.$$("#lDesp .mv")).length === 3, "cada despesa tem o botão → para trocar de campo");
  await R.semRolagem(pg, "despesas por campo");
  await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(250);
  const grupos = await pg.$$eval("#mes .mgrp", e => e.map(x => x.textContent));
  ok(grupos.length === 2 && grupos[1].startsWith("Adiantamento"), "Mês separado por campo: " + grupos.join(" | "));
  // ✎: valor deste mês e observação, e já marca paga (07/12/2026)
  { const st = await est(pg), id = st.fixos[0].id, ym = st.tab, sel = '#mes [data-mid="' + id + '"]', s0 = st.saldo, pago0 = !!(st.meses[ym] || { pago: {} }).pago[id];
    await pg.click(sel + " .ed"); await pg.waitForTimeout(150);
    ok((await pg.inputValue(sel + " .mv-v")) === "800,00", "✎ abre com o valor previsto");
    await pg.fill(sel + " .mv-v", "823,40"); await pg.fill(sel + " .mv-o", "paguei na conta da sobrinha");
    await pg.click(sel + ' [data-mv="pago"]'); await pg.waitForTimeout(300);
    const m = (await est(pg)).meses[ym];
    ok(m.val[id] === 82340 && m.obs[id] === "paguei na conta da sobrinha" && m.pago[id] === true, "salvar guarda valor do mês, observação e marca paga");
    ok((await pg.textContent(sel)).includes("Obs.: paguei na conta da sobrinha") && (await pg.textContent(sel)).includes("R$ 823,40 (previsto R$ 800,00)"), "a conta mostra o valor do mês e a observação");
    ok((await pg.isChecked(sel + " input[type=checkbox]")), "fica marcada como paga");
    ok((await est(pg)).saldo === s0 - (pago0 ? 2340 : 82340), "✎ tira do saldo o valor pago (ou só a diferença, se já estava paga)");
    await pg.click(sel + " .ed"); await pg.waitForTimeout(150); await pg.click(sel + ' [data-mv="prev"]'); await pg.waitForTimeout(250);
    ok((await est(pg)).meses[ym].val[id] === null && !(await pg.textContent(sel)).includes("previsto"), "voltar ao previsto");
    ok((await est(pg)).saldo === s0 - (pago0 ? 0 : 80000), "voltar ao previsto acerta o saldo pela diferença");
    await pg.uncheck(sel + " input[type=checkbox]"); await pg.waitForTimeout(150);
    ok((await est(pg)).saldo === s0 + (pago0 ? 80000 : 0), "desmarcar devolve ao saldo");
    if ((await est(pg)).saldo !== s0) { await pg.click("#aviso button"); await pg.waitForTimeout(200); }
    ok((await est(pg)).saldo === s0, "Não devolver mantém o saldo"); }
  await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
  { const id = (await est(pg)).fixos[2].id; await pg.click('[data-f="' + id + ':n"] ~ .acoes .perigo'); await pg.waitForTimeout(200); }
  ok((await est(pg)).fixos.length === 2, "remover o gasto de teste");
  await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(200);
  // para confirmar
  await pg.fill("#confIn", "Cobrança desconhecida de R$ 12"); await pg.click("#confForm button"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#conf")).includes("Cobrança desconhecida"), "anota item para confirmar");
  await pg.reload(); await pg.waitForTimeout(400);
  ok(await pg.isVisible("#t-mes"), "recarregar mantém a aba aberta");
  const e1 = await est(pg);
  ok(e1.saldo === -20000 && e1.renda[0].v === 200000 && e1.fixos[1].max === 60000 && e1.conf.length === 1, "tudo continua depois de recarregar");

  // lançamento rápido, orçamento, histórico do saldo e olhinho (10/12/2026)
  {
    await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
    const cartao = (await est(pg)).fixos.find(f => f.tipo === "variavel").id;
    // ligar categoria a despesa saiu da tela em 14/12/2026: uma ligação antiga (dados de antes) continua valendo
    ok(!(await pg.$("#lCatG select")) && !(await pg.textContent("#cCats")).includes("Ligue a categoria"), "Categorias não oferecem mais ligar a uma despesa");
    ok(await pg.isHidden("#cOrc"), "sem ligação antiga, o Início não mostra o Orçamento do mês");
    {
      const t = await pg.evaluate(id => { const o = JSON.parse(localStorage.getItem("atlas:financeiro")); o.cats.find(c => c.id === "cg-alim").desp = id; return JSON.stringify(o); }, cartao);
      await pg.goto(URL + "logica.js"); await pg.evaluate(t => localStorage.setItem("atlas:financeiro", t), t); await pg.goto(URL + "#planejar"); await pg.waitForTimeout(500);
    }
    ok((await est(pg)).cats.find(c => c.id === "cg-alim").desp === cartao, "categoria Alimentação ligada à despesa Cartão (dado antigo)");
    await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(300);
    const pagoCartao = !!((await est(pg)).meses[await pg.evaluate(() => new Date().toISOString().slice(0, 7))] || { pago: {} }).pago[cartao];
    const pior0 = await pg.textContent("#saldoPior");
    await pg.click("#t-inicio .rapido [data-lancar=gasto]"); await pg.waitForTimeout(200);
    ok(await pg.isVisible("#folha") && await pg.evaluate(() => document.activeElement.id === "fValor"), "− Gasto abre a folha com o valor em foco");
    await pg.fill("#fValor", "45,90"); await pg.click("#fCats [data-fc=cg-alim]"); await pg.waitForTimeout(100);
    ok((await pg.textContent("#fInfo")).includes(": R$ 0,00 de R$ 600,00"), "a folha mostra quanto já foi do orçamento: " + await pg.textContent("#fInfo"));
    await pg.fill("#fObs", "almoço com o pessoal"); await pg.click("#fOk"); await pg.waitForTimeout(300);
    let e = await est(pg);
    ok(await pg.isHidden("#folha") && e.lanc.length === 1 && e.lanc[0].v === -4590 && e.lanc[0].obs === "almoço com o pessoal", "Lançar grava o gasto com categoria e observação");
    ok(e.saldo === -24590 && (await pg.textContent("#hSaldo")).includes("245,90"), "o saldo muda na hora");
    ok((await pg.textContent("#aviso")).includes("faltam R$ 554,10"), "o aviso diz quanto falta no orçamento: " + await pg.textContent("#aviso"));
    ok(await pg.isVisible("#cOrc") && (await pg.textContent("#orc")).includes("R$ 45,90 de R$ 600,00"), "Início mostra o orçamento do mês: " + await pg.textContent("#orc"));
    const pior1 = await pg.textContent("#saldoPior");
    ok(pagoCartao ? pior1 !== pior0 : pior1 === pior0, "gasto dentro do orçamento não conta duas vezes na previsão (" + pior0 + " → " + pior1 + ")");
    await pg.click("#t-inicio .rapido [data-lancar=receita]"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#fTit")) === "Nova receita" && (await pg.$$eval("#fCats [data-fc]", bs => bs.map(b => b.textContent))).includes("Freela"), "+ Receita mostra as categorias de receita");
    await pg.fill("#fValor", "100"); await pg.click("#fCats [data-fc=cr-freela]"); await pg.fill("#fObs", "conserto do PC"); await pg.click("#fOk"); await pg.waitForTimeout(300);
    ok((await est(pg)).saldo === -14590, "receita soma no saldo"); const e0 = (await est(pg)).lanc[1];
    await pg.click("#aviso button"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.saldo === -24590 && e.lanc.length === 1 && e.apagados.includes(e0.id), "Desfazer tira a receita e devolve o saldo");
    await pg.click("#hSaldo"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#t-extrato") && await pg.isVisible("#cHist"), "tocar no saldo abre o histórico");
    const hl = await pg.textContent("#hLista");
    ok(hl.includes("Alimentação") && hl.includes("almoço com o pessoal") && hl.includes("−R$ 45,90") && hl.includes("saldo −R$ 245,90"), "histórico mostra o gasto, a observação e o saldo depois: " + hl.slice(0, 120));
    ok((await pg.textContent("#hResumo")).includes("R$ 45,90"), "resumo do mês: o que saiu");
    await pg.click("#hLista [data-hl]"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#fTit")) === "Editar gasto" && (await pg.inputValue("#fValor")) === "45,90", "tocar na linha abre para corrigir");
    await pg.fill("#fValor", "50"); await pg.click("#fOk"); await pg.waitForTimeout(250);
    ok((await est(pg)).saldo === -25000 && (await est(pg)).lanc[0].v === -5000, "corrigir o valor acerta o saldo pela diferença");
    await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(250);
    ok((await pg.textContent("#mes")).includes("já lançado R$ 50,00"), "a conta ligada mostra no Mês o que já foi lançado");
    // olhinho
    await pg.click("#olho"); await pg.waitForTimeout(250); await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(900);
    ok((await pg.textContent("#hSaldo")).includes("••••") && !(await pg.textContent("#t-inicio")).match(/\d,\d\d/), "olhinho esconde todos os valores do Início");
    ok(!(await pg.textContent("#cHist")).match(/\d,\d\d/), "e do histórico: " + ((await pg.textContent("#cHist")).match(/.{30}\d,\d\d.{10}/) || [""])[0]);
    ok((await pg.evaluate(() => getComputedStyle(document.getElementById("f-saldo")).webkitTextSecurity)) === "disc", "campos de valor ficam com bolinhas");
    await pg.reload(); await pg.waitForTimeout(400);
    ok((await pg.textContent("#hSaldo")).includes("••••") && (await pg.getAttribute("#olho", "aria-pressed")) === "true", "continua escondido ao reabrir");
    ok((await est(pg)).saldo === -25000, "esconder não mexe nos dados");
    await pg.click("#olho"); await pg.waitForTimeout(250);
    ok((await pg.textContent("#hSaldo")).includes("250,00"), "tocar de novo mostra os valores");
    await R.semRolagem(pg, "Início com orçamento");
    // apagar o lançamento devolve o saldo; saldo corrigido à mão entra no histórico
    await pg.click("#hSaldo"); await pg.waitForTimeout(250); await pg.click("#hLista [data-hl]"); await pg.waitForTimeout(200);
    await pg.click("#fApagar"); await pg.waitForTimeout(250);
    ok((await est(pg)).saldo === -20000 && (await est(pg)).lanc.length === 0, "apagar o lançamento devolve o valor ao saldo");
    await R.semRolagem(pg, "histórico");
    await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
    await pg.fill("#f-saldo", "-210,00"); await pg.click("h1"); await pg.waitForTimeout(200);
    e = await est(pg); const aj = e.movs.find(m => m.t === "ajuste");
    ok(aj && aj.v === -1000, "saldo corrigido à mão entra no histórico pela diferença");
    await pg.fill("#f-saldo", "-200,00"); await pg.click("h1"); await pg.waitForTimeout(200);
    await pg.click("#nav [data-t=extrato]"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#hLista")).includes("Saldo corrigido à mão") && (await pg.textContent("#hLista")).includes("saldo −R$ 200,00"), "o histórico mostra as correções e termina no saldo de hoje");
  }

  // Dá para gastar?, gasto planejado e saldo até o próximo pagamento (10/12/2026). Estado conhecido, depois volta o de antes.
  {
    const antes = await pg.evaluate(() => localStorage.getItem("atlas:financeiro"));
    const hoje = await pg.evaluate(() => FinLogica.isoHoje()), ym = hoje.slice(0, 7);
    const amanha = await pg.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return FinLogica.isoHoje(d); });
    // grava fora do app (o app salva o que tem na memória ao sair da página)
    const grava = async t => { await pg.goto(URL + "logica.js"); await pg.evaluate(t => localStorage.setItem("atlas:financeiro", t), t); await pg.goto(URL); await pg.waitForTimeout(500); };
    await grava(JSON.stringify({ saldo: 100000, limite: 50000, juros: 8, cen: "conservador",
      renda: [{ id: "sal", n: "Salário", v: 300000 }], fixos: [{ id: "alu", n: "Aluguel", v: 80000, venc: 5 }],
      meses: { [ym]: { rec: { sal: "3.000,00" }, pago: { alu: true } } } }));
    await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(300);
    await pg.click("#irViavel"); await pg.waitForTimeout(250);
    ok(await pg.isVisible("#vFolha") && await pg.evaluate(() => document.activeElement.id === "vValor"), "Dá para gastar? abre com o valor em foco");
    ok((await pg.textContent("#vRes")).includes("Até R$ 1.000 fica tudo no verde hoje"), "sem valor, já mostra até quanto dá: " + await pg.textContent("#vRes"));
    const sinal = async v => { await pg.fill("#vValor", v); await pg.waitForTimeout(350); return pg.getAttribute("#vRes .vres", "class"); };
    ok((await sinal("200")).includes("n0") && (await pg.textContent("#vRes")).includes("Pode gastar"), "R$ 200: verde, pode gastar");
    ok((await pg.textContent("#vRes")).includes("Contas em dia") && await pg.isHidden("#vRes .vperg"), "verde explica o motivo e não faz as perguntas");
    ok((await sinal("1200")).includes("n1") && (await pg.textContent("#vRes")).includes("Entra no cheque especial"), "R$ 1.200: amarelo, entra no cheque especial");
    ok(await pg.isVisible("#vRes .vperg"), "amarelo mostra as 3 perguntas antes de decidir");
    ok((await sinal("2000")).includes("n2") && (await pg.textContent("#vRes")).includes("Passa do limite"), "R$ 2.000: vermelho, passa do limite");
    await pg.click("#vFolha .fh .x"); await pg.click("#olho"); await pg.waitForTimeout(250);
    await pg.click("#irViavel"); await pg.fill("#vValor", "2000"); await pg.waitForTimeout(350);
    ok(!(await pg.textContent("#vRes")).match(/\d,\d\d|R\$ \d/), "olhinho esconde os valores da resposta: " + (await pg.textContent("#vRes")).slice(0, 80));
    await pg.click("#vFolha .fh .x"); await pg.click("#olho"); await pg.waitForTimeout(250); await pg.click("#irViavel"); await pg.waitForTimeout(200);
    // planejar para amanhã
    await pg.fill("#vValor", "300"); await pg.click("#vCats [data-vc=cg-lazer]"); await pg.fill("#vObs", "rolê com o pessoal");
    await pg.click("#vQuando [data-vq=outro]"); await pg.fill("#vData", amanha); await pg.dispatchEvent("#vData", "change"); await pg.waitForTimeout(300);
    ok((await pg.textContent("#vPlanejar")).startsWith("Planejar para ") && await pg.isHidden("#vLancar"), "dia futuro: só planejar (" + await pg.textContent("#vPlanejar") + ")");
    const pior0 = await pg.textContent("#saldoPior");
    await pg.click("#vPlanejar"); await pg.waitForTimeout(300);
    let e = await est(pg);
    ok(await pg.isHidden("#vFolha") && e.plan.length === 1 && e.plan[0].v === -30000 && e.plan[0].d === amanha && e.plan[0].cat === "cg-lazer" && e.plan[0].obs === "rolê com o pessoal", "Planejar grava o gasto planejado");
    ok(e.saldo === 100000, "planejado não mexe no saldo de hoje");
    ok(await pg.isVisible("#cPlan") && (await pg.textContent("#planLista")).includes("ainda não saiu do saldo") && (await pg.textContent("#planLista")).includes("R$ 300,00"), "aparece em A sair");
    ok((await pg.textContent("#saldoPior")) !== pior0, "a previsão já conta com o planejado (" + pior0 + " → " + await pg.textContent("#saldoPior") + ")");
    // tocar abre para mudar; dia de hoje = saiu
    await pg.click("#planLista [data-pe]"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#fTit")) === "Gasto planejado" && (await pg.inputValue("#fValor")) === "300,00" && (await pg.textContent("#fOk")).startsWith("Salvar para"), "tocar no planejado abre para mudar");
    await pg.fill("#fValor", "280"); await pg.fill("#fData", hoje); await pg.dispatchEvent("#fData", "change"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#fOk")) === "Saiu: lançar", "com o dia de hoje vira Saiu: lançar");
    const idP = e.plan[0].id; await pg.click("#fOk"); await pg.waitForTimeout(300); e = await est(pg);
    ok(e.plan.length === 0 && e.apagados.includes(idP) && e.lanc.length === 1 && e.lanc[0].v === -28000 && e.saldo === 72000, "confirmar vira lançamento com o valor de verdade e sai do saldo");
    await pg.click("#aviso button"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.plan.length === 1 && !e.apagados.includes(idP) && e.lanc.length === 0 && e.saldo === 100000, "Desfazer volta para A sair e devolve o saldo");
    // planejado para hoje: Saiu? / Não gastei / Saiu, confirmar
    await pg.click("#irViavel"); await pg.waitForTimeout(200); await pg.fill("#vValor", "50"); await pg.waitForTimeout(250);
    ok(await pg.isVisible("#vLancar"), "hoje: dá para lançar direto");
    await pg.click("#vPlanejar"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#planLista .vence [data-pc]") && (await pg.textContent("#planLista")).includes("Saiu?"), "planejado do dia pergunta se saiu");
    await pg.click("#planLista .vence [data-pn]"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.plan.length === 1 && e.saldo === 100000, "Não gastei cancela sem mexer no saldo");
    await pg.click("#aviso button"); await pg.waitForTimeout(250);
    await pg.click("#planLista .vence [data-pc]"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.plan.length === 1 && e.lanc.length === 1 && e.lanc[0].v === -5000 && e.saldo === 95000 && (await pg.textContent("#hLista")).includes("R$ 50,00"), "Saiu, confirmar lança e entra no histórico");
    // folha de gasto com dia futuro planeja; receita com dia futuro é recusada (bug de 10/12/2026)
    await pg.click("#t-inicio .rapido [data-lancar=gasto]"); await pg.waitForTimeout(200);
    await pg.fill("#fValor", "40"); await pg.fill("#fData", amanha); await pg.dispatchEvent("#fData", "change"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#fOk")).startsWith("Planejar para") && (await pg.textContent("#fInfo")).includes("Não sai do saldo hoje"), "gasto com dia futuro vira planejar");
    await pg.click("#fOk"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.plan.length === 2 && e.saldo === 95000, "e não mexe no saldo");
    await pg.click("#t-inicio .rapido [data-lancar=receita]"); await pg.waitForTimeout(200);
    await pg.fill("#fValor", "100"); await pg.evaluate(d => { const i = document.getElementById("fData"); i.value = d; i.dispatchEvent(new Event("change")); }, amanha);
    await pg.click("#fOk"); await pg.waitForTimeout(250); e = await est(pg);
    ok(e.saldo === 95000 && e.lanc.length === 1 && (await pg.textContent("#aviso")).includes("Receita só com o dia de hoje"), "receita com dia futuro não entra no saldo antes da hora: " + JSON.stringify([e.saldo, e.lanc.length, await pg.textContent("#aviso"), await pg.inputValue("#fData")]));
    await pg.click("#fFechar");
    await R.semRolagem(pg, "Início com A sair");
    // aba Mês: saldo até o próximo pagamento
    await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#cAte") && (await pg.textContent("#ateHoje")).includes("950,00") && (await pg.textContent("#ateAviso")).includes("Não fica negativo"), "Mês mostra o saldo até o próximo pagamento: " + await pg.textContent("#ateAviso"));
    ok((await pg.textContent("#ateLista")).includes("Lazer") || (await pg.textContent("#ateLista")).includes("Ponto mais baixo"), "com os planejados no dia deles");
    await R.semRolagem(pg, "Mês com saldo até o pagamento");
    await grava(antes);
  }

  // aba Histórico: sem importar CSV (saiu em 14/12/2026); o extrato que já estava nos dados continua guardado
  await pg.click("#nav [data-t=extrato]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#nav [data-t=extrato]")).trim() === "Histórico" && !(await pg.$("[data-imp=csv]")) && !(await pg.$("#csvBox")), "a aba se chama Histórico e não tem mais o extrato em CSV");
  await pg.evaluate(() => { window.__fin.S().extrato = [{ d: "2026-11-01", n: "Juros limite", v: -1500, c: "juros" }, { d: "2026-11-06", n: "Salário", v: 200000, c: "salario" }, { d: "2026-11-07", n: "Mercado", v: -15000, c: "comida" }, { d: "2026-11-09", n: "Aluguel", v: -80000, c: "moradia" }]; });
  await pg.reload(); await pg.waitForTimeout(500);
  ok((await est(pg)).extrato.length === 4, "o extrato que já estava nos dados continua guardado");
  await R.semRolagem(pg, "aba Histórico");

  // exportar / importar
  await pg.click("#nav [data-t=dados]"); await pg.waitForTimeout(200);
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#expBtn")]);
  const expf = await dl.path(); const exp = JSON.parse(fs.readFileSync(expf, "utf8"));
  ok(exp.tipo === "atlas-financeiro" && exp.dados.extrato.length === 4, "exportar baixa um arquivo JSON: " + dl.suggestedFilename());
  await pg.click("#zerar"); await pg.waitForTimeout(300);
  ok((await est(pg)).renda.length === 0, "apagar tudo zera");
  const cps = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:financeiro:copias")));
  ok(cps.some(c => c.rotulo === "antes de apagar" && c.dados.renda.length === 1), "antes de apagar, os dados viram cópia");
  ok((await pg.textContent("#copSec")).includes("antes de apagar"), "a cópia aparece em Dados para restaurar");
  await pg.click("#t-dados [data-imp=json]"); await pg.setInputFiles("#impf", expf); await pg.waitForTimeout(400);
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

  // animações (aprovadas em 03/12/2026): só visual, os dados continuam iguais
  await pg.click("#nav [data-t=mes]"); await pg.waitForTimeout(250);
  ok(await pg.evaluate(() => document.querySelector("#t-mes").classList.contains("mv-seq")), "trocar de aba: cartões entram em sequência");
  const tMes = await pg.evaluate(() => Date.now());
  await pg.uncheck("#mes .chk input"); await pg.check("#mes .chk input"); await pg.waitForTimeout(40);
  ok(await pg.evaluate(() => document.querySelector("#mes .chk").classList.contains("mv-pop")), "conta marcada como paga dá um pulo");
  await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
  const tSaldo = await pg.evaluate(() => Date.now());
  await pg.fill("#f-saldo", "-100,00"); await pg.waitForTimeout(500);
  await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(150);
  const meio = await pg.textContent("#hSaldo"); await pg.waitForTimeout(800); const fimS = await pg.textContent("#hSaldo");
  ok(!meio.includes("100,00") && fimS.includes("100,00"), "saldo conta até o valor novo ao voltar ao Início (" + meio.trim() + " → " + fimS.trim() + ")");
  ok((await est(pg)).saldo === -10000, "o valor salvo é o novo, sem esperar a animação");
  { // junção parte por parte (17/12/2026): cada mudança na tela marca só a parte que mexeu
    const e = await est(pg), m = e.mud || {};
    ok(m["*"] === e.atualizado, "mud['*'] = atualizado no que ficou salvo");
    ok(m.saldo >= tSaldo && m.saldo <= e.atualizado, "saldo digitado fica marcado (o ajuste gravado ao sair do campo não desmarca)");
    ok(m.meses >= tMes && m.meses < tSaldo, "conta marcada como paga marca o mês");
    ok(m.fixos < tMes && m.verba < tMes, "despesas e verba, que não mudaram, não ficam marcadas");
  }
  await pg.click("#nav [data-t=dados]"); await pg.waitForTimeout(200);
  ok(await pg.isChecked("#vibOn"), "Vibração ao tocar começa ligada");
  await pg.uncheck("#vibOn"); ok(await pg.evaluate(() => localStorage.getItem("atlas:vibrar")) === "0", "desligar a vibração fica guardado");
  await pg.check("#vibOn");
  {
    const qc = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); await qc.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    const q = await qc.newPage(); q.on("pageerror", e => R.erros.push(String(e)));
    await q.goto(URL + "#planejar"); await q.waitForTimeout(400);
    await q.fill("#f-saldo", "50,00"); await q.waitForTimeout(400); await q.click("#nav [data-t=inicio]"); await q.waitForTimeout(60);
    ok((await q.textContent("#hSaldo")).includes("50,00"), "reduzir movimento: o saldo aparece na hora, sem contar");
    await qc.close();
  }
  await pg.click("#nav [data-t=planejar]"); await pg.waitForTimeout(200);
  await pg.fill("#f-saldo", "-200,00"); await pg.waitForTimeout(500); await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(900);

  // cenários, verba em ordem e fila de compras (renda 2.000; contas 800 + faixa 400–600 + dia a dia 300)
  {
    await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(300);
    ok((await pg.getAttribute("#cPode [data-cen-k=conservador]", "aria-pressed")) === "true", "cenário conservador é o padrão");
    ok((await pg.textContent("#vLivre")).includes("R$ 180,00") && (await pg.textContent("#vConta")).includes("Renda R$ 1.940,00 − contas R$ 1.760,00"), "conservador: renda −3% para baixo e contas +10% para cima, de 10 em 10: " + await pg.textContent("#vConta"));
    await pg.click("#cPode [data-cen-k=previsto]"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#vLivre")).includes("R$ 400,00"), "previsto: 1 toque troca o cenário");
    await pg.click("#cPode [data-cen-k=pessimista]"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#vLivre")).includes("−R$ 1.050,00") && await pg.isVisible("#vEnv .warnbox"), "pessimista no vermelho avisa que as contas passam da renda");
    await pg.click("#cPode [data-cen-k=conservador]"); await pg.waitForTimeout(150);
    ok(await pg.isVisible("#vMonta [data-sug]"), "sem verba, oferece montar com a sugestão");
    await pg.click("#vMonta [data-sug]"); await pg.waitForTimeout(200);
    const envs = await pg.$$eval("#vEnv .env", es => es.map(e => e.textContent));
    ok(envs.length === 6 && /Contas/.test(envs[0]) && /Investir.*R\$ 18,00/.test(envs[1]) && /Aparência.*R\$ 100,00/.test(envs[4]), "verba em ordem: contas primeiro, depois investir... " + envs.slice(0, 2).join(" | "));
    ok(/Quarto.*R\$ 26,00.*não cabe tudo: faltam R\$ 24,00/.test(envs[5]), "a última categoria mostra o que não cabe: " + envs[5]);
    const ev = await est(pg);
    ok(ev.verba.length === 5 && ev.verba.every(v => ev.cats.some(c => c.id === v.id && c.tipo === "gasto")), "a sugestão vira verba de categorias de gasto (mesmo id)");
    ok(await pg.isHidden("#vMonta"), "a sugestão some depois de usada");

    await pg.click("#nav [data-t=compras]"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#t-compras"), "aba Compras abre");
    const add = async (n, v, l, cat) => { await pg.fill("#cNome", n); await pg.fill("#cPreco", v); await pg.fill("#cLink", l); await pg.selectOption("#cCat", { label: cat }); await pg.click("#cSalvar"); await pg.waitForTimeout(150); };
    await add("Creme", "40", "", "Aparência");
    await add("Navalha", "90", "loja.exemplo/navalha", "Aparência");
    ok((await pg.$$("#fila .cp")).length === 1 && (await pg.inputValue("#cNome")) === "Navalha", "link sem https não entra e o formulário guarda o que foi digitado");
    await pg.fill("#cLink", "https://loja.exemplo/navalha"); await pg.click("#cSalvar"); await pg.waitForTimeout(150);
    await add("Relógio", "300", "", "Aparência");
    let fila = await pg.$$eval("#fila .cp", es => es.map(e => e.textContent));
    ok(fila.length === 3 && /Creme.*este mês/.test(fila[0]) && /Navalha.*mês que vem/.test(fila[1]) && /Relógio.*Cabe em/.test(fila[2]), "fila: cada item mostra em que mês cabe: " + fila.join(" | "));
    ok((await pg.getAttribute("#fila .cp:nth-child(2) a", "href")) === "https://loja.exemplo/navalha", "item online tem o link da loja");
    const rel = '#fila .cp:nth-child(3)';
    await pg.click(rel + ' [data-c=sobe]'); await pg.waitForTimeout(100); await pg.click('#fila .cp:nth-child(2) [data-c=sobe]'); await pg.waitForTimeout(100);
    fila = await pg.$$eval("#fila .cp .cn", es => es.map(e => e.textContent));
    ok(fila.join(",") === "Relógio,Creme,Navalha", "reordenar muda a prioridade: " + fila.join(","));
    // Comprei abre o gasto preenchido; Lançar tira do saldo e leva o item para Comprados; Desfazer volta os dois
    const saldo0 = (await est(pg)).saldo;
    await pg.click('#fila .cp:nth-child(2) [data-c=comprei]'); await pg.waitForTimeout(250);
    ok(await pg.isVisible("#folha") && (await pg.textContent("#fTit")) === "Comprei" && (await pg.inputValue("#fValor")) === "40,00" && (await pg.inputValue("#fObs")) === "Creme" && (await pg.textContent('#fCats [aria-pressed="true"]')) === "Aparência", "Comprei abre o gasto já preenchido (valor, nome e categoria)");
    await pg.click("#fOk"); await pg.waitForTimeout(300);
    let ec = await est(pg);
    ok(ec.saldo === saldo0 - 4000 && ec.lanc.some(l => l.v === -4000 && l.cat === ec.compras.find(x => x.n === "Creme").cat) && ec.compras.find(x => x.n === "Creme").feito, "Lançar tira do saldo, entra no histórico e o item vai para Comprados");
    await pg.click("#aviso button"); await pg.waitForTimeout(250); ec = await est(pg);
    ok(ec.saldo === saldo0 && !ec.compras.find(x => x.n === "Creme").feito && (await pg.$$("#fila .cp")).length === 3, "Desfazer devolve o saldo e o item para a fila");
    await pg.click('#fila .cp:nth-child(2) [data-c=comprei]'); await pg.waitForTimeout(250); await pg.click("#fSoComprei"); await pg.waitForTimeout(250);
    ok((await est(pg)).saldo === saldo0 && (await pg.$$("#fila .cp")).length === 2 && await pg.isVisible("#cFeitos") && (await pg.textContent("#feitosSum")).includes("1"), "Só marcar comprado leva para Comprados sem mexer no saldo");
    await pg.click('#fila .cp:nth-child(2) [data-c=editar]'); await pg.fill("#cPreco", "80"); await pg.click("#cSalvar"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#fila .cp:nth-child(2)")).includes("R$ 80,00") && (await pg.$$("#fila .cp")).length === 2, "editar o preço não duplica o item");
    await R.semRolagem(pg, "aba Compras");
    await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#vProx")).includes("Relógio"), "Início mostra a próxima compra");

    await pg.click("#irVerba"); await pg.waitForTimeout(500);
    ok(await pg.isVisible("#cCats") && !(await pg.$("#cVerba")) && (await pg.$$("#lCatG .catrow .vb .inp")).length === 5, "Ajustar verba leva às categorias; as 5 com verba vêm primeiro (não há mais cartão separado)");
    const q = "#lCatG .catrow:nth-child(5)";
    ok((await pg.inputValue(q + " .nm")) === "Quarto", "a ordem das categorias com verba é a da verba");
    await pg.fill(q + " .vb .inp input", "60"); await pg.click("h1"); await pg.waitForTimeout(200);
    await pg.click(q + " [data-vk=sobe]"); await pg.waitForTimeout(150);
    ok((await pg.inputValue("#lCatG .catrow:nth-child(4) .nm")) === "Quarto", "categoria sobe na ordem da verba");
    // uma categoria sem verba e sem despesa ligada (a ligada a uma despesa não oferece verba: seria o mesmo gasto duas vezes)
    ok(await pg.$$eval("#lCatG .catrow", rs => rs.every(r => !(r.querySelector('[data-vk="desliga"]') && r.querySelector("[data-vm]")))), "categoria ligada a uma despesa (antiga) não oferece verba");
    {
      const r = '#lCatG .catrow:has([data-vk="desliga"])';
      ok((await pg.textContent(r)).includes("Gasta o orçamento de"), "a ligação antiga aparece com Desligar");
      const nl = (await est(pg)).lanc.length;
      await pg.click(r + ' [data-vk="desliga"]'); await pg.waitForTimeout(200);
      ok((await est(pg)).cats.find(c => c.id === "cg-alim").desp === "" && !(await pg.$('[data-vk="desliga"]')), "Desligar tira a ligação e a categoria volta a oferecer verba");
      ok((await est(pg)).lanc.length === nl, "desligar não apaga nenhum lançamento");
    }
    const n6 = await pg.$eval('#lCatG .catrow:not(.comv) [data-vm="valor"]', b => b.closest(".catrow").querySelector(".nm").value);
    await pg.click('#lCatG .catrow:not(.comv) [data-vm="valor"]'); await pg.waitForTimeout(150);
    ok((await est(pg)).verba.length === 6 && (await pg.$$("#lCatG .catrow .vb .inp")).length === 6 && (await pg.inputValue("#lCatG .catrow:nth-child(6) .nm")) === n6, "dar verba a outra categoria (" + n6 + ") com 1 toque: ela entra no fim da ordem");
    await pg.click('#lCatG .catrow:nth-child(6) [data-vm=""]'); await pg.waitForTimeout(150);
    ok((await est(pg)).verba.length === 5 && (await est(pg)).cats.some(c => c.n === n6), "Não tira a verba da categoria (a categoria fica)");
    await pg.click("#cCats summary"); await pg.fill("#c-cc", "20"); await pg.click("h1"); await pg.waitForTimeout(200);
    await R.semRolagem(pg, "verba no Planejar");
    await pg.reload(); await pg.waitForTimeout(500);
    const e2 = await est(pg);
    ok(e2.cen === "conservador" && e2.verba.length === 5 && e2.verba[3].n === "Quarto" && e2.verba[3].v === 6000 && e2.cenCfg.cons.c === 20, "verba, ordem e margem ficam salvas ao recarregar");
    ok(e2.compras.length === 3 && e2.compras.filter(x => x.feito).length === 1 && e2.compras.find(x => x.n === "Navalha").link === "https://loja.exemplo/navalha", "fila de compras fica salva ao recarregar");
    await pg.click("#cCats summary"); await pg.fill("#c-cc", "10"); await pg.click("h1"); await pg.waitForTimeout(300);
  }

  // Trilha do dinheiro: linha no Início, mapa, lição salva no meio, perguntas com o porquê, fim com missão, olhinho
  {
    await pg.click("#nav [data-t=inicio]"); await pg.waitForTimeout(200);
    ok(await pg.isVisible("#triLinha") && /Etapa 1 de 45/.test(await pg.textContent("#triLinha")), "Início tem uma linha da trilha com a etapa da semana: " + await pg.textContent("#triLinha"));
    await pg.click("#triLinha"); await pg.waitForTimeout(400);
    ok(await pg.isVisible("#trilha") && (await pg.textContent("#triTit")) === "Trilha do dinheiro" && (await pg.$$("#trilha .tri-mod")).length === 12, "a linha abre o mapa em tela cheia com os 12 módulos");
    ok((await pg.$$("#trilha .tri-ets button:not([disabled])")).length === 1, "só a etapa da semana abre (as seguintes esperam)");
    await pg.click("#trilha [data-a=comecar]"); await pg.waitForTimeout(400);
    ok((await pg.textContent("#triTit")) === "Lição 1 de 3" && await pg.isVisible("#trilha .tri-fontes"), "a etapa começa pela lição 1, com as fontes no fim");
    await pg.click("#trilha .tri-t"); await pg.waitForTimeout(200);
    ok(await pg.isVisible("#triG") && (await pg.textContent("#triGT")).length > 3, "termo sublinhado abre o glossário embaixo");
    await pg.click("#triG .tri-x"); await pg.waitForTimeout(150);
    await pg.evaluate(() => { document.getElementById("triCorpo").scrollTop = 700; }); await pg.waitForTimeout(1100);
    ok((await est(pg)).trilha.atual.y >= 600, "a posição da leitura fica salva enquanto lê");
    await pg.reload(); await pg.waitForTimeout(700);
    ok(await pg.isVisible("#trilha") && (await pg.textContent("#triTit")) === "Lição 1 de 3" && await pg.evaluate(() => document.getElementById("triCorpo").scrollTop) >= 600, "recarregar volta na mesma lição e no mesmo ponto da leitura");
    await pg.click("#trilha [data-a=avancar]"); await pg.waitForTimeout(300);
    ok((await pg.textContent("#triInfo")) === "1 de 3" && (await pg.$$("#trilha .tri-op")).length >= 3, "perguntas uma por vez");
    await pg.click("#trilha .tri-op"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#triExpl") && (await pg.textContent("#triInfo")) === "1 de 3" && await pg.isVisible("#trilha [data-a=proxima]"), "responder mostra certo ou errado e o porquê, e espera o Próxima");
    const r1 = (await est(pg)).trilha; ok(Object.keys(r1.atual.r).length === 1 && Object.keys(r1.resp).length === 1, "a resposta fica salva na hora (etapa e revisão)");
    for (let i = 0; i < 30; i++) {
      const a = (await est(pg)).trilha.atual; if (!a || a.passo === "fim") break;
      if (await pg.$("#trilha .tri-op:not([disabled])")) { await pg.click("#trilha .tri-op:not([disabled])"); await pg.waitForTimeout(120); }
      if (await pg.$("#trilha [data-a=proxima]")) await pg.click("#trilha [data-a=proxima]"); else await pg.click("#trilha [data-a=avancar]");
      await pg.waitForTimeout(150);
    }
    const t2 = (await est(pg)).trilha;
    ok(t2.feitas.m1e1 && (await pg.textContent("#triTit")).includes("Etapa feita") && (await pg.$$("#trilha .tri-resumo li")).length === 6, "fim da etapa: marcada como feita, resumo em 5 pontos e o placar");
    await pg.click("#trilha [data-a=missao]"); await pg.waitForTimeout(200);
    ok((await est(pg)).trilha.missoes.m1e1 && await pg.isVisible("#trilha .tri-ok"), "missão da semana marcada como feita");
    await pg.click("#trilha [data-a=concluir]"); await pg.waitForTimeout(300);
    ok((await est(pg)).trilha.atual === null && (await pg.textContent("#triInfo")) === "1 de 45", "Voltar ao mapa encerra a etapa; o mapa conta 1 de 45");
    ok(!/para revisar/.test(await pg.textContent("#trilha")), "o que errou hoje não é cobrado de novo na mesma hora");
    await pg.click("#triX"); await pg.waitForTimeout(300);
    ok(await pg.isHidden("#trilha") && /Gasto por emoção/.test(await pg.textContent("#triLinha")), "fechar volta ao Início, e a linha mostra a próxima etapa");
    // olhinho: o quadro "Com o seu dinheiro" esconde os valores
    await pg.click("#olho"); await pg.waitForTimeout(150);
    await pg.evaluate(() => { window.__fin.S().trilha.atual = { e: "m1e1", passo: "l0", y: 0, aq: [], r: {}, ok: 0, tot: 0, ini: "2026-12-14" }; location.hash = "trilha"; }); await pg.waitForTimeout(400);
    const seu = await pg.textContent("#trilha .tri-seu");
    ok(/R\$\s••••/.test(seu) && !/\d,\d\d/.test(seu), "olhinho fechado: o quadro com o seu dinheiro não mostra valores: " + seu);
    await pg.click("#triX"); await pg.waitForTimeout(200); ok((await pg.textContent("#triTit")) === "Trilha do dinheiro", "✕ no meio da etapa volta ao mapa (fica salva)");
    await pg.click("#trilha [data-a=largar]"); await pg.waitForTimeout(200); await pg.click("#triX"); await pg.waitForTimeout(300);
    await pg.click("#olho"); await pg.waitForTimeout(150);
    ok((await est(pg)).trilha.atual === null && await pg.isHidden("#trilha"), "Recomeçar depois larga a etapa em andamento");
  }

  // achado do guardião (17/12/2026): a tela cria o mês atual vazio só de desenhar; trocar de mês ou fazer a trilha não pode
  // marcar 'meses' (senão um aparelho velho passaria por cima do mês do outro). Aparelho sem sincronização, estado fictício.
  {
    const FL = require("../logica.js"), T0 = Date.UTC(2026, 10, 1, 12);
    const S0 = FL.limpar({ saldo: 100000, saldoEm: "2026-11-01", renda: [{ id: "r1", n: "Salário", v: 200000 }],
      fixos: [{ id: "alu", n: "Aluguel", v: 80000, on: true, venc: 5 }], meses: { "2020-01": { rec: { r1: "2.000,00" }, pago: { alu: true } } } });
    FL.marcarTudo(S0, T0);
    const v = await novo();
    await v.pg.goto(URL + "logica.js"); await v.pg.evaluate(t => localStorage.setItem("atlas:financeiro", t), JSON.stringify(S0));
    await v.pg.goto(URL); await v.pg.waitForTimeout(500);
    const ym = await v.pg.evaluate(() => FinLogica.isoHoje().slice(0, 7));
    await v.pg.click("#nav [data-t=mes]"); await v.pg.waitForTimeout(250);
    const abas = await v.pg.$$("#tabs button");
    if (abas.length > 1) { await abas[1].click(); await v.pg.waitForTimeout(200); await (await v.pg.$$("#tabs button"))[0].click(); await v.pg.waitForTimeout(200); }
    await v.pg.click("#nav [data-t=inicio]"); await v.pg.waitForTimeout(200);
    await v.pg.click("#triLinha"); await v.pg.waitForTimeout(400);
    await v.pg.click("#trilha [data-a=comecar]"); await v.pg.waitForTimeout(400);
    await v.pg.evaluate(() => { location.hash = "inicio"; }); await v.pg.waitForTimeout(400); // fecha a trilha (a etapa fica salva)
    let e = await est(v.pg), m = e.mud || {};
    ok(abas.length > 1 && e.trilha.atual && e.trilha.atual.e === "m1e1" && m["*"] > T0 && m["*"] === e.atualizado, "trocar o mês e começar a lição gravaram (mud['*'] andou)");
    ok(e.meses[ym] && ["rec", "pago", "val", "obs"].every(c => !Object.keys(e.meses[ym][c] || {}).length) && e.meses["2020-01"].pago.alu === true, "a tela criou o mês atual vazio e o mês antigo continua");
    ok(m.meses === T0, "mês vazio criado pela tela não marca 'meses' (" + m.meses + " = " + T0 + ")");
    ok(FL.MUD_CHAVES.every(k => m[k] === T0), "nenhuma parte ficou marcada: " + FL.MUD_CHAVES.filter(k => m[k] !== T0).join(", "));
    // controle: marcar uma conta paga no mês atual marca 'meses'
    await v.pg.evaluate(() => { location.hash = "mes"; }); await v.pg.waitForTimeout(1500);
    await v.pg.check("#mes .chk input"); await v.pg.waitForTimeout(300);
    e = await est(v.pg); m = e.mud || {};
    ok(e.meses[ym].pago.alu === true && m.meses > T0 && m.fixos === T0, "conta paga no mês atual marca 'meses' (e só ele, fora o saldo pela diferença)");
    await v.ctx.close();
  }

  // offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(((await p2.textContent("#hSaldo").catch(() => "")) || "").includes("200,00"), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
