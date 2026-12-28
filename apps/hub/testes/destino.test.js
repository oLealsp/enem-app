// Destino (largar hábitos, sigiloso): contagem, recorde, conquistas, recaída (na hora ou depois), histórico, junção entre aparelhos e PIN.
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
  // até 27/12/2026 esperava 20 dias (o maior dos dois aparelhos). Com uma recaída no dia 5 e outra no dia 20,
  // o maior tempo limpo de verdade é do dia 5 ao dia 20: 15 dias.
  assert.equal(x.rec, 15 * D, "recorde sai do histórico somado: 15 dias, não 20");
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

/* ---- recaída registrada depois, com data e custo (28/12/2026) ---- */
// horário local do aparelho, para valer em qualquer fuso
const em = (a, m, d, h, mi) => new Date(a, m - 1, d, h || 0, mi || 0).getTime();
const diaL = ms => { const d = new Date(ms), p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); };
const copia = x => JSON.parse(JSON.stringify(x));
const hub = (atualizado, ...destino) => L.clean({ v: 3, atualizado, destino });
// junta nos dois sentidos (qualquer aparelho pode ser o mais novo) e confere que dá o mesmo
function junta(x, y) {
  const um = L.mesclar(hub(10, x), hub(20, y)).destino[0], dois = L.mesclar(hub(20, x), hub(10, y)).destino[0];
  assert.deepEqual(um, dois, "a ordem dos aparelhos não muda o resultado");
  assert.deepEqual(L.cleanDestino(copia(um)), um, "o resultado da junção é válido");
  return um;
}

test("Destino: recaída registrada depois conta de quando aconteceu, não de quando foi registrada", () => {
  const antes = item(), foto = copia(antes);
  const x = L.recair(antes, T0 + 10 * D, T0 + 6 * D);
  assert.equal(x.ini, T0 + 6 * D); assert.deepEqual(x.quedas, [T0 + 6 * D]);
  assert.equal(x.rec, 6 * D, "o tempo até o registro não entra no recorde");
  assert.equal(L.tempoLimpo(x, T0 + 10 * D).dias, 4);
  assert.deepEqual(antes, foto, "o item original não é alterado");
  assert.equal(x.det, undefined, "sem custo não cria detalhe");
});

test("Destino: recaída esquecida no meio de uma sequência antiga baixa o recorde e não muda a contagem atual", () => {
  const x = L.recair(item(), T0 + 20 * D);
  assert.equal(x.rec, 20 * D);
  const y = L.recair(x, T0 + 25 * D, T0 + 8 * D);
  assert.equal(y.ini, T0 + 20 * D); assert.equal(y.rec, 12 * D, "do dia 8 ao dia 20");
  assert.deepEqual(y.quedas, [T0 + 8 * D, T0 + 20 * D], "histórico em ordem");
});

test("Destino: data futura vira agora", () => {
  const ag = T0 + 4 * D;
  const x = L.recair(item(), ag, ag + 9 * D);
  assert.deepEqual([x.ini, x.rec, x.quedas], [ag, 4 * D, [ag]]);
  const y = L.recair(item(), ag, ag + D, ag + 3 * D);
  assert.deepEqual(y.quedas, [ag], "começo e fim no futuro viram uma recaída só, agora");
  assert.deepEqual(L.recair(item(), ag, NaN, "x").quedas, [ag], "data quebrada vira agora");
});

test("Destino: vários dias seguidos entram um por dia, na virada do mês, e a contagem recomeça no último", () => {
  const base = item({ ini: em(2026, 11, 1, 8), criado: em(2026, 11, 1, 8) }), ag = em(2026, 12, 5, 15);
  const de = em(2026, 11, 28, 23, 50), ate = em(2026, 12, 2, 0, 10);
  const x = L.recair(base, ag, de, ate);
  assert.deepEqual(x.quedas.map(diaL), ["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"]);
  assert.equal(x.quedas[0], de); assert.equal(x.quedas[4], ate, "pontas no horário escolhido");
  assert.equal(x.ini, ate); assert.equal(x.rec, de - base.criado, "recorde é o tempo antes do primeiro dia");
  assert.deepEqual(L.recair(base, ag, ate, de), x, "de e até trocados dão o mesmo");
  assert.deepEqual(L.recair(base, ag, de, ag + 9 * D).quedas.map(diaL).slice(-1), ["2026-12-05"], "fim no futuro para em hoje");
  const ano = L.recair(base, em(2027, 1, 3, 9), em(2026, 12, 30, 22), em(2027, 1, 2, 22));
  assert.deepEqual(ano.quedas.map(diaL), ["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"], "virada do ano");
  assert.equal(L.recair(base, ag, em(2026, 12, 1, 9), em(2026, 12, 1, 23)).quedas.length, 1, "começo e fim no mesmo dia: uma só");
});

