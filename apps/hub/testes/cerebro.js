// Início com o cérebro, no navegador (dados fictícios, 390x844 e 360x740): desenho, toque nas partes, sono anotado, importar,
// linhas do dia, Não estou bem, cochilos, ontem, "Do meu jeito", sem WebGL, arquivo lento ou que falha, e a cara de cada aviso no sw.js.
// Rodar na raiz do repositório: node apps/hub/testes/cerebro.js   (FOTO=pasta salva capturas)
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const { servidor, github, relatorio, TK, RAIZ } = require("../../../shared/testes/apoio-navegador.js");
const R = relatorio(), ok = R.ok.bind(R);
const HOJE = "2026-12-30", AGORA = new Date(HOJE + "T10:00:00-03:00");                  // quarta, 10h em São Paulo
const HUB = { v: 3, nome: "Teste", atualizado: 1, tasks: [{ id: "t1", t: "Tarefa fictícia", l: "hoje", a: "", done: false, doneAt: "", foco: true }],
  events: [{ id: "e1", t: "Compromisso fictício", d: HOJE, h: "15:00", e: "16:00", cat: "", r: "none", days: [], until: "", skip: [], note: "", place: "" }],
  habits: [{ id: "h1", n: "Hábito fictício", type: "bool", target: 1, fn: 7, fp: 7, c: "#2F7BEA", created: "2026-12-01", log: {} }] };
const TRILHA = { v: 1, em: 1, sims: 0, areas: { MT: { n: "Matemática", cf: 1, ct: 80 } }, disc: {}, ciclo: { a: "CN", n: "Química", c: "Estequiometria fictícia", et: "aula completa" },
  set: { MT: { pr: .4, cf: 32, ct: 80, an: 2, ult: HOJE }, LC: { pr: .2, cf: 8, ct: 40, an: 0, ult: HOJE }, CH: { pr: .3, cf: 15, ct: 50, an: 0, ult: "2026-12-10" }, CN: { pr: .25, cf: 15, ct: 60, an: 0, ult: HOJE }, RD: { pr: .1, cf: 1, ct: 10, an: 0, ult: "2026-12-28" } } };

