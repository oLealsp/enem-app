// Sintaxe do Financeiro (19/12/2026): um erro de sintaxe no <script> do index.html deixa o app inteiro em branco no celular
// (nenhum botão funciona, nem o Começar). Este teste lê os scripts sem abrir o navegador. Rodar na raiz: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const PASTA = path.resolve(__dirname, "..");

test("scripts do index.html sem erro de sintaxe", () => {
  const html = fs.readFileSync(path.join(PASTA, "index.html"), "utf8");
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let m, n = 0;
  while ((m = re.exec(html))) {
    n++;
    const linha = html.slice(0, m.index).split("\n").length;
    // linhas em branco na frente para o erro apontar a linha certa do index.html
    const cod = "\n".repeat(linha - 1) + m[1];
    try { new vm.Script(cod, { filename: "index.html" }); }
    catch (e) {
      const l = (e.stack.match(/index\.html:(\d+)/) || [])[1];
      assert.fail("index.html, script " + n + (l ? ", linha " + l : "") + ": " + e.message);
    }
  }
  assert.ok(n >= 1, "achou o script principal");
});

test("arquivos .js do app sem erro de sintaxe", () => {
  for (const f of ["logica.js", "trilha-conteudo.js", "trilha-tela.js", "sw.js"]) {
    const cod = fs.readFileSync(path.join(PASTA, f), "utf8");
    assert.doesNotThrow(() => new vm.Script(cod, { filename: f }), f);
  }
});
