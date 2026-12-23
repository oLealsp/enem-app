// Gravação no aparelho: se ela for cancelada (falta de espaço, por exemplo), idb.put, idb.del e fidb.put respondem false.
// Antes, sem onabort, fidb.put e idb.del ficavam sem resposta para sempre, e quem esperava por eles travava (23/12/2026).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const H = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const trecho = (ini, fim) => { const i = H.indexOf(ini), j = H.indexOf(fim, i); assert.ok(i >= 0 && j > i, ini); return H.slice(i, j + fim.length); };
const monta = (nome, banco) => nome === "idb" ? new Function("db", trecho("const idb={", "\n};") + "return idb")(banco) : new Function("fdb", trecho("const fidb={", "})};") + "return fidb")(banco);
// banco falso: a transação termina com o evento pedido, depois do commit()
const banco = (fim, visto = []) => ({ transaction: () => { const t = { objectStore: () => ({ put: (v, k) => visto.push(["put", k, v]), delete: k => visto.push(["delete", k]) }), commit: () => visto.push(["commit"]) }; setImmediate(() => { if (t["on" + fim]) t["on" + fim]({}); }); return t; } });
const resposta = pr => Promise.race([pr, new Promise(r => setTimeout(() => r("sem resposta"), 200))]);
const CASOS = [["idb", "put"], ["idb", "del"], ["fidb", "put"]];

for (const [o, f] of CASOS) test(`${o}.${f}: cancelada ou com erro responde false; gravada responde true`, async () => {
  for (const [fim, r] of [["abort", false], ["error", false], ["complete", true]]) {
    const visto = []; assert.equal(await resposta(monta(o, banco(fim, visto))[f]("estado", { a: 1 })), r, fim);
    assert.deepEqual(visto, [f === "put" ? ["put", "estado", { a: 1 }] : ["delete", "estado"], ["commit"]], "grava e fecha na hora");
  }
});

test("sem banco, ou com o banco recusando, também responde false", async () => {
  for (const [o, f] of CASOS) for (const b of [null, { transaction() { throw new Error("fechado"); } }]) assert.equal(await resposta(monta(o, b)[f]("estado", 1)), false, `${o}.${f}`);
});
