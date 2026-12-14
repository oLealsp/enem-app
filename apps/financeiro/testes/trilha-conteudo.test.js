// Confere o conteúdo da Trilha do dinheiro: estrutura, perguntas, fontes, glossário e quadros. Rodar na raiz: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../trilha-conteudo.js");
const F = require("../logica.js");

test("trilha: toda lição tem fontes, data de revisão, texto e 3 ou 4 perguntas válidas; ids únicos", () => {
  const ids = new Set();
  const novo = id => { assert.ok(id && !ids.has(id), "id repetido ou vazio: " + id); ids.add(id); };
  F.etapasDe(C).forEach(({ et }) => {
    novo(et.id); assert.ok(et.n && et.sub && et.min >= 20 && et.min <= 30, et.id + ": etapa de 20 a 30 min (" + et.min + ")");
    assert.equal(et.licoes.length, 3, et.id + ": 3 lições por etapa");
    assert.equal(et.resumo.length, 5, et.id + ": resumo em 5 pontos"); assert.ok(et.missao.length > 40, et.id + ": missão");
    et.licoes.forEach(l => {
      novo(l.id); assert.ok(l.t && l.min > 0 && /^\d{4}-\d{2}-\d{2}$/.test(l.rev), l.id);
      assert.ok(l.fontes.length >= 1, l.id + ": fontes"); l.fontes.forEach(f => assert.ok(f.length > 20, l.id));
      const palavras = l.b.filter(b => ["p", "fato", "evid", "deb", "autor", "lista"].includes(b[0])).map(b => [].concat(b[1]).join(" ")).join(" ").split(/\s+/).length;
      assert.ok(palavras >= 300, l.id + ": texto curto demais (" + palavras + " palavras)");
      assert.ok(l.perguntas.length >= 3 && l.perguntas.length <= 4, l.id);
      l.perguntas.forEach(q => { novo(q.id); assert.ok(q.q && q.ex && q.ops.length >= 3, q.id); assert.ok(Number.isInteger(q.ok) && q.ok >= 0 && q.ok < q.ops.length, q.id + ": resposta certa fora das opções"); });
    });
  });
});

test("trilha: blocos conhecidos, termos do glossário existem e quadros 'Com o seu dinheiro' e calculadoras são válidos", () => {
  const tipos = ["p", "h", "fato", "evid", "deb", "autor", "lista", "seu", "calc"], seus = ["juros", "contas", "sobra", "hora", "limite", "gastos", "verba"], calcs = ["juros", "horas", "parcelado"];
  const usados = new Set();
  F.etapasDe(C).forEach(({ et }) => et.licoes.forEach(l => l.b.forEach(b => {
    assert.ok(tipos.includes(b[0]), l.id + ": bloco " + b[0]);
    if (b[0] === "seu") assert.ok(seus.includes(b[1]), l.id + ": seu " + b[1]);
    if (b[0] === "calc") assert.ok(calcs.includes(b[1]), l.id + ": calc " + b[1]);
    const txt = Array.isArray(b[1]) ? b[1].join(" ") : String(b[1]);
    (txt.match(/\[\[[^\]|]+\|([^\]]+)\]\]/g) || []).forEach(m => { const id = m.replace(/.*\|/, "").replace("]]", ""); usados.add(id); assert.ok(C.glossario[id], l.id + ": termo sem glossário " + id); });
    assert.ok(!/\[\[[^\]]*\]\]/.test(txt.replace(/\[\[[^\]|]+\|[^\]]+\]\]/g, "")), l.id + ": termo mal formado");
  })));
  Object.keys(C.glossario).forEach(id => { const g = C.glossario[id]; assert.ok(g[0] && g[1].length > 20, id); });
  assert.ok(usados.size >= 20, "glossário usado nas lições");
});

test("trilha: total anunciado e módulos com nome", () => {
  assert.ok(C.total >= F.etapasDe(C).length);
  assert.equal(C.modulos.length, 12); C.modulos.forEach(m => assert.ok(m.id && m.n, m.id));
  assert.equal(F.etapasDe(C).length, 8, "módulos 1 e 2 prontos (4 etapas cada)");
});
