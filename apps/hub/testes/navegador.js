// Teste do ATLAS no navegador, com tela de celular e dados fictícios.
// Rodar na raiz do repositório: node apps/hub/testes/navegador.js
// O GitHub é simulado: nenhuma chamada real sai daqui.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");

const RAIZ = path.resolve(__dirname, "../../.."), PORTA = 8795, BASE = "http://localhost:" + PORTA + "/atlas/";
const falhas = [], erros = [];
let swExtra = ""; // muda o sw.js servido, como se uma versão nova tivesse sido publicada
const ok = (c, m) => { console.log((c ? "OK    " : "FALHA ") + m); if (!c) falhas.push(m); };
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".css": "text/css", ".woff2": "font/woff2" };

// servidor simples que imita o GitHub Pages em /atlas/
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]);
  if (!u.startsWith("/atlas/")) { r.writeHead(404); return r.end(); }
  let f = path.join(RAIZ, u.slice("/atlas/".length));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" });
  if (f.endsWith(path.join("hub", "sw.js")) && swExtra) return r.end(fs.readFileSync(f, "utf8") + "\n// " + swExtra);
  fs.createReadStream(f).pipe(r);
});

// GitHub simulado: guarda o arquivo atlas/hub.json em memória
const gh = { arquivo: null, sha: 0, puts: 0, auth: [], atraso: 0 };
async function simularGitHub(ctx) {
  await ctx.route("https://api.github.com/**", async rt => {
    const q = rt.request(), u = q.url();
    gh.auth.push(q.headers()["authorization"]);
    if (u.endsWith("/contents/atlas/hub.json") && q.method() === "GET") {
      if (!gh.arquivo) return rt.fulfill({ status: 404, body: "{}" });
      return rt.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ sha: "s" + gh.sha, content: Buffer.from(gh.arquivo).toString("base64") }) });
    }
    if (u.endsWith("/contents/atlas/hub.json") && q.method() === "PUT") {
      if (gh.atraso) await new Promise(r => setTimeout(r, gh.atraso));
      const b = JSON.parse(q.postData());
      if ((b.sha || null) !== (gh.arquivo ? "s" + gh.sha : null)) return rt.fulfill({ status: 409, body: "{}" });
      gh.arquivo = Buffer.from(b.content, "base64").toString("utf8"); gh.sha++; gh.puts++;
      return rt.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ content: { sha: "s" + gh.sha } }) });
    }
    if (/\/repos\/[^/]+\/[^/]+$/.test(u)) return rt.fulfill({ status: 200, body: "{}" });
    return rt.fulfill({ status: 404, body: "{}" });
  });
}

const FICTICIO = { tipo: "atlas-hub", versao: 3, dados: {
  v: 3, nome: "Pessoa Teste",
  apps: [{ id: "trilha", n: "Trilha do Conhecimento", u: "../enem/", i: "book", c: "#7A1F1F", k: "app" }, { id: "p1", n: "Projeto X", u: "https://exemplo.com/x", i: "shield", c: "#334155", k: "proj" }],
  tasks: [{ id: "t1", t: "Tarefa importada", l: "hoje", a: "Casa", done: false, doneAt: "", foco: true }],
  events: [], goals: [{ id: "g1", t: "Meta fictícia", why: "porque sim", hz: "sonho", a: "Estudo", steps: [] }],
  habits: [{ id: "h1", n: "Ler", type: "num", unit: "páginas", target: 10, log: {} }],
  revisao: [["a", "Item fictício da revisão"]], evitar: ["Coisa fictícia"],
  impulso: { nome: "Vontade de testar", dicas: ["Dica fictícia"], ajuda: "Apoio fictício" }
} };

