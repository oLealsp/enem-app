// Lógica dos avisos do ATLAS: validação, junção entre aparelhos e o que vai para o servidor (dados fictícios).
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logica.js");

const BASE = "https://exemplo.test/atlas/apps/hub/", copia = x => JSON.parse(JSON.stringify(x));
const com = (u, mud) => { const a = L.avisosPadrao(); a.u = u; a.l.forEach(x => { x.u = u; }); Object.keys(mud || {}).forEach(id => Object.assign(a.l.find(x => x.id === id), mud[id])); return a; };
const de = (av, id) => av.l.find(a => a.id === id);

test("padrão: 13 avisos ligados, com horário e dias válidos, e u = 0", () => {
  const P = L.avisosPadrao();
  assert.equal(P.u, 0); assert.equal(P.l.length, 13);
  assert.ok(P.l.every(a => a.on === true && a.hab === "" && a.u === 0 && L.okHM(a.h) && a.dias.length));
  const cama = copia(de(P, "cama")); P.l[0].dias.push(0); P.l[0].h = "01:00";
  assert.deepEqual(de(L.avisosPadrao(), "cama"), cama, "mexer numa cópia não muda o padrão");
});

test("cleanAvisos: ausente ou estragado vira o padrão", () => {
  for (const x of [undefined, null, "x", 3, [], {}, { l: null }, { l: "x", u: 5 }, { l: [] }, { l: [null, 3, {}] }]) assert.deepEqual(L.cleanAvisos(x), L.avisosPadrao(), JSON.stringify(x));
});

test("cleanAvisos: guarda o que foi escolhido e validar de novo não muda nada", () => {
  const x = com(50, { cama: { h: "05:45", hab: "hq" }, treino: { on: false }, leitura: { h: "23:10", dias: [0, 6] }, almoco: { dias: [] } });
  assert.deepEqual(L.cleanAvisos(copia(x)), x);
  assert.deepEqual(L.cleanAvisos(L.cleanAvisos(x)), x);
});

test("cleanAvisos: conserta só o campo ruim; aviso que falta entra no padrão e id desconhecido sai", () => {
  const o = L.cleanAvisos({ u: 7, l: [{ id: "cama", h: "5h", dias: [3, 1, 3, 9, -1, 1.5, "2"], on: 0, hab: 4 }, { id: "cafe", h: "08:15", dias: "x", on: false }, { id: "velho", h: "10:00" }] });
  assert.equal(o.u, 7); assert.deepEqual(o.l.map(a => a.id), L.AVISOS_DEF.map(a => a.id), "sempre a lista toda, na ordem");
  assert.deepEqual(de(o, "cama"), { id: "cama", on: true, h: de(L.avisosPadrao(), "cama").h, dias: [1, 3], hab: "", u: 7 });
  assert.deepEqual(de(o, "cafe"), { id: "cafe", on: false, h: "08:15", dias: [1, 2, 3, 4, 5, 6], hab: "", u: 7 });
  assert.deepEqual(de(o, "treino"), de(L.avisosPadrao(), "treino"));
  for (const u of [-1, NaN, Infinity, "9", null]) assert.equal(L.cleanAvisos({ u, l: [{ id: "cama" }] }).u, 0, String(u));
});

test("juntaAvisos: vale a mudança mais recente, em qualquer ordem; empate fica com o primeiro", () => {
  const a = com(10, { cama: { h: "05:00" } }), b = com(20, { cama: { h: "07:00" } });
  assert.deepEqual(L.juntaAvisos(a, b), b); assert.deepEqual(L.juntaAvisos(b, a), b);
  assert.deepEqual(L.juntaAvisos(a, com(10)), a);
  assert.deepEqual(L.juntaAvisos(a, undefined), a); assert.deepEqual(L.juntaAvisos(undefined, a), a);
  assert.deepEqual(L.juntaAvisos(com(0), a), a);
  assert.deepEqual(L.juntaAvisos(undefined, undefined), L.avisosPadrao());
  const j = L.juntaAvisos(a, b); de(j, "cama").h = "00:00"; assert.equal(de(b, "cama").h, "07:00", "devolve cópia");
});

