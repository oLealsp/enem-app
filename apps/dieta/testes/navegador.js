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
    await ctx.addInitScript(() => { if (!sessionStorage.getItem("atlas:dieta:refs")) sessionStorage.setItem("atlas:dieta:refs", "1"); }); // refeições abertas; a tela com só a da hora tem teste próprio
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
  // alvos de toque das peças novas (faixa da semana, passos, convites dos estados vazios)
  const pequenosEm = (pg, sel) => pg.evaluate(sel => [...document.querySelectorAll(sel)]
    .filter(el => el.getClientRects().length && !el.closest("[hidden]"))
    .map(el => { const r = el.getBoundingClientRect(); return [el.getAttribute("data-a") || el.id || el.className, Math.round(r.width), Math.round(r.height)]; })
    .filter(x => x[1] < 43.5 || x[2] < 43.5), sel);
  // o passo atual da primeira vez (aria-current=step em #oProg)
  const passoAtual = pg => pg.evaluate(() => { const b = document.querySelector("#oProg [aria-current=step]"); return b ? +b.dataset.p : -1; });
  // o passo que está de fato na tela (a faixa de passos desliza para o lado)
  const passoNaTela = pg => pg.evaluate(() => { const c = document.getElementById("oPassos").getBoundingClientRect();
    const v = [...document.querySelectorAll("#oPassos .op")].find(s => { const r = s.getBoundingClientRect(); return Math.abs(r.left - c.left) < 8; }); return v ? +v.dataset.p : -1; });
  const visivel = (pg, sel) => pg.isVisible(sel).catch(() => false);
  const existe = async (pg, sel) => !!(await pg.$(sel));
  // anota só calorias pelo Rápido, numa refeição
  const rapidoEm = async (pg, r, nome, kcal) => {
    await pg.click("[data-a=add][data-r=" + r + "]"); await espera(pg, 400); await pg.click("#folha details.rap summary"); await espera(pg, 100);
    await pg.fill("#rapNome", nome); await pg.fill("#rapKcal", String(kcal)); await pg.click("#rapAdd"); await espera(pg, 600);
  };
  const festaSessao = pg => pg.evaluate(() => sessionStorage.getItem("atlas:dieta:festa"));
  const temFesta = async pg => [await existe(pg, "#festa"), await existe(pg, ".hero.festa-on")];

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
  { const an = await pg.evaluate(() => ["kc", "m1", "m2", "m3"].map(c => document.querySelectorAll("#anel circle.prog." + c).length));
    ok(an.every(n => n === 1), "anéis: #anel tem .prog.kc, .m1, .m2 e .m3 (calorias, proteína, carboidrato, gordura) " + JSON.stringify(an)); }
  { const fx = await pg.evaluate(() => { const f = document.getElementById("faixaSem"); if (!f) return null; const d = [...f.querySelectorAll(".fd")]; return { n: d.length, hj: d.map((x, i) => x.classList.contains("hj") ? i : -1).filter(i => i >= 0), rot: d.map(x => x.querySelector(".fl").textContent.trim()) }; });
    const iHoje = (new Date(HOJE + "T12:00:00").getDay() + 6) % 7;
    ok(fx && fx.n === 7 && fx.hj.length === 1 && fx.hj[0] === iHoje, "faixa da semana: 7 dias, só hoje destacado (posição " + iHoje + ") " + JSON.stringify(fx)); }
  ok(!(await existe(pg, "[data-a=outra]")), "o botão 'Comi outra coisa' foi tirado (o + Adicionar já faz isso)");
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

  // água (em ml): recipientes, −, Desfazer, folha com fração e ml digitado, outro dia
  const MA = await pg.evaluate(() => window.DietaLogica.metaAgua(window.__dieta.S()));
  const brl = n => n.toLocaleString("pt-BR");
  const agH = (s, d) => (s && s.dias[d || HOJE] && s.dias[d || HOJE].agua) || null;
  const ultGole = (s, d) => { const a = agH(s, d); return a && a.reg && a.reg.length ? a.reg[a.reg.length - 1] : null; };
  ok(MA.auto && MA.ml >= 1500 && MA.ml <= 4000 && MA.ml % 50 === 0, "(conferência) meta de água automática: " + MA.ml + " ml (" + MA.kg + " kg)");
  ok((await txt(pg, "#aguaTotal")) === "0 de " + brl(MA.ml) + " ml" && (await txt(pg, "#aguaFalta")).includes(brl(MA.ml)) && !(await existe(pg, "#aguaUltimo")), "água vazia: '0 de " + brl(MA.ml) + " ml', falta tudo, sem 'Último': " + await txt(pg, "#aguaTotal"));
  ok(await pg.isDisabled("#aguaMenos"), "sem água anotada, o − fica desligado");
  ok((await pg.$$eval("[data-a=agua-rec]", l => l.map(b => b.dataset.k).join())) === "copo,americano,garrafinha,garrafa", "um botão por recipiente: copo, americano, garrafinha, garrafa");
  ok(!(await existe(pg, "#aguaMais")) && !(await existe(pg, "#aguaN")), "o '+ 1 copo' e o contador de copos antigos saíram");
  await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 250);
  s = await est(pg);
  ok(agH(s) && agH(s).ml === 250 && agH(s).n === 1 && agH(s).u > 0 && ultGole(s).n === "Copo" && ultGole(s).ml === 250, "toque em Copo: 250 ml, n=1 (espelho), gole com nome " + JSON.stringify(agH(s)));
  ok((await txt(pg, "#aguaTotal")) === "250 de " + brl(MA.ml) + " ml", "#aguaTotal: " + await txt(pg, "#aguaTotal"));
  ok((await txt(pg, "#aguaFalta")).replace(/\s/g, "").includes(brl(MA.ml - 250)), "#aguaFalta mostra quanto falta (" + brl(MA.ml - 250) + "): " + await txt(pg, "#aguaFalta"));
  ok(/^Último: Copo · 250 ml às \d\d:\d\d$/.test(await txt(pg, "#aguaUltimo")), "#aguaUltimo: " + await txt(pg, "#aguaUltimo"));
  ok((await txt(pg, "#aviso")).startsWith("Anotei 250 ml"), "aviso 'Anotei 250 ml' com Desfazer");
  await pg.click("[data-a=agua-rec][data-k=garrafinha]"); await espera(pg, 250);
  s = await est(pg);
  ok(agH(s).ml === 750 && agH(s).n === 3 && agH(s).reg.length === 2, "+ Garrafinha: 750 ml, n=3");
  // − com Desfazer
  await pg.click("#aguaMenos"); await espera(pg, 250);
  s = await est(pg);
  ok(agH(s).ml === 250 && agH(s).reg.length === 1 && (await txt(pg, "#aviso")).startsWith("Tirei 500 ml"), "− tira o último gole (a garrafinha): 250 ml, aviso 'Tirei 500 ml'");
  await pg.click("#aviso button"); await espera(pg, 300);
  s = await est(pg);
  ok(agH(s).ml === 750 && ultGole(s).n === "Garrafinha" && ultGole(s).ml === 500 && (await txt(pg, "#aguaTotal")) === "750 de " + brl(MA.ml) + " ml", "Desfazer do − devolve a garrafinha (750 ml, com o nome)");
  // Anotei com Desfazer: tira exatamente o gole anotado, mesmo que outro gole (de outro aparelho) chegue depois
  await pg.click("[data-a=agua-rec][data-k=americano]"); await espera(pg, 250);
  s = await est(pg);
  ok(agH(s).ml === 940 && ultGole(s).n === "Copo americano", "+ Copo americano: 940 ml");
  await pg.evaluate(d => { const L = window.DietaLogica, S = window.__dieta.S(); L.beberAgua(S, d, 100, Date.now() + 5, "Gole de outro aparelho"); }, HOJE);
  await pg.click("#aviso button"); await espera(pg, 300);
  s = await est(pg);
  ok(agH(s).ml === 850 && !agH(s).reg.some(g => g.n === "Copo americano") && ultGole(s).n === "Gole de outro aparelho", "Desfazer de 'Anotei' tira só o copo americano; o gole mais novo fica (850 ml) " + JSON.stringify(agH(s).reg.map(g => g.n)));
  await pg.evaluate(d => { window.DietaLogica.tirarAgua(window.__dieta.S(), d, Date.now()); }, HOJE);   // tira o gole semeado: volta a 750
  await pg.click("#diaAnt"); await espera(pg, 150); await pg.click("#diaProx"); await espera(pg, 300);
  ok((await txt(pg, "#aguaTotal")) === "750 de " + brl(MA.ml) + " ml", "(conferência) de volta a 750 ml: " + await txt(pg, "#aguaTotal"));
  // folha: recipiente + fração
  await pg.click("#aguaOutro"); await espera(pg, 450);
  ok(await visivel(pg, "#aguaFolha"), "'Parte ou outro valor' abre a folha #aguaFolha");
  ok((await pg.getAttribute("[data-a=agua-escolhe][data-k=garrafinha]", "aria-pressed")) === "true" && (await pg.inputValue("#aguaQtd")) === "250", "a folha começa no recipiente do último gole (garrafinha ½ = 250): " + await pg.inputValue("#aguaQtd"));
  await R.semRolagem(pg, "folha da água");
  await pg.click("[data-a=agua-escolhe][data-k=garrafa]"); await espera(pg, 120);
  await pg.click('[data-a=agua-frac][data-f="0.25"]'); await espera(pg, 120);
  ok((await pg.inputValue("#aguaQtd")) === "250" && (await txt(pg, "#aguaPrev")) === "= 250 ml" && (await pg.getAttribute('[data-a=agua-frac][data-f="0.25"]', "aria-pressed")) === "true", "Garrafa + ¼ = 250 ml: " + await txt(pg, "#aguaPrev"));
  await pg.click('[data-a=agua-frac][data-f="0.75"]'); await espera(pg, 120);
  ok((await pg.inputValue("#aguaQtd")) === "750" && (await txt(pg, "#aguaPrev")) === "= 750 ml", "Garrafa + ¾ = 750 ml");
  await pg.click("#aguaAnotar"); await espera(pg, 700);
  s = await est(pg);
  ok(agH(s).ml === 1500 && ultGole(s).n === "Garrafa ¾" && ultGole(s).ml === 750 && await pg.isHidden("#folha"), "Anotar: 750 ml com o nome 'Garrafa ¾' e a folha fecha (1.500 ml) " + JSON.stringify(ultGole(s)));
  // folha: ml digitado
  await pg.click("#aguaOutro"); await espera(pg, 450);
  await pg.fill("#aguaQtd", "0"); await espera(pg, 100);
  ok(await pg.isDisabled("#aguaAnotar"), "0 ml: Anotar desligado");
  await pg.fill("#aguaQtd", "330"); await espera(pg, 100);
  ok((await txt(pg, "#aguaPrev")) === "= 330 ml" && !(await pg.isDisabled("#aguaAnotar")), "ml digitado: '= 330 ml'");
  ok((await pg.$$eval("#aguaFolha [data-a=agua-escolhe][aria-pressed=true]", l => l.length)) === 0, "com ml digitado, nenhum recipiente fica marcado");
  await pg.click("#aguaAnotar"); await espera(pg, 700);
  s = await est(pg);
  ok(agH(s).ml === 1830 && ultGole(s).n === "Outro valor" && ultGole(s).ml === 330, "ml digitado anota 330 ml com o nome 'Outro valor' (1.830 ml)");
  // troca de dia com ‹ ›
  await pg.click("#diaAnt"); await espera(pg, 300);
  ok((await txt(pg, "#aguaTotal")) === "0 de " + brl(MA.ml) + " ml", "‹ ontem: a água começa em 0: " + await txt(pg, "#aguaTotal"));
  await pg.click("[data-a=agua-rec][data-k=garrafinha]"); await espera(pg, 250);
  s = await est(pg);
  ok(agH(s, ONTEM) && agH(s, ONTEM).ml === 500 && agH(s).ml === 1830 && s.dias[ONTEM].itens.length === 1, "água anotada ontem fica em ontem (500 ml), hoje continua 1.830, os itens de ontem continuam");
  await pg.click("#diaProx"); await espera(pg, 300);
  ok((await txt(pg, "#aguaTotal")) === brl(1830) + " de " + brl(MA.ml) + " ml", "› volta a hoje: " + await txt(pg, "#aguaTotal"));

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
  ok(itensHoje(s).map(i => i.id).sort().join() === antes && s.dias[HOJE].agua.ml === 1830 && s.dias[HOJE].agua.reg.length === 4 && s.dias[ONTEM].agua.ml === 500 && s.pesos[HOJE].kg === 91.6, "recarregar: itens, água (ml e goles) e peso continuam");
  const MA2 = await pg.evaluate(() => window.DietaLogica.metaAgua(window.__dieta.S()).ml);   // o peso mudou para 91,6 (IMC abaixo de 30): a meta automática acompanha
  ok((await txt(pg, "#aguaTotal")) === brl(1830) + " de " + brl(MA2) + " ml" && /Outro valor · 330 ml/.test(await txt(pg, "#aguaUltimo")), "recarregar: o cartão da água mostra 1.830 ml e o último gole: " + await txt(pg, "#aguaTotal") + " / " + await txt(pg, "#aguaUltimo"));
  ok(await pg.isHidden("#onb"), "recarregar: o formulário da meta não reaparece");
  ok((await pg.$$(".it[data-id]")).length === itensHoje(s).length, "recarregar: os itens aparecem na tela (" + itensHoje(s).length + ")");

  /* ================= 3. Semana ================= */
  // a faixa da semana no Hoje leva a Semana › Registro
  await pg.click("#faixaSem"); await espera(pg, 600);
  ok((await pg.evaluate(() => location.hash)) === "#semana" && (await pg.getAttribute("#svReg", "aria-pressed")) === "true" && (await pg.getAttribute("#svCard", "aria-pressed")) === "false",
    "tocar na faixa da semana abre Semana › Registro (#svReg pressionado)");
  ok(await visivel(pg, "#grafSemana") && (await pg.$$(".tbl tbody tr")).length === 7, "pela faixa, o Registro mostra o gráfico e os 7 dias");
  await pg.click("#svCard"); await espera(pg, 300);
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
  ok(await existe(pg, "#grafPeso path.area"), "gráfico do peso tem a área com gradiente sob a tendência (path.area)");
  { const ini = await pg.evaluate(() => { const t = [...document.querySelectorAll("#grafPeso text.svgt")].find(x => x.getAttribute("x") === "38"); return t ? t.textContent : ""; });
    ok(ini === L.diaMes(L.somaDias(HOJE, -13)), "eixo com 2 pesagens no período de 90 dias: começa em 14 dias atrás, não em 90 (" + ini + ")"); }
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

  /* ================= 8b. primeira vez em passos (Seguir, Voltar, barra de passos, erros) ================= */
  ({ ctx, pg } = await novo());
  await pg.goto(URL); await espera(pg, 600);
  ok((await pg.$$eval("#oProg [data-a=o-ir]", l => l.map(b => b.dataset.p).join())) === "0,1,2,3,4", "passos: #oProg com 5 botões (data-p 0 a 4)");
  ok((await passoAtual(pg)) === 0 && (await passoNaTela(pg)) === 0 && await pg.isHidden("#oVoltar") && await visivel(pg, "#oSeguir") && await pg.isHidden("#oCalcular") && await pg.isHidden("#oComecar"),
    "passos: começa no passo 0, com Seguir e sem Voltar");
  { const [min, onde] = await menorLetra(pg); ok(min >= 12, "passos: letra mínima " + min + " px " + (min < 12 ? onde : "")); }
  { const peq = (await alvosPequenos(pg)).concat(await pequenosEm(pg, "#oProg button,#oSeguir,#oVoltar,#oPular"));
    ok(!peq.length, "passos: alvos de toque ≥ 44 px (barra de passos, Seguir)" + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : "")); }
  await pg.click("#oSeguir"); await espera(pg, 500);
  ok(/idade/i.test(await txt(pg, "#oErro")) && (await passoAtual(pg)) === 0 && (await passoNaTela(pg)) === 0, "Seguir com campos vazios: #oErro pede a idade e fica no passo 0: " + await txt(pg, "#oErro"));
  await pg.fill("#oIdade", "30"); await pg.fill("#oAlt", "17"); await pg.fill("#oPeso", "92");
  await pg.click("#oSeguir"); await espera(pg, 500);
  ok(/altura/i.test(await txt(pg, "#oErro")) && (await passoAtual(pg)) === 0, "Seguir com altura inválida: mostra o erro e fica no passo 0");
  await pg.fill("#oAlt", "175"); await espera(pg, 100);
  ok(!(await txt(pg, "#oErro")), "corrigir um campo limpa o erro");
  await pg.click("#oSeguir"); await espera(pg, 700);
  ok((await passoAtual(pg)) === 1 && (await passoNaTela(pg)) === 1 && await visivel(pg, "#oVoltar"), "Seguir válido vai ao passo 1 (Objetivo) e mostra Voltar");
  await pg.fill("#oAlvo", "10"); await pg.click("#oSeguir"); await espera(pg, 500);
  ok(/alvo/i.test(await txt(pg, "#oErro")) && (await passoAtual(pg)) === 1, "Seguir com peso alvo inválido: erro e fica no passo do alvo");
  await pg.click("#oVoltar"); await espera(pg, 700);
  ok((await passoAtual(pg)) === 0 && (await passoNaTela(pg)) === 0 && await pg.isHidden("#oVoltar"), "Voltar leva ao passo 0");
  await pg.click("#oProg [data-p='3']"); await espera(pg, 700);
  ok((await passoAtual(pg)) === 3 && (await passoNaTela(pg)) === 3 && await visivel(pg, "#oCalcular") && await pg.isHidden("#oSeguir"), "tocar no passo 4 da barra (Ritmo) vai direto a ele, com Calcular no lugar de Seguir");
  await pg.click("#oCalcular"); await espera(pg, 700);
  ok(/alvo/i.test(await txt(pg, "#oErro")) && (await passoAtual(pg)) === 1 && (await passoNaTela(pg)) === 1, "Calcular com peso alvo inválido volta ao passo do alvo: " + await txt(pg, "#oErro"));
  await pg.fill("#oAlvo", "80"); await pg.click("[data-obj=perder]");
  await pg.click("#oSeguir"); await espera(pg, 700);
  ok((await passoAtual(pg)) === 2, "passo 2 (Atividade)");
  await pg.click('[data-ativ="1.45"]'); await pg.click("#oSeguir"); await espera(pg, 700);
  ok((await passoAtual(pg)) === 3 && await visivel(pg, "#oCalcular"), "passo 3 (Ritmo) com Calcular");
  await pg.click('[data-ritmo="0.5"]'); await pg.click("#oCalcular"); await espera(pg, 1200);
  ok((await passoAtual(pg)) === 4 && (await passoNaTela(pg)) === 4 && (await txt(pg, "#oRes")).includes("2.200 kcal") && await visivel(pg, "#oComecar"),
    "Calcular vai ao passo 5 (Meta) com 2.200 kcal e Começar: " + (await txt(pg, "#oRes")).slice(0, 40));
  ok(!(await est(pg)) || !(await est(pg)).perfil, "nada é gravado antes de Começar");
  await R.semRolagem(pg, "passos: Meta");
  await pg.click("#oComecar"); await espera(pg, 700);
  s = await est(pg);
  ok(s && s.perfil && s.perfil.alvo === 80 && s.perfil.alt === 175 && s.meta && s.meta.kcal === 2200 && await pg.isHidden("#onb"), "passos: Começar grava o perfil (alvo 80) e a meta de 2.200 kcal");
  ok(R.erros.length === 0, "passos sem erros de página " + JSON.stringify(R.erros));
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
  ok(await existe(pg, "#grafPeso path.area"), "semeado: a área sob a tendência (path.area) existe");
  { const ini = await pg.evaluate(() => { const t = [...document.querySelectorAll("#grafPeso text.svgt")].find(x => x.getAttribute("x") === "38"); return t ? t.textContent : ""; });
    ok(ini === L.diaMes(L.somaDias(HOJE, -29)), "eixo: 30 dias de pesagens no período de 90 dias começa na primeira pesagem (" + ini + ", esperado " + L.diaMes(L.somaDias(HOJE, -29)) + ")"); }
  // degraus: começo 95, alvo 80 → 94, 92 … 82, 80 (o de cima é o alvo, com bandeira)
  { const dg = L.degraus(L.limpar(semente), HOJE, 2), esp = dg.lista.map(x => x.kg);
    ok(esp.join() === "94,92,90,88,86,84,82,80" && dg.ini === 95, "(conferência) degraus do estado semeado: " + esp.join() + " (começo " + dg.ini + ")");
    const tela = await pg.evaluate(() => { const c = document.getElementById("degraus"); if (!c) return null;
      const li = [...c.querySelectorAll("li.dg")];
      return { kg: li.map(x => x.querySelector(".dk b").textContent.trim()), ok: li.filter(x => x.classList.contains("ok")).length,
        band: li.map((x, i) => x.querySelector(".dk svg") ? i : -1).filter(i => i >= 0), at: li.findIndex(x => x.getAttribute("aria-current") === "step"),
        tag: (c.querySelector(".g-tag") || {}).textContent, cam: (c.querySelector(".cam p") || {}).textContent }; });
    ok(tela && tela.kg.join() === esp.slice().reverse().map(k => k.toLocaleString("pt-BR")).join(), "#degraus mostra os degraus redondos, o alvo em cima: " + JSON.stringify(tela && tela.kg));
    ok(tela && tela.band.join() === "0", "só o degrau do alvo (o de cima) tem a bandeira " + JSON.stringify(tela && tela.band));
    ok(tela && tela.ok === dg.feitos && dg.feitos >= 1 && tela.tag.trim() === dg.feitos + " de " + esp.length, "degraus feitos marcados (" + (tela && tela.ok) + " = " + dg.feitos + "), etiqueta '" + (tela && tela.tag) + "'");
    ok(tela && tela.at === esp.length - 1 - dg.lista.findIndex(x => !x.feito), "o próximo degrau é o atual (aria-current=step)");
    ok(tela && tela.cam.includes(Math.round(dg.pct * 100) + "%"), "barra do caminho: " + (tela && tela.cam) + " (pct " + dg.pct + ")"); }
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
  // faixa da semana e degraus na tela estreita: cabem, letra mínima e alvos de toque
  const cabe = (pg, sel) => pg.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), e.scrollWidth, e.clientWidth, innerWidth]; }, sel);
  for (const [aba, sel] of [["hoje", "#faixaSem"], ["evolucao", "#degraus"]]) {
    await ir(pg, aba); await espera(pg, 500);
    const c = await cabe(pg, sel);
    ok(c && c[0] >= 0 && c[1] <= c[4] && c[2] <= c[3], "360 px: " + sel + " cabe sem rolar para o lado " + JSON.stringify(c));
    const [min, onde] = await menorLetra(pg);
    ok(min >= 12, "360 px: letra mínima em " + aba + " com " + sel + ": " + min + " px " + (min < 12 ? onde : ""));
    const peq = (await alvosPequenos(pg)).concat(await pequenosEm(pg, "#faixaSem,#degraus button,[data-a=por-alvo],[data-a=ir-peso]"));
    ok(!peq.length, "360 px: alvos de toque em " + aba + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : ""));
  }
  await ir(pg, "hoje"); await espera(pg, 300);
  { const fd = await pg.evaluate(() => [...document.querySelectorAll("#faixaSem .fd .fl")].map(e => { const r = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(r.width)]; }));
    ok(fd.length === 7 && fd.every(x => x[1] > 0), "360 px: os 7 rótulos da faixa aparecem " + JSON.stringify(fd)); }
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
  // comemoração com reduzir movimento: entra na faixa de 10%, marca a sessão, mas sem animação
  { s = await est(pg); const falta = s.meta.kcal - itensHoje(s).reduce((t, i) => t + i.kcal, 0);
    await rapidoEm(pg, "jantar", "Completa o dia", falta);
    const [fe, on] = await temFesta(pg);
    ok((await festaSessao(pg)) === HOJE && !fe && !on, "reduzir movimento: entrar na meta marca a comemoração, mas sem #festa nem .hero.festa-on");
    ok(await existe(pg, "#festaT"), "reduzir movimento: a frase da comemoração aparece (sem animar): " + await txt(pg, "#festaT")); }
  await ctx.close();

  /* ================= 11b. comemoração ao entrar na faixa de 10% da meta ================= */
  ({ ctx, pg } = await novo({}, semente));
  await pg.goto(URL); await espera(pg, 700);
  { const mk = (await est(pg)).meta.kcal, meio = Math.round(mk / 2);
    ok(!(await festaSessao(pg)) && !(await temFesta(pg)).some(Boolean), "comemoração: nada ao abrir");
    await rapidoEm(pg, "almoco", "Metade fictícia", meio);
    ok(!(await festaSessao(pg)) && !(await temFesta(pg)).some(Boolean), "comemoração: metade da meta ainda não comemora");
    await rapidoEm(pg, "jantar", "Outra metade fictícia", mk - meio);
    let [fe, on] = await temFesta(pg);
    ok(fe && on && (await festaSessao(pg)) === HOJE, "comemoração: entrar nos 10% da meta mostra #festa e .hero.festa-on, e marca a sessão com hoje");
    ok((await txt(pg, "#festaT")).length > 0, "comemoração: frase no lugar da sequência: " + await txt(pg, "#festaT"));
    s = await est(pg);
    const chaves = await pg.evaluate(() => Object.keys(localStorage));
    ok(!JSON.stringify(s).includes("festa") && !chaves.some(k => /festa/.test(k)), "comemoração: nada vai para o estado nem para o localStorage (só sessionStorage) " + JSON.stringify(chaves));
    await ir(pg, "semana"); await ir(pg, "hoje");
    ok(!(await temFesta(pg)).some(Boolean) && !(await existe(pg, "#festaT")), "comemoração: aparece uma vez; ao voltar ao Hoje já sumiu");
    await rapidoEm(pg, "ceia", "Petisco fictício", 10);
    ok(!(await temFesta(pg)).some(Boolean), "comemoração: anotar de novo dentro da faixa não repete");
    // sair da faixa (apagando) e entrar de novo no mesmo dia: não repete
    s = await est(pg); const idOutra = itensHoje(s).find(i => i.n === "Outra metade fictícia").id;
    await pg.click(`.it[data-id="${idOutra}"]`); await espera(pg, 400); await pg.click("#eApagar"); await espera(pg, 600);
    await rapidoEm(pg, "jantar", "Volta para a faixa", mk - meio);
    ok(!(await temFesta(pg)).some(Boolean), "comemoração: sair e voltar para a faixa no mesmo dia não repete");
    // recarregar (mesma aba): a marca da sessão continua valendo
    await pg.reload(); await espera(pg, 700);
    s = await est(pg); const idVolta = itensHoje(s).find(i => i.n === "Volta para a faixa").id;
    await pg.click(`.it[data-id="${idVolta}"]`); await espera(pg, 400); await pg.click("#eApagar"); await espera(pg, 600);
    await rapidoEm(pg, "jantar", "Volta de novo", mk - meio);
    ok(!(await temFesta(pg)).some(Boolean) && (await festaSessao(pg)) === HOJE, "comemoração: depois de recarregar, também não repete no mesmo dia");
    ok(R.erros.length === 0, "comemoração sem erros de página " + JSON.stringify(R.erros)); }
  await ctx.close();

  /* ================= 11c. estados vazios e convite do peso alvo ================= */
  const perfilSemAlvo = Object.assign({}, perfil, { peso: 90, alvo: 0 });
  const metaV = Object.assign(L.metaInicial(perfilSemAlvo, 90, HOJE), { desde: HOJE, u: 1 });
  const vazia = Object.assign(L.padrao(), { atualizado: 1, perfil: perfilSemAlvo, meta: metaV, plano: Object.assign(L.montarCardapio({ kcal: metaV.kcal, prot: metaV.p, refeicoes: L.padrao().cfg.refeicoes, evitar: [], semente: 1, meus: [], ini: L.segunda(HOJE) }), { u: 1 }) });
  ({ ctx, pg } = await novo({}, vazia));
  await pg.goto(URL); await espera(pg, 700);
  ok(!(await existe(pg, "[data-a=outra]")), "vazio: 'Comi outra coisa' não existe no Hoje");
  await ir(pg, "evolucao"); await espera(pg, 400);
  ok(await visivel(pg, "#t-evolucao .vazio [data-a=ir-peso]"), "Evolução sem pesagens: estado vazio (.vazio) com 'Anotar o peso de hoje'");
  ok(await visivel(pg, "#degraus .vazio [data-a=por-alvo]"), "Evolução sem alvo: #degraus convida a pôr o peso alvo");
  { const [min, onde] = await menorLetra(pg); ok(min >= 12, "vazio: letra mínima na Evolução " + min + " px " + (min < 12 ? onde : ""));
    const peq = (await alvosPequenos(pg)).concat(await pequenosEm(pg, "[data-a=por-alvo],[data-a=ir-peso]")); ok(!peq.length, "vazio: alvos de toque na Evolução" + (peq.length ? " " + JSON.stringify(peq) : "")); }
  await pg.click("[data-a=ir-peso]"); await espera(pg, 800);
  ok((await pg.evaluate(() => location.hash)) === "#hoje" && (await pg.evaluate(() => document.activeElement && document.activeElement.id)) === "pesoHoje", "ir-peso leva ao Hoje com o campo do peso em foco");
  await ir(pg, "evolucao"); await espera(pg, 300);
  await pg.click("[data-a=por-alvo]"); await espera(pg, 800);
  ok(await visivel(pg, "#onb") && (await passoAtual(pg)) === 1 && (await passoNaTela(pg)) === 1, "o convite abre a meta no passo do alvo (passo 1)");
  ok((await pg.evaluate(() => document.activeElement && document.activeElement.id)) === "oAlvo", "o campo do peso alvo fica em foco");
  await pg.fill("#oAlvo", "80"); await espera(pg, 200);
  await pg.click("#oComecar"); await espera(pg, 800);
  s = await est(pg);
  ok(s.perfil.alvo === 80 && await pg.isHidden("#onb"), "salvar a meta com o alvo grava perfil.alvo = 80");
  await ir(pg, "hoje"); await ir(pg, "evolucao"); await espera(pg, 400);
  { const kg = await pg.$$eval("#degraus li.dg .dk b", l => l.map(x => x.textContent.trim()));
    const esp = L.degraus(L.limpar(s), HOJE, 2);
    ok(esp && kg.join() === esp.lista.map(x => x.kg).reverse().join() && kg[0] === "80", "com o alvo, #degraus aparece (" + kg.join(" › ") + ")"); }
  await ir(pg, "comida"); await espera(pg, 300);
  ok(await visivel(pg, "#cMeus .vazio #novoAliBtn"), "Meus alimentos vazio: estado vazio com o botão Novo alimento dentro");
  await pg.click("#novoAliBtn"); await espera(pg, 300);
  ok(await visivel(pg, "#fAli") && !(await existe(pg, "#cMeus .vazio")), "o botão do estado vazio abre o formulário");
  await pg.click("[data-a=na-cancelar]"); await espera(pg, 300);
  await ir(pg, "semana"); await pg.click("#svReg"); await espera(pg, 400);
  ok(await visivel(pg, "#t-semana .vazio") && await visivel(pg, '#t-semana .vazio a[href="#hoje"]') && !(await existe(pg, "#grafSemana")), "Registro sem dias anotados: estado vazio com 'Anotar no Hoje'");
  await R.semRolagem(pg, "Registro vazio");
  ok(R.erros.length === 0, "estados vazios sem erros de página " + JSON.stringify(R.erros));
  await ctx.close();

  /* ================= 11d. editar perfil e meta: desde fica, gasto aprendido fica (só ritmo) ou é recalculado (corpo) ================= */
  { const D8 = L.somaDias(HOJE, -8), D7 = L.somaDias(HOJE, -7);
    const pf = { sexo: "m", ano: +HOJE.slice(0, 4) - 30, alt: 175, peso: 90, alvo: 80, ativ: 1.45, obj: "perder", ritmo: 0.5, prot: 1.8, u: 1 };
    const gastoAprendido = L.gastoCalculado(pf, 90, HOJE) + 180;   // diferente da fórmula: veio de uma revisão antiga
    const mt = Object.assign(L.metaDe(pf, 90, gastoAprendido, HOJE), { desde: D8, u: 5 });
    const sem = Object.assign(L.padrao(), { atualizado: 1, perfil: pf, meta: mt,
      checkins: [{ d: D7, de: mt.kcal - 100, para: mt.kcal, gasto: gastoAprendido, obs: gastoAprendido + 40, ok: "aplicado", u: 4 }],
      plano: Object.assign(L.montarCardapio({ kcal: mt.kcal, prot: mt.p, refeicoes: L.padrao().cfg.refeicoes, evitar: [], semente: 1, meus: [], ini: L.segunda(HOJE) }), { u: 1 }) });
    sem.pesos[D8] = { kg: 90, u: 1 }; sem.pesos[L.somaDias(HOJE, -1)] = { kg: 90, u: 1 };
    ({ ctx, pg } = await novo({}, sem));
    await pg.goto(URL); await espera(pg, 700);
    const s0 = await est(pg);
    ok(s0.meta.desde === D8 && s0.meta.gasto === gastoAprendido, "(conferência) semeado: meta desde hoje − 8 com gasto aprendido " + gastoAprendido);
    // só o ritmo
    await ir(pg, "ajustes"); await pg.click("#editarPerfil"); await espera(pg, 500);
    ok(await visivel(pg, "#onb") && (await txt(pg, "#oTit")) === "Perfil e meta", "editar: abre o formulário em passos no modo editar");
    await pg.click("#oProg [data-p='3']"); await espera(pg, 700);
    await pg.click('[data-ritmo="0.75"]'); await espera(pg, 300);
    await pg.click("#oComecar"); await espera(pg, 800);
    let s1 = await est(pg);
    const esp1 = await pg.evaluate(([h, g]) => { const L = window.DietaLogica, S = window.__dieta.S(); return L.metaDe(S.perfil, L.pesoAtual(S), g, h); }, [HOJE, gastoAprendido]);
    ok(s1.perfil.ritmo === 0.75 && s1.perfil.alt === 175 && await pg.isHidden("#onb"), "editar só o ritmo: perfil grava ritmo 0,75 (altura igual)");
    ok(s1.meta.desde === D8, "editar só o ritmo: meta.desde continua hoje − 8 (" + s1.meta.desde + ", esperado " + D8 + ")");
    ok(s1.meta.gasto === gastoAprendido, "editar só o ritmo: o gasto aprendido fica (" + s1.meta.gasto + ", esperado " + gastoAprendido + ")");
    ok(s1.meta.u > 5 && s1.meta.u !== s0.meta.u, "editar só o ritmo: meta.u muda (" + s0.meta.u + " → " + s1.meta.u + ")");
    ok(s1.meta.kcal === esp1.kcal && s1.meta.kcal < s0.meta.kcal, "editar só o ritmo: kcal pelo gasto aprendido e ritmo mais puxado " + s0.meta.kcal + " → " + s1.meta.kcal + " (esperado " + esp1.kcal + ")");
    ok(s1.checkins.length === 1 && s1.checkins[0].d === D7 && s1.checkins[0].gasto === gastoAprendido, "editar só o ritmo: a revisão antiga continua guardada");
    // a altura (corpo mudou): recalcula o gasto pela fórmula
    await pg.click("#editarPerfil"); await espera(pg, 500);
    await pg.click("#oProg [data-p='0']"); await espera(pg, 700);
    await pg.fill("#oAlt", "180"); await espera(pg, 200);
    await pg.click("#oComecar"); await espera(pg, 800);
    const s2 = await est(pg);
    const esp2 = await pg.evaluate(h => { const L = window.DietaLogica, S = window.__dieta.S(), pa = L.pesoAtual(S), g = L.gastoCalculado(S.perfil, pa, h); return { g, m: L.metaDe(S.perfil, pa, g, h) }; }, HOJE);
    ok(s2.perfil.alt === 180 && s2.perfil.ritmo === 0.75 && await pg.isHidden("#onb"), "editar a altura: perfil grava 180 cm (ritmo continua 0,75)");
    ok(s2.meta.desde === D8, "editar a altura: meta.desde continua hoje − 8 (" + s2.meta.desde + ")");
    ok(s2.meta.gasto === esp2.g && s2.meta.gasto !== gastoAprendido, "editar a altura: gasto recalculado pela fórmula (" + s2.meta.gasto + ", esperado " + esp2.g + "; aprendido era " + gastoAprendido + ")");
    ok(s2.meta.kcal === esp2.m.kcal && s2.meta.u >= s1.meta.u, "editar a altura: kcal coerente com o gasto novo (" + s2.meta.kcal + ", esperado " + esp2.m.kcal + ")");
    ok(s2.checkins.length === 1 && s2.checkins[0].d === D7, "editar a altura: a revisão antiga continua guardada");
    ok(R.erros.length === 0, "editar perfil sem erros de página " + JSON.stringify(R.erros));
    await ctx.close(); }

  /* ================= 11e. água: formato antigo, meta (automática, à mão, sem cartão), recipientes, Lactose, recarregar ================= */
  { const brl = n => n.toLocaleString("pt-BR");
    const errosConsole = [];
    const comConsole = p => p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|fonts\.g/.test(m.text())) errosConsole.push(m.text()); });
    const agS = (s, d) => (s && s.dias[d || HOJE] && s.dias[d || HOJE].agua) || null;
    // estado de uma versão antiga: cfg sem aguaMeta nem recip (só copos: 8) e o dia de hoje com 3 copos {n, u}
    const antiga = JSON.parse(JSON.stringify(semente));
    delete antiga.cfg.aguaMeta; delete antiga.cfg.recip; antiga.cfg.copos = 8;
    antiga.dias[HOJE] = { itens: [], agua: { n: 3, u: 5 } };
    const MA = L.metaAgua(L.limpar(antiga));
    ok(MA.auto && MA.ml > 1000 && L.limpar(antiga).cfg.aguaMeta === 0 && L.limpar(antiga).cfg.recip.length === 4, "(conferência) cfg antiga (8 copos) vira meta automática de " + MA.ml + " ml e os 4 recipientes de fábrica");
    ({ ctx, pg } = await novo({}, antiga)); comConsole(pg);
    await pg.goto(URL); await espera(pg, 700);
    ok((await txt(pg, "#aguaTotal")) === "750 de " + brl(MA.ml) + " ml", "dia gravado no formato antigo {n:3,u}: aparece como 750 ml: " + await txt(pg, "#aguaTotal"));
    ok(!(await existe(pg, "#aguaUltimo")), "formato antigo: sem goles, sem 'Último'");
    await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 300);
    let s = await est(pg);
    ok(agS(s).ml === 1000 && agS(s).n === 4 && agS(s).reg.length === 1 && agS(s).u > 5, "formato antigo + Copo (250 ml): 1.000 ml e n=4 (a versão antiga lê 4 copos) " + JSON.stringify(agS(s)));
    ok((await txt(pg, "#aguaTotal")) === brl(1000) + " de " + brl(MA.ml) + " ml", "#aguaTotal: " + await txt(pg, "#aguaTotal"));
    // − no formato antigo: tira o gole novo, depois um copo de 250
    await pg.click("#aguaMenos"); await espera(pg, 250); await pg.click("#aguaMenos"); await espera(pg, 250);
    s = await est(pg);
    ok(agS(s).ml === 500 && agS(s).n === 2, "− duas vezes: tira o copo novo e um copo antigo (500 ml, n=2)");
    await pg.click("#aviso button"); await espera(pg, 300);
    await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 300);
    s = await est(pg);
    ok(agS(s).ml === 1000 && agS(s).n === 4, "Desfazer e mais um Copo: volta a 1.000 ml, n=4");

    // Ajustes › Água: as três opções da meta
    await ir(pg, "ajustes"); await espera(pg, 300);
    ok(await visivel(pg, "#cAgua") && (await pg.getAttribute("[data-a=agua-modo][data-v=auto]", "aria-pressed")) === "true", "Ajustes: seção #cAgua com a meta Automática marcada");
    ok((await txt(pg, "#aguaAuto")).replace(/\s/g, "").includes(brl(MA.ml) + "ml"), "#aguaAuto mostra a meta automática (" + brl(MA.ml) + " ml): " + await txt(pg, "#aguaAuto"));
    await pg.click("[data-a=agua-modo][data-v=mao]"); await espera(pg, 300);
    s = await est(pg);
    ok(s.cfg.aguaMeta === MA.ml && (await pg.inputValue("#aguaMetaMl")) === String(MA.ml) && (await pg.getAttribute("[data-a=agua-modo][data-v=mao]", "aria-pressed")) === "true" && !(await existe(pg, "#aguaAuto")),
      "À mão: começa no número da automática (" + MA.ml + ") e mostra #aguaMetaMl");
    await pg.fill("#aguaMetaMl", "2.500"); await pg.press("#aguaMetaMl", "Tab"); await espera(pg, 250);
    s = await est(pg);
    ok(s.cfg.aguaMeta === 2500 && s.cfg.u > 1, "meta à mão '2.500' (com ponto) grava 2500 ml");
    await pg.fill("#aguaMetaMl", "300"); await pg.press("#aguaMetaMl", "Tab"); await espera(pg, 250);
    s = await est(pg);
    ok(s.cfg.aguaMeta === 2500 && (await pg.inputValue("#aguaMetaMl")) === "2500" && /500 a 8\.000/.test(await txt(pg, "#aviso")), "meta à mão de 300 ml é recusada (fica 2500, aviso de 500 a 8.000)");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok((await txt(pg, "#aguaTotal")) === brl(1000) + " de " + brl(2500) + " ml" && (await txt(pg, "#aguaFalta")).replace(/\s/g, "").includes(brl(1500)), "Hoje com meta à mão: '1.000 de 2.500 ml', faltam 1.500: " + await txt(pg, "#aguaTotal"));
    await ir(pg, "ajustes"); await pg.click("[data-a=agua-modo][data-v=sem]"); await espera(pg, 300);
    s = await est(pg);
    ok(s.cfg.aguaMeta === -1 && !(await existe(pg, "#aguaMetaMl")), "Sem cartão: aguaMeta = -1");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok(!(await existe(pg, "#aguaCard")) && !(await existe(pg, "[data-a=agua-rec]")), "Sem cartão: o cartão da água some do Hoje");
    ok(agS(await est(pg)).ml === 1000, "Sem cartão: a água anotada continua guardada (1.000 ml)");
    await ir(pg, "ajustes"); await pg.click("[data-a=agua-modo][data-v=auto]"); await espera(pg, 300);
    s = await est(pg);
    ok(s.cfg.aguaMeta === 0 && await visivel(pg, "#aguaAuto"), "Automática de novo: aguaMeta = 0");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok((await txt(pg, "#aguaTotal")) === brl(1000) + " de " + brl(MA.ml) + " ml", "o cartão volta com a meta automática");

    // recipientes: editar
    await ir(pg, "ajustes"); await espera(pg, 300);
    const recs = async () => (await est(pg)).cfg.recip;
    ok((await pg.$$("#recipLista [data-rcn]")).length === 4, "#recipLista com os 4 recipientes");
    await pg.fill("[data-rcn=copo]", "Copo grande"); await pg.press("[data-rcn=copo]", "Tab"); await espera(pg, 200);
    await pg.fill("[data-rcm=copo]", "300"); await pg.press("[data-rcm=copo]", "Tab"); await espera(pg, 200);
    let rc = await recs();
    ok(rc[0].id === "copo" && rc[0].n === "Copo grande" && rc[0].ml === 300 && rc.length === 4, "editar: copo vira 'Copo grande', 300 ml (mesmo id) " + JSON.stringify(rc[0]));
    await pg.fill("[data-rcm=copo]", "5"); await pg.press("[data-rcm=copo]", "Tab"); await espera(pg, 200);
    await pg.fill("[data-rcn=copo]", "  "); await pg.press("[data-rcn=copo]", "Tab"); await espera(pg, 200);
    rc = await recs();
    ok(rc[0].n === "Copo grande" && rc[0].ml === 300 && (await pg.inputValue("[data-rcm=copo]")) === "300" && (await pg.inputValue("[data-rcn=copo]")) === "Copo grande", "editar: 5 ml e nome vazio são recusados (o campo volta ao valor guardado)");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok(/Copo grande/.test(await txt(pg, "[data-a=agua-rec][data-k=copo]")) && /300 ml/.test(await txt(pg, "[data-a=agua-rec][data-k=copo]")), "o botão do Hoje mostra 'Copo grande · 300 ml': " + await txt(pg, "[data-a=agua-rec][data-k=copo]"));
    await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 300);
    s = await est(pg);
    ok(agS(s).ml === 1300 && agS(s).reg.slice(-1)[0].n === "Copo grande" && agS(s).reg.slice(-1)[0].ml === 300, "tocar no recipiente editado soma 300 ml com o nome novo");
    // recipientes: apagar (com Desfazer) até sobrar um; o último não apaga
    await ir(pg, "ajustes"); await espera(pg, 300);
    await pg.click("[data-a=recip-del][data-k=garrafa]"); await espera(pg, 300);
    rc = await recs();
    ok(rc.length === 3 && !rc.some(r => r.id === "garrafa") && /Apaguei Garrafa/.test(await txt(pg, "#aviso")), "apagar a Garrafa (aviso com Desfazer)");
    await pg.click("#aviso button"); await espera(pg, 300);
    rc = await recs();
    ok(rc.map(r => r.id).join() === "copo,americano,garrafinha,garrafa" && rc[3].ml === 1000, "Desfazer devolve a Garrafa no mesmo lugar");
    for (const k of ["garrafa", "americano", "garrafinha"]) { await pg.click(`[data-a=recip-del][data-k=${k}]`); await espera(pg, 250); }
    rc = await recs();
    ok(rc.length === 1 && rc[0].id === "copo", "apagar até sobrar um: só o Copo grande");
    ok(await pg.isDisabled("[data-a=recip-del][data-k=copo]"), "o último recipiente tem o apagar desligado");
    await pg.evaluate(() => document.querySelector("[data-a=recip-del][data-k=copo]").click()); await espera(pg, 250);
    ok((await recs()).length === 1, "tocar no apagar do último não apaga");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok((await pg.$$("[data-a=agua-rec]")).length === 1, "Hoje com um recipiente só: um botão");
    // recipientes: adicionar até 8
    await ir(pg, "ajustes"); await espera(pg, 300);
    for (let i = 0; i < 9; i++) { if (await pg.isDisabled("#recipAdd")) break; await pg.click("#recipAdd"); await espera(pg, 120); }
    rc = await recs();
    ok(rc.length === 8 && new Set(rc.map(r => r.id)).size === 8 && rc.slice(1).every(r => r.n === "Novo recipiente" && r.ml === 300), "adicionar até 8: 8 recipientes, ids diferentes " + JSON.stringify(rc.map(r => r.id)));
    ok(await pg.isDisabled("#recipAdd") && /No máximo 8/.test(await txt(pg, "#cAgua")), "com 8, o botão de adicionar fica desligado e diz 'No máximo 8.'");
    await pg.evaluate(() => document.getElementById("recipAdd").click()); await espera(pg, 200);
    ok((await recs()).length === 8, "o nono não entra");
    const novoId = rc[1].id;
    await pg.fill(`[data-rcn="${novoId}"]`, "Garrafa térmica da academia"); await pg.press(`[data-rcn="${novoId}"]`, "Tab"); await espera(pg, 200);
    await pg.fill(`[data-rcm="${novoId}"]`, "1.200"); await pg.press(`[data-rcm="${novoId}"]`, "Tab"); await espera(pg, 200);
    rc = await recs();
    ok(rc[1].n === "Garrafa térmica da academia" && rc[1].ml === 1200, "o recipiente novo vira 'Garrafa térmica da academia', '1.200' → 1200 ml");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok((await pg.$$("[data-a=agua-rec]")).length === 8, "Hoje mostra os 8 recipientes");
    // folha com recipiente do dono e fração
    await pg.click("#aguaOutro"); await espera(pg, 450);
    await pg.click(`[data-a=agua-escolhe][data-k="${novoId}"]`); await espera(pg, 100); await pg.click('[data-a=agua-frac][data-f="0.5"]'); await espera(pg, 100);
    ok((await txt(pg, "#aguaPrev")) === "= 600 ml", "folha: Garrafa térmica (1.200) ½ = 600 ml: " + await txt(pg, "#aguaPrev"));
    await pg.click("#aguaAnotar"); await espera(pg, 700);
    s = await est(pg);
    ok(agS(s).ml === 1900 && agS(s).reg.slice(-1)[0].n === "Garrafa térmica da academia ½", "anota 600 ml com o nome 'Garrafa térmica da academia ½' (1.900 ml)");
    // meta à mão de novo, para conferir depois de recarregar
    await ir(pg, "ajustes"); await pg.click("[data-a=agua-modo][data-v=mao]"); await espera(pg, 300);
    await pg.fill("#aguaMetaMl", "3200"); await pg.click("#aguaMetaUsar"); await espera(pg, 250);
    ok((await est(pg)).cfg.aguaMeta === 3200, "'Usar' grava a meta à mão de 3.200 ml");

    // Semana › Não como › Lactose: o cardápio passa às versões zero lactose
    await ir(pg, "semana"); await pg.click("#naoComo"); await espera(pg, 300);
    ok(await visivel(pg, "#dicaLactose") && /Lactose/.test(await txt(pg, "#dicaLactose")), "Não como mostra a dica da lactose (#dicaLactose): " + (await txt(pg, "#dicaLactose")).slice(0, 50));
    const LACT = new Set(L.FAMILIAS.find(f => f[0] === "f:lactose")[2]);
    const idsPlano = st => [].concat(...st.plano.dias.map(d => [].concat(...Object.values(d).map(x => x.itens.map(i => i.a)))));
    const antesL = idsPlano(await est(pg));
    ok(antesL.some(id => LACT.has(id)), "(conferência) antes, o cardápio tem itens da família lactose: " + [...new Set(antesL.filter(id => LACT.has(id)))].join(", "));
    await pg.click('[data-a=ev][data-k="f:lactose"]'); await espera(pg, 500);
    s = await est(pg);
    const depoisL = idsPlano(s);
    ok(s.cfg.evitar.includes("f:lactose") && (await pg.getAttribute('[data-a=ev][data-k="f:lactose"]', "aria-pressed")) === "true", "marcar Lactose grava f:lactose e o chip fica marcado");
    ok(depoisL.length > 20 && !depoisL.some(id => LACT.has(id)), "cardápio sem nenhum id da família lactose " + JSON.stringify([...new Set(depoisL.filter(id => LACT.has(id)))]));
    ok(depoisL.some(id => /-zl$/.test(id)), "o cardápio passa a ter ids zero lactose (-zl): " + [...new Set(depoisL.filter(id => /-zl$/.test(id)))].join(", "));
    ok(depoisL.every(id => L.alimentoPor(id)), "todos os ids do cardápio existem na base");

    // recarregar: tudo continua
    const antesR = await est(pg);
    await pg.reload(); await espera(pg, 800);
    s = await est(pg);
    ok(agS(s).ml === 1900 && agS(s).reg.length === agS(antesR).reg.length && s.cfg.aguaMeta === 3200 && s.cfg.recip.length === 8 && s.cfg.recip[1].n === "Garrafa térmica da academia" && s.cfg.recip[0].n === "Copo grande",
      "recarregar: água (1.900 ml e goles), meta à mão 3.200 e os 8 recipientes continuam");
    ok(s.cfg.evitar.includes("f:lactose") && JSON.stringify(idsPlano(s)) === JSON.stringify(depoisL), "recarregar: Lactose marcada e o mesmo cardápio zero lactose");
    await ir(pg, "hoje"); await espera(pg, 300);
    ok((await txt(pg, "#aguaTotal")) === brl(1900) + " de " + brl(3200) + " ml" && (await pg.$$("[data-a=agua-rec]")).length === 8, "recarregar: o Hoje mostra '1.900 de 3.200 ml' e os 8 botões");
    await ir(pg, "ajustes"); await espera(pg, 300);
    ok((await pg.getAttribute("[data-a=agua-modo][data-v=mao]", "aria-pressed")) === "true" && (await pg.inputValue("#aguaMetaMl")) === "3200", "recarregar: Ajustes mostra À mão com 3200");
    // semear direto em S (o localStorage é regravado ao sair da página)
    await pg.evaluate(() => { const S = window.__dieta.S(); S.cfg.aguaMeta = 0; });
    await pg.reload(); await espera(pg, 800); await ir(pg, "hoje"); await espera(pg, 300);
    ok((await est(pg)).cfg.aguaMeta === 0 && (await txt(pg, "#aguaTotal")).endsWith(brl(MA.ml) + " ml"), "mudança feita em S é gravada ao sair da página (aguaMeta 0 depois de recarregar)");
    ok(R.erros.length === 0 && errosConsole.length === 0, "água e Lactose sem erros de página nem de console " + JSON.stringify(R.erros.concat(errosConsole)));
    const estadoAgua = await est(pg);
    await ctx.close();

    // 360 px com 8 recipientes (um de nome longo), meta automática e goles
    const transborda = p => p.evaluate(() => { const W = innerWidth, o = [];
      for (const el of document.querySelectorAll("body *")) {
        if (!el.getClientRects().length || el.closest("[hidden],.sr-only,[aria-hidden=true],.mv-onda-caixa")) continue;   // decoração recortada de propósito (marca-d'água do hero, onda do toque) não conta
        let a = el.parentElement, rola = false; while (a && a !== document.body) { const ox = getComputedStyle(a).overflowX; if (ox === "auto" || ox === "scroll") { rola = true; break; } a = a.parentElement; }
        if (rola) continue;
        const r = el.getBoundingClientRect(); if (r.width < 1) continue;
        if (r.right > W + 0.5 || r.left < -0.5) o.push((el.id || el.getAttribute("data-a") || el.tagName.toLowerCase() + "." + el.getAttribute("class")) + " " + Math.round(r.left) + "→" + Math.round(r.right));
      }
      return o; });
    const ALVOS_AGUA = "[data-a=agua-rec],#aguaMenos,#aguaOutro,[data-a=agua-escolhe],[data-a=agua-frac],#aguaQMenos,#aguaQMais,#aguaQtd,#aguaAnotar,[data-a=agua-modo],#aguaMetaMl,#aguaMetaUsar,[data-rcn],[data-rcm],[data-a=recip-del],#recipAdd,[data-a=ev]";
    const confere360 = async (p, nome) => {
      const t = await transborda(p); ok(!t.length, "360 px: nada passa da largura em " + nome + (t.length ? " " + JSON.stringify(t.slice(0, 6)) : ""));
      await R.semRolagem(p, "360 px: " + nome);
      const [min, onde] = await menorLetra(p); ok(min >= 12, "360 px: letra mínima em " + nome + ": " + min + " px " + (min < 12 ? onde : ""));
      const peq = (await alvosPequenos(p)).concat(await pequenosEm(p, ALVOS_AGUA)); ok(!peq.length, "360 px: alvos de toque ≥ 44 px em " + nome + (peq.length ? " " + JSON.stringify(peq.slice(0, 6)) : ""));
    };
    for (const rm of [null, "reduce"]) {
      const sufixo = rm ? " (reduzir movimento)" : "";
      ({ ctx, pg } = await novo(Object.assign({ viewport: { width: 360, height: 780 } }, rm ? { reducedMotion: rm } : {}), estadoAgua)); comConsole(pg);
      await pg.goto(URL); await espera(pg, 800);
      ok((await txt(pg, "#aguaTotal")) === brl(1900) + " de " + brl(MA.ml) + " ml", "360 px" + sufixo + ": abre com '1.900 de " + brl(MA.ml) + " ml'");
      await pg.evaluate(() => document.getElementById("aguaCard").scrollIntoView()); await espera(pg, 200);
      await confere360(pg, "cartão da água" + sufixo);
      if (rm) {
        // reduzir movimento: o número e a garrafa já aparecem no lugar; bater a meta não anima
        await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 60);
        ok((await txt(pg, "#aguaTotal")) === brl(2200) + " de " + brl(MA.ml) + " ml", "reduzir movimento: o total atualiza na hora: " + await txt(pg, "#aguaTotal"));
        const g = await pg.evaluate(() => { const e = document.querySelector("#aguaCard .gf-agua"); return [new DOMMatrix(getComputedStyle(e).transform).f, +e.dataset.ty, getComputedStyle(e).transitionDuration]; });
        ok(Math.abs(g[0] - g[1]) < 0.2, "reduzir movimento: a água da garrafa já está no nível certo, sem transição " + JSON.stringify(g));
        await pg.evaluate(ml => { const S = window.__dieta.S(); S.cfg.aguaMeta = ml; }, 2500);   // meta logo acima, para bater com mais um copo
        await ir(pg, "semana"); await ir(pg, "hoje");
        await pg.click("[data-a=agua-rec][data-k=copo]"); await espera(pg, 60);
        const c = await pg.evaluate(() => { const e = document.getElementById("aguaCard"); return [e.classList.contains("nova"), getComputedStyle(e).animationName, !!document.querySelector("#aguaCard .gf-brilho.novo")]; });
        ok((await txt(pg, "#aguaFalta")).includes("Meta do dia batida") && !c[0] && c[1] === "none" && !c[2], "reduzir movimento: bater a meta mostra 'Meta do dia batida' sem brilho nem animação " + JSON.stringify(c));
        ok(agS(await est(pg)).ml === 2500, "reduzir movimento: a água foi anotada (2.500 ml)");
      }
      await pg.click("#aguaOutro"); await espera(pg, 500);
      ok(await visivel(pg, "#aguaFolha"), "360 px" + sufixo + ": a folha da água abre");
      { const fw = await pg.evaluate(() => { const f = document.getElementById("fCorpo"); return [f.scrollWidth, f.clientWidth]; }); ok(fw[0] <= fw[1], "360 px" + sufixo + ": a folha da água não rola para o lado (" + fw.join("/") + ")"); }
      await confere360(pg, "folha da água" + sufixo);
      await pg.click("#fFechar"); await espera(pg, 600);
      await ir(pg, "ajustes"); await espera(pg, 300);
      await pg.evaluate(() => document.getElementById("cAgua").scrollIntoView()); await espera(pg, 200);
      await confere360(pg, "Ajustes › Água (automática)" + sufixo);
      await pg.click("[data-a=agua-modo][data-v=mao]"); await espera(pg, 300);
      await confere360(pg, "Ajustes › Água (à mão)" + sufixo);
      await ir(pg, "semana"); await pg.click("#naoComo"); await espera(pg, 300);
      await pg.evaluate(() => document.getElementById("dicaLactose").scrollIntoView()); await espera(pg, 200);
      await confere360(pg, "Semana › Não como" + sufixo);
      ok(R.erros.length === 0 && errosConsole.length === 0, "360 px" + sufixo + ": sem erros de página nem de console " + JSON.stringify(R.erros.concat(errosConsole)));
      await ctx.close();
    }
  }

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

  // refeições em linha, ritmo conforme o treino e modo mínimo (25/12/2026)
  const N = await novo(semPular, { perfil: { sexo: "m", ano: 2000, alt: 180, peso: 70, alvo: 80, ativ: 1.375, obj: "ganhar", ritmo: 0.5, prot: 1.8, u: 1 }, meta: { kcal: 2800, p: 126, c: 390, g: 78, f: 39, gasto: 2400, desde: "2026-12-01", u: 1 } });
  await N.ctx.addInitScript(() => { sessionStorage.setItem("atlas:dieta:refs", "0"); localStorage.setItem("atlas:dieta:pulou", "1"); localStorage.setItem("atlas:treino", JSON.stringify({ sessions: {} })); });
  await N.pg.goto(URL); await espera(N.pg, 700);
  ok(await N.pg.locator(".rfe").count() >= 3 && await N.pg.locator(".card.ref:not(.rfe)").count() <= 1, "Hoje abre só a refeição da hora; as outras são uma linha");
  await N.pg.click(".rfe .rfe-l >> nth=0"); await espera(N.pg, 300); ok(await N.pg.locator(".card.ref:not(.rfe)").count() >= 1, "a linha abre a refeição");
  await N.pg.click("[data-a=ritmo-sim]"); await espera(N.pg, 300); let en = await est(N.pg); ok(en.perfil.ritmo === 0.25 && en.meta.kcal < 2800 && en.meta.gasto === 2400, "sem treino marcado, aceitar o ritmo de 0,25% baixa a meta e mantém o gasto");
  await N.pg.click("#aviso button"); await espera(N.pg, 300); en = await est(N.pg); ok(en.perfil.ritmo === 0.5 && en.meta.kcal === 2800, "Desfazer devolve a meta");
  await N.pg.click("[data-a=ritmo-nao]"); await espera(N.pg, 300); ok(!(await N.pg.$("#ritmoCard")), "Manter não pergunta de novo");
  const antesN = (await est(N.pg)).dias; await N.pg.click("[data-a=min-liga]"); await espera(N.pg, 900); ok(await N.pg.isVisible(".minh") && !(await N.pg.$(".card.ref")), "modo mínimo mostra só proteína, peso e água");
  await N.pg.click(".pr-b >> nth=0"); await espera(N.pg, 400); en = await est(N.pg); ok(JSON.stringify(en.dias) !== JSON.stringify(antesN), "um toque anota a porção");
  ok(await N.pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "modo mínimo sem rolagem lateral");
  await N.pg.fill("#pesoHoje", "70,4"); await N.pg.click("#pesoSalvar"); await espera(N.pg, 300); await N.pg.click("[data-a=min-desliga]"); await espera(N.pg, 400); en = await est(N.pg);
  ok(!en.cfg.min && Object.values(en.pesos)[0].kg === 70.4 && await N.pg.isVisible(".rf-top"), "volta ao diário completo com tudo guardado");
  await b.close(); srv.close(); fs.rmSync(pasta, { recursive: true, force: true }); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