// Início novo (30/12/2026): o resto do dia fica dobrado em "O dia todo"; Reset, Refoco, Ressaca e Destino, em "Não estou bem"
const diaTodo = async pg => { if (!(await pg.evaluate(() => document.getElementById("diaTodo").open))) { await pg.click("#diaTodo > summary"); await pg.waitForTimeout(150); } };
const mal = async (pg, a) => { await pg.click("[data-a=mal]"); await pg.waitForTimeout(150); await pg.click("#panel [data-a=" + a + "]"); };
async function semRolagem(pg, nome) { const w = await pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"); ok(w[0] <= w[1], nome + " sem rolagem horizontal (" + w[0] + "/" + w[1] + ")"); }

(async () => {
  await new Promise(r => srv.listen(PORTA, r));
  const b = await chromium.launch();
  const novo = async (extra) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 }, acceptDownloads: true }, extra || {}));
    await ctx.route("**/fonts.g*/**", r => r.abort()); await simularGitHub(ctx);
    const pg = await ctx.newPage(); pg.on("pageerror", e => erros.push(String(e))); pg.on("dialog", d => d.accept());
    return { ctx, pg };
  };

  // 1. abre vazio, sem dados pessoais
  let { ctx, pg } = await novo();
  await pg.goto(BASE); await pg.waitForURL("**/apps/hub/**"); await pg.waitForTimeout(400);
  ok(pg.url().endsWith("/atlas/apps/hub/"), "a raiz leva ao hub: " + pg.url());
  let txt = await pg.textContent("#view");
  ok(/^\d+% de bateria/.test((await pg.textContent("#iniDito")).trim()) && (await pg.textContent("#iniDito h1")).trim().length > 3 && await pg.isVisible("#iniDito .ini-bt"), "Início vazio: bateria, uma sugestão e um botão");
  ok(!(await pg.evaluate(() => document.getElementById("diaTodo").open)) && !(await pg.isVisible("#cdBox")), "O dia todo começa dobrado");
  ok(txt.includes("Trilha") && !txt.includes("Projetos"), "Meus apps tem a Trilha; sem Projetos ainda");
  ok((await pg.textContent(".brand")).includes("ATLAS"), "nome ATLAS no topo");
  for (const v of ["inicio", "agenda", "tarefas", "metas", "rotina"]) { await pg.evaluate(v => location.hash = v, v); await pg.waitForTimeout(150); await semRolagem(pg, "#" + v); }

  // 2. cria tarefa e ela continua depois de recarregar
  await pg.evaluate(() => location.hash = "tarefas"); await pg.waitForTimeout(150);
  await pg.fill("form[data-f=quick] input", "Comprar pão"); await pg.click("form[data-f=quick] button");
  await pg.reload(); await pg.waitForTimeout(300); await pg.evaluate(() => location.hash = "tarefas"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#view")).includes("Comprar pão"), "tarefa criada continua depois de recarregar");

  // 2a. animações (aprovadas em 03/12/2026): só visual, nada muda nos dados
  await pg.evaluate(() => location.hash = "tarefas"); await pg.waitForTimeout(150);
  await pg.click("[data-a=ttab][data-k=inbox]"); await pg.waitForTimeout(150);
  await pg.fill("form[data-f=quick] input", "Tarefa animada"); await pg.click("form[data-f=quick] button"); await pg.waitForTimeout(150);
  const bx = await pg.$("form[data-f=quick] button"); const r = await bx.boundingBox();
  await pg.mouse.move(r.x + 10, r.y + 10); await pg.mouse.down(); const onda = await pg.evaluate(() => !!document.querySelector(".mv-onda")); await pg.mouse.up();
  ok(onda, "toque num botão solta a onda");
  {
    // bug de 03/12/2026: a tela é redesenhada no toque e a onda sumia junto com o botão, antes de aparecer
    const aba = await pg.$("[data-a=ttab][data-k=hoje]"); const ra = await aba.boundingBox();
    await pg.mouse.move(ra.x + 8, ra.y + 8); await pg.mouse.down();
    const aperta = await pg.evaluate(() => !!document.querySelector(".mv-aperta"));
    await pg.mouse.up(); await pg.waitForTimeout(120);
    const viva = await pg.evaluate(() => { const o = document.querySelector(".mv-onda-caixa .mv-onda"); return !!o && document.body.contains(o) && getComputedStyle(o).opacity > 0; });
    ok(aperta, "ao tocar, o botão afunda (classe, funciona também no iPhone)");
    ok(viva, "a onda continua visível depois que a tela é redesenhada pelo toque");
    await pg.waitForTimeout(700);
    ok(await pg.evaluate(() => !document.querySelector(".mv-onda-caixa,.mv-aperta")), "a onda e o afundar somem sozinhos");
    await pg.click("[data-a=ttab][data-k=inbox]"); await pg.waitForTimeout(150);
  }
  const linha = await pg.$(".it:has-text(\"Tarefa animada\") [data-a=t-done]"); await linha.click(); await pg.waitForTimeout(60);
  ok(await pg.evaluate(() => !!document.querySelector(".mv-sai")), "concluir tarefa: a linha é riscada e sai deslizando");
  await pg.waitForTimeout(450);
  const feita = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:hub"))).tasks.find(t => t.t === "Tarefa animada");
  ok(feita && feita.done, "depois da animação a tarefa fica como feita (dado salvo)");
  await pg.evaluate(() => { localStorage.setItem("atlas:vibrar", "1"); location.hash = "inicio"; }); await pg.waitForTimeout(150);
  await pg.click("[data-a=ajustes]"); await pg.waitForTimeout(200); await pg.uncheck("#vibOn"); await pg.waitForTimeout(100);
  ok(await pg.evaluate(() => localStorage.getItem("atlas:vibrar")) === "0", "ajuste desliga a vibração ao tocar");
  await pg.evaluate(() => { const x = document.querySelector("[data-a=close]"); if (x) x.click(); });
  {
    const quieto = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" }); await quieto.route("**/fonts.g*/**", r => r.abort());
    const q = await quieto.newPage(); q.on("pageerror", e => erros.push(String(e)));
    await q.goto(BASE + "apps/hub/#tarefas"); await q.waitForTimeout(500);
    await q.click("[data-a=ttab][data-k=inbox]"); await q.waitForTimeout(150);
    await q.fill("form[data-f=quick] input", "Sem animação"); await q.click("form[data-f=quick] button"); await q.waitForTimeout(150);
    await q.click(".it:has-text(\"Sem animação\") [data-a=t-done]"); await q.waitForTimeout(80);
    const t = JSON.parse(await q.evaluate(() => localStorage.getItem("atlas:hub"))).tasks.find(t => t.t === "Sem animação");
    ok(t && t.done && !(await q.evaluate(() => !!document.querySelector(".mv-sai"))), "reduzir movimento: conclui na hora, sem animação");
    const dur = await q.evaluate(() => { const d = document.createElement("div"); d.className = "mv-pop"; document.body.appendChild(d); return parseFloat(getComputedStyle(d).animationDuration); });
    ok(dur < 0.01, "reduzir movimento: animações ficam paradas (" + dur + "s)");
    await quieto.close();
  }

  // 2b. correções da análise de usabilidade (dez/2026)
  for (const v of ["inicio", "agenda", "rotina"]) {
    await pg.evaluate(v => location.hash = v, v); await pg.waitForTimeout(200); if (v === "inicio") await diaTodo(pg);
    const peq = await pg.evaluate(() => [...document.querySelectorAll("#view *")].filter(e => e.offsetParent && !e.closest("svg") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.trim().slice(0, 20)));
    ok(!peq.length, "#" + v + " sem letra menor que 12 px " + JSON.stringify(peq.slice(0, 5)));
  }
  await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150);
  ok(/1 tarefa(?!s)/.test(await pg.textContent("#view")) || !(await pg.textContent("#view")).includes("1 tarefas"), "Início não escreve '1 tarefas'");
  await pg.click("#fab"); await pg.waitForTimeout(150); await pg.click("#panel button[type=submit]"); await pg.waitForTimeout(150);
  ok(!(await pg.isHidden("#sheet")) && (await pg.textContent("#toast")).includes("Escreva"), "captura vazia avisa e não fecha");
  await pg.evaluate(() => location.hash = "tarefas"); await pg.waitForTimeout(150);
  await pg.fill("#capT", "Capturada agora"); await pg.click("#panel button[type=submit]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#view")).includes("Capturada agora"), "captura feita na tela Tarefas mostra a caixa de entrada");
  const abas = await pg.$$eval("[data-a=ttab]", bs => bs.map(b => b.getBoundingClientRect().right));
  ok(Math.max(...abas) <= 390, "abas de tarefas cabem na tela (até Feito)");
  const tt = await pg.evaluate(() => { const t = document.getElementById("toast").getBoundingClientRect(), b = document.querySelector(".bar").getBoundingClientRect(); return t.top > b.bottom; });
  ok(tt, "aviso não cobre o topo");
  const h = await pg.evaluate(() => document.querySelector(".bar").getBoundingClientRect().height);
  ok(h < 70, "topo compacto, sem texto espremido (" + Math.round(h) + " px)");
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("atlas:hub")); const d = new Date(); d.setDate(d.getDate() + 3); const p = n => String(n).padStart(2, "0");
    s.events.push({ id: "ev1", t: "Revisão da semana com um título comprido", d: d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()), h: "20:00", e: "", cat: "", r: "none", days: [], until: "", skip: [], note: "", place: "" }); localStorage.setItem("atlas:hub", JSON.stringify(s)); });
  await pg.reload(); await pg.waitForTimeout(300); await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(200);
  const sobre = await pg.evaluate(() => { const l = document.querySelector(".ini-l [data-a=e-edit][data-id=ev1]"), b = l && l.querySelector("time"), t = l && l.querySelector("span"); if (!b || !t) return null; return b.getBoundingClientRect().right <= t.getBoundingClientRect().left + 1; });
  ok(sobre === true, "Próximo compromisso: data e título não se sobrepõem");
  await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150);
  await mal(pg, "refoco"); await pg.waitForTimeout(150);
  for (const k of [1, 2, 3]) { await pg.click("#panel [data-a=q-step]"); await pg.waitForTimeout(100); }
  ok(await pg.isDisabled("#qNext"), "Refoco: Próximo travado sem missão");
  await pg.fill("#qAct", "Lavar a louça"); await pg.waitForTimeout(100);
  ok(!(await pg.isDisabled("#qNext")), "Refoco: escrever a missão libera o Próximo");
  await pg.evaluate(() => { document.querySelector("[data-a=close]") ? document.querySelector("[data-a=close]").click() : 0; });
  // Ressaca: lista do que fazer, salva até o fim do dia, fora do estado
  {
    const antes = await pg.evaluate(() => localStorage.getItem("atlas:hub"));
    await mal(pg, "ressaca"); await pg.waitForTimeout(150); await semRolagem(pg, "Ressaca");
    const t = await pg.textContent("#panel");
    ok(t.includes("Um copo grande de água") && t.includes("SAMU 192") && t.includes("paracetamol"), "Ressaca: lista, sinais de alerta e cuidado com remédio");
    await pg.click("#panel [data-r=agua]"); await pg.click("#panel [data-r=comer]"); await pg.waitForTimeout(80);
    ok((await pg.textContent("#resN")).startsWith("2 de "), "Ressaca: marcar conta o progresso");
    await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(80);
    await pg.reload(); await pg.waitForTimeout(900);
    await mal(pg, "ressaca"); await pg.waitForTimeout(150);
    ok(await pg.isChecked("#panel [data-r=agua]") && await pg.isChecked("#panel [data-r=comer]"), "Ressaca: o que foi marcado volta depois de fechar o app");
    await pg.click("#panel [data-a=sos]"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#panel")).includes("Suspiro duplo"), "Ressaca: atalho para o Reset");
    await pg.click("[data-a=q-end]"); await pg.waitForTimeout(100);
    await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem("atlas:ressaca")); o.d = "2000-01-01"; localStorage.setItem("atlas:ressaca", JSON.stringify(o)); });
    await mal(pg, "ressaca"); await pg.waitForTimeout(150);
    ok(!(await pg.isChecked("#panel [data-r=agua]")), "Ressaca: lista de outro dia começa vazia");
    await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(80);
    ok(antes !== null, "dados do ATLAS continuam guardados");
  }
  // Contagem regressiva no Início: a principal grande, as outras menores; salva, volta ao recarregar e exclui
  {
    const ano = new Date().getFullYear() + 1; await diaTodo(pg);
    await pg.click("[data-a=cd-new]"); await pg.waitForTimeout(120);
    ok(await pg.isChecked("#panel [name=p]"), "Contagem: a primeira data já vem como principal");
    await pg.fill("#panel [name=t]", "Prova fictícia"); await pg.fill("#panel [name=d]", ano + "-11-07"); await pg.fill("#panel [name=h]", "13:30");
    await pg.click("#panel button[type=submit]"); await pg.waitForTimeout(150);
    ok((await pg.$$("#cdBox .cd-n b")).length === 3 && (await pg.textContent("#cdBox .cd-t")) === "Prova fictícia", "Contagem: principal com dias, horas e minutos");
    ok(!!(await pg.$("#cdBox .cd-p .cd-amp")) && (await pg.textContent("#cdBox .cd-c")).includes("Começou hoje"), "Contagem: ampulheta e caminho desde o dia em que começou");
    const sobrepoe = await pg.evaluate(() => { const a = document.querySelector("#cdBox .cd-amp").getBoundingClientRect(), n = document.querySelector("#cdBox .cd-n").getBoundingClientRect(); return a.bottom > n.top + 1; });
    ok(!sobrepoe, "Contagem: a ampulheta não cobre os números");
    await pg.click("[data-a=cd-new]"); await pg.waitForTimeout(120);
    ok(!(await pg.isChecked("#panel [name=p]")), "Contagem: a segunda data não vem como principal");
    await pg.fill("#panel [name=t]", "Viagem fictícia"); await pg.fill("#panel [name=d]", ano + "-07-10");
    await pg.click("#panel button[type=submit]"); await pg.waitForTimeout(150);
    const op = await pg.evaluate(() => { const r = document.querySelector("#cdBox .cd-r"); return r ? +getComputedStyle(r).opacity : 1; });
    ok((await pg.textContent("#cdBox .cd-t")) === "Prova fictícia" && op < 1, "Contagem: a outra data fica menor e apagada embaixo");
    await semRolagem(pg, "Contagem regressiva");
    if (process.env.FOTO_CONTAGEM) await (await pg.$("#cdBox")).screenshot({ path: process.env.FOTO_CONTAGEM });
    ok(/^\d+ dias?$/.test((await pg.textContent("#diasP")).trim()), "Contagem: os dias da principal aparecem no topo");
    await pg.reload(); await pg.waitForTimeout(900); await pg.click("#diasP"); await pg.waitForTimeout(300);
    ok(await pg.isVisible("#cdBox"), "tocar nos dias do topo abre as datas");
    ok((await pg.textContent("#cdBox")).includes("Viagem fictícia"), "Contagem: as datas voltam depois de fechar o app");
    await pg.click("#cdBox .cd-r"); await pg.waitForTimeout(120); await pg.check("#panel [name=p]");
    await pg.click("#panel button[type=submit]"); await pg.waitForTimeout(150);
    const st = await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).contagens);
    ok((await pg.textContent("#cdBox .cd-t")) === "Viagem fictícia" && st.filter(c => c.p).length === 1, "Contagem: marcar outra como principal troca o destaque (só uma principal)");
    await pg.click("#cdBox .cd-r"); await pg.waitForTimeout(120); await pg.click("#panel [data-a=cd-del]"); await pg.waitForTimeout(150);
    const st2 = await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")));
    ok(st2.contagens.length === 1 && !(await pg.$("#cdBox .cd-r")) && Object.keys(st2.apagados).length > 0, "Contagem: excluir tira a data e marca como apagada (não volta na sincronização)");
  }

  // 3. ajustes
  await pg.click("[data-a=ajustes]"); await pg.waitForTimeout(150); await semRolagem(pg, "Ajustes");
  ok((await pg.textContent("#panel")).includes("Exportar JSON"), "Ajustes tem exportar e importar");
  await pg.fill("form[data-f=ajustes] input[name=nome]", "Fulana"); await pg.click("form[data-f=ajustes] button[type=submit]");
  await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150);
  ok(await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).nome) === "Fulana", "nome dos Ajustes fica salvo");
  await mal(pg, "sos"); await pg.waitForTimeout(200); await pg.click("[data-a=q-go][data-k=menu]"); await pg.waitForTimeout(100);
  ok(!(await pg.textContent("#panel")).includes("Segura a onda"), "sem impulso configurado, o Reset não mostra essa opção");
  await pg.click("[data-a=q-end]"); await pg.waitForTimeout(100);

  // 4. importar arquivo
  const arqImp = path.join(os.tmpdir(), "atlas-teste-importar.json"); fs.writeFileSync(arqImp, JSON.stringify(FICTICIO));
  await pg.click("[data-a=ajustes]"); await pg.waitForTimeout(100);
  await pg.setInputFiles("#impF", arqImp); await pg.waitForTimeout(300);
  txt = await pg.textContent("#view");
  ok(txt.includes("Tarefa importada") && (await pg.textContent(".ini-l")).includes("Tarefa importada") && await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).nome) === "Pessoa Teste", "importação troca os dados");
  ok(txt.includes("Projetos") && txt.includes("Projeto X"), "projetos aparecem em seção própria");
  ok(await pg.getAttribute("a.app[href='https://exemplo.com/x']", "target") === "_blank", "projeto abre em outra aba");
  ok(await pg.getAttribute("a.app[href='../enem/']", "target") === null, "a Trilha abre dentro do ATLAS");
  await mal(pg, "sos"); await pg.waitForTimeout(200); await pg.click("[data-a=q-go][data-k=menu]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#panel")).includes("Vontade de testar"), "impulso dos Ajustes aparece no Reset");
  await pg.click("[data-a=q-go][data-k=urge]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#panel")).includes("Dica fictícia") && (await pg.textContent("#panel")).includes("Apoio fictício"), "dicas e apoio vêm dos Ajustes");
  await pg.click("[data-a=q-end]"); await pg.waitForTimeout(100);
  await pg.evaluate(() => location.hash = "rotina"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#view")).includes("Item fictício da revisão"), "revisão da semana vem dos Ajustes");

  // 4b. metas: destaque com foto, submeta com números da Trilha, mural Ir (dez/2026)
  {
    const png = path.join(os.tmpdir(), "atlas-teste-foto.png");
    fs.writeFileSync(png, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
    await pg.evaluate(() => localStorage.setItem("atlas:trilha:resumo", JSON.stringify({ v: 1, em: Date.now(), sims: 1, areas: { MT: { n: "Matemática", cf: 8, ct: 80, q: 120, ok: 84, nota: 610 } }, disc: {} })));
    await pg.evaluate(() => location.hash = "metas"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#view")).includes("Marque uma meta como principal"), "Metas sem principal: explica como destacar");
    await pg.click("[data-a=g-edit][data-id=g1]"); await pg.waitForTimeout(150);
    await pg.check("form[data-f=goal] input[name=destaque]"); await pg.fill("form[data-f=goal] input[name=data]", "2027-11-07");
    await pg.setInputFiles("#fotoF", png); await pg.waitForTimeout(400);
    ok((await pg.textContent("#toast")).includes("Foto pronta"), "foto escolhida fica pronta para salvar");
    await pg.click("form[data-f=goal] button[type=submit]"); await pg.waitForTimeout(250);
    ok(await pg.isVisible(".mhero") && (await pg.textContent(".mhero")).includes("Meta fictícia") && (await pg.textContent(".mhero")).includes("Faltam"), "meta principal em destaque, com os dias que faltam");
    ok(await pg.evaluate(() => { const i = document.querySelector(".mhero img.art"); return !!i && i.src.startsWith("data:image/jpeg"); }), "destaque mostra a foto escolhida");
    await pg.click(".mhero [data-a=sub-new]"); await pg.waitForTimeout(150);
    await pg.click("[data-a=sub-modelo][data-f=MT]"); await pg.waitForTimeout(150);
    ok(await pg.inputValue("form[data-f=sub] input[name=t]") === "Matemática afiada", "modelo preenche a submeta");
    await pg.click("form[data-f=sub] button[type=submit]"); await pg.waitForTimeout(200);
    const fol = await pg.textContent("#panel");
    ok(fol.includes("120 de 300") && fol.includes("70% de 70%") && fol.includes("610 de 700") && fol.includes("8 de 80"), "indicadores leem os números da Trilha");
    await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(100);
    ok((await pg.textContent(".mhero")).includes("Matemática afiada"), "submeta aparece no destaque com a porcentagem");
    // Sugerir para Economia: escolhe a universidade, confere e salva tudo de uma vez
    await pg.click(".mhero [data-a=sub-new]"); await pg.waitForTimeout(150);
    await pg.click("[data-a=sub-sugerir]"); await pg.waitForTimeout(150);
    let sug = await pg.textContent("#panel");
    ok(sug.includes("Metas para Economia") && sug.includes("839") && sug.includes("hoje 610 · faltam 310") && sug.includes("troca só os alvos"), "Sugerir mostra o corte da FEA-USP e compara com a nota da Trilha");
    await pg.click("[data-a=sug-ref][data-r=unifesp]"); await pg.waitForTimeout(150);
    sug = await pg.textContent("#panel");
    ok(sug.includes("792") && sug.includes("faltam 250"), "trocar para a Unifesp troca o corte e os alvos");
    await semRolagem(pg, "tela do Sugerir");
    await pg.click("[data-a=sug-salvar]"); await pg.waitForTimeout(250);
    ok((await pg.textContent("#toast")).includes("4 submetas novas, 1 com alvo novo"), "Salvar junta as submetas sem duplicar a de Matemática");
    const hero = await pg.textContent(".mhero");
    ok(hero.includes("Unifesp") && hero.includes("Sua média") && hero.includes("610") && hero.includes("Redação afiada") && (hero.match(/Matemática afiada/g) || []).length === 1, "destaque mostra o corte, a média prevista e as 5 submetas");
    const gs = await pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).goals.find(g => g.id === "g1"));
    await pg.click(".mhero [data-a=sub-open]:has-text('Redação afiada')"); await pg.waitForTimeout(150);
    await pg.fill("#panel form[data-f=ind-val] input", "880"); await pg.click("#panel form[data-f=ind-val] button"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#panel")).includes("880 de 920"), "nota da redação se digita direto (sem apertar + 880 vezes)");
    await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(100);
    ok((await pg.textContent(".mhero")).includes("com 2 de 5 notas") && (await pg.textContent(".mhero")).includes(String(Math.round((610 + 880) / 2))), "média prevista junta a nota da Trilha e a da redação");
    ok(gs.ref === "unifesp" && gs.subs.length === 5 && gs.subs[0].inds.find(i => i.k === "nota").alvo === 860, "referência e alvos ficam salvos na meta");
    await pg.click("[data-a=gtab][data-k=ir]"); await pg.waitForTimeout(100);
    await pg.click("[data-a=g-new]"); await pg.waitForTimeout(150);
    ok(await pg.inputValue("form[data-f=goal] select[name=lista]") === "ir", "+ Novo na aba Ir já vem como lugar para ir");
    await pg.fill("form[data-f=goal] input[name=t]", "Lugar fictício"); await pg.click("form[data-f=goal] button[type=submit]"); await pg.waitForTimeout(200);
    ok((await pg.textContent(".mural")).includes("Lugar fictício"), "lugar entra no mural com gravura");
    await pg.click(".mcard"); await pg.waitForTimeout(150);
    await pg.fill("#panel form[data-f=step] input", "Juntar o dinheiro"); await pg.click("#panel form[data-f=step] button"); await pg.waitForTimeout(150);
    ok((await pg.textContent("#panel")).includes("Juntar o dinheiro") && (await pg.textContent("#panel")).includes("0%"), "folha do mural se atualiza depois de um passo");
    await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(100);
    await semRolagem(pg, "#metas com destaque e mural");
    const peq = await pg.evaluate(() => [...document.querySelectorAll("#view *")].filter(e => e.offsetParent && !e.closest("svg") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => e.textContent.trim().slice(0, 30)));
    ok(!peq.length, "#metas sem letra menor que 12 px " + JSON.stringify(peq.slice(0, 5)));
    await pg.reload(); await pg.waitForTimeout(600); await pg.evaluate(() => location.hash = "metas"); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => !!document.querySelector(".mhero img.art")) && (await pg.textContent(".mhero")).includes("Matemática afiada"), "depois de recarregar: destaque, foto e submeta continuam");
    ok((await pg.textContent(".mhero")).includes("Corte · Unifesp"), "depois de recarregar: o corte escolhido continua");
    await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(200);
    ok((await pg.textContent("#view")).includes("Meta fictícia"), "Início mostra a meta principal em Para sonhar");
  }

  // 5. exportar
  await pg.click("[data-a=ajustes]"); await pg.waitForTimeout(100);
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-a=exportar]")]);
  const exp = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
  ok(exp.tipo === "atlas-hub" && exp.dados.tasks[0].t === "Tarefa importada" && /atlas-hub-\d{4}-\d{2}-\d{2}\.json/.test(dl.suggestedFilename()), "exportar baixa um JSON com os dados");
  ok(exp.fotos && /^data:image\/jpeg/.test(exp.fotos.g1 || "") && exp.dados.goals.find(g => g.id === "g1").subs.length === 5 && exp.dados.goals.find(g => g.id === "g1").ref === "unifesp", "exportar leva a foto, as submetas e o corte escolhido");
  await pg.click("#panel button[data-a=close]");

  // 6. abrir a Trilha e voltar
  await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150);
  await pg.click("a.app[href='../enem/']"); await pg.waitForURL("**/apps/enem/**"); await pg.waitForTimeout(400);
  ok(await pg.isVisible(".voltar-atlas") || await pg.isVisible("#gate"), "a Trilha abre (tela de entrada ou app)");
  await pg.evaluate("localStorage.setItem('quem','adm')"); await pg.reload(); await pg.waitForTimeout(400);
  ok(await pg.isVisible(".voltar-atlas"), "Trilha mostra o botão ← ATLAS");
  await semRolagem(pg, "Trilha com o botão ← ATLAS");
  await pg.click(".voltar-atlas"); await pg.waitForURL("**/apps/hub/**"); await pg.waitForTimeout(300);
  ok((await pg.textContent("#view")).includes("Tarefa importada"), "← ATLAS volta ao hub com os dados");
  for (const [app, nome] of [["financeiro", "Financeiro"], ["treino", "Treino"], ["ingles", "Inglês"]]) {
    await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("atlas:hub")); if (!s.apps.some(a => a.u === "../financeiro/")) { s.apps.push({ id: "fin", n: "Financeiro", u: "https://claude.ai/artifact/AAA", i: "coin", c: "#5A4410", k: "app" }, { id: "treino", n: "Treino", u: "https://claude.ai/artifact/BBB", i: "glove", c: "#5E2210", k: "app" }, { id: "x1", n: "Trilha Inglês", u: "https://claude.ai/artifact/CCC", i: "scroll", c: "#0C4A4C", k: "app" }); localStorage.setItem("atlas:hub", JSON.stringify(s)); } });
    await pg.goto(BASE + "apps/hub/"); await pg.waitForTimeout(400);
    const tile = await pg.$(`a.app[href='../${app}/']`);
    ok(tile && !(await tile.getAttribute("target")), nome + ": link antigo do artefato virou o app daqui e abre dentro do ATLAS");
    if (tile) { await tile.click(); await pg.waitForURL(`**/apps/${app}/**`); await pg.waitForTimeout(300); await pg.click("a.voltar"); await pg.waitForURL("**/apps/hub/**"); await pg.waitForTimeout(200); }
    ok(pg.url().includes("/apps/hub/"), nome + ": ← ATLAS volta ao hub");
  }

  // Diário (10/12/2026): já vem em Meus apps, abre dentro do ATLAS com a senha e volta
  { const tile = await pg.$("a.app[href='../diario/']");
    ok(tile && !(await tile.getAttribute("target")) && (await tile.textContent()).includes("Diário"), "Diário em Meus apps, abre dentro do ATLAS");
    if (tile) { await tile.click(); await pg.waitForURL("**/apps/diario/**"); await pg.waitForTimeout(400);
      ok(await pg.isVisible("#tranca") && await pg.isHidden("#app"), "o Diário abre pedindo senha");
      await pg.click("#tranca a.voltar"); await pg.waitForURL("**/apps/hub/**"); await pg.waitForTimeout(200); }
    ok(pg.url().includes("/apps/hub/"), "Diário: ← ATLAS na tela da senha volta ao hub"); }

  // Dieta (20/12/2026): já vem em Meus apps, com o emblema da romã, abre dentro do ATLAS e volta
  { const tile = await pg.$("a.app[href='../dieta/']");
    ok(tile && !(await tile.getAttribute("target")) && (await tile.textContent()).includes("Dieta"), "Dieta em Meus apps, abre dentro do ATLAS");
    ok(tile && !!(await tile.$("span.ico.emb svg")) && (await tile.innerHTML()).includes("#5A1A2E"), "Dieta com o emblema em gravura (romã, beterraba)");
    if (tile) { await tile.click(); await pg.waitForURL("**/apps/dieta/**"); await pg.waitForTimeout(400);
      ok(await pg.isVisible("#onb"), "a Dieta abre com o formulário da meta (aparelho sem dieta)");
      await pg.click("#oPular"); await pg.waitForTimeout(200);
      await pg.click("a.voltar"); await pg.waitForURL("**/apps/hub/**"); await pg.waitForTimeout(200); }
    ok(pg.url().includes("/apps/hub/"), "Dieta: ← ATLAS volta ao hub"); }

  // 7. modo offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(BASE + "apps/hub/").catch(() => { }); await p2.waitForTimeout(600);
  ok(((await p2.textContent("#view").catch(() => "")) || "").includes("Tarefa importada"), "abre sem internet");
  const fts = await p2.evaluate(async () => { await Promise.all(["16px Fraunces", "16px Figtree"].map(f => document.fonts.load(f).catch(() => []))); return [...document.fonts].filter(f => f.status === "loaded").map(f => f.family); });
  ok(fts.includes("Fraunces") && fts.includes("Figtree"), "fontes do visual carregam sem internet: " + fts.join(", "));
  await ctx.setOffline(false); await p2.close();

  // 7b. versão nova publicada (bug de 05/12/2026: o ATLAS não avisava e o app aberto ficava na versão velha)
  {
    await pg.goto(BASE + "apps/hub/"); await pg.evaluate(() => navigator.serviceWorker.ready); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => !!navigator.serviceWorker.controller), "app controlado pelo modo offline");
    ok(!(await pg.$("#nova-versao")), "sem versão nova, sem aviso");
    swExtra = "versao-de-teste-" + Date.now();
    await pg.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); // como voltar para o app
    await pg.waitForSelector("#nova-versao", { timeout: 8000 }).catch(() => { });
    ok(!!(await pg.$("#nova-versao")), "ao voltar para o app com versão nova publicada, aparece o aviso");
    ok(pg.url().includes("/apps/hub/") && (await pg.textContent("#view")).includes("Tarefa importada"), "o app não recarrega sozinho");
    await Promise.all([pg.waitForNavigation(), pg.click("#nova-versao")]); await pg.waitForTimeout(400);
    ok(!(await pg.$("#nova-versao")) && (await pg.textContent("#view")).includes("Tarefa importada"), "tocar no aviso atualiza e os dados continuam");
    swExtra = "";
  }
  await ctx.close();

  // 8. sincronização entre dois aparelhos usando a chave da Trilha
  const TK = "github_pat_" + "x".repeat(40);
  ({ ctx, pg } = await novo());
  await ctx.addInitScript(tk => { try { if (!localStorage.getItem("sync-token")) localStorage.setItem("sync-token", tk); } catch (e) { } }, TK);
  await pg.goto(BASE + "apps/hub/"); await pg.waitForTimeout(800);
  await pg.click("[data-a=ajustes]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#panel")).includes("chave do GitHub que você colou na Trilha"), "hub reaproveita a chave da Trilha");
  await pg.click("#panel button[data-a=close]");
  await pg.evaluate(() => location.hash = "tarefas"); await pg.waitForTimeout(100);
  await pg.fill("form[data-f=quick] input", "Feita no celular"); await pg.click("form[data-f=quick] button");
  await pg.evaluate(() => window.__atlas.sincronizar(true)); await pg.waitForTimeout(500);
  ok(gh.arquivo && JSON.parse(gh.arquivo).tasks.some(t => t.t === "Feita no celular"), "celular envia para o repositório");
  ok(gh.auth.every(a => a === "Bearer " + TK), "usa a chave certa");
  const { ctx: c2, pg: n2 } = await novo();
  await c2.addInitScript(tk => { try { localStorage.setItem("sync-token", tk); } catch (e) { } }, TK);
  await n2.goto(BASE + "apps/hub/"); await n2.waitForTimeout(1000); await n2.evaluate(() => location.hash = "tarefas"); await n2.waitForTimeout(200);
  ok((await n2.textContent("#view")).includes("Feita no celular"), "notebook recebe a tarefa do celular");
  await n2.fill("form[data-f=quick] input", "Feita no notebook"); await n2.click("form[data-f=quick] button");
  await n2.evaluate(() => window.__atlas.sincronizar(true)); await n2.waitForTimeout(500);
  await pg.fill("form[data-f=quick] input", "Outra do celular"); await pg.click("form[data-f=quick] button");
  await pg.evaluate(() => window.__atlas.sincronizar(true)); await pg.waitForTimeout(600);
  const fim = JSON.parse(gh.arquivo).tasks.map(t => t.t);
  ok(["Feita no celular", "Feita no notebook", "Outra do celular"].every(t => fim.includes(t)), "mudanças dos dois aparelhos se juntam: " + fim.join(", "));
  ok((await pg.textContent("#sync")).includes("Sincronizado"), "status mostra Sincronizado");
  {
    // bug de 05/12/2026: o que se cria enquanto a sincronização espera a internet sumia (uma submeta, no caso real)
    gh.atraso = 1500;
    await pg.fill("form[data-f=quick] input", "Antes da espera"); await pg.click("form[data-f=quick] button");
    const p = pg.evaluate(() => window.__atlas.sincronizar(true)); await pg.waitForTimeout(500);
    await pg.fill("form[data-f=quick] input", "Durante a espera"); await pg.click("form[data-f=quick] button");
    await p; gh.atraso = 0; await pg.waitForTimeout(400);
    ok((await pg.textContent("#view")).includes("Durante a espera"), "mudança feita durante a sincronização continua na tela");
    ok(JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:hub"))).tasks.some(t => t.t === "Durante a espera"), "e continua salva no aparelho");
    await pg.waitForTimeout(2500);
    ok(JSON.parse(gh.arquivo).tasks.some(t => t.t === "Durante a espera") && JSON.parse(gh.arquivo).tasks.some(t => t.t === "Antes da espera"), "e chega ao repositório na sincronização seguinte");
  }

  ok(erros.length === 0, "sem erros de página " + JSON.stringify(erros));
  await b.close(); srv.close();
  console.log(falhas.length ? "\nFALHAS: " + falhas.length : "\nTudo certo.");
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(1); });
