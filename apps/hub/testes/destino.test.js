// Destino (largar hábitos, sigiloso): contagem, recorde, conquistas, recaída, junção entre aparelhos e PIN.
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");
const D = L.DIA_MS, T0 = Date.UTC(2026, 11, 1, 12);
const item = (o) => L.cleanDestino(Object.assign({ id: "x1", n: "Hábito A", ini: T0, rec: 0, quedas: [] }, o));

test("Destino: contagem em dias, horas e minutos", () => {
  const t = L.tempoLimpo(item(), T0 + 3 * D + 5 * 36e5 + 7 * 6e4 + 999);
  assert.deepEqual([t.dias, t.horas, t.min], [3, 5, 7]);
  assert.equal(L.tempoLimpo(item(), T0 - 1000).ms, 0, "início no futuro conta zero");
});

test("Destino: recaída zera a contagem e guarda o recorde", () => {
  const x = L.recair(item(), T0 + 10 * D);
  assert.equal(x.ini, T0 + 10 * D); assert.equal(x.rec, 10 * D); assert.deepEqual(x.quedas, [T0 + 10 * D]);
  const y = L.recair(x, T0 + 12 * D);
  assert.equal(y.rec, 10 * D, "recorde menor não substitui o maior");
  assert.equal(y.quedas.length, 2);
  assert.equal(L.quedasEm(y, T0 + 12 * D, 7), 2); assert.equal(L.quedasEm(y, T0 + 12 * D, 1), 1);
});

test("Destino: conquistas ganhas ficam depois da recaída", () => {
  const x = L.recair(item(), T0 + 8 * D);
  const c = L.conquistas(x, T0 + 8 * D + 1000);
  assert.deepEqual(c.filter(k => k.ok).map(k => k.d), [1, 3, 7]);
  const p = L.proximoMarco(x, T0 + 8 * D + D / 2);
  assert.equal(p.d, 1, "contagem nova mira o primeiro marco de novo"); assert.ok(p.pct > 0.49 && p.pct < 0.51);
  assert.equal(L.proximoMarco(item(), T0 + 800 * D), null, "depois do último marco não há próximo");
});

test("Destino: validação descarta o que está quebrado e mantém o que vale", () => {
  assert.equal(L.cleanDestino({ n: "", ini: T0 }), null);
  assert.equal(L.cleanDestino({ n: "X", ini: "ontem" }), null);
  const x = L.cleanDestino({ id: "a", n: "  X  ", ini: T0, rec: 5, quedas: [T0, T0, "x", -1, T0 - 5], criado: T0 - 9 });
  assert.deepEqual(x, { id: "a", n: "X", ini: T0, rec: 5, quedas: [T0 - 5, T0], criado: T0 - 9, tipo: "outro" }, "sem tipo vira Outro");
  assert.deepEqual(L.cleanDestino(x), x, "validar de novo não muda nada");
  const s = L.clean({ v: 3, destino: [x, { n: "sem início" }] });
  assert.equal(s.destino.length, 1);
  assert.deepEqual(L.clean({ v: 3 }).destino, [], "estado antigo sem Destino abre vazio");
});

test("Destino: sincronização junta recaídas dos dois aparelhos e não perde recorde", () => {
  const base = L.clean({ v: 3, destino: [item()] });
  const a = L.clean(Object.assign({}, base, { atualizado: 10, destino: [L.recair(base.destino[0], T0 + 20 * D)] }));
  const b = L.clean(Object.assign({}, base, { atualizado: 20, destino: [L.recair(base.destino[0], T0 + 5 * D), item({ id: "x2", n: "Hábito B" })] }));
  const m = L.mesclar(a, b);
  const x = m.destino.find(i => i.id === "x1");
  assert.equal(x.ini, T0 + 20 * D, "contagem pela recaída mais recente");
  assert.equal(x.rec, 20 * D, "maior recorde");
  assert.deepEqual(x.quedas, [T0 + 5 * D, T0 + 20 * D]);
  assert.ok(m.destino.some(i => i.id === "x2"), "item novo do outro aparelho chega");
  const apagado = L.mesclar(Object.assign({}, m, { atualizado: 30, destino: m.destino.filter(i => i.id !== "x2"), apagados: { x2: 30 } }), b);
  assert.ok(!apagado.destino.some(i => i.id === "x2"), "apagado continua apagado");
});

