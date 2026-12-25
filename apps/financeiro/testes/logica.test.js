// Testes da lógica do Financeiro (dados fictícios). Rodar na raiz do repositório: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../logica.js");

test("lê valores em reais em vários formatos", () => {
  assert.equal(F.parseValor("1.234,56"), 123456); assert.equal(F.parseValor("R$ -29,40"), -2940);
  assert.equal(F.parseValor("1234.5"), 123450); assert.equal(F.parseValor("1.000"), 100000); assert.equal(F.parseValor(""), 0);
  assert.equal(F.fmt(-2940), "−R$ 29,40"); assert.equal(F.fmt(123456), "R$ 1.234,56");
});

test("meses da previsão: até o mês da meta, ou 3 meses; vira o ano", () => {
  assert.deepEqual(F.horizonte("2027-02", "2026-12"), ["2027-01", "2027-02"]);
  assert.deepEqual(F.horizonte("", "2026-11"), ["2026-12", "2027-01", "2027-02"]);
  assert.deepEqual(F.horizonte("2026-01", "2026-11"), ["2026-12", "2027-01", "2027-02"], "meta no passado usa 3 meses");
  assert.equal(F.nomeMes("2027-02"), "Fevereiro/2027"); assert.equal(F.somaMes("2026-12", 1), "2027-01");
});

test("previsão: renda menos gastos, faixa no pior e no melhor caso, juros só no negativo até o limite, pendências no início", () => {
  const S = F.limpar({ saldo: -20000, limite: 30000, juros: 10, dia: 30000, meta: { v: 0, mes: "2027-01" },
    renda: [{ id: "sal", n: "Salário", v: 200000 }], fixos: [{ id: "alu", n: "Aluguel", v: 80000 }, { n: "Desligado", v: 99999, on: false }],
    faixas: [{ id: "car", n: "Cartão", min: 40000, max: 60000 }], pend: [{ n: "Dívida", v: 10000 }, { n: "Paga", v: 5000, pago: true }],
    meses: { "2026-12": { rec: { sal: "2.000,00" }, pago: { alu: true, car: true } } } });   // dezembro já recebido e pago
  const c = F.calcular(S, "2026-12");
  assert.deepEqual(c.meses, ["2027-01"]);
  assert.equal(c.fix, 80000); assert.equal(c.pend, 10000);
  assert.equal(c.sobraPior, 200000 - 80000 - 60000 - 30000); assert.equal(c.sobraMelhor, 50000);
  assert.equal(c.P.j, 2000, "10% sobre os R$ 200 negativos");
  assert.equal(c.pior, -20000 + 30000 - 2000 - 10000);
  assert.equal(c.melhor, -20000 + 50000 - 2000 - 10000);
  assert.equal(c.estado, "warn", "só fecha a meta (0) no melhor caso");
  assert.equal(c.falta, 2000);
});

test("previsão avisa quando passa do limite do cheque especial", () => {
  const c = F.calcular(F.limpar({ saldo: -25000, limite: 30000, dia: 10000, renda: [] }), "2026-12");
  assert.equal(c.passaLimite, 1, "no primeiro mês já passa de −R$ 300");
});

test("extrato: juntar de novo não duplica (chave dia + nome + valor) e fica em ordem de data", () => {
  const tx = [{ d: "2026-10-03", n: "Mercado", v: -5000, c: "comida" }, { d: "2026-10-01", n: "Juros", v: -1500, c: "juros" }, { d: "2026-10-02", n: "Salário", v: 10000, c: "salario" }];
  const j = F.juntarExtrato(tx, tx.slice(0, 2));
  assert.equal(j.length, 3); assert.deepEqual(j.map(x => x.d), ["2026-10-01", "2026-10-02", "2026-10-03"]);
});

test("limpar descarta lixo; mesclar junta pagamentos e extratos", () => {
  const o = F.limpar({ tipo: "atlas-financeiro", dados: { saldo: 1.7, meta: { v: 100, mes: "2027-13" }, fixos: [{ n: "x", v: "abc" }, "lixo"], extrato: [{ d: "2026-10-01", n: "a", v: -1 }, { d: "ruim", v: 1 }] } });
  assert.equal(F.limpar({ saldoEm: "2026-12-08" }).saldoEm, "2026-12-08"); assert.equal(F.limpar({ saldoEm: "2026-13-40" }).saldoEm, "");
  assert.equal(o.saldo, 2); assert.equal(o.meta.mes, ""); assert.equal(o.fixos.length, 1); assert.equal(o.fixos[0].v, 0); assert.equal(o.extrato.length, 1);
  const a = F.limpar({ atualizado: 5, meses: { "2026-12": { pago: { tim: true }, rec: {} } }, extrato: [{ d: "2026-10-01", n: "a", v: -1 }] });
  const b = F.limpar({ atualizado: 9, saldo: 500, meses: { "2026-12": { pago: { claro: true }, rec: { r1: "840,00" } } }, extrato: [{ d: "2026-10-02", n: "b", v: -2 }] });
  const m = F.mesclar(a, b);
  assert.equal(m.saldo, 500); assert.deepEqual(m.meses["2026-12"].pago, { tim: true, claro: true }); assert.equal(m.extrato.length, 2); assert.equal(m.atualizado, 9);
});

test("cenários: conservador com margem pequena (880 → 850; 170 → 190), pessimista forte, previsto pela média", () => {
  const S = F.limpar({ renda: [{ n: "Salário", v: 88000 }], fixos: [{ n: "Conta", v: 17000 }] });
  assert.deepEqual(F.cenario(S, "conservador"), { cen: "conservador", nome: "Conservador", renda: 85000, contas: 19000, livre: 66000 });
  assert.equal(F.cenario(S, "previsto").livre, 71000);
  const p = F.cenario(S, "pessimista"); assert.equal(p.renda, 66000); assert.equal(p.contas, 26000);
  assert.equal(F.cenario(S, "qualquer").cen, "conservador", "padrão é o conservador");
  const T = F.limpar({ renda: [{ v: 100000 }], faixas: [{ min: 10000, max: 30000 }], dia: 5000, cenCfg: { cons: { r: 0, c: 0 } } });
  assert.equal(F.cenario(T, "previsto").contas, 25000, "faixa pela média + dia a dia");
  assert.equal(F.cenario(T, "conservador").contas, 25000, "percentuais ajustáveis");
  assert.equal(F.cenario(T, "pessimista").contas, Math.ceil((30000 + 5000) * 1.5 / 1000) * 1000, "pessimista usa o máximo");
});

test("verba em ordem: valor fixo ou %, quem vem depois fica sem quando o dinheiro acaba", () => {
  const v = [{ id: "a", n: "Investir", modo: "pct", v: 10 }, { id: "b", n: "Aparência", modo: "valor", v: 10000, compra: true }, { id: "c", n: "Quarto", modo: "valor", v: 5000, compra: true }];
  const d = F.distribuirVerba(50000, v);
  assert.deepEqual(d.itens.map(i => i.recebe), [5000, 10000, 5000]); assert.equal(d.sobra, 30000);
  const e = F.distribuirVerba(12000, v);
  assert.deepEqual(e.itens.map(i => [i.recebe, i.falta]), [[1200, 0], [10000, 0], [800, 4200]]); assert.equal(e.sobra, 0);
  const n = F.distribuirVerba(-3000, v);
  assert.equal(n.negativo, 3000); assert.ok(n.itens.every(i => i.recebe === 0));
});

test("fila de compras: mês em que cada item cabe, na ordem, por categoria", () => {
  const dist = { itens: [{ id: "ap", recebe: 10000 }, { id: "zero", recebe: 0 }] };
  const f = F.filaCompras([
    { id: "1", n: "Creme", preco: 4000, cat: "ap" }, { id: "2", n: "Navalha", preco: 9000, cat: "ap" },
    { id: "3", n: "Relógio", preco: 30000, cat: "ap" }, { id: "4", n: "Feito", preco: 100, cat: "ap", feito: "2026-12-01" },
    { id: "5", n: "Sem preço", preco: 0, cat: "ap" }, { id: "6", n: "Sem verba", preco: 100, cat: "zero" }, { id: "7", n: "Sem cat", preco: 100, cat: "" }
  ], dist, "2026-12");
  assert.deepEqual(f.map(x => x.mes || x.motivo), ["2026-12", "2027-01", "2027-04", "preço a definir", "sem verba nesse cenário", "escolha a categoria"]);
});

test("dados novos (cenário, verba, compras) sobrevivem e formatos velhos continuam válidos", () => {
  const S = F.limpar({ cen: "pessimista", cenCfg: { cons: { r: 5, c: 15 }, pess: { r: 30, c: 60 } },
    verba: [{ id: "a", n: "Investir", modo: "pct", v: 10 }, { id: "b", n: "Quarto", modo: "valor", v: 5000, compra: true }],
    compras: [{ id: "c", n: "Relógio", preco: 30000, link: "https://loja.exemplo/x", cat: "b", feito: "" }, { id: "d", n: "Ruim", link: "javascript:alert(1)", feito: "2026-12-05" }] });
  assert.equal(S.cen, "pessimista"); assert.deepEqual(S.cenCfg, { cons: { r: 5, c: 15 }, pess: { r: 30, c: 60 } });
  assert.deepEqual(S.verba[1], { id: "b", n: "Quarto", modo: "valor", v: 5000, compra: true });
  assert.deepEqual(S.compras[0], { id: "c", n: "Relógio", preco: 30000, link: "https://loja.exemplo/x", cat: "b", feito: "" });
  assert.equal(S.compras[1].link, "", "só aceita link http/https"); assert.equal(S.compras[1].feito, "2026-12-05");
  assert.deepEqual(F.limpar(JSON.parse(JSON.stringify(S))), S, "validar de novo não muda nada");
  const V = F.limpar({ renda: [{ n: "x", v: 1 }] });
  assert.equal(V.cen, "conservador"); assert.deepEqual(V.verba, []); assert.deepEqual(V.compras, []);
});

/* bug de 07/12/2026: a validação cortava cada lista em 60 itens, as compras em 300 e as marcas de pago em 80 por mês,
   e o que se perdia era o mais novo (entra no fim) */
test("limpar não corta itens novos de listas grandes", () => {
  const compras = Array.from({ length: 400 }, (_, i) => ({ id: "c" + i, n: "item " + i, preco: 1000, feito: i < 350 ? "2026-01-01" : "" }));
  const fixos = Array.from({ length: 70 }, (_, i) => ({ id: "f" + i, n: "fixo " + i, v: 100 }));
  const pend = Array.from({ length: 70 }, (_, i) => ({ id: "p" + i, n: "pend " + i, v: 100 }));
  const pago = {}; fixos.concat(pend).forEach(x => { pago[x.id] = true; });
  const s = F.limpar({ compras, fixos, pend, meses: { "2026-12": { rec: {}, pago } } });
  assert.equal(s.compras.length, 400); assert.equal(s.compras[399].id, "c399");
  assert.equal(s.fixos.length, 70); assert.equal(s.pend.length, 70);
  assert.equal(Object.keys(s.meses["2026-12"].pago).length, 140, "nenhuma marca de pago some");
});

test("limpar guarda os meses mais recentes mesmo fora de ordem", () => {
  const meses = { "2026-12": { rec: {}, pago: { x: true } } };   // o mês atual foi gravado antes dos antigos
  for (let a = 2010; a <= 2019; a++) for (let m = 1; m <= 12; m++) meses[a + "-" + (m < 10 ? "0" : "") + m] = { rec: {}, pago: {} };
  const s = F.limpar({ meses });
  assert.ok(s.meses["2026-12"] && s.meses["2026-12"].pago.x, "o mês mais recente fica");
});

/* desde 07/12/2026: gasto fixo que começa num mês ("a partir de") e o que ainda falta receber e pagar no mês atual */
test("gasto fixo com 'a partir de' só conta e só aparece do mês dele em diante", () => {
  const S = F.limpar({ renda: [{ id: "s", v: 100000 }], fixos: [{ id: "tim", n: "TIM", v: 10000 }, { id: "alu", n: "Aluguel", v: 70000, desde: "2027-01" }, { id: "x", v: 5000, desde: "lixo" }] });
  assert.equal(S.fixos[1].desde, "2027-01"); assert.equal(S.fixos[2].desde, "", "mês inválido vira vazio");
  assert.deepEqual(F.fixosDoMes(S, "2026-12").map(f => f.id), ["tim", "x"], "em dezembro o aluguel não aparece");
  assert.deepEqual(F.fixosDoMes(S, "2027-01").map(f => f.id), ["tim", "alu", "x"]);
  assert.equal(F.somaFixos(S, "2027-02"), 85000);
  assert.equal(F.cenario(S, "previsto", "2026-12").contas, 15000);
  assert.equal(F.cenario(S, "previsto", "2027-01").contas, 85000);
});

test("previsão: começa com o que falta receber e pagar neste mês, e cada mês usa os gastos fixos dele", () => {
  const S = F.limpar({ saldo: 50000, extra: 100000, meta: { v: 0, mes: "2027-02" },
    renda: [{ id: "sal", v: 95000 }, { id: "adi", v: 84000 }],
    fixos: [{ id: "tim", v: 8650 }, { id: "alu", v: 70000, desde: "2027-01" }, { id: "luis", v: 34700, desde: "2027-02" }],
    pend: [{ v: 60000 }],
    meses: { "2026-12": { rec: { sal: "1.114,30" }, pago: {} } } });
  const c = F.calcular(S, "2026-12");
  assert.deepEqual(c.resto, { receber: 84000, fix: 8650, lo: 0, hi: 0, plan: 0 }, "falta o adiantamento e a TIM; o aluguel ainda não começou");
  assert.equal(c.P.acc[0], 50000 + 100000 + 84000 - 8650);
  assert.equal(c.P.acc[1] - c.P.acc[0], 179000 - 8650 - 70000, "janeiro: com aluguel, sem Luis");
  assert.equal(c.P.acc[2] - c.P.acc[1], 179000 - 8650 - 70000 - 34700, "fevereiro: com os dois");
  assert.equal(c.fix, 78650, "gastos fixos por mês: os do primeiro mês da previsão");
  S.meses["2026-12"].pago.tim = true;
  assert.equal(F.calcular(S, "2026-12").P.acc[0], 50000 + 100000 + 84000, "conta paga sai do que falta pagar");
});

/* ---------- despesas por tipo, campos de pagamento e sugestão (07/12/2026) ---------- */
const desp = (o) => Object.assign({ id: F.uid(), n: "", v: 0, on: true, nota: "", desde: "", tipo: "fixa", max: 0, venc: 0, ate: "", parc: 0, campo: "" }, o);

test("parcelada termina sozinha, única vale só no mês dela, 'até' encerra a fixa", () => {
  const p = desp({ tipo: "parcelada", desde: "2027-01", parc: 4, v: 34700 });
  assert.equal(F.fimDe(p), "2027-04");
  assert.deepEqual(["2026-12", "2027-01", "2027-04", "2027-05"].map(m => F.ativoNoMes(p, m)), [false, true, true, false]);
  assert.equal(F.parcelaNoMes(p, "2027-03"), 3);
  const u = desp({ tipo: "unica", desde: "2026-12" });
  assert.deepEqual(["2026-11", "2026-12", "2027-01"].map(m => F.ativoNoMes(u, m)), [false, true, false]);
  assert.equal(F.ativoNoMes(desp({ tipo: "unica" }), "2026-12"), false, "única sem mês não conta");
  const f = desp({ ate: "2027-02" });
  assert.deepEqual(["2027-02", "2027-03"].map(m => F.ativoNoMes(f, m)), [true, false]);
});

test("custo do mês separa fixas e variáveis (mínimo, máximo e média) e tira as pagas", () => {
  const S = F.limpar({ fixos: [desp({ id: "a", v: 10000 }), desp({ id: "b", tipo: "variavel", v: 20000, max: 30000 }), desp({ id: "c", tipo: "unica", desde: "2026-12", v: 5000 })] });
  assert.deepEqual(F.custoMes(S, "2026-12"), { fix: 15000, lo: 20000, hi: 30000, med: 25000 });
  assert.deepEqual(F.custoMes(S, "2027-01"), { fix: 10000, lo: 20000, hi: 30000, med: 25000 });
  assert.deepEqual(F.custoMes(S, "2026-12", { a: true, b: true }), { fix: 5000, lo: 0, hi: 0, med: 0 });
});

test("previsão conta a parcelada só nos meses dela e a variável no pior e no melhor caso", () => {
  const S = F.limpar({ renda: [{ id: "r", v: 100000 }], meta: { v: 0, mes: "2027-03" },
    fixos: [desp({ id: "p", tipo: "parcelada", desde: "2027-01", parc: 2, v: 30000 }), desp({ id: "x", tipo: "variavel", v: 10000, max: 20000 })],
    meses: { "2026-12": { rec: { r: "1.000,00" }, pago: { x: true } } } });
  const c = F.calcular(S, "2026-12");
  assert.deepEqual(c.meses, ["2027-01", "2027-02", "2027-03"]);
  assert.deepEqual(c.P.acc, [0, 50000, 100000, 180000]);
  assert.deepEqual(c.M.acc, [0, 60000, 120000, 210000]);
});

test("5º dia útil pula fim de semana e feriado; dia fixo respeita o fim do mês", () => {
  assert.equal(F.diaUtil("2026-12", 5), 7);   // 1 ter ... 4 sex, 7 seg
  assert.equal(F.diaUtil("2027-01", 5), 8);   // 1º é feriado
  assert.equal(F.diaUtil("2027-03", 5), 5);   // 1 seg ... 5 sex
  assert.ok(F.feriados(2027).includes("03-26"), "Sexta-feira Santa de 2027");
  assert.equal(F.diaDoCampo({ tipo: "dia", d: 31 }, "2027-02"), 28);
  assert.equal(F.diaDoCampo({ tipo: "util", d: 5 }, "2026-12"), 7);
});

test("despesas agrupadas por campo, em ordem de vencimento, com o que entra, sai e sobra", () => {
  const S = F.limpar({ renda: [{ id: "r5", v: 95000 }, { id: "r20", v: 84000 }],
    campos: [{ id: "c20", n: "Adiantamento", tipo: "dia", d: 20, renda: "r20" }, { id: "c5", n: "Salário", tipo: "util", d: 5, renda: "r5" }],
    fixos: [desp({ id: "tim", n: "TIM", v: 8650, venc: 15, campo: "c5" }), desp({ id: "g", n: "Google", v: 4090, venc: 7, campo: "c5" }),
      desp({ id: "cl", n: "Claro", v: 14329, venc: 20, campo: "c20" }), desp({ id: "lu", n: "Luis", v: 34700, venc: 25, campo: "c20", desde: "2027-01" }),
      desp({ id: "z", n: "Solta", v: 1000, campo: "sumiu" })] });
  const r = F.porCampo(S, "2026-12");
  assert.deepEqual(r.grupos.map(g => g.campo.n), ["Salário", "Adiantamento"]);
  assert.deepEqual(r.grupos[0].itens.map(f => f.id), ["g", "tim"]);
  assert.equal(r.grupos[0].hi, 12740); assert.equal(r.grupos[0].sobra, 95000 - 12740);
  assert.equal(r.grupos[1].hi, 14329, "Luis só conta a partir de janeiro");
  assert.deepEqual(r.sem.itens.map(f => f.id), ["z"]);
});

