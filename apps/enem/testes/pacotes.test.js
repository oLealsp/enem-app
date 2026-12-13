// Pacotes oficiais: gabarito igual ao do INEP e cada questão ligada a um conteúdo que existe na Trilha (13/12/2026).
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const R = path.join(__dirname, '..');
const ler = (p) => JSON.parse(fs.readFileSync(path.join(R, p), 'utf8'));
const INEP = ler('fonte/inep/gabaritos-inep.json');
const MAPA = ler('fonte/dados/questoes-conteudo.json');
const ORDEM = ler('fonte/dados/trilha-ordem.json').areas;
const CONT = new Map();
for (const ds of Object.values(ORDEM)) for (const [d, l] of Object.entries(ds)) for (const x of l) CONT.set(x[0], d);
const idx = ler('packs/index.json');
const packs = idx.map((o) => ler('packs/' + o.arquivo));

test('gabarito de toda questão é o do INEP; itens anulados pelo INEP ficam anulados', () => {
  let n = 0;
  for (const p of packs) for (const q of p.questoes) {
    const o = INEP[q.id];
    if (!o || !o.g) continue;
    n++;
    if (o.g === 'X') assert.ok(q.anulada, q.id + ' foi anulada pelo INEP');
    else assert.strictEqual(q.gabarito, o.g, q.id);
    assert.match(q.conferencia.status, /conferido com o INEP/, q.id);
  }
  assert.ok(n > 3000, 'conferiu ' + n);
});

test('casos conhecidos de gabarito corrigido', () => {
  const q = (id) => packs.flatMap((p) => p.questoes).find((x) => x.id === id);
  // 2010 q139: cubo com o volume de 3 × 18 × 4 = 216 cm³ tem aresta 6 cm (letra B); a transcrição dizia A
  assert.strictEqual(q('enem2010-139').gabarito, 'B');
  assert.strictEqual(q('enem2010-139').gabaritoTranscrito, 'A');
  assert.ok(q('enem2018-163').anulada);
});

test('toda questão mapeada aponta para um conteúdo da Trilha, com a disciplina dele', () => {
  const porId = new Map(packs.flatMap((p) => p.questoes).map((x) => [x.id, x]));
  for (const [id, c] of Object.entries(MAPA)) {
    assert.ok(CONT.has(c), c);
    const q = porId.get(id);
    assert.ok(q, id);
    assert.strictEqual(q.assunto, c, id);
    assert.strictEqual(q.disciplina, CONT.get(c), id);
  }
  // fora do mapa só ficam as de espanhol e pouquíssimas outras
  const sem = [...porId.values()].filter((x) => !x.anulada && !x.assunto && x.lingua !== 'espanhol');
  assert.ok(sem.length <= 5, sem.map((x) => x.id).join(', '));
});

test('a versão do índice acompanha a de cada pacote', () => {
  idx.forEach((o, i) => assert.strictEqual(o.versao, packs[i].versao, o.arquivo));
});