test("Destino: vários dias não duplicam um dia que já tinha recaída", () => {
  const base = item({ ini: em(2026, 11, 1, 8), criado: em(2026, 11, 1, 8) }), ag = em(2026, 12, 5, 15), meio = em(2026, 11, 30, 21), comeco = em(2026, 11, 28, 7);
  const x = L.recair(L.recair(base, ag, meio), ag, comeco);
  const y = L.recair(x, ag, em(2026, 11, 28, 22), em(2026, 12, 1, 22));
  assert.deepEqual(y.quedas.map(diaL), ["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"]);
  assert.ok(y.quedas.includes(meio) && y.quedas.includes(comeco), "as que já existiam ficam no horário delas");
});

test("Destino: recaída de antes do começo fica no histórico e não mexe na contagem", () => {
  const x = L.recair(item(), T0 + 5 * D, T0 - 3 * D);
  assert.deepEqual([x.ini, x.rec, x.quedas], [T0, 0, [T0 - 3 * D]]);
  const y = L.recair(x, T0 + 5 * D, T0 + 2 * D);
  assert.deepEqual(L.historicoQuedas(y), [{ q: T0 + 2 * D, limpo: 2 * D, det: null }, { q: T0 - 3 * D, limpo: null, det: null }], "da mais recente para a mais antiga");
  assert.deepEqual(L.historicoQuedas(item()), [], "sem recaída, histórico vazio");
});

test("Destino: apagar uma recaída refaz contagem e recorde e leva o que ela custou", () => {
  const a = T0 + 4 * D, b = T0 + 10 * D, ag = T0 + 12 * D;
  let x = L.recair(item(), ag, a, undefined, { g: 5000 }); x = L.recair(x, ag, b, undefined, { m: 90 });
  assert.deepEqual([x.ini, x.rec], [b, 6 * D]);
  const semB = L.tiraQueda(x, b);
  assert.deepEqual([semB.ini, semB.rec, semB.quedas, semB.fora], [a, 4 * D, [a], [b]]);
  assert.deepEqual(Object.keys(semB.det), [String(a)], "só o custo da apagada sai");
  const semA = L.tiraQueda(x, a);
  assert.deepEqual([semA.ini, semA.rec], [b, 10 * D], "sem a do meio, a sequência volta inteira");
  const nada = L.tiraQueda(semB, a);
  assert.deepEqual([nada.ini, nada.rec, nada.quedas, nada.det], [T0, 0, [], undefined], "sem recaídas, volta ao começo");
  assert.deepEqual(L.tiraQueda(x, 123), x, "recaída que não existe não muda nada");
});

test("Destino: corrigir a data refaz tudo e o custo vai junto", () => {
  const a = T0 + 4 * D, p = T0 + 7 * D, ag = T0 + 12 * D;
  const x = L.recair(item(), ag, a, undefined, { g: 5000, m: 90, x: ["comer"], o: "ligar para alguém" });
  const y = L.mudaQueda(x, a, p, ag + 5);
  assert.deepEqual([y.ini, y.rec, y.quedas, y.fora], [p, 7 * D, [p], [a]]);
  assert.deepEqual(y.det, { [p]: { g: 5000, m: 90, x: ["comer"], o: "ligar para alguém", u: ag + 5 } });
  assert.deepEqual(L.mudaQueda(x, a, p, ag + 5, { g: 700 }).det, { [p]: { g: 700, u: ag + 5 } }, "custo novo substitui o antigo");
  const so = L.mudaQueda(x, a, a, ag + 9, { g: 100 });
  assert.deepEqual([so.quedas, so.fora, so.det], [[a], undefined, { [a]: { g: 100, u: ag + 9 } }], "só o custo: a data e o instante ficam");
  assert.deepEqual(L.mudaQueda(x, a, a, ag + 9, {}).det, { [a]: { u: ag + 9 } }, "limpar o custo deixa só a marca da edição");
  assert.deepEqual(L.mudaQueda(x, a, a, ag + 9), x); assert.deepEqual(L.mudaQueda(x, 123, p, ag), x);
});