test("sugestão: pelo vencimento e depois pelos valores para cada campo fechar", () => {
  const S = F.limpar({ renda: [{ id: "r5", v: 95000 }, { id: "r20", v: 50000 }],
    campos: [{ id: "c5", n: "Salário", tipo: "util", d: 5, renda: "r5" }, { id: "c20", n: "Adiantamento", tipo: "dia", d: 20, renda: "r20" }],
    fixos: [desp({ id: "casa", v: 70000, venc: 10 }), desp({ id: "tim", v: 8650, venc: 15 }), desp({ id: "claro", v: 14329, venc: 20 }),
      desp({ id: "claude", v: 11000, venc: 25 }), desp({ id: "dia3", v: 2000, venc: 3 }), desp({ id: "solto", v: 3000 }),
      desp({ id: "luis", v: 34700, venc: 25, desde: "2027-01" })] });
  /* dezembro: Adiantamento recebe Claro, Claude e o vencimento do dia 3 (pago no dia 20 do mês anterior) = 27.329; cabe nos 50.000.
     O sem vencimento vai para onde sobra mais (Adiantamento: 22.671 contra 16.350) */
  const dez = F.sugerirCampos(S, "2026-12");
  assert.deepEqual(dez.mapa, { casa: "c5", tim: "c5", claro: "c20", claude: "c20", dia3: "c20", solto: "c20", luis: "c20" });
  assert.ok(dez.campos.every(c => c.sobra >= 0));
  /* janeiro: com o Luis o Adiantamento não fecha (falta 12.029); passam para o Salário (pagar antes nunca atrasa) o maior que cabe
     (Claude, 11.000) e depois o menor que resolve o resto (dia 3, 2.000) */
  const jan = F.sugerirCampos(S, "2027-01");
  assert.ok(jan.campos.every(c => c.sobra >= 0), JSON.stringify(jan.campos));
  assert.equal(jan.mapa.casa, "c5"); assert.equal(jan.mapa.luis, "c20");
  assert.equal(jan.mapa.claude, "c5"); assert.equal(jan.mapa.dia3, "c5"); assert.equal(jan.mapa.claro, "c20");
  assert.equal(jan.mudancas.length, 7, "nenhuma tinha campo");
  assert.equal(F.sugerirCampos(F.limpar({}), "2026-12"), null);
});

test("sugestão não entra em laço quando não há como fechar", () => {
  const S = F.limpar({ renda: [{ id: "a", v: 1000 }, { id: "b", v: 1000 }],
    campos: [{ id: "c1", tipo: "dia", d: 5, renda: "a" }, { id: "c2", tipo: "dia", d: 20, renda: "b" }],
    fixos: [desp({ id: "x", v: 50000, venc: 10 }), desp({ id: "y", v: 50000, venc: 25 })] });
  const r = F.sugerirCampos(S, "2026-12");
  assert.deepEqual(r.mapa, { x: "c1", y: "c2" });
});

test("sugestão: campo sem renda ligada fica só pelo vencimento", () => {
  const S = F.limpar({ renda: [{ id: "a", v: 100000 }],
    campos: [{ id: "c1", tipo: "util", d: 5, renda: "a" }, { id: "c2", tipo: "dia", d: 20, renda: "" }],
    fixos: [desp({ id: "x", v: 80000, venc: 25 }), desp({ id: "y", v: 1000, venc: 10 })] });
  assert.deepEqual(F.sugerirCampos(S, "2026-12").mapa, { x: "c2", y: "c1" });
});

test("campo com o Extra a receber: entra só no mês atual", () => {
  const S = F.limpar({ extra: 118000, renda: [{ id: "a", v: 84000 }],
    campos: [{ id: "c20", tipo: "dia", d: 20, renda: "a" }, { id: "cx", n: "Férias e 13º", tipo: "dia", d: 18, renda: "extra" }],
    fixos: [desp({ id: "x", v: 60000, venc: 20, campo: "cx", tipo: "unica", desde: "2026-12" })] });
  const dez = F.porCampo(S, "2026-12", "2026-12"), jan = F.porCampo(S, "2027-01", "2026-12");
  assert.equal(dez.grupos[0].campo.id, "cx"); assert.equal(dez.grupos[0].entra, 118000); assert.equal(dez.grupos[0].sobra, 58000);
  assert.equal(jan.grupos[0].entra, 0);
  assert.equal(F.limpar(S).campos[1].renda, "extra", "limpar guarda a ligação com o extra");
});

test("sugestão: o dia do campo é o daquele mês e o campo do extra só pega o que termina no mês", () => {
  const S = F.limpar({ extra: 118000, renda: [{ id: "r5", v: 95000 }, { id: "r20", v: 84000 }],
    campos: [{ id: "c5", tipo: "util", d: 5, renda: "r5" }, { id: "cx", tipo: "dia", d: 18, renda: "extra" }, { id: "c20", tipo: "dia", d: 20, renda: "r20" }],
    fixos: [desp({ id: "g", v: 4090, venc: 7 }), desp({ id: "claro", v: 14329, venc: 20 }), desp({ id: "claude", v: 11000, venc: 25 }),
      desp({ id: "fer", v: 60000, venc: 7, tipo: "unica", desde: "2026-12" }), desp({ id: "sam", v: 30000, venc: 18, tipo: "unica", desde: "2026-12" }),
      desp({ id: "res", v: 60000, venc: 18, tipo: "unica", desde: "2026-12" }), desp({ id: "ceia", v: 10000, venc: 24, tipo: "unica", desde: "2026-12" })] });
  const r = F.sugerirCampos(S, "2026-12", "2026-12");
  assert.equal(r.mapa.g, "c5", "dia 7 e o 5º dia útil de dezembro é dia 7: salário");
  assert.equal(r.mapa.fer, "c5");
  assert.equal(r.mapa.claro, "c20"); assert.equal(r.mapa.claude, "c20", "o que se repete nunca vai para o campo do extra");
  assert.equal(r.mapa.sam, "cx"); assert.equal(r.mapa.res, "cx");
  assert.ok(r.campos.every(c => c.sobra >= 0), JSON.stringify(r.campos));
});

test("valor de verdade do mês (✎): vale só naquele mês, na previsão, nos campos e na sugestão", () => {
  const S = F.limpar({ renda: [{ id: "r", v: 100000 }], meta: { v: 0, mes: "2027-02" },
    campos: [{ id: "c", tipo: "dia", d: 5, renda: "r" }],
    fixos: [desp({ id: "tim", v: 8650, venc: 15, campo: "c" }), desp({ id: "luz", tipo: "variavel", v: 10000, max: 20000, campo: "c" })],
    meses: { "2027-01": { rec: {}, pago: {}, val: { tim: 9230, luz: 15000 } }, "2027-02": { rec: {}, pago: {}, val: { tim: null } } } });
  assert.equal(F.valMes(S, S.fixos[0], "2027-01"), 9230); assert.equal(F.valMes(S, S.fixos[0], "2027-02"), null, "null = previsto");
  assert.deepEqual(F.custoMes(S, "2027-01"), { fix: 9230, lo: 15000, hi: 15000, med: 15000 });
  assert.deepEqual(F.custoMes(S, "2027-02"), { fix: 8650, lo: 10000, hi: 20000, med: 15000 });
  assert.equal(F.porCampo(S, "2027-01").grupos[0].hi, 24230);
  const c = F.calcular(S, "2026-12");
  assert.equal(c.P.acc[1] - c.P.acc[0], 100000 - 24230, "janeiro usa os valores de verdade");
  assert.equal(c.P.acc[2] - c.P.acc[1], 100000 - 28650, "fevereiro volta ao previsto");
});

test("junção dos aparelhos: valor e observação do mês somam, e o apagado (null, vazio) do mais novo vence", () => {
  const a = F.limpar({ atualizado: 1, meses: { "2026-12": { rec: {}, pago: {}, val: { tim: 9230 }, obs: { fer: "conta da sobrinha", tim: "veio mais" } } } });
  const b = F.limpar({ atualizado: 2, meses: { "2026-12": { rec: {}, pago: { fer: true }, val: { tim: null, luz: 5000 }, obs: { tim: "" } } } });
  const m = F.mesclar(a, b).meses["2026-12"];
  assert.deepEqual(m.val, { tim: null, luz: 5000 }); assert.deepEqual(m.obs, { fer: "conta da sobrinha", tim: "" }); assert.equal(m.pago.fer, true);
});

/* ---------- lançamento rápido, categorias ligadas ao previsto e histórico do saldo (10/12/2026) ---------- */
const base = () => F.limpar({ saldo: 100000, renda: [{ id: "r1", n: "Salário", v: 200000 }],
  fixos: [{ id: "al", n: "Alimentação", v: 30000, max: 50000, tipo: "variavel", on: true }, { id: "lz", n: "Aluguel", v: 80000, tipo: "fixa", on: true }],
  cats: [{ id: "c1", n: "Restaurante", tipo: "gasto", desp: "al" }, { id: "c2", n: "Lanche", tipo: "gasto", desp: "al" }, { id: "c3", n: "Lazer", tipo: "gasto", desp: "" }, { id: "c4", n: "Freela", tipo: "receita", desp: "x" }] });

test("arquivo antigo ganha as categorias padrão, sempre com os mesmos ids; lista vazia de propósito fica vazia", () => {
  const a = F.limpar({ saldo: 1 }), b = F.limpar({ saldo: 2 });
  assert.deepEqual(a.cats, b.cats); assert.ok(a.cats.some(c => c.n === "Alimentação" && c.tipo === "gasto"));
  assert.ok(a.cats.some(c => c.n === "Freela" && c.tipo === "receita"));
  assert.deepEqual(F.limpar({ cats: [] }).cats, []);
  assert.deepEqual(a.lanc, []); assert.deepEqual(a.movs, []); assert.deepEqual(a.apagados, []);
});

test("receita não liga com despesa; lançamento sem data ou com valor zero é descartado", () => {
  const S = base(); assert.equal(S.cats.find(c => c.id === "c4").desp, "");
  const o = F.limpar({ lanc: [{ id: "a", d: "2026-12-10", v: -1000, cat: "c1" }, { id: "b", d: "xx", v: -1 }, { id: "c", d: "2026-12-10", v: 0 }] });
  assert.deepEqual(o.lanc.map(l => l.id), ["a"]);
});

test("gasto lançado numa categoria ligada sai do que falta da despesa, e a previsão não conta duas vezes", () => {
  const S = base(), antes = F.calcular(S, "2026-12");
  S.lanc.push({ id: "l1", d: "2026-12-10", v: -4000, cat: "c1", obs: "almoço", em: 1 }, { id: "l2", d: "2026-12-11", v: -1000, cat: "c2", obs: "", em: 2 });
  S.saldo -= 5000;   // a tela tira do saldo ao lançar
  assert.deepEqual(F.gastoLigado(S, "2026-12"), { al: 5000 });
  const r = F.restoDoMes(S, "2026-12"); assert.equal(r.lo, 25000); assert.equal(r.hi, 45000);
  const depois = F.calcular(S, "2026-12");
  assert.equal(depois.pior, antes.pior, "gastar dentro do orçamento não muda o fim do período");
  assert.equal(depois.melhor, antes.melhor);
  // gasto fora do orçamento (sem despesa ligada) baixa a previsão
  S.lanc.push({ id: "l3", d: "2026-12-11", v: -2000, cat: "c3", obs: "", em: 3 }); S.saldo -= 2000;
  assert.equal(F.calcular(S, "2026-12").pior, antes.pior - 2000);
  // mês seguinte não é afetado
  assert.deepEqual(F.gastoLigado(S, "2027-01"), {});
});

test("passou do orçamento: o excesso baixa a previsão; despesa paga não desconta mais nada", () => {
  const S = base(), antes = F.calcular(S, "2026-12");
  S.lanc.push({ id: "l1", d: "2026-12-10", v: -60000, cat: "c1", obs: "", em: 1 }); S.saldo -= 60000;
  assert.equal(F.restoDoMes(S, "2026-12").hi, 0, "não fica negativo");
  assert.equal(F.calcular(S, "2026-12").pior, antes.pior - 10000, "só os R$ 100 acima do máximo pesam");
  const o = F.orcamento(S, "2026-12");
  assert.equal(o.itens.length, 1); assert.equal(o.itens[0].gasto, 60000); assert.equal(o.itens[0].passou, 10000); assert.deepEqual(o.itens[0].nomes, ["Restaurante", "Lanche"]);
});

test("orçamento do mês: dentro, fora e receitas", () => {
  const S = base();
  S.lanc.push({ id: "a", d: "2026-12-01", v: -4000, cat: "c1", em: 1, obs: "" }, { id: "b", d: "2026-12-02", v: -1500, cat: "c3", em: 2, obs: "" },
    { id: "c", d: "2026-12-03", v: 10000, cat: "c4", em: 3, obs: "" }, { id: "d", d: "2026-11-30", v: -999, cat: "c3", em: 0, obs: "" });
  const o = F.orcamento(S, "2026-12");
  assert.equal(o.itens[0].gasto, 4000); assert.equal(o.itens[0].falta, 46000); assert.equal(o.fora, 1500); assert.equal(o.receitas, 10000); assert.equal(o.gastos, 5500);
  // despesa ligada que foi apagada: a categoria vira fora do orçamento
  S.fixos = S.fixos.filter(f => f.id !== "al");
  assert.equal(F.orcamento(S, "2026-12").fora, 5500); assert.deepEqual(F.gastoLigado(S, "2026-12"), {});
});

test("histórico do saldo: lançamentos e movimentos em ordem, e o saldo de cada linha bate com o de hoje", () => {
  const S = base();
  S.lanc = [{ id: "a", d: "2026-12-10", v: -4000, cat: "c1", obs: "almoço", em: 30 }, { id: "b", d: "2026-12-08", v: 10000, cat: "c4", obs: "", em: 10 }];
  S.movs = [{ id: "m", d: "2026-12-09", em: 20, v: -80000, t: "conta", txt: "Aluguel paga" }, { id: "n", d: "2026-12-10", em: 40, v: 500, t: "ajuste", txt: "Saldo corrigido à mão" }];
  const h = F.historico(S);
  assert.deepEqual(h.itens.map(i => i.id), ["n", "a", "m", "b"]);
  assert.equal(h.itens[0].saldo, 100000); assert.equal(h.itens[1].saldo, 99500); assert.equal(h.itens[2].saldo, 103500); assert.equal(h.itens[3].saldo, 183500);
  assert.equal(h.inicio.saldo, 173500); assert.equal(h.inicio.d, "2026-12-08");
  assert.equal(h.itens[1].txt, "Restaurante"); assert.equal(h.itens[1].obs, "almoço");
  const r = F.resumoHist(h.itens, "2026-12");
  assert.equal(r.entrou, 10000); assert.equal(r.saiu, 84000, "ajuste à mão não conta como gasto");
  assert.deepEqual(r.cats, [{ n: "Contas do mês", v: 80000 }, { n: "Restaurante", v: 4000 }]);
});

test("junção: lançamento feito só num aparelho entra e acerta o saldo; o apagado continua apagado", () => {
  const A = base(), B = base();
  A.lanc.push({ id: "x", d: "2026-12-10", v: -3000, cat: "c1", obs: "", em: 1 }); A.saldo -= 3000; A.atualizado = 10;
  B.lanc.push({ id: "y", d: "2026-12-10", v: -2000, cat: "c3", obs: "", em: 2 }); B.saldo -= 2000; B.atualizado = 20;
  B.movs.push({ id: "m", d: "2026-12-10", em: 3, v: -80000, t: "conta", txt: "Aluguel paga" }); B.saldo -= 80000;
  const M = F.limpar(F.mesclar(A, B));
  assert.deepEqual(M.lanc.map(l => l.id).sort(), ["x", "y"]); assert.equal(M.movs.length, 1);
  assert.equal(M.saldo, 100000 - 3000 - 2000 - 80000, "os dois gastos e a conta saem uma vez só");
  assert.equal(F.limpar(F.mesclar(B, A)).saldo, M.saldo, "a ordem não importa");
  // juntar de novo o resultado com qualquer um dos dois não muda nada
  M.atualizado = 30; assert.equal(F.limpar(F.mesclar(M, A)).saldo, M.saldo); assert.equal(F.limpar(F.mesclar(M, B)).saldo, M.saldo);
  // A apaga "x" (devolve ao saldo) e é o mais velho; B (mais novo) ainda tem "x"
  const A2 = JSON.parse(JSON.stringify(M)), B2 = JSON.parse(JSON.stringify(M));
  A2.lanc = A2.lanc.filter(l => l.id !== "x"); A2.saldo += 3000; A2.apagados.push("x"); A2.atualizado = 40;
  B2.lanc.push({ id: "z", d: "2026-12-11", v: -100, cat: "c3", obs: "", em: 5 }); B2.saldo -= 100; B2.atualizado = 50;
  const M2 = F.limpar(F.mesclar(A2, B2));
  assert.deepEqual(M2.lanc.map(l => l.id).sort(), ["y", "z"]); assert.equal(M2.saldo, M.saldo + 3000 - 100); assert.ok(M2.apagados.includes("x"));
  assert.equal(F.limpar(F.mesclar(B2, A2)).saldo, M2.saldo);
});

/* ---------- gasto planejado e "Dá para gastar?" (10/12/2026) ---------- */
const baseViavel = extra => F.limpar(Object.assign({
  saldo: 100000, limite: 50000, juros: 8,
  renda: [{ id: "sal", n: "Salário", v: 200000 }, { id: "adi", n: "Adiantamento", v: 100000 }],
  campos: [{ id: "cs", n: "Salário", tipo: "util", d: 5, renda: "sal" }, { id: "ca", n: "Adiantamento", tipo: "dia", d: 20, renda: "adi" }],
  fixos: [{ id: "alu", n: "Aluguel", v: 80000, venc: 5, campo: "cs" }, { id: "luz", n: "Luz", v: 15000, venc: 15, campo: "cs" },
    { id: "car", n: "Cartão", v: 50000, venc: 25, campo: "ca" }, { id: "laz", n: "Lazer", tipo: "variavel", v: 0, max: 30000, campo: "ca" }],
  cats: [{ id: "cg-lazer", n: "Lazer", tipo: "gasto", desp: "laz" }, { id: "cg-outros", n: "Outros", tipo: "gasto" }],
  meses: { "2026-12": { rec: { sal: "2.000,00" }, pago: { alu: true, laz: true } } }
}, extra || {}));

test("planejado: validação (sempre gasto, data pode ser futura) e junção sem mexer no saldo", () => {
  const S = F.limpar({ saldo: 1000, plan: [{ id: "p1", d: "2027-01-09", v: 20000, cat: "cg-lazer", obs: "rolê", em: 5 }, { id: "x", d: "ontem", v: -1 }, { id: "z", d: "2026-12-12", v: 0 }] });
  assert.deepEqual(S.plan, [{ id: "p1", d: "2027-01-09", v: -20000, cat: "cg-lazer", obs: "rolê", em: 5 }]);
  assert.deepEqual(F.limpar({}).plan, []);
  const a = F.limpar({ saldo: 1000, atualizado: 2, plan: [{ id: "p1", d: "2026-12-12", v: -100 }], apagados: ["p2"] });
  const b = F.limpar({ saldo: 1000, atualizado: 1, plan: [{ id: "p2", d: "2026-12-13", v: -200 }, { id: "p3", d: "2026-12-14", v: -300 }] });
  const m = F.mesclar(a, b);
  assert.deepEqual(m.plan.map(p => p.id).sort(), ["p1", "p3"], "o do outro aparelho entra; o cancelado aqui não volta");
  assert.equal(m.saldo, 1000, "planejado não mexe no saldo");
  assert.deepEqual(F.mesclar(m, b).plan.map(p => p.id).sort(), ["p1", "p3"]);
});

