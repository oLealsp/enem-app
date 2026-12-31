// Esqueci o botão (31/12/2026): estudo registrado depois, choque de horário e acerto do cronômetro. Rodar na raiz: node --test
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../ciclo-logica.js"), R = require("../resumo-logica.js");
const M = 60000, H = 60 * M, AGORA = new Date(2026, 11, 30, 21, 54, 20).getTime();

test("depois: registra com começo, fim, minutos, dia e área, sem passar de agora", () => {
  const e = C.depois({ titulo: "Probabilidade", disciplina: "Matemática", area: "MT", min: 30, fim: AGORA - 2 * H }, AGORA);
  assert.equal(e.min, 30); assert.equal(e.data, "2026-12-30"); assert.equal(e.fim - e.ini, 30 * M); assert.equal(e.ts, e.fim); assert.equal(e.area, "MT"); assert.equal(e.reg, AGORA); assert.ok(Math.abs(e.fim - (AGORA - 2 * H)) < M, "no minuto que a pessoa disse");
  for (const fim of [undefined, null, 0, -5, NaN, AGORA + H]) assert.equal(C.depois({ area: "MT", min: 30, fim }, AGORA).fim, AGORA, "sem hora, hora estragada ou no futuro vale agora: " + fim);
  assert.deepEqual([0, -3, "x", 25.4, 5000].map(min => C.depois({ min }, AGORA).min), [1, 1, 1, 25, 600]); assert.equal(C.depois({ area: "RD", min: 5 }, AGORA).titulo, "Redação"); assert.equal(C.depois({ area: "OU", min: 5 }, AGORA).titulo, "Estudo");
});

test("depois: ontem à noite entra no dia de ontem; a virada do ano também", () => {
  assert.equal(C.depois({ min: 30, fim: new Date(2026, 11, 29, 23, 50).getTime() }, AGORA).data, "2026-12-29");
  assert.equal(C.depois({ min: 30, fim: new Date(2026, 11, 31, 23, 50).getTime() }, new Date(2027, 0, 1, 0, 10).getTime()).data, "2026-12-31");
});

test("depois: dois registros do mesmo conteúdo no mesmo minuto não viram um só (a junção usa ts e título)", () => {
  const f = AGORA - H, a = C.depois({ titulo: "X", min: 20, fim: f }, AGORA), b = C.depois({ titulo: "X", min: 20, fim: f }, AGORA + 7000); assert.notEqual(a.ts, b.ts);
});

test("a roda anda com o que foi registrado depois, igual ao cronômetro, e na ordem em que aconteceu", () => {
  const ci = C.limpar({ ini: AGORA - 48 * H }), onde = l => { const e = C.andar(ci, C.eventos(l, e => e.area, ci)); return [e.feitas.length, e.fila[0].a]; };
  const seq = C.roda(), e = (area, min, atras) => C.depois({ titulo: area, area, min, fim: AGORA - atras * H }, AGORA);
  assert.deepEqual(onde([]), [0, seq[0]]); assert.deepEqual(onde([e("MT", 30, 1)]), [1, seq[1]]); assert.deepEqual(onde([e("MT", 12, 1)]), [0, seq[0]], "12 min ainda não"); assert.deepEqual(onde([e("MT", 12, 5), e("MT", 12, 1)]), [1, seq[1]], "duas curtas somam");
  assert.deepEqual(onde([e("MT", 30, 60)]), [1, seq[1]], "anotado depois de a roda começar conta, mesmo que tenha acontecido antes");
  assert.deepEqual(onde([Object.assign(e("MT", 30, 60), { reg: AGORA - 50 * H })]), [0, seq[0]], "anotado antes de a roda começar (ou de mudar os pesos) não conta de novo"); assert.deepEqual(onde([Object.assign(e("MT", 30, 60), { reg: undefined })]), [0, seq[0]]);
  const treino = { ts: AGORA - H - 5 * M, titulo: "Treino: X", area: "MT", min: 25 }; assert.deepEqual(onde([e("MT", 60, 1), treino]), [1, seq[1]], "treino feito dentro do tempo registrado não conta em dobro");
});