test("Destino: recolocar no mesmo instante de uma apagada vale, mesmo depois de sincronizar", () => {
  const a = T0 + 4 * D, ag = T0 + 12 * D;
  const x = L.recair(item(), ag, a), semA = L.tiraQueda(x, a), de = L.recair(semA, ag, a, undefined, { g: 300 });
  assert.equal(de.quedas.length, 1); assert.ok(de.quedas[0] > a && de.quedas[0] - a < 1000, "anda 1 ms para não bater na apagada");
  assert.equal(de.det[de.quedas[0]].g, 300, "o custo acompanha o instante novo");
  const m = junta(de, x);
  assert.deepEqual(m.quedas, de.quedas, "nem some nem duplica com a cópia antiga");
  const again = L.recair(L.tiraQueda(de, de.quedas[0]), ag, a);
  assert.equal(again.quedas.length, 1); assert.equal(again.fora.length, 2); assert.ok(!again.fora.includes(again.quedas[0]));
  const volta = L.mudaQueda(L.mudaQueda(x, a, a + D, ag), a + D, a, ag);
  assert.equal(volta.quedas.length, 1); assert.ok(volta.quedas[0] - a < 1000 && !volta.fora.includes(volta.quedas[0]), "corrigir e voltar atrás");
});

test("Destino: apagada ou corrigida não volta de um aparelho com a cópia antiga", () => {
  const a = T0 + 4 * D, b = T0 + 10 * D, ag = T0 + 12 * D;
  const velho = L.recair(L.recair(item(), ag, a, undefined, { g: 900 }), ag, b);
  const apagou = junta(L.tiraQueda(velho, b), velho);
  assert.deepEqual([apagou.quedas, apagou.ini, apagou.rec, apagou.fora], [[a], a, 4 * D, [b]]);
  const p = T0 + 6 * D, corrigiu = junta(L.mudaQueda(velho, a, p, ag), velho);
  assert.deepEqual([corrigiu.quedas, corrigiu.ini, corrigiu.rec], [[p, b], b, 6 * D]);
  assert.deepEqual(Object.keys(corrigiu.det), [String(p)], "custo só na data corrigida");
  const dois = junta(L.tiraQueda(velho, a), L.recair(velho, ag, T0 + 11 * D));
  assert.deepEqual([dois.quedas, dois.fora], [[b, T0 + 11 * D], [a]], "apagar num aparelho e registrar no outro: valem os dois");
  assert.deepEqual(junta(apagou, velho), apagou, "sincronizar de novo não muda nada");
});

test("Destino: custo editado nos dois aparelhos, vale o mais recente; apagado continua apagado", () => {
  const a = T0 + 4 * D, ag = T0 + 12 * D, x = L.recair(item(), ag, a, undefined, { g: 900, o: "jantar" });
  const m = junta(L.mudaQueda(x, a, a, ag + 10, { g: 100 }), L.mudaQueda(x, a, a, ag + 20, { g: 200, m: 60 }));
  assert.deepEqual(m.det, { [a]: { g: 200, m: 60, u: ag + 20 } });
  assert.deepEqual(junta(L.mudaQueda(x, a, a, ag + 30, { g: 0, m: 0, x: [], o: "" }), x).det, { [a]: { u: ag + 30 } }, "o custo apagado não volta");
  assert.deepEqual(junta(L.recair(item(), ag, a), x).det, x.det, "um aparelho sem custo não apaga o do outro");
});

test("Destino: recorde e contagem antigos que o histórico não explica continuam valendo", () => {
  const v = item({ ini: T0 + 30 * D, criado: T0, rec: 50 * D, quedas: [T0 + 30 * D] }), ag = T0 + 35 * D;
  assert.equal(L.recair(v, ag, T0 + 10 * D).rec, 50 * D); assert.equal(L.tiraQueda(v, T0 + 30 * D).rec, 50 * D);
  assert.equal(junta(v, item({ criado: T0 })).rec, 50 * D);
  const semCriado = L.cleanDestino({ id: "x1", n: "A", ini: T0 + 9 * D, rec: 9 * D, quedas: [T0 + 9 * D] });
  const y = L.recair(semCriado, ag, T0 + 20 * D);
  assert.deepEqual([y.ini, y.rec], [T0 + 20 * D, 11 * D]);
  const semLista = L.recair(item({ ini: T0 + 40 * D, criado: T0 }), T0 + 42 * D, T0 + 5 * D);
  assert.equal(semLista.ini, T0 + 40 * D, "contagem sem a recaída no histórico não volta para trás");
});

