// O que estudar e revisar hoje: teto de revisão, peso das áreas, pausas que viram card. node --test
const t = require("node:test"), A = require("node:assert/strict"), E = require("../estudo-logica.js");

t.test("teto do dia: aceita só os valores do seletor; o resto vira 15", () => {
  for (const n of [10, 15, 20, 30]) A.equal(E.tetoDe({ revMin: n }), n);
  for (const c of [undefined, null, {}, { revMin: 0 }, { revMin: 999 }, { revMin: "x" }]) A.equal(E.tetoDe(c), 15);
  A.equal(E.tetoDe({ revMin: "20" }), 20);
});
t.test("fila: erro, dúvida e certeza nessa ordem; áreas alternadas; nenhuma questão some nem repete", () => {
  const area = { a: "MT", b: "MT", c: "LC", d: "CH", e: "CN", f: "MT" }, pend = Object.keys(area);
  const ult = { a: { ok: true, c: "confiante" }, b: { ok: false }, c: { ok: false }, d: { ok: true, c: "duvida" }, e: { ok: false }, f: { ok: false } };
  const l = E.filaQuestoes(pend, ult, {}, id => area[id], "2026-12-25");
  A.deepEqual(l.map(x => x.g), [0, 0, 0, 0, 1, 2]);
  A.equal(l[0].a, "MT", "a área que mais pesa vem primeiro"); A.notEqual(l[1].a, "MT", "e as áreas se alternam");
  A.deepEqual(l.map(x => x.id).sort(), pend); A.equal(E.filaQuestoes(pend, ult, {}, id => area[id], "2026-12-25", 2).length, 2);
});
t.test("plano: nunca passa do teto, e tudo que não coube aparece em 'esperam'", () => {
  for (const teto of E.TETOS) for (const cards of [0, 3, 40, 300]) for (const questoes of [0, 1, 9, 80]) for (const feitosMin of [0, 7, 40]) for (const conteudos of [0, 2]) for (const dia of [1, 2]) {
    const o = { cards, questoes, conteudos, teto, feitosMin, atraso: 5, dia }, p = E.planoRevisao(o), nome = JSON.stringify([o, p]);
    if (!p.conteudos) A.ok(p.min <= Math.max(1, teto - feitosMin) + 1, nome);
    A.equal(p.cards + p.questoes + p.conteudos + p.esperam, cards + questoes + conteudos, nome);
    A.ok(p.conteudos <= 1 && p.cards >= 0 && p.questoes >= 0, nome);
    if (feitosMin >= teto) A.equal(p.cards + p.questoes + p.conteudos, 0, nome);
  }
  const p = E.planoRevisao({ cards: 30, questoes: 26, conteudos: 0, teto: 15, feitosMin: 0 });
  A.deepEqual([p.cards, p.questoes], [30, 5]); A.ok(p.min <= 15);
});
t.test("conteúdo para rever não espera para sempre: atrasado 2 dias, ocupa um dia sim, um dia não", () => {
  const o = { cards: 50, questoes: 50, conteudos: 1, teto: 15, feitosMin: 0 };
  A.equal(E.planoRevisao({ ...o, atraso: 0, dia: 2 }).conteudos, 0); A.equal(E.planoRevisao({ ...o, atraso: 2, dia: 2 }).conteudos, 1); A.equal(E.planoRevisao({ ...o, atraso: 9, dia: 3 }).conteudos, 0);
  A.equal(E.planoRevisao({ conteudos: 1, teto: 15 }).conteudos, 1, "sem mais nada, aparece no dia");
});
t.test("área do dia: sem estudo, Matemática; depois, a que está mais longe da parte dela", () => {
  A.equal(E.areaSugerida({}), "MT"); A.equal(E.areaSugerida(undefined), "MT");
  A.notEqual(E.areaSugerida({ MT: 300 }), "MT"); A.equal(E.areaSugerida({ MT: 30, CH: 20, CN: 10, LC: 10 }), "RD");
  A.equal(E.areaSugerida({ RD: 60, CH: 60, CN: 30, LC: 30 }), "MT");
});
t.test("conteúdo: peso na prova vezes o que falta acertar; finalizado sai; começado passa na frente do empate", () => {
  const l = E.ordemConteudos([{ c: "raro", k: 1 }, { c: "comum", k: 20 }, { c: "sabido", k: 20, n: 20, ok: 20 }, { c: "pronto", k: 90, st: "Estudado" }, { c: "aberto", k: 20, st: "Em estudo" }]);
  A.deepEqual(l.map(x => x.c), ["aberto", "comum", "sabido", "raro"]);
  A.ok(E.ordemConteudos([{ c: "x", k: 0 }]).length === 1, "conteúdo sem questão ligada continua na lista");
  A.ok(E.ordemConteudos([{ c: "duas certas", k: 10, n: 2, ok: 2 }])[0].nota > 0, "2 certas em 2 não provam domínio");
});
t.test("pausa vira card só quando faltou lembrar; o id é fixo e não duplica; as perguntas do dono ficam intactas", () => {
  const minha = { id: "x1", q: "Minha?", a: "Sim", b: 3, due: "2027-01-01", ult: 5 };
  let l = E.pausaVira([minha], "0-3", 1, "O que é **isso**?", "[[c:Era Vargas|Vargas]] fez", "2026-12-26", "2026-12-28", 9);
  A.deepEqual(l, [minha, { id: "au-0-3", q: "O que é isso?", a: "Vargas fez", b: 0, due: "2026-12-26", ult: 9 }]);
  l = E.pausaVira(l, "0-3", 2, "O que é **isso**?", "Vargas fez", "2026-12-26", "2026-12-28", 10); A.equal(l.length, 2); A.equal(l[1].ult, 10);
  const f = E.pausaVira(l, "0-3", 3, "q", "a", "2026-12-26", "2026-12-28", 11); A.equal(f.length, 2); A.equal(f[1].b, 1); A.equal(f[1].due, "2026-12-28");
  A.deepEqual(E.pausaVira([], "1-1", 3, "q", "a", "d", "e", 1), [], "lembrou de primeira: não cria card"); A.deepEqual(E.pausaVira(undefined, "1-1", 3, "q", "a", "d", "e", 1), []);
});
t.test("lista de exercícios e resposta longa não viram card", () => {
  A.equal(E.podeCard("Por que choveu?", "Porque sim."), true); A.equal(E.podeCard("Faça as sete contas", "1, 2"), false); A.equal(E.podeCard("Por quê?", "x".repeat(421)), false);
});
