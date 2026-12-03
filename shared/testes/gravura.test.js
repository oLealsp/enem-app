// O kit shared/gravura.css precisa continuar igual à Gravura do ATLAS (apps/hub/index.html).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const raiz = path.resolve(__dirname, "../..");
const kit = fs.readFileSync(path.join(raiz, "shared/gravura.css"), "utf8");
const hub = fs.readFileSync(path.join(raiz, "apps/hub/index.html"), "utf8");
const bloco = hub.slice(hub.indexOf("Atlas · Gravura"));
const v = (txt, nome) => { const m = txt.match(new RegExp("--" + nome + ":(#[0-9A-Fa-f]{6})")); return m && m[1].toUpperCase(); };

test("cores do kit iguais às do ATLAS (tema escuro)", () => {
  for (const [g, h] of [["g-bg", "bg"], ["g-card", "card"], ["g-ink", "ink"], ["g-muted", "muted"], ["g-line", "line"], ["g-soft", "soft"], ["g-pill", "pill"], ["g-iv", "iv"], ["g-deep", "deep"], ["g-bad", "bad"]])
    assert.equal(v(kit, g), v(bloco, h), g + " deveria ser igual a --" + h + " do ATLAS");
});

test("cada app tem cor profunda igual ao fundo do emblema no ATLAS", () => {
  const emb = hub.match(/const EMB_COLOR=\{([^}]*)\}/)[1];
  const cor = k => emb.match(new RegExp(k + ':"(#[0-9A-Fa-f]{6})"'))[1].toUpperCase();
  for (const [app, ic] of [["trilha", "owl"], ["financeiro", "coin"], ["treino", "glove"], ["ingles", "scroll"]]) {
    const m = kit.match(new RegExp("\\[data-app=" + app + "\\]\\{--g-deep:(#[0-9A-Fa-f]{6})"));
    assert.ok(m, "falta o acento de " + app);
    assert.equal(m[1].toUpperCase(), cor(ic), app);
  }
});

test("fontes e letra mínima", () => {
  assert.match(kit, /--g-fd:"Fraunces"/); assert.match(kit, /--g-fb:"Figtree"/);
  const pequenas = [...kit.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)].map(m => +m[1]).filter(n => n < 12);
  assert.deepEqual(pequenas, [], "nenhuma letra abaixo de 12 px");
});