test("Destino: validação de recaídas apagadas e custos é estável e descarta o que não tem dono", () => {
  const a = T0 + 4 * D, o = L.cleanDestino({ id: "a", n: "X", ini: a, criado: T0, quedas: [a], fora: [T0 + 9, T0 + 9, "x", -1, T0 + 3],
    det: { [a]: { g: 1999.6, m: 90, x: ["comer", "comer", ""], o: "  sair  ", u: T0, z: 1 }, [T0 + 7]: { g: 5, u: 1 }, lixo: { g: 1 } } });
  assert.deepEqual(o.fora, [T0 + 3, T0 + 9]);
  assert.deepEqual(o.det, { [a]: { g: 2000, m: 90, x: ["comer"], o: "sair", u: T0 } }, "custo de recaída que não existe sai");
  assert.deepEqual(L.cleanDestino(copia(o)), o, "validar de novo não muda nada");
  const soU = L.cleanDestino({ n: "X", id: "a", ini: a, quedas: [a], det: { [a]: { u: 7 } } });
  assert.deepEqual(soU.det, { [a]: { u: 7 } }); assert.deepEqual(L.cleanDestino(copia(soU)), soU, "marca de custo apagado fica");
  const q = L.cleanDestino({ id: "a", n: "X", ini: a, quedas: [a], fora: "x", det: { [a]: { g: -5, m: "x", x: 3, o: "  " } } });
  assert.ok(!("fora" in q) && !("det" in q), "campos quebrados somem sem levar o item");
});

test("Destino: soma do que as recaídas custaram no período", () => {
  const ag = T0 + 40 * D; let x = item();
  assert.deepEqual(L.custoQuedas(x, ag, 30), { g: 0, m: 0 });
  x = L.recair(x, ag, T0 + 5 * D, undefined, { g: 9999, m: 999 }); // fora dos 30 dias
  x = L.recair(x, ag, T0 + 20 * D, undefined, { g: 8000 });
  x = L.recair(x, ag, T0 + 30 * D, undefined, { g: 1250, m: 90, o: "treino" });
  x = L.recair(x, ag, T0 + 35 * D);
  assert.deepEqual(L.custoQuedas(x, ag, 30), { g: 9250, m: 90 });
  assert.deepEqual(L.custoQuedas(x, ag, 365), { g: 19249, m: 1089 });
  const v = L.recair(item(), ag, T0 + 30 * D, T0 + 34 * D, { g: 700 });
  assert.equal(L.custoQuedas(v, ag, 30).g, 700, "vários dias: o custo entra uma vez, na última");
});

test("Destino: registrar de novo no mesmo instante, sem custo, não apaga o custo que já estava lá", () => {
  const a = T0 + 4 * D, b = T0 + 6 * D, ag = T0 + 12 * D, vazio = { g: 0, m: 0, x: [], o: "" }; // o que a tela manda com os campos em branco
  const x = L.recair(item(), ag, a, undefined, { g: 8000, o: "jantar" });
  assert.equal((L.recair(x, ag + 5, a, undefined, vazio).det[a] || {}).g, 8000, "tocar 'Ontem à noite' duas vezes");
  const y = L.recair(x, ag, b);
  assert.equal((L.mudaQueda(y, b, a, ag + 5, vazio).det[a] || {}).g, 8000, "corrigir outra recaída para o mesmo instante");
});

