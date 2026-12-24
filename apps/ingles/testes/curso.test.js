// Plano de 6 meses: conteúdo das aulas (curso.js) e lógica (logica.js). Rodar: node --test
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../curso.js"), I = require("../logica.js");
const HJ = "2026-12-24";
const cada = f => C.AULAS.forEach(a => a.passos.forEach((p, i) => f(p, a.id + "." + i, a, i)));

test("conteúdo: teste inicial mais 20 aulas, ids únicos, 5 por semana", () => {
  assert.equal(C.AULAS.length, 21); assert.equal(new Set(C.AULAS.map(a => a.id)).size, 21);
  C.BLOCOS[0].semanas.forEach(s => assert.equal(s.dias.length, 5));
});
test("conteúdo: alternativas válidas e sem repetição", () => cada((p, id) => { if (p.k !== "q") return; assert.ok(p.o.length >= 3 && p.a >= 0 && p.a < p.o.length && p.w, id); assert.equal(new Set(p.o).size, p.o.length, id); }));
test("conteúdo: toda resposta aceita dá para montar com as peças, e nenhuma peça extra cria frase repetida", () => cada((p, id) => {
  if (!["f", "dit"].includes(p.k)) return; const pecas = p.en[0].split(" ").concat(p.x);
  p.en.forEach(e => { const r = pecas.slice(); e.split(" ").forEach(w => { const j = r.indexOf(w); assert.ok(j >= 0, id + ": falta " + w); r.splice(j, 1); }); });
  p.x.forEach(w => assert.ok(!p.en[0].split(" ").includes(w), id + ": peça extra repetida " + w));
}));
test("conteúdo: toda palavra dos textos e áudios tem tradução ou é nome", () => cada((p, id) => {
  const t = p.k === "ler" ? p.p : p.k === "ouvir" ? p.f.map(x => x[1]) : [];
  (t.join(" ").match(/[A-Za-zÀ-ÿ]+(?:['-][A-Za-z]+)*/g) || []).forEach(w => assert.ok(C.G[w.toLowerCase()] || C.NOMES.includes(w), id + ": " + w));
}));
test("conteúdo: pergunta de texto ou áudio tem de onde sair; aula termina falando", () => {
  cada((p, id, a, i) => { const k = p.tx ? "ler" : p.ou || p.k === "trans" ? "ouvir" : ""; if (k) assert.ok(a.passos.slice(0, i).some(x => x.k === k), id); });
  C.AULAS.forEach(a => assert.equal(a.passos[a.passos.length - 1].k, "fala", a.id));
});
test("conteúdo: os dois testes têm o mesmo formato e a mesma pergunta de fala", () => {
  const a = C.aula("t0").passos, b = C.aula("b1s4d5").passos; assert.deepEqual(a.map(p => p.k), b.map(p => p.k)); assert.equal(a.at(-1).p, b.at(-1).p);
});

const correr = (c, id, ok, hoje, agora) => { const r = I.abrirAula(C, c, id, hoje, agora); I.passosAula(C, id, r).forEach(x => { if (["q", "f", "dit"].includes(x.p.k)) I.responderAula(c, id, x, { ok: ok(x) }, hoje, agora); }); r.i = 99; return I.concluirAula(C, c, id, hoje, agora + 1); };

test("frase: aceita variação, maiúscula e pontuação; recusa a forma errada", () => {
  const p = C.aula("t0").passos[1]; assert.ok(I.fraseCerta(p, "He trains every night.")); assert.ok(!I.fraseCerta(p, "he train every night"));
});
test("aula aberta continua de onde parou; concluída vira uma volta nova sem perder a anterior", () => {
  const c = I.cursoPadrao(), r = I.abrirAula(C, c, "b1s1d1", HJ, 1); r.i = 7; I.responderAula(c, "b1s1d1", I.passosAula(C, "b1s1d1", r)[1], { ok: true }, HJ, 2);
  const r2 = I.abrirAula(C, c, "b1s1d1", HJ, 3); assert.equal(r2.i, 7); assert.ok(r2.r["1"].ok);
  I.concluirAula(C, c, "b1s1d1", HJ, 4); const r3 = I.abrirAula(C, c, "b1s1d1", "2026-12-26", 5);
  assert.equal(r3.i, 0); assert.equal(r3.fim, HJ); assert.equal(r3.res.length, 1);
});
test("erro de frase volta no dia seguinte, no máximo 3 por aula, e sobe de caixa; pergunta de texto não volta", () => {
  const c = I.cursoPadrao(); correr(c, "b1s1d1", () => false, HJ, 1);
  assert.ok(Object.keys(c.rev).length > 3); assert.ok(!Object.keys(c.rev).some(k => { const p = C.aula("b1s1d1").passos[+k.split(".")[1]]; return p.tx; }));
  assert.equal(I.revCurso(C, c, HJ).length, 0);
  const r = I.abrirAula(C, c, "b1s1d2", "2026-12-25", 5); assert.equal(r.rv.length, 3);
  const it = I.passosAula(C, "b1s1d2", r)[0]; assert.equal(it.ch, "v0"); I.responderAula(c, "b1s1d2", it, { ok: true }, "2026-12-25", 6);
  assert.deepEqual([c.rev[it.rev].box, c.rev[it.rev].due], [1, "2026-12-28"]);
});
test("teste: placar por área, sem som não conta contra, e a regra 80/60", () => {
  const c = I.cursoPadrao(); I.abrirAula(C, c, "t0", HJ, 1); const ps = I.passosAula(C, "t0", c.aulas.t0);
  ps.forEach(x => { if (x.p.ou) I.responderAula(c, "t0", x, { ok: true, pulou: true }, HJ, 1); else if (["q", "f"].includes(x.p.k)) I.responderAula(c, "t0", x, { ok: x.p.k === "f" }, HJ, 1); });
  c.aulas.t0.r[ps.at(-1).ch] = { seg: 40, trav: 3, txt: "I don't know, I worked." };
  const r = I.concluirAula(C, c, "t0", HJ, 2); assert.deepEqual(r.ar, { frases: [10, 10], ouvir: [0, 0], ler: [0, 5] }); assert.equal(r.fala.pal, 5); assert.equal(r.fala.trav, 3);
  assert.deepEqual(I.decisaoTeste(r), { pct: 50, tipo: "repete", fraca: "ler" });
  assert.equal(I.decisaoTeste({ ar: { frases: [8, 10] } }).tipo, "avanca"); assert.equal(I.decisaoTeste({ ar: { frases: [6, 10] } }).tipo, "avanca-revendo"); assert.equal(I.decisaoTeste({ ar: {} }).pct, null);
});
test("próxima aula: teste, depois a ordem; a que está aberta vem antes; no fim, nenhuma", () => {
  const c = I.cursoPadrao(); assert.equal(I.proximaAula(C, c).id, "t0");
  I.abrirAula(C, c, "b1s1d1", HJ, 1); assert.equal(I.proximaAula(C, c).id, "b1s1d1");
  C.AULAS.forEach((a, i) => correr(c, a.id, () => true, HJ, 10 + i)); assert.equal(I.proximaAula(C, c), null);
});
test("dados: estado antigo sem curso abre; curso sobrevive à limpeza, com campo novo e tudo", () => {
  assert.deepEqual(I.limpar({ v: 2, days: {} }).curso, I.cursoPadrao());
  const s = I.padrao(); correr(s.curso, "b1s1d1", x => x.ch !== "9", HJ, 1); I.abrirAula(C, s.curso, "b1s1d2", HJ, 3); s.curso.aulas.b1s1d2.r["12"] = { a: ["fala do camp"] }; s.curso.aulas.b1s1d2.novo = "x";
  const ida = JSON.parse(JSON.stringify(s)); assert.deepEqual(I.limpar(ida).curso, ida.curso);
});
test("sincronização: junta aulas, resultados e revisão dos dois aparelhos; conclusão não volta atrás", () => {
  const a = I.padrao(), b = I.padrao(); correr(a.curso, "t0", () => true, HJ, 1); correr(a.curso, "b1s1d1", () => false, HJ, 10);
  correr(b.curso, "b1s1d1", () => true, "2026-12-26", 50); I.abrirAula(C, b.curso, "b1s1d1", "2026-12-27", 60); I.abrirAula(C, b.curso, "b1s1d2", "2026-12-27", 70);
  [I.mesclar(a, b), I.mesclar(b, a)].forEach(m => { const x = m.curso.aulas; assert.ok(x.t0.fim && x.b1s1d2.aberta); assert.equal(x.b1s1d1.fim, HJ); assert.equal(x.b1s1d1.res.length, 2); assert.ok(x.b1s1d1.aberta); assert.ok(Object.keys(m.curso.rev).length); });
  assert.deepEqual(I.mesclar(a, a).curso, a.curso);
  const velho = I.padrao(); delete velho.curso; assert.ok(I.mesclar(a, velho).curso.aulas.t0.fim); assert.ok(I.mesclar(velho, a).curso.aulas.t0.fim);
});
test("refazer uma aula não apaga o que foi escrito nela (guardião, 24/12/2026)", () => {
  const c = I.cursoPadrao(); I.abrirAula(C, c, "b1s1d2", HJ, 1); c.aulas.b1s1d2.r["9"] = { a: ["fala do treino"] }; I.concluirAula(C, c, "b1s1d2", HJ, 2); I.abrirAula(C, c, "b1s1d2", "2026-12-30", 3);
  assert.deepEqual(I.limparCurso(JSON.parse(JSON.stringify(c))).aulas.b1s1d2.res[0].r["9"].a, ["fala do treino"]);
});
test("mesma aula aberta em dois aparelhos: fica a mais adiantada, com as respostas das duas (guardião, 24/12/2026)", () => {
  const a = I.padrao(), b = I.padrao(), r = I.abrirAula(C, a.curso, "b1s1d1", HJ, 1); r.i = 12; r.r["5"] = { ok: true }; r.em = 5;
  const s = I.abrirAula(C, b.curso, "b1s1d1", HJ, 9); s.r["1"] = { ok: false };
  [I.mesclar(a, b), I.mesclar(b, a)].forEach(m => { assert.equal(m.curso.aulas.b1s1d1.i, 12); assert.ok(m.curso.aulas.b1s1d1.r["5"].ok); assert.equal(m.curso.aulas.b1s1d1.r["1"].ok, false); });
});