test("o ATLAS vê o bloco registrado depois no horário em que ele aconteceu", () => {
  const e = C.depois({ area: "MT", min: 40, fim: new Date(2026, 11, 30, 19, 0).getTime() }, AGORA); assert.deepEqual(R.blocosDia({ estudo: [e], tent: [] }, "2026-12-30"), [[e.ini, e.fim]]); assert.equal(new Date(e.fim).getHours(), 19);
});

test("choque: acha a sessão no mesmo horário; encostar não é choque; sessão antiga sem hora não atrapalha", () => {
  const s = [{ ts: 1, titulo: "velha", min: 30 }, null, { ini: AGORA - 2 * H, fim: AGORA - H, min: 60, titulo: "A" }];
  assert.equal(C.choque(s, AGORA - 90 * M, AGORA - 30 * M).titulo, "A"); assert.equal(C.choque(s, AGORA - H, AGORA), null); assert.equal(C.choque(s, AGORA - 3 * H, AGORA - 2 * H), null); assert.equal(C.choque(undefined, 1, 2), null);
});

test("acerta: soma, tira, desfaz, respeita a pausa e nunca fica negativo nem passa de 10 h", () => {
  const f = { ini: AGORA - 10 * M, pz: 0, rot: "X", feito: [["a", "ex"]] }, ms = x => (x.pausa || AGORA) - x.ini - x.pz, min = x => ms(x) / M, antes = JSON.stringify(f);
  const a = C.acerta(f, 30, AGORA); assert.equal(min(a), 40); assert.equal(a.ini, f.ini - 30 * M, "o começo volta: as questões feitas antes entram no resumo"); assert.equal(a.aj, 30); assert.deepEqual(a.feito, f.feito); assert.equal(JSON.stringify(f), antes, "não muda o original");
  const z = C.acerta(a, -30, AGORA); assert.equal(min(z), 10); assert.equal(z.ini, f.ini); assert.equal(z.pz, 0); assert.equal(z.aj, 0);
  const t = C.acerta({ ini: AGORA - 90 * M, pz: 0 }, -30, AGORA); assert.equal(min(t), 60); assert.equal(t.ini, AGORA - 90 * M, "tirar não muda a hora do começo"); assert.equal(min(C.acerta(t, 30, AGORA)), 90); assert.equal(C.acerta(t, 5, AGORA).pz, 25 * M);
  assert.equal(min(C.acerta(f, -30, AGORA)), 5, "tira só até onde dá"); assert.equal(min(C.acerta({ ini: AGORA - 3 * M, pz: 0 }, -5, AGORA)), 3); let g = f; for (let i = 0; i < 40; i++) g = C.acerta(g, 30, AGORA); assert.equal(min(g), 600);
  const p = { ini: AGORA - 60 * M, pz: 0, pausa: AGORA - 40 * M }; assert.equal(min(C.acerta(p, 5, AGORA)), 25, "parado, conta a partir do que estava"); assert.equal(min(C.acerta({ ini: AGORA - 10 * M }, 5, AGORA).pz === 0 ? C.acerta({ ini: AGORA - 10 * M }, 5, AGORA) : {}), 15, "sessão antiga sem pz");
});

