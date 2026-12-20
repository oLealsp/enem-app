// Teste do "Como usar" (tutorial curto no topo de cada aba) nos 7 apps (a Dieta entrou em 20/12/2026).
// Rodar na raiz do repositório: node apps/hub/testes/ajuda.js
const { chromium } = require("playwright");
const { servidor, relatorio } = require("../../../shared/testes/apoio-navegador.js");

const APPS = [
  ["hub", "ATLAS", "hash", ["inicio", "agenda", "tarefas", "metas", "rotina"]],
  ["financeiro", "Financeiro", "hash", ["inicio", "mes", "planejar", "compras", "extrato", "dados"]],
  ["treino", "Treino", "tab", ["trilha", "treino", "lib", "dados"]],
  ["ingles", "Inglês", "tab", ["hoje", "trilha", "leitura", "progresso", "metodo"]],
  ["enem", "Trilha", "hash", ["hoje", "trilha", "inicio", "desempenho", "dados"]],
  ["diario", "Diário", "hash", ["hoje", "dias", "cadernos", "padroes", "dados"]],
  ["dieta", "Dieta", "hash", ["hoje", "semana", "evolucao", "comida", "ajustes"]]
];

(async () => {
  const { srv, base } = await servidor();
  const R = relatorio(), ok = R.ok.bind(R);
  const b = await chromium.launch();
  for (const [app, nome, modo, abas] of APPS) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 780 } });
    await ctx.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    if (app === "enem") await ctx.addInitScript(() => localStorage.setItem("quem", "adm"));
    const pg = await ctx.newPage(); pg.on("pageerror", e => R.erros.push(nome + ": " + e)); pg.on("dialog", d => d.accept());
    await pg.goto(base + "apps/" + app + "/"); await pg.waitForTimeout(app === "hub" ? 2600 : 700);
    if (app === "diario") { // o Diário abre com senha: cria uma de teste
      await pg.fill("#cSenha", "1234"); await pg.fill("#cSenha2", "1234"); await pg.click("#fCriar button[type=submit]"); await pg.waitForTimeout(900);
      await pg.check("#codOk"); await pg.click("#codSeguir"); await pg.waitForTimeout(300);
    }
    if (app === "dieta") { // aparelho zerado: o formulário da meta abre por cima; "Pular por agora"
      await pg.click("#oPular"); await pg.waitForTimeout(300);
    }
    const ir = async k => { if (modo === "hash") await pg.evaluate(h => { location.hash = h }, k); else await pg.click("#tabs [data-tab=" + k + "]"); await pg.waitForTimeout(250); };
    for (const k of abas) {
      await ir(k);
      const sel = "details.ajuda[data-k=" + k + "]";
      const vis = await pg.isVisible(sel + " summary").catch(() => false);
      const n = vis ? await pg.$$eval(sel + " li", l => l.length) : 0;
      const txt = vis ? await pg.textContent(sel + " summary") : "";
      ok(vis && /^\?Como usar /.test(txt) && n >= 2, nome + " › " + k + ": tem \"" + txt.slice(1) + "\" com " + n + " passos");
      ok((await pg.$$eval("details.ajuda", ds => ds.filter(d => d.offsetParent).length)) === 1, nome + " › " + k + ": um só tutorial na tela");
    }
    await ir(abas[0]);
    const sel = "details.ajuda[data-k=" + abas[0] + "]";
    ok(!(await pg.getAttribute(sel, "open")), nome + ": o tutorial começa fechado");
    await pg.click(sel + " summary"); await pg.waitForTimeout(150);
    await R.semRolagem(pg, nome + " com o tutorial aberto");
    await ir(abas[1]); await ir(abas[0]);
    ok((await pg.getAttribute(sel, "open")) !== null, nome + ": trocar de aba e voltar mantém o tutorial aberto");
    await ctx.close();
  }
  await b.close(); srv.close(); process.exit(R.fim());
})().catch(e => { console.error(e); process.exit(1); });