test("Destino: PIN guarda só o resumo e confere", async () => {
  const cr = require("node:crypto").webcrypto;
  assert.ok(L.pinValido("1234") && L.pinValido("12345678") && !L.pinValido("123") && !L.pinValido("12a4"));
  const cfg = await L.criarPin(cr, "2468");
  assert.ok(L.okPin(cfg)); assert.ok(!JSON.stringify(cfg).includes("2468"));
  assert.equal(await L.conferePin(cr, cfg, "2468"), true);
  assert.equal(await L.conferePin(cr, cfg, "2469"), false);
  assert.equal(await L.conferePin(cr, null, "2468"), false);
  assert.equal(L.pinLiberado(T0, T0 + D - 1), false); assert.equal(L.pinLiberado(T0, T0 + D), true); assert.equal(L.pinLiberado(0, T0), false);
});

test("Diário lê o Destino: dias limpos no dia, recaída e humor nos dias de recaída", () => {
  const Di = require("../../diario/logica.js");
  const dia = (iso, h) => { const [a, b, c] = iso.split("-").map(Number); return new Date(a, b - 1, c, h || 12).getTime(); };
  const hub = { destino: [{ id: "x", n: "A", ini: dia("2026-12-10", 20), rec: 0, quedas: [dia("2026-12-05", 22), dia("2026-12-10", 20)], criado: dia("2026-12-01", 8) }, { n: "", ini: 5 }, "lixo"] };
  const [x] = Di.destinoDoHub(hub);
  assert.equal(Di.destinoDoHub(hub).length, 1, "item quebrado fica de fora"); assert.deepEqual(Di.destinoDoHub(null), []);
  const agora = dia("2026-12-13", 15);
  assert.equal(Di.destinoNoDia(x, "2026-11-30", agora).st, "antes");
  assert.deepEqual(Di.destinoNoDia(x, "2026-12-04", agora), { st: "limpo", dias: 3 });
  assert.equal(Di.destinoNoDia(x, "2026-12-05", agora).st, "queda");
  assert.deepEqual(Di.destinoNoDia(x, "2026-12-08", agora), { st: "limpo", dias: 3 }, "conta desde a recaída do dia 5");
  assert.deepEqual(Di.destinoNoDia(x, "2026-12-13", agora), { st: "limpo", dias: 2 }, "hoje conta até agora");
  const S = Di.limpar({ v: 1, dias: { "2026-12-05": { humor: 2 }, "2026-12-10": { humor: 1 }, "2026-12-06": { humor: 4 }, "2026-12-07": { humor: 4 }, "2026-12-08": { humor: 5 } } });
  const h = Di.humorRecaidas(S, x, "2026-12-13", 90);
  assert.equal(h.ok, true); assert.equal(h.q, 1.5); assert.equal(h.o, 4.3); assert.equal(h.quedas90, 2);
});

test("Destino: tipos, emblema e o que se ganha (dinheiro ou tempo)", () => {
  const b = L.cleanDestino({ id: "b", n: "B", ini: T0, tipo: "bebida", custo: 1500 });
  assert.equal(b.tipo, "bebida"); assert.deepEqual(L.ganho(b, T0 + 10 * D + 5), { gasto: 15000 }, "10 dias × R$ 15 = R$ 150");
  const r = L.cleanDestino({ id: "r", n: "R", ini: T0, tipo: "redes", min: 120 });
  assert.deepEqual(L.ganho(r, T0 + 3 * D), { tempo: 360 }, "3 dias × 2 h = 6 h");
  assert.equal(L.ganho(L.cleanDestino({ n: "O", ini: T0, tipo: "outro", custo: 100 }), T0 + D), null, "Outro não calcula");
  assert.equal(L.cleanDestino({ n: "Z", ini: T0, tipo: "inventado" }).tipo, "outro");
  assert.equal(L.cleanDestino({ n: "Z", ini: T0, custo: -3, min: "x" }).custo, undefined);
  const de = L.cleanDestino(b); assert.deepEqual(de, b, "validar de novo não muda nada");
  assert.equal(L.recair(b, T0 + D).custo, 1500, "recaída mantém o tipo e o custo");
});