test("corrigir: vira outra sessão no lugar da antiga, com o que ela já tinha; apagar não volta de outro aparelho; restaurar traz de volta", () => {
  const e = { ts: AGORA - 3 * H, ini: AGORA - 11 * H, fim: AGORA - 3 * H, data: "2026-12-30", titulo: "X", area: "MT", disciplina: "Matemática", min: 480, metodo: "Foco", resultado: "4 questões", extra: 1 };
  const n = C.corrige(e, { titulo: "X", area: "MT", disciplina: "Matemática", min: 50, fim: e.fim }, AGORA); assert.equal(n.min, 50); assert.equal(n.ini, e.ini, "o começo de verdade fica; o resto é pausa"); assert.equal(n.metodo, "Foco"); assert.equal(n.resultado, "4 questões"); assert.equal(n.extra, 1); assert.equal(n.data, "2026-12-30"); assert.notEqual(C.chaveSes(n), C.chaveSes(e)); assert.equal(n.reg, e.ts, "não vira anotação de agora para a roda");
  const igual = C.corrige(Object.assign({}, e, { ts: n.ts, fim: n.ts }), { titulo: "X", area: "MT", min: 50, fim: n.ts }, AGORA); assert.notEqual(C.chaveSes(igual), C.chaveSes(n), "mesmo minuto e mesmo título: a chave muda, senão apagaria a nova junto");
  const k = C.chaveSes(e), fora = { [k]: AGORA }; assert.deepEqual(C.semFora([e, n], fora), [n]); assert.deepEqual(C.semFora([e], undefined), [e]); assert.deepEqual(C.semFora(null, fora), []);
  assert.deepEqual(C.juntaFora({ [k]: 5, a: -9 }, { [k]: -7, b: 1, c: "x" }), { [k]: -7, a: -9, b: 1 }, "vale o mais recente; negativo = voltou"); assert.deepEqual(C.juntaFora(null, [1]), {});
  const v = C.voltaFora(fora, [e], AGORA + 5); assert.deepEqual(C.semFora([e], C.juntaFora(fora, v)), [e], "restaurada, não some na próxima junção"); assert.deepEqual(fora, { [k]: AGORA }, "não muda o original");
});

/* ---------- casos de borda (31/12/2026, testador) ---------- */
const FONTE = require("node:fs").readFileSync(require("node:path").join(__dirname, "../fonte/app.src.html"), "utf8"), pega = (de, ate) => { const i = FONTE.indexOf(de), f = FONTE.indexOf(ate, i); assert.ok(i >= 0 && f > i, "trecho não encontrado no app.src.html: " + de); return FONTE.slice(i, f); };
const jan = { Listas: require("../listas-mt.js"), Exercicios: require("../exercicios-logica.js"), Redacao: require("../redacao-logica.js"), Ciclo: C };
const T = new Function("window", "Listas", "Exercicios", "Ciclo", "INC", pega("const unir=", "async function sincronizar(") + "\n" + pega("function novo(){", "const INC=") + ";return {novo,mescla,junta3}")(jan, jan.Listas, jan.Exercicios, C, {});
const D = (dia, h, m) => new Date(2026, 11, dia, h, m || 0).getTime(), est = x => Object.assign(T.novo(), x), copia = x => JSON.parse(JSON.stringify(x));
const foco = (ini, fim, min, x) => Object.assign({ ts: fim, ini, fim, data: "2026-12-30", titulo: "Funções", disciplina: "Matemática", area: "MT", min, metodo: "Foco", resultado: "" }, x), treino = (ts, min) => ({ ts, data: "2026-12-30", titulo: "Treino: somar", disciplina: "Matemática", area: "MT", min, metodo: "Exercícios", resultado: "18/20 certos" });
const CI0 = C.limpar({ ini: D(28, 0) }), vezes = l => C.andar(CI0, C.eventos(l, e => e.area, CI0)).feitas.length, dados = (e, x) => Object.assign({ titulo: e.titulo, disciplina: e.disciplina, area: e.area, min: e.min, fim: Math.floor((e.fim || e.ts) / M) * M + 59999 }, x);
/* o que a tela faz ao salvar uma correção */
const corrigeEm = (s, e, x, agora) => { const n = C.corrige(e, dados(e, x), agora), k = C.chaveSes(e); return Object.assign({}, s, { estudo: s.estudo.filter(y => C.chaveSes(y) !== k).concat(n).sort((p, q) => p.ts - q.ts), estFora: Object.assign({}, s.estFora, { [k]: agora }) }); };