test("planejado na previsão: fora do orçamento sai inteiro; dentro do orçamento não muda nada; só o excesso pesa", () => {
  const S = baseViavel(), p0 = F.calcular(S, "2026-12");
  const comPlan = (v, cat, d) => F.limpar(Object.assign({}, S, { plan: [{ id: "p", d: d || "2026-12-12", v: -v, cat }] }));
  assert.equal(F.calcular(comPlan(20000, "cg-outros"), "2026-12").pior, p0.pior - 20000);
  assert.equal(F.restoDoMes(comPlan(20000, "cg-outros"), "2026-12").plan, 20000);
  // dezembro: Lazer marcado como pago (fechado), então o planejado nele sai inteiro; em janeiro ele gasta o orçamento
  assert.equal(F.calcular(comPlan(20000, "cg-lazer", "2027-01-09"), "2026-12").pior, p0.pior, "dentro do orçamento de janeiro");
  assert.equal(F.calcular(comPlan(40000, "cg-lazer", "2027-01-09"), "2026-12").pior, p0.pior - 10000, "só os R$ 100 acima do máximo");
  assert.equal(F.calcular(comPlan(20000, "cg-outros", "2027-01-09"), "2026-12").pior, p0.pior - 20000, "mês seguinte também conta");
  assert.equal(F.calcular(comPlan(20000, "cg-outros", "2026-11-30"), "2026-12").pior, p0.pior - 20000, "atrasado conta no mês de hoje");
  const o = F.orcamento(comPlan(20000, "cg-lazer", "2027-01-09"), "2027-01", "2026-12").itens[0];
  assert.equal(o.plan, 20000); assert.equal(o.falta, 10000); assert.equal(o.gasto, 0);
  assert.equal(F.orcamento(comPlan(5000, "cg-outros"), "2026-12", "2026-12").planFora, 5000);
});

test("saldo dia a dia até o próximo pagamento: contas no vencimento, planejados, pagamento no meio do caminho", () => {
  const S = baseViavel();
  const r = F.saldoAte(S, "2026-12-10");
  assert.deepEqual(r.pag, { d: "2026-12-20", n: "Adiantamento", campo: "ca" });
  assert.equal(r.fim, "2026-12-19"); assert.equal(r.dias.length, 10);
  assert.deepEqual(r.min, { d: "2026-12-15", s: 85000 }); assert.equal(r.negativo, false);
  const P = F.limpar(Object.assign({}, S, { plan: [{ id: "p", d: "2026-12-12", v: -20000, cat: "cg-outros" }, { id: "q", d: "2026-12-26", v: -1 }] }));
  assert.deepEqual(F.saldoAte(P, "2026-12-10").min, { d: "2026-12-15", s: 65000 }, "o do dia 26 fica fora da janela");
  // depois do dia 22: vai até a véspera do salário de janeiro (5º dia útil, 1º de janeiro é feriado)
  const j = F.saldoAte(S, "2026-12-10", "2026-12-22");
  assert.equal(j.pag.d, "2027-01-08"); assert.equal(j.fim, "2027-01-07");
  assert.equal(j.dias.find(x => x.d === "2026-12-20").s, 185000, "adiantamento entra");
  assert.equal(j.dias.find(x => x.d === "2026-12-25").s, 135000, "cartão sai");
  assert.equal(j.dias.find(x => x.d === "2027-01-05").s, 55000 - Math.round(30000 * 5 / 31), "aluguel de janeiro (e o Lazer de janeiro espalhado pelo mês)");
  assert.deepEqual(j.min, { d: "2027-01-07", s: 55000 - Math.round(30000 * 7 / 31) });
  // dia a dia espalhado pelos dias que faltam no mês (22 dias a partir do dia 10)
  const D = F.limpar(Object.assign({}, S, { dia: 31000 }));
  assert.equal(F.saldoAte(D, "2026-12-10").dias[9].s, 85000 - 10000);
  // conta atrasada (não marcada como paga) sai hoje; cheque especial e juros
  const N = F.limpar(Object.assign({}, S, { saldo: 10000, meses: { "2026-12": { pago: { laz: true } } } }));
  const n = F.saldoAte(N, "2026-12-10");
  assert.equal(n.dias[0].s, 10000 - 80000); assert.equal(n.passaLimite, true);
  const C = F.saldoAte(F.limpar(Object.assign({}, S, { saldo: 5000 })), "2026-12-10");
  assert.equal(C.negativo, true); assert.equal(C.passaLimite, false); assert.ok(C.juros > 0);
});

test("Dá para gastar?: verde, cheque especial, passa do limite, teto redondo", () => {
  const S = baseViavel(), hoje = "2026-12-10";
  const ok = F.viabilidade(S, { v: 10000, d: hoje, cat: "cg-outros" }, hoje);
  assert.equal(ok.nivel, 0); assert.ok(ok.itens.find(i => i.k === "saldo").t.includes("Adiantamento"));
  const am = F.viabilidade(S, { v: 90000, d: hoje, cat: "cg-outros" }, hoje);
  assert.equal(am.itens.find(i => i.k === "saldo").nivel, 1); assert.match(am.itens.find(i => i.k === "saldo").t, /Entra no cheque especial/);
  assert.match(am.itens.find(i => i.k === "saldo").txt, /quando sai Luz/);
  const vm = F.viabilidade(S, { v: 200000, d: hoje, cat: "cg-outros" }, hoje);
  assert.equal(vm.nivel, 2); assert.equal(vm.itens[0].k, "saldo");
  assert.ok(ok.teto > 0 && ok.teto <= 85000 && ok.teto % 1000 === 0, "teto de R$ 10 em R$ 10: " + ok.teto);
  assert.equal(F.viabilidade(S, { v: ok.teto, d: hoje, cat: "cg-outros" }, hoje).nivel, 0);
  assert.ok(F.viabilidade(S, { v: ok.teto + 1000, d: hoje, cat: "cg-outros" }, hoje).nivel > 0);
  assert.equal(S.plan.length, 0, "não grava nada");
  // já no vermelho antes de gastar: nenhum valor fica no verde
  const N = F.limpar(Object.assign({}, S, { saldo: 10000, meses: { "2026-12": { pago: { laz: true } } } }));
  const z = F.viabilidade(N, { v: 1000, d: hoje }, hoje);
  assert.equal(z.teto, 0); assert.equal(z.nivel, 2); assert.match(z.itens[0].txt, /Mesmo sem esse gasto/);
});

test("Dá para gastar?: meta, orçamento da categoria e sobra livre do mês", () => {
  const hoje = "2026-12-10", S0 = baseViavel(), p0 = F.calcular(baseViavel({ meta: { v: 1, mes: "2027-02" } }), "2026-12").pior;
  const S = F.limpar(Object.assign({}, S0, { meta: { v: p0 - 5000, mes: "2027-02" } }));
  assert.equal(F.viabilidade(S, { v: 4000, d: hoje }, hoje).itens.find(i => i.k === "meta").nivel, 0);
  const at = F.viabilidade(S, { v: 10000, d: hoje }, hoje);
  assert.equal(at.nivel, 2); assert.match(at.itens.find(i => i.k === "meta").txt, /R\$ 50,00/);
  // janeiro: Lazer com R$ 300 de máximo e R$ 200 já planejados
  const L = F.limpar(Object.assign({}, S0, { plan: [{ id: "p", d: "2027-01-03", v: -20000, cat: "cg-lazer" }] }));
  const cabe = F.viabilidade(L, { v: 5000, d: "2027-01-09", cat: "cg-lazer" }, hoje);
  assert.equal(cabe.d, "2027-01-09");
  assert.equal(cabe.itens.find(i => i.k === "orc").nivel, 0); assert.match(cabe.itens.find(i => i.k === "orc").txt, /R\$ 50,00/);
  assert.equal(cabe.itens.find(i => i.k === "livre").t, "Não mexe na sobra livre do mês");
  const passa = F.viabilidade(L, { v: 15000, d: "2027-01-09", cat: "cg-lazer" }, hoje);
  assert.equal(passa.itens.find(i => i.k === "orc").nivel, 1); assert.match(passa.itens.find(i => i.k === "orc").txt, /Passa R\$ 50,00/);
  // sobra livre: o "Pode gastar" menos o que já foi fora do orçamento
  const lv = F.livreMes(S0, "2026-12", "2026-12");
  const fora = F.limpar(Object.assign({}, S0, { lanc: [{ id: "l", d: "2026-12-05", v: -(lv.resta - 1000), cat: "cg-outros" }] }));
  assert.equal(F.livreMes(fora, "2026-12", "2026-12").resta, 1000);
  const li = F.viabilidade(fora, { v: 3000, d: hoje, cat: "cg-outros" }, hoje).itens.find(i => i.k === "livre");
  assert.equal(li.nivel, 1); assert.match(li.txt, /Passa R\$ 20,00/);
});

/* ---------- Trilha do dinheiro (14/12/2026) ---------- */
const C_TESTE = { total: 45, modulos: [
  { id: "m1", n: "Um", etapas: [
    { id: "m1e1", n: "A", licoes: [{ id: "m1e1l1", perguntas: [{ id: "q1", ok: 0 }, { id: "q2", ok: 1 }] }, { id: "m1e1l2", perguntas: [] }] },
    { id: "m1e2", n: "B", licoes: [{ id: "m1e2l1", perguntas: [{ id: "q3", ok: 0 }] }] }] },
  { id: "m2", n: "Dois", etapas: [{ id: "m2e1", n: "C", licoes: [{ id: "m2e1l1", perguntas: [{ id: "q4", ok: 2 }] }] }] }] };

test("trilha: etapa atual, progresso e passos (aquecimento, lição, perguntas, fim)", () => {
  const T = F.trilhaPadrao();
  assert.equal(F.etapaAtual(T, C_TESTE).id, "m1e1");
  T.feitas.m1e1 = "2026-12-14";
  assert.equal(F.etapaAtual(T, C_TESTE).id, "m1e2");
  assert.deepEqual(F.progressoTrilha(T, C_TESTE), { feitas: 1, prontas: 3, total: 45 });
  assert.deepEqual(F.passosEtapa(C_TESTE.modulos[0].etapas[0], true), ["aq", "l0", "q0", "l1", "fim"], "lição sem perguntas não tem passo de perguntas");
  assert.deepEqual(F.passosEtapa(C_TESTE.modulos[0].etapas[1], false), ["l0", "q0", "fim"]);
  T.feitas.m1e2 = T.feitas.m2e1 = "2026-12-21"; assert.equal(F.etapaAtual(T, C_TESTE), null);
});

test("trilha: revisão espaçada (7, 21 e 56 dias; errou volta no próximo aquecimento) e aquecimento", () => {
  const T = F.trilhaPadrao(), h = "2026-12-14";
  let r = F.responder(T, "q1", true, h); assert.deepEqual([r.nivel, r.prox], [1, "2026-12-21"]);
  r = F.responder(T, "q1", true, "2026-12-21"); assert.deepEqual([r.nivel, r.prox], [2, "2027-01-11"]);
  r = F.responder(T, "q1", true, "2027-01-11"); assert.deepEqual([r.nivel, r.prox], [3, "2027-03-08"]);
  r = F.responder(T, "q1", true, "2027-03-08"); assert.deepEqual([r.nivel, r.prox, r.n], [4, "", 4], "dominada: não volta mais");
  r = F.responder(T, "q2", false, h); assert.deepEqual([r.nivel, r.prox, r.ok], [0, h, false]);
  F.responder(T, "q3", true, h);
  // na etapa m2e1, dia 21: q2 (errada) vem antes de q3 (venceu no dia 21); q1 já dominada não entra
  assert.deepEqual(F.aquecimento(T, C_TESTE, "m2e1", "2026-12-21"), ["q2", "q3"]);
  // perguntas da própria etapa não entram no aquecimento
  assert.deepEqual(F.aquecimento(T, C_TESTE, "m1e1", "2026-12-21"), ["q3"]);
  assert.deepEqual(F.aquecimento(T, C_TESTE, "m2e1", "2026-12-14"), ["q2"], "antes de vencer, só a errada");
  assert.equal(F.aquecimento(T, C_TESTE, "m2e1", "2026-12-21", 1).length, 1, "respeita o máximo");
  assert.equal(F.vencendo(T, C_TESTE, "2026-12-21"), 2);
  // revisão avulsa: a errada hoje não é cobrada de novo no mesmo dia (volta no próximo aquecimento ou amanhã)
  assert.equal(F.vencendo(T, C_TESTE, h), 0, "errou hoje: nada para revisar ainda hoje");
  assert.deepEqual(F.paraRevisar(T, C_TESTE, "2026-12-15"), ["q2"]);
  assert.deepEqual(F.paraRevisar(T, C_TESTE, "2026-12-21", 1), ["q2"], "respeita o máximo");
  // pergunta que não existe mais no conteúdo não entra
  T.resp.velha = { n: 1, ok: false, nivel: 0, ult: h, prox: h }; assert.ok(!F.aquecimento(T, C_TESTE, "m2e1", "2026-12-21").includes("velha"));
});

test("trilha: validação aceita o que existe e descarta lixo; junção soma o feito e fica com a resposta mais recente", () => {
  const T = F.limparTrilha({ feitas: { m1e1: "2026-12-14", ruim: "ontem" }, resp: { q1: { n: 2, ok: true, nivel: 9, ult: "2026-12-14", prox: "2026-12-21" }, q2: "x" },
    atual: { e: "m1e2", passo: "q0", y: 12.6, aq: ["q2", 5], r: { q3: 1 }, ok: 1, tot: 1, ini: "2026-12-21" }, extra: 1 });
  assert.deepEqual(T.feitas, { m1e1: "2026-12-14" });
  assert.equal(T.resp.q1.nivel, 4); assert.ok(!T.resp.q2);
  assert.deepEqual(T.atual, { e: "m1e2", passo: "q0", y: 13, aq: ["q2"], r: { q3: 1 }, ok: 1, tot: 1, ini: "2026-12-21" });
  assert.equal(F.limparTrilha({ atual: { e: "m1e2", passo: "outro" } }).atual, null, "passo inválido não vira etapa em andamento");
  assert.deepEqual(F.limparTrilha(undefined), F.trilhaPadrao());
  assert.deepEqual(F.limpar({}).trilha, F.trilhaPadrao(), "arquivo antigo ganha a trilha vazia");
  const a = { feitas: { m1e1: "2026-12-14" }, missoes: {}, resp: { q1: { n: 1, ok: false, nivel: 0, ult: "2026-12-14", prox: "2026-12-14" } }, atual: { e: "m1e2", passo: "l0", y: 0, aq: [], r: {}, ok: 0, tot: 0, ini: "2026-12-21" } };
  const b = { feitas: { m1e2: "2026-12-21" }, missoes: { m1e1: "2026-12-15" }, resp: { q1: { n: 2, ok: true, nivel: 1, ult: "2026-12-21", prox: "2026-12-28" }, q3: { n: 1, ok: true, nivel: 1, ult: "2026-12-21", prox: "2026-12-28" } }, atual: null };
  const m = F.mesclarTrilha(a, b);
  assert.deepEqual(Object.keys(m.feitas).sort(), ["m1e1", "m1e2"]);
  assert.deepEqual(m.missoes, { m1e1: "2026-12-15" });
  assert.equal(m.resp.q1.ult, "2026-12-21", "resposta mais recente vence, venha de onde vier");
  assert.ok(m.resp.q3);
  assert.equal(m.atual.e, "m1e2", "etapa em andamento é a do aparelho mais recente");
  // pelo mesclar do estado inteiro
  const S1 = F.limpar({ atualizado: 2, trilha: a }), S2 = F.limpar({ atualizado: 1, trilha: b });
  assert.deepEqual(Object.keys(F.mesclar(S1, S2).trilha.feitas).sort(), ["m1e1", "m1e2"]);
});

test("trilha: 'Com o seu dinheiro' usa os dados do dono e some quando faltam dados", () => {
  const S = F.limpar({ saldo: -30000, limite: 33000, juros: 7, renda: [{ id: "r1", n: "Salário", v: 176000 }],
    fixos: [{ id: "a", n: "Aluguel", v: 70000, venc: 7 }, { id: "b", n: "Celular", v: 10000, venc: 15 }],
    extrato: [{ d: "2026-10-01", n: "Juros limite", v: -2000, c: "Juros e IOF do limite" }, { d: "2026-11-01", n: "IOF", v: -1000, c: "Juros e IOF do limite" }, { d: "2026-12-03", n: "Bar", v: -5000, c: "Bar" }] });
  const j = F.seuDinheiro(S, "juros", "2026-12-14");
  assert.deepEqual(j.vals, [2000, 1000, 3000, 18000]); assert.ok(/7% ao mês/.test(j.txt) && j.txt.includes("{0}") && j.txt.includes("{3}"));
  const c = F.seuDinheiro(S, "contas", "2026-12-14"); assert.deepEqual(c.vals, [176000, 80000, 96000]); assert.ok(c.txt.includes("45%"));
  assert.deepEqual(F.seuDinheiro(S, "hora", "2026-12-14").vals, [176000, 800, 5000]);
  const l = F.seuDinheiro(S, "limite", "2026-12-14"); assert.deepEqual(l.vals.slice(0, 2), [30000, 2100]);
  assert.deepEqual(F.seuDinheiro(S, "gastos", "2026-12-14").vals, [5000]);
  const vazio = F.limpar({});
  ["juros", "contas", "hora", "limite", "gastos", "verba", "nada"].forEach(k => assert.equal(F.seuDinheiro(vazio, k, "2026-12-14"), null, k));
});

test("trilha: taxa embutida no parcelado", () => {
  assert.ok(Math.abs(F.taxaParcelado(100000, 10, 12000) - 0.0346) < 0.0005, "10 x R$ 120 por um à vista de R$ 1.000 ≈ 3,46% ao mês");
  assert.equal(F.taxaParcelado(100000, 10, 10000), 0, "sem juros de verdade");
  assert.equal(F.taxaParcelado(0, 10, 100), 0);
});

test("categorias com verba: envelope vira categoria, orçamento da verba e Dá para gastar? avisa quando passa", () => {
  const S = F.limpar({ saldo: 200000, cen: "previsto", renda: [{ id: "r1", n: "Salário", v: 200000 }], fixos: [{ id: "a", n: "Aluguel", v: 100000, venc: 7 }],
    cats: [{ id: "cg-dia", n: "Dia a dia", tipo: "gasto", desp: "" }],
    verba: [{ id: "cg-dia", n: "", modo: "valor", v: 30000, compra: false }, { id: "v2", n: "Aparência", modo: "valor", v: 10000, compra: true }],
    lanc: [{ id: "l1", d: "2026-12-05", v: -12000, cat: "cg-dia", em: 1 }] });
  assert.deepEqual(F.verbaCats(S).map(v => v.n), ["Dia a dia", "Aparência"], "nome vem da categoria");
  const o = F.orcamentoVerba(S, "2026-12", "2026-12"), dia = o.find(i => i.id === "cg-dia");
  assert.deepEqual([dia.recebe, dia.gasto, dia.falta, dia.passou], [30000, 12000, 18000, 0]);
  const ok = F.viabilidade(S, { v: 10000, d: "2026-12-14", cat: "cg-dia" }, "2026-12-14");
  assert.ok(ok.itens.some(i => i.k === "verba" && i.nivel === 0 && /Cabe na verba de Dia a dia/.test(i.t)));
  const passa = F.viabilidade(S, { v: 20000, d: "2026-12-14", cat: "cg-dia" }, "2026-12-14");
  assert.ok(passa.itens.some(i => i.k === "verba" && i.nivel === 1 && /Passa da verba/.test(i.t)));
  assert.ok(F.seuDinheiro(S, "verba", "2026-12-14").txt.startsWith("Do que sobra"));
  // no mês atual, a verba usa as contas do primeiro mês da previsão (o mesmo do "Pode gastar"): conta que começa em janeiro já pesa
  const S2 = F.limpar(Object.assign({}, S, { verba: [{ id: "cg-dia", modo: "pct", v: 50 }], fixos: S.fixos.concat([{ id: "b", n: "Curso", v: 20000, desde: "2027-01" }]) }));
  assert.equal(F.orcamentoVerba(S2, "2026-12", "2026-12")[0].recebe, 40000, "50% de (2.000 − 1.000 − 200)");
  assert.equal(F.orcamentoVerba(S2, "2026-12", "2026-12", "2026-12")[0].recebe, 50000, "com o mês escolhido à mão");
});

