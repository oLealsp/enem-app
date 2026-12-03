// Cópias automáticas dos dados (shared/seguranca.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const G = require("../seguranca.js");
function memoria(limite) { const m = {}; global.localStorage = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { if (limite && String(v).length > limite) throw new Error("cheio"); m[k] = String(v); }, removeItem: k => { delete m[k]; } }; return m; }

test("uma cópia por dia, a primeira do dia, e só as dos últimos 3 dias", () => {
  memoria();
  assert.equal(G.copiaDoDia("x", { n: 1 }, "2026-12-01"), true);
  assert.equal(G.copiaDoDia("x", { n: 2 }, "2026-12-01"), false, "o mesmo dia não troca a cópia");
  G.copiaDoDia("x", { n: 3 }, "2026-12-02"); G.copiaDoDia("x", { n: 4 }, "2026-12-03"); G.copiaDoDia("x", { n: 5 }, "2026-12-04");
  assert.deepEqual(G.copias("x").map(c => [c.dia, c.dados.n]), [["2026-12-04", 5], ["2026-12-03", 4], ["2026-12-02", 3]]);
});

test("estado vazio não vira cópia nem apaga as boas", () => {
  memoria();
  G.copiaDoDia("x", { n: 1 }, "2026-12-01");
  assert.equal(G.copiaDoDia("x", {}, "2026-12-02"), false);
  assert.equal(G.copiaDoDia("x", null, "2026-12-02"), false);
  assert.equal(G.copias("x").length, 1);
});

test("cópia antes de importar fica junto, sem tirar as cópias do dia", () => {
  memoria();
  G.copiaDoDia("x", { n: 1 }, "2026-12-01"); G.copiaDoDia("x", { n: 2 }, "2026-12-02");
  G.copiaAntes("x", { n: 9 }, "antes de importar", "2026-12-02");
  const l = G.copias("x");
  assert.equal(l.length, 3); assert.equal(l[2].rotulo, "antes de importar"); assert.equal(G.nome(l[2]), "02/12, antes de importar");
  G.copiaAntes("x", { n: 10 }, "antes de restaurar"); G.copiaAntes("x", { n: 11 }, "antes de apagar");
  assert.equal(G.copias("x").filter(c => c.rotulo).length, 2, "no máximo 2 cópias de 'antes de'");
});

test("a cópia é independente do estado (mudar o estado depois não muda a cópia)", () => {
  memoria(); const e = { lista: [1] };
  G.copiaDoDia("x", e, "2026-12-01"); e.lista.push(2);
  assert.deepEqual(G.copias("x")[0].dados.lista, [1]);
});

test("aparelho sem espaço: guarda o que couber, sem erro", () => {
  memoria(120);
  G.copiaDoDia("x", { t: "a".repeat(40) }, "2026-12-01");
  G.copiaDoDia("x", { t: "b".repeat(40) }, "2026-12-02");
  assert.ok(G.copias("x").length >= 1);
  delete global.localStorage;
});
