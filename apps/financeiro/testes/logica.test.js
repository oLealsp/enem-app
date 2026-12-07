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
  assert.deepEqual(c.resto, { receber: 84000, fix: 8650, lo: 0, hi: 0 }, "falta o adiantamento e a TIM; o aluguel ainda não começou");
  assert.equal(c.P.acc[0], 50000 + 100000 + 84000 - 8650);
  assert.equal(c.P.acc[1] - c.P.acc[0], 179000 - 8650 - 70000, "janeiro: com aluguel, sem Luis");
  assert.equal(c.P.acc[2] - c.P.acc[1], 179000 - 8650 - 70000 - 34700, "fevereiro: com os dois");
  assert.equal(c.fix, 78650, "gastos fixos por mês: os do primeiro mês da previsão");
  S.meses["2026-12"].pago.tim = true;
  assert.equal(F.calcular(S, "2026-12").P.acc[0], 50000 + 100000 + 84000, "conta paga sai do que falta pagar");
});