test("corrigir duas vezes (e voltar ao que era): fica uma sessão só, com o que ela já tinha, e nenhuma versão antiga volta", () => {
  const e = foco(D(30, 10), D(30, 11), 60, { resultado: "4 questões", extra: 1 }); let s = est({ estudo: [e] }); const velho = copia(s);
  s = corrigeEm(s, e, { min: 40 }, AGORA); const meio = copia(s); s = corrigeEm(s, s.estudo[0], { titulo: "Matrizes", min: 45 }, AGORA + 61000); s = corrigeEm(s, s.estudo[0], { titulo: "Funções", min: 60 }, AGORA + 125000);
  assert.equal(s.estudo.length, 1); assert.deepEqual([s.estudo[0].titulo, s.estudo[0].min, s.estudo[0].metodo, s.estudo[0].resultado, s.estudo[0].extra, s.estudo[0].reg], ["Funções", 60, "Foco", "4 questões", 1, e.ts]); assert.equal(Object.keys(s.estFora).length, 3);
  for (const o of [velho, meio]) for (const m of [T.mescla(s, o), T.mescla(o, s)]) assert.deepEqual(m.estudo, s.estudo, "aparelho com a versão de antes não traz de volta");
  assert.equal(vezes(s.estudo), 1);
});

test("corrigir o dia: sai do dia errado, entra no certo, nos minutos do dia, na semana, na sequência e na roda", () => {
  const e = foco(D(30, 0, 5), D(30, 0, 35), 30), outra = foco(D(28, 9), D(28, 10), 60, { data: "2026-12-28", titulo: "B", area: "CN" }), s = est({ estudo: [outra, e] }), n = corrigeEm(s, e, { fim: D(29, 23, 50) + 59999 }, AGORA), min = (x, d) => R.numeros(x, [d]).min;
  assert.equal(n.estudo[1].data, "2026-12-29"); assert.deepEqual([min(n, "2026-12-29"), min(n, "2026-12-30"), min(n, "2026-12-28")], [30, 0, 60]); assert.equal(R.diasSeguidos(n, "2026-12-30"), 2, "28 e 29"); assert.equal(vezes(n.estudo), vezes(s.estudo)); assert.equal(R.blocosDia(n, "2026-12-30").length, 0);
});

test("apagar volta a roda para onde estava, tira os minutos do dia e quebra a sequência; não mexe nas outras", () => {
  const a = foco(D(29, 19), D(29, 20), 60, { data: "2026-12-29" }), b = foco(D(30, 19), D(30, 20), 60, { titulo: "B", area: "CN" }), fica = C.semFora([a, b], { [C.chaveSes(b)]: AGORA });
  const onde = l => { const e = C.andar(CI0, C.eventos(l, x => x.area, CI0)); return [e.volta, e.feitas, e.fila[0].a]; }; assert.deepEqual(fica, [a]); assert.deepEqual(onde(fica), onde([a])); assert.notDeepEqual(onde([a, b]), onde([a])); assert.equal(R.numeros({ estudo: fica }, ["2026-12-30"]).min, 0); assert.equal(R.diasSeguidos({ estudo: fica }, "2026-12-30"), 1);
  assert.equal(C.historico([a, b], x => x.area, x => x.titulo).CN.length, 1); assert.equal(C.historico(fica, x => x.area, x => x.titulo).CN, undefined, "a matéria deixa de contar como estudada");
  /* apagar uma sessão no meio de uma volta já fechada: a volta reabre, sem número negativo nem casa repetida */
  const seq = C.roda(), cheia = seq.concat(seq.slice(0, 2)).map((area, i) => foco(D(28, 8) + i * H, D(28, 8) + i * H + 30 * M, 30, { titulo: area + i, area })); assert.deepEqual(onde(cheia).slice(0, 1).concat(onde(cheia)[1].length), [2, 2]);
  for (let i = 0; i < cheia.length; i++) { const o = C.andar(CI0, C.eventos(cheia.filter((_, k) => k !== i), x => x.area, CI0)), tot = (o.volta - 1) * seq.length + o.feitas.length; assert.ok(tot >= seq.length - 1 && tot < cheia.length, "apagou a " + i + ": " + tot); assert.equal(new Set(o.feitas).size, o.feitas.length); assert.equal(o.fila.length + o.feitas.length, seq.length); }
});

test("esqueceu de parar e corrigiu só os minutos: o treino e o Finalizado de dentro continuam contando uma vez só na roda", () => {
  const e = foco(D(30, 10), D(30, 18), 480), t = treino(D(30, 10, 40), 25), f = { ts: D(30, 10, 45), data: "2026-12-30", titulo: "Finalizado: Funções", area: "MT", min: 0 }, corr = l => corrigeEm(est({ estudo: l }), e, { min: 50 }, AGORA).estudo;
  assert.equal(vezes([t, e]), 1); assert.equal(vezes(corr([t, e])), 1, "com treino dentro"); assert.equal(vezes([f, e]), 1); assert.equal(vezes(corr([f, e])), 1, "com o conteúdo finalizado dentro");
});

