// Teste do Diário num navegador de verdade (tela de celular, dados fictícios).
// Rodar na raiz do repositório: node apps/diario/testes/navegador.js
const { chromium } = require("playwright");
const fs = require("fs");
const { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js");

(async () => {
  const { srv, base } = await servidor(), URL = base + "apps/diario/";
  const R = relatorio(), ok = R.ok.bind(R);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
  await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  // hábitos fictícios no ATLAS (mesmo aparelho): Treinar feito hoje, Ler não
  await ctx.addInitScript(() => {
    if (localStorage.getItem("atlas:hub")) return;
    const d = new Date(), iso = x => x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
    const log = {}, dias = {};
    for (let i = 1; i <= 8; i++) { const x = new Date(d); x.setDate(d.getDate() - i); if (i % 2) log[iso(x)] = 1; dias[iso(x)] = { humor: i % 2 ? 5 : 2, emo: [i % 2 ? "focado" : "cansado"], txt: "dia de teste " + i, bom: "", em: 1 }; }
    log[iso(d)] = 1;
    // Destino do ATLAS: recaídas nos dias 2 e 4 atrás (dias de humor 2), limpo desde então
    const q = n => { const x = new Date(d); x.setDate(d.getDate() - n); x.setHours(21, 0, 0, 0); return x.getTime(); };
    const destino = [{ id: "z1", n: "Item fictício", ini: q(2), rec: 0, quedas: [q(4), q(2)], criado: q(10) }];
    localStorage.setItem("atlas:hub", JSON.stringify({ v: 3, destino, habits: [{ id: "h1", n: "Treinar", type: "bool", log }, { id: "h2", n: "Ler", type: "num", target: 10, tmode: "min", log: {} }] }));
    localStorage.setItem("atlas:diario", JSON.stringify({ v: 1, dias }));
  });
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); pg.on("dialog", d => d.accept());
  const est = () => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:diario") || "null"));
  const hoje = await pg.evaluate(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); });

  // 1. primeira vez: cria a senha, com código de recuperação
  await pg.goto(URL); await pg.waitForTimeout(500);
  ok(await pg.isVisible("#fCriar") && await pg.isHidden("#app") && await pg.isHidden("#nav"), "primeira vez: pede para criar a senha e não mostra nada do diário");
  ok(!/claude|notion/i.test(await pg.content()), "nada do Claude nem do Notion na página");
  ok((await pg.getAttribute("#tranca a.voltar", "href")) === "../hub/", "← ATLAS também na tela da senha");
  await pg.fill("#cSenha", "12"); await pg.fill("#cSenha2", "12"); await pg.click("#fCriar button[type=submit]"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#cErro")).includes("4 caracteres"), "senha curta não vale");
  await pg.fill("#cSenha", "lua cheia"); await pg.fill("#cSenha2", "lua cheio"); await pg.click("#fCriar button[type=submit]"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#cErro")).includes("diferentes"), "as duas senhas precisam bater");
  await pg.fill("#cSenha2", "lua cheia"); await pg.click("#fCriar button[type=submit]"); await pg.waitForTimeout(900);
  const codigo = (await pg.textContent("#codTxt")).trim();
  ok(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(codigo) && await pg.isDisabled("#codSeguir"), "mostra o código de recuperação; só segue depois de marcar que anotou");
  const cfg = await pg.evaluate(() => localStorage.getItem("atlas:diario:senha"));
  ok(cfg && !cfg.includes("lua") && !cfg.includes(codigo), "a senha e o código não ficam guardados, só o resumo");
  await pg.check("#codOk"); await pg.click("#codSeguir"); await pg.waitForTimeout(400);
  ok(await pg.isVisible("#app") && await pg.isVisible("#t-hoje"), "abre na aba Hoje");
  ok((await pg.textContent("#codTxt")) === "", "o código some da página");

  // 2. Hoje: humor, emoções, texto e coisa boa, salvos enquanto escreve
  await pg.click("[data-hum='4']"); await pg.click("[data-emo='focado']"); await pg.click("[data-emo='grato']");
  await pg.fill("#dTxt", "Estudei matemática de manhã e treinei à tarde."); await pg.fill("#dBom", "Almoço com a família"); await pg.waitForTimeout(500);
  let e = await est();
  ok(e.dias[hoje] && e.dias[hoje].humor === 4 && e.dias[hoje].emo.join() === "focado,grato" && e.dias[hoje].txt.startsWith("Estudei") && e.dias[hoje].bom === "Almoço com a família", "humor, emoções, texto e coisa boa salvos enquanto escreve");
  ok((await pg.textContent("#dPal")).includes("8 palavras"), "conta as palavras");
  const habs = await pg.textContent("#habs");
  ok(habs.includes("Treinar") && habs.includes("Ler") && (await pg.$$("#habs .hab.ok")).length === 1, "hábitos do ATLAS aparecem, com o feito marcado");
  ok(/Item fictício · \d+ dias?/.test(habs), "Destino do ATLAS aparece no dia, com os dias limpos: " + habs.slice(-40));
  ok((await pg.textContent("#hSeq")).includes("9 dias seguidos"), "sequência de dias escritos: " + await pg.textContent("#hSeq"));
  await pg.click("[data-hum='4']"); await pg.waitForTimeout(100);
  ok((await est()).dias[hoje].humor === 0, "tocar de novo no humor tira a marcação");
  await pg.click("[data-hum='5']");
  await R.semRolagem(pg, "Hoje");

  // 3. dia anterior e calendário
  await pg.click("#diaAnt"); await pg.waitForTimeout(150);
  ok((await pg.inputValue("#dTxt")) === "dia de teste 1" && await pg.isVisible("#diaHoje"), "‹ abre o dia anterior com o que foi escrito");
  await pg.fill("#dTxt", "dia de teste 1, completado depois"); await pg.click("#diaHoje"); await pg.waitForTimeout(150);
  ok((await pg.inputValue("#dTxt")).startsWith("Estudei"), "Voltar para hoje");
  await pg.click("#nav [data-t=dias]"); await pg.waitForTimeout(250);
  ok((await pg.$$("#cal button i.dot5")).length >= 1 && (await pg.textContent("#ents")).includes("completado depois"), "calendário com a cor do humor e os escritos do mês");
  await pg.click("#cal button.hoje"); await pg.waitForTimeout(200);
  ok(await pg.isVisible("#t-hoje"), "tocar num dia abre ele no Hoje");
  await R.semRolagem(pg, "Dias");

  // 4. Cadernos: página, ligações, margem, etiquetas, busca, apagar e desfazer
  await pg.click("#nav [data-t=cadernos]"); await pg.waitForTimeout(200);
  await pg.click("#novaPag"); await pg.waitForTimeout(150);
  ok(await pg.evaluate(() => document.activeElement.id === "pTit"), "+ Página abre com o título em foco");
  await pg.fill("#pTit", "Máquina de voar"); await pg.fill("#pTxt", "Asas como as do [[Morcego]], não como as dos pássaros."); await pg.fill("#pTags", "ideias, invenções"); await pg.waitForTimeout(700);
  ok((await pg.textContent("#pLiga")).includes("+ Morcego"), "[[Morcego]] aparece em Ligações para criar");
  await pg.fill("#mTxt", "olhar o voo à noite"); await pg.click("#fMarg button"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#pMarg")).includes("olhar o voo à noite"), "nota na margem");
  await pg.click("#pLiga [data-criar]"); await pg.waitForTimeout(300);
  ok((await pg.inputValue("#pTit")) === "Morcego" && (await pg.textContent("#pLiga")).includes("Máquina de voar"), "cria a página ligada, que mostra quem liga para ela");
  await pg.click("#pLiga [data-ir]"); await pg.waitForTimeout(200);
  ok((await pg.inputValue("#pTit")) === "Máquina de voar", "tocar na ligação abre a página");
  e = await est(); const p1 = e.paginas.find(p => p.t === "Máquina de voar");
  ok(p1 && p1.tags.join() === "ideias,invenções" && p1.margem.length === 1 && e.paginas.length === 2, "página guardada com etiquetas e margem");
  await pg.click("#pVoltar"); await pg.waitForTimeout(150);
  await pg.fill("#busca", "passaros"); await pg.waitForTimeout(100);
  ok((await pg.$$("#pags .pag")).length === 1, "busca sem acento acha o texto");
  await pg.fill("#busca", ""); await pg.click("#tags [data-tag='ideias']"); await pg.waitForTimeout(100);
  ok((await pg.$$("#pags .pag")).length === 1, "etiqueta filtra");
  await pg.click("#tags [data-tag='ideias']");
  await pg.click("#pags .pag >> text=Morcego"); await pg.waitForTimeout(150); await pg.click("#pApaga"); await pg.waitForTimeout(200);
  ok((await est()).paginas.length === 1 && (await est()).apagados.length === 1, "apagar a página");
  await pg.click("#aviso button"); await pg.waitForTimeout(200);
  ok((await est()).paginas.length === 2 && (await est()).apagados.length === 0, "Desfazer traz a página de volta");
  await R.semRolagem(pg, "página do caderno");

  // 5. Padrões
  await pg.click("#nav [data-t=padroes]"); await pg.waitForTimeout(300);
  const hx = await pg.textContent("#hxh");
  ok(/Treinar\+[\d,]+/.test(hx.replace(/\s/g, "")), "hábitos e humor: nos dias com treino o humor foi maior: " + hx.slice(0, 80));
  ok((await pg.$$("#graf circle")).length >= 8, "gráfico do humor dos 30 dias");
  const dst = (await pg.textContent("#c-dst")).replace(/\s+/g, " ");
  ok(await pg.isVisible("#c-dst") && dst.includes("2 recaídas") && dst.includes("Recaída"), "Padrões: Destino com recaídas e humor comparado: " + dst.slice(0, 120));
  ok((await pg.textContent("#emoFreq")).includes("focado"), "emoções mais marcadas");
  await R.semRolagem(pg, "Padrões");

  // 6. trancar: fechar e abrir de novo pede a senha; senha errada não abre; tudo volta, na mesma tela
  await pg.click("#nav [data-t=cadernos]"); await pg.waitForTimeout(150);
  ok(await pg.isVisible("#cPag") && (await pg.inputValue("#pTit")) === "Morcego", "voltar à aba mantém a página que estava aberta (a desfeita)");
  await pg.click("#pVoltar"); await pg.waitForTimeout(150); await pg.click("#pags .pag >> text=Máquina"); await pg.waitForTimeout(150);
  await pg.reload(); await pg.waitForTimeout(500);
  ok(await pg.isVisible("#fAbrir") && await pg.isHidden("#app"), "abrir de novo pede a senha");
  await pg.fill("#tSenha", "lua nova"); await pg.click("#fAbrir button[type=submit]"); await pg.waitForTimeout(600);
  ok((await pg.textContent("#tErro")).includes("errada") && await pg.isHidden("#app"), "senha errada não abre");
  await pg.fill("#tSenha", "lua cheia"); await pg.click("#fAbrir button[type=submit]"); await pg.waitForTimeout(700);
  ok(await pg.isVisible("#cPag") && (await pg.inputValue("#pTit")) === "Máquina de voar", "senha certa abre onde estava (a página aberta)");
  await pg.click("#trancarJa"); await pg.waitForTimeout(150);
  ok(await pg.isVisible("#tranca") && await pg.isHidden("#app"), "o cadeado tranca na hora");
  await pg.fill("#tSenha", "lua cheia"); await pg.click("#fAbrir button[type=submit]"); await pg.waitForTimeout(700);
  // trancar "na hora": sair do app tranca
  await pg.click("#nav [data-t=dados]"); await pg.waitForTimeout(150); await pg.click("#trancarOp [data-tr='0']"); await pg.waitForTimeout(100);
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  ok(await pg.isVisible("#tranca"), "com 'na hora', sair do app tranca");
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); });

  // 7. esqueci a senha: código de recuperação
  await pg.click("#irEsqueci"); await pg.fill("#eCodigo", "AAAA-BBBB-CCCC"); await pg.fill("#eSenha", "sol de verão"); await pg.click("#fEsqueci button[type=submit]"); await pg.waitForTimeout(600);
  ok((await pg.textContent("#eErro")).includes("Código errado"), "código errado não troca a senha");
  await pg.fill("#eCodigo", codigo.toLowerCase()); await pg.click("#fEsqueci button[type=submit]"); await pg.waitForTimeout(1000);
  const codigo2 = (await pg.textContent("#codTxt")).trim();
  ok(codigo2 && codigo2 !== codigo, "código certo cria a senha nova e mostra um código novo");
  await pg.check("#codOk"); await pg.click("#codSeguir"); await pg.waitForTimeout(300);
  ok((await est()).paginas.length === 2 && (await est()).dias[hoje].humor === 5, "trocar a senha não mexe em nada do diário");

  // 8. perdi o código: o pedido de tirar a senha vale depois de 24 horas, sem perder nada
  await pg.evaluate(() => localStorage.setItem("atlas:diario:reset", String(Date.now() - 25 * 3600 * 1000)));
  await pg.reload(); await pg.waitForTimeout(500);
  ok(await pg.isVisible("#fCriar") && (await pg.textContent("#trTit")).includes("senha nova"), "24 horas depois do pedido, cria uma senha nova");
  ok((await est()).paginas.length === 2, "e o diário continua inteiro");
  await pg.fill("#cSenha", "lua cheia"); await pg.fill("#cSenha2", "lua cheia"); await pg.click("#fCriar button[type=submit]"); await pg.waitForTimeout(900);
  await pg.check("#codOk"); await pg.click("#codSeguir"); await pg.waitForTimeout(300);

  // 9. exportar e importar (junta, com cópia antes)
  await pg.click("#nav [data-t=dados]"); await pg.waitForTimeout(200);
  const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#expBtn")]);
  const expf = await dl.path(), exp = JSON.parse(fs.readFileSync(expf, "utf8"));
  ok(exp.tipo === "atlas-diario" && exp.dados.paginas.length === 2 && !JSON.stringify(exp).includes("hash"), "exportar baixa o diário (sem a senha): " + dl.suggestedFilename());
  await pg.evaluate(() => { const s = JSON.parse(localStorage.getItem("atlas:diario")); s.paginas = []; localStorage.setItem("atlas:diario", JSON.stringify(s)); });
  await pg.reload(); await pg.waitForTimeout(400); await pg.fill("#tSenha", "lua cheia"); await pg.click("#fAbrir button[type=submit]"); await pg.waitForTimeout(700);
  await pg.click("#impBtn"); await pg.setInputFiles("#impf", expf); await pg.waitForTimeout(400);
  ok((await est()).paginas.length === 2, "importar traz as páginas de volta");
  const cps = JSON.parse(await pg.evaluate(() => localStorage.getItem("atlas:diario:copias")));
  ok(cps.some(c => c.rotulo === "antes de importar"), "antes de importar, o estado vira cópia");
  ok((await pg.textContent("#copSec")).includes("Restaurar"), "cópias aparecem em Dados para restaurar");
  await R.semRolagem(pg, "Dados");

  // 10. offline
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.reload(); await pg.waitForTimeout(500);
  await ctx.setOffline(true); const p2 = await ctx.newPage(); await p2.goto(URL).catch(() => { }); await p2.waitForTimeout(600);
  ok(await p2.isVisible("#fAbrir").catch(() => false), "abre sem internet (pedindo a senha)");
  const f = await R.fontes(p2); ok(f.includes("Fraunces") && f.includes("Figtree"), "fontes carregam sem internet");

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
