// Junção do progresso da Fátima entre aparelhos e o repositório: nada se perde.
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../fatima-logica.js");

const celular = { v: 2, criado: "2026-11-20", voz: true, letra: 24, itens: { "ler:ca": { b: 2, ok: 3, er: 1, ult: "2026-12-02", due: "2026-12-05" } },
  lic: { "ler:l1": { n: 1, ult: "2026-12-02", ok: 8, tot: 9 } }, sess: [{ d: "2026-12-02", ini: 100, min: 8, mat: "ler", lic: "l1", ok: 8, tot: 9, h: 0, completa: true }] };
const outro = { v: 2, criado: "2026-11-25", voz: false, letra: 18, itens: { "ler:ca": { b: 0, ok: 1, er: 1, ult: "2026-11-30" }, "mat:troco": { b: 1, ok: 1, er: 0, ult: "2026-12-01" } },
  lic: { "ler:l1": { n: 2, ult: "2026-11-30", ok: 5, tot: 9 }, "mat:m1": { n: 1, ult: "2026-12-01" } }, sess: [{ d: "2026-12-01", ini: 50, min: 6, mat: "mat", lic: "m1", ok: 4, tot: 5 }, { d: "2026-12-02", ini: 100, min: 8, mat: "ler", lic: "l1", ok: 8, tot: 9, h: 0, completa: true }] };

test("junta dois aparelhos sem perder sessões, lições nem exercícios", () => {
  const m = L.mesclarF(celular, outro);
  assert.equal(m.sess.length, 2, "a sessão repetida conta uma vez só");
  assert.deepEqual(m.sess.map(s => s.lic), ["m1", "l1"], "em ordem de horário");
  assert.equal(m.lic["ler:l1"].n, 2, "vezes feitas: o maior número");
  assert.equal(m.lic["ler:l1"].ult, "2026-12-02"); assert.equal(m.lic["ler:l1"].ok, 8, "acertos da vez mais recente");
  assert.ok(m.lic["mat:m1"], "lição feita só no outro aparelho");
  assert.equal(m.itens["ler:ca"].ok, 3, "exercício: o registro mais recente"); assert.ok(m.itens["mat:troco"]);
  assert.equal(m.letra, 24, "preferências ficam as deste aparelho"); assert.equal(m.criado, "2026-11-20");
});

test("juntar de novo não muda nada, e a ordem dos aparelhos não perde dados", () => {
  const m = L.mesclarF(celular, outro);
  assert.deepEqual(L.mesclarF(m, outro), m);
  const n = L.mesclarF(outro, celular);
  assert.equal(n.sess.length, m.sess.length); assert.deepEqual(Object.keys(n.lic).sort(), Object.keys(m.lic).sort()); assert.deepEqual(Object.keys(n.itens).sort(), Object.keys(m.itens).sort());
});

test("celular novo (vazio) recebe tudo do repositório", () => {
  const m = L.mesclarF({}, celular);
  assert.equal(m.sess.length, 1); assert.equal(m.lic["ler:l1"].n, 1); assert.equal(m.itens["ler:ca"].ok, 3);
  assert.ok(L.vazio(L.limparF({}))); assert.ok(!L.vazio(m));
});

test("validação não descarta campos válidos e ignora lixo", () => {
  const o = L.limparF(Object.assign({}, celular, { sess: [null, "x", celular.sess[0]], itens: Object.assign({}, celular.itens, { z: "lixo" }) }));
  assert.equal(o.sess.length, 1); assert.equal(o.itens["ler:ca"].due, "2026-12-05", "campos extras do exercício ficam");
  assert.deepEqual(o.itens.z, { b: 0, ok: 0, er: 0 });
});

test("pacote enviado tem o estado completo e o resumo", () => {
  const p = L.pacote(celular, { v: 2, em: "2026-12-02" }, Date.UTC(2026, 11, 2));
  assert.equal(p.tipo, "fatima"); assert.equal(p.estado, celular); assert.equal(p.resumo.em, "2026-12-02"); assert.equal(p.em, "2026-12-02T00:00:00.000Z");
});