test("verba sugerida em categorias: usa a categoria de mesmo nome, mantém o id antigo e cria só o que falta", () => {
  const S = F.limpar({ cats: [{ id: "cg-x", n: "sair", tipo: "gasto" }, { id: "cr-1", n: "Aparência", tipo: "receita" }], verba: [{ id: "v-ap", n: "Aparência", modo: "valor", v: 5000, compra: true }], compras: [{ id: "c1", n: "Creme", preco: 3000, cat: "v-ap" }] });
  const r = F.verbaSugeridaCats(S), id = n => r.verba.find(v => v.n === n).id;
  assert.equal(id("Sair"), "cg-x", "categoria de gasto com o mesmo nome");
  assert.equal(id("Aparência"), "v-ap", "verba antiga mantém o id (a fila de compras continua ligada)");
  assert.ok(r.verba.every(v => r.cats.some(c => c.id === v.id && c.tipo === "gasto")), "toda verba tem categoria de gasto");
  assert.equal(r.cats.filter(c => c.n === "Investir").length, 1, "cria a que falta, uma vez");
  assert.equal(S.verba.length, 1, "não muda o estado de entrada");
  const S2 = F.limpar(Object.assign({}, S, { verba: r.verba, cats: r.cats }));
  assert.equal(S2.verba.length, 5); assert.equal(S2.compras[0].cat, "v-ap");
});

/* ---------- junção parte por parte (mud), bug de 13/12/2026 ----------
   Um navegador com dados de antes de 07/12 salvou uma lição da trilha (o que mexe no "atualizado") antes de sincronizar,
   e a junção ficou com o arquivo inteiro dele, desfazendo o fechamento de domingo. Tudo fictício. */
const dia = (d, h) => Date.UTC(2026, 11, d, h || 12);
const cl = x => JSON.parse(JSON.stringify(x));
// aparelho velho: formato de antes de 07/12 (sem campos, sem venc/campo nas despesas, sem mud, sem categorias)
const velho07 = () => ({ atualizado: dia(5), saldo: 50000, saldoEm: "2026-12-05", renda: [{ id: "r1", n: "Salário", v: 200000 }],
  fixos: [{ id: "alu", n: "Aluguel", v: 80000, on: true, nota: "", desde: "" }],
  pend: [{ id: "p1", n: "Empréstimo", v: 10000, pago: false, nota: "" }],
  meses: { "2026-12": { rec: {}, pago: {} } }, extrato: [{ d: "2026-12-04", n: "Mercado da esquina", v: -5000, c: "outros" }] });
// remoto depois do fechamento de domingo, editado fora do app (sem mud, ou com mud de uma gravação antiga do app)
const remoto13 = mud => Object.assign({ atualizado: dia(13, 18), saldo: 32000, saldoEm: "2026-12-13", renda: [{ id: "r1", n: "Salário", v: 200000 }],
  fixos: [{ id: "alu", n: "Aluguel", v: 80000, on: true, nota: "Salário (5º dia útil) · dia 10", desde: "", tipo: "fixa", max: 0, venc: 10, ate: "", parc: 0, campo: "cs" },
    { id: "luz", n: "Luz", v: 12000, on: true, nota: "Adiantamento (dia 20) · dia 25", desde: "", tipo: "fixa", max: 0, venc: 25, ate: "", parc: 0, campo: "ca" }],
  campos: [{ id: "cs", n: "Salário", tipo: "util", d: 5, renda: "r1" }, { id: "ca", n: "Adiantamento", tipo: "dia", d: 20, renda: "" }],
  pend: [{ id: "p1", n: "Empréstimo", v: 10000, pago: true, nota: "" }, { id: "p2", n: "Amigo", v: 4000, pago: false, nota: "" }],
  conf: [{ id: "c1", t: "Pix de R$ 20 a identificar", ok: false }],
  verba: [{ id: "cg-lazer", n: "Lazer", modo: "valor", v: 20000, compra: false }],
  cats: [{ id: "cg-merc", n: "Mercado", tipo: "gasto", desp: "" }, { id: "cg-lazer", n: "Lazer", tipo: "gasto", desp: "" }, { id: "cr-extra", n: "Salário extra", tipo: "receita", desp: "" }],
  meses: { "2026-12": { rec: { r1: "2.000,00" }, pago: { alu: true } } },
  extrato: [{ d: "2026-12-04", n: "Mercado da esquina", v: -5000, c: "mercado" }, { d: "2026-12-12", n: "Padaria", v: -1500, c: "comida" }],
  lanc: [{ id: "l1", d: "2026-12-11", v: -2500, cat: "cg-lazer", obs: "", em: dia(11) }] }, mud === undefined ? {} : { mud });
const fechamentoFicou = (M, msg) => {
  const R = F.limpar(remoto13());
  assert.equal(M.saldo, 32000, msg + ": saldo do fechamento"); assert.equal(M.saldoEm, "2026-12-13", msg + ": saldoEm");
  for (const k of ["campos", "fixos", "pend", "verba", "cats", "conf"]) assert.deepEqual(M[k], R[k], msg + ": " + k + " do fechamento");
  assert.equal(M.meses["2026-12"].pago.alu, true, msg + ": conta paga no fechamento"); assert.equal(M.meses["2026-12"].rec.r1, "2.000,00", msg + ": renda recebida");
  assert.equal(M.extrato.find(x => x.n === "Mercado da esquina").c, "mercado", msg + ": categoria do extrato corrigida no fechamento");
  assert.equal(M.extrato.length, 2, msg + ": extrato sem linha repetida");
  assert.deepEqual(M.lanc.map(l => l.id), ["l1"], msg + ": lançamento que já estava no remoto");
};

test("bug de 13/12: aparelho velho que só fez uma lição da trilha não desfaz o fechamento de domingo (remoto sem mud ou com '*' antigo)", () => {
  for (const mud of [undefined, { "*": dia(11), saldo: dia(11), fixos: dia(11), campos: dia(11) }]) {
    const tipo = mud ? "remoto com mud antigo" : "remoto sem mud";
    const V = F.limpar(velho07()), foto = F.fotoMud(V);
    assert.equal(V.mud["*"], dia(5)); assert.equal(V.mud.fixos, dia(5), "formato antigo: tudo conta como mexido no atualizado dele");
    V.trilha.feitas.m1e1 = "2026-12-14"; F.marcarMud(V, foto, dia(14));
    assert.ok(V.atualizado > remoto13().atualizado, "o aparelho velho é o mais recente (era assim que o bug acontecia)");
    assert.equal(V.mud.saldo, dia(5)); assert.equal(V.mud.fixos, dia(5), "a lição não marca saldo nem despesas");
    // como a sincronização chama: mesclar(local, remoto cru); e a ordem trocada
    for (const [M, ordem] of [[F.limpar(F.mesclar(V, remoto13(mud))), "(aparelho, remoto)"], [F.limpar(F.mesclar(remoto13(mud), V)), "(remoto, aparelho)"],
      [F.limpar(F.mesclar(V, F.limpar(remoto13(mud)))), "(aparelho, remoto validado)"]]) {
      const msg = tipo + " " + ordem;
      fechamentoFicou(M, msg);
      assert.deepEqual(M.trilha.feitas, { m1e1: "2026-12-14" }, msg + ": a lição do aparelho fica");
      assert.equal(M.atualizado, dia(14)); assert.equal(M.mud["*"], M.atualizado, msg + ": '*' = atualizado");
      assert.equal(M.mud.fixos, dia(13, 18), msg + ": mud fica com o maior de cada parte");
      // juntar de novo com qualquer um dos dois não muda nada
      assert.deepEqual(F.limpar(F.mesclar(M, V)), M, msg + ": de novo com o aparelho");
      assert.deepEqual(F.limpar(F.mesclar(M, remoto13(mud))), M, msg + ": de novo com o remoto");
    }
  }
});

test("bug de 13/12: lançamento feito no aparelho velho entra pela diferença no saldo do fechamento", () => {
  const V = F.limpar(velho07()), foto = F.fotoMud(V);
  V.lanc.push({ id: "l9", d: "2026-12-14", v: -3000, cat: "cg-merc", obs: "pão", em: dia(14) }); V.saldo -= 3000; V.saldoEm = "2026-12-14";
  F.marcarMud(V, foto, dia(14));
  assert.equal(V.mud.saldo, dia(5), "saldo que mudou junto com um lançamento não conta como digitado");
  for (const M of [F.limpar(F.mesclar(V, remoto13())), F.limpar(F.mesclar(remoto13(), V))]) {
    assert.equal(M.saldo, 32000 - 3000, "saldo do fechamento − o lançamento novo");
    assert.equal(M.saldoEm, "2026-12-13");
    assert.deepEqual(M.lanc.map(l => l.id).sort(), ["l1", "l9"], "l1 (já no saldo do remoto) não conta duas vezes");
    assert.deepEqual(M.fixos, F.limpar(remoto13()).fixos);
    assert.equal(F.limpar(F.mesclar(M, remoto13())).saldo, M.saldo, "juntar de novo não desconta outra vez");
    assert.equal(F.limpar(F.mesclar(M, V)).saldo, M.saldo);
  }
});

// base sincronizada nos dois aparelhos, já no formato novo
const baseMud = () => {
  const S = F.limpar({ saldo: 100000, saldoEm: "2026-12-10", extra: 0, juros: 7, renda: [{ id: "r1", n: "Salário", v: 200000 }],
    fixos: [{ id: "alu", n: "Aluguel", v: 80000 }], verba: [{ id: "cg-lazer", n: "Lazer", modo: "valor", v: 10000 }],
    meses: { "2026-12": { rec: {}, pago: { alu: true }, val: {}, obs: { alu: "pago no pix" } } },
    extrato: [{ d: "2026-12-04", n: "Mercado da esquina", v: -5000, c: "outros" }],
    lanc: [{ id: "x", d: "2026-12-09", v: -2000, cat: "cg-lazer", obs: "", em: dia(9) }] });
  F.marcarTudo(S, dia(10)); return S;
};
const mexe = (S, agora, f) => { const foto = F.fotoMud(S); f(S); F.marcarMud(S, foto, agora); return S; };

test("saldo digitado à mão por último ganha; lançamento só do outro entra pela diferença; apagado só no outro sai", () => {
  // B digita o saldo do banco no dia 13 (e o app grava o ajuste ao sair do campo)
  const B = mexe(baseMud(), dia(13), S => { S.saldo = 70000; S.saldoEm = "2026-12-13"; });
  mexe(B, dia(13) + 1, S => { S.movs.push({ id: "aj", d: "2026-12-13", em: dia(13), v: -30000, t: "ajuste", txt: "Saldo corrigido à mão" }); });
  assert.equal(B.mud.saldo, dia(13), "o ajuste gravado depois não desmarca o saldo digitado");
  // A, mais recente no arquivo, lança um gasto e apaga "x" (devolve ao saldo), sem digitar saldo
  const A = mexe(baseMud(), dia(14), S => {
    S.lanc.push({ id: "a1", d: "2026-12-14", v: -3000, cat: "cg-lazer", obs: "", em: dia(14) }); S.saldo -= 3000;
    S.lanc = S.lanc.filter(l => l.id !== "x"); S.saldo += 2000; S.apagados.push("x");
  });
  assert.equal(A.mud.saldo, dia(10)); assert.ok(A.atualizado > B.atualizado);
  for (const M of [F.limpar(F.mesclar(A, B)), F.limpar(F.mesclar(B, A))]) {
    assert.equal(M.saldo, 70000 - 3000 + 2000, "saldo digitado em B + gasto só de A + o apagado só em A volta");
    assert.equal(M.saldoEm, "2026-12-13");
    assert.deepEqual(M.lanc.map(l => l.id), ["a1"]); assert.deepEqual(M.movs.map(m => m.id), ["aj"]); assert.ok(M.apagados.includes("x"));
    assert.equal(M.mud.saldo, dia(13));
    assert.equal(F.limpar(F.mesclar(M, A)).saldo, M.saldo, "juntar de novo não muda o saldo"); assert.equal(F.limpar(F.mesclar(M, B)).saldo, M.saldo);
  }
});

test("cada parte vem de quem mexeu nela por último: A muda despesas, B muda verba, os dois ficam", () => {
  const A = mexe(baseMud(), dia(11), S => { S.juros = 8; });
  mexe(A, dia(15), S => { S.fixos.push({ id: "luz", n: "Luz", v: 12000, on: true, nota: "", desde: "", tipo: "fixa", max: 0, venc: 25, ate: "", parc: 0, campo: "" }); S.meses["2026-12"].obs.alu = "pago em dinheiro"; S.meses["2026-12"].pago.luz = true; });
  const B = mexe(baseMud(), dia(12), S => { S.verba[0].v = 25000; S.juros = 9; S.meses["2026-12"].obs.alu = "pago no cartão"; S.extrato[0].c = "mercado"; });
  assert.ok(A.atualizado > B.atualizado, "A é o mais recente no arquivo inteiro");
  for (const M of [F.limpar(F.mesclar(A, B)), F.limpar(F.mesclar(B, A))]) {
    assert.deepEqual(M.fixos.map(f => f.id), ["alu", "luz"], "despesa nova de A");
    assert.equal(M.verba[0].v, 25000, "verba de B");
    assert.equal(M.juros, 9, "juros: B mexeu depois de A (dia 12 > dia 11), mesmo com A mais recente no arquivo");
    assert.equal(M.meses["2026-12"].obs.alu, "pago em dinheiro", "no mês, o que diverge fica com quem mexeu por último (A, dia 15)");
    assert.equal(M.meses["2026-12"].pago.luz, true); assert.equal(M.meses["2026-12"].pago.alu, true, "pagamentos marcados se somam");
    assert.equal(M.extrato.length, 1); assert.equal(M.extrato[0].c, "mercado", "categoria do extrato de B (só B mexeu no extrato)");
    assert.equal(M.mud.fixos, dia(15)); assert.equal(M.mud.verba, dia(12)); assert.equal(M.mud.juros, dia(12)); assert.equal(M.mud["*"], dia(15));
    assert.equal(M.saldo, 100000);
  }
});

test("marcarMud: marca só o que mudou; saldo só quando digitado; '*' = atualizado", () => {
  const S = baseMud(), cheio = k => F.MUD_CHAVES.filter(x => x !== k).every(x => S.mud[x] === dia(10));
  let foto = F.fotoMud(S);
  // nada mudou: só o "*" e o atualizado andam
  foto = F.marcarMud(S, foto, dia(11)); assert.ok(cheio(null)); assert.equal(S.mud["*"], dia(11)); assert.equal(S.atualizado, dia(11));
  // saldo digitado
  S.saldo = 90000; foto = F.marcarMud(S, foto, dia(12));
  assert.equal(S.mud.saldo, dia(12)); assert.ok(cheio("saldo")); assert.equal(S.mud["*"], S.atualizado);
  assert.deepEqual(foto, F.fotoMud(S), "devolve a foto nova");
  // só o dia do saldo mudou: conta como digitado também
  S.saldoEm = "2026-12-13"; foto = F.marcarMud(S, foto, dia(13)); assert.equal(S.mud.saldo, dia(13));
  // lançamento mexe no saldo pela diferença: não marca o saldo
  S.lanc.push({ id: "n1", d: "2026-12-14", v: -1000, cat: "", obs: "", em: dia(14) }); S.saldo -= 1000; S.saldoEm = "2026-12-14";
  foto = F.marcarMud(S, foto, dia(14)); assert.equal(S.mud.saldo, dia(13)); assert.equal(S.mud["*"], dia(14));
  // conta paga (movimento + mês): marca o mês, não o saldo
  S.movs.push({ id: "m1", d: "2026-12-15", em: dia(15), v: -12000, t: "conta", txt: "Luz paga" }); S.saldo -= 12000; S.meses["2026-12"].pago.luz = true;
  foto = F.marcarMud(S, foto, dia(15)); assert.equal(S.mud.saldo, dia(13)); assert.equal(S.mud.meses, dia(15));
  // só despesas
  S.fixos[0].v = 85000; foto = F.marcarMud(S, foto, dia(16)); assert.equal(S.mud.fixos, dia(16)); assert.equal(S.mud.verba, dia(10)); assert.equal(S.mud.cats, dia(10));
  // a trilha não é parte marcada (junta pelo mesclarTrilha), mas anda o "*"
  S.trilha.feitas.m1e1 = "2026-12-17"; F.marcarMud(S, foto, dia(17)); assert.equal(S.mud["*"], dia(17)); assert.equal(S.mud.fixos, dia(16));
  // arquivo de formato antigo (sem mud): o que não mudou fica no atualizado dele
  const V = F.limpar(velho07()), fV = F.fotoMud(V); V.cats = V.cats.slice(0, 3); F.marcarMud(V, fV, dia(14));
  assert.equal(V.mud.cats, dia(14)); assert.equal(V.mud.fixos, dia(5)); assert.equal(V.mud["*"], dia(14));
});

test("marcarTudo e limpar: tudo marcado agora; formato antigo vira tudo = atualizado; limpar de novo não muda nada", () => {
  const S = F.limpar(velho07()); F.marcarTudo(S, dia(16));
  assert.ok(F.MUD_CHAVES.every(k => S.mud[k] === dia(16))); assert.equal(S.mud["*"], dia(16)); assert.equal(S.atualizado, dia(16));
  // formato antigo sem mud
  const o = F.limpar(velho07());
  assert.deepEqual(Object.keys(o.mud).sort(), F.MUD_CHAVES.concat("*").sort());
  assert.ok(F.MUD_CHAVES.every(k => o.mud[k] === dia(5))); assert.equal(o.mud["*"], dia(5));
  assert.deepEqual(F.limpar({}).mud["*"], 0);
  // editado fora do app ("*" diferente do atualizado): tudo pelo menos no atualizado, sem perder o que já era mais novo
  const ext = F.limpar(Object.assign(velho07(), { mud: { "*": dia(1), fixos: dia(20), verba: "lixo", cats: -5, juros: NaN } }));
  assert.equal(ext.mud.fixos, dia(20)); assert.equal(ext.mud.verba, dia(5)); assert.equal(ext.mud.cats, dia(5)); assert.equal(ext.mud.juros, dia(5)); assert.equal(ext.mud["*"], dia(5));
  // formato novo: guarda como está
  const nv = cl(baseMud()); nv.mud.fixos = dia(12); nv.mud.saldo = dia(11);
  assert.deepEqual(F.limpar(nv).mud, nv.mud);
  // dentro do arquivo exportado
  assert.deepEqual(F.limpar({ tipo: "atlas-financeiro", dados: nv }).mud, nv.mud);
  // idempotente em todos os formatos (inclusive pelo JSON, como fica no localStorage)
  for (const x of [velho07(), remoto13(), remoto13({ "*": dia(11), saldo: dia(11) }), nv, S, F.limpar(F.mesclar(F.limpar(velho07()), remoto13()))]) {
    const a = F.limpar(x); assert.deepEqual(F.limpar(cl(a)), a); assert.deepEqual(F.limpar(a), a); assert.equal(a.mud["*"], a.atualizado);
  }
});