test("corrigir um treino feito dentro do cronômetro (mesmo sem mudar nada) não faz a roda andar duas vezes", () => {
  const e = foco(D(30, 10), D(30, 11), 60), t = treino(D(30, 10, 40), 25); assert.equal(vezes([t, e]), 1); assert.equal(vezes(corrigeEm(est({ estudo: [t, e] }), t, {}, AGORA).estudo), 1, "salvar sem mudar"); assert.equal(vezes(corrigeEm(est({ estudo: [t, e] }), t, { min: 22 }, AGORA).estudo), 1);
});

test("trocar só o nome de uma sessão com pausa não muda a hora em que ela começou", () => {
  const e = foco(D(30, 10), D(30, 12), 60), n = C.corrige(e, dados(e, { titulo: "Matrizes" }), AGORA); assert.equal(n.min, 60); assert.ok(n.ini - e.ini < M, "começou às 10h e ficou como " + new Date(n.ini).toTimeString().slice(0, 5) + ": as questões das 10h às 11h passam a somar de novo na semana");
});

test("dois aparelhos corrigem a mesma sessão antes de sincronizar: fica uma, não as duas", () => {
  const e = foco(D(30, 10), D(30, 18), 480), s = est({ estudo: [e] }), a = corrigeEm(s, e, { min: 50 }, AGORA), b = corrigeEm(s, e, { min: 55 }, AGORA + 9000);
  for (const m of [T.mescla(a, b), T.mescla(b, a)]) assert.deepEqual(m.estudo.map(x => x.min), [55], "vale a correção mais nova");
});

test("um aparelho corrige e o outro apaga a mesma sessão: a original não volta e o resto fica", () => {
  const e = foco(D(30, 10), D(30, 18), 480), o = foco(D(30, 7), D(30, 8), 60, { titulo: "B" }), s = est({ estudo: [o, e] }), a = corrigeEm(s, e, { min: 50 }, AGORA), b = Object.assign({}, s, { estudo: [o], estFora: { [C.chaveSes(e)]: AGORA + 5 } });
  for (const m of [T.mescla(a, b), T.mescla(b, a)]) { assert.ok(m.estudo.some(x => x.titulo === "B")); assert.ok(!m.estudo.some(x => x.min === 480)); }
});

test("restaurar uma cópia de antes da correção e sincronizar: a sessão não aparece duas vezes", () => {
  const e = foco(D(30, 10), D(30, 18), 480), s = est({ estudo: [e] }), nuvem = corrigeEm(s, e, { min: 50 }, AGORA), depois = Object.assign({}, copia(s), { estFora: C.voltaFora(C.juntaFora(nuvem.estFora, s.estFora), s.estudo, AGORA + H) });
  for (const m of [T.mescla(depois, nuvem), T.mescla(nuvem, depois)]) assert.equal(m.estudo.length, 1, "veio " + m.estudo.map(x => x.min + " min").join(" e "));
});

test("apagar, restaurar a cópia, apagar de novo: vale sempre o último, em qualquer ordem de junção, com aparelho antigo no meio", () => {
  const e = foco(D(30, 10), D(30, 11), 60), k = C.chaveSes(e), s = est({ estudo: [e] }), f1 = { [k]: AGORA }, f2 = C.voltaFora(f1, [e], AGORA + H), f3 = Object.assign({}, f2, { [k]: AGORA + 2 * H }), velho = est({ estudo: [e] }); delete velho.estFora;
  const v1 = est({ estFora: f1 }), v2 = est({ estudo: [e], estFora: f2 }), v3 = est({ estFora: f3 }), tem = (...l) => l.reduce((a, b) => T.mescla(a, b)).estudo.length;
  for (const l of [[v1, velho], [velho, v1], [v1, s, velho]]) assert.equal(tem(...l), 0, "apagada"); for (const l of [[v1, v2], [v2, v1], [velho, v1, v2], [v2, velho, v1]]) assert.equal(tem(...l), 1, "restaurada"); for (const l of [[v1, v2, v3], [v3, v2, v1], [v2, v3, velho], [velho, v3, v2]]) assert.equal(tem(...l), 0, "apagada de novo");
});

