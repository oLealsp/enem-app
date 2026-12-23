// Navegador: listas de Matemática e de Natureza (inclusive a 2ª lista, com contas novas), ligações entre temas, aula completa, sequência de vídeos e cópia de segurança.
// Rodar de apps/enem/: node fonte/teste_listas.cjs   (Playwright do Node; dados fictícios; nada é salvo no disco; sai com 1 se algo falhar)
const { chromium } = require("playwright");
const path = require("path");
const { servidor, relatorio } = require(path.join(__dirname, "../../../shared/testes/apoio-navegador.js"));
const E = require("../exercicios-logica.js"); require("../geradores-mt.js"); require("../geradores-cn.js");
const L = require("../listas-mt.js"), HAB = require("./dados/habilidades.json"), VID = require("./dados/videos.json");
const VELHO = Object.assign({}, ...require("fs").readdirSync(path.join(__dirname, "dados")).filter(f => /^conteudos-.*\.json$/.test(f)).map(f => require("./dados/" + f)));
const R = relatorio(), ok = (n, c) => R.ok(!!c, n), SOC = "Surgimento da Sociologia", itens = c => HAB[c].map((h, i) => ({ i, g: h.g }));

(async () => {
  const { srv, base } = await servidor(), U = base + "apps/enem/", b = await chromium.launch();
  const vigia = setTimeout(() => { console.log("FALHA passou de 1 minuto"); process.exit(1); }, 60000);
  const abreApp = async (hash, tela) => {   // cada contexto é um aparelho novo, sem nenhum dado
    const ctx = await b.newContext({ viewport: tela || { width: 360, height: 760 }, serviceWorkers: "block" });
    await ctx.route(/youtube|github|google/, r => r.abort()); await ctx.addInitScript(() => { try { localStorage.setItem("quem", "adm"); } catch (e) {} });
    const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300)));
    p.on("dialog", d => { p.avisos.push(d.message()); return p.recusa ? d.dismiss() : d.accept(); }); p.avisos = []; await p.goto(U + hash); await p.waitForFunction(() => window.__t && document.querySelector("#app").children.length); await p.waitForTimeout(300); return p;
  };
  const S = (p, f) => p.evaluate(`(()=>{const S=__t.S();return ${f}})()`), larg = (p, n) => R.semRolagem(p, n), w = (p, ms) => p.waitForTimeout(ms || 80);
  const vai = async (p, h, antes) => { await p.evaluate(([h, a]) => { if (a) Object.assign(__t.S(), a); location.hash = "#hoje"; }, [h, antes]); await w(p, 60); await p.evaluate(h => { location.hash = h; }, h); await w(p, 120); };
  // telas em etapas: abre, tocando no título, tudo o que esconde o elemento (e ele próprio, se for de abrir)
  const abre = async (p, alvo) => { const l = typeof alvo === "string" ? p.locator(alvo).first() : alvo; await l.evaluate(el => { const f = []; for (let d = el.closest("details"); d; d = d.parentElement.closest("details")) if (!d.open && !(el.tagName === "SUMMARY" && d === el.parentElement)) f.unshift(d); for (const d of f) d.querySelector(":scope > summary").click(); }); await w(p, 30); return l; };
  const toca = async (p, alvo) => (await abre(p, alvo)).click();
  const conteudo = (p, c) => vai(p, "#conteudo", { trSel: c, volta: [] });
  const certa = p => p.evaluate(() => { const a = __t.S().lsAt; return Exercicios.resposta(Listas.cabeca(a.id, a.v)[a.fila[a.i]]); });
  const digita = async (p, errado) => { for (const c of errado ? "999" : await certa(p)) await p.click(`.tecl [data-v="${c}"]`); await p.click("[data-act=ls-conf]"); };

  /* ---------- 1. listas no celular ---------- */
  let p = await abreApp("#trilha");
  await p.click("[data-act=tr-area][data-v=MT]"); await larg(p, "Trilha"); ok("em Matemática o atalho abre as listas de cabeça", await p.getAttribute("[data-act=ls-ir]", "data-v") === "cabeca"); await p.click("[data-act=ls-ir]"); await w(p); await larg(p, "Listas");
  const nCab = await p.locator("[data-act=ls-sel]").count(); await p.click("[data-act=ls-aba][data-v=papel]"); await w(p); const nPap = await p.locator(".etapa", { hasText: /Matemática/ }).evaluateAll(l => l.filter(d => /Matemática/.test(d.querySelector(".et-t").textContent)).reduce((n, d) => n + d.querySelectorAll("[data-act=ls-sel]").length, 0));
  ok("17 de cabeça e 28 no papel em Matemática: " + [nCab, nPap], nCab === 17 && nPap === 28); await p.click("[data-act=ls-aba][data-v=cabeca]"); await w(p);
  const nav = await p.evaluate(([K]) => { const r = x => x.map(e => e.p + "|" + Exercicios.resposta(e)).join("\n"), o = {}; for (const l of Listas.CABECA) o[l.id] = r(Listas.cabeca(l.id)); for (const c in K) o["papel:" + c] = r(Listas.papel(c, K[c])); return o; }, [Object.fromEntries(["Triângulos", "Divisão", "Probabilidade"].map(c => [c, itens(c)]))]);
  const igual = Object.entries(nav).filter(([id, t]) => { const c = id.slice(6), l = id.startsWith("papel:") ? L.papel(c, itens(c)) : L.cabeca(id); return l.map(e => e.p + "|" + E.resposta(e)).join("\n") !== t; }).map(x => x[0]);
  ok("listas no navegador iguais às do node " + igual, !igual.length); 
  await p.click("[data-act=ls-sel][data-v=soma]"); await w(p); await larg(p, "lista Soma"); await p.click('[data-act=ls-faz][data-v="0"]'); await w(p); await larg(p, "conta");
  await digita(p); ok("acerto aparece e avança sozinho", await p.locator(".ls-ok").count() === 1); await p.waitForFunction(() => __t.S().lsAt.i === 1);
  await digita(p, 1); ok("erro mostra a resposta e o jeito", /Resposta:[\s\S]*Jeito mais fácil/.test(await p.textContent(".fb")));
  await p.evaluate(() => __t.flush()); await w(p, 200); await p.reload(); await p.waitForFunction(() => window.__t && __t.S().lsAt); await w(p, 200);
  ok("fechou no meio: volta na mesma conta, com a resposta dada", await S(p, "S.lsAt.i===1&&S.lsAt.res[1].ok===false") && p.url().endsWith("#lista"));
  await p.click("[data-act=ls-prox]");
  for (let i = 0; i < 18; i++) { await p.evaluate(() => { const a = __t.S().lsAt; lsConfere(Exercicios.resposta(Listas.cabeca(a.id)[a.fila[a.i]])); lsProximo(); }); }
  ok("resultado: 19 de 20", /19 de 20/.test(await p.textContent("h2"))); await larg(p, "resultado");
  await p.click("[data-act=ls-faz][data-t=errados]"); ok("refaz só a errada", await S(p, "S.lsAt.fila.length===1")); await digita(p); await p.waitForFunction(() => __t.S().lsAt.fim);
  ok("passo todo certo, tentativas contadas", await S(p, "Listas.resumo(S.listas,'soma',100).ok===20&&Object.values(S.listas.soma.r[1]).filter(x=>x[1]===2).length===1"));
  ok("duas rodadas guardadas e o tempo no diário", await S(p, "S.listas.soma.s.length===2&&S.estudo.length===2")); await p.click("[data-act=ls-sair]");

  /* ---------- 2. no papel, ligações e volta ---------- */
  await p.click('[data-act=ls-sel][data-v=""]'); await p.click("[data-act=ls-aba][data-v=papel]"); await toca(p, '[data-act=ls-sel][data-v="papel:Triângulos"]'); await w(p);
  await abre(p, p.locator("details.txt").nth(1)); await larg(p, "papel aberto");
  await p.click("[data-act=lg]"); ok("lembrete abre com texto, sem sair da página", p.url().endsWith("#listas") && (await p.textContent("dialog[open] .txt-c")).trim().length > 30);
  await p.click("dialog [data-k=fica]"); await w(p); ok("Continuar aqui fica", p.url().endsWith("#listas") && await p.locator("dialog").count() === 0);
  await p.click("[data-act=lg]"); await p.click("dialog [data-k=ir]"); await w(p, 150); ok("Abrir a página leva ao tema", p.url().endsWith("#conteudo") && /Triângulos/.test(await p.textContent("h2"))); await larg(p, "conteúdo");
  await p.click("[data-act=volta]"); await w(p, 150); ok("Voltar devolve à lista, com o que estava aberto", p.url().endsWith("#listas") && /Triângulos/.test(await p.textContent("h2")) && await p.evaluate(() => document.querySelectorAll("details.txt")[1].open));
  await conteudo(p, "Funções (afim, quadrática, exponencial, logarítmica)"); await toca(p, '.antes [data-act=lg][data-v="Equação do 2º grau e inequações"]');
  ok("lembrete de Equação do 2º grau não abre em branco", (await p.textContent("dialog[open] .txt-c")).trim().length > 30); await p.click("dialog [data-k=fica]");

  /* ---------- 3. rodada parada numa lista não atrapalha outra (botão voltar do celular) ---------- */
  await vai(p, "#listas", { lsSel: "sub", lsAt: null }); await p.click('[data-act=ls-faz][data-v="0"]'); await w(p); await digita(p); await p.goBack(); await w(p, 150);
  await vai(p, "#listas", { lsSel: "" }); await p.click("[data-act=ls-aba][data-v=cabeca]"); await toca(p, "[data-act=ls-sel][data-v=div]"); await w(p); await p.click('[data-act=ls-faz][data-v="0"]'); await w(p);
  ok("voltou no meio da Subtração, abriu Divisão e tocou Começar: abre " + await S(p, "S.lsAt.id"), await S(p, "S.lsAt.id==='div'"));
  ok("a resposta dada na Subtração ficou", await S(p, "Listas.resumo(S.listas,'sub',100).ok===1"));

  /* ---------- 4. aula completa e vídeos em sequência ---------- */
  await conteudo(p, SOC); await larg(p, "Sociologia"); await toca(p, "[data-act=aula]"); await w(p);
  const N = await p.locator("[data-act=au-ir][aria-label^=Parte]").count();
  for (let i = 0; i < N; i++) {
    await larg(p, "aula, parte " + (i + 1)); if (await p.locator("[data-act=au-abre]").count()) await p.locator("[data-act=au-abre]").first().click();
    if (await p.locator("[data-act=au-esc]").count()) await p.click('[data-act=au-esc][data-v="2"]'); if (await p.locator("[data-act=au-alt]").count()) await p.click("[data-act=au-alt][data-v=B]");
    if (i === 2) { await p.evaluate(() => __t.flush()); await w(p, 150); await p.reload(); await p.waitForFunction(() => window.__t && __t.S().trSel); await w(p, 200); ok("fechou no meio da aula: volta na parte 3", await S(p, `S.mapa['${SOC}'].aula.p===2`) && /Parte 3/.test(await p.textContent(".qbar"))); }
    if (i < N - 1) { await p.click(".au-pe .pri"); await w(p, 40); }
  }
  ok("questão da aula corrige", /letra C/.test(await p.textContent(".fb"))); await p.click("[data-act=au-fim]"); await w(p); ok("aula concluída marca a etapa", await S(p, `S.mapa['${SOC}'].etapas.texto===true`));
  await toca(p, "[data-act=vid-ok]"); await w(p); ok("primeira aula vista: a próxima é escolhida, etapa aberta", (await p.getAttribute(".vl.on", "data-v")) === VID[SOC].videos[1][0] && !(await S(p, `S.mapa['${SOC}'].etapas.video`)));
  await toca(p, "[data-act=vid-ok]"); await w(p); ok("viu todas: etapa de vídeo fecha", await S(p, `S.mapa['${SOC}'].etapas.video===true`));
  await toca(p, "[data-act=vid-ok]"); await w(p); ok("desmarcar guarda o momento com sinal negativo", await S(p, `Object.values(S.mapa['${SOC}'].vs).filter(x=>x<0).length===1`));

  /* ---------- 5. marca antiga de "assistido" ---------- */
  const ANT = "Revolução Francesa e Industrial";
  await p.evaluate(c => { __t.S().mapa[c] = { area: "Ciências Humanas", disciplina: "História", status: "Em estudo", etapas: { video: true }, vid: 1 }; }, ANT); await conteudo(p, ANT);
  const et = p.locator(".etapa[data-k=video]", { hasText: "Assistir à videoaula" }); ok("assistido no formato antigo continua concluído", /feita/.test(await et.getAttribute("class")) && /Etapa concluída/.test(await et.textContent()) && await S(p, `S.mapa['${ANT}'].etapas.video===true`));
  await toca(p, `.vl[data-v="${VID[ANT].videos[1][0]}"]`); await w(p); ok("tocar na lista troca o vídeo, sem desfazer a marca", (await p.getAttribute(".vid iframe", "src")).includes(VID[ANT].videos[1][0]) && await S(p, `S.mapa['${ANT}'].etapas.video===true`));
  await abre(p, "#lk-video"); await p.fill("#lk-video", "https://youtu.be/dQw4w9WgXcQ"); await p.click("[data-act=lk][data-v=video]"); await w(p);
  ok("link próprio salvo depois de escolher uma aula vira a aula embutida", (await p.getAttribute(".vid iframe", "src")).includes("dQw4w9WgXcQ"));

  // escolha feita na versão antiga (número da aula): vale enquanto a aula ainda estiver na lista
  const an = Object.keys(VID).map(c => { const l = (VELHO[c] || {}).videos || [], i = l.findIndex((x, k) => k > 0 && VID[c].videos.some((v, j) => j > 0 && v[0] === x[0])); return i > 0 && [c, i, l[i][0]]; }).find(Boolean); if (!an) throw new Error("nenhum conteúdo serve para este teste");
  await p.evaluate(([c, i]) => { __t.S().mapa[c] = { status: "Em estudo", etapas: {}, vid: i }; }, an); await conteudo(p, an[0]); ok("2ª aula escolhida na versão antiga continua aberta", (await p.getAttribute(".vid iframe", "src")).includes(an[2]));

  /* ---------- 6. cópia em texto → aparelho vazio ---------- */
  await vai(p, "#dados"); await toca(p, "[data-act=backup]"); await w(p); const txt = await p.inputValue("#bk"), ls = await S(p, "S.listas"), mp = await S(p, "S.mapa");
  const restaura = async (q, t) => { await vai(q, "#dados"); await (await abre(q, "#rs")).fill(t); await q.click("[data-act=restaurar]"); await q.click("[data-act=restaurar]"); await w(q, 250); };
  const q = await abreApp("#dados"); ok("aparelho novo começa sem listas", await S(q, "Object.keys(S.listas).length===0")); await restaura(q, txt);
  ok("restaurar traz as listas de volta", JSON.stringify(await S(q, "S.listas")) === JSON.stringify(ls) && Object.keys(ls).length >= 2); ok("e as aulas assistidas", JSON.stringify(await S(q, "S.mapa")) === JSON.stringify(mp));
  await q.evaluate(() => __t.flush()); await w(q, 200); await q.reload(); await q.waitForFunction(() => window.__t && Object.keys(__t.S().listas).length > 0); ok("continua depois de reabrir", JSON.stringify(await S(q, "S.listas")) === JSON.stringify(ls));

  // fechou logo depois de acertar, antes do avanço automático: dá para seguir
  const u = await abreApp("#trilha"); await u.evaluate(() => { __t.S().lsSel = "soma"; lsFaz("soma", 0, "novos"); }); await w(u, 150); const cu = await certa(u); await u.evaluate(t => { lsConfere(t); __t.flush(); }, cu); await u.reload(); await u.waitForFunction(() => window.__t && __t.S().lsAt); await vai(u, "#lista");
  if (await S(u, "S.lsAt.i===0")) await u.locator("[data-act=ls-prox]").click(); await w(u); ok("reabriu depois de um acerto: segue para a próxima", await S(u, "S.lsAt.i===1&&S.lsAt.res[0].ok"));

  /* ---------- 7. computador: teclado ---------- */
  const c = await abreApp("#trilha", { width: 1200, height: 800 }), tec = async t => { for (const k of t.replace(/−/g, "-")) await c.keyboard.press(k); };
  await c.evaluate(() => { __t.S().lsSel = "soma"; lsFaz("soma", 0, "novos"); }); await w(c, 150); const r = await certa(c);
  await tec("7" + r); await c.keyboard.press("Backspace"); for (const _ of r) await c.keyboard.press("Backspace"); await tec(r); ok("números e Backspace escrevem a resposta", (await c.textContent("#ex-resp")).trim() === r);
  await c.keyboard.press("Enter"); await c.waitForFunction(() => __t.S().lsAt.i === 1); ok("Enter confere e a próxima conta vem", await S(c, "S.lsAt.res[0].ok"));
  await c.keyboard.press("Enter"); ok("Enter sem resposta avisa e não conta como erro", await S(c, "!S.lsAt.res[1]&&Object.keys(S.listas.soma.r[1]).length===1") && await c.locator("#ex-av").count() === 1);
  await tec("999"); await c.keyboard.press("Enter"); await w(c); ok("errou: Enter vai para a próxima", await S(c, "S.lsAt.res[1].ok===false&&S.lsAt.i===1")); await c.keyboard.press("Enter"); ok("avançou", await S(c, "S.lsAt.i===2"));
  await c.evaluate(() => { const k = Listas.cabeca("fracsoma").findIndex(x => x.t === "frac" && x.r[1] > 1); lsFaz("fracsoma", 0, "novos"); const a = __t.S().lsAt; a.fila = [k]; }); await vai(c, "#lista"); await tec(await certa(c)); await c.keyboard.press("Enter"); await c.waitForFunction(() => __t.S().lsAt.fim); ok("barra de fração pelo teclado", await S(c, "S.lsAt.res[0].ok"));
  // no treino, com o lembrete aberto, o Enter é da janela
  await c.evaluate(() => { const S = __t.S(); S.lsAt = null; S.trSel = "Triângulos"; location.hash = "#conteudo"; }); await w(c, 120); await toca(c, "[data-act=ex-item]"); await w(c); await c.locator("[data-act=ex-bloco]").first().click(); await w(c);
  await c.evaluate(() => { const x = __t.S().exAt, ex = x.l[x.k]; exConfere(ex.t === "alt" ? String((ex.c + 1) % ex.alts.length) : "987654"); }); await w(c); const k0 = await S(c, "S.exAt.k");
  await c.locator("#app .fb [data-act=lg]").first().click(); await w(c); await c.keyboard.press("Enter"); await w(c);
  ok("treino: Enter com o lembrete aberto fecha a janela e não pula o exercício", await S(c, "S.exAt.k") === k0 && await c.locator("dialog[open]").count() === 0);

  /* ---------- 8. quem só fez listas também ganha cópia antes de restaurar ---------- */
  const d = await abreApp("#dados"); await d.evaluate(() => { Listas.anotar(__t.S().listas, "eq", 0, true, 1797000000000); }); await restaura(d, txt);
  const cps = await d.evaluate(() => new Promise(res => { const r = indexedDB.open("enem-questoes", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("copias"); g.onsuccess = () => res(g.result || []); }; }));
  ok("restaurar guarda antes uma cópia do que havia nas listas", cps.some(x => x.dados && x.dados.listas && x.dados.listas.eq));

  /* ---------- 9. terminou a lista 1: a 2 abre com contas novas ---------- */
  const e = await abreApp("#trilha"), conta = async () => (await e.textContent(".ex-p")).trim(), igualTxt = (a, b) => a.replace(/\s/g, "") === b.replace(/\s/g, "");
  const resolve = (q, n, err) => q.evaluate(([n, err]) => { for (let i = 0; i < n; i++) { const a = __t.S().lsAt, x = Listas.cabeca(a.id, a.v)[a.fila[a.i]]; lsConfere(i === err ? "987654" : Exercicios.resposta(x)); lsProximo(); } }, [n, err]);
  await e.evaluate(() => { for (const id of ["soma", "sub"]) for (let k = 0; k < (id === "soma" ? 80 : 100); k++) Listas.anotar(__t.S().listas, id, k, id === "soma" || k !== 7, 1797000000000 + k); });
  await vai(e, "#listas", { lsSel: "soma" }); ok("lista incompleta não oferece a próxima", await e.locator("[data-act=ls-nova]").count() === 0);
  await e.click('[data-act=ls-faz][data-v="4"]'); await resolve(e, 20, 3); await e.click("[data-act=ls-sair]"); await w(e);
  ok("lista 1 completa oferece a 2", /Abrir a lista 2/.test(await e.textContent("[data-act=ls-nova]"))); await larg(e, "lista completa");
  e.recusa = true; await e.click("[data-act=ls-nova]"); await w(e); ok("com 1 errada, pergunta antes; Cancelar fica na lista 1", e.avisos.length === 1 && /1 errada/.test(e.avisos[0]) && await S(e, "S.listas.soma.v===1"));
  e.recusa = false; await e.click('[data-act=ls-faz][data-v="4"][data-t=errados]'); await resolve(e, 1); await e.click("[data-act=ls-sair]"); await w(e);
  const um = JSON.stringify(await S(e, "S.listas.soma.r[1]")); await e.click("[data-act=ls-nova]"); await w(e);
  ok("sem erradas, abre a 2 direto, zerada, com a 1 guardada", e.avisos.length === 1 && await S(e, "S.listas.soma.v===2&&Listas.resumo(S.listas,'soma',100).feitos===0") && JSON.stringify(await S(e, "S.listas.soma.r[1]")) === um && /Lista 2/.test(await e.textContent("#app")));
  await larg(e, "lista 2"); await e.click('[data-act=ls-faz][data-v="0"]'); await w(e); const l1 = L.cabeca("soma").map(x => x.p), l2 = L.cabeca("soma", 2).map(x => x.p);
  ok("a conta na tela é a da lista 2, que não estava na 1", igualTxt(await conta(), l2[0]) && !l1.includes(l2[0]));
  await digita(e); await e.waitForFunction(() => __t.S().lsAt.i === 1); await e.evaluate(() => __t.flush()); await w(e, 200); await e.reload(); await e.waitForFunction(() => window.__t && __t.S().lsAt); await w(e, 200);
  ok("fechou no meio da lista 2: volta na mesma conta", e.url().endsWith("#lista") && await S(e, "S.lsAt.v===2&&S.lsAt.i===1&&S.lsAt.res[0].ok") && igualTxt(await conta(), l2[1]) && JSON.stringify(await S(e, "S.listas.soma.r[1]")) === um);
  // outro aparelho já está na 3: a sincronização muda a volta no meio da rodada
  await e.evaluate(() => { const S = __t.S(); S.listas = Listas.mesclar(S.listas, { soma: { v: 3, r: {}, s: [] } }); render(); }); await w(e);
  ok("volta mudou no meio: a conta na tela continua a mesma", igualTxt(await conta(), l2[1])); await digita(e); await e.waitForFunction(() => __t.S().lsAt.i === 2);
  ok("e a resposta entra na lista 2", await S(e, "S.listas.soma.v===3&&Object.keys(S.listas.soma.r[2]).length===2&&!Object.keys(S.listas.soma.r[3]||{}).length"));
  await resolve(e, 18, 5); ok("resultado da rodada é o da lista 2", /19 de 20/.test(await e.textContent("h2")) && await S(e, "S.listas.soma.s.at(-1).v===2"));
  const refaz = e.locator("[data-act=ls-faz][data-t=errados]"); if (await refaz.count()) { await refaz.click(); await w(e); }
  ok("volta mudou no meio: Refazer a errada, no resultado, abre a errada", await S(e, "!S.lsAt.fim&&S.lsAt.fila.length===1"));
  await vai(e, "#listas", { lsSel: "sub", lsAt: null }); await e.click("[data-act=ls-nova]"); await w(e); ok("com errada, aceitar abre a 2 e a errada fica na 1", e.avisos.length === 2 && await S(e, "S.listas.sub.v===2&&S.listas.sub.r[1][7][0]===0&&Object.keys(S.listas.sub.r[1]).length===100"));
  await vai(e, "#lista", { lsAt: { id: "div", ps: 0, tipo: "novos", fila: [0, 1, 2], i: 0, res: [], resp: "", seg: 0, t0: Date.now() } });
  ok("rodada salva sem o número da lista abre", igualTxt(await conta(), L.cabeca("div")[0].p)); await digita(e); ok("e grava na lista atual", await S(e, "S.listas.div.r[1][0][0]===1"));

  /* ---------- 10. Natureza no papel ---------- */
  const n = await abreApp("#trilha"), ORG = "papel:Química orgânica (funções, reações, hidrocarbonetos)", CIN = "Cinemática (MRU, MRUV)", titulos = q => q.locator("#app .etapa .et-t").allTextContents();
  await n.click("[data-act=tr-area][data-v=CN]"); await w(n); ok("na Natureza o atalho abre as listas no papel", await n.getAttribute("[data-act=ls-ir]", "data-v") === "papel"); await larg(n, "Trilha, Natureza");
  await n.click("[data-act=ls-ir]"); await w(n); const tn = await titulos(n);
  ok("abre em No papel, com Natureza primeiro e as 49 listas: " + tn.slice(0, 4), await n.getAttribute("[data-act=ls-aba][data-v=papel]", "aria-selected") === "true" && ["Física", "Química", "Biologia"].every(d => tn.slice(0, 3).some(x => x.includes(d))) && await n.locator("[data-act=ls-sel]").count() === 49); await larg(n, "Listas, Natureza");
  const nNat = await n.evaluate(() => [...document.querySelectorAll("#app .etapa")].filter(d => /Física|Química|Biologia/.test(d.querySelector(".et-t").textContent)).reduce((t, d) => t + d.querySelectorAll("[data-act=ls-sel]").length, 0)); ok("21 no papel em Natureza: " + nNat, nNat === 21);
  await toca(n, `[data-act=ls-sel][data-v="${ORG}"]`); await w(n); await n.click('[data-act=ls-faz][data-v="0"]'); await w(n); await larg(n, "Química orgânica");
  const org = L.papel(ORG.slice(6), itens(ORG.slice(6))); await n.click(`[data-act=ls-alt][data-v="${(org[0].c + 1) % org[0].alts.length}"]`); await w(n);
  ok("alternativa errada mostra a certa e a resolução", await n.locator(".fb.bad").count() === 1 && await n.locator(".ex-alt.ok").count() === 1); await larg(n, "Química orgânica corrigida"); await n.click("[data-act=ls-prox]"); await n.click(`[data-act=ls-alt][data-v="${org[1].c}"]`); await w(n);
  ok("alternativa certa conta", await S(n, `S.lsAt.res[1].ok&&Listas.resumo(S.listas,'${ORG}',50).ok===1`)); await n.click("[data-act=ls-sair]"); await w(n);
  await conteudo(n, CIN); await toca(n, `[data-act=ls-sel][data-v="papel:${CIN}"]`); await w(n); ok("dentro do conteúdo também abre a lista", n.url().endsWith("#listas") && /Cinemática/.test(await n.textContent("h2")));
  await n.click('[data-act=ls-faz][data-v="0"]'); await w(n); const kv = L.papel(CIN, itens(CIN)).findIndex(x => x.vis && x.vis.length && x.t !== "alt"); await n.evaluate(k => { __t.S().lsAt.fila = [k]; render(); lsConfere("987654"); }, kv); await w(n);
  ok("resolução com desenho aparece", await n.locator(".fb .vis svg").count() >= 1); await larg(n, "Cinemática com desenho"); await n.click("[data-act=ls-prox]"); await n.click("[data-act=ls-sair]");
  const largas = await n.evaluate(cs => { const S = __t.S(), o = []; for (const c of cs) { S.lsSel = "papel:" + c; render(); document.querySelectorAll("details").forEach(d => { d.open = true; }); if (document.documentElement.scrollWidth > innerWidth || document.querySelectorAll(".ls-en li").length !== 50) o.push(c); } return o; }, Object.keys(HAB).filter(c => HAB[c].some(h => h.g)));
  ok("as 49 no papel, abertas de uma vez, cabem em 360px " + largas, !largas.length);
  await vai(n, "#trilha"); await n.click("[data-act=tr-area][data-v=MT]"); await n.click("[data-act=ls-ir]"); await n.click("[data-act=ls-aba][data-v=papel]"); await w(n); ok("com Matemática escolhida, a Natureza vem depois", !/Física|Química|Biologia/.test((await titulos(n))[0]) && (await titulos(n)).some(x => /Biologia/.test(x)));

  clearTimeout(vigia); await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.log("FALHA parou no meio: " + e.message.slice(0, 600)); process.exit(1); });
