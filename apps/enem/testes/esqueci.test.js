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
  const n = C.corrige(e, { titulo: "X", area: "MT", disciplina: "Matemática", min: 50, fim: e.fim }, AGORA); assert.equal(n.min, 50); assert.equal(n.fim - n.ini, 50 * M); assert.equal(n.metodo, "Foco"); assert.equal(n.resultado, "4 questões"); assert.equal(n.extra, 1); assert.equal(n.data, "2026-12-30"); assert.notEqual(C.chaveSes(n), C.chaveSes(e)); assert.equal(n.reg, e.ts, "não vira anotação de agora para a roda");
  const igual = C.corrige(Object.assign({}, e, { ts: n.ts, fim: n.ts }), { titulo: "X", area: "MT", min: 50, fim: n.ts }, AGORA); assert.notEqual(C.chaveSes(igual), C.chaveSes(n), "mesmo minuto e mesmo título: a chave muda, senão apagaria a nova junto");
  const k = C.chaveSes(e), fora = { [k]: AGORA }; assert.deepEqual(C.semFora([e, n], fora), [n]); assert.deepEqual(C.semFora([e], undefined), [e]); assert.deepEqual(C.semFora(null, fora), []);
  assert.deepEqual(C.juntaFora({ [k]: 5, a: -9 }, { [k]: -7, b: 1, c: "x" }), { [k]: -7, a: -9, b: 1 }, "vale o mais recente; negativo = voltou"); assert.deepEqual(C.juntaFora(null, [1]), {});
  const v = C.voltaFora(fora, [e], AGORA + 5); assert.deepEqual(C.semFora([e], C.juntaFora(fora, v)), [e], "restaurada, não some na próxima junção"); assert.deepEqual(fora, { [k]: AGORA }, "não muda o original");
});