test("junção sem mud nos dois (formato antigo): continua como antes, o mais recente ganha e o saldo acerta pela diferença", () => {
  const a = F.limpar({ atualizado: 5, saldo: 100, extra: 1000, fixos: [{ id: "f1", n: "Velha", v: 100 }], verba: [{ id: "cg-lazer", n: "Lazer", modo: "valor", v: 1 }], extrato: [{ d: "2026-10-01", n: "a", v: -1, c: "x" }] });
  const b = F.limpar({ atualizado: 9, saldo: 500, extra: 2000, fixos: [{ id: "f2", n: "Nova", v: 200 }], verba: [], extrato: [{ d: "2026-10-01", n: "a", v: -1, c: "y" }] });
  for (const m of [F.mesclar(a, b), F.mesclar(b, a)]) {
    assert.equal(m.saldo, 500); assert.equal(m.extra, 2000); assert.deepEqual(m.fixos.map(f => f.id), ["f2"]); assert.deepEqual(m.verba, [], "lista vazia do mais recente fica vazia");
    assert.equal(m.extrato.length, 1); assert.equal(m.extrato[0].c, "y", "extrato: no que diverge, o mais recente");
    assert.equal(m.atualizado, 9); assert.ok(F.MUD_CHAVES.every(k => m.mud[k] === 9)); assert.equal(m.mud["*"], 9);
  }
  // lançamentos dos dois lados, sem mud (o atualizado mexido direto, como no app antigo)
  const A = base(), B = base();
  delete A.mud; delete B.mud;
  A.lanc.push({ id: "x", d: "2026-12-10", v: -3000, cat: "c1", obs: "", em: 1 }); A.saldo -= 3000; A.atualizado = 10;
  B.lanc.push({ id: "y", d: "2026-12-10", v: -2000, cat: "c3", obs: "", em: 2 }); B.saldo -= 2000; B.atualizado = 20;
  B.movs.push({ id: "m", d: "2026-12-10", em: 3, v: -80000, t: "conta", txt: "Aluguel paga" }); B.saldo -= 80000;
  assert.equal(F.limpar(F.mesclar(A, B)).saldo, 100000 - 3000 - 2000 - 80000);
  assert.equal(F.limpar(F.mesclar(B, A)).saldo, 100000 - 3000 - 2000 - 80000);
});

/* ---------- achados do guardião dos dados (17/12/2026) ---------- */
// aparelho velho sem o mês atual: só o mês passado, com valores velhos (formato novo, gravado no dia 5)
const r1 = { id: "r1", n: "Salário", v: 200000 }, aluF = { id: "alu", n: "Aluguel", v: 80000 };
const velhoSemMes = () => { const S = F.limpar({ saldo: 50000, saldoEm: "2026-12-05", renda: [r1], fixos: [aluF],
  meses: { "2026-11": { rec: { r1: "1.900,00" }, pago: { alu: true }, val: { alu: 75000 }, obs: { alu: "anotação velha" } } } });
  F.marcarTudo(S, dia(5)); return S; };
// remoto do fechamento: corrigiu o mês passado (que os dois têm) e já preencheu o mês atual
const remotoMeses = () => ({ atualizado: dia(13, 18), saldo: 32000, saldoEm: "2026-12-13", renda: [r1], fixos: [aluF],
  meses: { "2026-11": { rec: { r1: "2.000,00" }, pago: { alu: true }, val: { alu: 82000 }, obs: { alu: "corrigido no fechamento" } },
    "2026-12": { rec: { r1: "2.100,00" }, pago: {}, val: {}, obs: { alu: "vence dia 10" } } } });
const mesVazio = () => ({ rec: {}, pago: {}, val: {}, obs: {} }); // o que mesDe() da tela cria só de desenhar

test("guardião 17/12: o mês vazio que a tela cria só de desenhar não marca 'meses'; rec/val/obs do remoto sobrevivem à junção", () => {
  const remotos = [[remotoMeses(), "remoto sem mud"], [(() => { const R = F.limpar(remotoMeses()); F.marcarTudo(R, dia(13, 18)); return R; })(), "remoto com mud"]];
  for (const [R, tipo] of remotos) {
    const V = velhoSemMes(), foto = F.fotoMud(V);
    assert.equal(V.meses["2026-12"], undefined, "o aparelho velho não tem o mês atual");
    V.meses["2026-12"] = mesVazio(); // depois da foto, como paint() → mesDe(S.tab)
    assert.deepEqual(F.fotoMud(V), foto, "o mês vazio não muda a foto");
    V.trilha.feitas.m1e1 = "2026-12-14"; F.marcarMud(V, foto, dia(14)); // a lição chama changed()
    assert.equal(V.mud.meses, dia(5), tipo + ": a lição com o mês vazio criado não marca 'meses'");
    assert.equal(V.mud["*"], dia(14)); assert.ok(V.atualizado > R.atualizado, "o aparelho velho é o mais recente no arquivo");
    const Vs = F.limpar(cl(V)); // como volta do localStorage
    assert.deepEqual(Vs.meses["2026-12"], mesVazio(), "o mês vazio fica guardado (não é descartado)");
    for (const [M, ordem] of [[F.limpar(F.mesclar(Vs, R)), "(aparelho, remoto)"], [F.limpar(F.mesclar(R, Vs)), "(remoto, aparelho)"]]) {
      const msg = tipo + " " + ordem, nov = M.meses["2026-11"], dez = M.meses["2026-12"];
      assert.equal(nov.rec.r1, "2.000,00", msg + ": renda recebida do remoto no mês que os dois têm");
      assert.equal(nov.val.alu, 82000, msg + ": valor de verdade do remoto");
      assert.equal(nov.obs.alu, "corrigido no fechamento", msg + ": observação do remoto");
      assert.equal(nov.pago.alu, true, msg + ": pagamento marcado continua");
      assert.equal(dez.rec.r1, "2.100,00", msg + ": mês atual do remoto"); assert.equal(dez.obs.alu, "vence dia 10", msg);
      assert.equal(M.mud.meses, dia(13, 18), msg + ": 'meses' continua com o remoto");
      assert.deepEqual(M.trilha.feitas, { m1e1: "2026-12-14" }, msg + ": a lição do aparelho fica");
      assert.deepEqual(F.limpar(F.mesclar(M, Vs)), M, msg + ": juntar de novo com o aparelho não muda nada");
      assert.deepEqual(F.limpar(F.mesclar(M, R)), M, msg + ": juntar de novo com o remoto não muda nada");
    }
  }
});

test("guardião 17/12: mês com conteúdo de verdade continua marcando 'meses' (pago, rec, val, obs, e esvaziar um mês cheio)", () => {
  const casos = [["conta paga", m => { m["2026-12"].pago.alu = true; }], ["renda recebida", m => { m["2026-12"].rec.r1 = "2.000,00"; }],
    ["valor de verdade", m => { m["2026-12"].val.alu = 81000; }], ["voltou ao previsto (null)", m => { m["2026-12"].val.alu = null; }],
    ["observação", m => { m["2026-12"].obs.alu = "pix"; }], ["observação apagada (\"\")", m => { m["2026-12"].obs.alu = ""; }],
    ["renda digitada e apagada (\"\")", m => { m["2026-12"].rec.r1 = ""; }],
    ["esvaziar o mês passado (desmarcar a única conta etc.)", m => { m["2026-11"] = mesVazio(); }]];
  for (const [nome, f] of casos) {
    const V = velhoSemMes(), foto = F.fotoMud(V);
    V.meses["2026-12"] = mesVazio(); f(V.meses); F.marcarMud(V, foto, dia(14));
    assert.equal(V.mud.meses, dia(14), nome + ": marca 'meses'");
    assert.equal(V.mud.fixos, dia(5), nome + ": não marca outras partes"); assert.equal(V.mud.saldo, dia(5), nome);
  }
  // mês vazio criado e depois preenchido numa segunda gravação: a segunda marca
  const V = velhoSemMes(); let foto = F.fotoMud(V);
  V.meses["2026-12"] = mesVazio(); foto = F.marcarMud(V, foto, dia(14)); assert.equal(V.mud.meses, dia(5));
  V.meses["2026-12"].pago.alu = true; F.marcarMud(V, foto, dia(15)); assert.equal(V.mud.meses, dia(15));
});

test("guardião 17/12: lançamento corrigido em aparelhos diferentes: o valor na lista é o que está no saldo (de quem digitou o saldo)", () => {
  const soma = S => [...S.lanc, ...S.movs].reduce((a, x) => a + x.v, 0), baseDe = S => S.saldo - soma(S);
  const vx = S => (S.lanc.find(l => l.id === "x") || {}).v;
  const corrige = S => { S.lanc.find(l => l.id === "x").v = -5000; S.saldo -= 3000; }; // x: −R$ 20 → −R$ 50, o saldo acompanha
  const lancaA1 = S => { S.lanc.push({ id: "a1", d: "2026-12-14", v: -1000, cat: "cg-lazer", obs: "", em: dia(14) }); S.saldo -= 1000; };
  const confere = (A, B, esperado, msg) => {
    for (const [M, ordem] of [[F.limpar(F.mesclar(A, B)), "(A, B)"], [F.limpar(F.mesclar(B, A)), "(B, A)"]]) {
      const m = msg + " " + ordem;
      assert.equal(vx(M), esperado.x, m + ": valor de x na lista");
      assert.equal(M.saldo, esperado.saldo, m + ": saldo");
      assert.equal(baseDe(M), baseDe(B), m + ": saldo − lista = o mesmo de B (de onde vem o saldo), sem dinheiro sumindo nem contando duas vezes");
      assert.deepEqual(M.lanc.map(l => l.id).sort(), esperado.ids, m + ": lançamentos");
      assert.equal(M.mud.saldo, B.mud.saldo, m + ": saldo de B");
      assert.deepEqual(F.limpar(F.mesclar(M, A)), M, m + ": juntar de novo com A não muda nada");
      assert.deepEqual(F.limpar(F.mesclar(M, B)), M, m + ": juntar de novo com B não muda nada");
      assert.deepEqual(F.limpar(F.mesclar(A, M)), M, m + ": e na ordem trocada");
    }
  };
  // (a) A corrige x e lança a1 (o mais recente no arquivo); B digita o saldo do banco no dia 13 sem saber da correção
  {
    const A = mexe(baseMud(), dia(12), corrige); mexe(A, dia(14), lancaA1);
    const B = mexe(baseMud(), dia(13), S => { S.saldo = 70000; S.saldoEm = "2026-12-13"; });
    assert.equal(A.mud.saldo, dia(10), "a correção mexe no saldo pela diferença, não conta como digitado");
    assert.ok(A.atualizado > B.atualizado && B.mud.saldo > A.mud.saldo);
    confere(A, B, { x: -2000, saldo: 70000 - 1000, ids: ["a1", "x"] }, "correção no aparelho sem o saldo");
  }
  // (b) B corrige x e depois digita o saldo; A (mais recente) só lança a1 e ainda tem o x antigo
  {
    const B = mexe(baseMud(), dia(12), corrige); mexe(B, dia(13), S => { S.saldo = 90000; S.saldoEm = "2026-12-13"; });
    const A = mexe(baseMud(), dia(14), lancaA1);
    confere(A, B, { x: -5000, saldo: 90000 - 1000, ids: ["a1", "x"] }, "correção no aparelho do saldo");
  }
  // (c) B corrige x e digita o saldo; A (mais recente) apaga x: devolve o valor que está no saldo de B (R$ 50, não R$ 20)
  {
    const B = mexe(baseMud(), dia(12), corrige); mexe(B, dia(13), S => { S.saldo = 90000; S.saldoEm = "2026-12-13"; });
    const A = mexe(baseMud(), dia(14), S => { S.lanc = S.lanc.filter(l => l.id !== "x"); S.saldo += 2000; S.apagados.push("x"); });
    confere(A, B, { x: undefined, saldo: 90000 + 5000, ids: [] }, "corrigido num, apagado no outro");
    assert.ok(F.limpar(F.mesclar(A, B)).apagados.includes("x"), "o apagado continua apagado");
  }
  // (d) os dois corrigem x com valores diferentes; o saldo foi digitado em A: fica o valor de A
  {
    const A = mexe(baseMud(), dia(12), S => { S.lanc.find(l => l.id === "x").v = -3000; S.saldo -= 1000; });
    mexe(A, dia(13), S => { S.saldo = 60000; S.saldoEm = "2026-12-13"; });
    const B = mexe(baseMud(), dia(14), corrige);
    confere(B, A, { x: -3000, saldo: 60000, ids: ["x"] }, "duas correções");
  }
});

/* ---------- Livre até o próximo pagamento, dia de pagamento, próximas contas, caixinhas e conferir com o banco (18/12/2026) ----------
   Base: baseViavel (Salário no 5º dia útil = 07/12 e 08/01; Adiantamento no dia 20). Hoje = sexta, 18/12/2026. */
const H18 = "2026-12-18";
const comRec = (rec, extra) => baseViavel(Object.assign({ meses: { "2026-12": { rec, pago: { alu: true, laz: true } } } }, extra || {}));
const clone = x => JSON.parse(JSON.stringify(x));

test("proximoPagReal: pula o pagamento que já caiu (renda anotada no mês), ignora o extra, vira o ano; null sem campos", () => {
  const S = baseViavel();
  assert.deepEqual(F.proximoPagReal(S, H18), { d: "2026-12-20", n: "Adiantamento", campo: "ca", renda: "adi" });
  // o adiantamento do dia 20 caiu no dia 18 e foi anotado: o próximo é o salário do 5º dia útil de janeiro (1º/01 é feriado)
  assert.deepEqual(F.proximoPagReal(comRec({ sal: "2.000,00", adi: "1.000,00" }), H18), { d: "2027-01-08", n: "Salário", campo: "cs", renda: "sal" });
  // salário de dezembro anotado antes do dia 7 (caiu adiantado): no dia 05/12 o próximo já é o adiantamento
  assert.equal(F.proximoPagReal(S, "2026-12-05").d, "2026-12-20", "rec do salário já anotado em dezembro");
  assert.equal(F.proximoPagReal(comRec({}), "2026-12-05").d, "2026-12-07", "sem anotação, o salário do dia 7 é o próximo");
  // renda anotada vazia ("") não conta como recebida
  assert.equal(F.proximoPagReal(comRec({ sal: "2.000,00", adi: "  " }), H18).d, "2026-12-20");
  // o campo do Extra a receber (férias, 13º) não é o próximo pagamento, mesmo antes do dia 20
  const E = baseViavel({ extra: 50000, campos: baseViavel().campos.concat([{ id: "ce", n: "Férias", tipo: "dia", d: 19, renda: "extra" }]) });
  assert.equal(F.proximoPagReal(E, H18).d, "2026-12-20");
  // virada do ano: no dia 31/12 o próximo é 08/01/2027
  assert.equal(F.proximoPagReal(S, "2026-12-31").d, "2027-01-08");
  // sem campos, ou só campo sem renda ligada / só extra: null
  assert.equal(F.proximoPagReal(baseViavel({ campos: [] }), H18), null);
  assert.equal(F.proximoPagReal(baseViavel({ campos: [{ id: "x", n: "Sem renda", tipo: "dia", d: 20, renda: "" }, { id: "e", tipo: "dia", d: 25, renda: "extra" }] }), H18), null);
  assert.equal(F.proximoPagReal(F.limpar({}), H18), null, "estado vazio");
});

test("livreAte: livre = ponto mais baixo até a véspera do próximo pagamento; por dia; conta atrasada sai hoje, paga não sai; planejado no dia", () => {
  const L = F.livreAte(baseViavel(), H18);
  assert.equal(L.pag.d, "2026-12-20"); assert.equal(L.fim, "2026-12-19"); assert.equal(L.dias, 2);
  assert.equal(L.livre, 100000 - 15000, "Luz (venceu dia 15, não paga) sai hoje; Cartão (dia 25) fica depois do pagamento");
  assert.equal(L.porDia, 42500); assert.equal(L.contas, 15000); assert.equal(L.saldo, 100000); assert.ok(L.plan === 0 && L.caixa === 0, "sem planejado nem caixinha (−0 aceito: −soma de lista vazia)");
  assert.deepEqual(L.lista, [{ t: "conta", id: "luz", ym: "2026-12", n: "Luz", v: 15000, d: "2026-12-15", atrasada: true, tipo: "fixa" }]);
  // conta paga não sai
  const P = baseViavel({ meses: { "2026-12": { rec: { sal: "2.000,00" }, pago: { alu: true, laz: true, luz: true } } } });
  assert.equal(F.livreAte(P, H18).livre, 100000); assert.deepEqual(F.livreAte(P, H18).lista, []);
  // planejado sai no dia dele (dentro da janela); o de depois do pagamento fica fora
  const Q = baseViavel({ plan: [{ id: "p1", d: "2026-12-19", v: -5000, cat: "cg-outros", obs: "presente" }, { id: "p2", d: "2026-12-28", v: -7000, cat: "cg-outros" }] });
  const q = F.livreAte(Q, H18);
  assert.equal(q.livre, 100000 - 15000 - 5000); assert.equal(q.plan, 5000); assert.deepEqual(q.min, { d: "2026-12-19", s: 80000 });
  assert.deepEqual(q.lista.map(x => [x.t, x.id, x.ym, x.d, x.v, x.atrasada]), [["conta", "luz", "2026-12", "2026-12-15", 15000, true], ["plan", "p1", "2026-12", "2026-12-19", 5000, false]]);
  assert.equal(q.lista[1].n, "Outros · presente");
  // planejado atrasado: sai hoje e vem marcado
  const A = baseViavel({ plan: [{ id: "p0", d: "2026-12-16", v: -2000, cat: "cg-outros" }] });
  const a = F.livreAte(A, H18); assert.equal(a.livre, 100000 - 15000 - 2000); assert.equal(a.lista.find(x => x.id === "p0").atrasada, true);
  // livre negativo: por dia = 0, e avisa
  const N = F.livreAte(baseViavel({ saldo: 10000 }), H18);
  assert.equal(N.livre, -5000); assert.equal(N.porDia, 0); assert.equal(N.negativo, true); assert.equal(N.passaLimite, false);
  assert.equal(F.livreAte(baseViavel({ saldo: 15000 }), H18).porDia, 0, "livre exatamente zero");
  // por dia arredonda para baixo
  assert.equal(F.livreAte(baseViavel({ saldo: 15001 + 15000 }), H18).porDia, 7500);
});

test("livreAte: adiantamento já anotado vai até o salário de janeiro; caixinha que paga uma conta devolve no dia dela (limites)", () => {
  const S = comRec({ sal: "2.000,00", adi: "1.000,00" }, { saldo: 200000 });
  const L = F.livreAte(S, H18), laz7 = Math.round(30000 * 7 / 31);
  assert.equal(L.pag.d, "2027-01-08"); assert.equal(L.fim, "2027-01-07"); assert.equal(L.dias, 21);
  assert.equal(L.entra, 0, "o adiantamento já caiu: não entra de novo");
  assert.equal(L.livre, 200000 - 15000 - 50000 - 80000 - laz7, "Luz hoje, Cartão 25/12, Aluguel 05/01 e Lazer de janeiro espalhado");
  assert.equal(L.porDia, Math.floor(L.livre / 21));
  assert.deepEqual(L.lista.map(x => [x.id, x.ym, x.d]), [["luz", "2026-12", "2026-12-15"], ["car", "2026-12", "2026-12-25"], ["alu", "2027-01", "2027-01-05"], ["laz", "2027-01", ""]],
    "contas em ordem; conta sem dia com d vazio e no fim");
  assert.equal(L.lista.find(x => x.id === "laz").atrasada, false);
  // caixinha que paga o Cartão: volta no dia 25/12
  const C = clone(S); C.caixas = [{ id: "cx1", n: "Cartão", paga: "car", ini: 20000 }];
  const c = F.livreAte(C, H18);
  assert.equal(c.caixa, 20000); assert.equal(c.livre, L.livre + 20000);
  const ev = F.saldoAte(C, H18, H18, c.pag).dias.find(x => x.d === "2026-12-25").ev.find(e => e.t === "caixa");
  assert.deepEqual([ev.v, ev.id, ev.ym], [20000, "cx1", "2026-12"]);
  // no máximo o valor da conta
  C.caixas[0].ini = 70000; assert.equal(F.livreAte(C, H18).caixa, 50000, "caixinha maior que a conta devolve só a conta");
  // no máximo o saldo da caixinha (ini + guardado − resgatado)
  C.caixas[0].ini = 0; C.movs = [{ id: "g1", d: "2026-12-17", em: 1, v: -12000, t: "caixa", txt: "Guardado", cx: "cx1" }, { id: "g2", d: "2026-12-17", em: 2, v: 2000, t: "caixa", txt: "Resgatado", cx: "cx1" }];
  assert.equal(F.livreAte(C, H18).caixa, 10000);
  // caixinha sem destino não conta
  const D = clone(S); D.caixas = [{ id: "cx2", n: "Reserva", paga: "", ini: 90000 }];
  assert.equal(F.livreAte(D, H18).caixa, 0); assert.equal(F.livreAte(D, H18).livre, L.livre);
  // conta já paga: a caixinha não devolve nada
  const E = clone(C); E.caixas[0].ini = 20000; E.movs = []; E.meses["2026-12"].pago.car = true;
  assert.equal(F.livreAte(E, H18).caixa, 0);
  // duas caixinhas para a mesma conta: somam, até o valor da conta
  const G = clone(S); G.caixas = [{ id: "a", n: "A", paga: "car", ini: 30000 }, { id: "b", n: "B", paga: "car", ini: 30000 }];
  assert.equal(F.livreAte(G, H18).caixa, 50000);
});

