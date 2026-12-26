// Navegador: a Trilha no notebook (a partir de 1000 px): abas na lateral, colunas, questão com o texto parado e atalhos do teclado.
// No fim confere que o celular (e 999 px) continua como era. Rodar de apps/enem/: node fonte/teste_notebook.cjs
// (Playwright do Node; dados fictícios; nada é salvo no disco; sai com 1 se algo falhar)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const { servidor, relatorio } = require(path.join(__dirname, "../../../shared/testes/apoio-navegador.js"));
const SEED = fs.readFileSync(path.join(__dirname, "teste_seed.json"), "utf8"), AULAS = require("./dados/aulas.json"), HAB = require("./dados/habilidades.json");
const Q24 = require("../packs/enem-2024.json").questoes;
const R = relatorio(), ok = (n, c) => R.ok(!!c, n);
const TELAS = ["hoje", "trilha", "revisao", "inicio", "desempenho", "dados", "listas", "redacao", "conteudo", "aula", "questao", "cartoes"], SESSAO = ["aula", "questao", "cartoes"];
const AULA = Object.keys(AULAS)[0], CARDS = Object.keys(HAB).find(c => HAB[c].slice(0, 4).filter(h => h.v).length === 4);
// questões de 2024 sem figura: a de texto mais longo, uma curta e mais duas para ter para onde ir
const semFig = Q24.filter(x => !(x.imagens || []).length && !x.lingua && x.textoBase && !x.anulada).sort((a, b) => b.textoBase.length - a.textoBase.length);
const LONGA = semFig[0].id, CURTA = semFig[semFig.length - 1].id, IDS = [LONGA, CURTA, semFig[1].id, semFig[2].id];