(async () => {
  const { srv, base } = await servidor(), gh = github(), hub = base + "apps/hub/", b = await chromium.launch();
  const novo = async (o, br) => {
    const ctx = await (br || b).newContext(Object.assign({ viewport: { width: 390, height: 844 }, timezoneId: "America/Sao_Paulo", locale: "pt-BR", hasTouch: true, serviceWorkers: "block" }, o));
    await ctx.route("**/fonts.g*/**", r => r.abort()); await gh.rota(ctx);
    await ctx.addInitScript(([h, t]) => { sessionStorage.setItem("atlas:abriu", "1"); if (!localStorage.getItem("atlas:hub")) { localStorage.setItem("atlas:hub", h); localStorage.setItem("atlas:trilha:resumo", t); } }, [JSON.stringify(HUB), JSON.stringify(TRILHA)]);
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept()); await pg.clock.setFixedTime(AGORA); return { ctx, pg };
  };
  const estado = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")));
  const pronto = (pg, ms) => pg.waitForFunction(() => window.CerebroTela && CerebroTela.estado().pronto && document.querySelector(".cer-cv.on"), null, { timeout: ms || 12000 }).then(() => true, () => false);
  const dito = pg => pg.evaluate(() => { const c = document.getElementById("iniDito"), a = c.querySelector(".ini-bt"); return { cima: c.querySelector(".ini-b").textContent, h: c.querySelector("h1").textContent, p: c.querySelector("p").textContent, b: a.textContent.trim(), u: a.getAttribute("href") }; });
  const pct = async pg => +/^(\d+)% de bateria/.exec((await dito(pg)).cima)[1];
  const foto = async (pg, n) => { if (process.env.FOTO) await pg.screenshot({ path: process.env.FOTO + "/" + n + ".png" }); };
  // parte da área do desenho que muda quando o cérebro some: prova que há tinta na tela, não só um canvas vazio
  const tinta = async pg => {
    await pg.evaluate(() => document.getElementById("splash")?.remove()); await pg.waitForTimeout(900); const q = await pg.locator("#iniPalco").boundingBox(), clip = { x: q.x, y: Math.max(0, q.y), width: q.width, height: q.height }, um = (await pg.screenshot({ clip })).toString("base64");
    await pg.evaluate(() => { document.querySelector(".cer-cv").style.visibility = "hidden"; }); const dois = (await pg.screenshot({ clip })).toString("base64"); await pg.evaluate(() => { document.querySelector(".cer-cv").style.visibility = ""; });
    return pg.evaluate(async l => { const [a, b] = await Promise.all(l.map(async s => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; })); let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 40) n++; return n / (a.length / 4); }, [um, dois]);
  };

  /* 0. nada é fixo (31/12/2026): cochilos, ontem, turno da noite, itens próprios. Roda ao mesmo tempo que o resto, sem o desenho */
  const nadaFixo = async () => {
    const ONTEM = "2026-12-29", em = (d, h) => new Date(d + "T" + h + ":00-03:00"), F = "folha: ", tx = (pg, s) => pg.textContent(s), nPct = async pg => parseInt(await tx(pg, "#cerN")), S6 = { [HOJE]: { s: 6, a: "06:30", u: 1 } };
    const abre = async (cerebro, q, o) => { const { ctx, pg } = await novo(o); await ctx.route("**/cerebro/{forma,malha,cena}.js", r => r.abort()); await ctx.addInitScript(h => { if (!localStorage.getItem("fx")) { localStorage.setItem("fx", "1"); localStorage.setItem("atlas:hub", h); } }, JSON.stringify(Object.assign({}, HUB, cerebro ? { cerebro } : {}))); await pg.clock.setFixedTime(q); await pg.goto(hub); await pg.waitForSelector("[data-a=cer]"); return pg; };
    const cer = async pg => (await estado(pg)).cerebro, dia = async (pg, d) => (await cer(pg)).dias[d || HOJE], salva = async pg => { await pg.click("form[data-f=cer] button[type=submit]"); await pg.waitForFunction(() => document.getElementById("sheet").hidden); }, folha = pg => pg.click("[data-a=cer]"), jeito = pg => pg.click("#cerJ > summary"), linhas = pg => pg.$$eval(".cer-n small[id]", l => l.map(e => e.textContent));

    // cochilos de hoje
    let pg = await abre({ dias: S6 }, em(HOJE, "18:20")); const p0 = await pct(pg); await folha(pg); await pg.click("[data-a=cer-nap]"); const l1 = (await linhas(pg))[0], n1 = await nPct(pg);
    ok(/^\+[4-7]%$/.test(l1) && n1 - p0 >= 4 && n1 - p0 <= 7 && await pg.inputValue("[data-nap]") === "18:20", F + "Cochilei: 30 min às 18:20 levam de " + p0 + "% a " + n1 + "% (" + l1 + ")");
    for (let i = 0; i < 5; i++) await pg.click("[data-a=cer-m][data-k=n][data-n='1']"); ok(await tx(pg, ".cer-n output") === "2h" && await tx(pg, ".cer-n b") === "Sono extra" && await nPct(pg) > n1, F + "mais minutos: vira sono extra e devolve mais"); for (let i = 0; i < 9; i++) await pg.click("[data-a=cer-m][data-k=n][data-n='-1']"); ok(await tx(pg, ".cer-n output") === "10 min", F + "menos minutos param em 10"); for (let i = 0; i < 2; i++) await pg.click("[data-a=cer-m][data-k=n][data-n='1']");
    await pg.fill("[data-nap]", "20:00"); ok((await linhas(pg))[0] === "conta quando chegar a hora" && await nPct(pg) === p0, F + "hora que ainda não chegou não muda a bateria"); await pg.fill("[data-nap]", "05:00"); ok((await linhas(pg))[0] === "no sono da noite" && await tx(pg, "#cer-s") === "6h", F + "antes de acordar de vez: conta no sono da noite, sem mexer no que foi dito");
    await pg.fill("[data-nap]", ""); await pg.fill("[data-nap]", "14:30"); await pg.click("[data-a=cer-nap]"); await pg.click("[data-a=cer-nap]"); ok(await pg.locator("[data-nap]").count() === 3 && !(await dia(pg)).n, F + "três cochilos na tela, nada gravado antes de Salvar"); await pg.locator("[data-a=cer-nx]").last().click(); ok(await pg.locator("[data-nap]").count() === 2, F + "Tirar tira só aquele");
    const volta = () => pg.evaluate(tk => { localStorage.setItem("sync-token", tk); document.dispatchEvent(new Event("visibilitychange")); }, TK), nuvem = async f => { for (let i = 0; i < 60 && !f(((gh.ler("atlas/hub.json") || {}).cerebro || { dias: {} }).dias[HOJE] || {}); i++) await pg.waitForTimeout(50); return gh.ler("atlas/hub.json").cerebro.dias[HOJE]; };
    gh.arquivos["atlas/hub.json"] = { sha: 1, txt: JSON.stringify(Object.assign({}, HUB, { atualizado: 2, cerebro: { dias: { [HOJE]: { s: 6, a: "06:30", u: 1, n: [{ id: "outro", f: 11, m: 20, u: 1 }] } } } })) }; await volta(); await pg.waitForFunction(() => localStorage.getItem("atlas:hub").includes('"outro"'), null, { timeout: 4000 }).catch(() => { });
    await salva(pg); let x = await dia(pg);
    ok(x.n.length === 4 && x.n.filter(n => n.x).length === 1 && x.n.some(n => n.id === "outro" && !n.x) && x.n.some(n => n.f === 14.5 && n.m === 30) && x.s === 6 && (await dito(pg)).cima.includes("3 cochilos, 1h20"), F + "salvos, com o que chegou de outro aparelho com a folha aberta: " + (await dito(pg)).cima);
    await volta(); const nv = await nuvem(d => (d.n || []).length === 4); ok(JSON.stringify(nv.n) === JSON.stringify(x.n), F + "e os quatro sobem para o outro aparelho, com o tirado marcado");
    await pg.reload(); await folha(pg); ok(await pg.locator("[data-nap]").count() === 3 && (await linhas(pg)).every(t => /^\+\d+%$/.test(t)), F + "reabrir mostra os três e não o que foi tirado"); await pg.locator("[data-a=cer-nx]").first().click(); await pg.click("#panel [data-a=close]"); ok(JSON.stringify(await dia(pg)) === JSON.stringify(x), F + "Fechar sem salvar não tira nada");
    await pg.context().close();

    // só o cochilo, sem dizer o sono; e ontem
    pg = await abre(null, AGORA); await folha(pg); await pg.click("[data-a=cer-nap]"); await pg.click("[data-a=cer-dia][data-d='" + ONTEM + "']"); x = await dia(pg);
    ok(x.n.length === 1 && x.s === undefined && x.a === undefined, F + "trocar para Ontem guarda o cochilo de hoje, sem gravar o palpite de sono"); ok(await pg.getAttribute("[data-a=cer-dia][data-d='" + ONTEM + "']", "aria-pressed") === "true" && !(await pg.$("[data-a=cer-c]")) && (await tx(pg, "#cerIs")).includes("ontem"), F + "Ontem não pergunta da cabeça agora");
    for (let i = 0; i < 4; i++) await pg.click("[data-a=cer-m][data-k=s][data-n='-1']"); await pg.click("[data-a=cer-nap]"); ok(await pg.inputValue("[data-nap]") === "15:00" && /^\+\d/.test((await linhas(pg))[0]), F + "cochilo de ontem começa às 15:00"); await pg.fill("[data-nap]", "00:20"); ok((await linhas(pg))[0] === "depois da meia-noite", F + "00:20 em Ontem é depois da meia-noite"); await salva(pg);
    const o = await dia(pg, ONTEM); ok(o.s === 5 && o.n.length === 1 && Math.abs(o.n[0].f - 24.333) < .001 && JSON.stringify(await dia(pg)) === JSON.stringify(x), F + "ontem salvo sem mexer em hoje: " + JSON.stringify(o)); await pg.context().close();

    // Do meu jeito: itens, tela desligada e tudo aberto em 360 de largura
    pg = await abre({ dias: { [HOJE]: { s: 7, a: "06:30", t: 90, u: 1 } } }, AGORA, { viewport: { width: 360, height: 740 } }); await folha(pg); await jeito(pg); const t0 = await nPct(pg); await pg.click("[data-a=cer-tela][data-n='0']"); ok(!(await pg.$("#cer-t")) && await nPct(pg) > t0, F + "tela à toa desligada some da folha e para de gastar");
    await pg.click("[data-a=cer-ia]"); await pg.keyboard.type("Trabalho fictício bem pesado x"); await pg.click("[data-a=cer-if][data-n='2']"); const t1 = await nPct(pg); for (let i = 0; i < 2; i++) await pg.click("[data-a=cer-m][data-k=i][data-n='1']"); const t2 = await nPct(pg); await pg.click("[data-a=cer-it][data-n='-1']"); const t3 = await nPct(pg);
    ok(t2 < t1 && t3 > t1 && (await tx(pg, "#cerIs")).includes("recarrega"), F + "item próprio: 1 h gastando " + t1 + "% para " + t2 + "%, recarregando " + t3 + "%"); await pg.click("[data-a=cer-ia]"); await pg.click("[data-a=cer-nap]");
    const lg = await pg.evaluate(() => { const p = document.getElementById("panel"); return [p.scrollWidth, p.clientWidth]; }); ok(lg[0] <= lg[1], F + "tudo aberto em 360 sem rolagem lateral (" + lg + ")"); await foto(pg, "jeito-360"); await salva(pg); let c = await cer(pg), it = c.cfg.it;
    ok(it.length === 1 && it[0].n === "Trabalho fictício bem pesado x" && it[0].t === -1 && it[0].f === 2 && c.cfg.tela === false && c.dias[HOJE].t === 90 && c.dias[HOJE].i[it[0].id] === 60, F + "salvo; o item sem nome não fica e os minutos de tela continuam guardados: " + JSON.stringify(c));
    await pg.clock.setFixedTime(em(HOJE, "10:05")); await folha(pg); await jeito(pg); await pg.click("[data-a=cer-ix]"); ok(!(await pg.$("#cerIs output")), F + "item tirado some da folha"); await pg.click("[data-a=cer-tela][data-n='1']"); ok(await tx(pg, "#cer-t") === "1h30", F + "ligar a tela de novo traz os minutos de volta"); await salva(pg); c = await cer(pg); ok(c.cfg.it[0].x === 1 && c.dias[HOJE].i[it[0].id] === 60 && c.cfg.tela === true, F + "item apagado fica marcado, com os minutos dele");
    await pg.context().close();

    // turno da noite
    pg = await abre({ dias: { [HOJE]: { s: 7, a: "15:00", u: 1 } } }, em(HOJE, "16:00")); await folha(pg); await jeito(pg); await pg.fill("#cerAc", "15:00"); await pg.fill("#cerDm", "08:00"); await salva(pg); await pg.clock.setFixedTime(em("2026-12-31", "02:00")); await pg.reload(); let g = await dito(pg); ok(g.h !== "Cama" && g.cima.includes("Dormiu 7h"), F + "turno da noite, 2h: segue no mesmo dia e não manda dormir (" + g.h + ")");
    await folha(pg); await pg.click("[data-a=cer-nap]"); await salva(pg); x = await dia(pg); ok(x.n[0].f === 26 && !(await dia(pg, "2026-12-31")) && (await dito(pg)).cima.includes("cochilo de 30 min"), F + "turno da noite: cochilo das 2h entra no dia aberto"); await pg.clock.setFixedTime(em("2026-12-31", "08:00")); await pg.reload(); ok((await dito(pg)).h === "Cama", F + "turno da noite, 8h: cama"); await pg.context().close();

    // bugs achados em 31/12/2026
    // o sono anotado no outro aparelho chega com a folha aberta: só o cochilo tocado aqui é gravado
    pg = await abre(null, em(HOJE, "18:20")); await folha(pg); gh.arquivos["atlas/hub.json"] = { sha: 1, txt: JSON.stringify(Object.assign({}, HUB, { atualizado: 2, cerebro: { dias: { [HOJE]: { s: 5.5, a: "05:50", t: 90, u: 5 } } } })) }; await pg.evaluate(tk => { localStorage.setItem("sync-token", tk); document.dispatchEvent(new Event("visibilitychange")); }, TK); await pg.waitForFunction(() => localStorage.getItem("atlas:hub").includes('"05:50"'), null, { timeout: 4000 }).catch(() => { });
    await pg.click("[data-a=cer-nap]"); await salva(pg); x = await dia(pg); ok(x.s === 5.5 && x.a === "05:50" && x.t === 90 && x.n.length === 1, F + "sono, hora e tela que chegaram com a folha aberta não são trocados pelo palpite: " + JSON.stringify(x)); await pg.context().close();
    // acordou bem antes do costume: o dia de ontem ainda está aberto, e dá para anotar em hoje
    pg = await abre({ dias: { [ONTEM]: { s: 8, a: "09:00", u: 1 } }, cfg: { ac: "09:00", dm: "05:30", u: 1 } }, em(HOJE, "06:30")); await folha(pg); const bt = await pg.$$eval("[data-a=cer-dia]", l => l.map(b => b.textContent + b.getAttribute("aria-pressed"))); ok(bt.join() === "Hoje30/12false,Ontem29/12true,Anteontem28/12false" && (await tx(pg, "#panel")).includes("Já dormiu e acordou? Toque em Hoje."), F + "antes da hora de costume, mostra os dias com a data: " + bt); await pg.click("[data-a=cer-dia][data-d='" + HOJE + "']"); await pg.click("[data-a=cer-m][data-k=s][data-n='-1']"); await pg.fill("#cerA", "06:00"); await foto(pg, "acordou-cedo"); await pg.click("[data-a=cer-dia][data-d='" + ONTEM + "']"); ok(await pg.getAttribute("[data-a=cer-dia][data-d='" + ONTEM + "']", "aria-pressed") === "true" && await pg.inputValue("#cerA") === "09:00", F + "de Hoje para Ontem no primeiro toque, com o de hoje guardado"); await salva(pg); c = await cer(pg);
    ok(c.dias[HOJE].a === "06:00" && c.dias[ONTEM].s === 8 && c.dias[ONTEM].a === "09:00", F + "o sono de hoje entra em hoje e o de ontem fica como estava: " + JSON.stringify(c.dias)); await folha(pg); ok(await pg.locator("[data-a=cer-dia]").count() === 2, F + "e o dia passa a ser hoje"); await pg.context().close();
    // apagar o nome de um item para reescrever e trocar de dia no meio
    pg = await abre({ dias: S6, cfg: { it: [{ id: "k1", n: "Item fictício", t: 1, f: 1, u: 1 }], u: 1 } }, AGORA); await folha(pg); await jeito(pg); await pg.fill("[data-item=k1]", ""); await pg.click("[data-a=cer-dia][data-d='" + ONTEM + "']"); c = await cer(pg); ok(c.cfg.it.length === 1 && c.cfg.it[0].n === "Item fictício" && !c.cfg.it[0].x && await pg.inputValue("[data-item=k1]") === "Item fictício", F + "nome em branco não apaga o item: " + JSON.stringify(c.cfg.it)); await pg.context().close();
    pg = await abre({ dias: { [HOJE]: { s: 7, a: "06:30", u: 1, n: [{ id: "a", f: 9, m: 30, u: +em(HOJE, "10:04") }] } }, cfg: { ac: "07:00", u: +em(HOJE, "10:04") } }, AGORA); await folha(pg); await pg.click("[data-a=cer-nx]"); await jeito(pg); await pg.fill("#cerAc", "06:00"); await salva(pg); c = await cer(pg);
    ok(c.dias[HOJE].n[0].x === 1 && c.cfg.ac === "06:00", F + "bug: relógio do outro aparelho 4 min adiantado, tirar o cochilo e trocar o horário aqui têm de valer: " + JSON.stringify([c.dias[HOJE].n[0], c.cfg])); await pg.context().close();
    pg = await abre(null, AGORA); await folha(pg); await jeito(pg); await pg.fill("#cerAc", "15:00"); await pg.fill("#cerDm", "08:00"); const pv = await nPct(pg); await salva(pg); ok(Math.abs(await pct(pg) - pv) <= 1, F + "bug: só os horários mudados, a prévia (" + pv + "%) é a bateria que fica no Início (" + await pct(pg) + "%)"); await pg.context().close();
    pg = await abre({ dias: S6 }, em(HOJE, "13:40")); await folha(pg); await pg.click("[data-a=cer-nap]"); await pg.fill("[data-nap]", "12:00"); await pg.fill("[data-nap]", "13:40"); ok((await linhas(pg))[0].startsWith("+"), F + "bug: acordei do cochilo agora, às 13:40, tem de contar já: " + (await linhas(pg))[0]); await pg.context().close();
  };
  const folhaFixa = nadaFixo().catch(e => ok(false, "folha: parou no meio: " + String(e).slice(0, 400)));

  /* 1. a tela inteira, nos dois tamanhos */
  for (const [width, height] of [[390, 844], [360, 740]]) {
    const { ctx, pg } = await novo({ viewport: { width, height } }), T = width + "x" + height + ": ";
    await pg.goto(hub); ok(await pronto(pg), T + "o cérebro aparece"); const q = await tinta(pg); ok(q > .1, T + "há desenho na tela (" + Math.round(q * 100) + "% da área)"); await foto(pg, "inicio-" + width);
    await R.semRolagem(pg, T + "Início");
    const g = await dito(pg); ok(/^\d+% de bateria/.test(g.cima) && g.cima.includes("Como você dormiu?"), T + "bateria e a pergunta do sono: " + g.cima);
    ok(g.b === "Estudar Química" && g.u === "../enem/#hoje" && g.p.includes("Estequiometria fictícia"), T + "um botão, com a vez da roda da Trilha: " + g.h + " / " + g.p);
    const cabe = await pg.evaluate(() => { const r = document.querySelector(".ini-bt").getBoundingClientRect(), n = [...document.querySelectorAll("nav")].map(e => e.getBoundingClientRect()).filter(x => x.top > innerHeight / 2 && x.height).map(x => x.top); return [Math.round(r.bottom), Math.round(Math.min(innerHeight, ...n))]; });
    ok(cabe[0] <= cabe[1], T + "o botão grande cabe sem rolar (" + cabe + ")");

    // tocar no desenho: a frase e o botão mudam; tocar de novo na mesma parte, ou em Voltar, volta
    const c = await pg.locator(".cer-cv").boundingBox(), vistos = {}; let ponto = null;
    for (const fy of [.3, .45, .6, .7]) for (const fx of [.25, .4, .55, .7]) {
      const x = c.x + c.width * fx, y = c.y + c.height * fy; await pg.touchscreen.tap(x, y); await pg.waitForTimeout(40); const d = await dito(pg);
      if (!d.cima.includes("Voltar")) continue; const n = d.cima.replace("Voltar", ""); if (!vistos[n]) { vistos[n] = d; ponto = ponto || [x, y, n]; }
      await pg.click("[data-a=ini-sai]");
    }
    const nomes = Object.keys(vistos); ok(nomes.length >= 4, T + "tocar no desenho acha as partes: " + nomes.join(", "));
    const mt = vistos["Matemática"]; if (mt) ok(mt.h === "40%" && mt.p.includes("32 de 80 conteúdos fechados, 2 em andamento") && mt.p.includes("hoje") && mt.b === "Abrir a Trilha" && mt.u === "../enem/", T + "Matemática mostra o número de verdade e abre a Trilha: " + JSON.stringify(mt));
    ok(nomes.every(n => vistos[n].u && vistos[n].b.startsWith("Abrir ") && vistos[n].h !== g.h && vistos[n].p !== g.p), T + "cada parte troca a frase e o botão");
    if (ponto) {
      await pg.touchscreen.tap(ponto[0], ponto[1]); await pg.waitForTimeout(80); ok((await dito(pg)).cima.includes("Voltar") && await pg.locator(".cer-rot:visible").count() === 1, T + "a parte tocada ganha um rótulo só"); await foto(pg, "setor-" + width); await R.semRolagem(pg, T + "parte escolhida");
      await pg.touchscreen.tap(ponto[0], ponto[1]); await pg.waitForTimeout(80); ok(JSON.stringify(await dito(pg)) === JSON.stringify(g) && await pg.locator(".cer-rot:visible").count() === 0, T + "tocar de novo na mesma parte volta à sugestão");
    }
    await pg.click("[data-a=cer]"); await pg.waitForTimeout(150); ok(await pg.locator(".cer-s button").count() === 7, T + "a folha da bateria lista as sete partes");
    const larg = await pg.evaluate(() => { const p = document.getElementById("panel"); return [p.scrollWidth, p.clientWidth]; }); ok(larg[0] <= larg[1], T + "folha da bateria sem rolagem lateral (" + larg + ")");
    await pg.click(".cer-s [data-n='4']"); await pg.waitForTimeout(150); const ing = await dito(pg); ok(ing.cima.startsWith("Inglês") && ing.b === "Abrir o Inglês" && ing.u === "../ingles/" && await pg.isHidden("#sheet"), T + "tocar no Inglês na lista abre a parte dele");
    await pg.click("[data-a=ini-sai]"); ok((await dito(pg)).b === g.b, T + "Voltar volta à sugestão");

    if (width === 360) { await pg.click("#diaTodo > summary"); await pg.waitForTimeout(150); await R.semRolagem(pg, T + "O dia todo aberto"); await pg.click("[data-a=mal]"); await pg.waitForTimeout(150); await R.semRolagem(pg, T + "Não estou bem"); }
    else {
      /* 2. anotar o sono */
      const p0 = await pct(pg); ok(JSON.stringify((await estado(pg)).cerebro || { dias: {} }) === '{"dias":{}}', "abrir a folha e fechar não grava nada");
      await pg.click("[data-a=cer]"); for (let i = 0; i < 6; i++) await pg.click("[data-a=cer-m][data-k=s][data-n='-1']"); await pg.fill("#cerA", "06:00"); for (let i = 0; i < 3; i++) await pg.click("[data-a=cer-m][data-k=t][data-n='1']");
      const previa = await pg.textContent("#cerN"); ok(await pg.textContent("#cer-s") === "4h" && await pg.textContent("#cer-t") === "1h30" && parseInt(previa) < p0, "o número muda enquanto mexe: " + p0 + "% para " + previa); await foto(pg, "folha");
      await pg.click("[data-a=cer-c][data-n='3']"); ok(parseInt(await pg.textContent("#cerN")) < parseInt(previa), "Acabada puxa para baixo");
      ok(JSON.stringify((await estado(pg)).cerebro || { dias: {} }) === '{"dias":{}}', "antes de Salvar, nada é gravado");
      await pg.click("form[data-f=cer] button[type=submit]"); await pg.waitForTimeout(250); const x = (await estado(pg)).cerebro.dias[HOJE], p1 = await pct(pg);
      ok(x && x.s === 4 && x.a === "06:00" && x.t === 90 && x.c && x.c.v === 3 && Math.abs(x.c.h - 10) < .02 && x.u > 0, "sono, hora, tela e cabeça salvos no dia: " + JSON.stringify(x));
      ok(p1 < p0 && (await dito(pg)).cima.includes("Dormiu 4h · 1h30 de tela"), "a bateria do Início mudou de " + p0 + "% para " + p1 + "%");
      await pg.reload(); ok(await pronto(pg), "recarregar: o cérebro volta"); ok(JSON.stringify((await estado(pg)).cerebro.dias[HOJE]) === JSON.stringify(x) && await pct(pg) === p1, "recarregar mantém o que foi anotado e a porcentagem");
      await pg.click("[data-a=cer]"); ok(await pg.textContent("#cer-s") === "4h" && await pg.inputValue("#cerA") === "06:00" && await pg.getAttribute("[data-a=cer-c][data-n='3']", "aria-pressed") === "true", "a folha reabre com o que foi salvo");
      await pg.click("[data-a=cer-m][data-k=s][data-n='1']"); await pg.click("form[data-f=cer] button[type=submit]"); await pg.waitForTimeout(200); const y = (await estado(pg)).cerebro.dias[HOJE]; ok(y.s === 4.5 && y.t === 90 && y.c && y.c.v === 3, "corrigir só o sono mantém a tela e a cabeça");

      /* 3. marcar pelas linhas */
      const lin = await pg.textContent(".ini-l"); ok(["15:00", "Compromisso fictício", "Tarefa fictícia", "Hábito fictício"].every(t => lin.includes(t)) && await pg.locator(".ini-l .lin").count() === 3, "três linhas: compromisso, tarefa e hábito");
      await pg.click(".ini-l [data-a=h-cell]"); await pg.waitForTimeout(600); ok((await estado(pg)).habits[0].log[HOJE] > 0 && !(await pg.textContent(".ini-l")).includes("Hábito fictício"), "hábito marcado pela linha fica salvo e sai dela");
      await pg.click(".ini-l [data-a=t-done]"); await pg.waitForTimeout(800); ok((await estado(pg)).tasks[0].done === true && !(await pg.textContent(".ini-l")).includes("Tarefa fictícia"), "tarefa concluída pela linha fica salva e sai dela");
      await pg.click(".ini-l [data-a=e-edit]"); await pg.waitForTimeout(150); ok(await pg.isVisible("#panel form") && await pg.evaluate(() => [...document.querySelectorAll("#panel input")].some(i => i.value === "Compromisso fictício")), "tocar no compromisso abre para editar"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(100);

      /* 4. não estou bem */
      await pg.click("[data-a=mal]"); await pg.waitForTimeout(150); ok((await Promise.all(["sos", "refoco", "ressaca", "restart", "destino"].map(a => pg.isVisible("#panel [data-a=" + a + "]")))).every(Boolean), "Não estou bem abre com Reset, Refoco, Ressaca, Recomeçar e Destino"); await R.semRolagem(pg, "Não estou bem");
      await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(100);

      /* 5. importar */
      const arq = path.join(os.tmpdir(), "atlas-cerebro-" + process.pid + ".json"), imp = async d => { fs.writeFileSync(arq, JSON.stringify({ tipo: "atlas-hub", versao: 3, dados: d })); await pg.click("#btAjustes"); await pg.waitForTimeout(100); await pg.setInputFiles("#impF", arq); await pg.waitForTimeout(400); };
      const antes = JSON.stringify((await estado(pg)).cerebro); await imp(Object.assign({}, HUB, { nome: "Do arquivo" })); let s = await estado(pg); ok(s.nome === "Do arquivo" && JSON.stringify(s.cerebro) === antes, "importar um arquivo sem cérebro troca o resto e não apaga o sono anotado");
      await imp(Object.assign({}, HUB, { cerebro: { dias: { "2026-12-20": { s: 9, u: 5 } } } })); s = await estado(pg); ok(JSON.stringify(s.cerebro) === '{"dias":{"2026-12-20":{"s":9,"u":5}}}', "arquivo com cérebro vale"); fs.unlinkSync(arq);
      ok(await pg.evaluate(c => Object.keys(localStorage).some(k => k !== "atlas:hub" && (localStorage.getItem(k) || "").includes('"' + "2026-12-30" + '":{"s":4.5')), 0), "o que o arquivo trocou ficou na cópia de antes de importar");
    }
    await ctx.close();
  }

  /* 6. sem WebGL: fica a figura com o anel, e tudo o mais funciona */
  const semGL = async (o, nome, br) => {
    const { ctx, pg } = await novo({}, br); if (o) await ctx.addInitScript(o); await pg.goto(hub); await pg.waitForFunction(() => CerebroTela.estado().falhou, null, { timeout: 6000 }).catch(() => { });
    const e = await pg.evaluate(() => CerebroTela.estado()); ok(e.falhou && !e.pronto && !(await pg.$(".cer-cv")) && await pg.isVisible("#iniAt svg.fig"), nome + ": fica a figura do Atlas, sem buraco nem erro");
    await pg.click("[data-a=cer]"); await pg.click(".cer-s [data-n='0']"); await pg.waitForTimeout(100); ok((await dito(pg)).cima.startsWith("Matemática"), nome + ": as partes abrem pela lista"); await pg.click("[data-a=ini-sai]");
    await pg.click("[data-a=cer]"); await pg.click("form[data-f=cer] button[type=submit]"); await pg.waitForTimeout(200); ok((await estado(pg)).cerebro.dias[HOJE].s === 7, nome + ": anotar o sono funciona"); await R.semRolagem(pg, nome); await ctx.close();
  };
  await semGL(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : g.call(this, t, ...r); }; }, "getContext devolve null");
  const b2 = await chromium.launch({ args: ["--disable-gpu", "--disable-webgl", "--disable-webgl2", "--disable-3d-apis", "--disable-software-rasterizer"] }); await semGL(null, "navegador sem WebGL", b2); await b2.close();

  /* 7. bug de 30/12/2026: os três arquivos chegavam fora de ordem e às vezes o cérebro não aparecia */
  { const { ctx, pg } = await novo(), ordem = []; await ctx.route("**/cerebro/{forma,malha,cena}.js", async r => { const n = /(\w+)\.js/.exec(r.request().url())[1]; if (n === "forma") await new Promise(k => setTimeout(k, 600)); ordem.push(n); await r.continue(); });
    await pg.goto(hub); ok(await pronto(pg, 8000) && await tinta(pg) > .1, "forma.js 600 ms atrasado: o cérebro aparece mesmo assim (chegada: " + ordem.join(", ") + ")"); ok(ordem[ordem.length - 1] === "forma", "o teste atrasou mesmo o arquivo"); await ctx.close(); }
  { const { ctx, pg } = await novo(); let n = 0; await ctx.route("**/cerebro/malha.js", r => (++n === 1 ? r.abort() : r.continue())); const t = Date.now(); await pg.goto(hub);
    ok(await pronto(pg, 10000) && await tinta(pg) > .1, "malha.js falhou na primeira vez: tenta de novo sozinho e aparece (" + n + " pedidos, " + (Date.now() - t) + " ms)"); ok(n === 2, "pediu de novo uma vez só"); ok((await dito(pg)).b === "Estudar Química", "sem o desenho, a sugestão já estava lá"); await ctx.close(); }
  { const { ctx, pg } = await novo(); let n = 0; await ctx.route("**/cerebro/malha.js", r => { n++; return r.abort(); }); await pg.goto(hub); await pg.waitForFunction(() => CerebroTela.estado().falhou, null, { timeout: 12000 }).catch(() => { });
    ok(n === 3 && await pg.evaluate(() => CerebroTela.estado().falhou) && await pg.isVisible("#iniAt svg.fig"), "malha.js nunca chega: para depois de 3 tentativas e fica a figura (" + n + ")"); await ctx.close(); }

  /* 8. avisos: a cara de cada app no sw.js, com arquivos que existem; o toque abre o endereço certo */
  { const fonte = fs.readFileSync(path.join(RAIZ, "apps/hub/sw.js"), "utf8"), ouve = {}, mostrados = []; let hora = 10, janelas = [], abriu = [], focou = [];
    class Relogio extends Date { getHours() { return hora; } }
    const self = { registration: { scope: hub, showNotification: async (t, o) => { mostrados.push([t, o]); } }, addEventListener: (n, f) => { ouve[n] = f; }, skipWaiting() { }, clients: { claim() { }, matchAll: async () => janelas, openWindow: async u => { abriu.push(u); } } };
    vm.runInNewContext(fonte, { self, URL, Date: Relogio, caches: {}, fetch, Promise, console });
    const push = async d => { let p; ouve.push({ data: { json: () => d }, waitUntil: x => { p = x; } }); await p; return mostrados[mostrados.length - 1][1]; }, existe = {};
    const png = async u => { if (!(u in existe)) { const r = await fetch(new URL(u, hub)), q = Buffer.from(await r.arrayBuffer()); existe[u] = r.status === 200 && q.slice(1, 4).toString() === "PNG" ? [q.readUInt32BE(16), q.readUInt32BE(20)] : null; } return existe[u]; };
    for (const [u, h, emblema, acao] of [["apps/enem/#hoje", 10, "owl", "Abrir a Trilha"], ["apps/ingles/", 10, "scroll", "Abrir o Inglês"], ["apps/treino/", 10, "glove", "Abrir o Treino"], ["apps/dieta/", 10, "pom", "Anotar agora"], ["apps/hub/", 21, "lua", "Marcar feito"]]) {
      hora = h; const o = await push({ t: "Título", b: "Texto", u: base + u }), t = [await png(o.icon), await png(o.image), await png(o.badge)];
      ok(o.icon === "avisos/" + emblema + ".png" && o.image === "avisos/faixa-" + emblema + ".png" && t.every(Boolean) && o.actions.length === 1 && o.actions[0].title === acao && o.actions[0].action && o.data.u === base + u && o.body === "Texto", u + " às " + h + "h: " + emblema + ", botão " + acao + ", imagens existem " + JSON.stringify(t));
    }
    for (const [d, h, n] of [[{ t: "x", u: base + "apps/hub/" }, 7, "hábito da manhã"], [{ t: "x", u: base + "apps/outro/" }, 21, "app sem cara própria"], [{}, 21, "aviso sem endereço"]]) { hora = h; const o = await push(d); ok(await png(o.icon) && await png(o.badge) && !o.image && !o.actions, n + ": emblema do ATLAS, sem imagem quebrada"); }
    const toca = async (u, action) => { let p, fechou = 0; abriu = []; focou = []; ouve.notificationclick({ action, notification: { close: () => { fechou++; }, data: { u } }, waitUntil: x => { p = x; } }); await p; return fechou; };
    ok(await toca(base + "apps/enem/#hoje", "abrir") === 1 && abriu.join() === base + "apps/enem/#hoje", "o botão do aviso abre a Trilha no Hoje e fecha o aviso"); await toca(base + "apps/dieta/", ""); ok(abriu.join() === base + "apps/dieta/", "tocar no aviso abre a Dieta");
    await toca("https://exemplo.com/x"); ok(abriu.join() === hub, "endereço de fora não é aberto: vai para o ATLAS"); janelas = [{ url: base + "apps/enem/", focus: async () => { focou.push(1); } }]; await toca(base + "apps/enem/#hoje"); ok(focou.length === 1 && !abriu.length, "app já aberto: volta para ele, sem recarregar o que está em andamento");
    const lista = JSON.parse(/ARQ=(\[[^\]]*\])/.exec(fonte)[1].replace(/'/g, '"')), faltam = (await Promise.all(lista.map(async u => ((await fetch(new URL(u, hub))).status === 200 ? "" : u)))).filter(Boolean); ok(!faltam.length && ["cerebro-logica.js", "cerebro/tela.js", "cerebro/forma.js", "cerebro/malha.js", "cerebro/cena.js"].every(f => lista.includes(f)), "todo arquivo guardado para usar sem internet existe " + faltam); }

  /* apontado pelo guardião em 30/12/2026: o palpite de sono não pode virar anotação, e o que foi ajustado não some ao tocar numa conexão */
  {
    const { ctx, pg } = await novo(); await pg.goto(hub); await pg.waitForTimeout(600); const dia = async () => (await estado(pg)).cerebro.dias[HOJE];
    await pg.click("[data-a=cer]"); await pg.click("[data-a=cer-c][data-n='2']"); await pg.click("form[data-f=cer] button[type=submit]"); await pg.waitForTimeout(200); let d = await dia();
    ok(d && d.c && d.c.v === 2 && d.s === undefined && d.a === undefined, "só a cabeça anotada: o palpite de sono não é gravado"); ok((await dito(pg)).cima.includes("Como você dormiu?"), "e o Início continua perguntando do sono");
    await pg.click("[data-a=cer]"); await pg.click("[data-a=cer-m][data-k=s][data-n='-1']"); const v = await pg.textContent("#cer-s"); await pg.click("[data-a=cer-ver][data-n='0']"); await pg.waitForTimeout(300); d = await dia();
    ok(d.s > 0 && d.c.v === 2 && !(await pg.isVisible("form[data-f=cer]")), "tocar numa conexão guarda o sono ajustado (" + v + ")"); ok((await dito(pg)).cima.includes("Voltar"), "e abre a parte tocada");
    await ctx.close(); const n = await novo(); await n.pg.goto(hub); await n.pg.waitForTimeout(600); await n.pg.click("[data-a=cer]"); await n.pg.click("form[data-f=cer] button[type=submit]"); await n.pg.waitForTimeout(200); const e = (await estado(n.pg)).cerebro.dias[HOJE];
    ok(e && e.s > 0 && /^\d\d:\d\d$/.test(e.a), "salvar sem mexer confirma o palpite"); await n.ctx.close();
  }
  await folhaFixa; await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