test("livreAte (comentário da lógica): o dia a dia não é descontado do livre", () => {
  // logica.js: "O dia a dia não é descontado: o Livre é o dinheiro do dia a dia, e o 'por dia' mostra o ritmo."
  const sem = F.livreAte(baseViavel(), H18), com = F.livreAte(baseViavel({ dia: 31000 }), H18);
  assert.equal(com.livre, sem.livre, "com dia a dia de R$ 310/mês o livre deveria ser o mesmo (hoje sai " + (sem.livre - com.livre) + " centavos)");
  assert.equal(com.contas, sem.contas, "o dia a dia não deveria entrar em 'contas'");
});

test("livreAte: caixinha que paga uma conta sem dia não devolve mais do que sai dessa conta até o pagamento", () => {
  // conta sem dia de R$ 140 em dezembro: de 18 a 31 são 14 dias, só 2 (R$ 20) caem até a véspera do dia 20
  const T = baseViavel({ fixos: [{ id: "sd", n: "Farmácia", v: 14000, venc: 0 }], meses: {} });
  const sem = F.livreAte(T, H18);
  assert.equal(sem.livre, 100000 - 2000);
  const C = clone(T); C.caixas = [{ id: "cx", n: "Farmácia", paga: "sd", ini: 14000 }];
  const com = F.livreAte(C, H18);
  assert.ok(com.livre <= C.saldo, "com a caixinha cobrindo a conta, o livre deveria ser no máximo o saldo (R$ 1.000), veio " + com.livre);
  assert.equal(com.caixa, 2000, "a caixinha deveria devolver só os R$ 20 da conta que caem na janela, devolveu " + com.caixa);
});

test("saldoAte: 4º parâmetro pag (dado de fora) define o fim; sem ele continua igual", () => {
  const S = comRec({ sal: "2.000,00", adi: "1.000,00" });
  assert.equal(F.saldoAte(S, H18).fim, "2026-12-19", "sem o 4º parâmetro: o próximo campo depois de hoje, como antes");
  assert.equal(F.saldoAte(S, H18).pag.d, "2026-12-20");
  const j = F.saldoAte(S, H18, H18, F.proximoPagReal(S, H18));
  assert.equal(j.fim, "2027-01-07"); assert.equal(j.pag.d, "2027-01-08");
  assert.equal(F.saldoAte(S, H18, H18, null).fim, "2026-12-31", "pag null = até o fim do mês");
  assert.equal(F.saldoAte(S, H18, H18, null).pag, null);
  assert.deepEqual(F.saldoAte(baseViavel(), H18, H18, undefined), F.saldoAte(baseViavel(), H18), "undefined = calcular como antes");
  // eventos de conta e planejado levam id e mês (para a tela agir); "Dá para gastar?" (__teste) não leva
  const P = baseViavel({ plan: [{ id: "p1", d: "2026-12-19", v: -5000, cat: "cg-outros" }, { id: "__teste", d: "2026-12-19", v: -100, cat: "" }] });
  const evs = [].concat(...F.saldoAte(P, H18).dias.map(x => x.ev));
  assert.deepEqual(evs.filter(e => e.t === "conta").map(e => [e.id, e.ym]), [["luz", "2026-12"]]);
  assert.deepEqual(evs.filter(e => e.t === "plan").map(e => [e.id, e.ym]), [["p1", "2026-12"]]);
  assert.equal(evs.find(e => e.t === "teste").id, undefined);
});

test("pagamentosPendentes: campo deste mês com dia chegado e renda sem anotação; extra só com valor", () => {
  assert.deepEqual(F.pagamentosPendentes(baseViavel(), H18), [], "salário anotado; adiantamento (dia 20) ainda não chegou");
  assert.deepEqual(F.pagamentosPendentes(comRec({}), H18), [{ campo: "cs", renda: "sal", n: "Salário", d: "2026-12-07", previsto: 200000 }]);
  // no dia 20, os dois (em ordem de dia); o próprio dia conta
  assert.deepEqual(F.pagamentosPendentes(comRec({}), "2026-12-20").map(p => [p.campo, p.d, p.previsto]), [["cs", "2026-12-07", 200000], ["ca", "2026-12-20", 100000]]);
  assert.deepEqual(F.pagamentosPendentes(comRec({ sal: "2.000,00", adi: "980,00" }), "2026-12-20"), [], "anotado (mesmo com outro valor) não aparece");
  // renda com valor zero ou campo sem renda não aparece
  const Z = baseViavel({ renda: [{ id: "sal", n: "Salário", v: 0 }, { id: "adi", n: "Adiantamento", v: 100000 }], meses: {} });
  assert.deepEqual(F.pagamentosPendentes(Z, "2026-12-20").map(p => p.renda), ["adi"]);
  // extra no dia dele: só com Extra a receber > 0
  const campos = baseViavel().campos.concat([{ id: "ce", n: "Férias", tipo: "dia", d: 10, renda: "extra" }]);
  assert.deepEqual(F.pagamentosPendentes(baseViavel({ campos }), H18), [], "extra zerado não aparece");
  assert.deepEqual(F.pagamentosPendentes(baseViavel({ campos, extra: 50000 }), H18), [{ campo: "ce", renda: "extra", n: "Férias", d: "2026-12-10", previsto: 50000 }]);
  assert.deepEqual(F.pagamentosPendentes(baseViavel({ campos, extra: 50000 }), "2026-12-09"), [], "extra antes do dia dele não aparece");
  // mês novo: o que ficou sem anotar em dezembro não aparece em janeiro antes do dia do campo
  assert.deepEqual(F.pagamentosPendentes(comRec({}), "2027-01-07"), [], "08/01 ainda não chegou");
  assert.equal(F.pagamentosPendentes(comRec({}), "2027-01-08")[0].d, "2027-01-08");
  assert.deepEqual(F.pagamentosPendentes(F.limpar({}), H18), []);
});

test("registrarRenda e voltarRenda: anota no mês, soma só a diferença no saldo, fixa o valor; o extra zera; desfazer volta tudo", () => {
  const S = comRec({ sal: "2.000,00" }), antes = clone(S);
  const v1 = F.registrarRenda(S, H18, "adi", 61333, false);
  assert.equal(S.meses["2026-12"].rec.adi, "613,33"); assert.equal(S.saldo, 100000 + 61333); assert.equal(S.saldoEm, H18);
  assert.equal(S.movs.length, 1); assert.deepEqual([S.movs[0].t, S.movs[0].v, S.movs[0].d], ["renda", 61333, H18]);
  assert.equal(S.renda.find(r => r.id === "adi").v, 100000, "sem fixar, o valor da renda não muda");
  assert.equal(F.proximoPagReal(S, H18).d, "2027-01-08", "o adiantamento anotado sai do próximo pagamento");
  assert.deepEqual(F.pagamentosPendentes(S, "2026-12-20"), [], "e da lista de pagamentos pendentes");
  // registrar de novo com outro valor soma só a diferença; fixar muda a renda
  const v2 = F.registrarRenda(S, H18, "adi", 70000, true);
  assert.equal(S.meses["2026-12"].rec.adi, "700,00"); assert.equal(S.saldo, 100000 + 70000); assert.equal(S.movs.length, 2); assert.equal(S.movs[1].v, 70000 - 61333);
  assert.equal(S.renda.find(r => r.id === "adi").v, 70000);
  // corrigir para menos tira a diferença
  const v3 = F.registrarRenda(S, H18, "adi", 65000, false); assert.equal(S.saldo, 165000); assert.equal(S.movs[2].v, -5000);
  // mesmo valor: nenhum movimento
  const v4 = F.registrarRenda(S, H18, "adi", 65000, false); assert.equal(v4.mov, null); assert.equal(S.movs.length, 3);
  // desfazer em ordem inversa volta ao estado de cada passo
  F.voltarRenda(S, v4); F.voltarRenda(S, v3);
  assert.equal(S.saldo, 170000); assert.equal(S.meses["2026-12"].rec.adi, "700,00");
  F.voltarRenda(S, v2);
  assert.equal(S.saldo, 161333); assert.equal(S.meses["2026-12"].rec.adi, "613,33"); assert.equal(S.renda.find(r => r.id === "adi").v, 100000, "fixar desfeito");
  F.voltarRenda(S, v1);
  assert.equal(S.saldo, antes.saldo); assert.equal(S.meses["2026-12"].rec.adi, "", "a anotação fica vazia (gravada, para a junção não trazer de volta)");
  assert.deepEqual(S.movs, []); assert.equal(S.apagados.length, 3, "os movimentos desfeitos vão para apagados (a junção não traz de volta)");
  const mesesVazio = clone(antes.meses); mesesVazio["2026-12"].rec.adi = "";
  assert.deepEqual(S.meses, mesesVazio, "o resto dos meses fica igual"); assert.deepEqual(S.renda, antes.renda);
  assert.equal(F.limpar(S).meses["2026-12"].rec.adi, "", "o vazio sobrevive ao limpar");
  // renda que não existe: nada muda
  assert.equal(F.registrarRenda(S, H18, "nao-existe", 1000), null); assert.equal(S.saldo, antes.saldo);
  // mês sem nada anotado ainda: cria o mês
  const M = baseViavel({ meses: {} }); F.registrarRenda(M, H18, "sal", 200000);
  assert.deepEqual(M.meses["2026-12"].rec, { sal: "2.000,00" }); assert.equal(M.saldo, 300000);
  // extra: zera o Extra a receber e soma no saldo
  const E = baseViavel({ extra: 50000 }), ve = F.registrarRenda(E, H18, "extra", 48000);
  assert.equal(E.extra, 0); assert.equal(E.saldo, 148000); assert.equal(E.movs[0].t, "renda"); assert.equal(E.saldoEm, H18);
  F.voltarRenda(E, ve); assert.equal(E.extra, 50000); assert.equal(E.saldo, 100000); assert.deepEqual(E.movs, []); assert.ok(E.apagados.includes(ve.mov));
  F.voltarRenda(E, null); assert.equal(E.saldo, 100000, "voltar com nada não quebra");
});

test("pularNoMes, mudarValorMes, adiarConta e voltarConta", () => {
  const S = comRec({ sal: "2.000,00", adi: "1.000,00" }, { saldo: 200000 });
  const L0 = F.livreAte(S, H18), antes = clone(S);
  /* desde 19/12/2026 o voltar grava o vazio (val null, obs "") em vez de apagar a chave: a junção não traz o valor de volta */
  const comVazio = (meses, pares) => { const x = clone(meses); pares.forEach(([ym, id]) => { const m = x[ym] = x[ym] || { rec: {}, pago: {}, val: {}, obs: {} }; m.val[id] = null; m.obs[id] = ""; }); return x; };
  const E1 = comVazio(antes.meses, [["2026-12", "car"]]), E2 = comVazio(E1, [["2027-01", "alu"]]), E3 = comVazio(E2, [["2027-01", "laz"]]);
  // pular: valor 0 e observação; some do livre e da lista
  const a1 = F.pularNoMes(S, "2026-12", "car");
  assert.equal(S.meses["2026-12"].val.car, 0); assert.equal(S.meses["2026-12"].obs.car, "Não vai ter este mês");
  const L1 = F.livreAte(S, H18);
  assert.equal(L1.livre, L0.livre + 50000); assert.ok(!L1.lista.some(x => x.id === "car"));
  assert.ok(!F.contasAte(S, H18, L1.fim).some(x => x.id === "car"));
  assert.equal(S.meses["2026-12"].pago.alu, true, "o resto do mês fica");
  F.voltarConta(S, a1); assert.deepEqual(S.meses, E1); assert.deepEqual(S.fixos, antes.fixos);
  assert.equal(F.livreAte(S, H18).livre, L0.livre, "com o vazio, o Livre volta ao de antes");
  // pular num mês que ainda não existia: voltar deixa o mês só com o vazio daquela conta
  const a2 = F.pularNoMes(S, "2027-01", "alu"); assert.equal(S.meses["2027-01"].val.alu, 0);
  assert.ok(!F.livreAte(S, H18).lista.some(x => x.id === "alu"));
  F.voltarConta(S, a2); assert.deepEqual(S.meses["2027-01"], { rec: {}, pago: {}, val: { alu: null }, obs: { alu: "" } }); assert.deepEqual(S.meses, E2);
  assert.ok(F.livreAte(S, H18).lista.some(x => x.id === "alu") === F.livreAte(antes, H18).lista.some(x => x.id === "alu"), "a conta volta como antes");
  // mudar o valor do mês (barbeiro mais caro, conta menor); negativo vira 0
  const a3 = F.mudarValorMes(S, "2026-12", "car", 42000);
  assert.equal(S.meses["2026-12"].val.car, 42000); assert.equal(F.livreAte(S, H18).livre, L0.livre + 8000);
  assert.equal(F.livreAte(S, H18).lista.find(x => x.id === "car").v, 42000);
  F.voltarConta(S, a3); assert.deepEqual(S.meses, E2); assert.equal(F.livreAte(S, H18).livre, L0.livre);
  const a4 = F.mudarValorMes(S, "2026-12", "car", -10); assert.equal(S.meses["2026-12"].val.car, 0); F.voltarConta(S, a4);
  // adiar uma única: muda de mês
  const U = baseViavel({ fixos: baseViavel().fixos.concat([{ id: "u1", n: "Dentista", v: 12000, tipo: "unica", desde: "2026-12", venc: 22, campo: "ca" }]) }), uAntes = clone(U);
  const a5 = F.adiarConta(U, "2026-12", "u1");
  assert.equal(U.fixos.find(f => f.id === "u1").desde, "2027-01"); assert.equal(U.fixos.length, uAntes.fixos.length, "não cria outra");
  assert.ok(!F.fixosDoMes(U, "2026-12").some(f => f.id === "u1")); assert.ok(F.fixosDoMes(U, "2027-01").some(f => f.id === "u1"));
  F.voltarConta(U, a5); assert.deepEqual(U.fixos, uAntes.fixos); assert.deepEqual(U.meses, comVazio(uAntes.meses, [["2026-12", "u1"]]));
  // adiar uma fixa: zera este mês e cria uma única no mês seguinte com o valor
  const a6 = F.adiarConta(S, "2026-12", "car");
  assert.equal(S.meses["2026-12"].val.car, 0); assert.equal(S.meses["2026-12"].obs.car, "Passou para janeiro/2027");
  const nova = S.fixos[S.fixos.length - 1];
  assert.equal(S.fixos.length, antes.fixos.length + 1);
  assert.deepEqual([nova.tipo, nova.desde, nova.v, nova.venc, nova.campo, nova.on, nova.n], ["unica", "2027-01", 50000, 25, "ca", true, "Cartão (de dez)"]);
  assert.notEqual(nova.id, "car");
  const jan = F.fixosDoMes(S, "2027-01").filter(f => f.id === "car" || f.id === nova.id);
  assert.equal(jan.length, 2, "em janeiro aparecem o Cartão de janeiro e o que passou de dezembro");
  assert.ok(!F.fixosDoMes(S, "2027-02").some(f => f.id === nova.id), "a única não volta em fevereiro");
  assert.equal(F.livreAte(S, H18).livre, L0.livre + 50000, "dezembro fica sem o Cartão (o de janeiro vence dia 25, depois do salário)");
  assert.deepEqual(F.limpar(S).fixos, S.fixos, "a única criada sobrevive ao limpar");
  F.voltarConta(S, a6);
  assert.deepEqual(S.meses, E2, "voltar restaura o valor e a observação da conta"); assert.deepEqual(S.fixos, antes.fixos, "e a lista de despesas (a única criada sai)");
  // variável adia pelo máximo; conta que não existe: null
  const a7 = F.adiarConta(S, "2027-01", "laz"); assert.equal(S.fixos[S.fixos.length - 1].v, 30000); assert.equal(S.fixos[S.fixos.length - 1].desde, "2027-02");
  F.voltarConta(S, a7); assert.deepEqual(S.fixos, antes.fixos); assert.deepEqual(S.meses, E3);
  assert.equal(F.adiarConta(S, "2026-12", "nao-existe"), null);
  // pular uma conta já pulada e adiar: não cria única de R$ 0
  const a8 = F.pularNoMes(S, "2026-12", "car"), n0 = S.fixos.length; F.adiarConta(S, "2026-12", "car"); assert.equal(S.fixos.length, n0);
  F.voltarConta(S, a8); assert.deepEqual(S.meses, E3); assert.deepEqual(S.fixos, antes.fixos);
});

test("caixinhas: guardar tira do saldo, tirar devolve (até o saldo dela), desfazer acerta; histórico mostra, resumo não conta; previsão soma", () => {
  const S = baseViavel({ meses: { "2026-12": { rec: { sal: "2.000,00", adi: "1.000,00" }, pago: { alu: true, laz: true, luz: true, car: true } } } });
  const c0 = F.calcular(S, "2026-12");
  const c = F.novaCaixa(S, "Férias de janeiro", "", 30000);
  assert.deepEqual([c.n, c.paga, c.ini], ["Férias de janeiro", "", 30000]); assert.ok(c.id); assert.equal(S.caixas.length, 1);
  assert.equal(F.caixaSaldo(S, c), 30000); assert.equal(F.totalCaixas(S), 30000);
  assert.equal(F.novaCaixa(S, "", "car", -5).ini, 0, "ini negativo vira 0"); assert.equal(S.caixas[1].n, "Caixinha"); S.caixas.pop();
  // guardar
  const g = F.guardarCaixa(S, H18, c.id, 10000);
  assert.deepEqual([g.t, g.v, g.cx, g.d], ["caixa", -10000, c.id, H18]); assert.equal(S.saldo, 90000); assert.equal(S.saldoEm, H18);
  assert.equal(F.caixaSaldo(S, c), 40000); assert.equal(F.totalCaixas(S), 40000);
  assert.equal(F.guardarCaixa(S, H18, c.id, 0), null); assert.equal(F.guardarCaixa(S, H18, "nao-existe", 100), null); assert.equal(S.saldo, 90000);
  // previsão: caixinha entra no fim (sem caixinhas, igual a antes); guardar não muda o fim (sai do saldo, entra na caixinha)
  const c1 = F.calcular(S, "2026-12");
  assert.equal(c1.pior, c0.pior + 30000, "R$ 300 de antes + R$ 100 guardados − R$ 100 do saldo"); assert.equal(c1.melhor, c0.melhor + 30000);
  assert.deepEqual(c1.P.fin, c0.P.fin.map(v => v + 30000)); assert.deepEqual(c1.P.acc, c0.P.acc.map(v => v - 10000));
  // histórico mostra a linha; resumo do mês não conta como entrou nem saiu
  const h = F.historico(S); assert.equal(h.itens[0].tipo, "caixa"); assert.equal(h.itens[0].saldo, 90000);
  S.lanc.push({ id: "l1", d: H18, v: -2500, cat: "cg-outros", obs: "", em: 1 }); S.saldo -= 2500;
  const r = F.resumoHist(F.historico(S).itens, "2026-12");
  assert.equal(r.saiu, 2500); assert.equal(r.entrou, 0); assert.equal(r.n, 1); assert.deepEqual(r.cats, [{ n: "Outros", v: 2500 }]);
  // tirar: devolve, no máximo o saldo da caixinha
  const t = F.tirarCaixa(S, H18, c.id, 100000);
  assert.equal(t.v, 40000); assert.equal(t.t, "caixa"); assert.equal(S.saldo, 87500 + 40000); assert.equal(F.caixaSaldo(S, c), 0);
  assert.equal(F.tirarCaixa(S, H18, c.id, 100), null, "caixinha vazia"); assert.equal(F.tirarCaixa(S, H18, "nao-existe", 100), null);
  assert.equal(F.resumoHist(F.historico(S).itens, "2026-12").entrou, 0, "resgate não é receita");
  // desfazer: tira o movimento, acerta o saldo e guarda o id em apagados
  assert.equal(F.desfazerMov(S, t.id), true); assert.equal(S.saldo, 87500); assert.equal(F.caixaSaldo(S, c), 40000); assert.ok(S.apagados.includes(t.id));
  assert.equal(F.desfazerMov(S, g.id), true); assert.equal(S.saldo, 97500); assert.equal(F.caixaSaldo(S, c), 30000);
  assert.equal(F.desfazerMov(S, "l1"), true, "também desfaz lançamento"); assert.equal(S.saldo, 100000); assert.deepEqual(S.lanc, []);
  assert.equal(F.desfazerMov(S, "nao-existe"), false); assert.equal(S.saldo, 100000);
  // várias caixinhas somam
  F.novaCaixa(S, "Reserva", "", 5000); assert.equal(F.totalCaixas(S), 35000);
  assert.equal(F.totalCaixas(F.limpar({})), 0); assert.equal(F.caixaSaldo(S, null), 0);
  // estado sem caixinhas (formato antigo): previsão igual a antes
  const V = clone(baseViavel()); delete V.caixas;
  assert.deepEqual(F.calcular(V, "2026-12"), F.calcular(baseViavel(), "2026-12"));
});

