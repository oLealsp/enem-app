// Navegador: aulas completas em arquivos separados. Abrir, falhar e tentar de novo, abrir por file://, funcionar sem internet
// (service worker), atualizar baixando só a aula que mudou, e a gravação cancelada no banco de verdade.
// Rodar de apps/enem/: node fonte/teste_aulas.cjs   (Playwright do Node e python3; dados fictícios; a versão "nova" é montada
// pelo build.py numa cópia na pasta temporária, apagada no fim; sai com 1 se algo falhar)
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), os = require("os"), path = require("path"), { execFileSync } = require("child_process"), { pathToFileURL } = require("url");
const { relatorio } = require(path.join(__dirname, "../../../shared/testes/apoio-navegador.js"));
const { RAIZ: ENEM, nome, doIndex, doSw } = require("../testes/apoio-aulas.js");
const AULAS = require("./dados/aulas.json"), CS = Object.keys(AULAS), REPO = path.resolve(ENEM, "../.."), PREFIXO = "/atlas/apps/enem/";
const R = relatorio(), ok = (n, c) => R.ok(!!c, n), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".css": "text/css", ".woff2": "font/woff2" };

/* servidor próprio de cada teste: escolhe a versão publicada, dá 404 de propósito, derruba a internet e anota as aulas pedidas */
async function publica() {
  const s = { enem: ENEM, fora: false, nega: new Set(), aulas: [] };
  s.srv = http.createServer((q, r) => {
    if (s.fora) return q.socket.destroy();
    const u = decodeURIComponent(q.url.split("?")[0]); if (!u.startsWith("/atlas/")) { r.writeHead(404); return r.end(); }
    if (u.startsWith(PREFIXO + "aulas/")) s.aulas.push(q.url.slice(PREFIXO.length));
    let f = u.startsWith(PREFIXO) ? path.join(s.enem, u.slice(PREFIXO.length)) : path.join(REPO, u.slice(7)); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (s.nega.has(path.basename(f)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); fs.createReadStream(f).pipe(r);   // no-store: só o cache do app conta
  });
  await new Promise(k => s.srv.listen(0, k)); s.url = `http://localhost:${s.srv.address().port}${PREFIXO}`; return s;
}

(async () => {
  const b = await chromium.launch(), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "aulas-")), servs = [];
  const fim = c => process.exit(c); process.on("exit", () => fs.rmSync(TMP, { recursive: true, force: true }));
  setTimeout(() => { console.log("FALHA passou de 1 minuto"); fim(1); }, 60000).unref();
  const w = (p, ms) => p.waitForTimeout(ms || 80), S = (p, f) => p.evaluate(`(()=>{const S=__t.S();return ${f}})()`), txt = p => p.textContent("#app");
  const aparelho = async sw => { const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: sw ? "allow" : "block" }); await ctx.route(/youtube|github|google/, r => r.abort()); await ctx.addInitScript(() => { try { localStorage.setItem("quem", "adm"); } catch (e) {} }); return ctx; };
  const abre = async (ctx, url) => { const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300))); p.on("dialog", d => d.accept()); await p.goto(url); await pronto(p); return p; };
  const pronto = async p => { await p.waitForFunction(() => window.__t && document.querySelector("#app").children.length); await w(p, 250); };
  const naAula = (p, c, m) => p.evaluate(([c, m]) => { const S = __t.S(); S.trSel = c; if (m) S.mapa[c] = m; if (location.hash === "#aula") render(); else location.hash = "#aula"; }, [c, m]);
  // entra pelo botão do conteúdo, como no uso (o toque é que manda salvar)
  const entra = async (p, c, m) => { await p.evaluate(([c, m]) => { const S = __t.S(); S.trSel = c; S.mapa[c] = m; location.hash = "#conteudo"; }, [c, m]); await p.waitForSelector("[data-act=aula]", { state: "attached" }); await w(p); await p.evaluate(() => document.querySelectorAll("#app details").forEach(d => { d.open = true; })); await p.click("[data-act=aula]"); };
  // espera a aula c aparecer com o texto certo da parte i; devolve false se não abrir
  const abriu = (p, aulas, c, i = 0) => p.waitForFunction(([t, n]) => { const a = document.querySelector("#app .qbar"); return a && a.textContent.includes(t) && document.querySelector("#app .au") && document.querySelectorAll("#app .au-nav button").length === n; }, [`Parte ${i + 1} de ${aulas[c].partes.length} · ${aulas[c].partes[i].n}`, aulas[c].partes.length], { timeout: 3000 }).then(() => true, () => false);
  const abreTodas = async (p, aulas, menos = []) => { const nao = []; for (const c in aulas) if (!menos.includes(c)) { await naAula(p, c, { status: "Em estudo", etapas: {} }); if (!(await abriu(p, aulas, c))) nao.push(c); } return nao; };
  const aviso = p => p.waitForSelector("[data-act=au-tenta]", { timeout: 4000 }).then(() => true, () => false);
  const site = async () => { const s = await publica(); servs.push(s.srv); return s; };

  const semRede = async () => {   /* ---------- c) abrir, falhar e tentar de novo ---------- */
    const s = await site(), ctx = await aparelho(false), c = CS.find(x => AULAS[x].partes.length > 3), arq = nome(c), J = JSON.stringify(c), ponto = { p: 2, mx: 3, ab: { "0-1": true }, esc: 1, ts: 1700000000000 }, P = `S.mapa[${J}].aula`;
    const gravado = p => p.evaluate(c => new Promise(r => { const q = indexedDB.open("enem-questoes", 1); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("estado"); g.onsuccess = () => { q.result.close(); r(g.result && g.result.mapa[c] && g.result.mapa[c].aula); }; }; }), c);
    let p = await abre(ctx, s.url + "#trilha"); await w(p, 300); ok("abrir o app não baixa nenhuma aula", !s.aulas.length);
    s.nega.add(arq); await p.evaluate(([c, m]) => { const S = __t.S(); S.trSel = c; S.mapa[c] = m; location.hash = "#conteudo"; }, [c, { status: "Em estudo", etapas: {}, aula: ponto }]); await w(p, 300);
    ok("abrir o conteúdo já pede a aula, só a dele", s.aulas.length >= 1 && s.aulas.every(u => u === doIndex().aulas[c].arq));
    await p.evaluate(() => document.querySelectorAll("#app details").forEach(d => { d.open = true; })); ok("sem a aula, o Resumo para revisar continua lá", await p.locator("details[data-k=rsm] .txt-c").isVisible());
    ok("o botão já sabe a parte", /Continuar na parte 3 de/.test(await p.textContent("[data-act=aula]"))); await p.click("[data-act=aula]");
    ok("arquivo bloqueado: aparece o aviso com Tentar de novo", await aviso(p) && /não abriu/.test(await txt(p)) && !(await p.$("#app .au"))); await R.semRolagem(p, "aviso da aula que não abriu");
    const n0 = s.aulas.length; await p.click("[data-act=au-tenta]"); await w(p, 300); ok("tentar de novo pede outra vez e, ainda sem arquivo, o aviso volta", s.aulas.length === n0 + 1 && await aviso(p));
    await p.click("[data-act=au-sair]"); await w(p, 300); await p.evaluate(() => { location.hash = "#aula"; }); ok("sair e voltar mostra o aviso, sem ficar abrindo para sempre", await aviso(p));
    await p.evaluate(() => __t.flush()); await w(p, 300); ok("o ponto salvo não mudou, na memória e no aparelho", igual(await S(p, P), ponto) && igual(await gravado(p), ponto));
    await p.reload(); await pronto(p); ok("recarregar sem o arquivo: aviso, e o ponto igual", await aviso(p) && igual(await S(p, P), ponto));
    s.nega.clear(); await p.click("[data-act=au-tenta]"); ok("arquivo de volta: Tentar de novo abre na parte 3", await abriu(p, AULAS, c, 2)); await p.evaluate(() => __t.flush()); await w(p, 200); ok("e o ponto continua igual", igual(await S(p, P), ponto) && igual(await gravado(p), ponto));
    const n1 = s.aulas.length; await p.click("[data-act=au-sair]"); await w(p); await naAula(p, c); ok("aula que já abriu não é pedida de novo na mesma visita", await abriu(p, AULAS, c, 2) && s.aulas.length === n1);
    // internet lenta: mostra que está abrindo, e trocar de conteúdo no meio não mistura as aulas
    const [c1, c2] = CS.filter(x => x !== c); let solta; const espera = new Promise(r => { solta = r; }); await ctx.route("**/aulas/" + nome(c1) + "*", async r => { await espera; await r.continue(); });
    await naAula(p, c1); await w(p, 200); ok("internet lenta: mostra Abrindo a aula…", /Abrindo a aula…/.test(await txt(p)) && !(await p.$("[data-act=au-tenta]"))); await naAula(p, c2); ok("outra aula abre enquanto a primeira não chega", await abriu(p, AULAS, c2));
    solta(); await p.waitForFunction(c => (window.AULA_DADOS || {})[c], c1); await w(p); ok("a primeira chegando depois não toma o lugar da que está na tela", await abriu(p, AULAS, c2)); await naAula(p, c1); ok("e abre quando for a vez dela", await abriu(p, AULAS, c1)); await ctx.close();
  };

  const direto = async () => {   /* ---------- c) aberto direto do arquivo ---------- */
    const ctx = await aparelho(false), p = await abre(ctx, pathToFileURL(path.join(ENEM, "index.html")).href + "#trilha"), nao = await abreTodas(p, AULAS);
    ok(`por file://, as ${CS.length} aulas abrem ` + nao, p.url().startsWith("file:") && !nao.length); await ctx.close();
  };

  const NOVA = path.join(TMP, "apps/enem"), nova = JSON.parse(JSON.stringify(AULAS)), MUDA = CS[1], SAI = CS[2], ENTRA = ["CH", "CN", "LC", "MT"].flatMap(a => Object.keys(require(`./dados/conteudos-${a}.json`))).find(c => !AULAS[c]), MARCA = "Parte trocada no teste";
  const versaoNova = () => {   /* ---------- o build.py de verdade, com uma aula alterada, uma tirada e uma nova ---------- */
    fs.mkdirSync(NOVA, { recursive: true }); for (const x of fs.readdirSync(ENEM)) if (!["packs", "testes"].includes(x)) fs.cpSync(path.join(ENEM, x), path.join(NOVA, x), { recursive: true, filter: f => !/__pycache__|\.png$|[\\/]inep/.test(f) });
    const monta = () => { execFileSync("python3", ["-B", "build.py"], { cwd: path.join(NOVA, "fonte"), stdio: "pipe" }); fs.copyFileSync(path.join(NOVA, "fonte/index.html"), path.join(NOVA, "index.html")); };
    const foto = d => fs.readdirSync(path.join(d, "aulas")).sort().map(f => [f, fs.readFileSync(path.join(d, "aulas", f), "utf8")]).concat([["index", fs.readFileSync(path.join(d, "index.html"), "utf8")], ["sw", fs.readFileSync(path.join(d, "sw.js"), "utf8")]]);
    monta(); ok("montar de novo sem mudar nada dá exatamente o que está publicado (index.html, sw.js e aulas/)", igual(foto(NOVA), foto(ENEM)));
    nova[MUDA].partes[0].n = MARCA; delete nova[SAI]; if (ENTRA) nova[ENTRA] = Object.assign({}, AULAS[CS[0]], { t: "Aula nova de teste" });
    fs.writeFileSync(path.join(NOVA, "fonte/dados/aulas.json"), JSON.stringify(nova)); fs.writeFileSync(path.join(NOVA, "aulas/feita-a-mao.js"), "// escrita à mão\n"); monta();
    ok("build: aula tirada perde o arquivo, a nova ganha, e arquivo feito à mão fica", igual(fs.readdirSync(path.join(NOVA, "aulas")).sort(), Object.keys(nova).map(nome).concat("feita-a-mao.js").sort()));
    const v = fs.readFileSync(path.join(NOVA, "sw.js"), "utf8"); fs.writeFileSync(path.join(NOVA, "sw.js"), v.replace(/^const V='enem-app-v\d+'/, "const V='enem-app-v99999'"));
    const a = doSw(), d = doSw(NOVA); ok("só mudam o endereço da aula alterada, o da tirada e o da nova", igual(d.filter(x => !a.includes(x)).map(x => x.split("?")[0]).sort(), [MUDA, ENTRA].filter(Boolean).map(c => "aulas/" + nome(c)).sort()) && a.filter(x => !d.includes(x)).length === 2);
    if (!ENTRA) {   // todos os conteúdos já têm aula: a que saiu volta como se fosse nova, e depois sai outra vez
      const poe = x => { fs.writeFileSync(path.join(NOVA, "fonte/dados/aulas.json"), JSON.stringify(x)); monta(); }; poe(Object.assign({}, nova, { [SAI]: AULAS[SAI] })); const e = doSw(NOVA);
      ok("build: aula que entra ganha o arquivo e só o endereço dela aparece", fs.existsSync(path.join(NOVA, "aulas", nome(SAI))) && igual(e.filter(x => !d.includes(x)).map(x => x.split("?")[0]), ["aulas/" + nome(SAI)]) && d.every(x => e.includes(x)));
      poe(nova); ok("e, tirada de novo, tudo volta ao que era", igual(doSw(NOVA), d) && !fs.existsSync(path.join(NOVA, "aulas", nome(SAI))));
    }
  };

  const V = fs.readFileSync(path.join(ENEM, "sw.js"), "utf8").match(/^const V='([^']+)'/)[1];
  const ativo = p => p.evaluate(() => Promise.race([new Promise((k, x) => setTimeout(() => x(new Error("o modo offline não instalou em 10 s")), 10000)), navigator.serviceWorker.ready.then(r => new Promise(k => { const v = () => r.active.state === "activated" ? k(true) : setTimeout(v, 30); v(); }))]));
  const guardadas = (p, v) => p.evaluate(async v => (await (await caches.open(v)).keys()).map(r => r.url).filter(u => /\/aulas\//.test(u)).map(u => u.slice(u.indexOf("aulas/"))).sort(), v);
  const caixas = p => p.evaluate(async () => (await caches.keys()).sort());

  const semInternet = async () => {   /* ---------- d) sem internet, versão nova ---------- */
    const s = await site(), ctx = await aparelho(true), OUTROS = ["atlas-hub-v1", "treino-v9", "diario-enem-v2"];
    let p = await ctx.newPage(); await p.goto(s.url + "manifest.webmanifest"); await p.evaluate(async l => { for (const n of l) await (await caches.open(n)).put("/atlas/teste-" + n, new Response("dado de " + n)); }, OUTROS.concat("enem-app-v1")); await p.close();
    const outros = async p => { const k = await caixas(p); return OUTROS.every(n => k.includes(n)) && await p.evaluate(async l => { for (const n of l) { const m = await (await caches.open(n)).match("/atlas/teste-" + n); if (!m || await m.text() !== "dado de " + n) return false; } return true; }, OUTROS); };
    p = await abre(ctx, s.url + "#trilha"); await ativo(p); await w(p, 200);
    ok("primeira visita: todas as aulas guardadas, cada uma baixada uma vez", igual(await guardadas(p, V), doSw().sort()) && igual([...s.aulas].sort(), doSw().sort())); ok("o cache velho da Trilha sai e os dos outros apps ficam, com o conteúdo", !(await caixas(p)).includes("enem-app-v1") && await outros(p));
    s.fora = true; s.aulas = []; await p.reload(); await pronto(p); ok("sem internet, o app abre", await p.evaluate(() => !!navigator.serviceWorker.controller)); const nao = await abreTodas(p, AULAS); ok(`sem internet, as ${CS.length} aulas abrem, mesmo nunca abertas antes ` + nao, !nao.length);
    const ponto = { p: 1, mx: 2, ab: {}, ts: 1700000000000 }; await entra(p, MUDA, { status: "Em estudo", etapas: {}, aula: ponto });
    s.fora = false; s.enem = NOVA; s.aulas = []; await p.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); ok("versão nova: aparece o aviso", !!(await p.waitForSelector("#nova-versao").catch(() => 0))); await p.waitForFunction(async () => (await caches.keys()).filter(k => k.startsWith("enem-")).join() === "enem-app-v99999");
    const novos = doSw(NOVA).filter(x => !doSw().includes(x)); ok(`só a aula alterada e a nova são baixadas (${s.aulas.length} de ${doSw(NOVA).length})`, igual([...s.aulas].sort(), novos.sort())); ok("a versão nova guarda exatamente a lista dela", igual(await guardadas(p, "enem-app-v99999"), doSw(NOVA).sort()));
    ok("a aula aberta continua na tela, no mesmo ponto", await abriu(p, AULAS, MUDA, 1)); await Promise.all([p.waitForNavigation(), p.click("#nova-versao")]); await pronto(p); ok("depois de atualizar, volta na mesma parte", await abriu(p, nova, MUDA, 1) && igual(await S(p, `S.mapa[${JSON.stringify(MUDA)}].aula`), ponto));
    s.fora = true; await p.reload(); await pronto(p); const nao2 = await abreTodas(p, nova); ok("sem internet na versão nova, todas abrem, com a alterada atualizada " + nao2, !nao2.length && await p.evaluate(([c, t]) => window.AULA_DADOS[c].partes[0].n === t, [MUDA, MARCA])); ok("os caches dos outros apps continuam", await outros(p)); await ctx.close();
  };

  const com404 = async () => {   /* ---------- d) uma aula com erro 404 ---------- */
    const s = await site(), ctx = await aparelho(true), RUIM = CS[CS.length - 1], arq = doIndex().aulas[RUIM].arq; s.nega.add(nome(RUIM));
    const p = await abre(ctx, s.url + "#trilha"); await ativo(p); await w(p, 200); ok("aula com 404: o app instala, com todas as outras guardadas", igual(await guardadas(p, V), doSw().filter(x => x !== arq).sort()));
    s.fora = true; await p.reload(); await pronto(p); const nao = await abreTodas(p, AULAS, [RUIM]); ok("sem internet, as outras abrem " + nao, !nao.length); await naAula(p, RUIM, { status: "Em estudo", etapas: {} }); ok("e a que faltou mostra o aviso", await aviso(p));
    s.fora = false; await p.click("[data-act=au-tenta]"); ok("com internet e ainda 404, o aviso continua, e o erro não é guardado", await aviso(p) && !(await guardadas(p, V)).includes(arq)); s.nega.clear(); await p.click("[data-act=au-tenta]"); ok("arquivo de volta: a aula abre", await abriu(p, AULAS, RUIM)); await p.click(".au-pe .pri"); await w(p, 600);   // aparelho zerado: espera a primeira gravação de todas
   
    s.fora = true; await p.reload(); await pronto(p); ok("e passa a abrir sem internet, na parte em que parou", await abriu(p, AULAS, RUIM, 1)); await ctx.close();
  };

  const cancelada = async () => {   /* ---------- e) gravação cancelada no IndexedDB de verdade ---------- */
    const s = await site(), ctx = await aparelho(false), p = await abre(ctx, s.url + "#trilha"), H = fs.readFileSync(path.join(ENEM, "index.html"), "utf8"), tira = (a, z) => { const i = H.indexOf(a); return H.slice(i, H.indexOf(z, i) + z.length); };
    const r = await p.evaluate(async ([cI, cF]) => { const bd = await new Promise(k => { const q = indexedDB.open("teste-cancelada", 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onsuccess = () => k(q.result); });
      const idb = new Function("db", cI + "return idb")(bd), fidb = new Function("fdb", cF + "return fidb")(bd), lim = x => Promise.race([x, new Promise(k => setTimeout(() => k("sem resposta"), 1000))]), T = IDBTransaction.prototype, O = IDBObjectStore.prototype, { commit } = T, { put, delete: del } = O;
      const o = [await lim(idb.put("a", 1)), await lim(fidb.put("b", 2))];   // normais
      T.commit = undefined; const corta = f => function (...a) { const q = f.apply(this, a); q.addEventListener("success", () => this.transaction.abort()); return q; }; O.put = corta(put); O.delete = corta(del);   // o aparelho cancela depois do pedido pronto: só o onabort avisa
      o.push(await lim(idb.put("a", 9)), await lim(idb.del("a")), await lim(fidb.put("b", 9))); T.commit = commit; O.put = put; O.delete = del; o.push(await idb.get("a"), await fidb.get("b"), await lim(idb.del("a")), await idb.get("a")); return o; }, [tira("const idb={", "\n};"), tira("const fidb={", "})};")]);
    ok("gravação cancelada: idb.put, idb.del e fidb.put respondem false, e o que havia fica " + JSON.stringify(r), igual(r, [true, true, false, false, false, 1, 2, true, null])); await ctx.close();
  };

  try { versaoNova(); } catch (e) { console.log("FALHA montar a versão nova: " + String(e.stderr || e.stack).slice(-400)); fim(1); }
  const nomes = { semRede, direto, semInternet, com404, cancelada };
  await Promise.all(Object.entries(nomes).map(([n, f]) => f().catch(e => ok(`${n} parou: ${String(e.message).split("\n")[0]}`, false))));
  await b.close(); servs.forEach(x => x.close()); fim(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
