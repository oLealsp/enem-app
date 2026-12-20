// Teste da Dieta num navegador de verdade (tela de celular, dados fictícios, GitHub simulado).
// Rodar na raiz do repositório: node apps/dieta/testes/navegador.js
const { chromium } = require("playwright");
const fs = require("fs"), os = require("os"), path = require("path");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");
const L = require("../logica.js");   // mesmo fuso do navegador (mesma máquina): monta estados semeados

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/dieta/";
  const R = relatorio(), ok = R.ok.bind(R), gh = github();
  const b = await chromium.launch();
  const novo = async (opt, semente) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, acceptDownloads: true }, opt || {}));
    await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); await gh.rota(ctx);
    if (semente) await ctx.addInitScript(s => { if (!localStorage.getItem("atlas:dieta")) localStorage.setItem("atlas:dieta", s); }, JSON.stringify(semente));
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
    return { ctx, pg };
  };
  const est = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:dieta") || "null"));
  const ir = async (pg, t) => { await pg.evaluate(t => { location.hash = t; }, t); await pg.waitForTimeout(300); };
  const espera = (pg, ms) => pg.waitForTimeout(ms || 350);
  const txt = async (pg, sel) => ((await pg.textContent(sel).catch(() => "")) || "").replace(/\s+/g, " ").trim();
  const HOJE = L.isoHoje(), ONTEM = L.somaDias(HOJE, -1), ANTEONTEM = L.somaDias(HOJE, -2);
  const itensHoje = s => (s && s.dias[HOJE] ? s.dias[HOJE].itens : []);
  const menorLetra = pg => pg.evaluate(() => {
    let min = 99, onde = "";
    for (const el of document.querySelectorAll("body *")) {
      if (!el.getClientRects().length || el.closest(".sr-only,#nova-versao")) continue;
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el); if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
      const f = parseFloat(cs.fontSize); if (f < min) { min = f; onde = el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "") + " «" + el.textContent.trim().slice(0, 30) + "»"; }
    }
    return [min, onde];
  });
  const alvosPequenos = pg => pg.evaluate(() => [...document.querySelectorAll(".btn,.ib,.chip,.g-nav a,.it,.ali:not(.est),button.cel,a.voltar,.sw,.ajuda summary,.ativ,.rap summary")]
    .filter(el => el.getClientRects().length && !el.closest("[hidden]"))
    .map(el => { const r = el.getBoundingClientRect(); return [el.getAttribute("data-a") || el.id || el.className, Math.round(r.width), Math.round(r.height)]; })
    .filter(x => x[1] < 43.5 || x[2] < 43.5));

  /* ================= 1. primeira vez ================= */
  let { ctx, pg } = await novo();
  await pg.goto(URL); await espera(pg, 600);
  ok(await pg.isVisible("#onb"), "primeira vez: o formulário da meta (#onb) abre sozinho");
  ok(!/claude/i.test(await pg.content()), "nada do Claude na página");
  ok((await pg.getAttribute("a.voltar", "href")) === "../hub/", "botão ← ATLAS volta ao hub");
  ok(!(await est(pg)) || !Object.keys((await est(pg)).dias).length, "abre sem dados (nada pessoal no código)");
  { const t = await txt(pg, "#onb"); ok(/Já usa a Dieta em outro aparelho\?/.test(t) && t.includes("Sincronização") && t.includes("Pular"), "primeira tela avisa para sincronizar antes se já usa em outro aparelho"); }
  await pg.click("[data-sexo=m]");
  await pg.fill("#oIdade", "30"); await pg.fill("#oAlt", "175"); await pg.fill("#oPeso", "92"); await pg.fill("#oAlvo", "80");
  await pg.click("[data-obj=perder]"); await pg.click('[data-ativ="1.45"]'); await pg.click('[data-ritmo="0.5"]');
  await R.semRolagem(pg, "formulário da meta");
  await pg.click("#oCalcular"); await espera(pg, 1200);
  ok((await txt(pg, "#oRes")).includes("2.200 kcal"), "Calcular: homem, 30 anos, 175 cm, 92 kg, moderado, perder 0,5% → 2.200 kcal: " + (await txt(pg, "#oRes")).slice(0, 60));
  ok(await pg.isVisible("#oComecar"), "Começar aparece depois de calcular");
  await pg.click("#oComecar"); await espera(pg, 700);
  let s = await est(pg);
  ok(s && s.perfil && s.perfil.sexo === "m" && s.perfil.alt === 175 && s.perfil.peso === 92 && s.perfil.alvo === 80 && s.perfil.obj === "perder" && s.perfil.ativ === 1.45 && s.perfil.ritmo === 0.5 && s.perfil.u > 0,
    "Começar grava o perfil " + JSON.stringify(s && s.perfil));
  ok(s.meta && s.meta.kcal === 2200 && s.meta.desde === HOJE && s.meta.u > 0, "meta de 2.200 kcal desde hoje " + JSON.stringify(s.meta && [s.meta.kcal, s.meta.desde]));
  ok(s.pesos[HOJE] && s.pesos[HOJE].kg === 92 && s.pesos[HOJE].u > 0, "a pesagem de hoje (92 kg) fica anotada");
  ok(s.plano && s.plano.dias.length === 7 && s.plano.dias.every(d => d.cafe && d.almoco && d.lanche && d.jantar && d.ceia) && s.plano.kcal === 2200, "cardápio de 7 dias com as 5 refeições ligadas");
  ok(await pg.isHidden("#onb"), "o formulário fecha");
  await R.semRolagem(pg, "Hoje (390)");

  /* ================= 2. Hoje ================= */
  await espera(pg, 1000);
  ok(await pg.isVisible("#anel"), "anel do dia aparece");
  ok((await txt(pg, "#restam")) === "restam 2.200 kcal", "começa com 'restam 2.200 kcal': " + await txt(pg, "#restam"));
  const planoCafe = await pg.evaluate(h => { const L = window.DietaLogica, S = window.__dieta.S(); return L.diaPlano(S.plano, h).cafe.itens.length; }, HOJE);
  await pg.click("[data-a=comi][data-r=cafe]"); await espera(pg, 500);
  s = await est(pg);
  const cafe = itensHoje(s).filter(i => i.r === "cafe");
  ok(cafe.length === planoCafe && cafe.every(i => i.pl === "pl:" + HOJE + ":cafe" && i.u > 0), "Comi: anota os " + planoCafe + " itens do cardápio com a marca pl:<hoje>:cafe");
  ok((await txt(pg, ".ref[data-r=cafe]")).includes("do cardápio"), "o cartão do café mostra 'do cardápio'");
  ok(await pg.isVisible("#aviso button"), "aviso com Desfazer");
  await pg.click("#aviso button"); await espera(pg, 300);
  s = await est(pg);
  ok(!itensHoje(s).some(i => i.r === "cafe") && cafe.every(i => s.apagados.includes(i.id)), "Desfazer tira os itens do café e põe os ids em apagados");

  // adicionar: arroz, 1 escumadeira
  await pg.click("[data-a=add][data-r=almoco]"); await espera(pg, 400);
  ok(await pg.isVisible("#folha"), "Adicionar abre a folha");
  await R.semRolagem(pg, "folha Adicionar");
  await pg.fill("#busca", "arroz"); await espera(pg, 150);
  await pg.click("#folha .ali[data-id=arroz]"); await espera(pg, 250);
  await pg.click('#folha [data-a=q-mi][data-mi="1"]'); await espera(pg, 150);
  await pg.click("#qMais"); await espera(pg, 100);
  ok((await pg.inputValue("#qtd")) === "1" && (await txt(pg, "#qMed")).includes("escumadeira"), "escumadeira e + deixam 1 escumadeira: " + await pg.inputValue("#qtd") + " / " + await txt(pg, "#qMed"));
  await pg.click("#qAdd"); await espera(pg, 600);
  s = await est(pg);
  const arroz = itensHoje(s).find(i => i.a === "arroz");
  ok(arroz && arroz.r === "almoco" && arroz.q === 1 && arroz.m === "escumadeira" && arroz.gr === 90 && arroz.kcal === 115 && arroz.u > 0, "arroz anotado: 1 escumadeira = 90 g = 115 kcal " + JSON.stringify(arroz && [arroz.q, arroz.m, arroz.gr, arroz.kcal]));
  await espera(pg, 900);
  ok((await txt(pg, "#restam")) === "restam 2.085 kcal", "#restam diminui para 2.085: " + await txt(pg, "#restam"));

  // editar e apagar com Desfazer
  await pg.click(`.it[data-id="${arroz.id}"]`); await espera(pg, 400);
  ok(await pg.isVisible("#eSalvar"), "tocar no item abre Editar");
  await pg.fill("#qtd", "2"); await espera(pg, 100);
  await pg.click("#eSalvar"); await espera(pg, 600);
  s = await est(pg);
  let a2 = itensHoje(s).find(i => i.id === arroz.id);
  ok(a2 && a2.q === 2 && a2.gr === 180 && a2.kcal === 230 && a2.u >= arroz.u, "editar: 2 escumadeiras = 180 g = 230 kcal, mesmo id");
  await pg.click(`.it[data-id="${arroz.id}"]`); await espera(pg, 400);
  await pg.click("#eApagar"); await espera(pg, 600);
  s = await est(pg);
  ok(!itensHoje(s).some(i => i.id === arroz.id) && s.apagados.includes(arroz.id), "apagar tira o item e põe o id em apagados");
  await pg.click("#aviso button"); await espera(pg, 400);
  s = await est(pg);
  a2 = itensHoje(s).find(i => i.a === "arroz");
  ok(a2 && a2.id !== arroz.id && a2.kcal === 230 && s.apagados.includes(arroz.id), "Desfazer devolve o arroz com id novo; o id antigo continua em apagados");
  const idArroz = a2 && a2.id;

  // Troquei no jantar
  const planoJantar = await pg.evaluate(h => window.DietaLogica.diaPlano(window.__dieta.S().plano, h).jantar.itens.map(i => i.a), HOJE);
  await pg.click("[data-a=troquei][data-r=jantar]"); await espera(pg, 400);
  const nOp = await pg.$$eval('#folha select[data-ti="0"] option', o => o.length);
  ok(nOp > 2, "Troquei: o primeiro item tem opções de troca (" + (nOp - 2) + ")");
  await pg.selectOption('#folha select[data-ti="0"]', "0");
  await R.semRolagem(pg, "folha Troquei");
  await pg.click("#trAnotar"); await espera(pg, 600);
  s = await est(pg);
  const jantar = itensHoje(s).filter(i => i.r === "jantar");
  ok(jantar.length === planoJantar.length && jantar.every(i => i.pl === "pl:" + HOJE + ":jantar") && jantar[0].a !== planoJantar[0] && jantar.slice(1).every((i, k) => i.a === planoJantar[k + 1]),
    "Troquei grava com a marca do plano e o item trocado " + JSON.stringify(jantar.map(i => i.a)) + " × " + JSON.stringify(planoJantar));
  ok((await txt(pg, ".ref[data-r=jantar]")).includes("do cardápio"), "jantar trocado conta como do cardápio");

  // Rápido na ceia
  await pg.click("[data-a=add][data-r=ceia]"); await espera(pg, 400);
  await pg.click("#folha details.rap summary"); await espera(pg, 100);
  await pg.fill("#rapNome", "Prato do restaurante"); await pg.fill("#rapKcal", "650"); await pg.fill("#rapProt", "35,5");
  await pg.click("#rapAdd"); await espera(pg, 600);
  s = await est(pg);
  const rap = itensHoje(s).find(i => i.n === "Prato do restaurante");
  ok(rap && rap.r === "ceia" && rap.kcal === 650 && rap.p === 35.5 && rap.a === "", "Rápido anota nome, calorias e proteína (com vírgula)");

  // Repetir (um dia anterior semeado)
  await pg.evaluate(o => { const S = window.__dieta.S(); S.dias[o.d] = { itens: [{ id: "ontem1", r: "almoco", a: "feijao", n: "Feijão carioca cozido", t: "feijao", q: 1, m: "concha média", gr: 86, kcal: 65, p: 4.1, c: 11.7, g: 0.4, f: 7.3, alc: 0, pl: "", u: Date.now() - 864e5 }] }; }, { d: ONTEM });
  await pg.click("#diaAnt"); await espera(pg, 200); await pg.click("#diaProx"); await espera(pg, 300);
  ok((await txt(pg, ".ref[data-r=almoco] [data-a=repetir]")).includes("ontem"), "Repetir de ontem aparece no almoço");
  await pg.click("[data-a=repetir][data-r=almoco]"); await espera(pg, 600);
  s = await est(pg);
  const fj = itensHoje(s).filter(i => i.a === "feijao");
  ok(fj.length === 1 && fj[0].id !== "ontem1" && fj[0].r === "almoco" && fj[0].kcal === 65 && s.dias[ONTEM].itens.length === 1, "Repetir copia o feijão de ontem com id novo, sem mexer em ontem");

  // Salvar refeição e usar a salva
  await pg.click("[data-a=salvar][data-r=almoco]"); await espera(pg, 400);
  await pg.fill("#salvaNome", "Almoço de sempre"); await pg.click("#salvaOk"); await espera(pg, 600);
  s = await est(pg);
  ok(s.salvas.length === 1 && s.salvas[0].n === "Almoço de sempre" && s.salvas[0].itens.length === 2 && s.salvas[0].itens.every(i => !i.id && !i.pl && !i.u), "Salvar refeição guarda os 2 itens do almoço (sem id, marca ou horário)");
  await pg.click("[data-a=add][data-r=cafe]"); await espera(pg, 400);
  ok((await txt(pg, "#fLista")).includes("Almoço de sempre"), "a refeição salva aparece em Adicionar");
  await pg.click('#folha [data-a=salva-usar]'); await espera(pg, 600);
  s = await est(pg);
  const cafe2 = itensHoje(s).filter(i => i.r === "cafe");
  ok(cafe2.length === 2 && cafe2.map(i => i.a).sort().join() === "arroz,feijao" && cafe2.every(i => i.id && i.u > 0), "usar a salva anota os 2 itens no café");

  // água
  await pg.click("#aguaMais"); await espera(pg, 120); await pg.click("#aguaMais"); await espera(pg, 120); await pg.click("#aguaMenos"); await espera(pg, 200);
  s = await est(pg);
  ok(s.dias[HOJE].agua && s.dias[HOJE].agua.n === 1 && s.dias[HOJE].agua.u > 0, "água: +2 −1 = 1 copo, com horário");
  ok((await txt(pg, "#aguaN")) === "1 de 8 copos", "contador da água: " + await txt(pg, "#aguaN"));

  // peso: a pesagem do começo esconde o cartão; apagada (na Evolução), o cartão volta
  ok(!(await pg.$("#pesoHoje")), "com a pesagem de hoje, 'Pesou hoje?' não aparece");
  await ir(pg, "evolucao");
  await pg.click(`[data-a=apesa][data-d="${HOJE}"]`); await espera(pg, 300);
  s = await est(pg);
  ok(s.pesos[HOJE] && s.pesos[HOJE].kg === 0 && s.pesos[HOJE].u > 0, "apagar a pesagem grava kg 0 (para a sincronização não trazer de volta)");
  await ir(pg, "hoje");
  await pg.fill("#pesoHoje", "91,6"); await pg.click("#pesoSalvar"); await espera(pg, 300);
  s = await est(pg);
  ok(s.pesos[HOJE].kg === 91.6, "peso com vírgula: 91,6 → 91.6");
  ok(!(await pg.$("#pesoHoje")), "anotado, o cartão do peso some");

  // recarregar: tudo continua
  const antes = itensHoje(s).map(i => i.id).sort().join();
  await pg.reload(); await espera(pg, 700);
  s = await est(pg);
  ok(itensHoje(s).map(i => i.id).sort().join() === antes && s.dias[HOJE].agua.n === 1 && s.pesos[HOJE].kg === 91.6, "recarregar: itens, água e peso continuam");
  ok(await pg.isHidden("#onb"), "recarregar: o formulário da meta não reaparece");
  ok((await pg.$$(".it[data-id]")).length === itensHoje(s).length, "recarregar: os itens aparecem na tela (" + itensHoje(s).length + ")");

  /* ================= 3. Semana ================= */
  await ir(pg, "semana");
  ok((await pg.$$("#tabSemana thead th:not(.c0)")).length === 7, "Semana: tabela com 7 colunas");
  const linhas = await pg.$$eval("#tabSemana tbody th.c0", l => l.map(x => x.textContent.trim()));
  ok(linhas.join("|") === "Café da manhã|Almoço|Lanche da tarde|Jantar|Ceia", "linhas = refeições ligadas: " + linhas.join("|"));
  ok(await pg.isVisible("#tabSemana th.hj"), "a coluna de hoje fica marcada");
  await R.semRolagem(pg, "Semana");
  await pg.click("#tabSemana button.cel"); await espera(pg, 400);
  ok(await pg.isVisible("#folha") && (await txt(pg, "#fTit")).includes("·") && (await pg.$$("#fCorpo .ali.est")).length >= 1, "tocar numa célula abre o detalhe: " + await txt(pg, "#fTit"));
  await pg.click("#fFechar"); await espera(pg, 600);
  ok(await pg.isHidden("#folha"), "fechar a folha");
  await pg.click("#gerarOutro"); await espera(pg, 400);
  s = await est(pg);
  ok(s.plano.semente === 2, "Gerar outro cardápio (confirmado) troca a semente: " + s.plano.semente);
  await pg.click("#naoComo"); await espera(pg, 300);
  await pg.click('[data-a=ev][data-k="f:ovo"]'); await espera(pg, 400);
  s = await est(pg);
  const OVOS = ["ovo", "ovo-mexido", "ovo-frito", "omelete"], todosPl = [].concat(...s.plano.dias.map(d => [].concat(...Object.values(d).map(x => x.itens))));
  ok(s.cfg.evitar.includes("f:ovo") && todosPl.length > 20 && !todosPl.some(i => OVOS.includes(i.a)), "Não como ovo: cardápio remontado sem ovo, omelete, ovo mexido ou frito");
  ok((await pg.getAttribute('[data-a=ev][data-k="f:ovo"]', "aria-pressed")) === "true", "o chip Ovo fica marcado");
  await pg.click("#svReg"); await espera(pg, 500);
  ok(await pg.isVisible("#grafSemana") && (await pg.$$("#grafSemana rect.barra")).length >= 1, "Registro mostra o gráfico da semana com a barra de hoje");
  ok((await pg.$$(".tbl tbody tr")).length === 7, "Registro: tabela com os 7 dias");
  await pg.click("#svCard"); await espera(pg, 200);

  /* ================= 4. Evolução (pesagem de outro dia, calorias) ================= */
  await ir(pg, "evolucao");
  await pg.click("[data-a=pesa-outra]"); await espera(pg, 200);
  ok((await pg.inputValue("#pOutraData")) === ONTEM, "pesagem de outro dia começa em ontem");
  await pg.fill("#pOutraKg", "92,3"); await pg.click("#pOutraSalvar"); await espera(pg, 400);
  s = await est(pg);
  ok(s.pesos[ONTEM] && s.pesos[ONTEM].kg === 92.3, "pesagem de outro dia anotada (92,3 ontem)");
  ok(await pg.isVisible("#grafPeso") && (await pg.$$("#grafPeso circle")).length === 2, "gráfico do peso com as 2 pesagens");
  ok(await pg.isVisible("#grafKcal") && (await pg.$$("#grafKcal rect.barra")).length >= 2, "gráfico das calorias com hoje e ontem");
  await R.semRolagem(pg, "Evolução");

  /* ================= 5. Comida ================= */
  await ir(pg, "comida");
  await pg.fill("#cBusca", "feijao"); await espera(pg, 150);
  ok((await txt(pg, "#cLista")).includes("Feijão carioca"), "busca sem acento: 'feijao' acha Feijão carioca");
  await pg.fill("#cBusca", ""); await espera(pg, 100);
  const KR = "atlas:dieta:rascunho", rasc = p => p.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), KR);
  await pg.click("#novoAliBtn"); await espera(pg, 200);
  ok(!(await rasc(pg)), "rascunho: abrir o formulário vazio não grava nada");
  await pg.fill("#naNome", "Granola da casa (teste)"); await pg.fill("#naKcal", "120"); await espera(pg, 100);
  let r0 = await rasc(pg);
  ok(r0 && r0.id === "" && r0.rasc && r0.rasc.n === "Granola da casa (teste)" && r0.rasc.kcal === "120", "rascunho: cada tecla grava em " + KR + " " + JSON.stringify(r0));
  await pg.reload(); await espera(pg, 700); await ir(pg, "comida");
  ok(await pg.isVisible("#fAli") && !(await pg.$("#novoAliBtn")), "rascunho: depois de recarregar, o formulário volta aberto");
  ok((await pg.inputValue("#naNome")) === "Granola da casa (teste)" && (await pg.inputValue("#naKcal")) === "120", "rascunho: nome e kcal voltam preenchidos: " + await pg.inputValue("#naNome") + " / " + await pg.inputValue("#naKcal"));
  s = await est(pg);
  ok(!JSON.stringify(s).includes("rascunho") && !JSON.stringify(s).includes("Granola da casa"), "rascunho: fica fora do estado (atlas:dieta)");
  ok(!(await pg.evaluate(() => JSON.stringify(window.__dieta.S()))).includes("Granola da casa"), "rascunho: fica fora de S na memória");
  await ir(pg, "ajustes");
  { const [dlr] = await Promise.all([pg.waitForEvent("download"), pg.click("#exportar")]);
    const tx = fs.readFileSync(await dlr.path(), "utf8");
    ok(!tx.includes("rascunho") && !tx.includes("Granola da casa"), "rascunho: não vai para o arquivo exportado"); }
  ok((await rasc(pg)) && (await rasc(pg)).rasc.n === "Granola da casa (teste)", "rascunho: trocar de aba não apaga");
  await ir(pg, "comida");
  ok((await pg.inputValue("#naNome")) === "Granola da casa (teste)", "rascunho: voltar à Comida mostra o formulário preenchido");
  await pg.fill("#naPorcao", "30");
  await pg.fill("#naP", "3"); await pg.fill("#naC", "20"); await pg.fill("#naG", "3"); await pg.fill("#naF", "2,4");
  await pg.fill("#naMedN", "porção"); await pg.fill("#naMedQ", "30");
  await R.semRolagem(pg, "Novo alimento");
  await pg.click("#naSalvar"); await espera(pg, 300);
  s = await est(pg);
  const meu = s.meus.find(a => a.n === "Granola da casa (teste)");
  ok(meu && meu.kcal === 400 && meu.p === 10 && meu.c === 66.7 && meu.g === 10 && meu.f === 8 && meu.med[0].n === "porção" && meu.med[0].q === 30 && meu.s === "P",
    "rótulo de 30 g com 120 kcal vira 400 kcal por 100 g " + JSON.stringify(meu && [meu.kcal, meu.p, meu.c, meu.g, meu.f]));
  ok(!(await pg.evaluate(k => localStorage.getItem(k), KR)), "rascunho: Salvar apaga o rascunho");
  await pg.reload(); await espera(pg, 700); await ir(pg, "comida");
  ok(!(await pg.$("#fAli")) && await pg.isVisible("#novoAliBtn"), "rascunho: depois de salvar, recarregar não reabre o formulário");
  await ir(pg, "hoje");
  await pg.click("[data-a=add][data-r=almoco]"); await espera(pg, 400);
  await pg.fill("#busca", "granola da casa"); await espera(pg, 150);
  ok(meu && await pg.isVisible(`#folha .ali[data-id="${meu.id}"]`), "o alimento novo aparece na busca da folha");
  await pg.click("#fFechar"); await espera(pg, 600);
  await ir(pg, "comida");
  await pg.click(`[data-a=xm][data-id="${meu.id}"]`); await espera(pg, 300);
  s = await est(pg);
  ok(!s.meus.length && s.apagados.includes(meu.id), "apagar o alimento põe o id em apagados");
  await pg.click("#aviso button"); await espera(pg, 300);
  s = await est(pg);
  ok(s.meus.length === 1 && s.meus[0].id !== meu.id && /^m-/.test(s.meus[0].id) && s.meus[0].kcal === 400, "Desfazer devolve o alimento com id novo");
  // abrir de novo, digitar e Cancelar: o rascunho sai
  await pg.click("#novoAliBtn"); await espera(pg, 200);
  await pg.fill("#naNome", "Iogurte fictício"); await pg.fill("#naKcal", "90"); await espera(pg, 100);
  r0 = await rasc(pg);
  ok(r0 && r0.rasc.n === "Iogurte fictício", "rascunho: o segundo formulário também grava");
  await pg.click("[data-a=na-cancelar]"); await espera(pg, 300);
  ok(!(await rasc(pg)) && !(await pg.$("#fAli")), "rascunho: Cancelar apaga o rascunho e fecha o formulário");
  s = await est(pg);
  ok(s.meus.length === 1 && !JSON.stringify(s).includes("Iogurte fictício"), "rascunho: Cancelar não grava alimento");
  await pg.reload(); await espera(pg, 700); await ir(pg, "comida");
  ok(!(await pg.$("#fAli")), "rascunho: depois de cancelar, recarregar não reabre o formulário");
  await R.semRolagem(pg, "Comida");

  /* ================= 6. Ajustes ================= */
  await ir(pg, "ajustes");
  await pg.click("label.sw:has(input[data-ron=lanche]) span"); await espera(pg, 300);   // toca no interruptor (o span fica por cima do input)
  s = await est(pg);
  ok(s.cfg.refeicoes.find(r => r.id === "lanche").on === false && s.cfg.u > 0, "desligar o Lanche da tarde grava");
  ok(s.plano.dias.every(d => !d.lanche), "o cardápio se refaz sem o lanche");
  await pg.fill("input[data-rn=ceia]", "Ceia leve"); await pg.press("input[data-rn=ceia]", "Tab"); await espera(pg, 200);
  s = await est(pg);
  ok(s.cfg.refeicoes.find(r => r.id === "ceia").n === "Ceia leve", "renomear a ceia grava");
  await ir(pg, "hoje");
  ok(!(await pg.$(".ref[data-r=lanche]")), "o Lanche da tarde some do Hoje");
  ok((await txt(pg, ".ref[data-r=ceia] h2")) === "Ceia leve", "a ceia aparece com o nome novo");
  await ir(pg, "ajustes");
  await pg.fill("input[data-dose=cerveja]", "12"); await pg.click("#bSalvar"); await espera(pg, 300);
  s = await est(pg);
  ok(s.bebida && s.bebida.cerveja === 12 && s.bebida.desde === HOJE && s.bebida.u > 0, "bebida: 12 latas por semana desde hoje");
  await ir(pg, "hoje");
  const beb = await txt(pg, ".beb");
  ok(beb.includes("O que o copo custava") && beb.includes("247 kcal"), "cartão 'O que o copo custava' no Hoje: " + beb.slice(0, 80));
  await ir(pg, "ajustes");
  const metaAntes = (await est(pg)).meta;
  await pg.click("#editarPerfil"); await espera(pg, 400);
  ok(await pg.isVisible("#onb") && (await txt(pg, "#oTit")) === "Perfil e meta" && await pg.isHidden("#oPular"), "Editar perfil abre o formulário no modo editar");
  ok((await pg.inputValue("#oPeso")) === "91,6", "o peso vem da última pesagem: " + await pg.inputValue("#oPeso"));
  await pg.click('[data-ativ="1.55"]'); await espera(pg, 200);
  await pg.click("#oComecar"); await espera(pg, 700);
  s = await est(pg);
  const esperado = await pg.evaluate(h => { const L = window.DietaLogica, S = window.__dieta.S(), pa = L.pesoAtual(S); return L.metaDe(S.perfil, pa, L.gastoCalculado(S.perfil, pa, h), h); }, HOJE);
  ok(s.perfil.ativ === 1.55 && s.meta.kcal === esperado.kcal && s.meta.p === esperado.p && s.meta.kcal > metaAntes.kcal && s.meta.desde === HOJE && !s.meta.manual && await pg.isHidden("#onb"),
    "editar perfil (mais ativo): meta recalculada e coerente " + metaAntes.kcal + " → " + s.meta.kcal + " (esperado " + esperado.kcal + ")");
  await ir(pg, "semana");
  ok(await pg.isVisible("#atualizarCard"), "Semana avisa que a meta mudou");
  await pg.click("#atualizarCard"); await espera(pg, 300);
  s = await est(pg);
  ok(s.plano.kcal === s.meta.kcal && await pg.isHidden("#atualizarCard").catch(() => true), "Atualizar cardápio põe o cardápio na meta nova");
  await ir(pg, "ajustes");
  await pg.fill("#metaMao", "2000"); await pg.click("#metaMaoSalvar"); await espera(pg, 300);
  s = await est(pg);
  ok(s.meta.kcal === 2000 && s.meta.manual === true && s.meta.desde === HOJE && s.meta.p > 0, "meta à mão: 2.000 kcal, macros recalculados");
  await R.semRolagem(pg, "Ajustes");

  /* ================= 7. Como usar em cada aba ================= */
  for (const k of ["hoje", "semana", "evolucao", "comida", "ajustes"]) {
    await ir(pg, k);
    const sel = "details.ajuda[data-k=" + k + "]";
    const vis = await pg.isVisible(sel + " summary").catch(() => false), n = vis ? await pg.$$eval(sel + " li", l => l.length) : 0;
    ok(vis && n >= 2 && /^\?Como usar /.test(await pg.textContent(sel + " summary")), "Como usar em " + k + " (" + n + " passos)");
  }

  /* ================= 8. exportar, importar (junta) e restaurar ================= */
  await ir(pg, "ajustes");
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#exportar")]);
  const exp = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
  s = await est(pg);
  ok(exp.tipo === "atlas-dieta" && exp.dados.dias[HOJE].itens.length === itensHoje(s).length && /^atlas-dieta-\d{4}-\d{2}-\d{2}\.json$/.test(dl.suggestedFilename()), "exportar baixa o JSON (tipo atlas-dieta): " + dl.suggestedFilename());
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), "dieta-teste-")), arq = path.join(pasta, "outro-aparelho.json");
  const nAntes = itensHoje(s).length, apagAntes = s.apagados.slice();
  fs.writeFileSync(arq, JSON.stringify({ tipo: "atlas-dieta", versao: 1, dados: { v: 1, atualizado: Date.now(), dias: { [HOJE]: { itens: [{ id: "outro-ap-1", r: "almoco", a: "", n: "Marmita do outro aparelho", t: "", q: 1, m: "porção", gr: 0, kcal: 480, p: 30, c: 50, g: 12, f: 6, alc: 0, pl: "", u: Date.now() }] } }, pesos: { [ANTEONTEM]: { kg: 92.8, u: 5 } } } }));
  await pg.setInputFiles("#importar", arq); await espera(pg, 500);
  s = await est(pg);
  ok(itensHoje(s).length === nAntes + 1 && itensHoje(s).some(i => i.id === "outro-ap-1") && itensHoje(s).some(i => i.id === idArroz), "importar junta: os itens dos dois aparelhos ficam (" + nAntes + " + 1)");
  ok(s.pesos[ANTEONTEM] && s.pesos[ANTEONTEM].kg === 92.8 && s.pesos[HOJE].kg === 91.6 && s.perfil && s.meta.kcal === 2000, "importar junta as pesagens e mantém perfil e meta");
  ok(apagAntes.every(x => s.apagados.includes(x)), "importar mantém os apagados");
  let cps = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:dieta:copias")));
  ok(cps.some(c => c.rotulo === "antes de importar" && c.dados.dias[HOJE].itens.length === nAntes), "antes de importar, o estado vira cópia");
  const iDia = cps.findIndex(c => !c.rotulo);
  ok(iDia >= 0, "existe a cópia automática do dia");
  await pg.evaluate(i => { const l = JSON.parse(localStorage.getItem("atlas:dieta:copias")), d = JSON.parse(JSON.stringify(window.__dieta.S())); d.cfg.copos = 3; l[i].dados = d; localStorage.setItem("atlas:dieta:copias", JSON.stringify(l)); }, iDia);
  await ir(pg, "hoje"); await ir(pg, "ajustes");
  await pg.click(`[data-a=copia][data-i="${iDia}"]`); await espera(pg, 400);
  s = await est(pg);
  cps = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:dieta:copias")));
  ok(s.cfg.copos === 3 && cps.some(c => c.rotulo === "antes de restaurar" && c.dados.cfg.copos === 8), "restaurar a cópia automática funciona e guarda o estado anterior");
  ok(R.erros.length === 0, "fluxo principal sem erros de página " + JSON.stringify(R.erros));
  await ctx.close();

  /* ================= 9. estado semeado: Evolução com 30 dias e revisão da semana ================= */
  const perfil = { sexo: "m", ano: +HOJE.slice(0, 4) - 30, alt: 175, peso: 95, alvo: 80, ativ: 1.45, obj: "perder", ritmo: 0.5, prot: 1.8, u: 1 };
  const meta = Object.assign(L.metaInicial(perfil, 95, HOJE), { desde: L.somaDias(HOJE, -8), u: 1 });
  const semente = Object.assign(L.padrao(), { atualizado: 1, perfil, meta, plano: Object.assign(L.montarCardapio({ kcal: meta.kcal, prot: meta.p, refeicoes: L.padrao().cfg.refeicoes, evitar: [], semente: 1, meus: [], ini: L.segunda(HOJE) }), { u: 1 }) });
  for (let i = 1; i <= 21; i++) semente.dias[L.somaDias(HOJE, -i)] = { itens: [{ id: "sd" + i, r: "almoco", a: "", n: "Prato fictício", t: "", q: 1, m: "porção", gr: 0, kcal: meta.kcal, p: 150, c: 250, g: 60, f: 25, alc: 0, pl: "", u: 1000 + i }] };
  for (let i = 0; i < 30; i++) semente.pesos[L.somaDias(HOJE, -i)] = { kg: Math.round((92.1 + i * 0.1) * 100) / 100, u: 1 };
  const ckEsp = L.checkin(L.limpar(semente), HOJE);
  ok(ckEsp && ckEsp.ok && ckEsp.para !== ckEsp.de, "(conferência) o estado semeado pede revisão: " + (ckEsp && ckEsp.de + " → " + ckEsp.para));
  ({ ctx, pg } = await novo({}, semente));
  await pg.goto(URL); await espera(pg, 700);
  ok(await pg.isHidden("#onb"), "com perfil, o formulário não abre");
  ok(await pg.isVisible("#ckCard") && (await txt(pg, "#ckCard")).includes(ckEsp.para.toLocaleString("pt-BR")), "revisão da semana aparece no Hoje: " + (await txt(pg, "#ckCard .ckm")));
  await R.semRolagem(pg, "Hoje com revisão");
  await ir(pg, "evolucao"); await espera(pg, 400);
  const dPath = await pg.getAttribute("#grafPeso path.desenha", "d").catch(() => "");
  ok(dPath && (dPath.match(/L/g) || []).length === 29 && (await pg.$$("#grafPeso circle")).length === 30, "gráfico do peso: 30 pesagens e a tendência como linha (path)");
  ok((await txt(pg, "#t-evolucao")).includes("Ritmo:") && (await txt(pg, "#t-evolucao")).includes("kg por semana"), "ritmo da tendência aparece");
  ok((await txt(pg, "#t-evolucao")).includes("A revisão desta semana está pronta no Hoje"), "Evolução aponta a revisão pronta no Hoje");
  await pg.click("[data-a=pr][data-v='30']"); await espera(pg, 300);
  ok((await pg.$$("#grafPeso circle")).length === 30, "período de 30 dias");
  ok((await pg.$$("#grafKcal rect.barra")).length === 13, "calorias dos 14 dias: 13 dias anotados (hoje vazio)");
  await R.semRolagem(pg, "Evolução com 30 dias");
  // letra mínima e alvos de toque com tudo preenchido
  for (const k of ["hoje", "semana", "evolucao", "comida", "ajustes"]) {
    await ir(pg, k); await espera(pg, 500);
    const [min, onde] = await menorLetra(pg);
    ok(min >= 12, "letra mínima em " + k + ": " + min + " px " + (min < 12 ? onde : ""));
    const peq = await alvosPequenos(pg);
    ok(!peq.length, "alvos de toque ≥ 44 px em " + k + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : ""));
  }
  await ir(pg, "hoje");
  await pg.click("[data-a=add][data-r=almoco]"); await espera(pg, 400);
  { const [min, onde] = await menorLetra(pg); ok(min >= 12, "letra mínima na folha Adicionar: " + min + " px " + (min < 12 ? onde : "")); const peq = await alvosPequenos(pg); ok(!peq.length, "alvos de toque na folha Adicionar" + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : "")); }
  await pg.click("#folha .ali[data-id=arroz]"); await espera(pg, 300);
  { const peq = await alvosPequenos(pg); ok(!peq.length, "alvos de toque na folha de quantidade" + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : "")); }
  await pg.click("#fFechar"); await espera(pg, 600);
  await pg.click("[data-a=ck-aplicar]"); await espera(pg, 400);
  s = await est(pg);
  ok(s.meta.kcal === ckEsp.para && s.meta.desde === meta.desde && s.checkins.length === 1 && s.checkins[0].d === HOJE && s.checkins[0].ok === "aplicado" && s.checkins[0].u > 0 && s.checkins[0].de === meta.kcal,
    "Aplicar muda a meta (" + meta.kcal + " → " + s.meta.kcal + ") e registra a revisão com u");
  ok(!(await pg.$("#ckCard")), "aplicada, a revisão some do Hoje");
  // tamanho do Desfazer (informativo)
  await pg.click("[data-a=comi][data-r=almoco]"); await espera(pg, 300);
  const desf = await pg.evaluate(() => { const b = document.querySelector("#aviso button"); if (!b) return null; const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  console.log("INFO  botão Desfazer do aviso: " + JSON.stringify(desf) + " px (largura, altura)");
  await ctx.close();

  /* ================= 10. tela de 360 px ================= */
  ({ ctx, pg } = await novo({ viewport: { width: 360, height: 780 } }, semente));
  await pg.goto(URL); await espera(pg, 700);
  for (const k of ["hoje", "semana", "evolucao", "comida", "ajustes"]) { await ir(pg, k); await espera(pg, 300); await R.semRolagem(pg, "360 px: " + k); }
  await ir(pg, "semana"); await pg.click("#naoComo"); await espera(pg, 300); await R.semRolagem(pg, "360 px: Não como");
  await pg.click("#svReg"); await espera(pg, 300); await R.semRolagem(pg, "360 px: Registro");
  await ir(pg, "hoje"); await pg.click("[data-a=troquei][data-r=jantar]"); await espera(pg, 400); await R.semRolagem(pg, "360 px: folha Troquei");
  const fw = await pg.evaluate(() => { const f = document.getElementById("fCorpo"); return [f.scrollWidth, f.clientWidth]; });
  ok(fw[0] <= fw[1], "360 px: a folha Troquei não rola para o lado (" + fw.join("/") + ")");
  await pg.click("#fFechar"); await espera(pg, 600);
  await ir(pg, "ajustes"); await pg.click("#editarPerfil"); await espera(pg, 400); await R.semRolagem(pg, "360 px: Editar perfil");
  await ctx.close();

  /* ================= 11. reduzir movimento ================= */
  ({ ctx, pg } = await novo({ reducedMotion: "reduce" }, semente));
  await pg.goto(URL); await espera(pg, 500);
  const k0 = (await est(pg)).meta.kcal.toLocaleString("pt-BR");
  ok((await txt(pg, "#restam")) === "restam " + k0 + " kcal", "reduzir movimento: o número aparece pronto, sem contar");
  await pg.click("[data-a=comi][data-r=almoco]"); await espera(pg, 80);
  s = await est(pg);
  const kAlm = itensHoje(s).reduce((t, i) => t + i.kcal, 0);
  ok(itensHoje(s).length > 0 && (await txt(pg, "#restam")) === "restam " + (s.meta.kcal - kAlm).toLocaleString("pt-BR") + " kcal", "reduzir movimento: Comi anota e o anel atualiza na hora: " + await txt(pg, "#restam"));
  ok(await pg.evaluate(() => [...document.querySelectorAll(".it")].every(e => getComputedStyle(e).animationName === "none")), "reduzir movimento: sem animação nos itens");
  await pg.click("[data-a=add][data-r=jantar]"); await espera(pg, 100);
  ok(await pg.isVisible("#folha"), "reduzir movimento: a folha abre");
  await pg.click("#fFechar"); await espera(pg, 600);
  await ctx.close();

  /* ================= 12. sincronização entre dois aparelhos ================= */
  const semPular = { viewport: { width: 390, height: 844 } };
  const A = await novo(semPular); await A.ctx.addInitScript(tk => { localStorage.setItem("atlas:sync-token", tk); localStorage.setItem("atlas:dieta:pulou", "1"); }, TK);
  await A.pg.goto(URL); await espera(A.pg, 900);
  ok(await A.pg.isHidden("#onb"), "aparelho A: 'Pular por agora' guardado, o formulário não abre");
  const rapido = async (p, nome, kcal) => {
    await p.click("[data-a=add][data-r=almoco]"); await espera(p, 400); await p.click("#folha details.rap summary"); await espera(p, 100);
    await p.fill("#rapNome", nome); await p.fill("#rapKcal", String(kcal)); await p.click("#rapAdd"); await espera(p, 500);
  };
  await rapido(A.pg, "Item do aparelho A", 300);
  await ir(A.pg, "ajustes"); await A.pg.click("[data-a=sy-agora]"); await espera(A.pg, 1000);
  let rem = gh.ler("atlas/dieta.json");
  const idA = itensHoje(await est(A.pg)).find(i => i.n === "Item do aparelho A").id;
  ok(rem && itensHoje(rem).some(i => i.id === idA), "A envia para atlas/dieta.json");
  ok(!JSON.stringify(rem).includes(TK), "a chave não vai para o arquivo");
  const B = await novo(semPular); await B.ctx.addInitScript(() => localStorage.setItem("atlas:dieta:pulou", "1"));
  await B.pg.goto(URL); await espera(B.pg, 600);
  await rapido(B.pg, "Item do aparelho B", 450);
  const idB = itensHoje(await est(B.pg)).find(i => i.n === "Item do aparelho B").id;
  await ir(B.pg, "ajustes"); await B.pg.fill("#sytk", "senha"); await B.pg.click("[data-a=sy-ligar]"); await espera(B.pg, 300);
  ok(!(await B.pg.evaluate(() => localStorage.getItem("atlas:sync-token"))), "recusa o que não é chave do GitHub");
  await B.pg.fill("#sytk", TK); await B.pg.click("[data-a=sy-ligar]"); await espera(B.pg, 1200);
  let eb = await est(B.pg);
  ok(itensHoje(eb).some(i => i.id === idA) && itensHoje(eb).some(i => i.id === idB), "B junta: fica com o item de A e o seu");
  ok((await txt(B.pg, "#status")).includes("sincronizado"), "B: status sincronizado");
  await A.pg.click("[data-a=sy-agora]"); await espera(A.pg, 1000);
  let ea = await est(A.pg);
  ok(itensHoje(ea).some(i => i.id === idA) && itensHoje(ea).some(i => i.id === idB), "A recebe: os dois aparelhos têm os dois itens");
  await ir(A.pg, "hoje"); await A.pg.click(`.it[data-id="${idA}"]`); await espera(A.pg, 400); await A.pg.click("#eApagar"); await espera(A.pg, 600);
  await ir(A.pg, "ajustes"); await A.pg.click("[data-a=sy-agora]"); await espera(A.pg, 1000);
  rem = gh.ler("atlas/dieta.json");
  ok(!itensHoje(rem).some(i => i.id === idA) && rem.apagados.includes(idA), "apagado em A sai do arquivo e fica em apagados");
  await B.pg.click("[data-a=sy-agora]"); await espera(B.pg, 1000);
  eb = await est(B.pg);
  ok(!itensHoje(eb).some(i => i.id === idA) && itensHoje(eb).some(i => i.id === idB), "B recebe o apagado: o item de A some em B");
  await ir(B.pg, "hoje"); await rapido(B.pg, "Outro item de B", 120);
  await ir(B.pg, "ajustes"); await B.pg.click("[data-a=sy-agora]"); await espera(B.pg, 1000);
  await A.pg.click("[data-a=sy-agora]"); await espera(A.pg, 1000);
  ea = await est(A.pg); rem = gh.ler("atlas/dieta.json");
  ok(!itensHoje(ea).some(i => i.id === idA) && !itensHoje(rem).some(i => i.id === idA) && itensHoje(ea).some(i => i.n === "Outro item de B"), "o apagado em A não volta de B");

  // offline
  await A.pg.evaluate(() => navigator.serviceWorker.ready); await A.pg.reload(); await espera(A.pg, 500);
  await A.ctx.setOffline(true); const p2 = await A.ctx.newPage(); await p2.goto(URL).catch(() => { }); await espera(p2, 600);
  ok(await p2.isVisible("#nav").catch(() => false), "abre sem internet");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); fs.rmSync(pasta, { recursive: true, force: true }); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