(async () => {
  const { srv, base } = await servidor(), b = await chromium.launch();
  const vigia = setTimeout(() => { console.log("FALHA passou de 60 segundos"); process.exit(1); }, 60000);
  const ctx = await b.newContext({ viewport: { width: 1366, height: 625 }, serviceWorkers: "block" });
  await ctx.route(/youtube|ytimg|github|google/, r => r.abort());
  await ctx.addInitScript("window.__SEED_TESTE=" + SEED + ";try{localStorage.setItem('quem','adm')}catch(e){}");
  const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300))); p.on("dialog", d => d.accept());
  const w = ms => p.waitForTimeout(ms || 60), tecla = async k => { await p.keyboard.press(k); await w(40); };
  const vai = async (h, antes) => { await p.evaluate(([h, a]) => { if (a) Object.assign(__t.S(), a); if (location.hash === h) render(); else location.hash = h; }, ["#" + h, antes]); await p.waitForFunction(h => document.body.dataset.tela === h, h); await w(80); };
  const tamanho = async (l, a) => { await p.setViewportSize({ width: l, height: a }); await w(120); };
  const ses = f => p.evaluate(`(s=>${f})(__t.ses())`), CS = f => p.evaluate(`(c=>${f})(__t.CS())`);
  const abreQ = async (ids, tipo) => { await p.evaluate(([ids, t]) => iniciar(t || "treino", ids), [ids, tipo]); await p.waitForFunction(() => document.body.dataset.tela === "questao"); await w(80); };
  const cx = sel => p.locator(sel).first().evaluate(e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; });

  // barra lateral: esquerda, altura toda, todas as abas à vista e tocáveis, e nada do conteúdo embaixo dela
  const barra = () => p.evaluate(() => { const n = document.querySelector("#nav"), r = n.getBoundingClientRect(), app = document.querySelector("#app").getBoundingClientRect(), as = [...n.querySelectorAll("a")];
    const vista = a => { const q = a.getBoundingClientRect(), x = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return q.top >= 0 && q.bottom <= innerHeight && q.left >= 0 && q.right <= r.right + 1 && a.contains(x); };
    const embaixo = [...document.querySelectorAll("#app *, header *")].filter(e => { if (n.contains(e)) return false; const q = e.getBoundingClientRect(); return q.width && q.height && q.left < r.right - 1; }).length;
    return { esq: r.left === 0 && r.top === 0 && Math.abs(r.height - innerHeight) < 1 && r.width < 200, livre: app.left >= r.right && !embaixo, n: as.length, vistas: as.filter(vista).length }; });
  const telas = async nome => { const larg = [], lado = [], cob = [], abas = [];
    for (const t of TELAS) {
      if (t === "questao") await abreQ(IDS); else if (t === "cartoes") { await p.evaluate(c => abreCards([0, 1, 2, 3].map(i => ({ k: "h", c, i }))), CARDS); await p.waitForFunction(() => document.body.dataset.tela === "cartoes"); }
      else await vai(t, { trSel: AULA });
      if (t === "aula") await p.waitForSelector("#app .au-pe"); await p.evaluate(() => scrollTo(0, 0));
      const s = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); if (s[0] > s[1]) larg.push(`${t} (${s})`);
      if (SESSAO.includes(t)) continue; const n = await barra(); if (!n.esq) lado.push(t); if (!n.livre) cob.push(t); if (n.n < 5 || n.vistas !== n.n) abas.push(`${t} (${n.vistas}/${n.n})`); }
    ok(`${nome}: ${TELAS.length} telas sem rolagem horizontal ${larg}`, !larg.length); ok(`${nome}: barra de abas na esquerda, com a altura da janela ${lado}`, !lado.length);
    ok(`${nome}: a barra não cobre o conteúdo nem o topo ${cob}`, !cob.length); ok(`${nome}: todas as abas à vista e tocáveis ${abas}`, !abas.length); };
  // colunas da questão: o texto à esquerda das alternativas, começando na mesma altura
  const duas = () => p.evaluate(() => { const t = document.querySelector(".q-2 .q-tx"), a = document.querySelector("#app .alts"); if (!t) return false; const x = t.getBoundingClientRect(), y = a.getBoundingClientRect(), z = a.closest(".q").getBoundingClientRect(); return x.right <= y.left && Math.abs(x.top - z.top) < 2 && y.width > 250; });
  // texto inteiro dentro da janela e abaixo da faixa do topo
  const textoNaTela = () => p.evaluate(() => { const t = document.querySelector(".q-tx").getBoundingClientRect(), q = document.querySelector(".qbar").getBoundingClientRect(); return t.height > 40 && t.top >= Math.max(0, q.bottom) - 1 && t.bottom <= innerHeight + 1; });

  const sobra = () => p.evaluate(() => { const t = document.querySelector(".q-tx").getBoundingClientRect(), q = document.querySelector(".qbar").getBoundingClientRect(); return `(texto de ${Math.round(t.top)} a ${Math.round(t.bottom)}; faixa até ${Math.round(q.bottom)}; janela ${innerHeight})`; });

  /* ---------- 1. Hoje ---------- */
  await p.goto(base + "apps/enem/#hoje"); await p.waitForFunction(() => window.__t && document.querySelector("#app .col2")); await w(300);
  const hoje = () => p.evaluate(() => { const c = [...document.querySelector("#app .col2").children].map(e => e.getBoundingClientRect()), bt = [...document.querySelectorAll("#app button.pri")].find(e => /^\s*Começar/.test(e.textContent)), r = bt && bt.getBoundingClientRect();
    return { col: c.length === 2 && c[0].right <= c[1].left && Math.abs(c[0].top - c[1].top) < 2 && c[1].width > 250, y: scrollY, bt: !!r && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && bt.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)), r: r && [r.top, r.bottom].map(Math.round) }; });
  let h = await hoje(); ok("Hoje em 1366x625: duas colunas", h.col); ok(`Hoje em 1366x625: Começar inteiro na tela sem rolar (${h.r} de 625)`, h.bt && h.y === 0);

  /* ---------- 2. questão em duas colunas ---------- */
  await vai("inicio"); await p.waitForSelector('[data-act=ofi-baixa][data-v="2024"]', { state: "attached" });
  await p.evaluate(() => document.querySelector('[data-act=ofi-baixa][data-v="2024"]').click()); await p.waitForSelector('[data-act=ofi-dia][data-v="2024-1"]', { state: "attached", timeout: 20000 }); await w(150);
  ok("ENEM 2024 baixado", await p.evaluate(() => __t.idx()) >= 180);
  // abre a prova do Dia 1 com a página no fim: a questão precisa abrir no topo
  const y0 = await p.evaluate(() => { const d = document.querySelector('.etapa[data-k=provas]'); if (!d.open) d.querySelector("summary").click(); scrollTo(0, 1e6); const y = scrollY; document.querySelector('[data-act=ofi-dia][data-v="2024-1"]').click(); return y; });
  await p.waitForFunction(() => document.body.dataset.tela === "questao"); await w(200);
  const alt = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); ok(`questão abre no topo mesmo começando do fim da página (estava em ${y0}; a questão rola ${alt})`, y0 > 100 && alt > 100 && await p.evaluate(() => scrollY) === 0);
  ok("questão com texto-base: texto à esquerda das alternativas", await duas()); ok("e o texto começa na tela, abaixo da faixa do topo", await textoNaTela());
  await p.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2)); await w(); ok("rolou metade da página: o texto continua inteiro na tela", await p.evaluate(() => scrollY) > 100 && await textoNaTela());
  await p.evaluate(() => scrollTo(0, 1e6)); await w(); ok("rolou a página até o fim: o texto continua inteiro na tela, sem linhas atrás da faixa do topo " + await sobra(), await p.evaluate(() => scrollY) > 100 && await textoNaTela());
  // texto longo: rola sozinho e não volta ao começo ao marcar
  await abreQ(IDS); const rola = await p.evaluate(() => { const t = document.querySelector(".q-tx"); return t.scrollHeight - t.clientHeight; }); ok(`texto longo rola sozinho dentro da coluna (${rola} px)`, rola > 80 && await textoNaTela());
  const mouse = await cx(".q-tx"); await p.mouse.move(mouse.l + 60, mouse.t + 100); await p.mouse.wheel(0, 70); await p.waitForFunction(() => document.querySelector(".q-tx").scrollTop > 40); await w(150);
  const pos = () => p.evaluate(() => document.querySelector(".q-tx").scrollTop), t1 = await pos();
  await p.click('#app [data-act=pick][data-v="B"]'); await w(); ok(`marcar com o mouse não devolve o texto ao começo (${t1} -> ${await pos()})`, await ses("s.resp[s.ids[0]].alt") === "B" && t1 > 40 && Math.abs(await pos() - t1) < 2);
  await tecla("c"); ok("nem marcar pelo teclado", await ses("s.resp[s.ids[0]].alt") === "C" && Math.abs(await pos() - t1) < 2);
  await tecla("2"); ok("nem confirmar a certeza", await ses("s.resp[s.ids[0]].conf") === "duvida" && Math.abs(await pos() - t1) < 2);
  await p.evaluate(() => scrollTo(0, 1e6)); await w(); ok("com a resposta aberta e a página no fim, o texto longo continua inteiro na tela " + await sobra(), await p.evaluate(() => scrollY) > 0 && await textoNaTela());
  await tecla("Enter"); ok("a questão seguinte abre no topo, com o texto dela no começo", await ses("s.i") === 1 && await p.evaluate(() => scrollY) === 0 && await pos() === 0);
  // sem texto-base: a prova de 2024 não tem nenhuma, então esvazia o texto de uma na memória
  await p.evaluate(id => { const x = __t.q(id); x.__tb = x.textoBase; x.textoBase = ""; render(); }, CURTA);
  const uma = await p.evaluate(() => { const a = document.querySelector("#app .alts").getBoundingClientRect(), t = document.querySelector(".q-tx").getBoundingClientRect(), m = document.querySelector("#app").getBoundingClientRect(); return !document.querySelector(".q-2") && t.bottom <= a.top && a.width > m.width * .85 && m.width <= 862; });
  ok("questão sem texto-base fica em uma coluna", uma); await p.evaluate(id => { const x = __t.q(id); x.textoBase = x.__tb; delete x.__tb; render(); }, CURTA); ok("e volta às duas colunas com texto", await duas());

  /* ---------- 3. teclado na questão ---------- */
  await abreQ(IDS); ok("os atalhos estão escritos na tela", await p.locator("#app .tecs").isVisible());
  await tecla("Enter"); await tecla("1"); ok("Enter e certeza antes de marcar não fazem nada", await ses("s.i===0&&!(s.resp[s.ids[0]]||{}).alt&&!(s.resp[s.ids[0]]||{}).conf"));
  const marc = []; for (const k of "abcde") { await tecla(k); marc.push(await ses("(s.resp[s.ids[0]]||{}).alt")); } ok("A a E marcam a alternativa (" + marc.join("") + ")", marc.join("") === "ABCDE");
  await tecla("Enter"); ok("Enter com a alternativa marcada mas sem a certeza não passa", await ses("s.i===0&&!s.resp[s.ids[0]].conf")); await tecla("Control+a"); ok("Ctrl+A não marca", await ses("s.resp[s.ids[0]].alt") === "E");
  await tecla("1"); ok("1 é confiante, e a resposta aparece", await ses("s.resp[s.ids[0]].conf") === "confiante" && await p.locator("#app .fb").isVisible());
  await tecla("a"); ok("respondida, as letras não trocam mais", await ses("s.resp[s.ids[0]].alt") === "E");
  const antes = await ses("JSON.stringify([s.i,s.resp,s.flag])"); await p.click("#nota"); await p.keyboard.type("abcde 123 f"); await p.keyboard.press("Enter"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowLeft"); await w();
  ok("escrever na anotação (letras, números, Enter e setas) não mexe na questão", await ses("JSON.stringify([s.i,s.resp,s.flag])") === antes && await p.inputValue("#nota") === "abcde 123 f\n"); await p.evaluate(() => document.activeElement.blur());
  await tecla("Enter"); ok("Enter vai para a próxima depois de respondida", await ses("s.i") === 1); ok("e a anotação ficou salva", await p.evaluate(id => __t.S().nota[id], LONGA) === "abcde 123 f");
  await tecla("b"); await tecla("2"); const c2 = await ses("s.resp[s.ids[1]].conf"); await tecla("Enter"); await tecla("D"); await tecla("3"); ok("2 é dúvida e 3 é chutei; letra maiúscula também marca", c2 === "duvida" && await ses("s.resp[s.ids[2]].conf==='chutei'&&s.resp[s.ids[2]].alt==='D'"));
  await tecla("ArrowLeft"); const i1 = await ses("s.i"); await tecla("ArrowRight"); ok("as setas mudam de questão", i1 === 1 && await ses("s.i") === 2);

  /* ---------- 4. teclado nos cards de memória ---------- */
  await p.evaluate(c => abreCards([0, 1, 2, 3].map(i => ({ k: "h", c, i }))), CARDS); await p.waitForFunction(() => document.body.dataset.tela === "cartoes"); await w();
  const regs = () => p.evaluate(c => { const o = ((__t.S().mapa[c] || {}).hab) || {}; return Object.values(o).reduce((n, h) => n + (h.reg || []).length, 0); }, CARDS), est = async () => [await CS("c.i"), await CS("c.ok"), await CS("c.ver"), await regs()].join();
  await tecla("1"); await tecla("2"); ok("1 e 2 antes de mostrar não respondem nada", await est() === "0,0,false,0");
  await tecla("Enter"); ok("Enter mostra a resposta", await est() === "0,0,true,0"); await tecla("1"); ok("1 conta como lembrei e grava", await est() === "1,1,false,1");
  await tecla("Enter"); await tecla("2"); ok("2 conta como não lembrei e grava", await est() === "2,1,false,2");
  // tecla segurada: o segundo down vem com repeat
  await p.keyboard.down("1"); await p.click("[data-act=card-ver]"); await p.keyboard.down("1"); await w(); ok("1 segurado não responde o card", await est() === "2,1,true,2"); await p.keyboard.up("1");
  await p.keyboard.down("Enter"); await p.click("[data-act=card-r][data-v='1']"); await p.keyboard.down("Enter"); await w(); ok("Enter segurado não mostra o card seguinte", await est() === "3,2,false,3"); await p.keyboard.up("Enter");
  // os cards dentro do conteúdo usam outra tela, com as mesmas teclas
  await p.evaluate(c => { __t.S().trSel = c; exCards(c); }, CARDS); await w(100); const ex = () => p.evaluate(() => { const a = __t.S().exAt; return [a.modo, a.k, a.ok, !!a.ver].join(); }), e0 = await ex(); await tecla("1"); const e1 = await ex(); await tecla("Enter"); const e2 = await ex(); await tecla("1"); const e3 = await ex(); await tecla("Enter"); await tecla("2"); const e4 = await ex();
  ok(`cards dentro do conteúdo: as mesmas teclas (${[e1, e2, e3, e4].join(" ")})`, e0 === "cards,0,0,false" && e1 === e0 && e2 === "cards,0,0,true" && e3 === "cards,1,1,false" && e4 === "cards,2,1,false");

  /* ---------- 5. teclado na aula ---------- */
  await vai("aula", { trSel: AULA }); await p.waitForSelector("#app .au-pe"); const N = await p.locator("#app .au-nav button").count(), parte = () => p.evaluate(() => [...document.querySelectorAll("#app .au-nav button")].findIndex(x => x.classList.contains("aq")));
  await tecla("ArrowLeft"); const a0 = await parte(); await p.evaluate(() => scrollTo(0, 1e6)); await tecla("ArrowRight"); const a1 = await parte(), ay = await p.evaluate(() => scrollY); await tecla("ArrowRight"); const a2 = await parte(); await tecla("ArrowLeft"); const a3 = await parte();
  ok(`aula: → avança e abre no topo, ← volta (${[a0, a1, a2, a3]})`, a0 === 0 && a1 === 1 && ay === 0 && a2 === 2 && a3 === 1);
  for (let i = 1; i < N - 1; i++) await tecla("ArrowRight"); const fim = await parte(); await tecla("ArrowRight"); await tecla("ArrowRight");
  ok(`→ na última parte (${fim + 1} de ${N}) não conclui a aula`, N > 2 && fim === N - 1 && await parte() === N - 1 && await p.evaluate(() => location.hash) === "#aula" && await p.evaluate(c => !((__t.S().mapa[c] || {}).etapas || {}).texto, AULA) && await p.locator("[data-act=au-fim]").count() === 1);

  /* ---------- 6. todas as telas nos três tamanhos ---------- */
  await telas("1366x625");
  for (const [l, a] of [[1280, 585], [1000, 700]]) { await tamanho(l, a); await telas(`${l}x${a}`); await vai("hoje"); h = await hoje(); ok(`${l}x${a}: Hoje em duas colunas`, h.col); await abreQ(IDS); ok(`${l}x${a}: questão com o texto à esquerda, na tela`, await duas() && await textoNaTela()); }

  /* ---------- 7. celular e 999 px: nada mudou ---------- */
  for (const [l, a] of [[390, 844], [999, 700]]) { const n = `${l}x${a}`; await tamanho(l, a); await vai("hoje");
    const r = await cx("#nav"), c = await p.evaluate(() => { const x = [...document.querySelector("#app .col2").children].map(e => e.getBoundingClientRect()); return x[1].top >= x[0].bottom - 1 && Math.abs(x[0].left - x[1].left) < 1; });
    ok(`${n}: barra de abas continua embaixo (${Math.round(r.t)} a ${Math.round(r.b)})`, r.b <= a + 1 && r.b > a - 40 && r.t > a - 140 && r.w > r.h); ok(`${n}: Hoje em uma coluna`, c); await R.semRolagem(p, `${n}: Hoje`);
    await abreQ(IDS); const q = await p.evaluate(() => { const t = document.querySelector(".q-tx"), x = t.getBoundingClientRect(), y = document.querySelector("#app .enun").getBoundingClientRect(), e = getComputedStyle(t); return { uma: x.bottom <= y.top + 1 && Math.abs(x.left - y.left) < 2, solto: e.position === "static" && t.scrollHeight <= t.clientHeight + 1 }; });
    ok(`${n}: questão em uma coluna, com o texto inteiro acima do enunciado`, q.uma && q.solto); ok(`${n}: dica do teclado escondida`, await p.locator("#app .tecs").count() > 0 && !await p.locator("#app .tecs").first().isVisible()); await R.semRolagem(p, `${n}: questão`); }

  clearTimeout(vigia); await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.log("FALHA " + (e.stack || e)); process.exit(1); });