test("conferir com o banco: a diferença vira lançamentos nas categorias (até a diferença), o resto vira ajuste; voltar desfaz", () => {
  const S = baseViavel({ saldoEm: "2026-12-15" }), antes = clone(S);
  // banco R$ 80 a menos; partes somam mais que a diferença: a segunda é cortada
  const v1 = F.aplicarConferencia(S, H18, 92000, [{ cat: "cg-alim", v: 5000 }, { cat: "cg-transp", v: 10000 }, { cat: "cg-lazer", v: 1000 }]);
  assert.equal(S.saldo, 92000); assert.equal(S.saldoEm, H18);
  assert.deepEqual(S.lanc.map(l => [l.cat, l.v, l.d, l.obs]), [["cg-alim", -5000, H18, "Conferido com o banco"], ["cg-transp", -3000, H18, "Conferido com o banco"]]);
  assert.deepEqual(S.movs, [], "sem resto, sem ajuste"); assert.equal(v1.ids.length, 2);
  F.voltarConferencia(S, v1);
  assert.equal(S.saldo, 100000); assert.equal(S.saldoEm, "2026-12-15"); assert.deepEqual(S.lanc, []); assert.deepEqual(S.apagados.slice().sort(), v1.ids.slice().sort());
  // partes menores que a diferença: o resto vira ajuste; parte sem categoria ou zero é ignorada
  const v2 = F.aplicarConferencia(S, H18, 92000, [{ cat: "cg-alim", v: 3000 }, { cat: "", v: 2000 }, { cat: "cg-merc", v: 0 }]);
  assert.deepEqual(S.lanc.map(l => [l.cat, l.v]), [["cg-alim", -3000]]);
  assert.deepEqual(S.movs.map(m => [m.t, m.v, m.txt]), [["ajuste", -5000, "Conferido com o banco"]]);
  assert.equal(S.saldo, 92000); assert.equal(F.historico(S).inicio.saldo, 100000, "o histórico bate: começa no saldo de antes");
  F.voltarConferencia(S, v2); assert.equal(S.saldo, 100000); assert.deepEqual(S.movs, []); assert.deepEqual(S.lanc, []);
  // banco a mais: lançamento positivo; sem partes: tudo ajuste positivo
  const v3 = F.aplicarConferencia(S, H18, 105000, [{ cat: "cr-outros", v: 3000 }]);
  assert.deepEqual(S.lanc.map(l => [l.cat, l.v]), [["cr-outros", 3000]]); assert.deepEqual(S.movs.map(m => [m.t, m.v]), [["ajuste", 2000]]); assert.equal(S.saldo, 105000);
  F.voltarConferencia(S, v3);
  const v4 = F.aplicarConferencia(S, H18, 101000); assert.deepEqual(S.movs.map(m => m.v), [1000]); assert.deepEqual(S.lanc, []);
  F.voltarConferencia(S, v4);
  // bateu: nada criado
  const v5 = F.aplicarConferencia(S, H18, 100000, [{ cat: "cg-alim", v: 500 }]);
  assert.deepEqual(v5.ids, []); assert.deepEqual(S.lanc, []); assert.deepEqual(S.movs, []); assert.equal(S.saldoEm, H18, "conferido hoje");
  F.voltarConferencia(S, v5); F.voltarConferencia(S, null);
  assert.equal(S.saldo, antes.saldo); assert.equal(S.saldoEm, antes.saldoEm); assert.deepEqual(S.lanc, antes.lanc); assert.deepEqual(S.movs, antes.movs);
  // o voltado não volta pela junção (ids em apagados)
  const M = F.limpar(F.mesclar(F.limpar(S), F.limpar(S))); assert.deepEqual(M.lanc, []);
});

test("marcarChave: saldo conferido conta como digitado, mesmo com lançamentos junto", () => {
  const S = baseMud(), foto = F.fotoMud(S);
  F.aplicarConferencia(S, "2026-12-14", 90000, [{ cat: "cg-lazer", v: 4000 }]);
  F.marcarMud(S, foto, dia(14));
  assert.equal(S.mud.saldo, dia(10), "marcarMud sozinho não marca o saldo (mudou junto com lançamentos)");
  const outras = clone(S.mud);
  F.marcarChave(S, "saldo");
  assert.equal(S.mud.saldo, dia(14)); assert.equal(S.mud.saldo, S.atualizado); assert.equal(S.mud["*"], S.atualizado);
  F.MUD_CHAVES.filter(k => k !== "saldo").forEach(k => assert.equal(S.mud[k], outras[k], k + " não muda"));
  // na junção, o saldo conferido ganha de um aparelho que só lançou depois, e o lançamento dele entra pela diferença
  const B = mexe(baseMud(), dia(15), X => { X.lanc.push({ id: "b1", d: "2026-12-15", v: -1000, cat: "cg-lazer", obs: "", em: dia(15) }); X.saldo -= 1000; });
  for (const M of [F.limpar(F.mesclar(S, B)), F.limpar(F.mesclar(B, S))]) {
    assert.equal(M.saldo, 90000 - 1000); assert.equal(M.saldoEm, "2026-12-14"); assert.equal(M.lanc.length, 3);
  }
});

test("gastoCats: verba do mês de hoje (cenário deste mês), gasto lançado no mês, planejado até o mês, falta e passou", () => {
  const S = F.limpar({ cen: "previsto", renda: [{ id: "r", n: "Salário", v: 300000 }],
    fixos: [{ id: "alu", n: "Aluguel", v: 100000 }, { id: "nova", n: "Curso", v: 50000, desde: "2027-01" }],
    cats: [{ id: "cg-lazer", n: "Lazer", tipo: "gasto" }, { id: "cg-merc", n: "Mercado", tipo: "gasto" }, { id: "cg-inv", n: "Investir", tipo: "gasto" }, { id: "cg-outros", n: "Outros", tipo: "gasto" }],
    verba: [{ id: "cg-lazer", modo: "valor", v: 20000 }, { id: "cg-merc", modo: "valor", v: 40000 }, { id: "cg-inv", modo: "pct", v: 10 }],
    lanc: [{ id: "a", d: "2026-12-02", v: -5000, cat: "cg-lazer" }, { id: "b", d: "2026-11-30", v: -9999, cat: "cg-lazer" }, { id: "c", d: "2026-12-10", v: -45000, cat: "cg-merc" },
      { id: "d", d: "2026-12-11", v: 1000, cat: "cg-merc" }, { id: "e", d: "2026-12-12", v: -7000, cat: "cg-outros" }],
    plan: [{ id: "p", d: "2026-12-27", v: -3000, cat: "cg-lazer" }, { id: "q", d: "2026-11-28", v: -1000, cat: "cg-lazer" }, { id: "r", d: "2027-01-03", v: -8000, cat: "cg-lazer" }] });
  const g = F.gastoCats(S, H18), [laz, merc, inv] = g.itens;
  assert.deepEqual(laz, { id: "cg-lazer", n: "Lazer", verba: 20000, gasto: 5000, ext: 0, plan: 4000, falta: 11000, passou: 0 }, "lançado de novembro fica fora; planejado atrasado conta, o de janeiro não");
  assert.deepEqual([merc.gasto, merc.plan, merc.falta, merc.passou], [44000, 0, 0, 4000], "receita na categoria desconta o gasto");
  // % pelo cenário de dezembro (sem o Curso que começa em janeiro)
  const livreDez = F.cenario(S, S.cen, "2026-12").livre;
  assert.equal(livreDez, 200000); assert.notEqual(F.cenario(S, S.cen, "2027-01").livre, livreDez);
  assert.equal(inv.verba, 20000); assert.equal(inv.falta, 20000);
  assert.equal(g.somaFalta, 11000 + 0 + 20000);
  // categoria de gasto sem verba, mas com gasto no mês: aparece no fim, sem limite (semVerba), e não muda somaFalta
  assert.equal(g.itens.length, 4, "as 3 com verba + Outros (sem verba, com gasto)");
  assert.deepEqual(g.itens[3], { id: "cg-outros", n: "Outros", verba: 0, gasto: 7000, ext: 0, plan: 0, falta: 0, passou: 0, semVerba: true });
  assert.ok(g.itens.slice(0, 3).every(i => !("semVerba" in i)), "as com verba não levam semVerba");
  { const v = F.gastoCats(F.limpar({}), H18); assert.deepEqual(v.itens, []); assert.equal(v.somaFalta, 0); assert.equal(v.extAte, ""); }
  // virada do mês: em 01/01 só contam os lançamentos de janeiro (os planejados de dezembro ainda abertos contam como atrasados)
  const j = F.gastoCats(S, "2027-01-01").itens[0];
  assert.deepEqual([j.gasto, j.plan], [0, 3000 + 1000 + 8000]);
});

test("gastoCats: categoria sem verba entra só com gasto ou planejado no mês; receita nunca entra; somaFalta não muda", () => {
  const base = {
    cen: "previsto", renda: [{ id: "r", n: "Salário", v: 300000 }], fixos: [{ id: "alu", n: "Aluguel", v: 100000 }],
    cats: [{ id: "cg-lazer", n: "Lazer", tipo: "gasto" }, { id: "cg-transp", n: "Transporte", tipo: "gasto" }, { id: "cg-farm", n: "Farmácia", tipo: "gasto" },
      { id: "cg-roupa", n: "Roupa", tipo: "gasto" }, { id: "cr-outros", n: "Outras receitas", tipo: "receita" }],
    verba: [{ id: "cg-lazer", modo: "valor", v: 20000 }]
  };
  // sem gasto nem planejado nas sem verba: só a com verba aparece
  const S0 = F.limpar(clone(base)), g0 = F.gastoCats(S0, H18);
  assert.deepEqual(g0.itens.map(i => i.id), ["cg-lazer"]); assert.equal(g0.somaFalta, 20000);
  const S = F.limpar(Object.assign(clone(base), {
    lanc: [{ id: "a", d: "2026-12-05", v: -2500, cat: "cg-transp" }, { id: "b", d: "2026-11-29", v: -9000, cat: "cg-roupa" },
      { id: "c", d: "2026-12-06", v: 150000, cat: "cr-outros" }, { id: "d", d: "2026-12-07", v: -1000, cat: "cg-lazer" }],
    plan: [{ id: "p", d: "2026-12-30", v: -4000, cat: "cg-farm" }, { id: "q", d: "2027-01-10", v: -6000, cat: "cg-roupa" }]
  }));
  const g = F.gastoCats(S, H18);
  assert.deepEqual(g.itens.map(i => i.id), ["cg-lazer", "cg-transp", "cg-farm"], "com verba primeiro; Roupa (só novembro e janeiro) fica fora; receita nunca");
  assert.deepEqual(g.itens[1], { id: "cg-transp", n: "Transporte", verba: 0, gasto: 2500, ext: 0, plan: 0, falta: 0, passou: 0, semVerba: true });
  assert.deepEqual(g.itens[2], { id: "cg-farm", n: "Farmácia", verba: 0, gasto: 0, ext: 0, plan: 4000, falta: 0, passou: 0, semVerba: true }, "só planejado também entra");
  assert.equal(g.somaFalta, 20000 - 1000, "somaFalta só das com verba");
  // categoria de receita com lançamento positivo e até negativo: nunca aparece
  S.lanc.push({ id: "e", d: "2026-12-08", v: -3000, cat: "cr-outros" });
  assert.ok(!F.gastoCats(S, H18).itens.some(i => i.id === "cr-outros"));
  // sem verba com só receita (estorno) no mês: gasto 0, não aparece
  S.lanc.push({ id: "f", d: "2026-12-09", v: 2000, cat: "cg-roupa" });
  assert.ok(!F.gastoCats(S, H18).itens.some(i => i.id === "cg-roupa"), "estorno sozinho não cria linha");
  // virada do mês: em 01/01 Roupa aparece pelo planejado de janeiro; Transporte (gasto de dezembro) some
  const j = F.gastoCats(S, "2027-01-01");
  assert.deepEqual(j.itens.map(i => i.id), ["cg-lazer", "cg-farm", "cg-roupa"], "Farmácia continua como planejado atrasado");
  assert.equal(j.itens[2].plan, 6000);
  // formato antigo sem cats: só as padrão (todas sem verba e sem gasto): nada aparece
  assert.deepEqual(F.gastoCats(F.limpar({ saldo: 1000 }), H18).itens, []);
});

test("dados: caixinhas e movimentos de caixinha sobrevivem ao limpar; t desconhecido vira ajuste sem cx; caixas está no mud", () => {
  const x = { saldo: 1000, caixas: [{ id: "cx1", n: "Férias", paga: "car", ini: 20000, em: 1796955000000 }, { id: "cx2", n: "Reserva", ini: -50, extra: "lixo" }, "lixo", null],
    movs: [{ id: "m1", d: "2026-12-18", em: 5, v: -5000, t: "caixa", txt: "Guardado · Férias", cx: "cx1" }, { id: "m2", d: "2026-12-18", em: 6, v: 300, t: "qualquer", txt: "?", cx: "cx1" },
      { id: "m3", d: "2026-12-18", em: 7, v: -200, t: "ajuste", txt: "Saldo corrigido", cx: "cx9" }] };
  const o = F.limpar(x);
  assert.deepEqual(o.caixas, [{ id: "cx1", n: "Férias", paga: "car", ini: 20000, em: 1796955000000 }, { id: "cx2", n: "Reserva", paga: "", ini: 0, em: 0 }]);
  assert.deepEqual(o.movs[0], x.movs[0], "mov de caixinha fica inteiro, com cx");
  assert.deepEqual(o.movs[1], { id: "m2", d: "2026-12-18", em: 6, v: 300, t: "ajuste", txt: "?" }, "t desconhecido vira ajuste e não leva cx");
  assert.equal(o.movs[2].cx, undefined, "só mov de caixinha guarda cx");
  assert.deepEqual(F.limpar(clone(o)), o, "limpar de novo não muda nada");
  assert.deepEqual(F.limpar({ tipo: "atlas-financeiro", dados: clone(o) }), o, "no arquivo exportado");
  assert.deepEqual(F.limpar({ saldo: 1 }).caixas, [], "formato antigo sem caixinhas");
  assert.deepEqual(F.padrao().caixas, []);
  assert.equal(F.caixaSaldo(o, o.caixas[0]), 25000);
  assert.ok(F.MUD_CHAVES.includes("caixas"));
  const foto = F.fotoMud(o); F.novaCaixa(o, "Nova", "", 0); F.marcarMud(o, foto, 999);
  assert.equal(o.mud.caixas, 999, "criar caixinha marca 'caixas'"); assert.equal(o.mud.saldo, 0, "e não marca o saldo");
});

test("junção: caixinha criada num aparelho entra; o guardado conta uma vez no saldo; juntar de novo não muda nada", () => {
  const ids = S => S.movs.map(m => m.id).sort();
  // A cria a caixinha e guarda R$ 100; B (mais recente) só lança um gasto
  let cxId, gId;
  const A = mexe(baseMud(), dia(12), S => { const c = F.novaCaixa(S, "Férias", "", 0); cxId = c.id; gId = F.guardarCaixa(S, "2026-12-12", c.id, 10000).id; });
  const B = mexe(baseMud(), dia(13), S => { S.lanc.push({ id: "b1", d: "2026-12-13", v: -1500, cat: "cg-lazer", obs: "", em: dia(13) }); S.saldo -= 1500; });
  assert.equal(A.mud.caixas, dia(12)); assert.equal(A.mud.saldo, dia(10), "guardar não conta como saldo digitado");
  for (const [M, ordem] of [[F.limpar(F.mesclar(A, B)), "(A, B)"], [F.limpar(F.mesclar(B, A)), "(B, A)"]]) {
    assert.deepEqual(M.caixas.map(c => c.id), [cxId], ordem + ": caixinha de A");
    assert.deepEqual(ids(M), [gId], ordem + ": movimento de caixinha");
    assert.equal(M.movs[0].cx, cxId, ordem + ": com cx");
    assert.equal(M.saldo, 100000 - 10000 - 1500, ordem + ": guardado e gasto saem uma vez");
    assert.equal(F.caixaSaldo(M, M.caixas[0]), 10000, ordem);
    assert.equal(M.saldo + F.totalCaixas(M), 100000 - 1500, ordem + ": nenhum dinheiro some");
    assert.deepEqual(F.limpar(F.mesclar(M, A)), M, ordem + ": de novo com A");
    assert.deepEqual(F.limpar(F.mesclar(M, B)), M, ordem + ": de novo com B");
  }
  // os dois já com o mesmo movimento (sincronizados): não conta duas vezes
  const M = F.limpar(F.mesclar(A, B)), B2 = mexe(clone(M), dia(14), S => { S.juros = 9; });
  assert.equal(F.limpar(F.mesclar(M, B2)).saldo, M.saldo);
  // desfeito num aparelho (vai para apagados) continua desfeito e o dinheiro volta
  const A2 = mexe(clone(M), dia(15), S => { F.desfazerMov(S, gId); });
  for (const X of [F.limpar(F.mesclar(A2, B2)), F.limpar(F.mesclar(B2, A2))]) {
    assert.deepEqual(X.movs, []); assert.equal(X.saldo, 100000 - 1500); assert.equal(F.caixaSaldo(X, X.caixas[0]), 0);
  }
});

/* ---------- achados do guardião (19/12/2026): Desfazer e junção com a nuvem ---------- */
// ação → cópia vai para a nuvem → Desfazer local → junta com a nuvem nos dois sentidos
const juntaDoisLados = (L, N) => [F.limpar(F.mesclar(L, N)), F.limpar(F.mesclar(N, L))];

