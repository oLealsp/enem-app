/* Listas de exercícios de Matemática (23/12/2026): "De cabeça" (100 por lista, em 5 passos do mais fácil ao mais difícil)
   e "No papel" (50 por conteúdo, dos geradores do treino: fixar, aplicar, ENEM). As listas são fixas: a mesma semente dá
   sempre os mesmos exercícios, por isso dá para parar e continuar. A resposta guardada aponta para a posição do exercício:
   se um gerador mudar, a lista muda. testes/listas.test.js guarda a impressão digital de cada lista e avisa; nesse caso,
   crie a lista nova com outro id e deixe a antiga como está.
   Lógica separada da interface: funciona no navegador (window.Listas) e no node --test. */
(function (raiz) {
  "use strict";
  const E = typeof module !== "undefined" && module.exports ? require("./exercicios-logica.js") : raiz.Exercicios;
  const { fmt, fracStr, mdc } = E;
  const POR_PASSO = 20, PAPEL = [15, 20, 15];
  const NOME_PAPEL = ["Fixar", "Aplicar", "Jeito ENEM"];
  const r4 = x => Math.round((x + Math.sign(x) * 1e-9) * 1e4) / 1e4;
  const SUP = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹", "¹⁰"];
  const ng = x => (x < 0 ? "(−" + fmt(-x) + ")" : fmt(x)); // negativo no meio da conta vai entre parênteses
  const q = (p, r) => ({ p, r: r4(r), t: "num" });
  const f = (p, n, d) => { const g = mdc(n, d) || 1; return { p, r: [n / g, d / g], t: "frac" }; };
  /* soma e subtração em sequência; o parcial nunca fica negativo */
  const conta = (r, n, lo, hi) => { let v = r.int(Math.ceil((lo + hi) / 2), hi), s = fmt(v); for (let i = 1; i < n; i++) { const b = r.int(lo, hi), menos = v >= b && r.f() < 0.5; s += (menos ? " − " : " + ") + fmt(b); v += menos ? -b : b; } return { s, v, m: /−/.test(s) && /\+/.test(s) }; };
  const mista = (r, n, lo, hi) => { let c; do c = conta(r, n, lo, hi); while (!c.m); return q(c.s, c.v); };
  const soma = l => q(l.map(x => fmt(x)).join(" + "), l.reduce((a, b) => a + b, 0));
  const varias = (n, fn) => Array.from({ length: n }, fn);
  const irr = (r, dmax) => { let n, d; do { d = r.int(2, dmax); n = r.int(1, d - 1); } while (mdc(n, d) !== 1); return [n, d]; };
  const pot = (b, e) => q(b + SUP[e], Math.pow(b, e));
  const raizq = n => q("√" + fmt(n * n), n);

  const CABECA = [
    { id: "soma", n: "Soma", c: "Adição e subtração", passos: [
      ["Um algarismo", "Complete o 10: em 8 + 5, tire 2 do 5. Fica 10 + 3 = 13.", r => (r.f() < 0.5 ? soma([r.int(3, 9), r.int(3, 9)]) : soma([r.int(3, 9), r.int(11, 19)]))],
      ["Dois números", "Some primeiro as dezenas, depois as unidades: 27 + 38 = 50 + 15 = 65.", r => soma([r.int(12, 59), r.int(12, 59)])],
      ["Três números", "Procure pares que fecham dezena: em 17 + 25 + 13, junte 17 + 13 = 30 antes.", r => soma(varias(3, () => r.int(6, 39)))],
      ["Centenas", "Arredonde e corrija: 298 + 145 = 300 + 145 − 2.", r => soma([r.int(110, 690), r.int(25, 299)])],
      ["Seis números", "Vá em ordem guardando só o total parcial, ou junte os que somam 10.", r => soma(varias(6, () => r.int(3, 24)))]] },
    { id: "sub", n: "Subtração", c: "Adição e subtração", passos: [
      ["Até 20", "Desça até o 10 primeiro: 15 − 8 é 15 − 5 = 10, menos 3 = 7.", r => { const b = r.int(3, 9), a = r.int(b + 2, 20); return q(`${a} − ${b}`, a - b); }],
      ["Sem empréstimo", "Tire as dezenas, depois as unidades: 78 − 25 = 58 − 5 = 53.", r => { const d = r.int(3, 9), u = r.int(3, 9), b = r.int(1, d - 1) * 10 + r.int(1, u); return q(`${d * 10 + u} − ${b}`, d * 10 + u - b); }],
      ["Com empréstimo", "Conte de baixo para cima: de 38 até 62 são 2 + 22 = 24.", r => { const d = r.int(3, 9), u = r.int(0, 7), b = r.int(1, d - 1) * 10 + r.int(u + 1, 9); return q(`${d * 10 + u} − ${b}`, d * 10 + u - b); }],
      ["A partir de número redondo", "Tire 1 dos dois: 200 − 67 = 199 − 66 = 133. Assim ninguém empresta.", r => { const a = r.pick([100, 200, 300, 400, 500, 1000]), b = r.int(13, 97); return q(`${fmt(a)} − ${b}`, a - b); }],
      ["Centenas", "Arredonde o que sai: 452 − 198 = 452 − 200 + 2 = 254.", r => { const a = r.int(320, 940), b = r.int(110, a - 60); return q(`${a} − ${b}`, a - b); }]] },
    { id: "somasub", n: "Soma e subtração juntas", c: "Adição e subtração", passos: [
      ["Três números pequenos", "Vá da esquerda para a direita, um passo por vez.", r => mista(r, 3, 2, 15)],
      ["Três números", "Se der para cancelar, cancele: 34 + 19 − 34 é 19.", r => mista(r, 3, 10, 49)],
      ["Quatro números", "Junte os que somam e os que tiram: 20 − 8 + 15 − 7 = 35 − 15.", r => mista(r, 4, 5, 39)],
      ["Cinco números", "Guarde só o total parcial, sem repetir a conta inteira na cabeça.", r => mista(r, 5, 5, 39)],
      ["Seis números", "Procure pares que se anulam ou fecham dezena antes de começar.", r => mista(r, 6, 5, 49)]] },
    { id: "tabuada", n: "Tabuada", c: "Multiplicação e tabuada", passos: [
      ["Do 2 ao 5", "O 4 é o dobro do dobro. O 5 é a metade do 10.", r => { const a = r.int(2, 5), b = r.int(3, 10); return q(`${a} × ${b}`, a * b); }],
      ["Do 6 e do 7", "Quebre a conta: 7 × 8 = 5 × 8 + 2 × 8 = 40 + 16.", r => { const a = r.pick([6, 7]), b = r.int(2, 12); return q(`${a} × ${b}`, a * b); }],
      ["Do 8 e do 9", "O 9 é 10 menos 1: 9 × 7 = 70 − 7.", r => { const a = r.pick([8, 9]), b = r.int(2, 12); return q(`${a} × ${b}`, a * b); }],
      ["Que número falta?", "Pense na divisão: 7 × ? = 56 é o mesmo que 56 ÷ 7.", r => { const a = r.int(3, 9), b = r.int(3, 12); return q(`${a} × ? = ${a * b}`, b); }],
      ["Do 11, 12 e 15", "12 × 7 = 70 + 14. E 15 × 6 é 60 mais a metade, 30.", r => { const a = r.pick([11, 12, 15]), b = r.int(3, 14); return q(`${a} × ${b}`, a * b); }]] },
    { id: "mult", n: "Multiplicação", c: "Multiplicação e tabuada", passos: [
      ["Com zeros", "Multiplique sem os zeros e ponha todos no fim: 30 × 40 = 12 com dois zeros.", r => { const a = r.int(2, 9) * r.pick([10, 100]), b = r.int(2, 9) * r.pick([1, 10]); return q(`${fmt(a)} × ${b}`, a * b); }],
      ["Dois algarismos por um", "Separe dezena e unidade: 34 × 6 = 180 + 24.", r => { const a = r.int(13, 59), b = r.int(3, 9); return q(`${a} × ${b}`, a * b); }],
      ["Por 5, 25 e 50", "Por 5: metade e um zero. Por 25: divida por 4 e ponha dois zeros.", r => { const b = r.pick([5, 25, 50]), a = b === 25 ? 4 * r.int(3, 20) : 2 * r.int(6, 40); return q(`${a} × ${b}`, a * b); }],
      ["Por 9, 11 e 99", "Use o vizinho redondo: 23 × 11 = 230 + 23. E 23 × 9 = 230 − 23.", r => { const b = r.pick([9, 11, 99]), a = r.int(12, 45); return q(`${a} × ${b}`, a * b); }],
      ["Dois por dois", "Quebre um deles: 14 × 13 = 140 + 42.", r => { const a = r.int(12, 25), b = r.int(12, 19); return q(`${a} × ${b}`, a * b); }]] },
    { id: "div", n: "Divisão", c: "Divisão", passos: [
      ["Tabuada ao contrário", "Pergunte: quantas vezes o 7 cabe em 42?", r => { const b = r.int(2, 9), a = r.int(2, 10); return q(`${a * b} ÷ ${b}`, a); }],
      ["Dois algarismos por um", "Tire um pedaço redondo: 84 ÷ 6 = 60 ÷ 6 + 24 ÷ 6 = 10 + 4.", r => { const b = r.int(2, 7), a = r.int(11, Math.floor(99 / b)); return q(`${a * b} ÷ ${b}`, a); }],
      ["Por 10, 100 e 5", "Por 5: divida por 10 e dobre. 130 ÷ 5 = 13 × 2.", r => { const b = r.pick([5, 5, 10, 100]), a = r.int(12, 90); return q(`${fmt(a * b)} ÷ ${b}`, a); }],
      ["Por 4 e 8", "Por 4 é metade da metade. Por 8, metade três vezes.", r => { const b = r.pick([4, 8]), a = r.int(12, 60); return q(`${a * b} ÷ ${b}`, a); }],
      ["Por dois algarismos", "Simplifique os dois: 540 ÷ 36 = 270 ÷ 18 = 30 ÷ 2 = 15.", r => { const b = r.pick([12, 14, 15, 16, 18, 20, 24, 25]), a = r.int(6, 25); return q(`${a * b} ÷ ${b}`, a); }]] },
    { id: "ordem", n: "Contas misturadas (ordem certa)", c: "Expressões numéricas", passos: [
      ["Vezes antes de mais", "Multiplique primeiro, mesmo que a soma venha antes: 4 + 3 × 5 = 4 + 15.", r => { const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9); return r.f() < 0.5 ? q(`${a} + ${b} × ${c}`, a + b * c) : q(`${b} × ${c} + ${a}`, a + b * c); }],
      ["Duas multiplicações", "Resolva cada multiplicação, guarde os dois resultados e junte.", r => { let a, b, c, d; do { a = r.int(3, 9); b = r.int(3, 9); c = r.int(2, 6); d = r.int(2, 6); } while (a * b <= c * d); return r.f() < 0.5 ? q(`${a} × ${b} − ${c} × ${d}`, a * b - c * d) : q(`${a} × ${b} + ${c} × ${d}`, a * b + c * d); }],
      ["Com parênteses", "Primeiro o que está dentro dos parênteses.", r => { const b = r.int(2, 9), a = r.int(b + 2, 18), c = r.int(2, 9); return r.f() < 0.5 ? q(`(${a} + ${b}) × ${c}`, (a + b) * c) : q(`(${a} − ${b}) × ${c}`, (a - b) * c); }],
      ["Com divisão", "Vezes e dividido têm a mesma força: faça da esquerda para a direita.", r => { const d = r.int(2, 9), e = r.int(2, 9), a = r.int(3, 9), b = r.int(3, 9); return r.f() < 0.5 ? q(`${a} × ${b} + ${d * e} ÷ ${d}`, a * b + e) : q(`${a} × ${b} − ${d * e} ÷ ${d}`, a * b - e); }],
      ["Com potência e raiz", "Potência e raiz vêm antes de tudo: 3² + √49 × 2 = 9 + 14.", r => { const a = r.int(3, 10), b = r.int(2, 12), c = r.int(2, 6); return r.f() < 0.5 ? q(`${a}² + √${b * b} × ${c}`, a * a + b * c) : q(`${c} × ${a}² − √${b * b}`, c * a * a - b); }]] },
    { id: "pot", n: "Potências e raízes", c: "Potenciação, radiciação e propriedades", passos: [
      ["Quadrados", "Quadrado é o número vezes ele mesmo: 7² = 7 × 7, não 7 × 2.", r => { const a = r.int(2, 25); return pot(a, 2); }],
      ["Raiz quadrada", "Pergunte: que número vezes ele mesmo dá isso?", r => raizq(r.f() < 0.7 ? r.int(2, 15) : 10 * r.int(2, 9))],
      ["Cubos e outras potências", "Dobre passo a passo: 2, 4, 8, 16, 32. Todo número (menos o 0) elevado a 0 dá 1.", r => r.pick([() => pot(2, r.int(3, 10)), () => pot(3, r.int(3, 4)), () => pot(10, r.int(3, 6)), () => pot(r.pick([4, 5, 6]), 3), () => pot(r.int(2, 9), 0), () => pot(r.int(11, 19), 1)])()],
      ["Raízes maiores", "Ache entre quais dezenas ela está. √576 fica entre 20 e 30 e termina em 4 ou 6.", r => raizq(r.int(16, 45))],
      ["Juntando tudo", "Resolva cada pedaço antes de somar ou subtrair.", r => { const a = r.int(4, 12), b = r.int(2, 9), c = r.int(2, 12); return r.pick([() => q(`√${a * a} + ${b}²`, a + b * b), () => q(`${a}² − √${c * c}`, a * a - c), () => q(`√${a * a} × √${c * c}`, a * c)])(); }]] },
    { id: "fracde", n: "Fração de um número", c: "Frações e operações fundamentais", passos: [
      ["Metade, terço e quarto", "Um quarto é a metade da metade.", r => { const d = r.pick([2, 3, 4]), k = r.int(4, 30); return q(`1/${d} de ${d * k}`, k); }],
      ["Outras partes", "1/5 de um número é dividir por 5.", r => { const d = r.int(5, 10), k = r.int(3, 15); return q(`1/${d} de ${d * k}`, k); }],
      ["Mais de uma parte", "Ache uma parte e multiplique: 3/4 de 20 = 5 × 3.", r => { let [n, d] = irr(r, 6); if (n === 1) { d = r.pick([3, 4, 5]); n = d - 1; } const k = r.int(3, 15); return q(`${n}/${d} de ${d * k}`, n * k); }],
      ["Números maiores", "Divida primeiro, multiplique depois: os números ficam pequenos.", r => { let n, d; do [n, d] = irr(r, 10); while (n === 1 || d < 4); const k = 10 * r.int(2, 9); return q(`${n}/${d} de ${fmt(d * k)}`, n * k); }],
      ["De volta ao todo", "Se 3/4 valem 27, uma parte vale 9 e o todo tem 4 partes: 36.", r => { let n, d; do [n, d] = irr(r, 8); while (n === 1); const k = r.int(2, 12); return q(`${n}/${d} de um número é ${n * k}. Qual é o número?`, d * k); }]] },
    { id: "fracsoma", n: "Frações: somar e subtrair", c: "Frações e operações fundamentais", passos: [
      ["Mesmo denominador", "O de baixo não muda: some só os de cima e simplifique.", r => { const d = r.int(3, 12), a = r.int(1, d - 1), b = r.int(1, d - 1); return a > b && r.f() < 0.5 ? f(`${a}/${d} − ${b}/${d}`, a - b, d) : f(`${a}/${d} + ${b}/${d}`, a + b, d); }],
      ["Um cabe no outro", "Mude só a menor: 1/2 + 1/4 = 2/4 + 1/4.", r => { const d = r.int(2, 5), m = r.int(2, 4), a = r.int(1, d - 1), b = r.int(1, d * m - 1), D = d * m; return a * m > b && r.f() < 0.5 ? f(`${a}/${d} − ${b}/${D}`, a * m - b, D) : f(`${a}/${d} + ${b}/${D}`, a * m + b, D); }],
      ["Uma parte de cada", "Com 1 em cima: some os de baixo e ponha sobre o produto. 1/3 + 1/4 = 7/12.", r => { const a = r.int(2, 9), b = r.int(a + 1, 11); return r.f() < 0.5 ? f(`1/${a} + 1/${b}`, a + b, a * b) : f(`1/${a} − 1/${b}`, b - a, a * b); }],
      ["Denominadores diferentes", "Multiplique em cruz: 2/3 + 1/4 = (8 + 3)/12.", r => { let a, b, c, d; do { [a, b] = irr(r, 6); [c, d] = irr(r, 6); } while (b === d); return a * d > b * c && r.f() < 0.5 ? f(`${a}/${b} − ${c}/${d}`, a * d - b * c, b * d) : f(`${a}/${b} + ${c}/${d}`, a * d + b * c, b * d); }],
      ["Inteiro com fração", "Troque 1 inteiro pela fração cheia: 2 − 3/5 = 1 + 5/5 − 3/5 = 7/5.", r => { const [a, b] = irr(r, 8), n = r.int(1, 5); return r.f() < 0.6 ? f(`${n} − ${a}/${b}`, n * b - a, b) : f(`${n} + ${a}/${b}`, n * b + a, b); }]] },
    { id: "fracmult", n: "Frações: multiplicar e dividir", c: "Frações e operações fundamentais", passos: [
      ["Fração vezes inteiro", "Multiplique só o de cima: 2/7 × 3 = 6/7.", r => { const [a, b] = irr(r, 9), n = r.int(2, 6); return f(`${a}/${b} × ${n}`, a * n, b); }],
      ["Fração vezes fração", "Em cima com em cima, embaixo com embaixo.", r => { const [a, b] = irr(r, 6), [c, d] = irr(r, 6); return f(`${a}/${b} × ${c}/${d}`, a * c, b * d); }],
      ["Simplifique antes", "Corte em cruz antes de multiplicar: em 3/8 × 4/9, o 3 corta com o 9 e o 4 com o 8.", r => { let a, b, c, d; do { [a, b] = irr(r, 12); [c, d] = irr(r, 12); } while (mdc(a, d) === 1 || mdc(b, c) === 1); return f(`${a}/${b} × ${c}/${d}`, a * c, b * d); }],
      ["Fração dividida por inteiro", "Dividir por 3 é pegar um terço: multiplique o de baixo por 3.", r => { const [a, b] = irr(r, 9), n = r.int(2, 6); return f(`${a}/${b} ÷ ${n}`, a, b * n); }],
      ["Dividir por fração", "Repita a primeira e multiplique pela segunda virada.", r => { let a, b, c, d; do { [a, b] = irr(r, 7); [c, d] = irr(r, 7); } while (a === c && b === d); return f(`${a}/${b} ÷ ${c}/${d}`, a * d, b * c); }]] },
    { id: "dec", n: "Números com vírgula", c: "Números decimais", passos: [
      ["Somar", "Junte os inteiros e depois os décimos: 2,7 + 1,5 = 3 + 1,2.", r => { const a = r.int(3, 89) / 10, b = r.int(3, 59) / 10; return q(`${fmt(a)} + ${fmt(b)}`, a + b); }],
      ["Subtrair", "Suba até o inteiro: de 2,8 até 5 faltam 0,2 + 2.", r => { const b = r.int(4, 59) / 10, a = b + r.int(3, 49) / 10; return q(`${fmt(r4(a))} − ${fmt(b)}`, a - b); }],
      ["Vezes e dividido por 10 e 100", "A vírgula anda uma casa para cada zero: direita no vezes, esquerda no dividido.", r => { const a = r.int(12, 985) / r.pick([10, 100]), k = r.pick([10, 100]); return r.f() < 0.5 ? q(`${fmt(a)} × ${k}`, a * k) : q(`${fmt(r4(a * 10))} ÷ ${k}`, a * 10 / k); }],
      ["Vezes inteiro", "0,5 é metade, 0,25 é um quarto, 1,5 é o número mais a metade.", r => { const a = r.pick([0.5, 0.25, 1.5, 2.5, 0.2, 0.75]), n = a === 0.25 || a === 0.75 ? 4 * r.int(2, 15) : a === 0.2 ? 5 * r.int(2, 12) : 2 * r.int(3, 20); return q(`${fmt(a)} × ${n}`, a * n); }],
      ["Dividir por decimal", "Dividir por 0,5 é dobrar. Por 0,25 é multiplicar por 4. Por 0,1, por 10.", r => { const b = r.pick([0.5, 0.25, 0.1, 0.2]), a = r.int(3, 40); return q(`${a} ÷ ${fmt(b)}`, a / b); }]] },
    { id: "porc", n: "Porcentagem", c: "Porcentagem e juros simples", passos: [
      ["50%, 10% e 1%", "50% é metade. 10% é dividir por 10. 1% é dividir por 100.", r => { const p = r.pick([50, 10, 1]), v = p === 50 ? 2 * r.int(7, 90) : p === 10 ? 10 * r.int(3, 60) : 100 * r.int(2, 30); return q(`${p}% de ${fmt(v)}`, p * v / 100); }],
      ["25%, 20% e 5%", "25% é um quarto. 20% é o dobro de 10%. 5% é a metade de 10%.", r => { const p = r.pick([25, 20, 5]), v = p === 25 ? 4 * r.int(5, 60) : 20 * r.int(2, 30); return q(`${p}% de ${fmt(v)}`, p * v / 100); }],
      ["Montando a partir de 10%", "30% são três vezes 10%. 15% é 10% mais a metade disso.", r => { const p = r.pick([30, 40, 60, 70, 75, 15, 35]), v = 20 * r.int(2, 30); return q(`${p}% de ${fmt(v)}`, p * v / 100); }],
      ["Aumento e desconto", "Desconto de 20%: sobra 80%. Ache 10% e multiplique por 8.", r => { const p = r.pick([10, 20, 25, 30, 50]), v = 20 * r.int(2, 25); return r.f() < 0.5 ? q(`R$ ${v} com ${p}% de desconto. Quanto fica?`, v - p * v / 100) : q(`R$ ${v} com ${p}% de aumento. Quanto fica?`, v + p * v / 100); }],
      ["Quantos por cento?", "Veja que fração é: 12 de 48 é um quarto, 25%.", r => { const p = r.pick([5, 10, 20, 25, 30, 40, 50, 60, 75, 80]), v = 20 * r.int(1, 15); return q(`${fmt(p * v / 100)} é quantos por cento de ${v}?`, p); }]] },
    { id: "neg", n: "Números negativos", c: "Números inteiros, racionais, irracionais", passos: [
      ["Passando do zero", "Desça até o zero e continue: 5 − 8 desce 5 e depois mais 3.", r => { const a = r.int(1, 20), b = r.int(a + 1, a + 20); return q(`${a} − ${b}`, a - b); }],
      ["Começando negativo", "Pense em dívida: −7 + 10 é pagar 7 e ficar com 3. −7 − 4 é dever mais.", r => { const a = r.int(2, 25), b = r.int(2, 25); return r.f() < 0.5 ? q(`−${a} + ${b}`, b - a) : q(`−${a} − ${b}`, -a - b); }],
      ["Menos com menos", "Tirar uma dívida é ganhar: 5 − (−3) = 5 + 3.", r => { const a = r.int(-15, 15) || 6, b = r.int(2, 18); return r.f() < 0.65 ? q(`${a < 0 ? "−" + -a : a} − (−${b})`, a + b) : q(`${a < 0 ? "−" + -a : a} + (−${b})`, a - b); }],
      ["Vezes e dividido", "Sinais iguais dão mais, sinais diferentes dão menos.", r => { const a = r.int(2, 12), b = r.int(2, 9), s = r.pick([-1, 1]); return r.f() < 0.5 ? q(`−${a} × ${ng(s * b)}`, -a * s * b) : q(`−${a * b} ÷ ${ng(s * b)}`, -a * s); }],
      ["Tudo junto", "Primeiro o vezes, com o sinal dele. Depois some.", r => { const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 20); return r.pick([() => q(`−${a} × ${b} + ${c}`, -a * b + c), () => q(`${c} − ${a} × ${b}`, c - a * b), () => q(`−${a} × (−${b}) − ${c}`, a * b - c)])(); }]] },
    { id: "eq", n: "Equações", c: "Equações do 1º grau e manipulação algébrica", passos: [
      ["Uma conta de somar", "O que está somando passa tirando. Teste a resposta no lugar do x.", r => { const x = r.int(2, 30), a = r.int(2, 25); return r.f() < 0.5 ? q(`x + ${a} = ${x + a}. Quanto vale x?`, x) : q(`x − ${a} = ${x}. Quanto vale x?`, x + a); }],
      ["Uma conta de vezes", "O que está multiplicando passa dividindo, e vice-versa.", r => { const a = r.int(2, 9), x = r.int(3, 12); return r.f() < 0.6 ? q(`${a}x = ${a * x}. Quanto vale x?`, x) : q(`x/${a} = ${x}. Quanto vale x?`, a * x); }],
      ["Dois passos", "Primeiro tire o que está somado, depois divida.", r => { const a = r.int(2, 9), x = r.int(2, 12), b = r.int(1, 20); return r.f() < 0.5 ? q(`${a}x + ${b} = ${a * x + b}. Quanto vale x?`, x) : q(`${a}x − ${b} = ${ng(a * x - b).replace(/[()]/g, "")}. Quanto vale x?`, x); }],
      ["x dos dois lados", "Junte os x de um lado: 5x = 3x + 8 vira 2x = 8.", r => { const c = r.int(2, 6), a = c + r.int(1, 5), x = r.int(2, 10), b = r.int(1, 12), d = (a - c) * x + b; return q(`${a}x + ${b} = ${c}x + ${d}. Quanto vale x?`, x); }],
      ["Com parênteses ou fração", "Desfaça de fora para dentro: 3(x + 2) = 21 vira x + 2 = 7.", r => { const a = r.int(2, 8), x = r.int(2, 12), b = r.int(1, 9); return r.f() < 0.5 ? q(`${a}(x + ${b}) = ${a * (x + b)}. Quanto vale x?`, x) : q(`x/${a} + ${b} = ${x + b}. Quanto vale x?`, a * x); }]] },
    { id: "prop", n: "Proporção e regra de três", c: "Razão, proporção e regra de três", passos: [
      ["Dobro e triplo", "Veja quantas vezes a quantidade cresceu e multiplique o preço por isso.", r => { const n = r.int(2, 6), k = r.int(2, 5), v = r.int(3, 20); return q(`${n} cadernos custam R$ ${v}. Quanto custam ${n * k}, em reais?`, v * k); }],
      ["Passando por 1", "Ache o valor de uma unidade primeiro.", r => { const n = r.int(2, 8), u = r.int(2, 12); let m; do m = r.int(2, 11); while (m === n); return q(`${n} lanches custam R$ ${n * u}. Quanto custam ${m}, em reais?`, u * m); }],
      ["Frações iguais", "O que multiplica embaixo multiplica em cima.", r => { const [a, b] = irr(r, 9), k = r.int(3, 12); return r.f() < 0.5 ? q(`${a}/${b} = ?/${b * k}. Que número falta?`, a * k) : q(`${a}/${b} = ${a * k}/?. Que número falta?`, b * k); }],
      ["Quanto mais, menos", "O total de trabalho não muda: 4 pessoas × 6 dias = 24.", r => { let a, d, b; do { a = r.int(2, 12); d = r.int(2, 15); b = r.int(2, 20); } while (a === b || (a * d) % b); return q(`${a} pessoas fazem um serviço em ${d} dias. Em quantos dias ${b} pessoas fazem?`, a * d / b); }],
      ["Velocidade e tempo", "Meia hora é metade da distância de uma hora; 15 minutos, um quarto.", r => { const v = 20 * r.int(2, 6), t = r.pick([15, 30, 45, 90, 120, 150]); return q(`A ${v} km/h, quantos km você anda em ${t} minutos?`, v * t / 60); }]] }
  ];
  /* a última lista mistura as outras, passo a passo: na prova ninguém avisa qual conta é */
  CABECA.push({ id: "mistura", n: "Tudo misturado", passos: ["Passo 1 de todas", "Passo 2 de todas", "Passo 3 de todas", "Passo 4 de todas", "Passo 5 de todas"].map((t, i) => [t, "Antes de calcular, diga para você que tipo de conta é.", null]) });
  const porId = id => CABECA.find(l => l.id === id);
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 2147483646 + 1; };
  /* tamanho aproximado da conta, para o passo começar pelas menores */
  /* arredondado: o último dígito do Math.log2 varia de navegador para navegador, e a ordem da lista não pode variar */
  const peso = ex => Math.round(1e6 * (ex.p.match(/\d+(?:[.,]\d+)*/g) || []).reduce((a, n) => a + n.replace(/\D/g, "").length * 10 + Math.log2(1 + parseFloat(n.replace(/\./g, "").replace(",", "."))), 0));

  /* v = número da lista: terminou a 1, vem a 2 com contas novas, sem fim. Cada número é uma lista fixa (mesma semente
     em qualquer aparelho) e evita repetir o que caiu na lista anterior, enquanto o passo tiver contas diferentes. */
  const cache = {}, nv = v => (Number.isInteger(v) && v > 1 && v < 1e9 ? v : 1), ch = (id, v) => (v > 1 ? id + ":v" + v : id);
  const antes = (v, f) => (v > 1 && v % 10 !== 1 ? new Set(f(v - 1).map(E.chave)) : new Set());
  /* a conta que aparece resolvida na própria dica não entra na lista */
  const naDica = (ex, d) => { const t = " " + d, i = t.indexOf(ex.p), n = i + ex.p.length; if (i < 1 || /[\d.,]/.test(t[i - 1]) || /[\d,]/.test(t[n] || "")) return false;
    const a = E.resposta(ex), r = t.slice(n); for (let k = r.indexOf("= " + a); k >= 0; k = r.indexOf("= " + a, k + 1)) if (!/[\d,\/]/.test(r[k + 2 + a.length] || "")) return true; return false; };
  function cabeca(id, v) {
    v = nv(v); const chv = ch(id, v); if (cache[chv]) return cache[chv];
    const l = porId(id); if (!l) return null;
    const out = [], vistos = new Set(), r = E.rng(hash("cabeca:" + chv)), ant = antes(v, n => cabeca(id, n));
    l.passos.forEach((ps, i) => {
      const bloco = [], fontes = id === "mistura" ? r.emb(CABECA.filter(x => x.id !== "mistura")) : null;
      for (let t = 0; bloco.length < POR_PASSO && t < 5000; t++) {
        const fo = fontes && fontes[bloco.length % fontes.length], ex = (fo ? fo.passos[i][2] : ps[2])(r);
        if (vistos.has(ex.p) || naDica(ex, fo ? fo.passos[i][1] : ps[1]) || (t < 2500 && ant.has(E.chave(ex)))) continue;
        vistos.add(ex.p); if (fo) { ex.de = fo.n; ex.dica = fo.passos[i][1]; } else ex.dica = ps[1];
        ex.passo = i; bloco.push(ex);
      }
      if (!fontes) { bloco.sort((a, b) => peso(a) - peso(b)); for (let k = 0; k < bloco.length; k += 5) out.push(...r.emb(bloco.slice(k, k + 5))); }
      else out.push(...bloco);
    });
    return (cache[chv] = out);
  }
  /* itens = [{i, g}] do habilidades.json; ids = "papel:" + conteúdo */
  function papel(c, itens, v) {
    v = nv(v); const id = ch("papel:" + c, v); if (cache[id]) return cache[id];
    const l = (itens || []).filter(x => x.g), out = [], ja = new Set(); if (!l.length) return null;
    const ant = antes(v, n => papel(c, itens, n));
    PAPEL.forEach((n, i) => { let k = 0; for (let s = 0; k < n && s < 60; s++) for (const ex of E.sessao(l, n, hash(id + ":" + i + ":" + s), i + 1)) { if (k >= n || ja.has(E.chave(ex)) || (s < 30 && ant.has(E.chave(ex)))) continue; ja.add(E.chave(ex)); ex.passo = i; out.push(ex); k++; } });
    return (cache[id] = out);
  }
  const passosDe = id => { if (!String(id).startsWith("papel:")) return (porId(id) || { passos: [] }).passos.map((p, i) => ({ t: p[0], d: p[1], ini: i * POR_PASSO, n: POR_PASSO })); let a = 0; return PAPEL.map((n, i) => { const o = { t: NOME_PAPEL[i], d: "", ini: a, n }; a += n; return o; }); };

  /* ---------- progresso: { [id]: { v: volta atual, r: { [volta]: { [k]: [ok, tentativas, ts] } }, s: [{ts, p, n, ok, seg}] } } ----------
     Terminar a lista e abrir a próxima é outra volta (contas novas); as anteriores ficam. A junção une tudo e fica com a resposta mais recente. */
  const obj = x => x && typeof x === "object" && !Array.isArray(x);
  const respOk = a => Array.isArray(a) && a.length >= 3 && a.slice(0, 3).every(Number.isFinite);
  function limpar(x) {
    const o = {}; if (!obj(x)) return o;
    for (const id of Object.keys(x)) { const l = x[id]; if (!obj(l)) continue;
      const n = Object.assign({}, l, { v: Number.isInteger(l.v) && l.v > 0 ? l.v : 1, r: {}, s: Array.isArray(l.s) ? l.s.filter(z => obj(z) && Number.isFinite(z.ts)) : [] });
      if (obj(l.r)) for (const v of Object.keys(l.r)) { if (!obj(l.r[v])) continue; n.r[v] = {}; for (const k of Object.keys(l.r[v])) if (respOk(l.r[v][k])) n.r[v][k] = l.r[v][k]; }
      o[id] = n; }
    return o;
  }
  function mesclar(a, b) {
    a = limpar(a); b = limpar(b); const o = Object.assign({}, b, a);
    for (const id of Object.keys(b)) { const x = a[id], y = b[id]; if (!x) continue;
      const z = Object.assign({}, y, x, { v: Math.max(x.v, y.v), r: {}, s: [] });
      for (const v of new Set(Object.keys(x.r).concat(Object.keys(y.r)))) { const p = x.r[v] || {}, w = y.r[v] || {}, m = Object.assign({}, w, p); for (const k of Object.keys(w)) if (p[k] && w[k][2] > p[k][2]) m[k] = w[k]; z.r[v] = m; }
      const vis = new Set(); z.s = x.s.concat(y.s).filter(e => { const c = e.ts + "|" + e.p; return vis.has(c) ? false : vis.add(c); }).sort((p, w) => p.ts - w.ts);
      o[id] = z; }
    return o;
  }
  /* v é opcional: sem ele, vale a volta atual */
  const atual = (S, id, v) => { const l = (S || {})[id]; return (l && l.r && l.r[v || l.v]) || {}; };
  function anotar(S, id, k, ok, ts, v) { const l = S[id] || (S[id] = { v: 1, r: {}, s: [] }), n = v || l.v, r = l.r[n] || (l.r[n] = {}), a = r[k]; r[k] = [ok ? 1 : 0, (a ? a[1] : 0) + 1, ts || Date.now()]; return r[k]; }
  function resumo(S, id, n) { const r = atual(S, id); let feitos = 0, ok = 0; for (let k = 0; k < n; k++) if (r[k]) { feitos++; if (r[k][0]) ok++; } return { feitos, ok, n, errados: feitos - ok, volta: ((S || {})[id] || {}).v || 1 }; }
  const resumoPasso = (S, id, ps, v) => { const r = atual(S, id, v); let feitos = 0, ok = 0; for (let k = ps.ini; k < ps.ini + ps.n; k++) if (r[k]) { feitos++; if (r[k][0]) ok++; } return { feitos, ok, n: ps.n }; };
  /* fila do que resolver: "novos" (ainda sem resposta, do passo) ou "errados" (da lista toda) */
  const fila = (S, id, ini, n, tipo, v) => { const r = atual(S, id, v), o = []; for (let k = ini; k < ini + n; k++) if (tipo === "errados" ? r[k] && !r[k][0] : !r[k]) o.push(k); return o; };
  function novaVolta(S, id) { const l = S[id]; if (l) l.v++; return l; }

  const api = { CABECA, POR_PASSO, PAPEL, NOME_PAPEL, porId, cabeca, papel, passosDe, hash, limpar, mesclar, atual, anotar, resumo, resumoPasso, fila, novaVolta };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Listas = api;
})(typeof self !== "undefined" ? self : this);
