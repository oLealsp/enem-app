// Navegador: telas em etapas que abrem e fecham (Conteúdo, Trilha, Listas, Hoje, Questões e Dados), em tela de celular.
// Rodar de apps/enem/: node fonte/teste_telas.cjs   (Playwright do Node; dados fictícios; nada é salvo no disco; sai com 1 se algo falhar)
const { chromium } = require("playwright");
const path = require("path");
const { servidor, relatorio } = require(path.join(__dirname, "../../../shared/testes/apoio-navegador.js"));
const HAB = require("./dados/habilidades.json"), VID = require("./dados/videos.json"), ORDEM = require("./dados/trilha-ordem.json").areas, AULAS = require("./dados/aulas.json");
const TODOS = Object.values(ORDEM).flatMap(d => Object.values(d)).flat().map(x => x[0]);
const R = relatorio(), ok = (n, c) => R.ok(!!c, n), LONGO = "Resumo fictício de teste, escrito só para passar do mínimo de letras. ".repeat(4);

(async () => {
  const { srv, base } = await servidor(), U = base + "apps/enem/", b = await chromium.launch();
  const vigia = setTimeout(() => { console.log("FALHA passou de 1 minuto"); process.exit(1); }, 60000);
  const abreApp = async hash => {   // cada contexto é um aparelho novo, sem nenhum dado
    const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: "block", acceptDownloads: true });
    await ctx.route(/youtube|github|google/, r => r.abort()); await ctx.addInitScript(() => { try { localStorage.setItem("quem", "adm"); } catch (e) {} });
    const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300))); p.on("dialog", d => d.accept());
    await p.goto(U + hash); await pronto(p); return p;
  };
  const w = (p, ms) => p.waitForTimeout(ms || 60), pronto = async p => { await p.waitForFunction(() => window.__t && document.querySelector("#app").children.length); await w(p, 250); };
  const S = (p, f) => p.evaluate(`(()=>{const S=__t.S();return ${f}})()`), larg = (p, n) => R.semRolagem(p, n), render = p => p.evaluate(() => { render(); });
  const vai = async (p, h, antes) => { await p.evaluate(([h, a]) => { if (a) Object.assign(__t.S(), a); if (location.hash === h) render(); else location.hash = h; }, [h, antes]); await w(p, 120); };
  // conteúdo novo: progresso zerado (m = progresso fictício dele) e nada lembrado sobre o que estava aberto
  const conteudo = async (p, c, m) => { await p.evaluate(([c, m]) => { const S = __t.S(); ABRE = {}; if (m) S.mapa[c] = m; else delete S.mapa[c]; S.volta = []; }, [c, m]); await vai(p, "#conteudo", { trSel: c }); await p.evaluate(() => scrollTo(0, 0)); };
  const abertas = p => p.evaluate(() => [...document.querySelectorAll("#app .etapa[data-k][open]")].map(d => d.dataset.k).join()), et = k => `#app .etapa[data-k="${k}"]`;
  const titulo = (p, k) => p.click(et(k) + " > summary"), sec = (p, k) => p.click(`#app details.sec[data-k="${k}"] > summary`), aberto = (p, sel) => p.locator(sel).first().evaluate(d => d.open);
  // o título está na tela de verdade: dentro da janela, acima da barra de abas e sem nada por cima
  const naTela = (p, k) => p.locator(et(k) + " > summary").evaluate(s => { const r = s.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom < innerHeight && s.contains(x); });
  let p = await abreApp("#trilha");

  /* ---------- 1. os 129 conteúdos desenham, com uma etapa só aberta, e cabem em 360 px ---------- */
  await vai(p, "#conteudo", { trSel: TODOS[0] });
  const g = await p.evaluate(cs => { const S = __t.S(), o = { uma: [], larg: [], num: [], junk: [], perdeu: [], li: [] }, area = document.querySelector("#app"), cabe = () => document.documentElement.scrollWidth <= innerWidth;
    for (const c of cs) { S.mapa = {}; S.trSel = c; ABRE = {}; render(); const e = etapas(c), es = [...area.querySelectorAll(".etapa[data-k]")], ab = es.filter(d => d.open);
      if (ab.length !== 1 || ab[0].dataset.k !== e.prox || !ab[0].classList.contains("vez")) o.uma.push(c); if (!cabe()) o.larg.push(c + " (fechado)");
      const ks = es.map(d => d.dataset.k).filter(k => k !== "antes" && k !== "extras"), ns = e.req.map(k => area.querySelector(`.etapa[data-k=${k}] .tr-num`).textContent); if (ks.join() !== e.req.concat("fim").join() || ns.join() !== e.req.map((_, i) => i + 1).join()) o.num.push(c);
      if (/undefined|NaN|\[object|\*\*|\[\[/.test(area.textContent)) o.junk.push(c);
      area.querySelectorAll("details").forEach(d => { d.open = true; }); if (!cabe()) o.larg.push(c + " (tudo aberto)");
      // o que a etapa da vez pede para tocar: "Já li" leva para a seguinte, visível
      if (e.req.includes("texto")) { for (const k of e.req) { if (k === "texto") break; (mexe(c).etapas ??= {})[k] = true; } ABRE = {}; render(); const bt = area.querySelector(".etapa.vez [data-act=et][data-v=texto]"); bt.scrollIntoView({ block: "center" }); bt.click();
        const v = area.querySelector(".etapa.vez"), s = v.querySelector("summary"), r = s.getBoundingClientRect(), x = document.elementFromPoint(180, r.top + r.height / 2), ab2 = [...area.querySelectorAll(".etapa[data-k][open]")]; if (ab2.length !== 1 || ab2[0] !== v || v.dataset.k === "texto" || r.top < 0 || !s.contains(x)) o.li.push(c); } }
    S.mapa = {}; ABRE = {}; return o; }, TODOS);
  ok(TODOS.length + " conteúdos: ao entrar, só a etapa da vez aberta " + g.uma, TODOS.length === 129 && !g.uma.length); ok("etapas numeradas na ordem da matéria, com Finalizar no fim " + g.num, !g.num.length);
  ok("nenhum texto quebrado na tela " + g.junk, !g.junk.length); ok("cabem em 360 px, fechados e com tudo aberto " + g.larg, !g.larg.length); ok("em todos, Já li fecha o texto e abre a próxima, visível " + g.li, !g.li.length);
  const comTexto = TODOS.filter(c => !ORDEM["Matemática"]["Matemática básica"].some(x => x[0] === c));   // Matemática básica é só treino
  const txt = await p.evaluate(cs => { const o = []; for (const c of cs) { const d = document.createElement("div"); d.innerHTML = txtPartes(c); const t = [...d.querySelectorAll(".txt-c > details")]; if (d.querySelector(".txt-c").textContent.length < 800 || t.some(x => !x.querySelector("summary").textContent.trim() || x.textContent.trim() === x.querySelector("summary").textContent.trim())) o.push(c); } return o; }, comTexto);
  ok(comTexto.length + " com texto-base: toda parte tem título e conteúdo " + txt, !txt.length);

  /* ---------- 2. Já li, abrir e fechar, reabrir ---------- */
  const BIO = "Ecologia (cadeias, ciclos, impactos)";
  await conteudo(p, BIO); ok("Biologia começa no texto", await abertas(p) === "texto");
  await p.click(et("texto") + " [data-act=tx-tudo]"); ok("Abrir o texto todo abre todas as partes", await p.evaluate(() => [...document.querySelectorAll(".vez .txt-c > details")].every(d => d.open)) && /Fechar as partes/.test(await p.textContent(".vez [data-act=tx-tudo]")));
  await render(p); ok("as partes seguem abertas depois de a tela redesenhar", await p.evaluate(() => [...document.querySelectorAll(".vez .txt-c > details")].every(d => d.open)));
  ok("e o botão continua dizendo Fechar as partes", /Fechar as partes/.test(await p.textContent(".vez [data-act=tx-tudo]")));
  await p.click(et("texto") + " [data-act=et]"); await w(p); ok("Já li: texto fecha com ✓ e o vídeo abre", await abertas(p) === "video" && /feita/.test(await p.getAttribute(et("texto"), "class")) && (await p.textContent(et("texto") + " .tr-num")) === "✓" && await S(p, `S.mapa[${JSON.stringify(BIO)}].etapas.texto===true`));
  ok("a próxima etapa aparece na tela", await naTela(p, "video"));
  await titulo(p, "q"); await titulo(p, "video"); ok("abrir uma e fechar outra vale na hora", await abertas(p) === "q"); await render(p); ok("e continua assim depois de a tela redesenhar", await abertas(p) === "q");
  await vai(p, "#trilha"); await vai(p, "#conteudo"); ok("e depois de sair e voltar", await abertas(p) === "q");
  await titulo(p, "texto"); await p.click(et("texto") + " [data-act=et]"); await w(p); ok("tocar em Lido reabre a etapa: volta a ser a da vez", await abertas(p) === "texto" && /vez/.test(await p.getAttribute(et("texto"), "class")) && await S(p, `S.mapa[${JSON.stringify(BIO)}].etapas.texto===false`));
  ok("etapa reaberta aparece na tela", await naTela(p, "texto"));
  await conteudo(p, BIO); await sec(p, "op"); const st0 = []; let rolou = 0;
  for (let i = 0; i < 5; i++) { const v = await p.locator("[data-act=tr-st]").isVisible(); if (!v) { st0.push(await S(p, `(S.mapa[${JSON.stringify(BIO)}]||{}).status`)); await sec(p, "op"); } const y0 = await p.evaluate(() => scrollY); await p.evaluate(() => document.querySelector("[data-act=tr-st]").click()); await w(p, 30); if (await p.evaluate(() => scrollY) !== y0) rolou++; }
  ok("mudar o status não fecha Opções (fechou em: " + st0 + ") nem rola a tela", !st0.length && !rolou); ok("o status dá a volta completa", await S(p, `S.mapa[${JSON.stringify(BIO)}].status==='Não iniciado'`));

  /* ---------- 3. mexer dentro de uma etapa não fecha a etapa ---------- */
  const semAula = Object.values(ORDEM["Ciências Humanas"]).flat().map(x => x[0]).filter(c => !AULAS[c] && VID[c] && VID[c].videos.length > 1);   // Humanas ainda sem aula completa; de preferência, com questão de exemplo
  const HUM = await p.evaluate(l => l.find(c => questoesDe(c).length) || l[0], semAula); if (!HUM) throw new Error("todo conteúdo de Humanas já tem aula: troque o conteúdo das partes 3 e 4");
  const J = JSON.stringify(HUM);
  await conteudo(p, HUM); ok("Humanas começa no vídeo", await abertas(p) === "video");
  await titulo(p, "antes"); await p.click(et("antes") + " [data-act=sab] >> nth=1"); await w(p); ok("marcar um ponto do roteiro salva e deixa a etapa aberta", await aberto(p, et("antes")) && await S(p, `S.mapa[${J}].sab[1]>0`) && await p.locator(et("antes") + " [data-act=sab]").nth(1).isChecked());
  await p.click(et("antes") + " [data-act=sab] >> nth=1"); await w(p); ok("desmarcar também", await aberto(p, et("antes")) && await S(p, `S.mapa[${J}].sab[1]<0`)); await titulo(p, "antes");
  await sec(p, "vl"); const v2 = VID[HUM].videos[1][0]; await p.click(`.vl[data-v="${v2}"]`); await w(p); ok("escolher outro vídeo mantém a etapa e a lista abertas", await aberto(p, et("video")) && await aberto(p, "details.sec[data-k=vl]") && (await p.getAttribute(".vid iframe", "src")).includes(v2) && await S(p, `S.mapa[${J}].va===${JSON.stringify(v2)}`));
  await p.click("[data-act=vid-ok]"); await w(p); ok("uma aula vista não fecha a etapa enquanto faltam outras", await abertas(p) === "video" && await S(p, `S.mapa[${J}].vs[${JSON.stringify(v2)}]>0`));
  await p.click(et("video") + " [data-act=et]"); await w(p); ok("Já sei: conclui o vídeo e abre o texto, na tela", await abertas(p) === "texto" && await naTela(p, "texto")); await p.click(et("texto") + " [data-act=et]"); await w(p);
  ok("depois do texto vem o resumo", await abertas(p) === "resumo" && await naTela(p, "resumo"));
  await p.fill("#rs-t", "rascunho de teste"); await sec(p, "pq"); await p.fill("#pq-q", "Pergunta de teste?"); await p.fill("#pq-a", "Resposta de teste"); await p.click("[data-act=pq-add]"); await w(p);
  ok("adicionar pergunta salva, mantém a etapa e as perguntas abertas", await abertas(p) === "resumo" && await aberto(p, "details.sec[data-k=pq]") && await S(p, `S.mapa[${J}].perg.length===1`) && await p.locator(".pq").isVisible());
  ok("e não apaga o que estava digitado no resumo", await p.inputValue("#rs-t") === "rascunho de teste"); await titulo(p, "resumo"); await titulo(p, "resumo"); ok("nem fechar e abrir a etapa", await p.inputValue("#rs-t") === "rascunho de teste");
  await w(p, 600); await p.evaluate(() => __t.flush()); await w(p, 250); await p.reload(); await pronto(p); ok("fechou o app: o rascunho volta, na etapa certa", p.url().endsWith("#conteudo") && await abertas(p) === "resumo" && await p.inputValue("#rs-t") === "rascunho de teste" && /rascunho guardado/.test(await p.textContent(et("resumo"))));
  await p.click("[data-act=rs]"); await w(p); ok("resumo curto é salvo e a etapa segue aberta", await abertas(p) === "resumo" && await S(p, `S.mapa[${J}].resumo==='rascunho de teste'`));
  await p.fill("#rs-t", LONGO); await p.click("[data-act=rs]"); await w(p); ok("resumo completo fecha a etapa e abre as questões", await abertas(p) === "q" && await naTela(p, "q") && await S(p, `S.mapa[${J}].resumo.length>150`));
  await titulo(p, "extras"); const ks = await p.locator(et("extras") + " details.sec").evaluateAll(l => l.map(d => d.dataset.k)); ok("Extras de Humanas guarda os cards de memória: " + ks, ks.includes("cards"));
  await conteudo(p, "Triângulos"); await titulo(p, "extras"); const kt = await p.locator(et("extras") + " > .et-c > details.sec").evaluateAll(l => l.map(d => d.dataset.k)); ok("Extras de Matemática guarda listas e material de apoio: " + kt, ["ls", "apoio"].every(k => kt.includes(k)));
  await sec(p, "apoio"); await p.click(et("extras") + " [data-act=et][data-v=texto]"); await w(p); ok("marcar o texto do apoio não fecha os Extras", await aberto(p, et("extras")) && await aberto(p, "details.sec[data-k=apoio]") && await S(p, "S.mapa['Triângulos'].etapas.texto===true"));

  /* ---------- 3a. rascunho do resumo: fechar o app logo depois de digitar não perde nada ---------- */
  const guardado = (pg, k) => pg.evaluate(k => new Promise(ok => { const r = indexedDB.open("enem-questoes", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get(k); g.onsuccess = () => { r.result.close(); ok(g.result); }; }; }), k);
  const RASC = "Ideia 1: causa. Ideia 2: consequência, até a última letra."; await conteudo(p, HUM, { status: "Em estudo", etapas: { video: true, texto: true } }); await w(p, 700); await p.evaluate(() => __t.flush()); await w(p, 100);   // nada esperando para salvar
  const tecla = await p.evaluate(([c, t]) => new Promise(ok => { const el = document.querySelector("#rs-t"); for (let i = 1; i <= t.length; i++) { el.value = t.slice(0, i); el.dispatchEvent(new Event("input", { bubbles: true })); } dispatchEvent(new Event("pagehide"));
    const r = indexedDB.open("enem-questoes", 1); r.onsuccess = () => { const g = r.result.transaction("kv").objectStore("kv").get("estado"); g.onsuccess = () => { r.result.close(); ok(((g.result || {}).rasc || {})[c]); }; }; }), [HUM, RASC]);
  ok("digitou e o app fechou na mesma hora: o rascunho inteiro já está guardado (" + tecla + ")", tecla === RASC);
  for (const [nome, evento, mais] of [["digitou, saiu (pagehide) e reabriu", true, " Mais uma."], ["digitou e recarregou direto", false, " E outra."]]) {   // a gravação precisa terminar mesmo com a página indo embora
    await w(p, 800); await p.evaluate(() => __t.flush()); await w(p, 150); await p.click("#rs-t"); await p.keyboard.press("Control+End"); const era = await p.inputValue("#rs-t"); await p.keyboard.type(mais); if (evento) await p.evaluate(() => { dispatchEvent(new Event("pagehide")); }); await p.reload(); await pronto(p);
    const volta = await p.inputValue("#rs-t"); ok(nome + ": o rascunho volta inteiro, na etapa Resumo (" + volta.slice(-22) + ")", volta === era + mais && await abertas(p) === "resumo" && await S(p, `!S.mapa[${J}].resumo`)); }
  await p.evaluate(() => { delete __t.S().rasc; });

  /* ---------- 3b. fotos do caderno: a etapa Resumo conclui, mas continua aberta para a segunda página ---------- */
  const foto = { name: "pagina.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64") }, nf = n => p.waitForFunction(([c, n]) => (__t.S().mapa[c].fotos || []).length === n, [HUM, n]);
  await conteudo(p, HUM, { status: "Em estudo", etapas: { video: true, texto: true } }); ok("com vídeo e texto feitos, o Resumo é a etapa da vez", await abertas(p) === "resumo");
  await p.setInputFiles("#ft-in", foto); await nf(1); await w(p); ok("a 1ª foto conclui o Resumo, que continua aberto", await aberto(p, et("resumo")) && /feita/.test(await p.getAttribute(et("resumo"), "class")) && await p.locator("label[for=ft-in]").isVisible() && /outra página/.test(await p.textContent("label[for=ft-in]")));
  await p.setInputFiles("#ft-in", foto); await nf(2); await w(p); await render(p); ok("a 2ª foto entra, e o Resumo segue aberto", await p.locator(et("resumo") + " img[data-foto]").count() === 2 && await aberto(p, et("resumo")));
  await sec(p, "pq"); await p.fill("#pq-q", "Da margem?"); await p.fill("#pq-a", "Sim"); await p.click("[data-act=pq-add]"); await w(p); ok("dá para anotar a pergunta da margem logo depois", await aberto(p, et("resumo")) && await S(p, `S.mapa[${J}].perg.length===1`));
  for (let i = 2; i; i--) { await p.click("[data-act=foto-rm] >> nth=0"); await p.click("[data-act=foto-rm] >> nth=0"); await nf(i - 1); } await w(p); ok("sem fotos, o Resumo volta a ser a etapa da vez", await abertas(p) === "resumo" && /vez/.test(await p.getAttribute(et("resumo"), "class")));

  /* ---------- 3c. aula completa ---------- */
  await vai(p, "#conteudo", { mapa: {} }); const au = await p.evaluate(async AULAS => { const S = __t.S(), o = [], A = document.querySelector("#app");   // todas as aulas, parte por parte, com tudo aberto
    for (const c in AULAS) { S.mapa = {}; S.trSel = c; ABRE = {}; location.hash = "#conteudo"; render(); const bt = A.querySelector("[data-act=aula]"); if (!bt || bt.textContent !== "Começar a aula" || !A.querySelector("details[data-k=rsm] .txt-c")) { o.push(c + ": entrada"); continue; }
      S.mapa[c] = { status: "Em estudo", etapas: {}, aula: { p: 0 } }; location.hash = "#aula"; await new Promise(r => setTimeout(r, 30));
      for (let i = 0; i < AULAS[c].partes.length; i++) { S.mapa[c].aula.p = i; render(); A.querySelectorAll("[data-act=au-abre]").forEach((_, k) => { A.querySelectorAll("[data-act=au-abre]")[k].click(); }); const n = A.querySelectorAll("[data-act=au-esc]").length; if (A.querySelector("[data-act=au-alt]")) A.querySelector("[data-act=au-alt]").click();
        for (let k = 0; k < Math.max(n, 1); k++) { if (n) A.querySelectorAll("[data-act=au-esc]")[k].click(); if (document.documentElement.scrollWidth > innerWidth) o.push(`${c}, parte ${i + 1}: largura`); }
        if (!new RegExp(`Parte ${i + 1} de ${AULAS[c].partes.length}`).test(A.textContent) || /undefined|NaN|\[object|\*\*|\[\[/.test(A.textContent)) o.push(`${c}, parte ${i + 1}: texto`); } }
    S.mapa = {}; return o; }, AULAS); ok(Object.keys(AULAS).length + " aulas: todas as partes abrem e cabem em 360 px " + au, !au.length);
  const esc = a => a.partes.map((x, i) => x.b.some(y => y[0] === "escolha") ? i : -1).filter(i => i >= 0), AU = Object.keys(AULAS).sort((x, y) => esc(AULAS[y]).length - esc(AULAS[x]).length)[0], JA = JSON.stringify(AU), NP = AULAS[AU].partes.length, [e1, e2] = esc(AULAS[AU]);   // a aula com mais blocos de escolha
  const px0 = await p.evaluate(c => etapas(c).req, AU), antesT = Object.fromEntries(px0.slice(0, px0.indexOf("texto")).map(k => [k, true]));
  await conteudo(p, AU, { status: "Em estudo", etapas: antesT }); ok("com aula: a etapa da vez é Fazer a aula, com o resumo fechado", await abertas(p) === "texto" && /Fazer a aula/.test(await p.textContent(et("texto"))) && !(await aberto(p, "details[data-k=rsm]")));
  await sec(p, "rsm"); ok("Resumo para revisar mostra o texto", await p.locator("details[data-k=rsm] .txt-c").isVisible()); await p.click("[data-act=aula]"); await w(p); const aba = () => p.locator("[data-act=au-esc]").evaluateAll(l => l.findIndex(x => x.getAttribute("aria-pressed") === "true")), abas = {};
  for (let i = 0; i < NP; i++) { if (!(new RegExp(`Parte ${i + 1} de ${NP}`)).test(await p.textContent(".qbar"))) { ok("aula na parte " + (i + 1), false); break; }
    if ([e1, e2].includes(i)) { abas[i] = await aba(); await p.click('[data-act=au-esc][data-v="1"]'); abas[i + "b"] = await aba(); } if (i < NP - 1) { await p.click(".au-pe .pri"); await w(p, 30); } }
  ok(`parte nova começa na primeira aba da escolha, mesmo depois de tocar na segunda em outra parte (partes ${[e1, e2].map(x => x + 1)})`, e2 > e1 && abas[e1] === 0 && abas[e1 + "b"] === 1 && abas[e2] === 0 && abas[e2 + "b"] === 1);
  await p.click(`.au-nav [data-act=au-ir][data-v="${e1}"]`); await w(p); ok("voltar pela barra de partes também abre na primeira aba", await aba() === 0 && await S(p, `S.mapa[${JA}].aula.mx===${NP - 1}`)); await render(p); ok("e a tela redesenhar não troca a aba", await aba() === 0);
  await p.click('[data-act=au-esc][data-v="1"]'); await p.evaluate(() => __t.flush()); await w(p, 200); await p.reload(); await pronto(p); ok("fechou na aula: volta na mesma parte e na mesma aba", await S(p, `S.mapa[${JA}].aula.p===${e1}`) && p.url().endsWith("#aula") && await aba() === 1);
  await p.click(`.au-nav [data-act=au-ir][data-v="${NP - 1}"]`); await p.click("[data-act=au-fim]"); await w(p); const prox = px0[px0.indexOf("texto") + 1]; ok("Terminei a aula: etapa feita e a próxima aberta", p.url().endsWith("#conteudo") && await abertas(p) === prox && /feita/.test(await p.getAttribute(et("texto"), "class")) && await S(p, `S.mapa[${JA}].etapas.texto===true`));
  // antes de existir aula, a pessoa já tinha lido o texto
  await conteudo(p, AU, { status: "Em estudo", etapas: Object.assign({ texto: true }, antesT) }); ok("texto lido antes de existir aula: a etapa continua feita", await abertas(p) === prox && /feita/.test(await p.getAttribute(et("texto"), "class")));
  await titulo(p, "texto"); ok("e a aula fica à mão, para rever", /Rever a aula/.test(await p.textContent("[data-act=aula]")) && await p.locator("[data-act=aula]").isVisible()); await p.click("[data-act=aula]"); await w(p); await p.click(".au-pe .pri"); await w(p); await p.click("[data-act=au-sair]"); await w(p); ok("abrir a aula e sair no meio não desfaz a etapa", await S(p, `S.mapa[${JA}].etapas.texto===true&&S.mapa[${JA}].aula.p===1`) && /feita/.test(await p.getAttribute(et("texto"), "class")));
  await conteudo(p, AU, { status: "Estudado", fim: "2099-01-01", etapas: { texto: true, video: true }, resumo: LONGO }); ok("finalizado antes de existir aula continua finalizado", await abertas(p) === "" && /Finalizado em/.test(await p.textContent(et("fim"))) && await S(p, `S.mapa[${JA}].status==='Estudado'`));

  /* ---------- 4. finalizar, finalizado e revisão vencida ---------- */
  const pronta = { status: "Em estudo", etapas: { video: true, texto: true }, resumo: LONGO };
  await conteudo(p, HUM, pronta); ok("faltando questões, Finalizar está desligada e diz o que falta", await abertas(p) === "q" && await p.locator("[data-act=cont-fim]").isDisabled() && /Falta: questões/.test(await p.textContent(et("fim"))));
  if (await p.locator("[data-act=cont-q]").count()) { await p.click("[data-act=cont-q]"); await w(p); const nq = await p.evaluate(() => __t.ses().ids.length); for (let i = 0; i < nq; i++) { await p.click(`[data-act=pick][data-v=${await p.evaluate(() => __t.q(__t.ses().ids[__t.ses().i]).gabarito)}]`); await p.click("[data-act=conf][data-v=confiante]"); if (i < nq - 1) await p.click("[data-act=next]"); }
    await p.click("[data-act=encerrar]"); await w(p); await p.click("[data-act=res-cont]"); await w(p, 120); } else { await p.click("[data-act=et][data-v=qfora]"); await w(p); }
  ok("tudo feito: só Finalizar fica aberta, liberada", await abertas(p) === "fim" && await p.locator("[data-act=cont-fim]").isEnabled() && /Tudo pronto/.test(await p.textContent(et("fim"))));
  await p.click("[data-act=cont-fim]"); await w(p); ok("finalizar marca Estudado, com a data, e fecha as etapas", await S(p, `S.mapa[${J}].status==='Estudado'&&!!S.mapa[${J}].fim`) && await abertas(p) === "" && /Finalizado em/.test(await p.textContent(et("fim")))); await larg(p, "conteúdo finalizado");
  ok("finalizado hoje não mostra o cartão de revisão", await p.locator("[data-act=revc-ok]").count() === 0); await titulo(p, "fim"); ok("Finalizar aberta mostra a próxima revisão", /Próxima revisão/.test(await p.textContent(et("fim"))));
  await titulo(p, "texto"); await render(p); ok("dá para reler o texto de um finalizado", await aberto(p, et("texto")) && await p.locator(et("texto") + " .txt-c").isVisible());
  await conteudo(p, HUM, Object.assign({}, pronta, { status: "Estudado", fim: "2026-01-05", perg: [{ id: "q1", q: "P?", a: "R", b: 0, due: "2026-01-06", ult: 1 }] }));
  ok("revisão vencida: cartão com os botões de revisar", /Revisão 1 de 3/.test(await p.textContent("#app .card.go")) && await p.locator("[data-act=revc-ok]").isVisible() && await p.locator(".card.go [data-act=cards]").isVisible() && await p.locator("[data-act=sab]").first().isVisible()); await larg(p, "revisão vencida");
  await sec(p, "rvr"); ok("o resumo da pessoa abre para conferir", /Resumo fictício/.test(await p.textContent("details.sec[data-k=rvr] .txt-c"))); await p.click(".card.go [data-act=sab] >> nth=0"); await w(p); ok("marcar o que lembrou não fecha o resumo", await aberto(p, "details.sec[data-k=rvr]"));
  await p.click("[data-act=revc-ok]"); await w(p); ok("Revisão feita conta e o cartão some", await S(p, `S.mapa[${J}].revs===1&&S.mapa[${J}].status==='Em revisão'`) && await p.locator("[data-act=revc-ok]").count() === 0);

  /* ---------- 5. Trilha: todo conteúdo aparece uma vez só, com o número certo ---------- */
  const trilha = async (nome, mapa) => { await vai(p, "#trilha", { mapa, tent: [] }); const r = await p.evaluate(() => { const o = { ruim: [], n: 0, secs: 0 }, t = arvore(), S = __t.S(), q = s => [...document.querySelectorAll(s)], F = ["Estudado", "Em revisão", "Consolidado"];
      for (const A of q("[data-act=tr-area]").map(x => x.dataset.v)) { document.querySelector(`[data-act=tr-area][data-v="${A}"]`).click(); const ds = q("[data-act=tr-disc]").map(x => x.dataset.v);
        for (const d of ds.length ? ds : Object.keys(t[A])) { const bt = document.querySelector(`[data-act=tr-disc][data-v="${d}"]`); if (bt) bt.click(); const l = t[A][d], rs = q(".tr-lista [data-act=cont]"), vs = rs.map(x => x.dataset.v), st = c => (S.mapa[c] || {}).status || "Não iniciado"; o.n += vs.length;
          if ([...vs].sort().join("|") !== [...l].sort().join("|")) o.ruim.push(d + ": lista");
          for (const x of rs) { const c = x.dataset.v, f = F.includes(st(c)), n = x.querySelector(".tr-num").textContent, s = x.closest("details"); if (n !== (f ? "✓" : String(l.indexOf(c) + 1))) o.ruim.push(c + ": número " + n); if (!!(s && s.dataset.k === "fz") !== f) o.ruim.push(c + ": lugar"); if (s && s.dataset.k === "dep" && st(c) !== "Não iniciado") o.ruim.push(c + ": começado escondido"); }
          for (const s of q(".tr-lista > details")) { o.secs++; if (s.open) o.ruim.push(d + ": já aberta"); if (+s.querySelector("summary .mut").textContent !== s.querySelectorAll("[data-act=cont]").length) o.ruim.push(d + ": conta de " + s.dataset.k); }
          if (document.documentElement.scrollWidth > innerWidth) o.ruim.push(d + ": largura"); } } return o; });
    ok(`Trilha, ${nome}: ${r.n} conteúdos, cada um uma vez, no lugar e com o número certo ` + r.ruim.slice(0, 5), r.n === 129 && !r.ruim.length); return r.secs; };
  await trilha("sem nada feito", {}); const misto = {}; TODOS.forEach((c, i) => { if (i % 3 === 0) misto[c] = { status: ["Estudado", "Em revisão", "Consolidado"][i % 9 / 3], fim: "2026-12-01" }; else if (i % 7 === 0) misto[c] = { status: "Em estudo", etapas: { texto: true } }; });
  ok("há partes fechadas para conferir", await trilha("com finalizados e começados no meio", misto) > 10); await trilha("com tudo finalizado", Object.fromEntries(TODOS.map(c => [c, { status: "Consolidado", fim: "2026-01-01", revs: 3 }])));
  await vai(p, "#trilha", { mapa: {}, trArea: "CH" }); await sec(p, "dep"); const ult = p.locator(".tr-lista details[data-k=dep] [data-act=cont]").last(), nu = await ult.getAttribute("data-v"); await render(p); ok("Depois destes fica aberta ao redesenhar", await ult.isVisible()); await ult.click(); await w(p); ok("e o conteúdo abre dali", p.url().endsWith("#conteudo") && (await p.textContent("h2")).trim() === nu);
  await vai(p, "#trilha"); await sec(p, "lac"); await p.fill("#lc-t", "Dúvida de teste"); await p.click("[data-act=lac-add]"); await w(p); ok("anotar dúvida mantém Lacunas aberta e mostra a dúvida", await aberto(p, "details[data-k=lac]") && /Dúvida de teste/.test(await p.textContent("details[data-k=lac]"))); await p.click("[data-act=lac-ok]"); await w(p); ok("resolver tira da lista", await S(p, "S.lac[0].status==='Resolvida'") && await aberto(p, "details[data-k=lac]"));
  await sec(p, "dia"); await p.fill("#rg-t", "Estudo de teste"); await p.fill("#rg-m", "20"); await p.click("[data-act=reg]"); await w(p); ok("registrar no diário mantém o Diário aberto", await aberto(p, "details[data-k=dia]") && await S(p, "S.estudo.some(x=>x.titulo==='Estudo de teste'&&x.min===20)"));

  /* ---------- 6. Listas em grupos ---------- */
  await vai(p, "#listas", { lsSel: "", lsAba: "cabeca", trArea: "MT" }); const lst = () => p.evaluate(() => { const v = [...document.querySelectorAll("#app [data-act=ls-sel]")].map(x => x.dataset.v); return { v, unicas: new Set(v).size, grupos: document.querySelectorAll("#app .etapa").length, ab: document.querySelectorAll("#app .etapa[open]").length }; });
  const lc = await lst(), idsC = await p.evaluate(() => Listas.CABECA.map(x => x.id)); ok("de cabeça: 4 grupos, um aberto, cada lista uma vez", lc.grupos === 4 && lc.ab === 1 && lc.v.length === lc.unicas && [...lc.v].sort().join() === idsC.sort().join());
  await p.click("[data-act=ls-aba][data-v=papel]"); await w(p); const lp = await lst(), comG = Object.keys(HAB).filter(c => HAB[c].some(h => h.g)).map(c => "papel:" + c); ok("no papel: por disciplina, um grupo aberto, cada lista uma vez (" + lp.v.length + ")", lp.ab === 1 && lp.v.length === lp.unicas && [...lp.v].sort().join() === comG.sort().join());
  await p.evaluate(() => { document.querySelectorAll("details").forEach(d => { d.open = true; }); }); await larg(p, "listas no papel, abertas");
  await p.evaluate(() => { for (let k = 0; k < 20; k++) Listas.anotar(__t.S().listas, "soma", k, true, 1797000000000 + k); }); await vai(p, "#listas", { lsSel: "soma" }); ok("dentro da lista: o passo 2 é o da vez, com o 1 feito", await abertas(p) === "p1" && /feita/.test(await p.getAttribute(et("p0"), "class")) && await p.locator("#app .etapa").count() === 5);

  /* ---------- 7. Hoje ---------- */
  await vai(p, "#hoje", { mapa: {}, foco: null }); await p.click("[data-act=ea-area][data-v=MT]"); await w(p); ok("Trocar conteúdo vem fechado", !(await p.locator("#ea-c").isVisible())); await sec(p, "tc"); await p.selectOption("#ea-c", "Probabilidade"); await w(p);
  ok("trocar o conteúdo vale e a escolha continua à vista", /Probabilidade/.test(await p.textContent(".card.go h2")) && await p.locator("#ea-c").isVisible() && await p.inputValue("#ea-c") === "Probabilidade"); await larg(p, "Hoje"); await sec(p, "tc"); await p.click("[data-act=ea-ir]"); await w(p, 150);
  ok("Começar usa o conteúdo escolhido, mesmo com o seletor fechado", await S(p, "S.foco&&S.foco.rot==='Probabilidade'") && p.url().endsWith("#conteudo") && /Probabilidade/.test(await p.textContent("h2")));

  /* ---------- 8. Questões ---------- */
  const q = await abreApp("#inicio"), sub = k => q.textContent(et(k) + " > summary .tr-sub"); await w(q, 200);
  ok("sem provas no aparelho, abre em Provas oficiais", await abertas(q) === "provas" && await q.locator("[data-act=ofi-baixa]").first().isVisible()); const na = await q.locator("[data-act=ofi-baixa]").count(); ok("5 provas recentes à vista e as outras em Provas mais antigas: " + na, na === 17 && await q.locator("[data-act=ofi-baixa]").evaluateAll(l => l.filter(x => !x.closest("details.sec")).length) === 5); await larg(q, "Questões");
  await titulo(q, "treinar"); await q.click(et("treinar") + " [data-act=area][data-v=MT]"); await w(q); ok("a área muda a conta e a etapa segue aberta", /^6 questões/.test(await sub("treinar")) && await aberto(q, et("treinar")));
  await sec(q, "filtros"); await q.selectOption("#f-di", "Matemática"); await w(q); ok("escolher um filtro mantém Mais filtros aberto, com a conta", await q.locator("#f-as").isVisible() && /1/.test(await q.textContent("details[data-k=filtros] > summary .mut")));
  await q.selectOption("#f-as", "Probabilidade"); await w(q); ok("filtro por assunto", /^1 questão/.test(await sub("treinar")) && await q.locator("#f-q").isVisible()); await q.click("[data-act=dif][data-v=f]"); await q.click("[data-act=status][data-v=erradas]"); await w(q); ok("filtro sem nada: 0 questões e treino desligado, filtros ainda abertos", /^0 questões/.test(await sub("treinar")) && await q.locator("[data-act=treino]").isDisabled() && await q.locator("[data-act=status]").first().isVisible());
  await q.click("[data-act=limpar]"); await w(q); ok("Limpar filtros volta às 20 de exemplo", /^20 questões/.test(await sub("treinar"))); await q.click("[data-act=area][data-v=CH]"); await q.click("[data-act=treino]"); await w(q); ok("o treino começa com a área escolhida", q.url().endsWith("#questao") && await q.evaluate(() => __t.ses().tipo === "treino" && __t.ses().ids.every(i => __t.q(i).area === "CH"))); await q.click("[data-act=sair]"); await w(q);
  if (!(await aberto(q, et("simulado")))) await titulo(q, "simulado"); await q.click("[data-act=preset][data-v='45']"); await w(q); ok("escolher o tamanho mantém o Simulado aberto", await aberto(q, et("simulado")) && await q.inputValue("#c-n") === "45"); 
  // digitar e tocar uma vez só: o redesenho espera a pessoa sair do campo
  const dig = async (id, t) => { await q.click(id, { delay: 60 }); await q.keyboard.press("Control+A"); await q.keyboard.type(t); }, foco = () => q.evaluate(() => (document.activeElement || {}).id); await q.evaluate(() => { document.querySelector("#c-m")._mesmo = 1; });
  await dig("#c-n", "3"); await dig("#c-m", "2"); await w(q, 750); ok("passar de um campo para o outro não perde o foco nem o que foi digitado", await foco() === "c-m" && await q.inputValue("#c-n") === "3" && await q.inputValue("#c-m") === "2" && await q.evaluate(() => document.querySelector("#c-m")._mesmo === 1));
  await q.evaluate(() => document.activeElement.blur()); await w(q, 450); ok("saiu do campo: a duração se atualiza", /Duração: 6 min para 3/.test(await q.textContent(et("simulado"))));
  // a linha da duração muda na hora, sem esperar a pessoa sair do campo
  const dur = () => q.textContent("#c-dur"), marca = id => q.evaluate(id => { document.querySelector(id)._mesmo = 2; }, id), noCampo = id => q.evaluate(id => document.activeElement.id === id.slice(1) && document.activeElement._mesmo === 2, id);
  await q.evaluate(() => { __t.S().filtro.areas = []; render(); });   // sem filtro: as 20 de exemplo
  await marca("#c-n"); await dig("#c-n", "5"); await q.keyboard.press("Enter"); const d5 = await dur(); ok("digitou 5 e Enter: a duração muda na hora, com o foco no campo (" + d5 + ")", /^Duração: 10 min para 5 questões/.test(d5) && await noCampo("#c-n"));
  await marca("#c-m"); await dig("#c-m", "4"); await q.keyboard.press("Enter"); const dm = await dur(); ok("minutos por questão e Enter: também (" + dm + ")", /^Duração: 20 min para 5 questões/.test(dm) && await noCampo("#c-m"));
  await dig("#c-n", "50"); await q.keyboard.press("Enter"); const dt = await dur(), nq = await q.evaluate(() => +document.querySelector("#c-dur").dataset.n); ok("pediu mais do que há: a linha avisa (" + dt + ")", nq < 50 && dt.includes(`para ${nq} questões (só há ${nq} com esses filtros)`));
  await dig("#c-m", "2"); await dig("#c-n", "4"); await q.click("[data-act=simulado]", { delay: 60 }); await w(q);
  ok("digitou o número e tocou uma vez em Começar simulado: começa com 4", await q.evaluate(() => __t.ses() && __t.ses().tipo === "simulado" && __t.ses().ids.length === 4 && __t.ses().limite === 480000)); await w(q, 450); ok("e o redesenho atrasado não sai da questão", q.url().endsWith("#questao") && await q.locator(".qbar").isVisible());
  await vai(q, "#inicio"); ok("e aparece como em andamento", /Simulado em andamento/.test(await q.textContent("#app"))); await q.click("[data-act=descartar]"); await w(q);
  if (!(await aberto(q, et("treinar")))) await titulo(q, "treinar"); if (await q.locator("[data-act=limpar]").count()) await q.click("[data-act=limpar]"); await w(q); if (!(await aberto(q, "details[data-k=filtros]"))) await sec(q, "filtros"); await dig("#f-q", "urna"); await q.click("[data-act=treino]", { delay: 60 }); await w(q);
  ok("digitou na busca e tocou uma vez em Começar treino: começa com o que foi buscado", await q.evaluate(() => __t.ses() && __t.ses().tipo === "treino" && __t.ses().ids.length < 20 && __t.ses().ids.every(i => /urna/i.test(JSON.stringify(__t.q(i)))))); if (await q.locator("[data-act=sair]").count()) await q.click("[data-act=sair]"); await vai(q, "#inicio", {});
  await titulo(q, "num"); ok("Meus números abre", await q.locator(".kpis").isVisible());
  // baixar uma prova (fictícia) não pode tirar a pessoa da lista de provas: muita gente baixa várias seguidas
  const d = await abreApp("#hoje"); await d.context().route("**/packs/enem-2025.json", r => r.fulfill({ contentType: "application/json", body: JSON.stringify({ pacoteId: "enem-2025", versao: 1, nome: "Prova fictícia", questoes: Array.from({ length: 4 }, (_, i) => ({ id: "fic-" + i, ano: 2025, dia: 1 + i % 2, posicao: i + 1, area: "CH", assunto: "Era Vargas", fonte: "F" + i, textoBase: "Texto", enunciado: "Pergunta " + i + "?", alternativas: [..."ABCDE"].map(l => ({ letra: l, texto: "alt " + l })), gabarito: "A", anulada: false })) }) }));
  await vai(d, "#inicio"); await d.waitForSelector("[data-act=ofi-baixa][data-v='2025']"); await d.click("[data-act=ofi-baixa][data-v='2025']"); await d.waitForFunction(() => __t.S().packIds.length === 1); await w(d, 200);
  ok("prova baixada: aparecem Dia 1 e Dia 2", await d.locator("[data-act=ofi-dia]").count() === 2); ok("baixar uma prova deixa Provas oficiais aberta, para baixar a próxima (aberta: " + await abertas(d) + ")", await aberto(d, et("provas"))); if (!(await aberto(d, et("provas")))) await titulo(d, "provas"); await d.click("[data-act=ofi-dia][data-v='2025-1']"); await w(d); ok("Dia 1 abre a prova", await d.evaluate(() => __t.ses().tipo === "simulado" && __t.ses().ids.length === 2));

  /* ---------- 9. Dados ---------- */
  const D = await abreApp("#dados"); ok("Dados abre com tudo fechado", await abertas(D) === ""); await larg(D, "Dados");
  await titulo(D, "perfil"); await D.fill("#perfil", "Pessoa Teste"); await w(D); ok("perfil salva", await S(D, "S.perfil==='Pessoa Teste'")); const vib = await D.isChecked("#vibOn"); await D.click("#vibOn"); ok("vibração liga e desliga", await D.isChecked("#vibOn") !== vib && await D.evaluate(() => localStorage.getItem("atlas:vibrar")) !== null); await D.click("#vibOn");
  await D.evaluate(() => { const S = __t.S(); S.tent.push({ q: __t.LIST()[0].id, a: "A", ok: true, c: "confiante", ts: 1797000000000 }); S.mapa["Era Vargas"] = { status: "Em estudo", etapas: { video: true } }; });
  await titulo(D, "bk"); await D.click("[data-act=backup]"); await w(D); const bk = await D.inputValue("#bk"); ok("Gerar texto preenche o backup e deixa a etapa aberta", JSON.parse(bk).tipo === "progresso-enem" && JSON.parse(bk).tent.length === 1 && await aberto(D, et("bk")));
  const [dl] = await Promise.all([D.waitForEvent("download"), D.click("[data-act=baixabk]")]); ok("Baixar arquivo gera o arquivo", /^trilha-enem-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()));
  // zerar apaga só o que diz: a Trilha (status, resumos, fotos), o diário, as dúvidas, as listas e os rascunhos ficam
  await D.evaluate(t => { const S = __t.S(); S.mapa["Ditadura Militar"] = { status: "Estudado", fim: "2026-12-01", etapas: { texto: true, video: true }, resumo: t, fotos: [{ id: "f1", ts: 1 }], perg: [{ id: "q1", q: "P?", a: "R", b: 0, due: "2099-01-01", ult: 1 }], sab: { 0: 5 } };
    S.estudo.push({ ts: 1, data: "2026-12-01", titulo: "Estudo fictício", min: 20 }); S.lac.push({ duvida: "Dúvida fictícia", status: "Aberta" }); (S.rasc ??= {})["Clima, vegetação e relevo do Brasil"] = "rascunho"; Listas.anotar(S.listas, "soma", 0, true, 1797000000000); S.sims.push({ id: "s1", ts: 1, n: 1 }); S.nota["ex-mt-01"] = "nota"; S.fav["ex-mt-01"] = "2026-12-01";
    return new Promise(ok => { const r = indexedDB.open("enem-questoes", 1); r.onsuccess = () => { const x = r.result.transaction("kv", "readwrite"); x.objectStore("kv").put("data:image/png;base64,AA", "foto:f1"); x.oncomplete = () => { r.result.close(); ok(); }; }; }); }, LONGO);
  const fica = () => S(D, "JSON.stringify([S.mapa,S.estudo,S.lac,S.rasc,S.listas,S.perfil])"), antesZ = await fica(), txtZ = await D.textContent(et("zerar")); ok("Zerar diz o que apaga e o que fica", /Apaga respostas, revisões e simulados/.test(txtZ) && /A Trilha, os resumos, as fotos e os pacotes ficam/.test(txtZ));
  await titulo(D, "zerar"); await D.click("[data-act=zerar]"); await w(D); ok("zerar: o 1º toque pergunta, não apaga, e a etapa fica aberta", await aberto(D, et("zerar")) && await D.locator("[data-act=zerar]").isVisible() && /Toque de novo/.test(await D.textContent("[data-act=zerar]")) && await S(D, "S.tent.length===1"));
  await D.click("[data-act=zerar]"); await D.waitForFunction(() => __t.S().tent.length === 0); await w(D, 150); ok("zerar apaga respostas, simulados, favoritas e notas das questões", await S(D, "!S.tent.length&&!S.sims.length&&!Object.keys(S.rev).length&&!Object.keys(S.nota).length&&!Object.keys(S.fav).length"));
  ok("e mantém a Trilha: status, resumo, fotos, perguntas, diário, dúvidas, listas e rascunho", await fica() === antesZ && /Estudado.*Resumo fictício.*"f1"/.test(antesZ)); await w(D, 400); const dz = await guardado(D, "estado"); ok("também no que ficou salvo no aparelho, com a foto", JSON.stringify([dz.mapa, dz.estudo, dz.lac, dz.rasc, dz.listas, dz.perfil]) === antesZ && dz.tent.length === 0 && !!(await guardado(D, "foto:f1")));
  ok("o 2º toque zera e guarda uma cópia antes", await D.locator("[data-act=rest-copia]").count() >= 1);
  if (!(await aberto(D, et("bk")))) await titulo(D, "bk"); await D.fill("#rs", "{lixo"); await D.click("[data-act=restaurar]"); ok("backup inválido não altera nada", await S(D, "S.tent.length===0") && !/Toque de novo/.test(await D.textContent("[data-act=restaurar]")));
  await D.fill("#rs", bk); await D.click("[data-act=restaurar]"); await w(D); ok("restaurar: o 1º toque pergunta e a etapa fica aberta, com o texto colado", await aberto(D, et("bk")) && /Toque de novo/.test(await D.textContent("[data-act=restaurar]")) && await D.inputValue("#rs") === bk && await S(D, "S.tent.length===0"));
  await D.click("[data-act=restaurar]"); await D.waitForFunction(() => __t.S().tent.length === 1); ok("o 2º toque restaura", await S(D, "S.mapa['Era Vargas'].etapas.video===true&&S.perfil==='Pessoa Teste'"));
  await D.evaluate(() => { __t.S().tent = []; }); await w(D, 150); if (!(await aberto(D, et("copias")))) await titulo(D, "copias"); ok("as cópias têm botão de restaurar", await D.locator("[data-act=rest-copia]").first().isVisible()); await D.click("[data-act=rest-copia] >> nth=0"); await w(D, 200); ok("restaurar uma cópia deixa a etapa aberta", await aberto(D, et("copias")));
  for (const k of ["sync", "pac", "fila", "info"]) await titulo(D, k); await w(D, 100); ok("sincronização, pacotes, correções e aparelho abrem", await D.locator("#sy-tk").isVisible() && await D.locator("#pk").isVisible() && await D.locator("#d-est").isVisible()); await larg(D, "Dados, aberto");

  clearTimeout(vigia); await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.log("FALHA parou no meio: " + String(e.stack).slice(0, 900)); process.exit(1); });
