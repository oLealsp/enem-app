// Teste do cartão de compartilhar (story) no Treino, no Inglês e na Trilha: abre, desenha, troca dia/semana e fundo, salva a imagem.
// Rodar na raiz do repositório: node apps/hub/testes/cartao.js   (CARTAO_SAIDA=pasta guarda as imagens para olhar)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js");
const SAIDA = process.env.CARTAO_SAIDA || "";

(async () => {
  const { srv, base } = await servidor();
  const R = relatorio(), ok = R.ok.bind(R);
  const b = await chromium.launch();
  const pixel = (pg, x, y) => pg.evaluate(([x, y]) => Array.from(document.querySelector("#cartao-ov canvas").getContext("2d").getImageData(x, y, 1, 1).data), [x, y]);
  async function conferir(pg, nome, esperado) {
    await pg.waitForSelector("#cartao-ov canvas", { timeout: 5000 }).catch(() => { });
    ok(await pg.isVisible("#cartao-ov canvas"), nome + ": abre o cartão do story");
    await pg.waitForTimeout(400);
    const lbl = await pg.getAttribute("#cartao-ov canvas", "aria-label");
    ok(esperado.test(lbl), nome + ": cartão do dia mostra o resumo (" + lbl + ")");
    const fundo = await pixel(pg, 20, 20), base = await pixel(pg, 20, 1900);
    ok(fundo[3] === 255 && fundo[0] + fundo[1] + fundo[2] < 260 && base[3] === 255 && base[0] < 40, nome + ": fundo Gravura (cor do app no alto, escuro embaixo)");
    if (SAIDA) { const [d] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-cv=baixar]")]); await d.saveAs(path.join(SAIDA, nome + "-dia.png")); }
    await pg.click("[data-cv-p=semana]"); await pg.waitForTimeout(200);
    ok(/semana/i.test(await pg.getAttribute("#cartao-ov canvas", "aria-label")), nome + ": troca para a semana");
    const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-cv=baixar]")]);
    ok(/^atlas-[a-z]+-semana-\d{4}-\d{2}-\d{2}\.png$/.test(dl.suggestedFilename()), nome + ": salva a imagem da semana (" + dl.suggestedFilename() + ")");
    if (SAIDA) await dl.saveAs(path.join(SAIDA, nome + "-semana.png"));
    await pg.click("[data-cv-f=transparente]"); await pg.waitForTimeout(200);
    ok((await pixel(pg, 20, 20))[3] === 0, nome + ": sem fundo deixa a imagem transparente (adesivo sobre foto)");
    if (SAIDA) { const [d] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-cv=baixar]")]); await d.saveAs(path.join(SAIDA, nome + "-transparente.png")); }
    await R.semRolagem(pg, nome + " com o cartão aberto");
    await pg.click("[data-cv=x]"); await pg.waitForTimeout(150);
    ok(!(await pg.$("#cartao-ov")), nome + ": fecha");
  }
  const novo = async (app, pre) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); if (pre) await ctx.addInitScript(pre);
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(app + ": " + e)); pg.on("dialog", d => d.accept());
    await pg.goto(base + "apps/" + app + "/"); await pg.waitForTimeout(700); return { ctx, pg };
  };

  // Treino: marcar Completa abre o cartão sozinho
  let { ctx, pg } = await novo("treino");
  await pg.click("#tabs [data-tab=treino]"); await pg.waitForTimeout(300);
  await pg.click(".lmais > summary"); await pg.waitForTimeout(200); await pg.fill("#mins", "32"); await pg.fill("[data-f=rpe]", "8"); await pg.click("h1");
  await pg.click("[data-status=completa]");
  await conferir(pg, "treino", /32 min de (treino|prova)/);
  await pg.click("[data-act=cartao]"); ok(await pg.isVisible("#cartao-ov"), "treino: botão Compartilhar no story abre de novo"); await pg.click("[data-cv=x]");
  await ctx.close();

  // Inglês: minutos do Duolingo entram no cartão
  ({ ctx, pg } = await novo("ingles"));
  await pg.click("[data-act=inc][data-k=duo]"); await pg.click("[data-act=inc][data-k=duo]"); await pg.waitForTimeout(150);
  await pg.click("[data-act=cartao]");
  await conferir(pg, "ingles", /10 de 30 min/);
  await ctx.close();

  // Trilha: estudo de hoje (sem dados: 0 questões)
  ({ ctx, pg } = await novo("enem", () => localStorage.setItem("quem", "adm")));
  await pg.evaluate(() => { location.hash = "hoje"; }); await pg.waitForTimeout(300);
  await pg.click("[data-act=cartao][data-v=dia]");
  await conferir(pg, "trilha", /Estudo de hoje 0 questões/);
  await pg.evaluate(() => { location.hash = "desempenho"; }); await pg.waitForTimeout(300);
  await pg.click("[data-act=cartao][data-v=semana]"); await pg.waitForTimeout(300);
  ok((await pg.getAttribute("#cartao-ov [data-cv-p=semana]", "aria-pressed")) === "true", "trilha: no Progresso abre direto na semana");
  await pg.click("[data-cv=x]");
  await ctx.close();

  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