test("guardião 1a: Desfazer do Caiu? grava rec vazio e a junção com a nuvem não traz o valor de volta", () => {
  let vo;
  const A = mexe(baseMud(), dia(11), S => { vo = F.registrarRenda(S, "2026-12-11", "r1", 200000, false); });
  assert.equal(A.saldo, 300000);
  const nuvem = clone(A);
  const L = mexe(clone(A), dia(12), S => { F.voltarRenda(S, vo); });
  assert.equal(L.meses["2026-12"].rec.r1, ""); assert.equal(L.saldo, 100000);
  for (const M of juntaDoisLados(L, nuvem)) {
    assert.equal(M.meses["2026-12"].rec.r1, "", "a renda desfeita continua sem anotação");
    assert.equal(M.saldo, 100000, "e o dinheiro não volta ao saldo"); assert.deepEqual(M.movs, []);
    assert.equal(F.pagamentosPendentes(M, "2026-12-11").length, F.pagamentosPendentes(baseMud(), "2026-12-11").length, "o Caiu? volta a perguntar como antes");
  }
  // por que gravar o vazio: com a chave apagada, a nuvem traria "2.000,00" de volta
  const velho = clone(L); delete velho.meses["2026-12"].rec.r1;
  assert.equal(F.limpar(F.mesclar(velho, nuvem)).meses["2026-12"].rec.r1, "2.000,00");
});

test("guardião 1b: Desfazer de Não vai ter / Passar grava val null e obs de antes; a junção não traz o pulado nem a única de volta", () => {
  let a1, a2;
  const A = mexe(baseMud(), dia(11), S => { a1 = F.pularNoMes(S, "2026-12", "alu"); });
  const nuvem = clone(A);
  const L = mexe(clone(A), dia(12), S => { F.voltarConta(S, a1); });
  assert.equal(L.meses["2026-12"].val.alu, null); assert.equal(L.meses["2026-12"].obs.alu, "pago no pix", "a observação de antes volta");
  for (const M of juntaDoisLados(L, nuvem)) {
    assert.equal(M.meses["2026-12"].val.alu, null, "o valor 0 da nuvem não volta");
    assert.equal(M.meses["2026-12"].obs.alu, "pago no pix", "nem o 'Não vai ter este mês'");
    assert.equal(F.hiNoMes(M, M.fixos[0], "2026-12"), 80000, "a conta volta ao previsto");
  }
  // conta sem observação antes: obs "" gravado
  const B = mexe(baseMud(), dia(11), S => { a2 = F.mudarValorMes(S, "2027-01", "alu", 90000); S.meses["2027-01"].obs.alu = "mais caro"; });
  const nB = clone(B), LB = mexe(clone(B), dia(12), S => { F.voltarConta(S, a2); });
  for (const M of juntaDoisLados(LB, nB)) assert.deepEqual([M.meses["2027-01"].val.alu, M.meses["2027-01"].obs.alu], [null, ""]);
  // Passar para o mês que vem: a única criada vai para a nuvem; o Desfazer a tira e ela não volta
  let a3;
  const C = mexe(baseMud(), dia(11), S => { a3 = F.adiarConta(S, "2026-12", "alu"); });
  assert.ok(a3.novo && C.fixos.some(f => f.id === a3.novo));
  const nC = clone(C), LC = mexe(clone(C), dia(12), S => { F.voltarConta(S, a3); });
  for (const M of juntaDoisLados(LC, nC)) {
    assert.deepEqual(M.fixos.map(f => f.id), ["alu"], "a única criada não volta");
    assert.equal(M.meses["2026-12"].val.alu, null); assert.equal(M.meses["2026-12"].obs.alu, "pago no pix");
  }
});

test("guardião 1c: desmarcar pago grava false; limpar guarda o false; a junção não traz o pago de volta", () => {
  const o = F.limpar({ meses: { "2026-12": { pago: { a: true, b: false, c: "sim", d: 1, e: null } } } });
  assert.deepEqual(o.meses["2026-12"].pago, { a: true, b: false }, "só booleano fica; false é guardado");
  assert.deepEqual(F.limpar(clone(o)).meses, o.meses, "limpar de novo não muda");
  const nuvem = baseMud(); assert.equal(nuvem.meses["2026-12"].pago.alu, true);
  const L = mexe(baseMud(), dia(12), S => { S.meses["2026-12"].pago.alu = false; });
  for (const M of juntaDoisLados(L, nuvem)) {
    assert.equal(M.meses["2026-12"].pago.alu, false, "desmarcada continua desmarcada");
    assert.equal(F.custoMes(M, "2026-12").fix, F.custoMes(F.limpar({ fixos: M.fixos }), "2026-12").fix, "e volta a contar no mês");
  }
  // por que gravar false: com a chave apagada, a nuvem traria o true de volta
  const velho = clone(L); delete velho.meses["2026-12"].pago.alu;
  assert.equal(F.limpar(F.mesclar(velho, nuvem)).meses["2026-12"].pago.alu, true);
});

test("guardião 2: caixinhas criadas em dois aparelhos ficam as duas, com os guardados; apagada filtra", () => {
  let cA, cB, gA, gB;
  const A = mexe(baseMud(), dia(11), S => { cA = F.novaCaixa(S, "Férias", "", 1000); gA = F.guardarCaixa(S, "2026-12-11", cA.id, 10000); });
  const B = mexe(baseMud(), dia(12), S => { cB = F.novaCaixa(S, "Reserva", "", 0); gB = F.guardarCaixa(S, "2026-12-12", cB.id, 5000); });
  for (const M of juntaDoisLados(A, B)) {
    assert.deepEqual(M.caixas.map(c => c.id).sort(), [cA.id, cB.id].sort(), "as duas caixinhas");
    assert.deepEqual(M.movs.map(m => m.id).sort(), [gA.id, gB.id].sort());
    assert.equal(M.saldo, 100000 - 10000 - 5000, "cada guardado sai uma vez");
    assert.equal(F.caixaSaldo(M, M.caixas.find(c => c.id === cA.id)), 11000); assert.equal(F.caixaSaldo(M, M.caixas.find(c => c.id === cB.id)), 5000);
    assert.equal(M.saldo + F.totalCaixas(M), 100000 + 1000, "nenhum dinheiro some");
    assert.deepEqual(F.limpar(F.mesclar(M, A)), M, "juntar de novo com A não muda"); assert.deepEqual(F.limpar(F.mesclar(M, B)), M, "nem com B");
  }
  // id em apagados: a caixinha sai dos dois lados
  const A2 = clone(A); A2.apagados.push(cA.id);
  for (const M of juntaDoisLados(A2, B)) assert.deepEqual(M.caixas.map(c => c.id), [cB.id]);
});

test("guardião 3: mesmo mov como 'ajuste' sem cx (navegador antigo) e 'caixa' com cx do outro lado fica caixa; saldo não muda", () => {
  let cx, g;
  const A = mexe(baseMud(), dia(11), S => { cx = F.novaCaixa(S, "Férias", "", 0); g = F.guardarCaixa(S, "2026-12-11", cx.id, 10000); });
  const M0 = F.limpar(F.mesclar(A, A));
  // o navegador antigo (mais recente) regravou o guardado como ajuste sem cx; também é ele que tem o saldo por último
  const V = mexe(clone(M0), dia(13), S => { S.movs[0].t = "ajuste"; delete S.movs[0].cx; S.juros = 9; });
  F.marcarChave(V, "saldo");
  assert.equal(F.limpar(V).movs[0].cx, undefined);
  for (const M of juntaDoisLados(V, A)) {
    assert.equal(M.movs.length, 1); assert.equal(M.movs[0].id, g.id);
    assert.deepEqual([M.movs[0].t, M.movs[0].cx, M.movs[0].v], ["caixa", cx.id, -10000], "fica com a caixinha do outro lado");
    assert.equal(M.saldo, 90000, "o saldo não muda"); assert.equal(F.caixaSaldo(M, M.caixas[0]), 10000, "o guardado volta a contar na caixinha");
  }
  // ajuste dos dois lados continua ajuste
  const W = mexe(clone(M0), dia(12), S => { S.movs[0].t = "ajuste"; delete S.movs[0].cx; });
  const W2 = mexe(clone(W), dia(13), S => { S.juros = 9; });
  assert.equal(F.limpar(F.mesclar(W, W2)).movs[0].t, "ajuste");
});

test("guardião 4: voltarConta não apaga a despesa nem o mês que chegaram do outro aparelho depois da ação", () => {
  let a;
  const A = mexe(baseMud(), dia(11), S => { a = F.adiarConta(S, "2026-12", "alu"); });
  // o outro aparelho recebe isso e cria uma despesa nova, com valor do mês e pago em janeiro
  const B = mexe(F.limpar(F.mesclar(A, A)), dia(12), S => {
    S.fixos.push({ id: "curso", n: "Curso", v: 5000, on: true, nota: "", desde: "", tipo: "fixa", max: 0, venc: 10, ate: "", parc: 0, campo: "" });
    F.garanteMes(S, "2026-12").val.curso = 4500; F.garanteMes(S, "2027-01").pago.curso = true;
  });
  const L = F.limpar(F.mesclar(A, B));
  assert.ok(L.fixos.some(f => f.id === "curso") && L.fixos.some(f => f.id === a.novo));
  F.voltarConta(L, a);
  assert.deepEqual(L.fixos.map(f => f.id), ["alu", "curso"], "a única criada sai; o Curso do outro aparelho fica");
  assert.equal(L.meses["2026-12"].val.curso, 4500, "o valor do mês do outro aparelho fica");
  assert.equal(L.meses["2027-01"].pago.curso, true, "e o mês seguinte também");
  assert.deepEqual([L.meses["2026-12"].val.alu, L.meses["2026-12"].obs.alu], [null, "pago no pix"]);
  // única que muda de mês: só o desde dela volta; outra mudança nas despesas fica
  const U = baseViavel({ fixos: baseViavel().fixos.concat([{ id: "u1", n: "Dentista", v: 12000, tipo: "unica", desde: "2026-12" }, { id: "u2", n: "Óculos", v: 30000, tipo: "unica", desde: "2026-12" }]) });
  const au = F.adiarConta(U, "2026-12", "u1"); assert.equal(au.desde, "2026-12");
  U.fixos.find(f => f.id === "u2").v = 35000;
  F.voltarConta(U, au);
  assert.equal(U.fixos.find(f => f.id === "u1").desde, "2026-12"); assert.equal(U.fixos.find(f => f.id === "u2").v, 35000, "mudança no meio do caminho fica");
});

test("guardião 5: voltarConferencia depois de a junção somar um lançamento do outro aparelho mantém esse lançamento no saldo", () => {
  let vo;
  const A = mexe(baseMud(), dia(11), S => { vo = F.aplicarConferencia(S, "2026-12-11", 92000, [{ cat: "cg-lazer", v: 5000 }]); });
  F.marcarChave(A, "saldo");
  assert.equal(A.saldo, 92000); assert.equal(vo.ids.length, 2);
  const B = mexe(baseMud(), dia(12), S => { S.lanc.push({ id: "b1", d: "2026-12-12", v: -1500, cat: "cg-lazer", obs: "", em: dia(12) }); S.saldo -= 1500; });
  const L = F.limpar(F.mesclar(A, B)); assert.equal(L.saldo, 92000 - 1500, "a junção soma o lançamento de B");
  F.voltarConferencia(L, vo);
  assert.equal(L.saldo, 100000 - 1500, "volta só o que a conferência mexeu; o lançamento de B continua no saldo");
  assert.equal(L.saldoEm, "2026-12-10", "saldoEm volta");
  assert.deepEqual(L.lanc.map(l => l.id).sort(), ["b1", "x"]); assert.deepEqual(L.movs, []);
  assert.ok(vo.ids.every(id => L.apagados.includes(id)));
  // juntar de novo com os dois aparelhos não traz a conferência de volta nem conta B duas vezes
  const L2 = mexe(L, dia(13), () => {});
  for (const M of [...juntaDoisLados(L2, B), ...juntaDoisLados(L2, A)]) {
    assert.equal(M.saldo, 98500); assert.deepEqual(M.lanc.map(l => l.id).sort(), ["b1", "x"]);
  }
});

test("guardião 6: 60 caixinhas passam pelo limpar e pela junção sem corte", () => {
  const caixas = Array.from({ length: 60 }, (_, i) => ({ id: "cx" + i, n: "Caixinha " + i, paga: "", ini: i * 100, em: i }));
  const o = F.limpar({ saldo: 1000, caixas });
  assert.equal(o.caixas.length, 60); assert.deepEqual(o.caixas, caixas);
  assert.equal(F.totalCaixas(o), caixas.reduce((s, c) => s + c.ini, 0));
  assert.equal(F.limpar(F.mesclar(o, F.limpar({ saldo: 1000 }))).caixas.length, 60);
});

/* aviso de sincronização no Início (19/12/2026): sem chave com dados, ou mudança que não foi para a nuvem há mais de 2 minutos */
test("avisoSync: sem chave avisa só quando há dados (atualizado)", () => {
  const agora = Date.UTC(2026, 11, 19, 15, 0);
  assert.deepEqual(F.avisoSync(false, 0, agora - 1000, agora), { tipo: "sem" }, "sem chave e com dados: avisa");
  assert.deepEqual(F.avisoSync("", 0, agora - 1000, agora), { tipo: "sem" }, "chave vazia conta como sem chave");
  assert.deepEqual(F.avisoSync(false, agora, agora - 1000, agora), { tipo: "sem" }, "sem chave, o base não importa");
  assert.equal(F.avisoSync(false, 0, 0, agora), null, "aparelho novo (atualizado 0): sem aviso");
  assert.equal(F.avisoSync(false, 0, undefined, agora), null, "sem atualizado: sem aviso");
});

test("avisoSync: com chave, pendente só depois de 2 minutos sem ir para a nuvem", () => {
  const agora = Date.UTC(2026, 11, 19, 15, 0), min = 60 * 1000, base = agora - 60 * min;
  assert.equal(F.avisoSync(true, base, agora - 1 * min, agora), null, "mudou há 1 minuto: ainda dá tempo de sincronizar sozinho");
  assert.equal(F.avisoSync(true, base, agora - 2 * min, agora), null, "exatamente 2 minutos: ainda sem aviso");
  assert.deepEqual(F.avisoSync(true, base, agora - 3 * min, agora), { tipo: "pendente", desde: agora - 3 * min }, "mudou há 3 minutos: pendente, com a hora da mudança");
  assert.deepEqual(F.avisoSync(true, 0, agora - 3 * min, agora), { tipo: "pendente", desde: agora - 3 * min }, "nunca sincronizou (base 0) e tem dados: pendente");
  assert.deepEqual(F.avisoSync("github_pat_x", base, agora - 3 * min, agora), { tipo: "pendente", desde: agora - 3 * min }, "chave em texto conta como ligada");
});

test("avisoSync: sincronizado (base >= atualizado) não avisa", () => {
  const agora = Date.UTC(2026, 11, 19, 15, 0), at = agora - 10 * 60 * 1000;
  assert.equal(F.avisoSync(true, at, at, agora), null, "base igual ao atualizado");
  assert.equal(F.avisoSync(true, at + 5, at, agora), null, "base maior (outro aparelho mais novo baixado)");
  assert.equal(F.avisoSync(true, 0, 0, agora), null, "com chave e sem dados");
});

test("avisoSync: valores inválidos não quebram nem inventam aviso", () => {
  const agora = Date.UTC(2026, 11, 19, 15, 0), velho = agora - 10 * 60 * 1000;
  for (const at of [NaN, "123", null, undefined, -Infinity, Infinity, {}]) {
    assert.equal(F.avisoSync(true, 0, at, agora), null, "atualizado inválido com chave: " + String(at));
    assert.equal(F.avisoSync(false, 0, at, agora), null, "atualizado inválido sem chave: " + String(at));
  }
  for (const b of [NaN, "999999999999999", null, undefined, {}])
    assert.deepEqual(F.avisoSync(true, b, velho, agora), { tipo: "pendente", desde: velho }, "base inválido conta como nunca sincronizado: " + String(b));
  assert.doesNotThrow(() => F.avisoSync(undefined, undefined, undefined, undefined));
});

/* ---------- extrato nas categorias e ordem do dinheiro (25/12/2026) ---------- */
test("extrato por categoria: nome igual ou palavras; conta fixa, transferência, renda e juros ficam de fora", () => {
  const S = F.limpar({ fixos: [{ n: "Telefone", v: 5000 }], cats: [["a", "Alimentação"], ["t", "Transporte"], ["s", "Sair"], ["p", "Aparência"], ["o", "Outros"], ["z", "Academia"]].map(([id, n]) => ({ id, n, tipo: "gasto" })) });
  const c = n => F.catDoExtrato(S, { c: n });
  assert.equal(c("99 (corridas)"), "t"); assert.equal(c("Bar e adega"), "s"); assert.equal(c("Barbeiro (Pix)"), "p", "barbeiro não é bar"); assert.equal(c("academia"), "z"); assert.equal(c("Lanches e mercearia"), "a");
  ["Salário", "Entradas", "Juros e IOF do limite", "Pix para alguém", "Caixinha", "Dívida antiga", "Telefone", "Coisa sem pista"].forEach(n => assert.equal(c(n), null, n));
});

test("gastoCats soma o extrato sem contar a mesma compra duas vezes", () => {
  const S = F.limpar({ saldo: 500000, renda: [{ n: "S", v: 300000 }], cats: [{ id: "a", n: "Alimentação", tipo: "gasto" }], verba: [{ id: "a", n: "Alimentação", modo: "valor", v: 30000 }],
    extrato: [{ d: "2026-12-02", n: "Padaria", v: -3000, c: "Alimentação" }, { d: "2026-12-10", n: "Almoço", v: -2000, c: "Alimentação" }, { d: "2026-11-30", n: "Antes", v: -9900, c: "Alimentação" }, { d: "2026-12-05", n: "Estorno", v: 1000, c: "Alimentação" }],
    lanc: [{ id: "l1", d: "2026-12-02", v: -3000, cat: "a", em: 1 }, { id: "l2", d: "2026-12-15", v: -1500, cat: "a", em: 2 }] });
  let i = F.gastoCats(S, "2026-12-18").itens[0]; assert.equal(i.gasto, 3000 + 2000 + 1500, "o lançado dentro do período do extrato não soma de novo"); assert.equal(i.ext, 2000); assert.equal(i.falta, 30000 - 6500);
  S.lanc[0].v = -8000; i = F.gastoCats(S, "2026-12-18").itens[0]; assert.equal(i.gasto, 9500, "lançou mais do que o extrato mostra: vale o lançado"); assert.equal(i.ext, 0);
  assert.equal(JSON.stringify(S.extrato).length > 0 && S.saldo, 500000, "só leitura: nada no saldo nem no extrato");
});

test("ordem do dinheiro: limite, reserva de um mês, investir; Livre negativo trava as verbas", () => {
  const b = o => F.limpar(Object.assign({ limite: 100000, renda: [{ id: "r", n: "S", v: 200000 }], fixos: [{ id: "f", n: "Aluguel", v: 80000, venc: 28 }], cats: [{ id: "i", n: "Investir", tipo: "gasto" }], verba: [{ id: "i", n: "Investir", modo: "valor", v: 10000 }] }, o));
  let g = F.gastoCats(b({ saldo: -5000 }), "2026-12-18"); assert.equal(g.ordem.passo, "limite"); assert.equal(g.ordem.limite, 5000); assert.equal(g.itens[0].espera, "limite"); assert.equal(g.travado, true);
  g = F.gastoCats(b({ saldo: 200000 }), "2026-12-18"); assert.equal(g.ordem.passo, "reserva"); assert.equal(g.ordem.falta, 80000); assert.equal(g.travado, false);
  const cx = v => [{ id: "c", n: "Reserva", ini: v }]; g = F.gastoCats(b({ saldo: 200000, caixas: cx(80000) }), "2026-12-18"); assert.equal(g.ordem.passo, "investir"); assert.equal(g.itens[0].espera, undefined);
  assert.equal(F.ordemDinheiro(b({ saldo: 1, caixas: [{ id: "c", n: "Aluguel", ini: 80000, paga: "f" }] }), "2026-12-18").passo, "reserva", "caixinha que paga conta não é reserva");
});