test("duas abas: apagada numa não volta pela outra, nem por uma aba com a versão antiga (sem base)", () => {
  const e = foco(D(30, 10), D(30, 11), 60), o = foco(D(30, 7), D(30, 8), 60, { titulo: "B" }), base = est({ estudo: [e] }), a = est({ estFora: { [C.chaveSes(e)]: AGORA } }), b = est({ estudo: [e, o] }), titulos = x => x.estudo.map(y => y.titulo);
  for (const j of [T.junta3(base, a, b), T.junta3(base, b, a)]) assert.deepEqual(titulos(j), ["B"]);
  for (const j of [T.junta3({}, a, b), T.junta3({}, b, a)]) assert.deepEqual(titulos(j), ["B"], "sem base: estFora já diz que ela foi apagada");
});

test("acertar com a pausa ligada: continuar depois não perde nem soma tempo; o total nunca passa de 10 h nem fica abaixo de 1 min", () => {
  const ms = (x, t) => (x.pausa || t) - x.ini - (x.pz || 0), volta = (x, t) => Object.assign({}, x, { pz: (x.pz || 0) + t - x.pausa, pausa: 0 }), p = { ini: AGORA - 60 * M, pz: 5 * M, pausa: AGORA - 40 * M };
  for (const [d, quer] of [[30, 45], [5, 20], [-5, 10], [-30, 5]]) { const x = C.acerta(p, d, AGORA); assert.equal(x.pausa, p.pausa, "continua parado"); assert.equal(ms(x, AGORA) / M, quer, String(d)); assert.equal(ms(volta(x, AGORA + 10 * M), AGORA + 25 * M) / M, quer + 15, "continuou aos 10 e estudou 15"); }
  let x = p; for (const d of [30, -5, -30, 5, 5, -5, 30, -30]) x = C.acerta(x, d, AGORA); assert.equal(ms(x, AGORA) / M, 15); assert.equal(x.aj, 0); assert.deepEqual([x.ini, x.pz], [p.ini, p.pz], "o que foi e voltou não deixa sobra");
  for (const d of [NaN, 0, undefined]) assert.equal(ms(C.acerta(p, d, AGORA), AGORA), 15 * M); assert.equal(ms(C.acerta({ ini: AGORA + 5 * M, pz: 0 }, -30, AGORA), AGORA), -5 * M, "relógio do celular atrasado: não piora");
});

test("somar minutos logo depois da meia-noite puxa o começo para ontem, e a sessão fica no dia em que terminou", () => {
  const f = C.acerta({ ini: D(30, 0, 5), pz: 0 }, 30, D(30, 0, 10)); assert.equal(f.ini, D(29, 23, 35)); assert.equal(C.depois({ min: 45, fim: D(30, 0, 10) }, AGORA).data, "2026-12-30");
});

/* ---------- de uma mesma sessão fica uma só: vale a última coisa feita com ela (org e cor) ---------- */
const ambos = (a, b, f) => { for (const m of [T.mescla(a, b), T.mescla(b, a), T.junta3({}, a, b), T.junta3({}, b, a)]) f(m.estudo); }, tiraEm = (s, e, t) => Object.assign({}, s, { estudo: s.estudo.filter(x => x !== e), estFora: C.tira(s.estFora, e, t) });
const cor2 = (s, e, x, t) => { const n = C.corrige(e, dados(e, x), t, s.estFora), r = tiraEm(s, e, t); return Object.assign(r, { estudo: r.estudo.concat(n) }); };