test("Destino: registrar de novo no mesmo instante completa o que já existe", () => {
  const a = T0 + 4 * D, b = T0 + 6 * D, ag = T0 + 12 * D;
  const x = L.recair(item(), ag, a, undefined, { g: 8000, x: ["comer"], o: "jantar" });
  const y = L.recair(x, ag + 5, a, undefined, { g: 0, m: 90, x: ["comer", "dormir"], o: "ligar para alguém" });
  assert.deepEqual(y.quedas, [a], "continua uma recaída só");
  assert.deepEqual(y.det, { [a]: { g: 8000, m: 90, x: ["comer", "dormir"], o: "jantar · ligar para alguém", u: ag + 5 } }, "branco não apaga, o que faltava entra, listas e textos se somam");
  assert.equal(L.recair(x, ag + 5, a, undefined, { g: 9500 }).det[a].g, 9500, "valor novo substitui");
  assert.equal(L.recair(x, ag + 5, a, undefined, { o: "jantar" }).det[a].o, "jantar", "o mesmo texto não se repete");
  assert.deepEqual(L.recair(x, ag + 5, a).det, x.det, "sem custo nenhum, nada muda");
  assert.deepEqual(junta(y, x).det, y.det, "a versão completada vale na sincronização");
  // corrigir uma recaída para o instante de outra que já tem custo: viram uma, com os dois custos
  const dois = L.recair(x, ag, b, undefined, { m: 60, x: ["treinar"], o: "sair" });
  const z = L.mudaQueda(dois, b, a, ag + 9, dois.det[b]);
  assert.deepEqual([z.quedas, z.fora, z.ini], [[a], [b], a]);
  assert.deepEqual(z.det, { [a]: { g: 8000, m: 60, x: ["comer", "treinar"], o: "jantar · sair", u: ag + 9 } });
  assert.deepEqual(L.mudaQueda(dois, b, a, ag + 9).det, z.det, "sem mandar o custo, o da corrigida vai junto e se soma");
  // só ao corrigir a própria recaída o campo em branco apaga
  assert.deepEqual(L.mudaQueda(x, a, a, ag + 9, { g: 0, m: 0, x: [], o: "" }).det, { [a]: { u: ag + 9 } });
  // depois de apagado de propósito, registrar de novo volta a valer
  assert.deepEqual(L.recair(L.mudaQueda(x, a, a, ag + 9, {}), ag + 20, a, undefined, { g: 100 }).det, { [a]: { g: 100, u: ag + 20 } });
});

test("Destino: dois textos longos no mesmo instante não são cortados", () => {
  const q = T0 + 5 * D, a = "a".repeat(200), b = "b".repeat(200);
  const x = L.cleanDestino(L.recair(L.recair(item(), T0 + 6 * D, q, undefined, { o: a }), T0 + 6 * D, q, undefined, { o: b }));
  assert.equal(x.det[q].o, a + " · " + b);
});

test("Destino: baixar de um aparelho em versão antiga não apaga custos nem ressuscita recaída apagada", () => {
  const a = T0 + 4 * D, b = T0 + 10 * D, c = T0 + 11 * D, ag = T0 + 12 * D;
  const antes = L.recair(L.recair(item(), ag, a, undefined, { g: 900, m: 60, x: ["comer"], o: "jantar" }), ag, b);
  const aqui = L.tiraQueda(antes, b), foto = copia(aqui);
  // versão antiga: não conhece det nem fora, ainda tem a apagada e registrou outra coisa
  const antiga = copia(antes); delete antiga.det; delete antiga.fora; antiga.n = "Nome novo";
  const [x] = L.baixaDestino([antiga], [aqui]);
  assert.deepEqual([x.quedas, x.fora, x.ini, x.rec], [[a], [b], a, 4 * D], "a apagada não volta e a contagem é a certa");
  assert.deepEqual(x.det, aqui.det, "o custo continua");
  assert.equal(x.n, "Nome novo", "a mudança do outro aparelho chega");
  assert.deepEqual(aqui, foto, "o estado daqui não é alterado no meio");
  assert.deepEqual(L.cleanDestino(copia(x)), x, "o resultado é válido");
  const comNova = copia(antiga); comNova.quedas.push(c); comNova.ini = c;
  const [y] = L.baixaDestino([comNova], [aqui]);
  assert.deepEqual([y.quedas, y.ini, y.rec, y.det], [[a, c], c, 7 * D, aqui.det], "recaída nova do outro aparelho entra");
  // versão nova: o que ela editou, corrigiu ou apagou vale
  assert.deepEqual(L.baixaDestino([L.mudaQueda(aqui, a, a, ag + 9, { g: 100 })], [aqui])[0].det, { [a]: { g: 100, u: ag + 9 } }, "edição mais recente do remoto vale");
  assert.deepEqual(L.baixaDestino([L.tiraQueda(aqui, a)], [aqui])[0].quedas, [], "apagada lá sai daqui");
});

test("Destino: baixar mantém a lista do outro aparelho (apagados fora, novos dentro)", () => {
  const um = item(), dois = item({ id: "x2", n: "Hábito B" }), tres = item({ id: "x3", n: "Hábito C" });
  assert.deepEqual(L.baixaDestino([um, tres], [um, dois]).map(x => x.id), ["x1", "x3"], "o que não veio foi apagado lá; o novo entra");
  assert.deepEqual(L.baixaDestino([tres], [um])[0], tres, "item novo entra como veio");
  assert.deepEqual(L.baixaDestino([], [um]), []); assert.deepEqual(L.baixaDestino([um], []), [um]);
  assert.deepEqual(L.baixaDestino([], []), []); assert.deepEqual(L.baixaDestino(undefined, undefined), []);
});
