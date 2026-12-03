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
    renda: [{ n: "Salário", v: 200000 }], fixos: [{ n: "Aluguel", v: 80000 }, { n: "Desligado", v: 99999, on: false }],
    faixas: [{ n: "Cartão", min: 40000, max: 60000 }], pend: [{ n: "Dívida", v: 10000 }, { n: "Paga", v: 5000, pago: true }] });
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

test("extrato CSV: datas brasileiras, separador ; ou ,, ignora cabeçalho e linhas de saldo", () => {
  const tx = F.lerExtratoCSV("data;descrição;valor;categoria\n06/10/2026;Salário;1.058,25;salario\n01/10/2026;Juros limite;-15,10;juros\n02/10/2026;SALDO DO DIA;-300,00\n2026-10-09,Mercado,-121.40\n31/02/2026;Data ruim;-1,00");
  assert.deepEqual(tx.map(t => t.d), ["2026-10-01", "2026-10-06", "2026-10-09"]);
  assert.equal(tx[1].v, 105825); assert.equal(tx[2].c, "outros");
});

test("resumo do extrato: categorias por saída líquida, meses, dias no vermelho, juros; a linha termina no saldo de hoje", () => {
  const tx = F.lerExtratoCSV("01/10/2026;Juros;-15,00;juros\n02/10/2026;Salário;100,00;salario\n03/10/2026;Mercado;-50,00;comida\n04/10/2026;Mercado;-30,00;comida");
  const r = F.resumoExtrato(tx, -1000);
  assert.deepEqual(r.cats.map(c => [c.c, c.v]), [["comida", 8000], ["juros", 1500]]);
  assert.deepEqual(r.meses, [{ ym: "2026-10", ent: 10000, sai: 9500 }]);
  assert.equal(r.dias[0].d, "2026-09-30"); assert.equal(r.dias[r.dias.length - 1].v, -1000);
  assert.equal(r.dias[0].v, -1000 - 500, "antes do primeiro lançamento");
  assert.equal(r.juros, 1500);
  assert.equal(F.juntarExtrato(tx, tx.slice(0, 2)).length, 4, "importar de novo não duplica");
});

test("limpar descarta lixo; mesclar junta pagamentos e extratos", () => {
  const o = F.limpar({ tipo: "atlas-financeiro", dados: { saldo: 1.7, meta: { v: 100, mes: "2027-13" }, fixos: [{ n: "x", v: "abc" }, "lixo"], extrato: [{ d: "2026-10-01", n: "a", v: -1 }, { d: "ruim", v: 1 }] } });
  assert.equal(o.saldo, 2); assert.equal(o.meta.mes, ""); assert.equal(o.fixos.length, 1); assert.equal(o.fixos[0].v, 0); assert.equal(o.extrato.length, 1);
  const a = F.limpar({ atualizado: 5, meses: { "2026-12": { pago: { tim: true }, rec: {} } }, extrato: [{ d: "2026-10-01", n: "a", v: -1 }] });
  const b = F.limpar({ atualizado: 9, saldo: 500, meses: { "2026-12": { pago: { claro: true }, rec: { r1: "840,00" } } }, extrato: [{ d: "2026-10-02", n: "b", v: -2 }] });
  const m = F.mesclar(a, b);
  assert.equal(m.saldo, 500); assert.deepEqual(m.meses["2026-12"].pago, { tim: true, claro: true }); assert.equal(m.extrato.length, 2); assert.equal(m.atualizado, 9);
});
