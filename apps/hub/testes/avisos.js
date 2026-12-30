// Avisos no navegador: ligar, mudar horário, contar o que foi feito e mostrar a notificação.
// Rodar na raiz: node apps/hub/testes/avisos.js (FOTO=pasta salva capturas). Servidor e inscrição do Chrome simulados.
const { chromium } = require("playwright"), { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js");
(async () => {
  const R = relatorio(), { srv, base } = await servidor(), br = await chromium.launch({ channel: "chromium" }), hub = base + "apps/hub/";
  const ctx = await br.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: process.env.FOTO ? 2 : 1, timezoneId: "America/Sao_Paulo", locale: "pt-BR", permissions: ["notifications"] });
  const ped = []; let fora = false;
  // servidor de mentira na própria máquina: nada sai para a internet, nem o envio feito com a página fechando
  const sv = require("http").createServer((q, r) => { let t = ""; q.on("data", x => { t += x; }); q.on("end", () => { if (fora) return q.socket.destroy(); let j = {}; try { j = JSON.parse(t); } catch (e) { } ped.push(j); const ruim = j.senha === "errada"; r.writeHead(ruim ? 401 : 200, { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" }); r.end(JSON.stringify(ruim ? { erro: "A senha não confere com a do servidor." } : { ok: true, chave: "BCVx" })); }); });
  await new Promise(ok => sv.listen(0, ok)); const SV = "http://localhost:" + sv.address().port + "/";
  await ctx.addInitScript(() => {
    if (!window.PushManager) return; let s = null; const nova = () => ({ endpoint: "https://push.exemplo/1", toJSON: () => ({ endpoint: "https://push.exemplo/1", keys: { p256dh: "a", auth: "b" } }), unsubscribe: async () => { s = null; sessionStorage.removeItem("inscrito"); return true; } });
    if (sessionStorage.getItem("inscrito")) s = nova();
    PushManager.prototype.getSubscription = async () => s; PushManager.prototype.subscribe = async () => { sessionStorage.setItem("inscrito", "1"); return (s = nova()); }; Notification.requestPermission = async () => "granted";
  });
  const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(e.message)); pg.on("dialog", d => d.accept());
  const foto = async n => { if (process.env.FOTO) await pg.screenshot({ path: process.env.FOTO + "/" + n + ".png" }); };
  const abrir = async () => { await pg.evaluate(() => document.getElementById("splash")?.remove()); await pg.click("#btAjustes"); await pg.click("[data-a=avisos]"); };
  const ult = a => ped.filter(p => p.acao === a).pop();
  await pg.goto(hub); await pg.evaluate(() => { const S = __atlas.S(); S.habits.push(HubLogica.newHabit({ id: "hq", n: "Arrumar o quarto" }, HubLogica.hoje())); localStorage.setItem("atlas:hub", JSON.stringify(S)); }); await pg.reload();
  await pg.evaluate(() => navigator.serviceWorker.ready); await abrir(); await foto("avisos-1");
  R.ok(await pg.locator(".av").count() === 13, "13 avisos na lista"); R.ok(ped.length === 0, "desligado, nada sai do aparelho");
  R.ok(await pg.evaluate(() => { const p = document.getElementById("panel"); return p.scrollWidth <= p.clientWidth; }), "tela Avisos sem rolagem horizontal em 360 px");
  await pg.click(".avd summary"); await foto("avisos-passos");
  await pg.fill("[name=url]", SV); const senha = await pg.inputValue("[name=senha]"); R.ok(senha.length >= 18, "senha criada sozinha");
  await pg.fill("[name=senha]", "errada"); await pg.click("text=Ligar avisos"); await pg.waitForFunction(() => /senha não confere/.test(document.getElementById("toastT").textContent)); R.ok(!(await pg.evaluate(() => AtlasAvisos.ligado())), "senha errada não liga e explica");
  await pg.fill("[name=senha]", senha); await pg.click("text=Ligar avisos"); await pg.waitForSelector("[data-a=av-teste]"); await foto("avisos-2");
  R.ok(!!ult("ligar") && ult("config").avisos.length === 13 && ult("config").fuso === "America/Sao_Paulo", "inscrição e horários enviados");
  await pg.click("[data-a=av-teste]"); await pg.waitForTimeout(200); R.ok(!!ult("teste"), "teste pedido");
  await pg.click('[data-av=almoco] summary b'); await pg.fill('[data-av=almoco] [data-avc=h]', "13:10"); await pg.click('[data-av=almoco] .wdays label:nth-child(7)'); await foto("avisos-3");
  await pg.click('[data-av=ceia] [data-avc=on]'); await pg.waitForTimeout(1800);
  const c = ult("config").avisos; R.ok(c.find(a => a.id === "almoco").m === 820 && !c.find(a => a.id === "almoco").dias.includes(6) && !c.find(a => a.id === "ceia"), "hora, dia e desligar chegam ao servidor");
  await pg.click('[data-av=cama] summary b'); R.ok(/Arrumar o quarto/.test(await pg.textContent("[data-av=cama] [data-avc=hab]")), "a cama usa o hábito do quarto");
  await pg.reload(); R.ok(await pg.evaluate(() => { const a = __atlas.S().avisos.l; return a.find(x => x.id === "almoco").h === "13:10" && !a.find(x => x.id === "ceia").on; }), "horários continuam depois de recarregar");
  const antes = ped.filter(p => p.acao === "config").length; await pg.waitForTimeout(1600); R.ok(ped.filter(p => p.acao === "config").length === antes, "sem mudança, não manda de novo");
  // feito em outro app: a Dieta conta sozinha, e só o nome da refeição sai
  await pg.goto(base + "apps/dieta/"); fora = true;
  await pg.evaluate(() => { const L = AtlasAvisos.iso(new Date()), k = "atlas:dieta", S = JSON.parse(localStorage.getItem(k)) || { dias: {} }; S.dias = S.dias || {}; S.dias[L] = { itens: [{ id: "i1", r: "almoco", n: "Arroz", kcal: 200 }] }; localStorage.setItem(k, JSON.stringify(S)); return AtlasAvisos.contar(); });
  fora = false; await pg.evaluate(() => AtlasAvisos.contar());
  const f = ult("feito"); R.ok(f && f.feitos.includes("almoco"), "sem internet tenta de novo; almoço contado"); R.ok(f && !/kcal|Arroz/.test(JSON.stringify(f)), "nenhum dado da comida sai");
  for (const a of ["enem", "treino", "ingles"]) { await pg.goto(base + "apps/" + a + "/"); R.ok(await pg.evaluate(() => typeof AtlasAvisos.contar === "function"), a + " carrega os avisos"); }
  // notificação de verdade no service worker do ATLAS
  await pg.goto(hub); await pg.evaluate(() => navigator.serviceWorker.ready); const cdp = await ctx.newCDPSession(pg); let reg; cdp.on("ServiceWorker.workerRegistrationUpdated", e => { const r = e.registrations.find(x => x.scopeURL === hub); if (r) reg = r.registrationId; }); await cdp.send("ServiceWorker.enable"); await pg.waitForTimeout(300);
  for (const t of ["Almoço", "Jantar"]) await cdp.send("ServiceWorker.deliverPushMessage", { origin: new URL(base).origin, registrationId: reg, data: JSON.stringify({ t, b: "Anota aqui.", u: base + "apps/dieta/" }) });
  // com emblema e faixa (30/12/2026) o celular carrega as imagens antes de mostrar: espera até 5 s pelo segundo
  const lista = () => pg.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map(n => [n.title, n.body, n.icon, n.image, n.badge, (n.actions || []).map(a => a.title).join()]));
  let ns = []; const t0 = Date.now(); while (Date.now() - t0 < 5000 && !(ns.length && ns[0][0] === "Jantar")) { await pg.waitForTimeout(150); ns = await lista(); }
  await pg.waitForTimeout(700); ns = await lista(); R.ok(ns.length === 1 && ns[0][0] === "Jantar", "o aviso novo substitui o anterior e o antigo não volta (" + (Date.now() - t0) + " ms) " + JSON.stringify(ns.map(n => n[0])));
  R.ok(ns[0] && /avisos\/pom\.png$/.test(ns[0][2]) && ns[0][5] === "Anotar agora", "aviso da Dieta com a cara da Dieta: " + JSON.stringify(ns[0]));
  await abrir(); await pg.click("[data-a=av-desligar]"); await pg.waitForSelector("form[data-f=avisos]"); R.ok(!!ult("desligar") && !(await pg.evaluate(() => AtlasAvisos.ligado())), "desligar");
  R.ok(!(await pg.evaluate(() => localStorage.getItem("atlas:hub"))).includes(SV), "endereço e senha ficam fora do estado");
  await br.close(); srv.close(); sv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
