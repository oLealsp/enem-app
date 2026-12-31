// Navegador: ciclo de estudo na tela Hoje da Trilha (a vez, Começar, a roda andando, Já estudei, Deixar para depois, Ajustar a roda, plano antigo, resumo do ATLAS e cópias).
// Rodar: node apps/enem/testes/ciclo-navegador.js   (não roda no node --test; 360 px; dados fictícios; sem internet de fora; sai com 1 se algo falhar)
const { chromium } = require("playwright"), assert = require("node:assert/strict");
const { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js");
const C = require("../ciclo-logica.js"), SEED = require("../fonte/teste_seed.json");
const R = relatorio(), ok = (n, c, v) => R.ok(!!c, n + (c || v === undefined ? "" : " · veio " + JSON.stringify(v))), igual = (n, a, b) => { let c = true; try { assert.deepEqual(a, b); } catch (e) { c = false; } R.ok(c, n + (c ? "" : " · veio " + JSON.stringify(a) + ", esperado " + JSON.stringify(b))); };

const decidir = (n, c, v) => console.log((c ? "OK    " : "A DECIDIR ") + n + (c ? "" : " · veio " + JSON.stringify(v)));
const PADRAO = C.roda(), NOME = { MT: "Matemática", CN: "Natureza", CH: "Humanas", LC: "Linguagens", RD: "Redação" }, AREAS = ["MT", "LC", "CH", "CN", "RD"];
const PLANO = { 0: "CH", 1: "CH", 2: "CH", 3: "CH", 4: "CH", 5: "CH", 6: "CH" };   // o plano da semana de antes do ciclo: Humanas todo dia, para não depender do dia do teste

/* estado de antes do ciclo existir (sem o campo ciclo), montado com os dados fictícios */
function estadoAntigo() {
  const mapa = {}; for (const m of SEED.mapa.itens) mapa[m.conteudo] = { disciplina: m.disciplina, area: m.area, prioridade: m.prioridade, status: m.status, dominio: m.dominio, inicio: m.inicio };
  return { v: 2, packIds: [], tent: [], rev: {}, fav: {}, nota: {}, risc: {}, sims: [], rep: [], pref: { fs: 17 }, perfil: "Teste", bloco: "casa", foco: null, mapa, lac: SEED.lacunas.lacunas, seedOk: true, plano: PLANO,
    estudo: SEED.diario.sessoes.map(e => ({ ts: new Date(e.data).getTime(), data: e.data, titulo: e.titulo, disciplina: e.disciplina, min: e.min, resultado: e.resultado })) };
}

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/enem/", b = await chromium.launch(), fim = c => { srv.close(); process.exit(c); };
  setTimeout(() => { console.log("FALHA passou de 1 minuto"); fim(1); }, 58000).unref();
  const w = (p, ms) => p.waitForTimeout(ms || 100), S = (p, f) => p.evaluate(`(()=>{const S=__t.S();return ${f}})()`), txt = p => p.textContent("#app"), rota = p => p.evaluate(() => location.hash);
  const aparelho = async () => { const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, serviceWorkers: "block" }); await ctx.route(u => u.hostname !== "localhost", r => r.abort()); await ctx.addInitScript(() => { try { localStorage.setItem("quem", "adm"); } catch (e) {} }); return ctx; };
  const pronto = async p => { await p.waitForFunction(() => window.__t && document.querySelector("#app").children.length); await w(p, 250); };
  const pagina = async ctx => { const p = await ctx.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", e => R.erros.push(String(e.stack).slice(0, 300))); p.on("dialog", d => d.accept()); return p; };
  const vai = async (p, h) => { await p.evaluate(h => { if (location.hash === h) render(); else location.hash = h; }, h); await w(p, 150); };
  /* abre o que esconde o botão, como o dedo faria, e toca */
  const toca = async (p, act, v) => { const l = p.locator(`#app [data-act="${act}"]` + (v === undefined ? "" : `[data-v="${v}"]`)).first(); await l.evaluate(el => { const f = []; for (let d = el.closest("details"); d; d = d.parentElement.closest("details")) if (!d.open) f.unshift(d); f.forEach(d => d.querySelector(":scope > summary").click()); }); await l.click(); await w(p, 120); };
  const idb = (p, k, v) => p.evaluate(([k, v]) => new Promise((r, x) => { const q = indexedDB.open("enem-questoes", 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onerror = x; q.onsuccess = () => { const t = q.result.transaction("kv", "readwrite"), o = t.objectStore("kv"), g = v === null ? o.get(k) : o.put(v, k); t.oncomplete = () => { q.result.close(); r(g.result); }; }; }), [k, v === undefined ? null : v]);
  const recarrega = async p => { await p.evaluate(() => __t.flush()); await w(p, 150); await p.reload(); await pronto(p); };
  /* o que a tela mostra */
  const tela = p => p.evaluate(() => { const t = s => { const e = document.querySelector("#app .ci " + s); return e ? e.textContent.trim() : ""; }; return { titulo: t("h3"), area: t(".ci-a").split(" · ")[0], materia: t(".ci-a").split(" · ")[1] || "", c: t("h2"), feitas: t(".ci-n"), de: t(".ci-t"), arcos: document.querySelectorAll("#app .ci-roda path").length, prox: [...document.querySelectorAll("#app .ci-l b")].map(e => e.textContent), ok: !!document.querySelector("[data-act=ci-pula]"), pula: !!document.querySelector("[data-act=ci-pula]") }; });
  const resumo = p => p.evaluate(() => { __t.flush(); return JSON.parse(localStorage.getItem("atlas:trilha:resumo")); });
  const vez = async (p, n, feitas, area) => { const t = await tela(p); igual(n, [t.titulo, t.area, t.feitas], ["A vez é de", NOME[area], String(feitas)]); return t; };
  const estuda = async (p, min) => { await p.evaluate(m => { __t.S().foco.ini -= m * 60000; }, min); await vai(p, "#hoje"); await toca(p, "foco-fim"); };   // adianta o cronômetro e toca em Terminei
  const peso = (p, a) => p.evaluate(a => +document.querySelector(`[data-act=ci-mais][data-v=${a}]`).closest(".ci-p").querySelector("b").textContent, a);

  try {
    /* ---------- quem já usava a Trilha, com plano da semana ---------- */
    const ctx = await aparelho(), p = await pagina(ctx), antigo = estadoAntigo(), t0 = Date.now();
    await p.goto(new global.URL("/vazio", base).href); await idb(p, "estado", antigo); await p.goto(URL + "#hoje"); await pronto(p);
    let t = await vez(p, "a vez aparece na tela Hoje, começando em Matemática", 0, "MT"); ok("com o conteúdo, a roda de 12 e o botão Começar", t.c.length > 3 && t.arcos === 12 && t.de === "de 12" && await p.locator("[data-act=ea-ir]").count() === 1, t); igual("as três próximas, na ordem da roda", (await S(p, "cicloVez().p.slice(1,4).map(x=>x.a)")), PADRAO.slice(1, 4));
    igual("e a tela mostra os mesmos nomes", t.prox, (await S(p, "cicloVez().p.slice(1,4)")).map(x => x.a === "MT" || x.a === "RD" ? NOME[x.a] : x.d === "Geral" ? "Leitura" : x.d)); await R.semRolagem(p, "Hoje com o ciclo");
    const ini = await S(p, "S.ciclo.ini"); ok("o ciclo começa agora: as sessões antigas não contam", ini >= t0 && ini <= Date.now()); igual("o plano da semana continua guardado", await S(p, "S.plano"), PLANO); ok("mas não manda mais na tela", !/Hoje é dia de/.test(await txt(p)));
    await p.evaluate(() => __t.flush()); await w(p, 200); let g = await idb(p, "estado"); igual("gravado no aparelho: plano, histórico e mapa sem perder nada", [g.plano, g.estudo.length, Object.keys(g.mapa).length], [PLANO, antigo.estudo.length, Object.keys(antigo.mapa).length]); igual("e o ciclo também", g.ciclo, C.limpar({ ini }));

    /* ---------- resumo para o ATLAS ---------- */
    let r = (await resumo(p)).ciclo; ok("atlas:trilha:resumo leva o ciclo", !!r); igual("com a mesma vez da tela", [r.a, r.n, r.c, r.p.map(x => x.n), r.volta, r.k, r.t], ["MT", "Matemática", t.c, t.prox, 1, 0, 12]); ok("e a etapa do conteúdo", typeof r.et === "string" && r.et.length > 3 && (await txt(p)).includes("próxima etapa: " + r.et), r.et);

    /* ---------- Começar, terminar e a roda andar ---------- */
    await toca(p, "ea-ir"); igual("Começar liga o cronômetro na matéria e no conteúdo certos", await S(p, "[S.foco.area,S.foco.rot,S.foco.ref,S.foco.min]"), ["MT", t.c, "map:" + t.c, 25]); ok("e abre o conteúdo, com o tempo no topo", await rota(p) === "#conteudo" && await p.locator(".foco-bn #ft").count() === 1 && await S(p, "S.trSel") === t.c);
    const fi = await S(p, "S.foco.ini"); await recarrega(p); ok("recarregar não perde o cronômetro", await S(p, "S.foco&&S.foco.ini") === fi);
    await estuda(p, 25); igual("terminar registra 25 min em Matemática", await S(p, "(e=>[e.min,e.area,e.titulo])(S.estudo.at(-1))"), [25, "MT", t.c]); t = await vez(p, "e a roda anda para Natureza", 1, "CN"); igual("as próximas andam junto", await S(p, "cicloVez().p.slice(1,4).map(x=>x.a)"), PADRAO.slice(2, 5)); await R.semRolagem(p, "depois de terminar");
    r = (await resumo(p)).ciclo; igual("o resumo do ATLAS acompanha", [r.a, r.c, r.k], ["CN", t.c, 1]);
    const antes = await tela(p); await recarrega(p); igual("recarregar mantém a vez", await tela(p), antes);
    await toca(p, "ea-ir"); await estuda(p, 12); t = await vez(p, "12 min ainda não completam a vez", 1, "CN"); decidir("parou nos 12 min: a vez continua na mesma matéria e no mesmo conteúdo", t.c === antes.c, { antes: [antes.materia, antes.c], depois: [t.materia, t.c] }); await toca(p, "ea-ir"); await estuda(p, 12); await vez(p, "mais 12 min completam", 2, "MT");

    /* ---------- Já estudei e Deixar para depois ---------- */
    await toca(p, "je"); await toca(p, "ci-ok"); await vez(p, "Já estudei anda uma vez", 3, "LC"); ok("e avisa de quem é a vez agora", /Anotado\. Agora é /.test(await p.textContent("body")));
    await toca(p, "ci-pula"); await vez(p, "Deixar para depois passa a vez, sem contar como feita", 3, "MT"); igual("Linguagens foi para o fim da volta, e nada sumiu", await S(p, "[cicloVez().fila.at(-1).a,cicloVez().fila.length]"), ["LC", 9]);
    igual("as duas marcas ficam guardadas", await S(p, "S.ciclo.marcas.map(m=>[m.a,m.t])"), [["MT", "ok"], ["LC", "pulo"]]); const m0 = await tela(p); await recarrega(p); igual("recarregar mantém as marcas", await tela(p), m0);

    /* ---------- estudar outra coisa ---------- */
    for (const a of AREAS) { await toca(p, "ea-area", a); t = await tela(p); ok(`trocar para ${NOME[a]} mostra a área`, t.area === NOME[a] && (a === "MT" ? t.titulo === "A vez é de" && t.ok : t.titulo === "Estudar agora" && !t.ok && !t.pula && await p.locator("[data-act=ci-volta]").count() === 1), t); await R.semRolagem(p, "Hoje › " + NOME[a]); }
    await toca(p, "ea-area", "OU"); ok("Outro pede o que vai estudar", await p.locator("#fo-t").count() === 1); await R.semRolagem(p, "Hoje › Outro"); await toca(p, "ci-volta"); igual("Voltar para a vez da roda", await tela(p), m0);
    await toca(p, "ea-area", "CH"); await toca(p, "ea-ir"); igual("Começar vale para a área escolhida", await S(p, "S.foco.area"), "CH"); await estuda(p, 25); await vez(p, "estudar Humanas fora de ordem marca a vez dela e a atual continua", 4, "MT");

    /* ---------- Ajustar a roda ---------- */
    await toca(p, "ci-menos", "CN"); t = await vez(p, "menos uma de Natureza começa uma volta nova", 0, "MT"); ok("com 11 vezes, e o ajuste continua aberto", t.arcos === 11 && t.de === "de 11" && await peso(p, "CN") === 2 && await p.locator("#ci-aj").getAttribute("open") !== null, t); await R.semRolagem(p, "Ajustar a roda aberto");
    await toca(p, "ci-mais", "RD"); ok("mais uma de Redação", await peso(p, "RD") === 2 && (await tela(p)).arcos === 12); for (let i = 0; i < 4; i++) await toca(p, "ci-mais", "MT"); ok("Matemática para em 8", await peso(p, "MT") === 8 && await p.locator("[data-act=ci-mais][data-v=MT]").isDisabled()); await toca(p, "ci-padrao"); igual("Voltar ao sugerido", await S(p, "S.ciclo.pesos"), C.PESOS);
    for (const [a, n] of [["CN", 3], ["CH", 2], ["LC", 2], ["RD", 1]]) for (let i = 0; i < n; i++) await toca(p, "ci-menos", a); ok("dá para deixar uma área só, sem quebrar", await p.locator("[data-act=ci-menos][data-v=CN]").isDisabled() && (await tela(p)).arcos === 4 && igualJ(await S(p, "cicloVez().seq"), ["MT", "MT", "MT", "MT"]));
    for (let i = 0; i < 3; i++) await toca(p, "ci-menos", "MT"); t = await tela(p); ok("e uma vez só", await p.locator("[data-act=ci-menos][data-v=MT]").isDisabled() && t.area === "Matemática" && await p.locator(".ci-roda circle").count() === 1, t); await R.semRolagem(p, "roda de uma vez só");
    await toca(p, "ci-padrao"); await toca(p, "ci-menos", "CH"); await toca(p, "je"); await toca(p, "ci-ok");
    igual("as marcas de antes do ajuste continuam guardadas", await S(p, "S.ciclo.marcas.length"), 3); const cfg = await S(p, "S.ciclo"), ligada = await tela(p);

    /* ---------- desligar e religar ---------- */
    await toca(p, "ci-off"); t = await tela(p); ok("desligar volta para o plano da semana", t.titulo === "Estudar agora" && t.area === "Humanas" && /Hoje é dia de Humanas, pelo seu plano da semana/.test(await txt(p)) && !t.arcos && !t.ok, t); igual("com o plano antigo inteiro nos sete dias", await p.$$eval("[id^=pl-]", l => l.map(x => x.value)), Object.values(PLANO)); await R.semRolagem(p, "ciclo desligado");
    ok("sem ciclo no resumo do ATLAS", !(await resumo(p)).ciclo); await recarrega(p); ok("recarregar mantém desligado", (await tela(p)).titulo === "Estudar agora" && await S(p, "S.ciclo.off") === true); await toca(p, "ci-liga"); igual("religar volta para a mesma vez", await tela(p), ligada); igual("com os mesmos pesos, começo e marcas", await S(p, "[S.ciclo.pesos,S.ciclo.ini,S.ciclo.marcas,S.ciclo.off]"), [cfg.pesos, cfg.ini, cfg.marcas, false]); igual("e o plano segue guardado", await S(p, "S.plano"), PLANO);

    /* ---------- backup e restauração ---------- */
    const x = await S(p, "S.ciclo"), vista = await tela(p); await vai(p, "#dados"); await toca(p, "backup"); const bk = await p.inputValue("#bk"); igual("o backup leva ciclo e plano", [JSON.parse(bk).ciclo, JSON.parse(bk).plano], [x, PLANO]);
    const c2 = await aparelho(), q = await pagina(c2); await q.goto(URL + "#dados"); await pronto(q); const restaura = async o => { await vai(q, "#dados"); await q.locator("#rs").evaluate((e, v) => { e.value = v; }, o); await toca(q, "restaurar"); await toca(q, "restaurar"); await w(q, 200); };
    ok("aparelho novo começa com um ciclo próprio", await S(q, "S.ciclo.ini>0&&!S.ciclo.marcas.length")); await restaura(bk); igual("restaurar traz ciclo e plano", await S(q, "[S.ciclo,S.plano]"), [x, PLANO]); await vai(q, "#hoje"); igual("e a mesma vez na tela", await tela(q), vista); await recarrega(q); igual("também depois de recarregar", await tela(q), vista);
    const velho = JSON.parse(bk); delete velho.ciclo; await restaura(JSON.stringify(velho)); igual("backup de antes do ciclo não apaga o ciclo atual", await S(q, "S.ciclo"), x);
    /* cópia automática de antes do ciclo existir */
    const dados = estadoAntigo(); await q.evaluate(() => __t.flush()); await w(q, 150); await idb(q, "copias", [{ dia: "2026-12-29", rot: "", dados }]); await recarrega(q); await vai(q, "#dados"); const i = (await idb(q, "copias")).findIndex(c => c.dia === "2026-12-29"); await toca(q, "rest-copia", i); await w(q, 200);
    igual("voltar para uma cópia de antes do ciclo mantém o ciclo e traz o resto", await S(q, "[S.ciclo,S.estudo.length]"), [x, dados.estudo.length]); await vai(q, "#hoje"); ok("e a tela Hoje abre", (await tela(q)).titulo === "A vez é de");
    if (process.env.FOTO) await p.goto(URL + "#hoje").then(() => pronto(p)).then(() => p.screenshot({ path: process.env.FOTO, fullPage: true }));
  } catch (e) { R.ok(false, "o teste parou: " + String(e.stack).slice(0, 500)); }
  await b.close(); fim(R.fim());
})();
function igualJ(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