test("diasTxt: nomes curtos em qualquer ordem, sem mudar a lista", () => {
  const casos = [[[], "nenhum dia"], [[0, 1, 2, 3, 4, 5, 6], "todo dia"], [[6, 5, 4, 3, 2, 1], "seg a sáb"], [[1, 2, 3, 4, 5], "seg a sex"], [[6, 0], "fim de semana"], [[6], "sáb"], [[5, 1, 3], "seg, qua, sex"]];
  for (const [d, t] of casos) { const antes = d.slice(); assert.equal(L.diasTxt(d), t); assert.deepEqual(d, antes); }
});

test("pacoteAvisos: minutos do dia, refeição pergunta 30 min depois, textos e endereço do app", () => {
  const p = Object.fromEntries(L.pacoteAvisos(L.avisosPadrao(), BASE).map(a => [a.id, a]));
  assert.equal(Object.keys(p).length, 13);
  assert.equal(p.almoco.m, 13 * 60); assert.equal(p.ceia.m, 1350); assert.equal(p.treino.m, L.hm2m(de(L.avisosPadrao(), "treino").h), "só refeição atrasa");
  assert.equal(p.cama.url, "https://exemplo.test/atlas/apps/hub/#rotina"); assert.equal(p.sabado.url, "https://exemplo.test/atlas/apps/hub/");
  assert.equal(p.almoco.url, "https://exemplo.test/atlas/apps/dieta/"); assert.equal(p.estudo.url, "https://exemplo.test/atlas/apps/enem/");
  assert.deepEqual(p.sabado.itens, [["estudo", "estudo"], ["treino", "treino"]]); assert.deepEqual(p.cama.itens, []);
  for (const a of Object.values(p)) assert.ok(a.tit && a.txts.length && a.txts.every(Boolean), a.id);
});

test("pacoteAvisos: ceia tarde não passa de 23h59", () => {
  const m = h => L.pacoteAvisos(com(1, { ceia: { h } }), BASE).find(a => a.id === "ceia").m;
  assert.equal(m("23:29"), 1439); assert.equal(m("23:30"), 1439); assert.equal(m("23:59"), 1439); assert.equal(m("23:00"), 1410);
});

test("pacoteAvisos: desligado ou sem dias não vai; o hábito escolhido fica no aparelho", () => {
  const p = L.pacoteAvisos(com(1, { treino: { on: false }, almoco: { dias: [] }, cama: { hab: "segredo" } }), BASE);
  assert.equal(p.length, 11); assert.ok(!p.some(a => a.id === "treino" || a.id === "almoco"));
  assert.ok(!JSON.stringify(p).includes("segredo"));
  const nada = L.avisosPadrao(); nada.l.forEach(a => { a.on = false; }); assert.deepEqual(L.pacoteAvisos(nada, BASE), []);
  assert.equal(L.pacoteAvisos(undefined, BASE).length, 13, "sem avisos no estado usa o padrão");
});

test("clean: estado antigo sem avisos ganha o padrão com u = 0 e não perde o resto", () => {
  const velho = L.padrao(); delete velho.avisos; velho.nome = "Pessoa"; velho.atualizado = 9;
  const o = L.clean(copia(velho));
  assert.deepEqual(o.avisos, L.avisosPadrao()); assert.equal(o.nome, "Pessoa"); assert.equal(o.atualizado, 9);
  assert.deepEqual(L.clean({ dados: { v: 3, avisos: com(5, { cama: { h: "05:00" } }) } }).avisos, com(5, { cama: { h: "05:00" } }), "arquivo exportado");
});

test("mesclar: aparelho com versão antiga, mesmo salvo depois, não apaga os horários", () => {
  const meu = L.clean({ v: 3, nome: "Pessoa", atualizado: 100, avisos: com(50, { cama: { h: "05:10", hab: "h1" }, treino: { on: false } }) });
  assert.equal(de(meu.avisos, "cama").h, "05:10");
  const antigo = L.padrao(); delete antigo.avisos; antigo.atualizado = 900;
  for (const [a, b] of [[meu, L.clean(copia(antigo))], [L.clean(copia(antigo)), meu], [meu, copia(antigo)], [copia(antigo), meu]])
    assert.deepEqual(L.clean(L.mesclar(copia(a), copia(b))).avisos, meu.avisos);
});