test("um aparelho corrige duas vezes, o outro uma: fica a última; apagar depois apaga todas as versões, em qualquer ordem", () => {
  const e = foco(D(30, 10), D(30, 18), 480), s = est({ estudo: [e] }); let a = cor2(s, e, { min: 50 }, AGORA); a = cor2(a, a.estudo[0], { min: 45 }, AGORA + 20000); const b = cor2(s, e, { min: 55 }, AGORA + 9000);
  ambos(a, b, l => assert.deepEqual(l.map(x => x.min), [45])); const apagou = tiraEm(a, a.estudo[0], AGORA + 60000); for (const o of [b, s, a]) ambos(apagou, o, l => assert.deepEqual(l, []));
  const depois = cor2(b, b.estudo[0], { min: 30 }, AGORA + 90000); ambos(apagou, depois, l => assert.deepEqual(l.map(x => x.min), [30], "corrigida depois de apagada no outro: vale a correção"));
});
test("mesmo instante nos dois aparelhos: escolhem a mesma versão", () => {
  const e = foco(D(30, 10), D(30, 18), 480), s = est({ estudo: [e] }), a = cor2(s, e, { min: 50, titulo: "A" }, AGORA), b = cor2(s, e, { min: 55, titulo: "B" }, AGORA); ambos(a, b, l => assert.deepEqual(l.map(x => x.titulo), ["B"]));
  const c = cor2(s, e, { min: 50 }, AGORA), d = cor2(s, e, { min: 55 }, AGORA + 1000); assert.equal(C.chaveSes(c.estudo[0]), C.chaveSes(d.estudo[0]), "mesma chave"); for (const m of [T.mescla(c, d), T.mescla(d, c)]) assert.deepEqual(m.estudo.map(x => x.min), [55]);
});
test("restaurar a cópia com a primeira correção, depois de corrigir de novo: volta aquela, sem a mais nova junto", () => {
  const e = foco(D(30, 10), D(30, 18), 480), a = cor2(est({ estudo: [e] }), e, { min: 50 }, AGORA), b = cor2(a, a.estudo[0], { min: 45 }, AGORA + H), r = Object.assign(copia(a), { estFora: C.voltaFora(C.juntaFora(b.estFora, a.estFora), a.estudo, AGORA + 2 * H) });
  assert.deepEqual(C.semFora(r.estudo, r.estFora).map(x => x.min), [50]); ambos(r, b, l => assert.deepEqual(l.map(x => x.min), [50])); ambos(r, est({ estudo: [e] }), l => assert.deepEqual(l.map(x => x.min), [50], "nem a primeira de todas"));
});
test("corrigir o fim ou o dia: o começo de verdade fica, ou anda junto; treino continua sem começo", () => {
  const e = foco(D(30, 10), D(30, 18), 480), p = foco(D(30, 10), D(30, 12), 60), h = n => new Date(n.ini).getHours() + new Date(n.ini).getMinutes() / 60, c = (s, x) => C.corrige(s, dados(s, x), AGORA);
  assert.equal(h(c(e, { min: 50, fim: D(30, 10, 50) })), 10, "parou às 10h50"); assert.equal(c(e, { min: 50, fim: D(30, 10, 50) }).data, "2026-12-30"); assert.equal(h(c(p, { fim: D(29, 12) + 59999 })), 10, "ontem, com a mesma pausa"); assert.equal(c(p, { fim: D(29, 12) + 59999 }).data, "2026-12-29"); assert.equal(h(c(p, { min: 90, fim: D(29, 12) })), 10.5);
  const t = C.corrige(treino(D(30, 10, 40), 25), dados(treino(D(30, 10, 40), 25), { min: 22 }), AGORA); assert.deepEqual([t.ini, t.fim, t.min], [undefined, undefined, 22]); assert.ok(t.ts >= D(30, 10, 40) && t.ts < D(30, 10, 41));
});
test("cronômetro que ficou esquecido e foi corrigido não acusa choque com o que foi estudado depois", () => {
  const e = foco(D(30, 10), D(30, 18), 480), n = C.corrige(e, dados(e, { min: 50 }), AGORA); assert.equal(C.choque([n], D(30, 14), D(30, 15)), null); assert.equal(C.choque([n], D(30, 10, 20), D(30, 11)), n); assert.equal(C.choque([e], D(30, 14), D(30, 15)), e, "sem corrigir, avisa");
});
