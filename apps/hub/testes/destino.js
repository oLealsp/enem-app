// Destino no navegador (tela de celular, dados fictícios): PIN, sigilo, contagem, recaída com recorde (na hora ou
// depois, com data e custo), histórico, trancar. As datas saem do relógio, então vale em qualquer hora e fuso.
// Rodar na raiz do repositório: node apps/hub/testes/destino.js
const { chromium } = require("playwright");
const { servidor, github, relatorio, TK } = require("../../../shared/testes/apoio-navegador.js");
const L = require("../logica.js");
const R = relatorio(), ok = R.ok.bind(R);
const NOME = "Hábito fictício";

(async () => {
  const { srv, base } = await servidor(), gh = github();
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route("**/fonts.g*/**", r => r.abort()); await gh.rota(ctx);
  await ctx.addInitScript(() => sessionStorage.setItem("atlas:abriu", "1"));
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(String(e))); const dialogos = []; pg.on("dialog", d => { dialogos.push(d.message()); d.accept(); });
  await pg.goto(base + "apps/hub/"); await pg.waitForTimeout(800);
  const abre = async () => { await pg.evaluate(() => location.hash = "inicio"); await pg.waitForTimeout(150); if (!(await pg.isVisible("#sheet"))) await pg.click("[data-a=mal]"); await pg.click("#panel [data-a=destino]"); await pg.waitForTimeout(200); };

  ok(!(await pg.$("#view [data-a=destino]")), "Destino não aparece no Início: fica em Não estou bem");
  await pg.click("[data-a=mal]"); await pg.waitForTimeout(150);
  ok(await pg.isVisible("#panel [data-a=destino]"), "botão Destino em Não estou bem"); await pg.click("#panel [data-a=close]"); await pg.waitForTimeout(150);
  await abre();
  ok(await pg.isVisible("#dp2"), "primeira vez pede para criar o PIN");
  await pg.fill("#dp1", "12"); await pg.fill("#dp2", "12"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#dmsg")).includes("4 a 8"), "PIN curto recusado");
  await pg.fill("#dp1", "2468"); await pg.fill("#dp2", "2469"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(100);
  ok((await pg.textContent("#dmsg")).includes("iguais"), "PINs diferentes recusados");
  await pg.fill("#dp1", "2468"); await pg.fill("#dp2", "2468"); await pg.press("#dp2", "Enter"); await pg.waitForTimeout(600);
  ok(await pg.isVisible("[data-a=d-novo]"), "PIN criado abre a lista (Enter funciona)");
  const cfg = await pg.evaluate(() => localStorage.getItem("atlas:destino:pin"));
  ok(cfg && !cfg.includes("2468") && cfg.includes("hash"), "só o resumo do PIN fica guardado");

  // novo item, limpo há 3 dias e 2 horas
  await pg.click("[data-a=d-novo]");
  ok((await pg.$$(".dtipo")).length === 8, "8 tipos com emblema para escolher");
  await pg.fill("#dn", NOME); await pg.click("[data-a=d-tipo][data-k=redes]"); await pg.waitForTimeout(100);
  ok(await pg.inputValue("#dn") === NOME && await pg.isVisible("#dm") && !(await pg.isVisible("#dc")), "trocar o tipo mantém o nome; Redes pede minutos por dia");
  await pg.click("[data-a=d-tipo][data-k=bebida]"); await pg.waitForTimeout(100);
  ok(await pg.isVisible("#dc"), "Bebida pede quanto gastava por dia");
  await pg.fill("#dc", "12,50");
  await pg.evaluate(() => { const d = new Date(Date.now() - (3 * 864e5 + 2 * 36e5)); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); document.getElementById("dd").value = d.toISOString().slice(0, 16); });
  await pg.click("[data-a=d-salva]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#dT")).trim() === "3", "contagem mostra 3 dias: " + await pg.textContent("#dT"));
  ok((await pg.$$eval(".dmed.on small", x => x.map(e => e.textContent))).join(",") === "1 dia,3 dias", "marcos de 1 e 3 dias conquistados");
  ok((await pg.textContent(".dganho")).includes("R$ 38,54") , "mostra o dinheiro que ficou (3 dias e 2 h × R$ 12,50 por dia): " + await pg.textContent(".dganho"));
  ok((await pg.$$("svg.demb")).length >= 1, "emblema do tipo aparece");
  ok((await pg.textContent(".dst")).includes("1 semana"), "mostra o próximo marco (1 semana)");
  await R.semRolagem(pg, "Destino aberto");

  // recaída: abre uma tela (sem confirm); nada muda antes de registrar
  const estado = () => pg.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")).destino[0]);
  const D = 864e5, espera = () => pg.waitForTimeout(150);
  const noDia = (n, h, mi) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, mi || 0, 0, 0); return d.getTime(); }; // n dias atrás, horário local
  const campo = ms => new Date(ms - new Date(ms).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const dia = ms => campo(ms).slice(0, 10);
  // tempo como a tela escreve; aceita a virada do minuto entre a tela e a conferência
  const escreve = ms => { const t = Math.floor(ms / 6e4), d = Math.floor(t / 1440), h = Math.floor(t / 60) % 24, m = t % 60; return d ? d + (d === 1 ? " dia" : " dias") + (h ? " e " + h + " h" : "") : h ? h + " h " + m + " min" : m + " min"; };
  const desde = (txt, ini) => [0, 6e4].some(x => txt.includes(escreve(Date.now() - ini - x)));
  const larga = async nome => { await R.semRolagem(pg, nome); const v = await pg.evaluate(() => ["sheet", "panel"].map(i => document.getElementById(i)).filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.id)); ok(!v.length, nome + ": o painel não rola para o lado " + v); };

  await pg.click("[data-a=d-recai]"); await espera();
  ok(await pg.isVisible("[data-a=d-registra]") && dialogos.length === 0, "Recaí abre a tela de registro, sem confirm");
  ok((await estado()).quedas.length === 0, "só abrir não registra nada");
  ok(!(await pg.isVisible("#dqde")), "uma vez: um campo de data só");
  await larga("Registrar recaída");

  // recusas: nada é salvo e a mensagem explica
  const recusa = async (msg, nome) => { const p = (await pg.textContent("#dqp")).trim(); await pg.click("[data-a=d-registra]"); await espera(); const m = await pg.isVisible("#dmsg") ? await pg.textContent("#dmsg") : "(saiu da tela)"; ok(m.includes(msg) && p.includes(msg) && (await estado()).quedas.length === 0, nome + ": " + m); };
  await pg.fill("#dqate", campo(Date.now() + 2 * D)); await recusa("ainda não chegou", "data futura recusada");
  await pg.fill("#dqate", ""); await recusa("Escolha a data", "campo vazio recusado");
  await pg.click("[data-a=d-quando] >> text=Agora"); await espera();
  await pg.fill("#dqg", "oitenta"); await recusa("só números", "dinheiro com letras recusado");
  await pg.fill("#dqg", ""); await pg.fill("#dqm", "1h30"); await recusa("só números", "tempo com letras recusado"); await pg.fill("#dqm", "");

  // agora: zera e guarda o recorde
  await pg.click("[data-a=d-quando] >> text=Agora"); await espera();
  await pg.click("[data-a=d-registra]"); await pg.waitForTimeout(200);
  ok((await pg.textContent("#dT")).trim() === "0", "recaída zera a contagem");
  ok((await pg.textContent(".dstat")).replace(/\s/g, "").includes("Recorde3dias"), "recorde de 3 dias guardado");
  ok((await pg.$$eval(".dmed.on", x => x.length)) === 2, "marcos ganhos continuam");
  let x = await estado();
  ok(x.quedas.length === 1 && x.tipo === "bebida" && x.custo === 1250 && !x.det, "fica no estado do ATLAS com tipo e custo (sincroniza junto)");
  const inicio = x.criado;

  // histórico: apagar a registrada por engano devolve a contagem
  await pg.click("[data-a=d-quedas]"); await espera();
  ok((await pg.$$(".dqs li")).length === 1, "Histórico mostra a recaída");
  const errada = x.quedas[0];
  await pg.click("[data-a=d-tira]"); await espera(); x = await estado();
  ok(dialogos.length === 1 && dialogos[0].includes("Apagar"), "apagar pede confirmação");
  ok(x.quedas.length === 0 && x.ini === inicio && x.fora.includes(errada), "apagada: a contagem volta ao começo e ela não retorna na sincronização");
  ok((await pg.textContent("#panel")).includes("Nenhuma recaída registrada"), "Histórico vazio avisa");
  await larga("Histórico vazio");
  await pg.click("[data-a=d-item]"); await espera();
  ok((await pg.textContent("#dT")).trim() === "3", "contagem de 3 dias de volta");

  // registrar depois: ontem à noite, com o que custou
  const ontem = noDia(1, 22), ante = noDia(2, 22);
  await pg.click("[data-a=d-recai]"); await espera();
  await pg.fill("#dqg", "80"); await pg.fill("#dqm", "1,5"); await pg.click("[data-a=d-deixou][data-k=comer]"); await pg.click("[data-a=d-deixou][data-k=treinar]"); await pg.click("[data-a=d-deixou][data-k=dormir]"); await pg.click("[data-a=d-deixou][data-k=dormir]");
  await pg.fill("#dqo", "ligar para alguém");
  await pg.click("[data-a=d-quando] >> text=Ontem à noite"); await espera();
  ok(await pg.inputValue("#dqate") === campo(ontem) && await pg.getAttribute("[data-a=d-quando] >> text=Ontem à noite", "aria-pressed") === "true", "Ontem à noite preenche ontem às 22:00");
  ok(await pg.inputValue("#dqg") === "80" && await pg.inputValue("#dqm") === "1,5" && await pg.inputValue("#dqo") === "ligar para alguém" && await pg.getAttribute("[data-k=comer]", "aria-pressed") === "true" && await pg.getAttribute("[data-k=dormir]", "aria-pressed") === "false", "escolher a data não apaga o que já estava preenchido");
  let pv = await pg.textContent("#dqp");
  ok(desde(pv, ontem) && pv.includes(escreve(ontem - inicio)), "prévia mostra a contagem e o recorde de verdade: " + pv);
  ok((await estado()).quedas.length === 0, "a prévia não salva nada");
  await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  ok(x.ini === ontem && x.quedas.join() === String(ontem) && x.rec === ontem - inicio, "registrada em ontem às 22:00; o recorde não conta o tempo até o registro");
  const { u, ...det } = x.det[ontem] || {};
  ok(JSON.stringify(det) === JSON.stringify({ g: 8000, m: 90, x: ["comer", "treinar"], o: "ligar para alguém" }) && u > 0, "guarda dinheiro, tempo e o que deixou de fazer: " + JSON.stringify(det));
  ok((await pg.textContent("#dT")).trim() === String(Math.floor((Date.now() - ontem) / D)), "contagem desde ontem à noite");

  // histórico com custo e correção
  await pg.click("[data-a=d-quedas]"); await espera();
  const hist = (await pg.textContent("#panel")).replace(/\u00a0/g, " ");
  ok(hist.includes("Nos últimos 30 dias") && hist.includes("R$ 80,00") && hist.includes("1 h 30 min") && hist.includes("comer, treinar e ligar para alguém") && hist.includes("às 22:00"), "Histórico mostra data, custo e o que deixou de fazer");
  await larga("Histórico");
  await pg.click("[data-a=d-corrige]"); await espera();
  ok(await pg.inputValue("#dqate") === campo(ontem) && await pg.inputValue("#dqg") === "80,00" && await pg.inputValue("#dqm") === "1,5" && await pg.inputValue("#dqo") === "ligar para alguém" && (await pg.$$eval("[data-a=d-deixou][aria-pressed=true]", l => l.map(e => e.dataset.k))).join() === "comer,treinar", "Corrigir abre com tudo preenchido");
  ok(!(await pg.isVisible("[data-a=d-varios]")), "corrigir é uma recaída por vez");
  await larga("Corrigir recaída");
  await pg.fill("#dqg", "95,50"); await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  ok(x.quedas.join() === String(ontem) && x.det[ontem].g === 9550 && x.det[ontem].m === 90, "corrigir só o custo mantém a data");
  await pg.click("[data-a=d-corrige]"); await espera();
  await pg.fill("#dqate", campo(Date.now() + 2 * D)); await pg.click("[data-a=d-registra]"); await espera();
  ok((await pg.textContent("#dmsg")).includes("ainda não chegou") && (await estado()).ini === ontem, "corrigir para o futuro é recusado");
  await pg.click("[data-a=d-quando] >> text=Anteontem à noite"); await espera();
  await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  ok(x.quedas.join() === String(ante) && x.ini === ante && x.fora.includes(ontem) && x.det[ante].g === 9550 && !x.det[ontem], "data corrigida: contagem refeita e o custo foi junto");

  // vários dias seguidos: um por dia, sem duplicar anteontem
  await pg.click("[data-a=d-recai]"); await espera();
  await pg.click("[data-a=d-varios][data-v='1']"); await espera();
  ok(await pg.isVisible("#dqde") && await pg.isVisible("#dqate"), "vários dias pede começo e última vez");
  await larga("Vários dias");
  await pg.fill("#dqde", campo(noDia(1, 23))); await pg.fill("#dqate", campo(noDia(4, 12))); await pg.click("[data-a=d-registra]"); await espera();
  ok((await pg.textContent("#dmsg")).includes("depois da última") && (await estado()).quedas.length === 1, "começo depois da última vez é recusado");
  await pg.fill("#dqde", ""); await pg.click("[data-a=d-registra]"); await espera();
  ok((await pg.textContent("#dmsg")).includes("Escolha a data") && (await estado()).quedas.length === 1, "começo vazio é recusado");
  await pg.fill("#dqde", campo(noDia(4, 12))); await pg.fill("#dqate", campo(noDia(1, 23)));
  pv = await pg.textContent("#dqp"); ok(pv.includes("Entram 3 recaídas") && desde(pv, noDia(1, 23)), "prévia dos vários dias: " + pv);
  await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  ok(x.quedas.map(dia).join() === [4, 3, 2, 1].map(n => dia(noDia(n, 12))).join() && x.quedas.includes(ante), "uma recaída por dia; a de anteontem não duplicou: " + x.quedas.map(dia).join());
  ok(x.ini === noDia(1, 23), "a contagem recomeça na última");
  await pg.setViewportSize({ width: 320, height: 640 });
  await pg.click("[data-a=d-quedas]"); await espera();
  ok((await pg.$$(".dqs li")).length === 4, "Histórico com as quatro"); await larga("Histórico em tela de 320");
  await pg.click("[data-a=d-recai]"); await espera(); await pg.click("[data-a=d-varios][data-v='1']"); await espera(); await larga("Vários dias em tela de 320");
  await pg.setViewportSize({ width: 390, height: 844 });
  await pg.click("[data-a=d-item]"); await espera();
  ok((await estado()).quedas.length === 4, "Voltar sem registrar não muda nada");

  // rascunho: sair do app ou recarregar no meio do registro não perde o que foi preenchido
  const RASC = "atlas:destino:rascunho", rasc = () => pg.evaluate(k => localStorage.getItem(k), RASC);
  const entra = async () => { await pg.fill("#dp1", "2468"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500); };
  const sai = async () => { await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); }); await espera(); };
  const recarrega = async () => { await pg.reload(); await pg.waitForTimeout(800); await abre(); };
  const fecha = async () => { await pg.click("#panel [data-a=close]"); await espera(); await abre(); };
  const SEGREDO = "compromisso fictício";
  const form = () => pg.evaluate(() => { const v = i => { const e = document.getElementById(i); return e ? e.value : null; }; return [v("dqde"), v("dqate"), v("dqg"), v("dqm"), v("dqo"), [...document.querySelectorAll("[data-a=d-deixou][aria-pressed=true]")].map(e => e.dataset.k).join()].join("|"); });
  const cheio = [campo(noDia(1, 9)), campo(noDia(1, 23)), "42,50", "2,5", SEGREDO, "dormir,estudar"].join("|");
  const preenche = async () => {
    await pg.click("[data-a=d-recai]"); await espera(); await pg.click("[data-a=d-varios][data-v='1']"); await espera();
    await pg.fill("#dqde", campo(noDia(1, 9))); await pg.fill("#dqate", campo(noDia(1, 23))); await pg.fill("#dqg", "42,50"); await pg.fill("#dqm", "2,5");
    await pg.click("[data-a=d-deixou][data-k=dormir]"); await pg.click("[data-a=d-deixou][data-k=estudar]"); await pg.fill("#dqo", SEGREDO);
  };
  const trancado = async nome => { const h = await pg.evaluate(() => document.body.innerHTML + [...document.querySelectorAll("input")].map(e => e.value).join()); ok(await pg.isVisible("#dp1") && !(await pg.isVisible("#dqg")) && !h.includes(SEGREDO) && !h.includes("42,50"), nome + ": antes do PIN nada do rascunho aparece"); };
  await preenche(); ok(await form() === cheio, "formulário preenchido");
  for (const [nome, vai] of [["sair do app", sai], ["recarregar", recarrega], ["Fechar", fecha]]) {
    await vai(); await trancado(nome); await entra();
    ok(await form() === cheio, nome + " no meio: volta ao formulário com tudo preenchido: " + await form());
  }
  ok((await estado()).quedas.length === 4, "rascunho não registra nada sozinho");
  await pg.click("[data-a=d-item]"); await espera();
  ok(await rasc() === null, "Voltar limpa o rascunho");
  await sai(); await entra(); ok(await pg.isVisible("[data-a=d-novo]"), "sem rascunho, o PIN abre a lista");
  await pg.click("[data-a=d-item]"); await espera();
  await preenche(); await sai(); await entra(); await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  const fim1 = noDia(1, 23);
  ok(await rasc() === null && x.quedas.length === 4 && x.det[fim1].g === 4250 && x.det[fim1].m === 150 && x.det[fim1].o === SEGREDO, "registrar depois de voltar salva tudo, completa a recaída que já existia e limpa o rascunho");
  // o mesmo instante outra vez, em branco: não apaga o custo (bug de 28/12/2026)
  await pg.click("[data-a=d-recai]"); await espera(); await pg.fill("#dqate", campo(fim1)); await pg.click("[data-a=d-registra]"); await espera(); x = await estado();
  ok(x.quedas.length === 4 && x.det[fim1].g === 4250 && x.det[fim1].x.join() === "dormir,estudar", "registrar de novo em branco no mesmo instante mantém o custo");

  // correção no meio também volta; Voltar da correção limpa; texto longo sem espaços não alarga
  await pg.click("[data-a=d-quedas]"); await espera(); await pg.click("[data-a=d-corrige]"); await espera();
  await pg.fill("#dqo", "x".repeat(200)); await sai(); await entra();
  ok((await pg.textContent("#panel")).includes("Corrigir recaída") && (await pg.inputValue("#dqo")).length === 200 && await pg.inputValue("#dqg") === "42,50", "correção no meio volta como correção");
  await pg.click("[data-a=d-quedas]"); await espera();
  ok(await rasc() === null && (await estado()).det[fim1].o === SEGREDO, "Voltar da correção limpa o rascunho e não muda nada");
  await pg.click("[data-a=d-corrige]"); await espera(); await pg.fill("#dqo", "x".repeat(200)); await pg.click("[data-a=d-registra]"); await espera();
  ok(await rasc() === null && (await estado()).det[fim1].o.length === 200, "correção salva limpa o rascunho");
  await larga("Histórico com texto longo sem espaços");

  // rascunho vencido, quebrado ou de algo que não existe mais: abre a lista normalmente
  const bom = { id: x.id, t: Date.now(), r: { de: campo(fim1), ate: campo(fim1), campo0: campo(fim1), varios: false, corrige: null, g: "1", m: "", mc: "", m0: 0, x: [], o: "" } };
  const com = (o, r) => JSON.stringify(Object.assign({}, bom, o, { r: Object.assign({}, bom.r, r) }));
  const poe = async v => { await pg.evaluate(([k, v]) => localStorage.setItem(k, v), [RASC, v]); await sai(); await entra(); };
  await poe(com()); ok(await pg.isVisible("#dqg") && await pg.inputValue("#dqg") === "1", "rascunho bom abre o formulário (controle)");
  for (const [nome, v] of [["cortado", '{"id":'], ["texto", '"oi"'], ["número", "5"], ["lista", "[]"], ["sem r", JSON.stringify({ id: x.id, t: Date.now() })], ["r vazio", JSON.stringify({ id: x.id, t: Date.now(), r: {} })],
    ["deixei de quebrado", com({}, { x: "comer" })], ["sem data", com({ t: null })], ["de mais de 1 dia", com({ t: Date.now() - D - 1000 })], ["de item apagado", com({ id: "nao-existe" })], ["de recaída apagada", com({}, { corrige: 12345 })]]) {
    await poe(v); ok(await pg.isVisible("[data-a=d-novo]") && !(await pg.isVisible("#dqg")), "rascunho " + nome + ": abre a lista");
  }
  await pg.evaluate(k => localStorage.removeItem(k), RASC);
  await pg.click("[data-a=d-item]"); await espera();
  const antesDeFechar = JSON.stringify(await estado());

  // sigilo: fechar tranca; nada do Destino aparece fora
  await pg.click("[data-a=d-lista]"); await pg.click("[data-a=close]"); await pg.waitForTimeout(200);
  for (const v of ["inicio", "agenda", "tarefas", "metas", "rotina"]) { await pg.evaluate(v => location.hash = v, v); await pg.waitForTimeout(150); ok(!(await pg.textContent("body")).includes(NOME), "nome não aparece em #" + v); }
  await abre();
  ok(await pg.isVisible("#dp1") && !(await pg.textContent("#panel")).includes(NOME), "reabrir pede o PIN e não mostra nada antes");
  await pg.fill("#dp1", "1111"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#dmsg")).includes("errado"), "PIN errado avisa");
  for (let i = 0; i < 4; i++) { await pg.fill("#dp1", "1111"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(450); }
  ok(await pg.isDisabled("#dp1"), "5 erros seguidos: espera");
  await pg.evaluate(() => __destino.liberar()); await pg.waitForTimeout(100);
  await pg.fill("#dp1", "2468"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#panel")).includes(NOME), "PIN certo abre");
  // sair do app tranca
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await pg.waitForTimeout(150);
  ok(!(await pg.textContent("#panel")).includes(NOME) && await pg.isVisible("#dp1"), "sair do app tranca na hora");
  await pg.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); });

  // esqueci o PIN: pedido de 24 h, contagem continua
  await pg.click("[data-a=d-esqueci]"); await pg.waitForTimeout(150);
  ok((await pg.textContent("#panel")).includes("Libera em"), "pedido de PIN novo mostra quando libera");
  await pg.evaluate(() => localStorage.setItem("atlas:destino:reset", JSON.stringify(Date.now() - 864e5 - 1000))); await pg.evaluate(() => __destino.render());
  ok(await pg.isVisible("#dp2"), "depois de 24 h deixa criar PIN novo");
  await pg.fill("#dp1", "9999"); await pg.fill("#dp2", "9999"); await pg.click("[data-a=d-criapin]"); await pg.waitForTimeout(600);
  ok((await pg.textContent("#panel")).includes(NOME), "PIN novo e a contagem continua lá");

  // recarregar mantém tudo
  await pg.reload(); await pg.waitForTimeout(800); await abre();
  await pg.fill("#dp1", "9999"); await pg.click("[data-a=d-entra]"); await pg.waitForTimeout(500);
  ok((await pg.textContent("#panel")).includes(NOME), "depois de recarregar, abre com o PIN novo e o item continua");
  ok(JSON.stringify(await estado()) === antesDeFechar, "recaídas, custos e apagadas iguais depois de recarregar");

  // sincronização (GitHub simulado): um celular com a chave, começando com o mesmo estado
  const ARQ = Object.keys(gh.arquivos); ok(ARQ.length === 0, "sem chave, nada do Destino saiu do aparelho");
  const semente = await pg.evaluate(() => localStorage.getItem("atlas:hub"));
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 } });
  await c2.route("**/fonts.g*/**", r => r.abort()); await gh.rota(c2);
  await c2.addInitScript(([tk, s]) => { sessionStorage.setItem("atlas:abriu", "1"); if (!localStorage.getItem("atlas:hub")) { localStorage.setItem("atlas:hub", s); localStorage.setItem("atlas:sync-token", tk); } }, [TK, semente]);
  const p2 = await c2.newPage(); p2.on("pageerror", e => R.erros.push(String(e))); p2.on("dialog", d => d.accept());
  const espera2 = () => p2.waitForTimeout(200), est2 = () => p2.evaluate(() => JSON.parse(localStorage.getItem("atlas:hub")));
  const sinc = async () => { await p2.evaluate(() => window.__atlas.sincronizar(true)); await p2.waitForTimeout(500); };
  const HUB = "atlas/hub.json", outro = muda => { const d = gh.ler(HUB); muda(d); d.atualizado = Date.now(); gh.arquivos[HUB] = { txt: JSON.stringify(d), sha: gh.arquivos[HUB].sha + 1 }; };
  await p2.goto(base + "apps/hub/"); await p2.waitForTimeout(1000); await sinc();
  const aqui = (await est2()).destino[0];
  ok(gh.ler(HUB) && Object.keys(gh.ler(HUB).destino[0].det).length > 0 && aqui.fora.length > 0, "celular envia o item com o custo e as apagadas");

  // um aparelho em versão antiga grava por cima: sem custos, sem a lista de apagadas (e com uma apagada de volta) e com uma tarefa nova
  const puts = gh.puts;
  outro(d => { const i = d.destino[0]; delete i.det; i.quedas = i.quedas.concat(i.fora[0]).sort((m, n) => m - n); delete i.fora; d.tasks.push({ id: "tOutro", t: "Tarefa do outro aparelho", l: "hoje", a: "", done: false, doneAt: "", foco: false }); });
  await p2.reload(); await p2.waitForTimeout(1200); await sinc();
  let e2 = await est2();
  ok(gh.puts === puts, "sem mudança aqui, o celular só baixa (não envia)");
  ok(e2.tasks.some(t => t.id === "tOutro"), "a mudança do outro aparelho chega");
  ok(JSON.stringify(e2.destino[0].det) === JSON.stringify(aqui.det), "o custo continua no celular depois de baixar");
  ok(e2.destino[0].quedas.join() === aqui.quedas.join() && e2.destino[0].fora.join() === aqui.fora.join() && e2.destino[0].ini === aqui.ini && e2.destino[0].rec === aqui.rec, "a recaída apagada não volta; contagem e recorde iguais");

  // corrigindo uma recaída que outro aparelho apagou com o formulário aberto
  await p2.click("[data-a=mal]"); await p2.click("#panel [data-a=destino]"); await espera2(); await p2.fill("#dp1", "2468"); await p2.fill("#dp2", "2468"); await p2.press("#dp2", "Enter"); await p2.waitForTimeout(600);
  await p2.click("[data-a=d-item]"); await espera2(); await p2.click("[data-a=d-quedas]"); await espera2(); await p2.click("[data-a=d-corrige]"); await espera2();
  const alvo = aqui.quedas[aqui.quedas.length - 1], data = await p2.inputValue("#dqate");
  await p2.fill("#dqg", "77"); await p2.fill("#dqo", "digitado antes");
  outro(d => { d.destino[0] = L.tiraQueda(L.cleanDestino(d.destino[0]), alvo); }); await sinc();
  const sem = JSON.stringify((await est2()).destino[0]);
  ok(!JSON.parse(sem).quedas.includes(alvo) && await p2.isVisible("#dqg"), "a recaída foi apagada pela sincronização e o formulário continua aberto");
  await p2.click("[data-a=d-registra]"); await espera2();
  let tela = await p2.textContent("#panel");
  ok(!tela.includes("Corrigido") && tela.includes("apagada ou corrigida em outro aparelho"), "primeiro toque avisa e não diz Corrigido");
  ok(JSON.stringify((await est2()).destino[0]) === sem, "primeiro toque não grava nada");
  ok(await p2.inputValue("#dqg") === "77" && await p2.inputValue("#dqo") === "digitado antes" && await p2.inputValue("#dqate") === data && await p2.inputValue("#dqm") === "2,5" && (await p2.textContent("[data-a=d-registra]")) === "Registrar", "o que foi digitado continua no formulário, agora como registro novo");
  await p2.click("[data-a=d-registra]"); await espera2(); e2 = (await est2()).destino[0];
  const nova = e2.quedas.find(q => !JSON.parse(sem).quedas.includes(q));
  ok(e2.quedas.length === JSON.parse(sem).quedas.length + 1 && campo(nova) === data && !e2.fora.includes(nova) && e2.det[nova].g === 7700 && e2.det[nova].m === 150 && e2.det[nova].o === "digitado antes", "segundo toque registra como nova, com o que foi digitado");
  ok((await p2.textContent("#panel")).includes("Registrado"), "e a mensagem é Registrado");
  await sinc(); const rem = gh.ler(HUB).destino[0];
  ok(rem.quedas.includes(nova) && !rem.quedas.includes(alvo) && rem.det[nova].g === 7700 && (await est2()).destino[0].quedas.includes(nova), "a nova chega ao repositório e não some na sincronização");
  await b.close(); srv.close(); process.exit(R.fim());
})();