test("mesclar: nos dois aparelhos com avisos, vale o mexido por último, não o estado salvo por último", () => {
  const a = L.clean({ v: 3, atualizado: 900, avisos: com(10, { cama: { h: "05:00" } }) }), b = L.clean({ v: 3, atualizado: 100, avisos: com(20, { cama: { h: "07:00" } }) });
  assert.equal(de(L.mesclar(a, b).avisos, "cama").h, "07:00"); assert.equal(de(L.mesclar(b, a).avisos, "cama").h, "07:00");
});

test("juntaAvisos: mudanças em avisos diferentes, em dois aparelhos, ficam as duas (revisão de 23/12/2026)", () => {
  const a = com(10), b = com(10); Object.assign(de(a, "almoco"), { h: "13:00", u: 20 }); a.u = 20; Object.assign(de(b, "treino"), { h: "17:10", u: 30 }); b.u = 30;
  for (const j of [L.juntaAvisos(a, b), L.juntaAvisos(b, a)]) { assert.equal(de(j, "almoco").h, "13:00"); assert.equal(de(j, "treino").h, "17:10"); assert.equal(j.u, 30); }
});

test("trocaAvisos: restaurar ou importar vale como mudança de agora; arquivo sem avisos mantém os atuais", () => {
  const atual = com(500, { treino: { h: "17:10" } }), copiaVelha = com(100, { treino: { h: "16:20" } }), t = L.trocaAvisos(copiaVelha, atual, 900);
  assert.equal(de(t, "treino").h, "16:20"); assert.equal(t.u, 900, "o servidor só aceita u maior ou igual ao que tem");
  assert.equal(de(L.juntaAvisos(atual, t), "treino").h, "16:20", "a sincronização não desfaz a restauração");
  assert.deepEqual(L.trocaAvisos(L.avisosPadrao(), atual, 900), atual); assert.deepEqual(L.trocaAvisos(undefined, atual, 900), atual);
});

/* ---------- avisos em lote e dias do Treino (25/12/2026) ---------- */
test("juntarLotes: vizinhos de até 45 min chegam num só, no horário do que não é comida, e cada dia tem os seus", () => {
  const av = com(1, { jantar: { h: "19:00" }, treino: { h: "20:00" }, complementar: { h: "21:00" }, ingles: { h: "21:30" }, leitura: { h: "22:15" }, ceia: { h: "22:00" } });
  const pac = L.pacoteAvisos(av, BASE, { treino: [1, 3, 5] }), lo = L.juntarLotes(pac), dia = w => lo.filter(a => a.dias.includes(w));
  assert.ok(dia(1).filter(a => a.m >= 19 * 60).length === 3, "segunda: seis avisos da noite viram três");
  const jt = dia(1).find(a => a.itens.some(i => i[0] === "treino")); assert.equal(jt.m, 20 * 60); assert.deepEqual(jt.itens.map(i => i[0]), ["jantar", "treino"]); assert.equal(jt.tit, "Jantar e treino"); assert.match(jt.url, /treino/);
  assert.ok(!dia(2).some(a => a.id === "treino" || a.itens.some(i => i[0] === "treino")), "terça não tem treino");
  for (let w = 0; w < 7; w++) { // nenhum aviso some nem repete
    const antes = pac.filter(a => a.dias.includes(w)).map(a => a.id).sort(), dep = dia(w).flatMap(a => (a.id.startsWith("l-") ? a.itens.map(i => i[0]) : [a.id])).sort();
    assert.deepEqual(dep, antes, "dia " + w);
  }
  assert.ok(lo.length <= 40 && lo.every(a => /^[a-z0-9-]{1,40}$/i.test(a.id) && a.itens.length <= 6 && a.txts.length), "cabe no que o servidor aceita");
  assert.ok(lo.filter(a => a.id === "sabado").every(a => a.itens.length === 1), "sábado sem treino marcado cobra só o estudo");
});

test("avisos: juntar em lote é do dono, vale nos dois aparelhos e sobrevive à validação", () => {
  assert.equal(L.cleanAvisos({ u: 1, l: [] }).lote, undefined, "ligado de fábrica");
  const des = L.cleanAvisos(Object.assign(L.avisosPadrao(), { u: 5, lote: false, lu: 5 })); assert.equal(des.lote, false);
  const lig = Object.assign(L.avisosPadrao(), { u: 5, lu: 9 });
  assert.equal(L.juntaAvisos(des, lig).lote, undefined, "religar depois vale"); assert.equal(L.juntaAvisos(des, L.avisosPadrao()).lote, false, "versão antiga não religa");
});
