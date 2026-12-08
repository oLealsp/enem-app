/* Geradores de exercícios de Matemática básica e Matemática (corrigidos na hora, infinitos).
   Cada gerador recebe o sorteio (r) e os ajudantes (h) e devolve {p: enunciado, r: resposta | c: alternativa certa,
   alts?, t?: 'num'|'frac'|'alt', tol?, sol: resolução passo a passo}. Registro em exercicios-logica.js. */
(function (raiz) {
  "use strict";
  const E = typeof module !== "undefined" && module.exports ? require("./exercicios-logica.js") : raiz.Exercicios;
  const { fmt, dinheiro, fracStr, mdc, mmc, alternativas, fr, comNiveis } = E.H;
  const plano = E.plano;
  /* geradores com níveis (comNiveis) recebem nv = 1 fixar, 2 aplicar, 3 ENEM e devolvem também
     dica (primeiro passo, sem a resposta), como (como pensar), passos, porque ({alternativa: motivo}) e vis (desenhos de visual.js) */
  const naoQuadrado = (r, lo, hi) => { let n = r.int(lo, hi); while (Number.isInteger(Math.sqrt(n))) n = r.int(lo, hi); return n; };
  /* dois números sem raiz exata cujo produto tem raiz exata (√2 · √8 = 4) */
  /* fração simplificada para mostrar empilhada (inteiro fica inteiro) */
  const frS = (n, d) => { const t = fracStr(n, d); return t.includes("/") ? fr(t.split("/")[0], t.split("/")[1]) : t; };
  const parQuadrado = r => { const k = r.pick([2, 3, 5, 6, 7]), s = r.int(1, 3); let t = r.int(1, 3); if (t === s) t = s === 3 ? 1 : s + 1; return [k * s * s, k * t * t]; };
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const sup = n => String(n).split("").map(c => SUP[c] || c).join("");
  const par = x => (x < 0 ? "(" + fmt(x) + ")" : fmt(x));
  const fat = n => (n <= 1 ? 1 : n * fat(n - 1));
  const comb = (n, k) => fat(n) / (fat(k) * fat(n - k));
  // o 1e-9 corrige erros de ponto flutuante (28,875 guardado como 28,87499…)
  const r2 = x => Math.round((x + Math.sign(x) * 1e-9) * 100) / 100;
  const frac = (n, d, sol, p, extra) => Object.assign({ p, t: "frac", r: [n, d], sol }, extra || {});
  const num = (p, r, sol, tol) => (tol == null ? { p, r, sol } : { p, r, sol, tol });
  const alt = (r, p, certa, erradas, sol) => Object.assign({ p, sol }, alternativas(r, certa, erradas));
  /* com níveis: enunciado, resposta e o resto (dica, como, passos, porque, vis) num objeto */
  const nx = (p, resp, extra, tol) => Object.assign(num(p, resp, "", tol), extra);
  const ax = (r, p, certa, erradas, extra) => Object.assign(alt(r, p, certa, erradas, ""), extra);
  const fatores = n => { const o = []; for (let p = 2; n > 1; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
  const fatStr = n => { const f = fatores(n), c = {}; f.forEach(p => (c[p] = (c[p] || 0) + 1)); return Object.keys(c).map(p => p + (c[p] > 1 ? sup(c[p]) : "")).join(" × "); };
  const ehPrimo = n => n > 1 && fatores(n).length === 1;
  const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];

  /* 2º grau: equação escrita e parábola com as raízes marcadas */
  const eq2 = (a, b, c) => { const co = (v, x) => (v === 1 ? "" : v === -1 ? "−" : fmt(v)) + x, t = (v, x) => (v === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${x ? co(Math.abs(v), x) : fmt(Math.abs(v))}`); return `${co(a, "x²")}${t(b, "x")}${t(c, "")} = 0`; };
  const parab = (a, b, c, raizes) => { const f = x => a * x * x + b * x + c, xv = -b / (2 * a), xs = raizes.concat([xv]), lo = Math.min(...xs) - 2.5, hi = Math.max(...xs) + 2.5, ys = [f(lo), f(hi), f(xv), 0], y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * 0.1 || 1, rs = raizes.map(x => fmt(r2(x)));
    return { t: "grafico", fns: [{ tipo: "quad", a, b, c }], xmin: lo, xmax: hi, ymin: y0 - pad, ymax: y1 + pad, pts: raizes.map((x, i) => ({ x, y: 0, rot: rs[i] })), leg: raizes.length === 2 ? `A parábola corta o eixo x nas raízes ${rs[0]} e ${rs[1]}.` : raizes.length === 1 ? `Encosta no eixo x só em ${rs[0]}: uma raiz.` : "Não toca o eixo x: nenhuma raiz real." }; };


  const G = {
    /* ================= Matemática básica ================= */
    /* ================= Matemática básica: adição e subtração (3 níveis) ================= */
    soma: comNiveis((r, h, nv) => {
      const como = ["Arme a conta com unidade embaixo de unidade, dezena embaixo de dezena.", "Some da direita para a esquerda; passou de 9, escreva a unidade e \"vai um\" para a casa seguinte.", "Confira estimando: arredonde as parcelas e veja se o resultado bate."];
      if (nv === 3) { const c = r.int(30, 99) * 100 + r.pick([0, 0, 50]), b = r.int(1100, c - 500), a = c - b;
        return nx(`Que número somado com ${fmt(b)} dá ${fmt(c)}?`, a, { dica: "A parte que falta numa soma se acha com subtração.", como: como.concat(["Parcela desconhecida = total − parcela conhecida."]), passos: [`? + ${fmt(b)} = ${fmt(c)} → ? = ${fmt(c)} − ${fmt(b)}.`, `${fmt(c)} − ${fmt(b)} = ${fmt(a)}.`, `Confere: ${fmt(a)} + ${fmt(b)} = ${fmt(c)}.`], vis: [{ t: "conta", a: c, b, op: "−", r: a }] }); }
      const tres = nv === 2 && r.f() < 0.4, lo = nv === 1 ? 105 : 1050, hi = nv === 1 ? 989 : 9899, a = r.int(lo, hi), b = r.int(lo, hi), c = tres ? r.int(100, 999) : 0, s = a + b + c;
      return nx(tres ? `${fmt(a)} + ${fmt(b)} + ${fmt(c)}` : `${fmt(a)} + ${fmt(b)}`, s, { dica: "Comece pelas unidades e não esqueça o \"vai um\".", como,
        passos: tres ? [`${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.`, `${fmt(a + b)} + ${fmt(c)} = ${fmt(s)}.`] : [`Unidades: ${a % 10} + ${b % 10} = ${a % 10 + b % 10}${a % 10 + b % 10 > 9 ? " (vai 1)" : ""}.`, `Seguindo casa por casa: ${fmt(s)}.`, `Estimativa: ${fmt(Math.round(a / 100) * 100)} + ${fmt(Math.round(b / 100) * 100)} = ${fmt(Math.round(a / 100) * 100 + Math.round(b / 100) * 100)}, perto do resultado.`],
        vis: tres ? [] : [{ t: "conta", a, b, op: "+", r: s }] });
    }),
    subtracao: comNiveis((r, h, nv) => {
      const como = ["Arme a conta com o maior em cima.", "Se o algarismo de cima for menor, pegue 1 emprestado da casa da esquerda (vale 10 na casa da direita).", "Confira somando: resultado + o que tirou = número de cima."];
      if (nv === 3) { const a = r.int(20, 99) * 100 + r.int(0, 99), c = r.int(300, a - 300), b = a - c;
        return nx(`${fmt(a)} − ? = ${fmt(c)}. Qual é o número que falta?`, b, { dica: "Quanto foi tirado de " + fmt(a) + " para sobrar " + fmt(c) + "?", como: como.concat(["Número tirado = número de cima − resultado."]), passos: [`? = ${fmt(a)} − ${fmt(c)} = ${fmt(b)}.`, `Confere: ${fmt(a)} − ${fmt(b)} = ${fmt(c)}.`], vis: [{ t: "conta", a, b: c, op: "−", r: b }] }); }
      const a = nv === 1 ? r.int(200, 999) : r.pick([r.int(11, 90) * 100 + r.int(0, 9), r.int(1100, 9999)]), b = nv === 1 ? r.int(101, a - 10) : r.int(1001, a - 50), d = a - b;
      const zeros = /0/.test(String(a).slice(1));
      return nx(`${fmt(a)} − ${fmt(b)}`, d, { dica: zeros ? "Com zeros em cima, o empréstimo vem de mais longe: o 0 vira 9 e passa adiante." : "Comece pelas unidades e empreste quando precisar.", como,
        passos: [`Unidades: ${a % 10} ${a % 10 < b % 10 ? `< ${b % 10}: empresta, ${a % 10 + 10} − ${b % 10} = ${a % 10 + 10 - b % 10}` : `− ${b % 10} = ${a % 10 - b % 10}`}.`, `Seguindo casa por casa: ${fmt(d)}.`, `Prova: ${fmt(d)} + ${fmt(b)} = ${fmt(a)}.`], vis: [{ t: "conta", a, b, op: "−", r: d }] });
    }),
    somaMental: comNiveis((r, h, nv) => {
      const como = ["Arredonde um número para a dezena ou centena cheia e depois compense o que mudou.", "Some ou subtraia por partes: primeiro as centenas, depois as dezenas, depois as unidades.", "Junte os que formam números redondos (38 + 62 = 100)."];
      if (nv === 3) { const p = [r.int(11, 49), r.int(11, 49)].map(x => [x, 100 - x]).flat(), l = r.emb(p.slice()), s = l.reduce((a, b) => a + b, 0);
        return nx(`Faça de cabeça: ${l.join(" + ")}`, s, { dica: "Procure pares que fecham 100.", como, passos: [`Pares: ${p[0]} + ${p[1]} = 100 e ${p[2]} + ${p[3]} = 100.`, `100 + 100 = ${s}.`], vis: [] }); }
      const base = r.pick([100, 200, 300, 400, 500, 1000]), d = r.int(1, 4), a = base - d, b = r.int(13, 89);
      if (nv === 1) return nx(`Faça de cabeça: ${fmt(a)} + ${b}`, a + b, { dica: `${fmt(a)} está a ${d} de ${fmt(base)}.`, como, passos: [`Troque ${fmt(a)} por ${fmt(base)}: ${fmt(base)} + ${b} = ${fmt(base + b)}.`, `Você somou ${d} a mais; tire: ${fmt(base + b)} − ${d} = ${fmt(a + b)}.`], vis: [{ t: "reta", min: a - 5, max: base + b + 5, pts: [{ x: base, rot: fmt(base) }, { x: a + b, rot: fmt(a + b), cor: "b" }], saltos: [{ de: base, passo: b, n: 1, rot: "+" + b }, { de: base + b, passo: -d, n: 1, rot: "−" + d, cor: "b" }], leg: `Pula ${b} a partir de ${fmt(base)} e volta ${d}.` }] });
      return nx(`Faça de cabeça: ${fmt(base + b)} − ${fmt(a)}`, base + b - a, { dica: `Tire ${fmt(base)} em vez de ${fmt(a)} e depois devolva.`, como, passos: [`${fmt(base + b)} − ${fmt(base)} = ${b}.`, `Você tirou ${d} a mais; devolva: ${b} + ${d} = ${b + d}.`], vis: [] });
    }),
    probSomaSub: comNiveis((r, h, nv) => {
      const como = ["Leia e decida: juntar ou ganhar é somar; tirar, gastar ou comparar (quanto a mais, diferença) é subtrair.", "Em problemas de vários passos, faça um de cada vez e anote o resultado parcial.", "Confira se a resposta faz sentido (troco não pode ser maior que a nota)."];
      if (nv === 1) { const k = r.int(0, 1);
        if (k === 0) { const a = r.int(12, 60), b = r.int(8, 35), n = a + b < 50 ? 50 : 100; return nx(`Você compra um lanche de R$ ${a} e um suco de R$ ${b} e paga com uma nota de R$ ${n}. Qual é o troco, em reais?`, n - a - b, { dica: "Some o que gastou e tire da nota.", como, passos: [`Gasto: ${a} + ${b} = ${a + b}.`, `Troco: ${n} − ${a + b} = ${n - a - b} reais.`], vis: [] }); }
        const a = r.int(1200, 2900), b = r.int(300, 1100); return nx(`Uma cidade tem altitude de ${fmt(a)} m e outra de ${fmt(b)} m. Quantos metros a primeira está acima da segunda?`, a - b, { dica: "\"Quanto a mais\" é diferença: subtração.", como, passos: [`${fmt(a)} − ${fmt(b)} = ${fmt(a - b)} m.`], vis: [] }); }
      if (nv === 2) { const s = r.int(300, 900), mov = [["salário", r.int(14, 30) * 100], ["aluguel", -r.int(6, 12) * 100], ["mercado", -r.int(25, 70) * 10], ["pix recebido", r.int(5, 30) * 10], ["luz", -r.int(9, 25) * 10]], tot = mov.reduce((a, m) => a + m[1], s);
        return nx(`Sua conta tinha R$ ${s}. Depois: ${mov.map(([n, v]) => `${n} ${v > 0 ? "+" : "−"}R$ ${fmt(Math.abs(v))}`).join("; ")}. Qual é o saldo final, em reais? (use − se ficar negativo)`, tot, { dica: "Some todas as entradas, some todas as saídas e faça a diferença.", como,
          passos: [`Entradas: ${s} + ${mov.filter(m => m[1] > 0).map(m => fmt(m[1])).join(" + ")} = ${fmt(s + mov.filter(m => m[1] > 0).reduce((a, m) => a + m[1], 0))}.`, `Saídas: ${mov.filter(m => m[1] < 0).map(m => fmt(-m[1])).join(" + ")} = ${fmt(-mov.filter(m => m[1] < 0).reduce((a, m) => a + m[1], 0))}.`, `Saldo: ${fmt(tot)} reais.`],
          vis: [{ t: "tabela", cab: ["movimento", "valor"], lin: [["saldo inicial", fmt(s)]].concat(mov.map(([n, v]) => [n, (v > 0 ? "+" : "−") + fmt(Math.abs(v))]), [["saldo final", fmt(tot)]]), foco: 6 }] }); }
      if (r.f() < 0.5) { const n = r.int(1975, 2008), ano = 2026, faz = r.f() < 0.5;
        return nx(`Uma pessoa nasceu em ${n}${faz ? "" : " e ainda não fez aniversário este ano"}. Que idade ela ${faz ? "completa" : "tem"} em ${ano}?`, ano - n - (faz ? 0 : 1), { dica: "Faça ano atual − ano de nascimento; se o aniversário ainda não chegou, tire 1.", como, passos: [`${ano} − ${n} = ${ano - n}.`, faz ? `Completa ${ano - n} anos em ${ano}.` : `Ainda não fez aniversário: ${ano - n} − 1 = ${ano - n - 1} anos.`], vis: [] }); }
      const sal = r.int(18, 40) * 100, gastos = [["aluguel", r.int(6, 14) * 100], ["mercado", r.int(40, 90) * 10], ["transporte", r.int(15, 40) * 10], ["contas", r.int(20, 45) * 10]], tg = gastos.reduce((a, g) => a + g[1], 0), meta = r.int(2, 8) * 100, sobra = sal - tg - meta;
      return nx(`Com salário de R$ ${fmt(sal)}, uma pessoa gasta: ${gastos.map(([n, v]) => `${n} R$ ${fmt(v)}`).join(", ")}. Ela quer guardar R$ ${meta}. Quanto sobra para lazer? (use − se faltar dinheiro)`, sobra, { dica: "Some os gastos e a meta; depois tire do salário.", como, passos: [`Gastos: ${gastos.map(g => fmt(g[1])).join(" + ")} = ${fmt(tg)}.`, `Gastos + meta: ${fmt(tg)} + ${meta} = ${fmt(tg + meta)}.`, `Sobra: ${fmt(sal)} − ${fmt(tg + meta)} = ${fmt(sobra)}${sobra < 0 ? " (falta dinheiro: a meta não cabe)" : ""}.`], vis: [{ t: "colunas", rot: gastos.map(g => g[0]).concat(["guardar"]), val: gastos.map(g => g[1]).concat([meta]) }] });
    }),
    /* ---- multiplicação (3 níveis) ---- */
    tabuada: comNiveis((r, h, nv) => {
      const como = ["Multiplicar é somar parcelas iguais: 6 × 7 = 7 + 7 + 7 + 7 + 7 + 7.", "A ordem não muda o resultado (6 × 7 = 7 × 6): decore só metade da tabuada.", "Travou? Use um fato vizinho: 7 × 8 = 7 × 7 + 7, ou dobre: 4 × 8 é o dobro de 2 × 8."];
      if (nv === 1) { const a = r.int(2, 10), b = r.int(2, 10); return nx(`${a} × ${b}`, a * b, { dica: `Pense em ${a} grupos de ${b}.`, como, passos: [`${a} × ${b} = ${a * b}.`, `Pelo vizinho: ${a} × ${b - 1} = ${a * (b - 1)}, mais ${a} = ${a * b}.`], vis: [] }); }
      if (nv === 2) { const a = r.int(3, 12), b = r.int(3, 12); return nx(`? × ${b} = ${a * b}`, a, { dica: `Quantas vezes ${b} cabe em ${a * b}?`, como: como.concat(["Fator que falta: divida o produto pelo fator conhecido."]), passos: [`? = ${a * b} ÷ ${b} = ${a}.`, `Confere: ${a} × ${b} = ${a * b}.`], vis: [] }); }
      if (r.f() < 0.5) { const a = r.int(11, 19), b = r.int(3, 9); return nx(`${a} × ${b}`, a * b, { dica: `Separe ${a} em 10 + ${a - 10}.`, como, passos: [`10 × ${b} = ${10 * b}.`, `${a - 10} × ${b} = ${(a - 10) * b}.`, `${10 * b} + ${(a - 10) * b} = ${a * b}.`], vis: [{ t: "ret", w: a, h: b, rw: `10 + ${a - 10}`, rh: String(b), dentro: `${10 * b} + ${(a - 10) * b}` }] }); }
      const [x, y] = r.pick([[25, 4], [50, 2], [5, 2], [20, 5], [125, 8]]), z = r.int(3, 19), l = r.emb([x, y, z]);
      return nx(`Faça de cabeça: ${l.join(" × ")}`, x * y * z, { dica: `Procure dois números que dão um resultado redondo.`, como, passos: [`${x} × ${y} = ${x * y} (redondo).`, `${x * y} × ${z} = ${fmt(x * y * z)}.`], vis: [] });
    }),
    mult2: comNiveis((r, h, nv) => {
      const como = ["Separe um dos números em dezenas e unidades (propriedade distributiva).", "Multiplique cada parte e some os resultados.", "Estime antes: 48 × 23 é perto de 50 × 20 = 1.000."];
      if (nv === 1) { const a = r.int(12, 99), b = r.int(3, 9); return nx(`${a} × ${b}`, a * b, { dica: `${a} = ${a - a % 10} + ${a % 10}.`, como, passos: [`${a - a % 10} × ${b} = ${(a - a % 10) * b}.`, `${a % 10} × ${b} = ${(a % 10) * b}.`, `${(a - a % 10) * b} + ${(a % 10) * b} = ${a * b}.`], vis: [{ t: "conta", a, b, op: "×", r: a * b }] }); }
      if (nv === 2) { const a = r.int(102, 499), b = r.int(1, 9) * 10 + r.int(1, 9), d = b - b % 10, u = b % 10;
        return nx(`${fmt(a)} × ${b}`, a * b, { dica: `Separe ${b} em ${d} + ${u}.`, como, passos: [`${fmt(a)} × ${d} = ${fmt(a * d)}.`, `${fmt(a)} × ${u} = ${fmt(a * u)}.`, `Some: ${fmt(a * b)}.`, `Estimativa: ${fmt(Math.round(a / 100) * 100)} × ${Math.round(b / 10) * 10} = ${fmt(Math.round(a / 100) * 100 * Math.round(b / 10) * 10)}.`], vis: [{ t: "conta", a, b, op: "×", r: a * b }] }); }
      const a = r.int(13, 89), [m, k] = r.pick([[99, -1], [101, 1], [999, -1], [49, -1], [51, 1]]), base = m - k;
      return nx(`Faça de cabeça: ${a} × ${m}`, a * m, { dica: `${m} = ${base} ${k < 0 ? "−" : "+"} 1.`, como: como.concat(["Truque: multiplicar por 99 é multiplicar por 100 e tirar uma vez o número."]), passos: [`${a} × ${base} = ${fmt(a * base)}.`, `${k < 0 ? "Tire" : "Some"} ${a}: ${fmt(a * base)} ${k < 0 ? "−" : "+"} ${a} = ${fmt(a * m)}.`], vis: [] });
    }),
    mult10: comNiveis((r, h, nv) => {
      const como = ["× 10, × 100, × 1.000: acrescente 1, 2 ou 3 zeros (ou ande a vírgula 1, 2 ou 3 casas para a direita).", "× 20 = × 2 × 10; × 300 = × 3 × 100.", "Com decimal, a vírgula anda; se faltar casa, complete com zero (0,08 × 1.000 = 80)."];
      if (nv === 1) { const a = r.int(2, 999), p = r.pick([10, 100, 1000]), z = String(p).length - 1; return nx(`${fmt(a)} × ${fmt(p)}`, a * p, { dica: `Quantos zeros tem o ${fmt(p)}?`, como, passos: [`${fmt(p)} tem ${z} zero${z > 1 ? "s" : ""}: ${fmt(a)} → ${fmt(a * p)}.`], vis: [] }); }
      if (nv === 2) { const a = r.int(12, 99), d = r.int(2, 9), p = r.pick([10, 100, 1000]); return nx(`${a} × ${fmt(d * p)}`, a * d * p, { dica: `${fmt(d * p)} = ${d} × ${fmt(p)}.`, como, passos: [`${a} × ${d} = ${a * d}.`, `${a * d} × ${fmt(p)} = ${fmt(a * d * p)}.`], vis: [] }); }
      const a = r.pick([0.08, 0.5, 1.25, 3.75, 0.035, 2.4, 0.006, 12.5, 0.25, 4.5, 0.75, 7.08, 0.3, 9.99]), p = r.pick([10, 100, 1000]), v = Math.round(a * p * 1e6) / 1e6, z = String(p).length - 1;
      return nx(`${fmt(a)} × ${fmt(p)}`, v, { dica: `A vírgula anda ${z} casa${z > 1 ? "s" : ""} para a direita.`, como, passos: [`Vírgula ${z} casa${z > 1 ? "s" : ""} para a direita: ${fmt(a)} → ${fmt(v)}.`, "Se faltar algarismo, complete com zero."], vis: [] }, 1e-9);
    }),
    probMult: comNiveis((r, h, nv) => {
      const como = ["Grupos iguais, \"cada um\", \"por unidade\": multiplicação.", "Combinações (cada camisa com cada calça): multiplique as quantidades de opções.", "Vários passos: monte a cadeia (caixas × pacotes × unidades) e multiplique."];
      if (nv === 1) { const k = r.int(0, 1);
        if (k === 0) { const c = r.int(6, 30), q = r.int(12, 48); return nx(`Cada caixa tem ${c} garrafas. Quantas garrafas há em ${q} caixas?`, c * q, { dica: "Grupos iguais: multiplique.", como, passos: [`${q} × ${c} = ${fmt(c * q)}.`], vis: [] }); }
        const p = r.int(3, 45), q = r.int(4, 25); return nx(`Um caderno custa R$ ${p}. Quanto custam ${q} cadernos, em reais?`, p * q, { dica: "Preço × quantidade.", como, passos: [`${p} × ${q} = ${fmt(p * q)} reais.`], vis: [] }); }
      if (nv === 2) { if (r.f() < 0.5) { const c = r.int(3, 8), s = r.int(2, 6), t = r.int(2, 4);
          return nx(`Uma pessoa tem ${c} camisas, ${s} calças e ${t} pares de tênis. De quantas formas diferentes pode se vestir com uma peça de cada?`, c * s * t, { dica: "Cada camisa combina com cada calça, e cada dupla com cada tênis.", como, passos: [`${c} × ${s} = ${c * s} combinações de camisa e calça.`, `× ${t} tênis = ${c * s * t}.`], vis: [] }); }
        const a = r.int(4, 15), b = r.int(3, 12), p = r.pick([35, 40, 50, 60, 80]); return nx(`Uma sala de ${a} m por ${b} m vai receber piso de R$ ${p} o metro quadrado. Quanto custa o piso, em reais?`, a * b * p, { dica: "Primeiro a área (comprimento × largura), depois o preço.", como, passos: [`Área: ${a} × ${b} = ${a * b} m².`, `Custo: ${a * b} × ${p} = ${fmt(a * b * p)} reais.`], vis: [{ t: "ret", w: a, h: b, rw: a + " m", rh: b + " m", dentro: a * b + " m²" }] }); }
      const u = r.pick([6, 10, 12]), pc = r.int(4, 10), cx = r.int(5, 30), pv = r.pick([2, 3, 5]), pa = pv * r.pick([0.6, 0.75, 0.8]);
      if (r.f() < 0.5) return nx(`Um pacote tem ${u} biscoitos, uma caixa tem ${pc} pacotes e um mercado recebeu ${cx} caixas. Quantos biscoitos chegaram?`, u * pc * cx, { dica: "Biscoitos por caixa primeiro.", como, passos: [`Por caixa: ${u} × ${pc} = ${u * pc}.`, `Total: ${u * pc} × ${cx} = ${fmt(u * pc * cx)}.`], vis: [] });
      const n = r.int(3, 9) * 12, v1 = pv * n, v2 = pa * n;
      return nx(`Uma lata custa R$ ${pv} avulsa. No atacado, a caixa com 12 sai por ${dinheiro(pa * 12)}. Quanto se economiza comprando ${n} latas no atacado, em reais?`, r2(v1 - v2), { dica: "Calcule o preço de cada jeito e subtraia.", como, passos: [`Avulso: ${n} × ${pv} = ${fmt(v1)}.`, `Atacado: ${n / 12} caixas × ${dinheiro(pa * 12)} = ${dinheiro(v2)}.`, `Economia: ${dinheiro(v1)} − ${dinheiro(v2)} = ${dinheiro(r2(v1 - v2))}.`], vis: [{ t: "colunas", rot: ["avulso", "atacado"], val: [v1, r2(v2)], foco: 1 }] });
    }),
    /* ---- divisão (3 níveis) ---- */
    divResto: comNiveis((r, h, nv) => {
      const como = ["Dividendo = divisor × quociente + resto (prova real).", "O resto é sempre menor que o divisor.", "Ciclos (dias da semana, voltas, filas que se repetem): o resto da divisão diz em que ponto do ciclo você para."];
      if (nv === 3) { const D = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"], hoje = r.int(0, 6), n = r.int(15, 400), c = D[(hoje + n) % 7];
        return ax(r, `Hoje é ${D[hoje]}-feira`.replace("sábado-feira", "sábado").replace("domingo-feira", "domingo") + `. Que dia da semana será daqui a ${n} dias?`, c, D, { dica: "A semana se repete a cada 7 dias: só o resto de " + n + " ÷ 7 importa.", como, passos: [`${n} ÷ 7 = ${Math.floor(n / 7)} semanas completas e resto ${n % 7}.`, `As semanas completas voltam ao mesmo dia; ande ${n % 7} dia${n % 7 === 1 ? "" : "s"} a partir de ${D[hoje]}: ${c}.`], porque: Object.fromEntries(D.map((d, i) => [d, `Andaria ${(i - hoje + 7) % 7} dia(s), mas o resto é ${n % 7}.`])), vis: [] }); }
      const d = nv === 1 ? r.int(3, 9) : r.int(12, 35), q = nv === 1 ? r.int(12, 140) : r.int(15, 90), s = r.int(1, d - 1), n = d * q + s, pedeResto = r.f() < 0.5;
      return nx(`${fmt(n)} ÷ ${d}: qual é o ${pedeResto ? "resto" : "quociente (parte inteira)"}?`, pedeResto ? s : q, { dica: `Ache o maior múltiplo de ${d} que não passa de ${fmt(n)}.`, como, passos: [`${d} × ${q} = ${fmt(d * q)} (o próximo, ${d} × ${q + 1} = ${fmt(d * (q + 1))}, passa).`, `${fmt(n)} − ${fmt(d * q)} = ${s}: quociente ${q}, resto ${s}.`, `Prova: ${d} × ${q} + ${s} = ${fmt(n)}.`], vis: [] });
    }),
    div2: comNiveis((r, h, nv) => {
      const como = ["Divida casa por casa, da esquerda para a direita: quantas vezes o divisor cabe, multiplica, subtrai e desce o próximo algarismo.", "Se o divisor não couber, escreva 0 no quociente e desça mais um algarismo (é aí que se erra).", "Confira: quociente × divisor = dividendo."];
      if (nv === 1) { const d = r.int(2, 9), q = r.int(12, 99), n = d * q; return nx(`${fmt(n)} ÷ ${d}`, q, { dica: `Quantas vezes ${d} cabe em ${String(n).slice(0, String(n).length - 1)}?`, como, passos: [`Por partes: ${d} × ${q - q % 10} = ${d * (q - q % 10)}; sobram ${n - d * (q - q % 10)}, que é ${d} × ${q % 10}.`, `Quociente: ${q - q % 10} + ${q % 10} = ${q}.`, `Prova: ${d} × ${q} = ${fmt(n)}.`], vis: [] }); }
      if (nv === 2) { const d = r.int(12, 48), q = r.int(21, 99), n = d * q; return nx(`${fmt(n)} ÷ ${d}`, q, { dica: `Estime: ${d} perto de ${Math.round(d / 10) * 10}.`, como, passos: [`${d} × ${q - q % 10} = ${fmt(d * (q - q % 10))}; sobram ${fmt(n - d * (q - q % 10))}.`, `${fmt(n - d * (q - q % 10))} ÷ ${d} = ${q % 10}.`, `Quociente: ${q}. Prova: ${d} × ${q} = ${fmt(n)}.`], vis: [] }); }
      const d = r.int(3, 9), q = r.int(1, 9) * 100 + r.int(1, 9), n = d * q;
      return nx(`${fmt(n)} ÷ ${d}`, q, { dica: "Atenção ao zero no meio do quociente.", como, passos: [`${d} × ${Math.floor(q / 100) * 100} = ${fmt(d * Math.floor(q / 100) * 100)}; sobram ${fmt(n - d * Math.floor(q / 100) * 100)}.`, `${fmt(n - d * Math.floor(q / 100) * 100)} ÷ ${d} = ${q % 100}, que tem um algarismo só: o quociente fica ${Math.floor(q / 100)}0${q % 100}.`, `Erro comum: esquecer o 0 e responder ${Math.floor(q / 100)}${q % 100}. Prova: ${d} × ${q} = ${fmt(n)}.`], vis: [] });
    }),
    divisib: comNiveis((r, h, nv) => {
      const REG = { 2: "termina em número par (0, 2, 4, 6, 8)", 3: "a soma dos algarismos é múltipla de 3", 4: "os dois últimos algarismos formam um múltiplo de 4", 5: "termina em 0 ou 5", 6: "é divisível por 2 e por 3 ao mesmo tempo", 9: "a soma dos algarismos é múltipla de 9", 10: "termina em 0" };
      const como = ["Por 2: par. Por 5: termina em 0 ou 5. Por 10: termina em 0.", "Por 3 e por 9: some os algarismos. Por 4: olhe os dois últimos algarismos.", "Por 6: precisa ser por 2 e por 3 juntos."];
      const sa = n => String(n).split("").reduce((a, c) => a + +c, 0);
      if (nv === 3) { const k = r.pick([3, 9]); let a, b, c, x; do { a = r.int(1, 9); b = r.int(0, 9); c = r.int(0, 9); x = (k - (a + b + c) % k) % k; } while (k === 9 && x === 0);
        const forma = `${a}_${b}${c}`, soma = a + b + c, ok = Array.from({ length: 10 }, (_, y) => y).filter(y => (soma + y) % k === 0);
        if (k === 3) return nx(`O número ${forma} é divisível por 3. Qual é o MENOR algarismo que pode ocupar o lugar do _?`, ok[0], { dica: "Some os algarismos que você conhece e veja quanto falta para um múltiplo de 3.", como, passos: [`Soma conhecida: ${a} + ${b} + ${c} = ${soma}.`, `Algarismos que servem: ${ok.join(", ")} (a soma vira múltiplo de 3).`, `O menor: ${ok[0]}.`], vis: [] });
        return nx(`O número ${forma} é divisível por 9. Que algarismo ocupa o lugar do _?`, x, { dica: "A soma de todos os algarismos tem que dar múltiplo de 9.", como, passos: [`Soma conhecida: ${a} + ${b} + ${c} = ${soma}.`, `Próximo múltiplo de 9: ${soma + x}. Falta ${x}.`, `${a}${x}${b}${c}: soma ${soma + x}.`], vis: [] }); }
      const k = nv === 1 ? r.pick([2, 5, 10]) : r.pick([3, 4, 6, 9]), ok = k * r.int(12, 1100);
      const errs = []; while (errs.length < 4) { const x = nv === 2 && r.f() < 0.5 ? ok + r.pick([1, 2, k === 9 ? 3 : 1]) * r.pick([1, -1]) : r.int(100, 9999); if (x % k && !errs.includes(x) && x !== ok && x > 0) errs.push(x); }
      const pq = n => k === 3 || k === 9 ? `soma dos algarismos ${sa(n)}${sa(n) % k ? "" : " ✓"}` : k === 4 ? `termina em ${String(n).slice(-2)}${+String(n).slice(-2) % 4 ? "" : " ✓"}` : k === 6 ? `${n % 2 ? "ímpar" : "par"}, soma ${sa(n)}` : `termina em ${n % 10}`;
      return ax(r, `Qual destes números é divisível por ${k}?`, fmt(ok), errs.map(x => fmt(x)), { dica: `Regra do ${k}: ${REG[k]}.`, como, passos: [`Divisível por ${k}: ${REG[k]}.`, `${fmt(ok)}: ${pq(ok)}.`], porque: Object.fromEntries(errs.map(x => [fmt(x), pq(x) + ": não serve."])), vis: [] });
    }),
    probDiv: comNiveis((r, h, nv) => {
      const como = ["Repartir igualmente ou \"quantos cabem\": divisão.", "Olhe o resto e o que a pergunta quer: arredondar para cima (todos precisam ir) ou para baixo (só caixas completas).", "Preço por unidade = preço ÷ quantidade: serve para comparar embalagens."];
      if (nv === 1) { const p = r.int(3, 8), v = r.int(25, 240), t = p * v; return nx(`Uma conta de R$ ${fmt(t)} vai ser dividida igualmente entre ${p} amigos. Quanto paga cada um, em reais?`, v, { dica: "Repartir igualmente: divida.", como, passos: [`${fmt(t)} ÷ ${p} = ${v} reais.`, `Prova: ${p} × ${v} = ${fmt(t)}.`], vis: [] }); }
      if (nv === 2) { if (r.f() < 0.5) { const l = r.pick([12, 15, 16, 20]), n = l * r.int(2, 6) + r.int(1, l - 1), v = Math.ceil(n / l);
          return nx(`${n} pessoas vão viajar em vans de ${l} lugares. Quantas vans são necessárias, no mínimo?`, v, { dica: "Quem sobrar também precisa de lugar.", como, passos: [`${n} ÷ ${l} = ${Math.floor(n / l)}, resto ${n % l}.`, `${n % l === 1 ? "A pessoa que sobra precisa" : `As ${n % l} pessoas que sobram precisam`} de mais uma van: ${v}.`], vis: [] }); }
        const c = r.pick([6, 8, 12, 24]), n = c * r.int(5, 40) + r.int(1, c - 1);
        return nx(`Uma fábrica produziu ${n} ovos de chocolate e embala ${c} por caixa. Quantas caixas ficam completas?`, Math.floor(n / c), { dica: "Só contam as caixas cheias.", como, passos: [`${n} ÷ ${c} = ${Math.floor(n / c)}, resto ${n % c}.`, `${n % c === 1 ? "O 1 que sobra não enche" : `Os ${n % c} que sobram não enchem`} uma caixa: ${Math.floor(n / c)} completas.`], vis: [] }); }
      if (r.f() < 0.5) { const [q1, p1] = [r.pick([2, 3, 4]), r.pick([6, 8, 9, 10])], [q2, p2] = [r.pick([5, 6, 8]), r.pick([14, 15, 18, 20, 22])], u1 = p1 / q1, u2 = p2 / q2, certa = u1 < u2 ? `${q1} unidades por R$ ${p1}` : u2 < u1 ? `${q2} unidades por R$ ${p2}` : "Saem pelo mesmo preço";
        return ax(r, `Qual embalagem compensa mais: ${q1} unidades por R$ ${p1} ou ${q2} unidades por R$ ${p2}?`, certa, [`${q1} unidades por R$ ${p1}`, `${q2} unidades por R$ ${p2}`, "Saem pelo mesmo preço", "A maior sempre compensa"], { dica: "Ache o preço de uma unidade em cada.", como, passos: [`${p1} ÷ ${q1} = ${dinheiro(u1)} cada.`, `${p2} ÷ ${q2} = ${dinheiro(u2)} cada.`, `Mais barata por unidade: ${certa}.`], porque: { "A maior sempre compensa": "Nem sempre: compare o preço por unidade." }, vis: [{ t: "colunas", rot: [`${q1} un.`, `${q2} un.`], val: [r2(u1), r2(u2)], foco: u1 <= u2 ? 0 : 1, leg: "Preço por unidade, em reais." }] }); }
      const km = r.int(30, 80) * 10, l = r.pick([25, 32, 40, 50]), kpl = km / l;
      return nx(`Um carro rodou ${km} km e gastou ${l} litros de gasolina. Quantos km ele faz por litro? (até 2 casas)`, r2(kpl), { dica: "Consumo = distância ÷ litros.", como, passos: [`${km} ÷ ${l} = ${fmt(kpl, 2)} km/L.`], vis: [] }, 0.011);
    }),
    ordemOps: comNiveis((r, h, nv) => {
      const como = ["Ordem: 1º parênteses, 2º potências e raízes, 3º multiplicações e divisões (da esquerda para a direita), 4º somas e subtrações (da esquerda para a direita).", "Resolva uma etapa por vez e reescreva a expressão.", "Erro clássico: fazer a soma antes da multiplicação só porque ela aparece primeiro."];
      const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9), d = r.int(1, 9);
      if (nv === 1) { if (r.f() < 0.5) return nx(`${a} + ${b} × ${c}`, a + b * c, { dica: "Multiplicação antes da soma.", como, passos: [`${b} × ${c} = ${b * c}.`, `${a} + ${b * c} = ${a + b * c}.`, `Errado: (${a} + ${b}) × ${c} = ${(a + b) * c}.`], vis: [] });
        const q = b * c; return nx(`${a + q} − ${q} ÷ ${c}`, a + q - b, { dica: "Divisão antes da subtração.", como, passos: [`${q} ÷ ${c} = ${b}.`, `${a + q} − ${b} = ${a + q - b}.`], vis: [] }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) return nx(`${a} × ${b} − ${c} × ${d}`, a * b - c * d, { dica: "As duas multiplicações primeiro.", como, passos: [`${a} × ${b} = ${a * b} e ${c} × ${d} = ${c * d}.`, `${a * b} − ${c * d} = ${a * b - c * d}.`], vis: [] });
        if (k === 1) { const x = c * d * b; return nx(`${x} ÷ ${b} ÷ ${c} + ${a}`, x / b / c + a, { dica: "Divisões seguidas: da esquerda para a direita.", como, passos: [`${x} ÷ ${b} = ${x / b}.`, `${x / b} ÷ ${c} = ${d}.`, `${d} + ${a} = ${d + a}.`, `Errado: ${x} ÷ (${b} ÷ ${c}) mudaria a ordem.`], vis: [] }); }
        return nx(`(${a} + ${b}) × ${c} − ${d}`, (a + b) * c - d, { dica: "Parênteses primeiro.", como, passos: [`${a} + ${b} = ${a + b}.`, `${a + b} × ${c} = ${(a + b) * c}.`, `${(a + b) * c} − ${d} = ${(a + b) * c - d}.`], vis: [] }); }
      const e = r.pick([2, 4]), f = r.int(2, 4), g = r.int(1, 4);
      return nx(`${b} + ${c} × ${e}${sup(2)} ÷ 2 − (${f} + ${g})${sup(2)}`, b + c * e * e / 2 - (f + g) ** 2, { dica: "Parênteses, depois potências, depois × e ÷ da esquerda para a direita, por último + e −.", como,
        passos: [`Parênteses: ${f} + ${g} = ${f + g}.`, `Potências: ${e}${sup(2)} = ${e * e} e ${f + g}${sup(2)} = ${(f + g) ** 2}.`, `× e ÷: ${c} × ${e * e} ÷ 2 = ${fmt(c * e * e / 2)}.`, `+ e −: ${b} + ${fmt(c * e * e / 2)} − ${(f + g) ** 2} = ${fmt(b + c * e * e / 2 - (f + g) ** 2)}.`], vis: [] }, 1e-9);
    }),
    expColchetes: comNiveis((r, h, nv) => {
      const como = ["Resolva de dentro para fora: parênteses ( ), depois colchetes [ ], depois chaves { }.", "Dentro de cada um, vale a ordem de sempre: potência, × e ÷, + e −.", "Reescreva a expressão a cada etapa; não tente fazer tudo de cabeça."];
      if (nv === 1) { const b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 5), a = (b + c) * d + r.int(1, 40); return nx(`${a} − (${b} + ${c}) × ${d}`, a - (b + c) * d, { dica: "Parênteses primeiro, depois a multiplicação.", como, passos: [`(${b} + ${c}) = ${b + c}.`, `${b + c} × ${d} = ${(b + c) * d}.`, `${a} − ${(b + c) * d} = ${a - (b + c) * d}.`], vis: [] }); }
      if (nv === 2) { const a = r.int(40, 90), b = r.int(2, 10), c = r.int(6, 12), d = r.int(1, 5), e = r.int(2, 4), v = a - (b + (c - d) * e);
        return nx(`${a} − [${b} + (${c} − ${d}) × ${e}]`, v, { dica: "Comece pelo ( ) que está dentro do [ ].", como, passos: [`( ): ${c} − ${d} = ${c - d}.`, `[ ]: ${b} + ${c - d} × ${e} = ${b} + ${(c - d) * e} = ${b + (c - d) * e}.`, `${a} − ${b + (c - d) * e} = ${v}.`], vis: [] }); }
      const f = r.int(2, 5), R = r.int(3, 15), b = r.int(2, 4), c = r.int(1, 5), d = r.int(1, 5), e = r.int(1, 3), X = R * f, a = X - b * (c + d) + e * e;
      if (a < 1) return G.expColchetes(r, h, nv);
      return nx(`{${a} + [${b} × (${c} + ${d}) − ${e}${sup(2)}]} ÷ ${f}`, R, { dica: "( ) → [ ] → { } e só no fim a divisão.", como, passos: [`( ): ${c} + ${d} = ${c + d}.`, `[ ]: ${b} × ${c + d} − ${e * e} = ${b * (c + d) - e * e}.`, `{ }: ${a} + ${b * (c + d) - e * e} = ${X}.`, `${X} ÷ ${f} = ${R}.`], vis: [] });
    }),
    quadCubo: comNiveis((r, h, nv) => {
      const como = ["Potência é multiplicação repetida: 5³ = 5 × 5 × 5 (não 5 × 3).", "Sinal: (−3)² = 9, mas −3² = −9 (sem parênteses, o expoente vale só para o 3). Base negativa com expoente ímpar fica negativa.", "Vale decorar: quadrados até 15² e cubos até 5³; terminados em 5: 35² = 3 × 4 = 12, seguido de 25 → 1.225."];
      if (nv === 1) { if (r.f() < 0.65) { const n = r.int(2, 20); return nx(`${n}${sup(2)}`, n * n, { dica: `${n} vezes ele mesmo.`, como, passos: [`${n}${sup(2)} = ${n} × ${n} = ${n * n}.`, `Errado: ${n} × 2 = ${2 * n}.`], vis: n <= 10 ? [{ t: "ret", w: n, h: n, dentro: `${n * n} quadradinhos` }] : [] }); }
        const n = r.int(2, 10); return nx(`${n}${sup(3)}`, n ** 3, { dica: "Três fatores iguais.", como, passos: [`${n} × ${n} = ${n * n}; × ${n} = ${n ** 3}.`], vis: [] }); }
      if (nv === 2) { const n = r.int(2, 13), k = r.int(0, 2);
        if (k === 0) return nx(`(−${n})${sup(2)}`, n * n, { dica: "O sinal está dentro do parêntese.", como, passos: [`(−${n}) × (−${n}) = ${n * n} (menos com menos dá mais).`], vis: [] });
        if (k === 1) return nx(`−${n}${sup(2)}`, -n * n, { dica: "Sem parênteses, o expoente pega só o número.", como, passos: [`−(${n} × ${n}) = −${n * n}.`, `Pegadinha: (−${n})${sup(2)} seria ${n * n}.`], vis: [] });
        const m = r.int(2, 7); return nx(`(−${m})${sup(3)}`, -(m ** 3), { dica: "Expoente ímpar mantém o sinal negativo.", como, passos: [`(−${m}) × (−${m}) = ${m * m}; × (−${m}) = −${m ** 3}.`], vis: [] }); }
      if (r.f() < 0.5) { const d = r.int(1, 9), n = d * 10 + 5; return nx(`Calcule ${n}${sup(2)} de cabeça.`, n * n, { dica: "Terminado em 5: multiplique a dezena pelo seguinte e escreva 25 no fim.", como, passos: [`Dezena ${d}: ${d} × ${d + 1} = ${d * (d + 1)}.`, `Escreva 25 depois: ${fmt(n * n)}.`, `Confere: ${n} × ${n} = ${fmt(n * n)}.`], vis: [] }); }
      const a = r.int(2, 4), ea = r.int(3, 5), b = r.int(2, 3), eb = r.int(2, 4), c = r.int(2, 10), v = a ** ea + b ** eb - c * c;
      return nx(`${a}${sup(ea)} + ${b}${sup(eb)} − ${c}${sup(2)}`, v, { dica: "Calcule cada potência separada e só depois some e subtraia.", como, passos: [`${a}${sup(ea)} = ${a ** ea}; ${b}${sup(eb)} = ${b ** eb}; ${c}${sup(2)} = ${c * c}.`, `${a ** ea} + ${b ** eb} − ${c * c} = ${v}.`], vis: [] });
    }),
    /* ---- primos, MMC e MDC (3 níveis, desde 08/12/2026) ---- */
    primo: comNiveis((r, h, nv) => {
      const testes = n => { const l = []; for (let p = 2; p * p <= n; p++) if (ehPrimo(p)) l.push(p); return l; };
      const porQue = n => n === 1 ? "1 não é primo: tem um divisor só." : ehPrimo(n) ? `Primo: testando ${testes(n).join(", ") || "nenhum (é pequeno)"} (primos até √${n} ≈ ${fmt(Math.sqrt(n), 1)}), nenhum divide.` : `${n} = ${fatores(n).join(" × ")}: tem outros divisores.`;
      if (nv === 3) { const a = r.int(2, 9) * 10 + r.pick([0, 1, 3]), b = a + r.pick([15, 20, 25]); const ps = []; for (let n = a; n <= b; n++) if (ehPrimo(n)) ps.push(n);
        return Object.assign(num(`Um cofre só abre com um código que é número primo entre ${a} e ${b} (incluindo os dois). Quantos códigos possíveis existem?`, ps.length, ""), { dica: "Elimine pares e múltiplos de 5 primeiro; depois teste 3 e 7.",
          como: ["Descarte os pares (exceto 2) e os terminados em 5.", "Nos que sobram, teste 3 (soma dos algarismos) e 7.", `Só precisa testar primos até √${b} ≈ ${fmt(Math.sqrt(b), 1)}.`],
          passos: [`Candidatos ímpares que não terminam em 5: ${(() => { const l = []; for (let n = a; n <= b; n++) if (n % 2 && n % 5) l.push(n); return l.join(", "); })()}.`, `Cortando múltiplos de 3 e 7: ${(() => { const l = []; for (let n = a; n <= b; n++) if (n % 2 && n % 5 && !ehPrimo(n)) l.push(n + " = " + fatores(n).join("×")); return l.join("; ") || "nenhum"; })()}.`, `Sobram ${ps.join(", ")}: ${ps.length} primos.`] }); }
      const P = nv === 1 ? [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47] : [53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157];
      const C = nv === 1 ? [1, 4, 6, 8, 9, 10, 12, 14, 15, 21, 25, 27, 33, 35, 39, 45, 49] : [51, 57, 63, 69, 77, 81, 87, 91, 93, 111, 117, 119, 121, 133, 141, 143, 153, 161, 169];
      const p = r.pick(P), errs = r.emb(C).slice(0, 4), porque = {};
      [p].concat(errs).forEach(n => (porque[String(n)] = porQue(n)));
      return Object.assign(alt(r, "Qual destes números é primo?", String(p), errs.map(String), ""), { porque, dica: nv === 1 ? "Primo tem exatamente 2 divisores: 1 e ele mesmo." : "Teste a divisão por 3, 7, 11 e 13. Pegadinhas: 91, 119, 133, 143.",
        como: ["Primo tem exatamente dois divisores: 1 e ele mesmo (1 não é primo).", "Regras rápidas: par → divide por 2; soma dos algarismos múltipla de 3 → divide por 3; termina em 0 ou 5 → divide por 5.", "Não achou divisor até a raiz quadrada do número? Então é primo."],
        passos: [`Teste cada um (veja abaixo).`, `${p}: ${porQue(p)}`] });
    }),
    fatorar: comNiveis((r, h, nv) => {
      const gera = (lim, minF) => { for (;;) { const n = 2 ** r.int(0, 4) * 3 ** r.int(0, 3) * 5 ** r.int(0, 2) * 7 ** r.int(0, 1) * (nv > 1 && r.f() < 0.3 ? 11 : 1); if (n >= 12 && n <= lim && fatores(n).length >= minF) return n; } };
      if (nv === 3) { const n = gera(1000, 4), f = fatores(n), c = {}; f.forEach(p => (c[p] = (c[p] || 0) + 1)); const nd = Object.values(c).reduce((a, e) => a * (e + 1), 1);
        return Object.assign(num(`Quantos divisores positivos tem ${fmt(n)}?`, nd, ""), { dica: "Fatore e olhe os expoentes: some 1 a cada um e multiplique.",
          como: ["Fatore em primos.", "Cada divisor escolhe quanto de cada primo usar: de 0 até o expoente (expoente + 1 escolhas).", "Multiplique as escolhas."],
          passos: [`${fmt(n)} = ${fatStr(n)}.`, `Expoentes: ${Object.values(c).join(", ")}. Somando 1: ${Object.values(c).map(e => e + 1).join(", ")}.`, `${Object.values(c).map(e => e + 1).join(" × ")} = ${nd} divisores.`], vis: [{ t: "fatoracao", n }] }); }
      const n = gera(nv === 1 ? 120 : 2000, nv === 1 ? 3 : 4);
      const certo = fatStr(n), errs = [fatStr(n * 2), fatStr(n % 4 === 0 ? n / 2 : n * 3), fatStr(n % 3 === 0 ? (n / 3) * 2 : n * 5), fatStr(n % 5 === 0 ? (n / 5) * 3 : n * 7), fatores(n).join(" + ")].filter(x => x !== certo);
      const porque = { [certo]: `Certa: multiplicando, ${certo} = ${fmt(n)}.` }; errs.forEach(e => (porque[e] = e.includes("+") ? "Fatoração é produto (×), não soma." : `Multiplicando dá ${fmt(e.split(" × ").reduce((a, t) => { const m = t.match(/^(\d+)(.*)$/), ex = m[2] ? +m[2].split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("") : 1; return a * (+m[1]) ** ex; }, 1))}, não ${fmt(n)}.`));
      return Object.assign(alt(r, `Qual é a decomposição de ${fmt(n)} em fatores primos?`, certo, errs, ""), { porque, dica: "Divida pelo menor primo que der (2, depois 3, 5, 7…) até chegar a 1.",
        como: ["Divida sempre pelo menor primo possível; quando não der mais, passe para o próximo.", "Pare quando chegar a 1. Os primos da direita, multiplicados, dão o número.", "Junte os repetidos com expoente."],
        passos: [`${fmt(n)} = ${fatores(n).join(" × ")}.`, `Juntando os repetidos: ${certo}.`], vis: [{ t: "fatoracao", n }] });
    }),
    mmc: comNiveis((r, h, nv) => {
      const tres = nv === 3, A = nv === 1 ? [2, 3, 4, 5, 6, 8, 9, 10, 12] : [8, 9, 10, 12, 14, 15, 16, 18, 20, 24, 30, 36], a = r.pick(A); let b = r.pick(A); while (b === a) b = r.pick(A);
      const c = tres ? r.pick([4, 5, 6, 9, 10, 15]) : 0, v = tres ? mmc(mmc(a, b), c) : mmc(a, b), ns = tres ? [a, b, c] : [a, b];
      const errs = [a * b * (c || 1), mdc(a, b), v * 2, Math.max(...ns)].filter(x => x !== v);
      return Object.assign(num(`MMC(${ns.join(", ")})`, v, ""), { dica: nv === 1 ? `Liste os múltiplos de ${Math.max(a, b)} e veja qual também é múltiplo de ${Math.min(a, b)}.` : "Fatore todos juntos (fatoração simultânea) e multiplique os primos da direita.",
        como: ["MMC é o menor número que está na tabuada de todos.", "Jeito 1: liste os múltiplos do maior até achar um que sirva para os outros.", "Jeito 2: fatoração simultânea: divida todos pelo mesmo primo (quem não divide, desce igual) e multiplique os primos usados."],
        passos: [`Múltiplos de ${Math.max(...ns)}: ${(() => { const l = []; for (let x = Math.max(...ns); x <= v && l.length < 12; x += Math.max(...ns)) l.push(x === v ? x + " ✓" : x); return l.join(", "); })()}.`, `Fatorando: ${ns.map(x => x + " = " + fatStr(x)).join("; ")}. Cada primo com o maior expoente: ${fatStr(v)} = ${v}.`, `Erro comum: multiplicar direto (${ns.join(" × ")} = ${a * b * (c || 1)}) dá um múltiplo comum, mas não o menor.`],
        vis: (tres || v > 72 ? [] : [{ t: "mmc", a, b }]).concat([{ t: "fatoracao", ns }]) });
    }),
    mdc: comNiveis((r, h, nv) => {
      const g = nv === 1 ? r.pick([2, 3, 4, 5, 6]) : r.pick([6, 8, 9, 12, 14, 15, 18, 21, 24]);
      const cop = (lo, hi) => { const l = [r.int(lo, hi)]; while (l.length < (nv === 3 ? 3 : 2)) { const y = r.int(lo, hi); if (!l.includes(y) && l.every(x => mdc(x, y) === 1 || l.length === 2)) l.push(y); } return l; };
      let xs = cop(2, nv === 1 ? 7 : 11); while (xs.reduce((a, b) => mdc(a, b)) !== 1) xs = cop(2, nv === 1 ? 7 : 11);
      const ns = xs.map(x => x * g);
      return Object.assign(num(`MDC(${ns.join(", ")})`, g, ""), { dica: nv === 1 ? `Liste os divisores de ${Math.min(...ns)} e veja o maior que também divide ${Math.max(...ns)}.` : "Fatore todos juntos e marque só os primos que dividiram todos de uma vez.",
        como: ["MDC é o maior número que divide todos sem sobrar.", "Jeito 1: divisores do menor, do maior para o menor, até achar um que divida os outros.", "Jeito 2: fatoração simultânea, multiplicando só os primos que dividiram todos ao mesmo tempo."],
        passos: [`Fatorando: ${ns.map(x => x + " = " + fatStr(x)).join("; ")}.`, `Primos comuns a todos, com o menor expoente: ${fatStr(g)} = ${g}.`, `Confere: ${ns.map(x => x + " ÷ " + g + " = " + x / g).join("; ")}, e ${xs.join(", ")} não têm mais divisor comum.`], vis: [{ t: "fatoracao", ns, mdc: true }] });
    }),
    probMmcMdc: comNiveis((r, h, nv) => {
      const k = nv === 1 ? r.int(0, 1) : nv === 2 ? r.int(2, 3) : r.int(4, 5);
      const ehMmc = ["MMC: o problema pergunta quando as coisas se ENCONTRAM de novo (repetições, ciclos, \"juntos outra vez\").", "MDC: o problema pede para DIVIDIR em partes iguais, do MAIOR tamanho possível, sem sobra."];
      if (k === 0) { const a = r.pick([10, 12, 15, 20]), b = r.pick([8, 18, 25, 30]); if (a === b) return G.probMmcMdc(r, h, nv);
        return Object.assign(num(`Um ônibus passa no ponto a cada ${a} minutos e outro a cada ${b} minutos. Passaram juntos agora. Daqui a quantos minutos passam juntos de novo?`, mmc(a, b), ""), { dica: "\"Juntos de novo\" é encontro: múltiplo comum.", como: ehMmc,
          passos: [`Ônibus A passa em ${a}, ${2 * a}, ${3 * a}, … e B em ${b}, ${2 * b}, ${3 * b}, …`, `O primeiro número nas duas listas: MMC(${a}, ${b}) = ${mmc(a, b)} minutos.`], vis: [{ t: "mmc", a, b }] }); }
      const g = r.pick([5, 6, 8, 10, 12, 15]), x = r.int(2, 7); let y = r.int(3, 9); while (mdc(x, y) !== 1 || x === y) y = r.int(3, 11);
      if (k === 1) return Object.assign(num(`Duas fitas de ${g * x} cm e ${g * y} cm serão cortadas em pedaços iguais, do maior tamanho possível, sem sobra. Quantos cm terá cada pedaço?`, g, ""), { dica: "Dividir em pedaços iguais, do maior tamanho: divisor comum.", como: ehMmc,
        passos: [`O pedaço tem que dividir ${g * x} e ${g * y}: é divisor comum.`, `O maior possível: MDC(${g * x}, ${g * y}) = ${g} cm.`, `Ficam ${x} + ${y} = ${x + y} pedaços.`], vis: [{ t: "fatoracao", ns: [g * x, g * y], mdc: true }] });
      if (k === 2) { const a = r.pick([12, 15, 18, 20, 24]), b = r.pick([16, 30, 36, 40, 45]), h0 = r.int(6, 9), M = mmc(a, b), hh = h0 + Math.floor(M / 60), mm = M % 60, certa = `${hh}h${String(mm).padStart(2, "0")}`;
        if (a === b) return G.probMmcMdc(r, h, nv);
        const errs = [`${h0 + Math.floor(a * b / 60) % 24}h${String(a * b % 60).padStart(2, "0")}`, `${h0}h${String(Math.max(a, b)).padStart(2, "0")}`, `${h0 + Math.floor(2 * M / 60)}h${String(2 * M % 60).padStart(2, "0")}`, `${h0}h${String(mdc(a, b)).padStart(2, "0")}`];
        return Object.assign(alt(r, `Dois alarmes tocam juntos às ${h0}h. Um toca a cada ${a} minutos e o outro a cada ${b} minutos. A que horas eles voltam a tocar juntos pela primeira vez?`, certa, errs, ""), { dica: "Ache o MMC em minutos e depois some ao horário.", como: ehMmc.concat(["Depois converta: 60 minutos = 1 hora."]),
          porque: { [certa]: `Certa: MMC(${a}, ${b}) = ${M} min = ${Math.floor(M / 60)} h ${mm} min depois das ${h0}h.`, [errs[0]]: `Multiplicou ${a} × ${b} = ${a * b}: é múltiplo comum, mas não o menor.`, [errs[3]]: "Usou o MDC: ele divide, não é quando se encontram." },
          passos: [`MMC(${a}, ${b}): ${fatStr(a)} e ${fatStr(b)} → ${fatStr(M)} = ${M} minutos.`, `${M} min = ${Math.floor(M / 60)} h ${mm} min.`, `${h0}h + ${Math.floor(M / 60)} h ${mm} min = ${certa}.`], vis: [{ t: "mmc", a, b }] }); }
      if (k === 3) { const pedeKits = r.f() < 0.5;
        return Object.assign(num(`Um professor tem ${g * x} lápis e ${g * y} borrachas e quer montar kits iguais (mesma quantidade de lápis e de borrachas em cada kit), com o maior número de kits possível, sem sobrar nada. ${pedeKits ? "Quantos kits ele monta?" : "Quantos lápis vão em cada kit?"}`, pedeKits ? g : x, ""), { dica: "O número de kits divide as duas quantidades: o maior divisor comum.", como: ehMmc.concat(["Depois de achar o número de kits, divida cada quantidade por ele."]),
          passos: [`Número de kits = MDC(${g * x}, ${g * y}) = ${g}.`, `Cada kit: ${g * x} ÷ ${g} = ${x} lápis e ${g * y} ÷ ${g} = ${y} borrachas.`, pedeKits ? `Resposta: ${g} kits.` : `Resposta: ${x} lápis por kit (pegadinha: não é o número de kits).`], vis: [{ t: "fatoracao", ns: [g * x, g * y], mdc: true }] }); }
      if (k === 4) { const ts = r.pick([[4, 6, 8], [6, 8, 12], [4, 6, 10], [3, 4, 6], [6, 9, 12]]), h0 = r.int(6, 8), M = ts.reduce(mmc), dia = Math.floor((h0 + M) / 24), hora = (h0 + M) % 24;
        return Object.assign(num(`Um paciente toma três remédios: um a cada ${ts[0]} horas, outro a cada ${ts[1]} horas e outro a cada ${ts[2]} horas. Tomou os três juntos às ${h0}h. Daqui a quantas horas vai tomar os três juntos de novo?`, M, ""), { dica: "Os três se encontram de novo: MMC dos três intervalos.", como: ehMmc,
          passos: [`MMC(${ts.join(", ")}): ${ts.map(t => t + " = " + fatStr(t)).join("; ")}.`, `Maiores expoentes: ${fatStr(M)} = ${M} horas.`, `Ou seja, às ${hora}h${dia ? (dia === 1 ? " do dia seguinte" : ` (${dia} dias depois)`) : ""}.`], vis: [{ t: "fatoracao", ns: ts }] }); }
      const L1 = r.pick([240, 300, 360, 420, 480]), L2 = r.pick([180, 200, 270, 320, 540, 600]); if (L1 === L2) return G.probMmcMdc(r, h, nv); const G2 = mdc(L1, L2), nL = (L1 / G2) * (L2 / G2);
      const pedeQtd = r.f() < 0.5;
      return Object.assign(num(`Um piso retangular de ${fmt(L1 / 100)} m por ${fmt(L2 / 100)} m será coberto com lajotas quadradas iguais, as maiores possíveis, sem cortar nenhuma. ${pedeQtd ? "Quantas lajotas serão usadas?" : "Qual é o lado de cada lajota, em centímetros?"}`, pedeQtd ? nL : G2, ""), { dica: "Passe para centímetros. O lado da lajota divide os dois lados do piso: MDC.",
        como: ["Passe tudo para a mesma unidade (cm), para trabalhar com inteiros.", ehMmc[1], pedeQtd ? "Quantidade = (lajotas no comprimento) × (lajotas na largura)." : "O lado da lajota é o MDC."],
        passos: [`${fmt(L1 / 100)} m = ${L1} cm e ${fmt(L2 / 100)} m = ${L2} cm.`, `Lado da lajota: MDC(${L1}, ${L2}) = ${G2} cm.`, `Cabem ${L1} ÷ ${G2} = ${L1 / G2} por ${L2} ÷ ${G2} = ${L2 / G2}: ${nL} lajotas.`], vis: [{ t: "ret", w: L1, h: L2, rw: L1 + " cm = " + (L1 / G2) + " lajotas", rh: L2 + " cm", dentro: "lado " + G2 + " cm" }] });
    }),
    decSoma: comNiveis((r, h, nv) => {
      const como = ["Vírgula embaixo de vírgula; complete com zeros para as casas ficarem iguais (3,5 = 3,50).", "Número inteiro tem vírgula escondida no fim: 12 = 12,00.", "Depois some ou subtraia como inteiros e desça a vírgula no mesmo lugar."];
      const f2 = x => { const [a, b = ""] = fmt(x, 2).split(","); return a + "," + (b + "00").slice(0, 2); }, conta = (A, B, op, R) => [{ t: "conta", a: f2(A), b: f2(B), op, r: f2(R) }];
      if (nv === 1) { const a = r.int(105, 999) / 100, b = r.int(15, 99) / 10, mais = r.f() < 0.5, A = mais ? a : Math.max(a, b), B = mais ? b : Math.min(a, b), x = r2(mais ? A + B : A - B);
        return nx(`${fmt(A)} ${mais ? "+" : "−"} ${fmt(B)}`, x, { dica: "Vírgula embaixo de vírgula.", como, passos: [`${fmt(A, 2)} ${mais ? "+" : "−"} ${fmt(B)}0 (completando com zero).`, `= ${fmt(x)}.`], vis: conta(A, B, mais ? "+" : "−", x) }, 1e-9); }
      if (nv === 2) { const a = r.int(5, 50), b = r.int(105, a * 100 - 5) / 100, x = r2(a - b);
        return nx(`${a} − ${fmt(b)}`, x, { dica: `${a} = ${a},00.`, como, passos: [`Escreva ${a} como ${a},00.`, `${a},00 − ${fmt(b, 2)} = ${fmt(x)} (empréstimos passando pelos zeros).`, `Prova: ${fmt(x)} + ${fmt(b)} = ${a}.`], vis: conta(a, b, "−", x) }, 1e-9); }
      const itens = r.emb([["pão", r.int(5, 15) + r.pick([0.5, 0.9, 0.25, 0.75])], ["leite", r.int(4, 7) + r.pick([0.49, 0.99, 0.29])], ["café", r.int(12, 25) + r.pick([0.9, 0.5, 0.79])], ["queijo", r.int(18, 40) + r.pick([0.35, 0.9, 0.6])]]).slice(0, 3), tot = r2(itens.reduce((a, i) => a + i[1], 0)), nota = tot < 50 ? 50 : 100;
      return nx(`Uma compra teve ${itens.map(([n, v]) => `${n} ${dinheiro(v)}`).join(", ")}. Pagando com uma nota de R$ ${nota}, qual é o troco, em reais?`, r2(nota - tot), { dica: "Some tudo (vírgula embaixo de vírgula) e tire da nota.", como, passos: [`Total: ${itens.map(i => f2(i[1])).join(" + ")} = ${dinheiro(tot)}.`, `Troco: ${nota},00 − ${fmt(tot, 2)} = ${dinheiro(r2(nota - tot))}.`], vis: conta(nota, tot, "−", r2(nota - tot)) }, 0.001);
    }),
    decMult: comNiveis((r, h, nv) => {
      const como = ["Multiplique como se não houvesse vírgula.", "Conte quantas casas decimais há nos dois fatores juntos; o resultado tem essa quantidade de casas.", "Estime: 2,9 × 4,1 é perto de 3 × 4 = 12."];
      const casas = x => (String(x).split(".")[1] || "").length;
      if (nv === 3) { const kg = r.pick([0.5, 1.5, 2.5, 0.75, 1.2, 3.5]), p = r.pick([7.9, 12.5, 4.98, 29.9, 15.8, 39.9]), v = r2(kg * p);
        return nx(`Um produto custa ${dinheiro(p)} o quilo. Quanto se paga por ${fmt(kg)} kg, em reais? (até 2 casas)`, v, { dica: "Preço do quilo × quilos.", como, passos: [`${fmt(kg)} × ${fmt(p)}: sem vírgula, ${Math.round(kg * 10 ** casas(kg))} × ${Math.round(p * 10 ** casas(p))} = ${fmt(Math.round(kg * 10 ** casas(kg)) * Math.round(p * 10 ** casas(p)))}.`, `${casas(kg) + casas(p)} casas decimais: ${fmt(kg * p, 4)} ≈ ${dinheiro(v)}.`], vis: [] }, 0.011); }
      const a = r.int(12, 99) / 10, b = nv === 1 ? r.int(2, 9) : r.pick([11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 25, 27, 35]) / (r.f() < 0.5 ? 10 : 100), v = Math.round(a * b * 1e6) / 1e6, ca = casas(a), cb = casas(b);
      const A = Math.round(a * 10 ** ca), B = Math.round(b * 10 ** cb);
      return nx(`${fmt(a)} × ${fmt(b)}`, v, { dica: `Faça ${A} × ${B} e depois ponha ${ca + cb} casa${ca + cb > 1 ? "s decimais" : " decimal"}.`, como, passos: [`Sem vírgula: ${A} × ${B} = ${fmt(A * B)}.`, `Casas: ${ca} + ${cb} = ${ca + cb} → ${fmt(v)}.`, `Estimativa: ${Math.round(a)} × ${fmt(Math.round(b * 10) / 10)} ≈ ${fmt(Math.round(a) * Math.round(b * 10) / 10)}.`], vis: [] }, 1e-9);
    }),
    decDiv: comNiveis((r, h, nv) => {
      const como = ["Divisor inteiro: divida normalmente e ponha a vírgula no quociente quando passar pela vírgula do dividendo.", "Divisor decimal: multiplique os dois números por 10, 100… até o divisor ficar inteiro (a divisão não muda).", "Dividir por 0,5 é dobrar; por 0,25 é multiplicar por 4."];
      if (nv === 1) { const b = r.pick([2, 4, 5, 8]), q = r.pick([11, 13, 17, 23, 26, 34, 45, 57, 68, 79, 82, 91, 96]) / 10, a = Math.round(q * b * 1000) / 1000; return nx(`${fmt(a)} ÷ ${b}`, q, { dica: "Divida e ponha a vírgula quando chegar nela.", como, passos: [`${fmt(a)} ÷ ${b} = ${fmt(q)}.`, `Prova: ${b} × ${fmt(q)} = ${fmt(a)}.`], vis: [] }, 1e-9); }
      if (nv === 2) { const b = r.pick([0.5, 0.2, 0.25, 0.4, 1.5]), q = r.int(3, 90), a = Math.round(q * b * 1000) / 1000, m = b === 0.25 ? 100 : 10;
        return nx(`${fmt(a)} ÷ ${fmt(b)}`, q, { dica: `Multiplique os dois por ${m} para o divisor ficar inteiro.`, como, passos: [`${fmt(a)} ÷ ${fmt(b)} = ${fmt(a * m)} ÷ ${fmt(b * m)}.`, `= ${q}.`, b < 1 ? `O resultado é maior que ${fmt(a)} porque o divisor é menor que 1.` : `Prova: ${fmt(b)} × ${q} = ${fmt(a)}.`], vis: [] }, 1e-9); }
      if (r.f() < 0.5) { const L = r.pick([1, 1.5, 2, 2.5, 3, 4, 5]), c = r.pick([0.15, 0.2, 0.25, 0.3]), n = Math.floor(L / c + 1e-9);
        return nx(`Quantos copos de ${fmt(c * 1000)} mL dá para encher completamente com ${fmt(L)} L de suco?`, n, { dica: `${fmt(c * 1000)} mL = ${fmt(c)} L.`, como, passos: [`${fmt(L)} ÷ ${fmt(c)} = ${fmt(L / c, 2)}.`, Number.isInteger(r2(L / c)) ? `${n} copos.` : `Só copos cheios contam: ${n}.`], vis: [] }); }
      const p = r.pick([2, 3, 4, 5]), t = p * r.int(500, 5000) / 100; return nx(`Uma conta de ${dinheiro(t)} vai ser dividida igualmente por ${p} pessoas. Quanto paga cada uma, em reais?`, r2(t / p), { dica: "Divida e acompanhe a vírgula.", como, passos: [`${fmt(t, 2)} ÷ ${p} = ${dinheiro(r2(t / p))}.`, `Prova: ${p} × ${fmt(r2(t / p), 2)} = ${dinheiro(r2(t / p) * p)}.`], vis: [] }, 0.011);
    }),
    decComp: comNiveis((r, h, nv) => {
      const como = ["Compare primeiro a parte inteira; se for igual, compare casa por casa depois da vírgula.", "Complete com zeros para todos terem as mesmas casas: 0,5 = 0,50 > 0,45.", "Mais algarismos não quer dizer maior: 0,125 < 0,13."];
      const nm = s => parseFloat(s.replace(",", "."));
      if (nv === 2) { const n = r.int(1000, 99999), c = r.pick([1, 2]), v = n / 1000, f = 10 ** c, arr = Math.round(v * f + 1e-9) / f, prox = Math.floor(v * f * 10 + 1e-9) % 10;
        return nx(`Arredonde ${fmt(v, 3)} para ${c} casa${c > 1 ? "s decimais" : " decimal"}.`, arr, { dica: `Olhe a casa logo depois da ${c}ª.`, como, passos: [`Casa seguinte: ${prox}.`, `${prox >= 5 ? "5 ou mais: sobe 1" : "menor que 5: mantém"} → ${fmt(arr)}.`], vis: [] }, 1e-9); }
      const d = r.int(1, 8), e = r.int(1, 9), base = [`0,${d}`, `0,${d}${e}`, `0,0${d}${e}`, `0,${e}${d}`, `0,${d}0${e}`, `0,${d + 1}`].filter((v, i, l) => l.findIndex(w => nm(w) === nm(v)) === i).slice(0, 4);
      if (base.length < 4) return G.decComp(r, h, nv);
      const ord = base.slice().sort((a, b) => nm(a) - nm(b)), maior = ord[3];
      if (nv === 1) return ax(r, "Qual é o maior número?", maior, base.filter(v => v !== maior), { dica: "Complete com zeros até todos terem 3 casas.", como, passos: [`Com 3 casas: ${base.map(v => v.padEnd(5, "0")).join(" · ")}.`, `O maior é ${maior}.`], porque: Object.fromEntries(base.map(v => [v, `= ${v.padEnd(5, "0")}.`])), vis: [{ t: "reta", min: 0, max: 1, passo: 0.1, pts: base.map(v => ({ x: nm(v), cor: v === maior ? "b" : "a" })) }] });
      const certa = ord.join(" < "), errs = [base.slice().sort((a, b) => b.length - a.length || nm(a) - nm(b)).join(" < "), base.slice().sort((a, b) => a.length - b.length || nm(a) - nm(b)).join(" < "), ord.slice().reverse().join(" < "), [ord[1], ord[0], ord[2], ord[3]].join(" < ")];
      return ax(r, `Ordene do menor para o maior: ${r.emb(base.slice()).join("; ")}.`, certa, errs, { dica: "Escreva todos com 3 casas e compare como inteiros.", como, passos: [`Com 3 casas: ${base.map(v => v.padEnd(5, "0")).join(" · ")}.`, `Em ordem: ${certa}.`], porque: Object.fromEntries(errs.map(e => [e, "Comparou pela quantidade de algarismos ou na ordem errada."])), vis: [{ t: "reta", min: 0, max: 1, passo: 0.1, pts: ord.map((v, i) => ({ x: nm(v), cor: "a" })) }] });
    }),
    dec10: comNiveis((r, h, nv) => {
      const como = ["× 10, 100, 1.000: a vírgula anda 1, 2, 3 casas para a direita.", "÷ 10, 100, 1.000: a vírgula anda para a esquerda; se faltar algarismo, complete com zeros (3 ÷ 100 = 0,03).", "Serve para preço unitário: 100 unidades por R$ 23 → R$ 0,23 cada."];
      if (nv === 3) { const n = r.pick([10, 100, 1000]), p = r.int(150, 9999) / 100, u = Math.round(p / n * 1e6) / 1e6;
        return nx(`Um pacote com ${fmt(n)} unidades custa ${dinheiro(p)}. Quanto custa cada unidade, em reais? (sem arredondar)`, u, { dica: `Dividir por ${fmt(n)}: vírgula para a esquerda.`, como, passos: [`${fmt(p)} ÷ ${fmt(n)}: vírgula ${String(n).length - 1} casa(s) para a esquerda.`, `= ${fmt(u, 6)} reais por unidade.`], vis: [] }, 1e-9); }
      const x = nv === 1 ? r.int(11, 999) / 10 : r.int(1, 99) / r.pick([1, 10]), p = nv === 1 ? r.pick([10, 100]) : r.pick([100, 1000]), vezes = nv === 1 ? r.f() < 0.5 : r.f() < 0.3, z = String(p).length - 1, v = Math.round((vezes ? x * p : x / p) * 1e8) / 1e8;
      return nx(`${fmt(x)} ${vezes ? "×" : "÷"} ${fmt(p)}`, v, { dica: `A vírgula anda ${z} casa${z > 1 ? "s" : ""} para a ${vezes ? "direita" : "esquerda"}.`, como, passos: [`${vezes ? "Direita" : "Esquerda"}, ${z} casa${z > 1 ? "s" : ""}: ${fmt(x)} → ${fmt(v, 8)}.`, vezes ? "Faltou algarismo? Complete com zero." : "Faltou algarismo à esquerda? Complete com zeros e ponha 0, na frente."], vis: [] }, 1e-12);
    }),
    uComp: comNiveis((r, h, nv) => {
      const como = ["Escada: km → hm → dam → m → dm → cm → mm. Cada degrau vale 10.", "Descendo (para uma unidade menor) multiplica por 10 a cada degrau; subindo, divide.", "No quadro de unidades, a vírgula fica logo depois da casa da unidade pedida."];
      const U = ["km", "hm", "dam", "m", "dm", "cm", "mm"], VAL = [1000, 100, 10, 1, 0.1, 0.01, 0.001];
      const conv = (v, i, j) => Math.round(v * VAL[i] / VAL[j] * 1e6) / 1e6;
      if (nv === 3) { if (r.f() < 0.5) { const voltas = r.int(3, 25), pista = r.pick([400, 250, 800]), km = voltas * pista / 1000;
          return nx(`Uma pessoa deu ${voltas} voltas numa pista de ${pista} m. Quantos quilômetros percorreu?`, km, { dica: "Calcule em metros e depois passe para km (÷ 1.000).", como, passos: [`${voltas} × ${pista} = ${fmt(voltas * pista)} m.`, `${fmt(voltas * pista)} ÷ 1.000 = ${fmt(km)} km.`], vis: [] }, 1e-9); }
        const passo = r.pick([60, 70, 75, 80]), km = r.pick([1, 1.5, 2, 3, 4.5, 6]), n = km * 100000 / passo;
        if (!Number.isInteger(n)) return G.uComp(r, h, nv);
        return nx(`O passo de uma pessoa mede ${passo} cm. Quantos passos ela dá para andar ${fmt(km)} km?`, n, { dica: "Passe km para cm (1 km = 100.000 cm) e divida pelo passo.", como, passos: [`${fmt(km)} km = ${fmt(km * 100000)} cm.`, `${fmt(km * 100000)} ÷ ${passo} = ${fmt(n)} passos.`], vis: [] }); }
      let i, j; do { i = r.pick([0, 3, 5, 6, 4]); j = r.pick([0, 3, 5, 6, 4]); } while (i === j || (nv === 1 && Math.abs(i - j) > 3) || (nv === 1 && ![3, 5, 0].includes(i) && ![3, 5, 0].includes(j)));
      const v = nv === 1 ? r.int(2, 95) : r.int(12, 950) / 10, res = conv(v, i, j), deg = j - i;
      return nx(`${fmt(v)} ${U[i]} = quantos ${U[j]}?`, res, { dica: `De ${U[i]} para ${U[j]} são ${Math.abs(deg)} degrau${Math.abs(deg) > 1 ? "s" : ""} ${deg > 0 ? "descendo (× 10 cada)" : "subindo (÷ 10 cada)"}.`, como,
        passos: [`${Math.abs(deg)} degrau${Math.abs(deg) > 1 ? "s" : ""} ${deg > 0 ? "para baixo: × " + fmt(10 ** deg) : "para cima: ÷ " + fmt(10 ** -deg)}.`, `${fmt(v)} ${deg > 0 ? "×" : "÷"} ${fmt(10 ** Math.abs(deg))} = ${fmt(res, 6)} ${U[j]}.`],
        vis: [{ t: "tabela", lin: [U, U.map((_, k) => k === i ? "início" : k === j ? "chegada" : "")], foco: 1, leg: `${Math.abs(deg)} casa${Math.abs(deg) > 1 ? "s" : ""} para a ${deg > 0 ? "direita: a vírgula anda para a direita" : "esquerda: a vírgula anda para a esquerda"}.` }] }, 1e-9);
    }),
    uMassa: comNiveis((r, h, nv) => {
      const como = ["1 t = 1.000 kg; 1 kg = 1.000 g; 1 g = 1.000 mg.", "Para a unidade menor, multiplique por 1.000; para a maior, divida.", "Em problemas, deixe tudo na mesma unidade antes de calcular."];
      const U = [["t", 1e6], ["kg", 1000], ["g", 1], ["mg", 0.001]];
      if (nv === 3) { if (r.f() < 0.5) { const kg = r.int(12, 40), d = r.pick([5, 10, 15]), cp = r.pick([50, 100, 150, 200, 250]), mg = kg * d, n = mg / cp;
          return nx(`A dose de um remédio é ${d} mg por kg de peso. Uma criança tem ${kg} kg e o comprimido tem ${cp} mg. Quantos comprimidos ela toma por dose? (pode dar fração, responda em decimal)`, Math.round(n * 1e4) / 1e4, { dica: "Primeiro a dose em mg, depois divida pelo comprimido.", como, passos: [`Dose: ${kg} × ${d} = ${fmt(mg)} mg.`, `${fmt(mg)} ÷ ${cp} = ${fmt(n, 4)} comprimido(s).`], vis: [] }, 1e-3); }
        const t = r.pick([1.2, 2.4, 3.6, 4.8, 6]), cx = r.pick([20, 30, 40, 60]), n = t * 1000 / cx;
        return nx(`Um caminhão leva ${fmt(t)} t de carga em caixas de ${cx} kg. Quantas caixas são?`, n, { dica: "Passe toneladas para kg (× 1.000).", como, passos: [`${fmt(t)} t = ${fmt(t * 1000)} kg.`, `${fmt(t * 1000)} ÷ ${cx} = ${fmt(n)} caixas.`], vis: [] }, 1e-9); }
      let i, j; do { i = r.int(0, 3); j = r.int(0, 3); } while (Math.abs(i - j) !== 1 || (nv === 1 && (i === 0 || j === 0 || i === 3 || j === 3) && !(i + j === 3)));
      const v = nv === 1 ? r.int(2, 95) : r.int(12, 950) / 10, res = Math.round(v * U[i][1] / U[j][1] * 1e6) / 1e6, desce = j > i;
      return nx(`${fmt(v)} ${U[i][0]} = quantos ${U[j][0]}?`, res, { dica: desce ? "Unidade menor: o número aumenta (× 1.000)." : "Unidade maior: o número diminui (÷ 1.000).", como, passos: [`1 ${U[desce ? i : j][0]} = 1.000 ${U[desce ? j : i][0]}.`, `${fmt(v)} ${desce ? "×" : "÷"} 1.000 = ${fmt(res, 6)} ${U[j][0]}.`], vis: [] }, 1e-9);
    }),
    uCap: comNiveis((r, h, nv) => {
      const como = ["1 L = 1.000 mL.", "Volume e capacidade: 1 dm³ = 1 L; 1 m³ = 1.000 L; 1 cm³ = 1 mL.", "Caixa (bloco): volume = comprimento × largura × altura; em metros dá m³ (× 1.000 para litros)."];
      if (nv === 1) { if (r.f() < 0.5) { const v = r.int(2, 95) / (r.f() < 0.5 ? 1 : 10); return nx(`${fmt(v)} L = quantos mL?`, Math.round(v * 1000), { dica: "× 1.000.", como, passos: [`${fmt(v)} × 1.000 = ${fmt(v * 1000)} mL.`], vis: [] }); }
        const m = r.int(15, 3500); return nx(`${fmt(m)} mL = quantos litros?`, m / 1000, { dica: "÷ 1.000.", como, passos: [`${fmt(m)} ÷ 1.000 = ${fmt(m / 1000)} L.`], vis: [] }, 1e-9); }
      if (nv === 2) { if (r.f() < 0.5) { const v = r.int(2, 95) / (r.f() < 0.5 ? 1 : 10); return nx(`${fmt(v)} m³ = quantos litros?`, Math.round(v * 1000), { dica: "1 m³ = 1.000 L.", como, passos: [`${fmt(v)} × 1.000 = ${fmt(v * 1000)} L.`], vis: [] }); }
        const c = r.int(50, 3000); return nx(`${fmt(c)} cm³ = quantos litros?`, c / 1000, { dica: "1 cm³ = 1 mL; depois ÷ 1.000.", como, passos: [`${fmt(c)} cm³ = ${fmt(c)} mL.`, `${fmt(c)} ÷ 1.000 = ${fmt(c / 1000)} L.`], vis: [] }, 1e-9); }
      const a = r.pick([1, 1.2, 1.5, 2]), b = r.pick([0.8, 1, 1.5]), c = r.pick([0.5, 0.8, 1, 1.2]), V = Math.round(a * b * c * 1e6) / 1e6;
      return nx(`Uma caixa-d'água tem formato de bloco com ${fmt(a)} m × ${fmt(b)} m × ${fmt(c)} m. Quantos litros cabem nela?`, Math.round(V * 1000), { dica: "Volume em m³ e depois × 1.000.", como, passos: [`V = ${fmt(a)} × ${fmt(b)} × ${fmt(c)} = ${fmt(V)} m³.`, `${fmt(V)} × 1.000 = ${fmt(V * 1000)} L.`], vis: [{ t: "caixa", ra: fmt(a) + " m", rb: fmt(c) + " m", rc: fmt(b) + " m" }] });
    }),
    uTempo: comNiveis((r, h, nv) => {
      const como = ["1 h = 60 min; 1 min = 60 s; 1 dia = 24 h.", "Hora decimal ≠ hora e minutos: 1,5 h = 1 h 30 min (0,5 × 60), não 1 h 50 min.", "Para somar horários, some minutos com minutos; passou de 60, vira mais 1 hora."];
      if (nv === 1) { if (r.f() < 0.5) { const hh = r.int(1, 5), m = r.int(5, 55); return nx(`${hh} h ${m} min = quantos minutos?`, hh * 60 + m, { dica: "Cada hora vale 60 minutos.", como, passos: [`${hh} × 60 = ${hh * 60}.`, `${hh * 60} + ${m} = ${hh * 60 + m} min.`], vis: [] }); }
        const m = r.int(2, 15); return nx(`${m} min = quantos segundos?`, m * 60, { dica: "1 min = 60 s.", como, passos: [`${m} × 60 = ${m * 60} s.`], vis: [] }); }
      if (nv === 2) { if (r.f() < 0.5) { const hh = r.pick([0.5, 1.5, 2.5, 0.25, 1.25, 0.75, 2.75, 0.1, 1.2, 3.4, 0.4, 2.2, 1.75, 0.6, 4.3]); return nx(`${fmt(hh)} h = quantos minutos?`, Math.round(hh * 60), { dica: "Multiplique a parte decimal por 60.", como, passos: [`${fmt(hh)} × 60 = ${fmt(hh * 60)} min.`, `Cuidado: ${fmt(hh)} h NÃO é ${Math.floor(hh)} h ${Math.round((hh % 1) * 100)} min.`], vis: [] }); }
        const m = r.pick([90, 150, 45, 75, 105, 210, 135, 18, 36, 252, 54, 84, 99, 126, 330]); return nx(`${m} min = quantas horas? (em número decimal)`, m / 60, { dica: "÷ 60.", como, passos: [`${m} ÷ 60 = ${fmt(m / 60)} h.`], vis: [] }, 1e-9); }
      const hi = r.int(6, 21), mi = r.pick([5, 10, 15, 20, 30, 40, 45, 50]), dh = r.int(1, 3), dm = r.pick([15, 25, 35, 40, 50]), tot = hi * 60 + mi + dh * 60 + dm, hf = Math.floor(tot / 60) % 24, mf = tot % 60;
      const hs = (H, M) => `${H}h${String(M).padStart(2, "0")}`, certa = hs(hf, mf), errs = [hs((hf + 1) % 24, mf), hs(hf, (mf + 10) % 60), mi + dm >= 60 ? hs(hi + dh, mi + dm - 60) : hs(hf, (mf + 30) % 60), hs((hf + 23) % 24, mf)];
      return ax(r, `Um filme começa às ${hs(hi, mi)} e dura ${dh} h ${dm} min. A que horas termina?`, certa, errs, { dica: "Some horas com horas e minutos com minutos; 60 minutos viram 1 hora.", como, passos: [`${hi} h + ${dh} h = ${hi + dh} h; ${mi} min + ${dm} min = ${mi + dm} min.`, mi + dm >= 60 ? `${mi + dm} min = 1 h ${mi + dm - 60} min → ${certa}.` : `Termina às ${certa}.`], porque: Object.fromEntries(errs.map(e => [e, "Confira a soma dos minutos (60 min = 1 h)."])), vis: [] });
    }),
    /* ================= Números inteiros, racionais, irracionais (3 níveis, desde 08/12/2026) ================= */
    nClassif: comNiveis((r, h, nv) => {
      const k = r.int(2, 15), m = r.int(2, 9), nq = naoQuadrado(r, 2, 99);
      /* cada caso: [número como aparece, conjunto, valor depois de simplificar, passos, dica] */
      const N = [
        () => { const n = r.int(0, 999); return [fmt(n), "N", fmt(n), [`${fmt(n)} já está pronto: é inteiro e não é negativo.`], "Ele é negativo? Tem vírgula?"]; },
        () => [`√${k * k}`, "N", k, [`√${k * k} = ${k}, porque ${k} × ${k} = ${k * k}.`, `${k} é inteiro e não negativo.`], `Quanto vezes ele mesmo dá ${k * k}?`],
        () => [fr(k * m, m), "N", k, [`${fr(k * m, m)} = ${k * m} ÷ ${m} = ${k}.`, `A divisão é exata: dá o natural ${k}.`], "Faça a divisão: ela é exata?"]
      ];
      const Z = [
        () => { const n = r.int(1, 999); return ["−" + fmt(n), "Z", "−" + fmt(n), [`−${fmt(n)} é inteiro, mas é negativo: não serve para contar.`], "Os naturais têm números negativos?"]; },
        () => [`−√${k * k}`, "Z", -k, [`√${k * k} = ${k}, então −√${k * k} = −${k}.`, `−${k} é inteiro negativo.`], "Faça a raiz e depois ponha o sinal."],
        () => [fr("−" + k * m, m), "Z", -k, [`−${k * m} ÷ ${m} = −${k}.`, "Divisão exata, resultado negativo."], "Faça a divisão e cuide do sinal."]
      ];
      const Q = [
        () => { let a = r.int(1, 12), b = r.int(2, 13); while (mdc(a, b) !== 1 || a % b === 0) { a = r.int(1, 12); b = r.int(2, 13); } const neg = r.f() < 0.4;
          return [fr((neg ? "−" : "") + a, b), "Q", fmt((neg ? -a : a) / b, 3), [`${a} ÷ ${b} não é exata: o resultado não é inteiro.`, `Mas é uma fração de inteiros (a/b), então é racional.`], "Essa divisão dá um inteiro?"]; },
        () => { const d = r.int(1, 9), e = r.int(0, 9); const s = `${r.int(0, 4)},${d}${e}${d}${e}…`; return [s, "Q", s, [`O bloco "${d}${e}" se repete para sempre: é dízima periódica.`, "Toda dízima periódica vira fração (período sobre 99 aqui), então é racional."], "As casas repetem um bloco?"]; },
        () => { const v = r.int(11, 999) / 100; return [fmt(v), "Q", fmt(v), [`${fmt(v)} tem casas decimais que acabam: decimal exato.`, `${fmt(v)} = ${fr(Math.round(v * 100), 100)}: vira fração, então é racional.`], "Tem vírgula? As casas acabam?"]; },
        () => { let a = r.int(1, 9), b = r.int(2, 9); while (mdc(a, b) !== 1 || a === b) { a = r.int(1, 9); b = r.int(2, 9); }
          return [`√(${fr(a * a, b * b)})`, "Q", fr(a, b), [`Raiz de fração: raiz de cima sobre raiz de baixo.`, `√${a * a} = ${a} e √${b * b} = ${b}, então dá ${fr(a, b)}.`, "Fração que não é inteira: racional."], "Tire a raiz de cima e a de baixo separadas."]; }
      ];
      const I = [
        () => [`√${nq}`, "I", `√${nq}`, [`${nq} não é quadrado perfeito (${Math.floor(Math.sqrt(nq))}² = ${Math.floor(Math.sqrt(nq)) ** 2} e ${Math.floor(Math.sqrt(nq)) + 1}² = ${(Math.floor(Math.sqrt(nq)) + 1) ** 2}).`, `Então √${nq} = ${fmt(Math.sqrt(nq), 4)}… com casas infinitas e sem período: irracional.`], `${nq} é quadrado de algum inteiro?`],
        () => { const t = r.pick(["π", "2π", "π/2", "3π"]); return [t, "I", t, ["π = 3,14159… é irracional.", "Multiplicar ou dividir um irracional por um inteiro (diferente de 0) continua irracional."], "π é racional?"]; },
        () => [`${m}√${nq}`, "I", `${m}√${nq}`, [`√${nq} é irracional (${nq} não é quadrado perfeito).`, `${m} × (irracional) continua irracional.`], `√${nq} é exata?`]
      ];
      /* nível 2 e 3: números disfarçados (parecem uma coisa e são outra) */
      const D2 = [
        () => { const [a, b] = parQuadrado(r); return [`√${a} · √${b}`, "N", Math.sqrt(a * b), [`√${a} · √${b} = √(${a} × ${b}) = √${a * b}.`, `√${a * b} = ${Math.sqrt(a * b)}: natural!`, "Dois irracionais multiplicados podem dar um natural."], "Junte as raízes numa só: √a · √b = √(a·b)."]; },
        () => { const n = naoQuadrado(r, 2, 30); return [`(√${n})²`, "N", n, [`Elevar ao quadrado desfaz a raiz: (√${n})² = ${n}.`, `${n} é natural.`], "O que o quadrado faz com a raiz?"]; },
        () => { const n = naoQuadrado(r, 2, 20), t = n + r.int(2, 9); return [`(√${n})² − ${t}`, "Z", n - t, [`(√${n})² = ${n}.`, `${n} − ${t} = ${n - t}: inteiro negativo.`], "Resolva o quadrado da raiz primeiro."]; },
        () => { const n = r.pick([2, 3, 5]), c = r.int(2, 6); return [`√${n * c * c} ÷ √${n}`, "N", c, [`√${n * c * c} ÷ √${n} = √(${n * c * c} ÷ ${n}) = √${c * c}.`, `√${c * c} = ${c}: natural.`], "Junte numa raiz só: √a ÷ √b = √(a ÷ b)."]; },
        () => { const n = r.pick([2, 3, 5]); return [`√${n} + √${n}`, "I", `2√${n}`, [`√${n} + √${n} = 2√${n} (como x + x = 2x).`, `2 × (irracional) continua irracional.`], "Some como se √" + n + " fosse uma letra."]; },
        () => { const a = r.int(1, 9); return [`0,${a}${a}${a}… × 9`, "N", a, [`0,${a}${a}${a}… = ${fr(a, 9)}.`, `${fr(a, 9)} × 9 = ${a}: natural.`], "Escreva a dízima como fração primeiro."]; }
      ];
      const D3 = [
        () => { const L = r.int(2, 9); return [`a diagonal de um quadrado de lado ${L} cm`, "I", `${L}√2`, [`Pitágoras: d² = ${L}² + ${L}² = ${2 * L * L}.`, `d = √${2 * L * L} = ${L}√2 ≈ ${fmt(L * Math.SQRT2, 2)}: irracional.`], "Use Pitágoras com os dois lados iguais."]; },
        () => { const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]); return [`a hipotenusa de um triângulo retângulo de catetos ${a} e ${b}`, "N", c, [`c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.`, `c = √${c * c} = ${c}: natural.`], "Pitágoras: c² = a² + b²."]; },
        () => { const t0 = r.int(2, 15), t1 = -r.int(1, 9); return [`a variação de temperatura quando ela cai de ${t0} °C para ${fmt(t1)} °C`, "Z", t1 - t0, [`Variação = final − inicial = ${fmt(t1)} − ${t0} = ${fmt(t1 - t0)}.`, `Deu ${fmt(t1 - t0)}: inteiro negativo (a temperatura caiu).`], "Variação = final − inicial."]; },
        () => { const R = r.int(2, 9); return [`o comprimento de uma circunferência de raio ${R} m`, "I", `${2 * R}π`, [`C = 2πr = 2 · π · ${R} = ${2 * R}π.`, `${2 * R}π ≈ ${fmt(2 * R * Math.PI, 2)}: π é irracional, então ${2 * R}π também é.`], "Fórmula do comprimento: C = 2πr."]; },
        () => { const A = r.pick([2, 3, 5, 6, 7, 8, 10, 12, 18, 20]); return [`o lado de um quadrado de área ${A} m²`, "I", `√${A}`, [`Lado² = ${A}, então lado = √${A}.`, `${A} não é quadrado perfeito: √${A} ≈ ${fmt(Math.sqrt(A), 3)}… é irracional.`], "Área do quadrado = lado²."]; },
        () => { const k2 = r.int(3, 15); return [`o lado de um quadrado de área ${k2 * k2} m²`, "N", k2, [`Lado² = ${k2 * k2}, então lado = √${k2 * k2} = ${k2}.`, `${k2} é natural.`], "Área do quadrado = lado²."]; },
        () => { const p = r.int(2, 9), q = r.pick([4, 5, 8]); return [`o preço por pessoa quando ${p} pessoas dividem R$ ${p * q + 1}`, "Q", fmt((p * q + 1) / p, 4), [`${p * q + 1} ÷ ${p} = ${fmt((p * q + 1) / p, 4)}${(p * q + 1) % p ? "" : ""}.`, `É um quociente de inteiros que não dá inteiro: racional.`], "Divida o total pelo número de pessoas."]; }
      ];
      let caso;
      if (nv === 1) caso = r.pick([r.pick(N), r.pick(Z), r.pick(Q), r.pick(I)])();
      else if (nv === 2) caso = (r.f() < 0.6 ? r.pick(D2) : r.pick([r.pick(Q), r.pick(I), r.pick(N.slice(1)), r.pick(Z.slice(1))]))();
      else caso = (r.f() < 0.7 ? r.pick(D3) : r.pick(D2))();
      const [x, em, val, passos, dica] = caso;
      const rotVis = em === "I" ? plano(String(val)) : typeof val === "number" ? fmt(val) : plano(String(val));
      const NOMES = { N: "Naturais (ℕ)", Z: "Inteiros (ℤ)", Q: "Racionais (ℚ)", I: "Irracionais" };
      const ORD = ["N", "Z", "Q", "I"], ie = ORD.indexOf(em);
      const porque = {};
      ORD.forEach((c, i) => {
        porque[NOMES[c]] = c === em ? "Certa: é o conjunto mais apertado que contém o número."
          : c === "I" ? "Não: o número vira fração (ou é inteiro). Irracional não vira fração."
          : em === "I" ? "Não: o número tem casas infinitas sem período, então não está em ℕ, ℤ nem ℚ."
          : i > ie ? `Também contém o número (ℕ ⊂ ℤ ⊂ ℚ), mas existe um conjunto menor: ${NOMES[em]}.`
          : c === "N" ? (em === "Z" ? "Não: é negativo, e os naturais começam no 0." : "Não: não é inteiro (sobra parte decimal).")
          : "Não: não é inteiro (sobra parte decimal).";
      });
      const pede = nv === 3 && /^[a-z]/.test(x) ? `Qual é o menor conjunto numérico que contém ${x}?` : `Qual é o menor conjunto numérico ao qual ${x} pertence?`;
      return Object.assign({ p: pede, dica, porque, como: ["Primeiro simplifique: faça a raiz, a divisão ou a conta e veja que número sai.", "Depois suba a escada ℕ → ℤ → ℚ e pare no primeiro conjunto que serve.", "Só é irracional se as casas decimais forem infinitas e sem repetir (√ não exata, π)."],
        passos: passos.concat([`Menor conjunto: ${NOMES[em]}.`]), vis: [{ t: "conjuntos", x: rotVis.length <= 10 ? rotVis : "?", em }] },
        alternativas(r, NOMES[em], ORD.filter(c => c !== em).map(c => NOMES[c])));
    }),
    nRacIrr: comNiveis((r, h, nv) => {
      /* candidatos: {t: como aparece, irr, por: por quê} */
      const irr = [
        () => { const n = naoQuadrado(r, 2, 99), k = Math.floor(Math.sqrt(n)); return { t: `√${n}`, irr: 1, por: `${n} não é quadrado perfeito (fica entre ${k * k} e ${(k + 1) ** 2}): √${n} = ${fmt(Math.sqrt(n), 3)}… sem período.` }; },
        () => { const t = r.pick(["π", "2π", "π/2", "π/3", "3π"]); return { t, irr: 1, por: "π é irracional; multiplicar ou dividir por inteiro não muda isso." }; },
        () => { const n = r.pick([2, 3, 5, 6, 7]), m = r.int(2, 5); return { t: `${m}√${n}`, irr: 1, por: `√${n} é irracional; ${m} × √${n} continua irracional.` }; },
        () => { const d = r.int(1, 9); return { t: `0,${d}0${d}00${d}000${d}…`, irr: 1, por: "Os zeros entre os algarismos vão aumentando: nenhum bloco se repete igual. Infinito sem período: irracional." }; }
      ];
      const rac = [
        () => { const k = r.int(2, 15); return { t: `√${k * k}`, irr: 0, por: `√${k * k} = ${k} (raiz exata): racional.` }; },
        () => { let a = r.int(1, 9), b = r.int(2, 11); while (mdc(a, b) !== 1) b++; return { t: fr(a, b), irr: 0, por: `Já é fração de inteiros: racional.` }; },
        () => { const a = r.int(1, 9), b = r.int(0, 9); return { t: `${r.int(0, 3)},${a}${b}${a}${b}…`, irr: 0, por: `Dízima periódica (repete "${a}${b}"): vira fração, é racional.` }; },
        () => { const v = r.int(11, 999) / 100; return { t: fmt(v), irr: 0, por: `Decimal exato: ${fmt(v)} = ${fr(Math.round(v * 100), 100)}, racional.` }; },
        () => { const k = r.int(1, 30); return { t: "−" + k, irr: 0, por: `Inteiro (negativo): −${k} = −${k}/1, racional.` }; }
      ];
      const disf = [
        () => { const [a, b] = parQuadrado(r); return { t: `√${a} · √${b}`, irr: 0, por: `√${a} · √${b} = √${a * b} = ${Math.sqrt(a * b)}: racional, mesmo sendo duas raízes não exatas.` }; },
        () => { const n = naoQuadrado(r, 2, 30); return { t: `(√${n})²`, irr: 0, por: `O quadrado desfaz a raiz: (√${n})² = ${n}, racional.` }; },
        () => { const k = r.int(1, 9); return { t: `√0,${k * k < 10 ? "0" + k * k : k * k}`, irr: 0, por: `√0,${k * k < 10 ? "0" + k * k : k * k} = 0,${k}, porque 0,${k} × 0,${k} = 0,${k * k < 10 ? "0" + k * k : k * k}: racional.` }; },
        () => { const n = naoQuadrado(r, 2, 20), m = r.int(1, 9); return { t: `√${n} + ${m}`, irr: 1, por: `√${n} é irracional; somar um inteiro só desloca o número, as casas continuam sem período.` }; },
        () => { const n = r.pick([2, 3, 5]); return { t: `√${n} · √${n}`, irr: 0, por: `√${n} · √${n} = ${n}: racional.` }; },
        () => { const n = r.pick([2, 3, 5, 7]); return { t: `√${4 * n}`, irr: 1, por: `√${4 * n} = 2√${n}, e √${n} não é exata: irracional.` }; },
        () => { const a = r.int(1, 6), b = r.int(a + 1, 9); return { t: `√(${fr(a * a, b * b)})`, irr: 0, por: `√(${fr(a * a, b * b)}) = ${fr(a, b)}: racional.` }; }
      ];
      const ctx = [
        () => { const L = r.int(2, 9); return { t: `a diagonal de um quadrado de lado ${L}`, irr: 1, por: `d = ${L}√2 ≈ ${fmt(L * Math.SQRT2, 2)}: irracional (√2 não é exata).` }; },
        () => { const R = r.int(1, 6); return { t: `o comprimento de uma circunferência de raio ${R}`, irr: 1, por: `C = 2π · ${R} = ${2 * R}π: irracional.` }; },
        () => { const A = r.pick([2, 3, 5, 6, 8, 10, 12]); return { t: `o lado de um quadrado de área ${A}`, irr: 1, por: `lado = √${A}, que não é exata: irracional.` }; },
        () => { const L = r.pick([2, 4, 6]); return { t: `a altura de um triângulo equilátero de lado ${L}`, irr: 1, por: `h = L√3/2 = ${L / 2}√3: irracional.` }; },
        () => { const k = r.int(3, 12); return { t: `o lado de um quadrado de área ${k * k}`, irr: 0, por: `lado = √${k * k} = ${k}: racional.` }; },
        () => { const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return { t: `a hipotenusa de catetos ${a} e ${b}`, irr: 0, por: `√(${a * a} + ${b * b}) = √${c * c} = ${c}: racional.` }; },
        () => { const R = r.int(2, 9); return { t: `o raio de um círculo de diâmetro ${2 * R + 1}`, irr: 0, por: `raio = ${2 * R + 1} ÷ 2 = ${fmt((2 * R + 1) / 2)}: racional.` }; },
        () => { const a = r.int(1, 8); return { t: `o resultado de ${a} ÷ 9 na calculadora (0,${a}${a}${a}…)`, irr: 0, por: `0,${a}${a}${a}… = ${fr(a, 9)}: dízima periódica, racional.` }; }
      ];
      const querIrr = r.f() < 0.55;
      const fonte = nv === 1 ? [irr, rac] : nv === 2 ? [irr.concat(disf.filter(f => 1)), rac.concat(disf)] : [ctx.concat(disf), ctx.concat(disf)];
      const sorteia = (lista, alvo) => { for (let t = 0; t < 50; t++) { const c = r.pick(lista)(); if (!!c.irr === alvo) return c; } return null; };
      const certa = sorteia(querIrr ? fonte[0] : fonte[1], querIrr);
      const errs = [], vistos = new Set([certa.t]);
      for (let t = 0; errs.length < 4 && t < 80; t++) { const c = sorteia(querIrr ? fonte[1] : fonte[0], !querIrr); if (c && !vistos.has(c.t)) { vistos.add(c.t); errs.push(c); } }
      const porque = {}; [certa].concat(errs).forEach(c => (porque[c.t] = (c === certa ? "Certa. " : "") + c.por));
      const pede = nv === 3 ? `Um engenheiro anotou cinco medidas. Qual delas é um número ${querIrr ? "irracional" : "racional"}?` : `Qual destes números é ${querIrr ? "irracional" : "racional"}?`;
      return Object.assign({ p: pede, porque, dica: nv === 1 ? "Para cada um: dá para escrever como fração a/b? Raiz exata, dízima periódica e decimal exato dão." : "Simplifique cada um antes de julgar: junte raízes, desfaça quadrados, calcule a medida.",
        como: ["Racional = dá para escrever como fração a/b de inteiros: inteiros, decimais exatos, dízimas periódicas e raízes exatas.", "Irracional = casas infinitas e sem período: raiz não exata (√2, √3, √5…), π e o que sai deles por soma ou multiplicação com inteiros.", "Cuidado com o disfarce: √8 · √2 = √16 = 4 é racional."],
        passos: [`Analise uma por uma (veja abaixo).`, `A única ${querIrr ? "irracional" : "racional"} é ${plano(certa.t)}: ${certa.por}`],
        vis: [{ t: "conjuntos", x: plano(certa.t).length <= 10 ? plano(certa.t) : querIrr ? "irracional" : "racional", em: querIrr ? "I" : "Q" }] },
        alternativas(r, certa.t, errs.map(c => c.t)));
    }),
    nFracDec: comNiveis((r, h, nv) => {
      const k = nv === 1 ? r.int(0, 1) : nv === 2 ? r.int(2, 4) : r.int(5, 7);
      const dizima = (inteiro, ante, per) => { /* x = inteiro,ante(per)(per)… → fração */
        const a = String(ante), p = String(per), n = Number(String(inteiro) + a + p) - Number(String(inteiro) + a), d = Number("9".repeat(p.length) + "0".repeat(a.length));
        return [n, d];
      };
      /* tabela do método: x, 10x (ou 100x), a subtração que some com a parte infinita */
      const tabDiz = (txt, per, n, d) => ({ t: "tabela", cab: ["Conta", "Valor"], lin: [["x", txt], [`${fmt(10 ** per.length)}x`, `${per},${per}${per}…`], [`${fmt(10 ** per.length)}x − x = ${"9".repeat(per.length)}x`, String(n)], ["x", fr(n, d) + (mdc(n, d) > 1 ? " = " + fr(n / mdc(n, d), d / mdc(n, d)) : "")]], foco: 3 });
      if (k === 0) { const b = r.pick([2, 4, 5, 8, 10, 20, 25]); let a = r.int(1, b * 2); if (a % b === 0) a++;
        return Object.assign(num(`Escreva ${fr(a, b)} em decimal.`, a / b, "", 1e-9), { dica: `Fração é divisão: faça ${a} ÷ ${b}.`, como: ["O traço da fração é uma divisão: numerador ÷ denominador.", "Se a divisão não for exata de cabeça, transforme o denominador em 10, 100 ou 1000."],
          passos: [`${fr(a, b)} = ${a} ÷ ${b}.`, b === 10 ? `Dividir por 10 é andar a vírgula uma casa: ${fmt(a / b)}.` : `Truque: multiplique em cima e embaixo por ${100 / b === Math.round(100 / b) ? 100 / b : 1000 / b} para ficar com ${100 / b === Math.round(100 / b) ? 100 : 1000} embaixo: ${fr(a * (100 / b === Math.round(100 / b) ? 100 / b : 1000 / b), 100 / b === Math.round(100 / b) ? 100 : 1000)}.`, `Resultado: ${fmt(a / b)}.`],
          vis: a <= b ? [{ t: "pizza", n: a, d: b }] : [{ t: "barras", fr: [[a, b, `${a}/${b}`]] }] }); }
      if (k === 1) { const a = r.int(1, 8), [n, d] = dizima(0, "", a);
        return Object.assign(frac(n, d, "", `Escreva a dízima 0,${a}${a}${a}… como fração irredutível.`, { soFracao: true }), { dica: "Chame a dízima de x e multiplique por 10: o que acontece com as casas depois da vírgula?",
          como: ["Chame a dízima de x.", "Multiplique por 10 (período de 1 algarismo): as casas depois da vírgula continuam iguais.", "Subtraia: a parte infinita some."],
          passos: [`x = 0,${a}${a}${a}…`, `10x = ${a},${a}${a}${a}…`, `10x − x = ${a} → 9x = ${a} → x = ${fr(a, 9)}${mdc(a, 9) > 1 ? " = " + fr(a / mdc(a, 9), 9 / mdc(a, 9)) : ""}.`, "Atalho: período de 1 algarismo sobre 9."],
          vis: [tabDiz(`0,${a}${a}${a}…`, String(a), n, d)] }); }
      if (k === 2) { let ab = r.int(10, 98); if (ab % 11 === 0) ab++; const s = String(ab), [n, d] = dizima(0, "", s);
        return Object.assign(frac(n, d, "", `Escreva a dízima 0,${s}${s}${s}… como fração irredutível.`, { soFracao: true }), { dica: "O período tem 2 algarismos: multiplique x por 100.",
          como: ["Período de 2 algarismos: multiplique por 100 para o período \"pular\" para antes da vírgula.", "Subtraia x: sobra um número inteiro.", "Simplifique no fim (divida em cima e embaixo pelo MDC)."],
          passos: [`x = 0,${s}${s}…`, `100x = ${ab},${s}${s}…`, `100x − x = ${ab} → 99x = ${ab} → x = ${fr(ab, 99)}.`, mdc(ab, 99) > 1 ? `Simplifique por ${mdc(ab, 99)}: ${fr(ab / mdc(ab, 99), 99 / mdc(ab, 99))}.` : `${ab} e 99 não têm divisor comum: já é irredutível.`],
          vis: [tabDiz(`0,${s}${s}${s}…`, s, n, d)] }); }
      if (k === 3) { const b = r.pick([3, 6, 9, 11, 12, 15]); let a = r.int(1, b - 1); while (mdc(a, b) !== 1) a = r.int(1, b - 1);
        const casas = v => { let s = fmt(v, 8).split(",")[1] || ""; return s; };
        const per = (() => { const v = a / b, s = casas(v); for (let L = 1; L <= 2; L++) for (let st = 0; st <= 2; st++) { const blk = s.substr(st, L); if (blk && s.substr(st + L, L) === blk && s.substr(st + 2 * L, L) === blk) return [s.substr(0, st), blk]; } return ["", s.slice(0, 2)]; })();
        const certo = `0,${per[0]}${per[1]}${per[1]}${per[1]}…`.replace(/(…)$/, "…");
        const e1 = `0,${per[0]}${per[1]}`, e2 = `0,${per[0]}${String(+per[1] + 1).padStart(per[1].length, "0")}${String(+per[1] + 1).padStart(per[1].length, "0")}…`, e3 = `0,${a}${b}`, e4 = fmt(b / a, 3);
        /* conta armada: cada resto × 10 dividido por b, até o resto repetir */
        const contas = []; let resto = a; const vistosR = new Set();
        while (!vistosR.has(resto) && contas.length < 5) { vistosR.add(resto); const q = Math.floor(resto * 10 / b), nr = resto * 10 % b; contas.push(`${resto * 10} ÷ ${b} = ${q}, resto ${nr}`); resto = nr; }
        return Object.assign(alt(r, `Qual é a forma decimal de ${fr(a, b)}?`, certo, [e1, e2, e3, e4], ""), { dica: `Faça ${a} ÷ ${b} armando a conta e observe o resto: quando ele repetir, as casas repetem.`,
          porque: { [certo]: `Certa: ${a} ÷ ${b} = ${certo} (o resto volta a se repetir).`, [e1]: "Corta a dízima: as casas não acabam.", [e2]: "Período errado: confira a divisão.", [e3]: "Juntou numerador e denominador: não é assim que fração vira decimal.", [e4]: `Isso é ${b} ÷ ${a} (divisão invertida).` },
          como: ["Fração é divisão: numerador ÷ denominador.", `Denominador com fator 3, 7, 11…: a divisão nunca acaba e vira dízima periódica.`, "Faça até o resto repetir: dali em diante tudo repete."],
          passos: [`${a} ÷ ${b}: ${a} não cabe em ${b}. Escreva 0, e a vírgula, e continue com ${a * 10}.`].concat(contas.map(t => t + "."), [`O resto ${resto} já apareceu antes: dali em diante tudo se repete. ${fr(a, b)} = ${certo}`]) }); }
      if (k === 4 || k === 5) { /* dízima composta: 0,a(b) ou inteiro,a(b) */
        const i = k === 5 ? r.int(1, 3) : 0, a = r.int(1, 9), b = r.int(1, 9); if (a === b) return G.nFracDec(r, h, nv);
        const [n, d] = dizima(i, String(a), String(b)), txt = `${i},${a}${b}${b}${b}…`, x10 = Number(String(i) + a), x100 = Number(String(i) + a + b);
        const pede = k === 5 ? `Uma calculadora mostrou ${txt} como resultado da divisão de dois inteiros. Qual é essa fração, na forma irredutível?` : `Escreva a dízima ${txt} como fração irredutível.`;
        return Object.assign(frac(n, d, "", pede, { soFracao: true }), { dica: "Só o " + b + " repete; o " + a + " vem antes. Multiplique x por 10 e por 100 e subtraia um do outro.",
          como: ["Dízima composta: tem uma parte que não repete (" + a + ") antes do período (" + b + ").", "Multiplique por 10 para a parte que não repete passar a vírgula, e por 100 para passar também um período.", "Subtraia as duas: a cauda infinita some."],
          passos: [`x = ${txt}`, `10x = ${x10},${b}${b}${b}…`, `100x = ${x100},${b}${b}…`, `100x − 10x = ${x100} − ${x10} → 90x = ${n} → x = ${fr(n, d)}.`, mdc(n, d) > 1 ? `Simplifique por ${mdc(n, d)}: ${fr(n / mdc(n, d), d / mdc(n, d))}.` : "Já é irredutível."],
          vis: [{ t: "tabela", cab: ["Conta", "Valor"], lin: [["x", txt], ["10x", `${x10},${b}${b}${b}…`], ["100x", `${x100},${b}${b}…`], ["100x − 10x = 90x", String(n)], ["x", fr(n, d) + (mdc(n, d) > 1 ? " = " + fr(n / mdc(n, d), d / mdc(n, d)) : "")]], foco: 4 }] }); }
      if (k === 6) { const b = r.pick([8, 16, 20, 25, 40]), a = r.int(1, b - 1), pc = 100 * a / b;
        const coisa = r.pick([["dos alunos de uma turma usam óculos", "alunos"], ["dos entrevistados preferem ônibus", "entrevistados"], ["das questões de um simulado foram de Matemática", "questões"]]);
        return Object.assign(num(`Em uma pesquisa, ${a} de cada ${b} ${coisa[0].replace(/^d[oa]s /, "")}. Que porcentagem isso representa?`, pc, "", 1e-9), { dica: `Escreva ${fr(a, b)} em decimal e multiplique por 100.`,
          como: [`"${a} de cada ${b}" é a fração ${fr(a, b)}.`, "Porcentagem = decimal × 100 (de cada 100)."],
          passos: [`${fr(a, b)} = ${a} ÷ ${b} = ${fmt(a / b, 4)}.`, `${fmt(a / b, 4)} × 100 = ${fmt(pc, 2)}%.`],
          vis: [{ t: "porcento", p: Math.round(pc) }] }); }
      /* k === 7: comparar fração e decimal */
      const b = r.pick([3, 6, 7, 9, 11]), a = r.int(1, b - 1), v = Math.round(a / b * 100) / 100, maior = a / b > v;
      return Object.assign(alt(r, `Qual é a relação entre ${fr(a, b)} e ${fmt(v)}?`, maior ? `${fr(a, b)} > ${fmt(v)}` : a / b < v ? `${fr(a, b)} < ${fmt(v)}` : `${fr(a, b)} = ${fmt(v)}`, [`${fr(a, b)} = ${fmt(v)}`, `${fr(a, b)} < ${fmt(v)}`, `${fr(a, b)} > ${fmt(v)}`, `Não dá para comparar fração com decimal`], ""),
        { dica: `Faça ${a} ÷ ${b} com 3 ou 4 casas e compare casa por casa.`, porque: { "Não dá para comparar fração com decimal": "Dá sim: transforme a fração em decimal." },
          como: ["Para comparar, deixe os dois no mesmo formato: fração vira decimal (divisão).", `${fr(a, b)} tem denominador ${b}: dá dízima, ${fmt(v)} é só um arredondamento.`],
          passos: [`${fr(a, b)} = ${a} ÷ ${b} = ${fmt(a / b, 5)}…`, `Compare com ${fmt(v)}: ${maior ? "a fração é um pouco maior" : "a fração é um pouco menor"} (o arredondamento ${maior ? "cortou" : "subiu"} as casas).`],
          vis: [{ t: "reta", min: Math.floor(a / b * 10) / 10 - 0.05, max: Math.floor(a / b * 10) / 10 + 0.15, passo: 0.05, pts: [{ x: a / b, rot: `${a}/${b}`, cor: "a", cima: true }, { x: v, rot: fmt(v), cor: "b" }] }] });
    }),
    nReta: comNiveis((r, h, nv) => {
      const k = nv === 1 ? r.int(0, 1) : nv === 2 ? r.int(2, 3) : r.int(4, 5);
      const pts = (vals, foco) => ({ t: "reta", min: Math.floor(Math.min(...vals)) - 1, max: Math.ceil(Math.max(...vals)) + 1, pts: vals.map((v, i) => ({ x: v, rot: plano(foco[i]), cor: i === 0 ? "a" : "c", cima: i % 2 === 1 })) });
      if (k === 0 || k === 2) { /* menor (ou maior) de uma lista */
        const quer = r.f() < 0.5 ? "menor" : "maior";
        const gera = () => { if (k === 0) return r.nz(-20, 20); const t = r.int(0, 3); if (t === 0) { const b = r.pick([2, 3, 4, 5]), a = r.nz(-11, 11); return a % b === 0 ? a + 1 + "/" + b : a + "/" + b; } if (t === 1) return r.nz(-30, 30) / 10; return r.nz(-9, 9); };
        const val = s => (typeof s === "number" ? s : (([a, b]) => a / b)(s.split("/").map(Number)));
        const mostra = s => (typeof s === "number" ? fmt(s) : fr(+s.split("/")[0], +s.split("/")[1]));
        const l = []; for (let t = 0; l.length < 5 && t < 60; t++) { const x = gera(); if (!l.some(y => Math.abs(val(y) - val(x)) < 1e-9)) l.push(x); }
        const ord = l.slice().sort((x, y) => val(x) - val(y)), alvo = quer === "menor" ? ord[0] : ord[4];
        const porque = {}; l.forEach(x => (porque[mostra(x)] = `${mostra(x)} = ${fmt(val(x), 3)}` + (x === alvo ? `: o ${quer === "menor" ? "mais à esquerda" : "mais à direita"} na reta.` : "")));
        return Object.assign(alt(r, `Qual é o ${quer} número?`, mostra(alvo), l.filter(x => x !== alvo).map(mostra), ""), { porque, dica: k === 0 ? "Imagine a reta: quanto mais à esquerda, menor." : "Transforme todas as frações em decimal para comparar.",
          como: ["Na reta, quanto mais à esquerda, menor.", "Todo negativo é menor que todo positivo.", "Entre negativos, o de maior \"tamanho\" é o menor: −8 < −3.", "Fração vira decimal (divisão) para comparar com os outros."],
          passos: [`Em decimal: ${l.map(x => fmt(val(x), 3)).join(" · ")}.`, `Em ordem crescente: ${ord.map(mostra).join(" < ")}.`, `O ${quer} é ${mostra(alvo)}.`],
          vis: [pts([val(alvo)].concat(l.filter(x => x !== alvo).map(val)), [mostra(alvo)].concat(l.filter(x => x !== alvo).map(mostra)))] }); }
      if (k === 1 || k === 3) { /* entre quais inteiros */
        const b = k === 1 ? r.pick([2, 4, 5]) : r.pick([3, 6, 7, 8]); let a = r.int(b + 1, 6 * b); if (a % b === 0) a++; const neg = k === 3 || r.f() < 0.6, x = (neg ? -a : a) / b, lo = Math.floor(x);
        return Object.assign(num(`Na reta numérica, ${fr((neg ? "−" : "") + a, b)} fica entre dois inteiros consecutivos. Qual é o menor deles?`, lo, ""), { dica: `Divida ${a} por ${b}: quantas vezes cabe e quanto sobra?`,
          como: ["Transforme em número misto: quantas vezes o denominador cabe no numerador.", "Nos negativos, cuidado: o menor inteiro é o que fica mais à esquerda (mais \"negativo\")."],
          passos: [`${a} ÷ ${b} = ${Math.floor(a / b)} e sobra ${a % b}: ${fr(a, b)} = ${Math.floor(a / b)} + ${fr(a % b, b)} = ${fmt(a / b, 3)}.`, neg ? `Então ${fr("−" + a, b)} = ${fmt(x, 3)}: fica entre ${lo} e ${lo + 1}.` : `Fica entre ${lo} e ${lo + 1}.`, neg ? `O menor dos dois é ${lo} (mais à esquerda). Pegadinha: não é ${lo + 1}.` : `O menor é ${lo}.`],
          vis: [{ t: "reta", min: lo - 1, max: lo + 2, passo: 1, pts: [{ x, rot: plano(fr((neg ? "−" : "") + a, b)), cor: "a", cima: true }, { x: lo, cor: "b", oco: true }] }] }); }
      if (k === 4) { /* temperaturas: cidade mais fria / ordem */
        const cid = r.emb(["Curitiba", "Gramado", "Urubici", "São Joaquim", "Bom Jardim", "Caxias"]).slice(0, 5);
        const T = []; while (T.length < 5) { const v = r.int(-60, 40) / 10; if (!T.includes(v)) T.push(v); }
        const fria = T.indexOf(Math.min(...T)), quente = T.indexOf(Math.max(...T)), pedeFria = r.f() < 0.5, alvo = pedeFria ? fria : quente;
        const porque = {}; cid.forEach((c, i) => (porque[c] = `${fmt(T[i])} °C` + (i === alvo ? (pedeFria ? ": a menor temperatura (mais à esquerda)." : ": a maior temperatura.") : "")));
        return Object.assign(alt(r, `Temperaturas mínimas registradas numa manhã de julho: ${cid.map((c, i) => `${c}, ${fmt(T[i])} °C`).join("; ")}. Qual cidade teve a temperatura ${pedeFria ? "mais baixa" : "mais alta"}?`, cid[alvo], cid.filter((c, i) => i !== alvo), ""),
          { porque, dica: "Ponha as temperaturas na reta. Mais frio = mais à esquerda.", como: ["Temperatura negativa é abaixo de zero: quanto maior o número depois do −, mais frio.", "−4,5 °C é mais frio que −1,2 °C."],
            passos: [`Em ordem crescente: ${T.map((t, i) => [t, cid[i]]).sort((a, b) => a[0] - b[0]).map(([t, c]) => `${c} (${fmt(t)})`).join(" < ")}.`, `${pedeFria ? "Mais baixa" : "Mais alta"}: ${cid[alvo]}.`],
            vis: [{ t: "reta", min: Math.floor(Math.min(...T)) - 1, max: Math.ceil(Math.max(...T)) + 1, pts: T.map((t, i) => ({ x: t, rot: cid[i].split(" ")[0], cor: i === alvo ? "a" : "c", cima: i % 2 === 1 })) }] }); }
      /* k === 5: ponto médio entre duas frações */
      const b1 = r.pick([2, 4]), b2 = r.pick([3, 4, 6]), a1 = -r.int(1, b1 * 2 - 1), a2 = r.int(1, b2 * 2 - 1), x1 = a1 / b1, x2 = a2 / b2, m = mmc(b1, b2) * 2, mn = Math.round((x1 + x2) / 2 * m);
      return Object.assign(frac(mn, m, "", `Numa régua, uma formiga está em ${fr(String(a1).replace("-", "−"), b1)} e outra em ${fr(a2, b2)}. Elas andam uma até a outra e se encontram exatamente no meio do caminho. Em que ponto da reta elas se encontram? (fração irredutível)`),
        { dica: "O ponto do meio é a média dos dois: some e divida por 2.", como: ["O meio entre dois pontos é a média: (a + b) ÷ 2.", "Para somar as frações, use o MMC dos denominadores."],
          passos: [`MMC(${b1}, ${b2}) = ${mmc(b1, b2)}: ${fr(String(a1).replace("-", "−"), b1)} = ${fr(String(a1 * mmc(b1, b2) / b1).replace("-", "−"), mmc(b1, b2))} e ${fr(a2, b2)} = ${fr(a2 * mmc(b1, b2) / b2, mmc(b1, b2))}.`, `Soma: ${fr(String(a1 * mmc(b1, b2) / b1 + a2 * mmc(b1, b2) / b2).replace("-", "−"), mmc(b1, b2))}.`, `Divida por 2: ${fr(String(a1 * mmc(b1, b2) / b1 + a2 * mmc(b1, b2) / b2).replace("-", "−"), 2 * mmc(b1, b2))} = ${frS(mn, m)}.`],
          vis: [{ t: "reta", min: Math.floor(x1) - 1, max: Math.ceil(x2) + 1, pts: [{ x: x1, rot: `${fmt(a1)}/${b1}`, cor: "a" }, { x: x2, rot: `${a2}/${b2}`, cor: "a" }, { x: (x1 + x2) / 2, rot: "meio", cor: "b", cima: true }] }] });
    }),
    nSinais: comNiveis((r, h, nv) => {
      const k = nv === 1 ? r.int(0, 3) : nv === 2 ? r.int(4, 7) : r.int(8, 11);
      const a = r.nz(-20, 20), b = r.nz(-20, 20), c = r.nz(-12, 12);
      const regras = ["Soma: sinais iguais, some e mantenha o sinal; diferentes, subtraia e fique com o sinal do maior.", "Subtrair é somar o oposto: a − (−b) = a + b.", "Multiplicação e divisão: sinais iguais dão +, diferentes dão −."];
      const somaVis = (x, y) => ({ t: "reta", soma: [x, y] });
      if (k === 0) return Object.assign(num(`${par(a)} + ${par(b)}`, a + b, ""), { dica: a * b > 0 ? "Sinais iguais: some e mantenha o sinal." : "Sinais diferentes: quem \"ganha\", o positivo ou o negativo?", como: [regras[0], "Na reta: comece no primeiro e ande o segundo (para a esquerda se for negativo)."],
        passos: a * b > 0 ? [`Sinais iguais: ${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(a + b)}.`, `Mantém o sinal: ${fmt(a + b)}.`] : [`Sinais diferentes: ${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(a + b)}.`, `Fica o sinal do maior em tamanho (${fmt(Math.abs(a) > Math.abs(b) ? a : b)}): ${fmt(a + b)}.`], vis: [somaVis(a, b)] });
      if (k === 1) return Object.assign(num(`${par(a)} − ${par(b)}`, a - b, ""), { dica: "Troque a subtração pela soma do oposto.", como: [regras[1], regras[0]],
        passos: [`${par(a)} − ${par(b)} = ${par(a)} + ${par(-b)}.`, `${fmt(a)} + ${par(-b)} = ${fmt(a - b)}.`], vis: [somaVis(a, -b)] });
      if (k === 2) return Object.assign(num(`${par(a)} × ${par(b)}`, a * b, ""), { dica: "Primeiro o sinal (iguais ou diferentes?), depois a conta sem sinal.", como: [regras[2]],
        passos: [`Sinais ${a * b > 0 ? "iguais" : "diferentes"}: o resultado é ${a * b > 0 ? "positivo" : "negativo"}.`, `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}, então ${fmt(a * b)}.`] });
      if (k === 3) { const p = a * b; return Object.assign(num(`${par(p)} ÷ ${par(b)}`, a, ""), { dica: "Mesma regra da multiplicação para o sinal.", como: [regras[2]],
        passos: [`Sinais ${p * b > 0 ? "iguais" : "diferentes"}: resultado ${a > 0 ? "positivo" : "negativo"}.`, `${Math.abs(p)} ÷ ${Math.abs(b)} = ${Math.abs(a)}, então ${fmt(a)}.`] }); }
      if (k === 4) { const x = r.nz(-9, 9), y = r.nz(-9, 9), z = r.nz(-15, 15), v = x * y - z;
        return Object.assign(num(`${par(x)} × ${par(y)} − ${par(z)}`, v, ""), { dica: "Multiplicação primeiro. Depois, menos com menos vira mais.", como: ["Ordem: multiplicação antes da subtração.", regras[2], regras[1]],
          passos: [`${par(x)} × ${par(y)} = ${fmt(x * y)}.`, `${fmt(x * y)} − ${par(z)} = ${fmt(x * y)} + ${par(-z)} = ${fmt(v)}.`] }); }
      if (k === 5) { const n = r.int(2, 5), e = r.pick([2, 3, 4]), v = (-n) ** e, semPar = r.f() < 0.5, vv = semPar ? -(n ** e) : v;
        return Object.assign(num(semPar ? `−${n}${sup(e)}` : `(−${n})${sup(e)}`, vv, ""), { dica: semPar ? "Sem parêntese, o expoente pega só o número, não o sinal." : "Conte quantos sinais de menos estão sendo multiplicados.",
          como: ["Com parêntese, (−n)ᵉ: o sinal entra na conta. Expoente par dá +, ímpar dá −.", "Sem parêntese, −nᵉ: calcule nᵉ e ponha o − na frente. Pegadinha clássica do ENEM."],
          passos: semPar ? [`O expoente vale só para o ${n}: ${n}${sup(e)} = ${n ** e}.`, `Põe o sinal na frente: −${n ** e}.`] : [`(−${n})${sup(e)} = ${Array(e).fill(`(−${n})`).join(" × ")}.`, `São ${e} sinais de menos: ${e % 2 ? "ímpar, fica −" : "par, fica +"}. Resultado: ${fmt(v)}.`] }); }
      if (k === 6) { const x = r.nz(-15, 15), y = r.nz(-15, 15), z = r.nz(-15, 15), v = x - y + z;
        return Object.assign(num(`${fmt(x)} − ${par(y)} + ${par(z)}`, v, ""), { dica: "Elimine os parênteses trocando os sinais primeiro.", como: [regras[1], "Depois some tudo da esquerda para a direita (ou junte positivos e negativos)."],
          passos: [`Tire os parênteses: ${fmt(x)} ${-y >= 0 ? "+ " + (-y) : "− " + y} ${z >= 0 ? "+ " + z : "− " + (-z)}.`, `Positivos: ${[x, -y, z].filter(t => t > 0).join(" + ") || "0"} = ${[x, -y, z].filter(t => t > 0).reduce((s, t) => s + t, 0)}. Negativos: ${[x, -y, z].filter(t => t < 0).map(t => fmt(t)).join(" ") || "0"} = ${fmt([x, -y, z].filter(t => t < 0).reduce((s, t) => s + t, 0))}.`, `Resultado: ${fmt(v)}.`] }); }
      if (k === 7) { const x = r.nz(-6, 6), y = r.nz(-6, 6), z = r.nz(-4, 4); const p = x * y * z;
        return Object.assign(num(`${par(x * y * z * 2)} ÷ [${par(x)} × ${par(y)}]`, 2 * z, ""), { dica: "Resolva o colchete primeiro e depois divida.", como: ["Colchetes primeiro.", regras[2]],
          passos: [`${par(x)} × ${par(y)} = ${fmt(x * y)}.`, `${fmt(p * 2)} ÷ ${par(x * y)} = ${fmt(2 * z)} (sinais ${p * 2 * x * y > 0 ? "iguais, +" : "diferentes, −"}).`] }); }
      if (k === 8) { const s0 = -r.int(50, 400), dep = r.int(100, 500), nb = r.int(2, 4), vb = r.int(30, 120), fin = s0 + dep - nb * vb;
        return Object.assign(num(`Sua conta estava no cheque especial, com saldo de R$ ${fmt(s0)}. Você depositou R$ ${dep} e depois pagou ${nb} boletos de R$ ${vb} cada. Qual é o saldo final, em reais? (use − se for negativo)`, fin, ""), { dica: "Negativo = dívida. Depósito soma, pagamento subtrai.",
          como: ["Traduza: saldo negativo é dívida; depósito é +, pagamento é −.", "Multiplique o que se repete (vários boletos iguais) antes de somar."],
          passos: [`Boletos: ${nb} × ${vb} = ${nb * vb}.`, `${fmt(s0)} + ${dep} − ${nb * vb} = ${fmt(s0 + dep)} − ${nb * vb} = ${fmt(fin)}.`, fin < 0 ? "Continua negativo: ainda no cheque especial." : "Saiu do negativo."], vis: [{ t: "reta", min: Math.min(s0, fin, 0) - 50, max: Math.max(s0 + dep, 0) + 50, semNum: true, pts: [{ x: s0, rot: fmt(s0), cor: "bad" }, { x: s0 + dep, rot: fmt(s0 + dep), cor: "b", cima: true }, { x: fin, rot: fmt(fin), cor: "a" }, { x: 0, rot: "0", cor: "c" }] }] }); }
      if (k === 9) { const t0 = -r.int(2, 12), t1 = r.int(3, 25), cai = r.f() < 0.5;
        return Object.assign(num(cai ? `Às 14h a temperatura era ${t1} °C; de madrugada chegou a ${fmt(t0)} °C. Quantos graus ela caiu?` : `De madrugada fazia ${fmt(t0)} °C e às 14h fazia ${t1} °C. Quantos graus a temperatura subiu?`, t1 - t0, ""), { dica: "Variação = maior − menor. Subtrair um negativo vira soma.",
          como: ["Distância entre duas temperaturas = maior − menor.", "Do negativo até o zero, e do zero até o positivo: some os dois pedaços."],
          passos: [`${t1} − ${par(t0)} = ${t1} + ${-t0} = ${t1 - t0}.`, `Na reta: de ${fmt(t0)} até 0 são ${-t0} graus; de 0 até ${t1}, mais ${t1}. Total: ${t1 - t0}.`], vis: [{ t: "reta", min: t0 - 2, max: t1 + 2, passo: 5, saltos: [{ de: t0, passo: t1 - t0, n: 1, cor: "b", rot: (t1 - t0) + " °C" }], pts: [{ x: t0, rot: fmt(t0) + "°", cor: "a" }, { x: t1, rot: t1 + "°", cor: "a" }] }] }); }
      if (k === 10) { const ac = r.int(3, 12), er = r.int(3, 15), pa = r.int(3, 6), pe = r.int(1, 4), tot = ac * pa - er * pe;
        return Object.assign(num(`Num jogo de perguntas, cada acerto vale +${pa} pontos e cada erro vale −${pe}. Um jogador acertou ${ac} e errou ${er}. Qual foi a pontuação final?`, tot, ""), { dica: "Calcule os pontos ganhos e os perdidos separados.",
          como: ["Separe: pontos dos acertos (positivos) e dos erros (negativos).", "Some os dois resultados com a regra de sinais."],
          passos: [`Acertos: ${ac} × (+${pa}) = +${ac * pa}.`, `Erros: ${er} × (−${pe}) = −${er * pe}.`, `Total: ${ac * pa} + (−${er * pe}) = ${fmt(tot)}.`] }); }
      const sub = r.int(1, 4), sob = r.int(2, 15), desce = r.int(sob + 1, sob + sub + 5), fim = sob - desce;
      return Object.assign(num(`Num prédio, o térreo é o andar 0 e os subsolos são −1, −2, −3… Um elevador estava no ${sob}º andar, desceu ${desce} andares e depois subiu ${sub}. Em que andar ele parou? (use − para subsolo)`, fim + sub, ""), { dica: "Descer é subtrair, subir é somar. Passe pelo térreo (0).",
        como: ["Andares acima do térreo são positivos; subsolos, negativos.", "Descer = −, subir = +."],
        passos: [`${sob} − ${desce} = ${fmt(fim)}.`, `${fmt(fim)} + ${sub} = ${fmt(fim + sub)}.`, fim + sub < 0 ? `Andar ${fmt(fim + sub)}: ${-(fim + sub)}º subsolo.` : `Andar ${fim + sub}.`], vis: [{ t: "reta", min: Math.min(fim, 0) - 1, max: sob + 1, passo: 1, semNum: false, saltos: [{ de: sob, passo: -desce, n: 1, cor: "bad", rot: "−" + desce }, { de: fim, passo: sub, n: 1, cor: "b", rot: "+" + sub }], pts: [{ x: sob, cor: "a" }, { x: fim + sub, cor: "a" }] }] });
    }),

    /* ================= Frações (3 níveis, desde 08/12/2026) ================= */
    fSoma: comNiveis((r, h, nv) => {
      /* tabela do MMC, como no caderno: fração → MMC ÷ denominador × numerador → nova fração */
      const tab = (fs, m) => ({ t: "tabela", cab: ["Fração", "Conta", "Vira"], lin: fs.map(([n, d]) => [fr(fmt(n), d), `${m} ÷ ${d} × ${fmt(n)}`, fr(fmt(m / d * n), m)]) });
      const montar = (fs, sin) => { const m = fs.map(f => f[1]).reduce(mmc), nums = fs.map(([n, d]) => m / d * n), tot = nums.reduce((s, x, i) => s + (i && sin[i - 1] === "−" ? -x : x));
        return { m, nums, tot, conta: nums.map((x, i) => (i ? " " + sin[i - 1] + " " : "") + fmt(x)).join("") }; };
      if (nv === 1) { const d = r.int(3, 12), mult = r.f() < 0.5, d2 = mult ? d * r.pick([2, 3]) : d, a = r.int(1, d - 1), c = r.int(1, d2 - 1), mais = r.f() < 0.7;
        if (!mais && a / d < c / d2) return G.fSoma(r, h, nv);
        const s = montar([[a, d], [c, d2]], [mais ? "+" : "−"]);
        return Object.assign(frac(s.tot, s.m, "", `${fr(a, d)} ${mais ? "+" : "−"} ${fr(c, d2)} (simplifique)`), { dica: d === d2 ? "Denominadores iguais: some só os de cima." : `${d2} é múltiplo de ${d}: transforme ${fr(a, d)} em algo sobre ${d2}.`,
          como: ["Só dá para somar pedaços do mesmo tamanho: os denominadores precisam ser iguais.", "Se já são iguais, opere os numeradores e mantenha o denominador.", "Se um denominador é múltiplo do outro, multiplique em cima e embaixo da fração menor."],
          passos: (d === d2 ? [] : [`${fr(a, d)} = ${fr(a * d2 / d, d2)} (× ${d2 / d} em cima e embaixo).`]).concat([`${s.conta} = ${fmt(s.tot)}, sobre ${s.m}: ${fr(fmt(s.tot), s.m)}.`, mdc(s.tot, s.m) > 1 ? `Simplificando por ${mdc(s.tot, s.m)}: ${frS(s.tot, s.m)}.` : "Já está irredutível."]),
          vis: [{ t: "barras", fr: [[a * s.m / d, s.m, `${a}/${d}`], [c * s.m / d2, s.m, `${c}/${d2}`, "b"]] }] }); }
      if (nv === 2) { const b = r.int(2, 9); let d = r.int(2, 9); while (d === b || mmc(b, d) === Math.max(b, d)) d = r.int(2, 12); const a = r.int(1, b + 2), c = r.int(1, d + 2), mais = r.f() < 0.55;
        const s = montar([[a, b], [c, d]], [mais ? "+" : "−"]);
        return Object.assign(frac(s.tot, s.m, "", `${fr(a, b)} ${mais ? "+" : "−"} ${fr(c, d)} (simplifique)`), { dica: `Ache o MMC de ${b} e ${d}: ele vira o novo denominador.`,
          como: ["Denominadores diferentes: troque as frações por outras equivalentes com o mesmo denominador (o MMC).", "Para cada fração: MMC ÷ denominador × numerador.", "Opere os numeradores, mantenha o MMC embaixo e simplifique.", "Atalho do X (a·d ± b·c)/(b·d) também funciona, mas costuma dar número maior para simplificar."],
          passos: [`MMC(${b}, ${d}) = ${s.m}.`, `${fr(a, b)} → ${s.m} ÷ ${b} × ${a} = ${s.nums[0]}; ${fr(c, d)} → ${s.m} ÷ ${d} × ${c} = ${s.nums[1]}.`, `${fr(s.nums[0], s.m)} ${mais ? "+" : "−"} ${fr(s.nums[1], s.m)} = ${fr(fmt(s.tot), s.m)}.`, mdc(Math.abs(s.tot), s.m) > 1 ? `Simplificando: ${frS(s.tot, s.m)}.` : "Já está irredutível."],
          vis: [tab([[a, b], [c, d]], s.m), { t: "barras", fr: [[s.nums[0], s.m, `${a}/${b}`], [s.nums[1], s.m, `${c}/${d}`, "b"]] }] }); }
      if (r.f() < 0.5) { /* três frações, com sinais misturados */
        const D = r.emb([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 3), fs = D.map(d => [r.int(1, d - 1), d]), sin = [r.pick(["+", "−"]), r.pick(["+", "−"])], s = montar(fs, sin);
        return Object.assign(frac(s.tot, s.m, "", `${fr(fs[0][0], fs[0][1])} ${sin[0]} ${fr(fs[1][0], fs[1][1])} ${sin[1]} ${fr(fs[2][0], fs[2][1])} (simplifique)`), { dica: `MMC dos três denominadores: ${D.join(", ")}. Mantenha o sinal de cada fração.`,
          como: ["Com três frações, o MMC é de todos os denominadores.", "Monte a tabela: MMC ÷ denominador × numerador para cada uma.", "Os sinais de cada fração continuam com ela."],
          passos: [`MMC(${D.join(", ")}) = ${s.m}.`, `Numeradores novos: ${s.nums.join(", ")}.`, `Junte tudo sobre ${s.m}: ${fr(s.conta, s.m)} = ${fr(fmt(s.tot), s.m)}.`, `Simplificando: ${frS(s.tot, s.m)}.`], vis: [tab(fs, s.m)] }); }
      const [x, y] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [2, 7], [5, 6]]), [u, v] = r.pick([[1, 3], [1, 4], [1, 6], [1, 5], [2, 9], [1, 8]]);
      if (x / y + u / v >= 1 || y === v) return G.fSoma(r, h, nv);
      const quem = r.pick([["Uma pizza foi dividida. João comeu", "e Maria comeu", "Que fração da pizza sobrou?"], ["De uma caixa d'água cheia, gastaram", "de manhã e", "à tarde. Que fração da caixa ainda tem água?"], ["Do salário, Ana gasta", "com aluguel e", "com transporte. Que fração do salário sobra?"]]);
      const m = mmc(y, v), usa = x * m / y + u * m / v, sob = m - usa;
      return Object.assign(frac(sob, m, "", `${quem[0]} ${fr(x, y)} ${quem[1]} ${fr(u, v)}${quem[0].startsWith("De") ? "" : ""}. ${quem[2]}`), { dica: "O todo vale 1 (= MMC/MMC). Some o que foi usado e tire do todo.",
        como: ["O inteiro é 1, que pode ser escrito como qualquer n/n.", "Some as partes usadas (MMC dos denominadores).", "Sobra = 1 − usado."],
        passos: [`MMC(${y}, ${v}) = ${m}: ${fr(x, y)} = ${fr(x * m / y, m)} e ${fr(u, v)} = ${fr(u * m / v, m)}.`, `Usado: ${fr(usa, m)}.`, `Sobra: ${fr(m, m)} − ${fr(usa, m)} = ${fr(sob, m)}${mdc(sob, m) > 1 ? " = " + frS(sob, m) : ""}.`],
        vis: [{ t: "barras", fr: [[x * m / y, m, `${x}/${y}`], [u * m / v, m, `${u}/${v}`, "b"], [sob, m, "sobra", "a"]] }] });
    }),
    fMultDiv: comNiveis((r, h, nv) => {
      if (nv === 3) { const k = r.int(0, 2);
        if (k === 0) { const [p, q] = r.pick([[1, 4], [1, 5], [1, 3], [2, 5], [3, 10]]);
          const L = r.pick([[3, 2], [5, 2], [9, 4], [12, 5], [6, 5]]), n = (L[0] / L[1]) / (p / q);
          if (!Number.isInteger(n)) return G.fMultDiv(r, h, nv);
          return Object.assign(num(`Uma garrafa tem ${fr(L[0], L[1])} litro de suco. Quantos copos de ${fr(p, q)} de litro dá para encher?`, n, ""), { dica: `Quantas vezes ${fr(p, q)} cabe em ${fr(L[0], L[1])}? Isso é divisão.`,
            como: ["\"Quantas vezes cabe\" é divisão.", "Dividir fração: mantém a primeira e multiplica pelo inverso da segunda."],
            passos: [`${fr(L[0], L[1])} ÷ ${fr(p, q)} = ${fr(L[0], L[1])} × ${fr(q, p)}.`, `= ${fr(L[0] * q, L[1] * p)} = ${n} copos.`] }); }
        if (k === 1) { const [a, b] = r.pick([[2, 3], [3, 5], [3, 4], [4, 5], [5, 8]]), [c, d] = r.pick([[1, 2], [2, 3], [3, 4], [1, 3], [3, 5]]);
          return Object.assign(frac(a * c, b * d, "", `Numa escola, ${fr(a, b)} dos alunos são do turno da manhã e, desses, ${fr(c, d)} usam ônibus. Que fração do total de alunos é da manhã e usa ônibus?`), { dica: `"${fr(c, d)} de ${fr(a, b)}": o "de" vira multiplicação.`,
            como: ["Fração de fração: o \"de\" é multiplicação.", "Multiplique em linha (cima × cima, baixo × baixo) e simplifique."],
            passos: [`${fr(c, d)} de ${fr(a, b)} = ${fr(c, d)} × ${fr(a, b)}.`, `= ${fr(a * c, b * d)}${mdc(a * c, b * d) > 1 ? " = " + frS(a * c, b * d) : ""}.`], vis: [{ t: "barras", fr: [[a * d, b * d, `${a}/${b} manhã`], [a * c, b * d, "manhã e ônibus", "b"]] }] }); }
        const [a, b] = r.pick([[3, 4], [2, 3], [5, 6], [4, 5]]), n = r.int(3, 8);
        return Object.assign(frac(a, b * n, "", `Um terreno de ${fr(a, b)} de hectare será dividido em ${n} lotes iguais. Que fração do hectare terá cada lote?`), { dica: `Dividir por ${n} é o mesmo que multiplicar por ${fr(1, n)}.`,
          como: ["Dividir em partes iguais é divisão.", `Fração ÷ inteiro: multiplique o denominador pelo inteiro (÷ ${n} = × ${fr(1, n)}).`],
          passos: [`${fr(a, b)} ÷ ${n} = ${fr(a, b)} × ${fr(1, n)} = ${fr(a, b * n)}${mdc(a, b * n) > 1 ? " = " + frS(a, b * n) : ""}.`] }); }
      const a = r.int(1, 9), b = r.int(2, 9), c = r.int(1, 9), d = r.int(2, 9), vezes = r.f() < 0.5;
      if (nv === 2 && r.f() < 0.5) { /* simplificação cruzada com números maiores */
        const p = r.int(2, 6), q = r.int(2, 6), A = a * p, D = d * p, C = c * q, B = b * q;
        return Object.assign(frac(A * C, B * D, "", `${fr(A, B)} × ${fr(C, D)} (simplifique)`), { dica: `Antes de multiplicar, simplifique cruzado: ${A} com ${D}, e ${C} com ${B}.`,
          como: ["Multiplicação de frações: cima × cima e baixo × baixo.", "Com números grandes, simplifique antes: um numerador com o denominador da outra fração (cruzado)."],
          passos: [`Cruzado: ${A} e ${D} dividem por ${mdc(A, D)}; ${C} e ${B} dividem por ${mdc(C, B)}.`, `Fica ${fr(A / mdc(A, D), B / mdc(C, B))} × ${fr(C / mdc(C, B), D / mdc(A, D))} = ${frS(A * C, B * D)}.`, `Sem simplificar antes: ${fr(A * C, B * D)}, que dá o mesmo depois de simplificar, com mais trabalho.`] }); }
      return vezes ? Object.assign(frac(a * c, b * d, "", `${fr(a, b)} × ${fr(c, d)} (simplifique)`), { dica: "Multiplique em linha: cima com cima, baixo com baixo.",
          como: ["Multiplicação: numerador × numerador e denominador × denominador.", "Aqui NÃO precisa de MMC (isso é só para somar e subtrair).", "Simplifique no fim (ou cruzado, antes)."],
          passos: [`(${a} × ${c}) / (${b} × ${d}) = ${fr(a * c, b * d)}.`, mdc(a * c, b * d) > 1 ? `Simplificando: ${frS(a * c, b * d)}.` : "Já está irredutível."], vis: a <= b && c <= d ? [{ t: "barras", fr: [[a * d, b * d, `${a}/${b}`], [a * c, b * d, `${c}/${d} disso`, "b"]] }] : [] })
        : Object.assign(frac(a * d, b * c, "", `${fr(a, b)} ÷ ${fr(c, d)} (simplifique)`), { dica: `Troque a divisão por multiplicação pelo inverso de ${fr(c, d)}.`,
          como: ["Divisão: mantém a primeira e multiplica pelo inverso da segunda (vira a segunda de cabeça para baixo).", "Por quê: dividir por c/d é perguntar quantos c/d cabem; isso é o mesmo que multiplicar por d/c."],
          passos: [`${fr(a, b)} ÷ ${fr(c, d)} = ${fr(a, b)} × ${fr(d, c)}.`, `= ${fr(a * d, b * c)}${mdc(a * d, b * c) > 1 ? " = " + frS(a * d, b * c) : ""}.`] });
    }),
    fSimplif: comNiveis((r, h, nv) => {
      let p = r.int(1, 9), q = r.int(2, 11); while (mdc(p, q) !== 1 || p >= q) { p = r.int(1, 9); q = r.int(2, 12); }
      if (nv === 3) { const k = r.int(0, 1);
        if (k === 0) { const tot = r.pick([40, 60, 80, 120, 150, 180]), b = r.pick([3, 4, 5, 6, 10].filter(x => tot % x === 0)); let a = r.int(1, b - 1); while (mdc(a, b) !== 1) a = r.int(1, b - 1);
          const ac = tot / b * a;
          return Object.assign(frac(ac, tot, "", `Num simulado de ${tot} questões, você acertou ${ac}. Que fração irredutível das questões você acertou?`, { soFracao: true }), { dica: `Escreva ${fr(ac, tot)} e divida em cima e embaixo pelo MDC.`,
            como: ["Acertos sobre o total vira fração.", "Simplifique dividindo em cima e embaixo pelo mesmo número (de preferência o MDC, de uma vez)."],
            passos: [`Fração: ${fr(ac, tot)}.`, `MDC(${ac}, ${tot}) = ${mdc(ac, tot)}.`, `${ac} ÷ ${mdc(ac, tot)} = ${a} e ${tot} ÷ ${mdc(ac, tot)} = ${b}: ${fr(a, b)}.`], vis: [{ t: "barras", cmp: true, fr: [[ac, tot, `${ac}/${tot}`], [a, b, `${a}/${b}`, "b"]] }] }); }
        const fs = []; while (fs.length < 4) { let a = r.int(1, 11), b = r.int(a + 1, 13); if (mdc(a, b) === 1 && !fs.some(([x, y]) => Math.abs(x / y - a / b) < 0.02)) fs.push([a, b]); }
        const ord = fs.slice().sort((x, y) => y[0] / y[1] - x[0] / x[1]), quer = r.f() < 0.5 ? "maior" : "menor", alvo = quer === "maior" ? ord[0] : ord[3], m = fs.map(f => f[1]).reduce(mmc);
        const porque = {}; fs.forEach(([a, b]) => (porque[`${a}/${b}`] = `${a}/${b} = ${fmt(a / b, 3)}${m <= 400 ? " = " + (m / b * a) + "/" + m : ""}`));
        return Object.assign(alt(r, `Quatro amigos fizeram o mesmo simulado. As frações de acertos foram ${fs.map(([a, b]) => fr(a, b)).join(", ")}. Qual foi a ${quer} fração de acertos?`, `${alvo[0]}/${alvo[1]}`, fs.filter(f => f !== alvo).map(([a, b]) => `${a}/${b}`), ""), { porque, dica: "Transforme todas em decimal (divida) ou ponha todas no mesmo denominador.",
          como: ["Para comparar frações: mesmo denominador (MMC) ou todas em decimal.", "Com denominadores iguais, maior numerador = maior fração."],
          passos: [`Em decimal: ${fs.map(([a, b]) => `${a}/${b} ≈ ${fmt(a / b, 3)}`).join("; ")}.`, `A ${quer} é ${fr(alvo[0], alvo[1])}.`], vis: [{ t: "barras", fr: fs.map(([a, b], i) => [a, b, `${a}/${b}`, [alvo[0], alvo[1]] + "" === [a, b] + "" ? "b" : "a"]) }] }); }
      const k = nv === 1 ? r.int(2, 6) : r.int(6, 18);
      if (nv === 1 || r.f() < 0.6) return Object.assign(frac(p, q, "", `Simplifique ${fr(p * k, q * k)} até a forma irredutível.`, { soFracao: true }), { dica: nv === 1 ? "Os dois são pares? Divididos por 3? Comece por aí." : `Ache o MDC de ${p * k} e ${q * k} e divida de uma vez.`,
        como: ["Simplificar = dividir em cima e embaixo pelo mesmo número. O valor não muda (a barra pinta o mesmo tamanho).", "Vá dividindo por 2, 3, 5… até não dar mais, ou divida direto pelo MDC.", "Irredutível: em cima e embaixo não têm mais divisor comum."],
        passos: nv === 1 ? [`${p * k} e ${q * k} dividem por ${k}.`, `${p * k} ÷ ${k} = ${p} e ${q * k} ÷ ${k} = ${q}: ${fr(p, q)}.`] : [`MDC(${p * k}, ${q * k}) = ${k} (${fatStr(p * k)} e ${fatStr(q * k)}).`, `Dividindo os dois por ${k}: ${fr(p, q)}.`, `Por etapas também dá: ${fatores(k).map((f, i, l) => { const kk = l.slice(0, i + 1).reduce((x, y) => x * y, 1); return fr(p * k / kk, q * k / kk); }).join(" → ")}.`],
        vis: [{ t: "barras", cmp: true, fr: [[p * k, q * k, `${p * k}/${q * k}`], [p, q, `${p}/${q}`, "b"]] }] });
      return Object.assign(num(`${fr(p, q)} = ${fr("x", q * k)}. Quanto vale x?`, p * k, ""), { dica: `Por quanto o ${q} foi multiplicado para virar ${q * k}?`,
        como: ["Frações equivalentes: o que se faz embaixo, se faz em cima.", "Descubra o fator que transformou um denominador no outro."],
        passos: [`${q * k} ÷ ${q} = ${k}: o denominador foi multiplicado por ${k}.`, `x = ${p} × ${k} = ${p * k}.`] });
    }),
    fDeQtd: comNiveis((r, h, nv) => {
      const b = r.int(2, 9), a = r.int(1, b - 1);
      if (nv === 1) { const n = b * r.int(3, 40);
        return Object.assign(num(`Quanto é ${fr(a, b)} de ${n}?`, a * n / b, ""), { dica: `Primeiro ache ${fr(1, b)} de ${n} (divida por ${b}).`,
          como: ["Denominador: em quantas partes iguais dividir.", "Numerador: quantas dessas partes pegar.", "Então: divida pelo de baixo e multiplique pelo de cima."],
          passos: [`${fr(1, b)} de ${n} = ${n} ÷ ${b} = ${n / b}.`, `${fr(a, b)} de ${n} = ${a} × ${n / b} = ${a * n / b}.`], vis: [{ t: "barras", fr: [[a, b, `${a}/${b}`]] }] }); }
      if (nv === 2) { if (r.f() < 0.5) { const res = a * r.int(3, 30);
          return Object.assign(num(`${fr(a, b)} de um número é ${res}. Que número é esse?`, res / a * b, ""), { dica: `Se ${a} parte${a > 1 ? "s valem" : " vale"} ${res}, quanto vale 1 parte?`,
            como: ["Caminho de volta: descubra quanto vale uma parte e depois o inteiro.", `O inteiro tem ${b} partes.`],
            passos: [`${a} parte${a > 1 ? "s" : ""} = ${res}, então 1 parte = ${res} ÷ ${a} = ${res / a}.`, `Inteiro = ${b} partes = ${b} × ${res / a} = ${res / a * b}.`], vis: [{ t: "barras", fr: [[a, b, `${a}/${b}`]] }] }); }
        const [p, q] = r.pick([[1, 3], [1, 4], [2, 5], [1, 5]]), [u, v] = r.pick([[1, 2], [1, 4], [1, 3], [3, 4]]), n = q * v * r.int(2, 12), gasto1 = n * p / q, resto = n - gasto1, gasto2 = resto * u / v;
        return Object.assign(num(`Você tinha R$ ${n}. Gastou ${fr(p, q)} no mercado e depois ${fr(u, v)} do que sobrou na farmácia. Quantos reais sobraram?`, resto - gasto2, ""), { dica: "Cuidado: a segunda fração é do que SOBROU, não do total.",
          como: ["Faça em etapas: o \"do que sobrou\" muda o todo.", "Primeira etapa sobre o total; segunda sobre a sobra."],
          passos: [`Mercado: ${fr(p, q)} de ${n} = ${gasto1}. Sobra ${resto}.`, `Farmácia: ${fr(u, v)} de ${resto} = ${gasto2}.`, `Sobram ${resto} − ${gasto2} = ${resto - gasto2} reais.`, `Pegadinha: ${fr(u, v)} do total seria ${n * u / v}, outra conta.`] }); }
      const sal = r.pick([1800, 2400, 3000, 3600]), [p, q] = r.pick([[1, 4], [1, 3], [3, 10], [1, 5]]), [u, v] = r.pick([[2, 5], [1, 3], [1, 2], [3, 8]]);
      const al = sal * p / q, resto = sal - al, mer = resto * u / v; if (!Number.isInteger(al) || !Number.isInteger(mer)) return G.fDeQtd(r, h, nv);
      const pede = r.int(0, 1);
      return Object.assign(num(`Um trabalhador recebe R$ ${fmt(sal)}. Gasta ${fr(p, q)} com aluguel e ${fr(u, v)} do restante com mercado. ${pede ? "Quanto ele gasta com mercado, em reais?" : "Quanto sobra depois desses gastos, em reais?"}`, pede ? mer : resto - mer, ""), { dica: "Aluguel sai do salário; mercado sai do que sobrou do aluguel.",
        como: ["Leia com cuidado de que todo cada fração é.", "Faça em etapas e anote a sobra de cada etapa."],
        passos: [`Aluguel: ${fr(p, q)} de ${fmt(sal)} = ${fmt(al)}. Sobra ${fmt(resto)}.`, `Mercado: ${fr(u, v)} de ${fmt(resto)} = ${fmt(mer)}.`, pede ? `Mercado = R$ ${fmt(mer)} (que é ${frS(mer, sal)} do salário).` : `Sobra: ${fmt(resto)} − ${fmt(mer)} = R$ ${fmt(resto - mer)}.`],
        vis: [{ t: "colunas", rot: ["Salário", "Aluguel", "Mercado", "Sobra"], val: [sal, al, mer, resto - mer], foco: pede ? 2 : 3 }] });
    }),
    fExpr: comNiveis((r, h, nv) => {
      const a = r.int(1, 5), b = r.int(2, 6), c = r.int(1, 5), d = r.int(2, 6), e = r.int(1, 5), f = r.int(e + 1, 8);
      if (nv === 1) { const pn = c * e, pd = d * f, n = a * pd + pn * b, den = b * pd;
        return Object.assign(frac(n, den, "", `${fr(a, b)} + ${fr(c, d)} × ${fr(e, f)} (simplifique)`), { dica: "Multiplicação antes da soma, como com números inteiros.",
          como: ["A ordem das operações vale para frações: × e ÷ antes de + e −.", "Multiplicação: em linha. Soma: MMC."],
          passos: [`${fr(c, d)} × ${fr(e, f)} = ${fr(pn, pd)}${mdc(pn, pd) > 1 ? " = " + frS(pn, pd) : ""}.`, `${fr(a, b)} + ${frS(pn, pd)} = ${frS(n, den)}.`, `Erro comum: somar primeiro, (${fr(a, b)} + ${fr(c, d)}) × ${fr(e, f)}, dá ${frS((a * d + c * b) * e, b * d * f)}.`] }); }
      if (nv === 2) { const n1 = a * d + c * b, d1 = b * d, n = n1 * f, den = d1 * e;
        return Object.assign(frac(n, den, "", `(${fr(a, b)} + ${fr(c, d)}) ÷ ${fr(e, f)} (simplifique)`), { dica: "Resolva o parêntese, depois divida (inverso da segunda).",
          como: ["Parênteses primeiro.", "Divisão: multiplique pelo inverso."],
          passos: [`Parêntese: ${fr(a, b)} + ${fr(c, d)} = ${frS(n1, d1)}.`, `÷ ${fr(e, f)} = × ${fr(f, e)}: ${frS(n1, d1)} × ${fr(f, e)} = ${frS(n, den)}.`] }); }
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), [s, t] = r.pick([[1, 3], [1, 6], [1, 4], [1, 5]]), [u, v] = r.pick([[1, 6], [1, 4], [1, 3], [2, 9]]);
      const cimaN = p * t + s * q, cimaD = q * t, baixoN = v - u, baixoD = v; if (baixoN <= 0) return G.fExpr(r, h, nv);
      const n = cimaN * baixoD, den = cimaD * baixoN;
      return Object.assign(frac(n, den, "", `Calcule (${fr(p, q)} + ${fr(s, t)}) ÷ (1 − ${fr(u, v)}), a "fração de frações" que costuma aparecer empilhada. (simplifique)`), { dica: "Resolva o de cima e o de baixo separados. Depois, de cima ÷ de baixo.",
        como: ["Fração de frações (uma em cima da outra) é uma divisão: (andar de cima) ÷ (andar de baixo).", "Resolva cada andar separado e só no fim divida."],
        passos: [`Em cima: ${fr(p, q)} + ${fr(s, t)} = ${frS(cimaN, cimaD)}.`, `Embaixo: 1 − ${fr(u, v)} = ${frS(baixoN, baixoD)}.`, `Divida: ${frS(cimaN, cimaD)} ÷ ${frS(baixoN, baixoD)} = ${frS(cimaN, cimaD)} × ${frS(baixoD, baixoN)} = ${frS(n, den)}.`] });
    }),
    /* ================= Potenciação e radiciação ================= */
    pProp: comNiveis((r, h, nv) => {
      const como = ["Mesma base multiplicando: conserva a base e SOMA os expoentes (aᵐ · aⁿ = aᵐ⁺ⁿ).", "Mesma base dividindo: SUBTRAI os expoentes. Potência de potência: MULTIPLICA os expoentes.", "Bases diferentes: escreva todas como potência da mesma base primeiro (4 = 2², 8 = 2³, 27 = 3³)."];
      if (nv === 3) { const [B, L] = r.pick([[2, [[4, 2], [8, 3], [16, 4], [32, 5]]], [3, [[9, 2], [27, 3], [81, 4]]], [5, [[25, 2], [125, 3]]]]), [x, ex] = r.pick(L), [y, ey] = r.pick(L), m = r.int(2, 5), n = r.int(1, 4), d = r.int(1, 3), tot = ex * m + ey * n - d;
        return nx(`Escreva ${x}${sup(m)} · ${y}${sup(n)} ÷ ${B}${sup(d)} como uma potência de base ${B}. Qual é o expoente?`, tot, { dica: `Troque ${x} e ${y} por potências de ${B}.`, como, passos: [`${x} = ${B}${sup(ex)} e ${y} = ${B}${sup(ey)}.`, `${x}${sup(m)} = ${B}${sup(ex * m)}; ${y}${sup(n)} = ${B}${sup(ey * n)}.`, `Expoente: ${ex * m} + ${ey * n} − ${d} = ${tot}.`], vis: [] }); }
      const b = r.pick([2, 3, 5, 7, 10, "a", "x"]), m = r.int(2, 9), n = r.int(2, 9), k = nv === 1 ? r.int(0, 1) : r.int(0, 2);
      if (k === 0) return nx(`${b}${sup(m)} · ${b}${sup(n)} = ${b}^? (diga o expoente)`, m + n, { dica: "Mesma base multiplicando: some os expoentes.", como, passos: [`${m} + ${n} = ${m + n}.`, `Errado: multiplicar os expoentes (${m * n}).`], vis: [] });
      if (k === 1) { const M = m + n; return nx(`${b}${sup(M)} ÷ ${b}${sup(n)} = ${b}^? (diga o expoente)`, m, { dica: "Mesma base dividindo: subtraia os expoentes.", como, passos: [`${M} − ${n} = ${m}.`], vis: [] }); }
      if (nv === 2 && r.f() < 0.5) { const p = r.int(2, 4); return nx(`(${b}${sup(m)} · ${b}${sup(n)})${sup(p)} = ${b}^? (diga o expoente)`, (m + n) * p, { dica: "Primeiro some (dentro do parêntese), depois multiplique pelo expoente de fora.", como, passos: [`Dentro: ${m} + ${n} = ${m + n}.`, `Fora: ${m + n} × ${p} = ${(m + n) * p}.`], vis: [] }); }
      return nx(`(${b}${sup(m)})${sup(n)} = ${b}^? (diga o expoente)`, m * n, { dica: "Potência de potência: multiplique os expoentes.", como, passos: [`${m} × ${n} = ${m * n}.`, `Atenção: ${b}${sup(m)}${sup(n)} sem parênteses seria outra coisa.`], vis: [] });
    }),
    pZeroNeg: comNiveis((r, h, nv) => {
      const como = ["Qualquer número diferente de zero elevado a 0 dá 1.", "Expoente negativo: inverta a base e troque o sinal do expoente (a⁻ⁿ = 1/aⁿ). O resultado não fica negativo.", "Fração com expoente negativo: (a/b)⁻ⁿ = (b/a)ⁿ."];
      if (nv === 1) { if (r.f() < 0.4) { const base = r.pick(["7", "(−5)", "(3/4)", "1.000", "(−0,2)", "x (x ≠ 0)", "125", "(2/9)"]); return nx(`${base}${sup(0)}`, 1, { dica: "Expoente zero.", como, passos: ["Todo número diferente de zero elevado a 0 dá 1 (aⁿ ÷ aⁿ = a⁰ = 1)."], vis: [] }); }
        const a = r.int(2, 10), n = a > 5 ? 1 : r.int(1, 3); return frac(1, a ** n, "", `${a}${sup(-n)} (em fração)`, { dica: "Inverta e o expoente fica positivo.", como, passos: [`${a}${sup(-n)} = 1/${a}${sup(n)} = 1/${a ** n}.`, `Errado: −${a ** n} (o sinal do expoente não vai para o resultado).`] }); }
      if (nv === 2) { const p = r.int(1, 5), q = r.int(2, 7), n = r.int(1, 2); if (p === q || mdc(p, q) > 1) return G.pZeroNeg(r, h, nv);
        return frac(q ** n, p ** n, "", `(${fr(p, q)})${sup(-n)}`, { dica: "Inverta a fração e o expoente vira positivo.", como, passos: [`(${p}/${q})${sup(-n)} = (${q}/${p})${sup(n)}.`, p === 1 ? `= ${q ** n}.` : `= ${q ** n}/${p ** n}.`] }); }
      const a = r.pick([2, 3, 5, 10]), x = r.int(1, 3), y = r.int(1, 3);
      return frac(1 + y * a ** x, a ** x, "", `${a}${sup(-x)} + ${y} · ${a}${sup(0)} (em fração)`, { dica: "Resolva cada potência separado e depois some as frações.", como, passos: [`${a}${sup(-x)} = 1/${a ** x}; ${a}${sup(0)} = 1.`, `1/${a ** x} + ${y} = 1/${a ** x} + ${y * a ** x}/${a ** x} = ${1 + y * a ** x}/${a ** x}.`] });
    }),
    pNotCient: comNiveis((r, h, nv) => {
      const como = ["Notação científica: um número de 1 até menos de 10, vezes uma potência de 10 (ex.: 3,2 × 10⁵).", "Número grande: expoente positivo = quantas casas a vírgula andou para a esquerda. Número pequeno: expoente negativo.", "Multiplicando: multiplique os números e SOME os expoentes; se passar de 10, ajuste (32 × 10³ = 3,2 × 10⁴)."];
      const m = r.int(11, 99) / 10, e = nv === 1 ? r.pick([3, 4, 5, 6, 7, 8]) : r.pick([-6, -5, -4, -3, 3, 5, 7, 8]), val = m * 10 ** e;
      if (nv < 3) { const s = e > 0 ? fmt(Math.round(val)) : fmt(val, 9), certa = `${fmt(m)} × 10${sup(e)}`, errs = [`${fmt(m)} × 10${sup(-e)}`, `${fmt(m)} × 10${sup(e + 1)}`, `${fmt(m * 10)} × 10${sup(e - 1)}`, `${fmt(m)} × 10${sup(e - 1)}`];
        return ax(r, `Qual é ${s} em notação científica?`, certa, errs, { dica: "Ponha a vírgula depois do primeiro algarismo diferente de zero e conte as casas.", como, passos: [`Vírgula depois do primeiro algarismo: ${fmt(m)}.`, `Ela andou ${Math.abs(e)} casas para a ${e > 0 ? "esquerda (número grande, expoente positivo)" : "direita (número pequeno, expoente negativo)"}: ${certa}.`], porque: { [errs[0]]: "Sinal do expoente trocado.", [errs[2]]: `${fmt(m * 10)} não está entre 1 e 10.` }, vis: [] }); }
      if (r.f() < 0.5) { const a = r.int(2, 4), b = r.int(2, 4), x = r.int(2, 6), y = r.int(-4, 7), p = a * b, ex = x + y, certa = p >= 10 ? `${fmt(p / 10)} × 10${sup(ex + 1)}` : `${p} × 10${sup(ex)}`, errs = [`${p} × 10${sup(x * y)}`, `${fmt(p / 10)} × 10${sup(ex - 1)}`, `${a + b} × 10${sup(ex)}`, `${p} × 10${sup(ex + 2)}`];
        return ax(r, `(${a} × 10${sup(x)}) · (${b} × 10${sup(y)}) = ? (em notação científica)`, certa, errs, { dica: "Multiplique os números e some os expoentes.", como, passos: [`${a} × ${b} = ${p}; ${x} + (${y}) = ${ex}.`, p >= 10 ? `${p} × 10${sup(ex)} = ${certa} (ajustando para ficar entre 1 e 10).` : `${certa}.`], porque: { [errs[0]]: "Expoentes se somam, não se multiplicam.", [errs[2]]: "Os números se multiplicam, não se somam." }, vis: [] }); }
      const [o, d, u] = r.pick([["a distância da Terra ao Sol", 1.5e8, "km"], ["o diâmetro de uma célula", 1e-5, "m"], ["a população mundial", 8e9, "pessoas"], ["a massa de um grão de areia", 6e-4, "g"], ["a velocidade da luz", 3e8, "m/s"]]), k = r.pick([2, 3, 4]), tot = d * k, mm = tot / 10 ** Math.floor(Math.log10(tot) + 1e-9), ee = Math.floor(Math.log10(tot) + 1e-9), certa = `${fmt(mm)} × 10${sup(ee)}`, e0 = Math.floor(Math.log10(d) + 1e-9), m0 = d / 10 ** e0;
      return ax(r, `Sabendo que ${o} é cerca de ${fmt(m0)} × 10${sup(e0)} ${u}, quanto é ${k} vezes esse valor, em notação científica?`, certa, [`${fmt(m0 * k)} × 10${sup(e0 * k)}`, `${fmt(mm)} × 10${sup(ee + 1)}`, `${fmt(m0)} × 10${sup(e0 + k)}`, `${fmt(m0 + k)} × 10${sup(e0)}`], { dica: "Só o número da frente é multiplicado; a potência de 10 fica igual (a não ser que precise ajustar).", como, passos: [`${k} × ${fmt(m0)} = ${fmt(m0 * k)}.`, m0 * k >= 10 ? `${fmt(m0 * k)} × 10${sup(e0)} = ${certa}.` : `${certa}.`], vis: [] });
    }),
    pRaiz: comNiveis((r, h, nv) => {
      const como = ["Simplificar raiz: procure o maior quadrado perfeito que divide o número (4, 9, 16, 25, 36…). √(a² · b) = a√b.", "Somar raízes só dá com o mesmo radicando: 2√3 + 5√3 = 7√3 (√2 + √3 ≠ √5).", "Raiz como potência: ⁿ√(aᵐ) = a^(m/n)."];
      if (nv === 1) { const a = r.int(2, 6), m = r.pick([2, 3, 5, 6, 7]), n = a * a * m, certa = `${a}√${m}`, errs = [`${m}√${a}`, `${a * a}√${m}`, `${a}√${m * 2}`, `${a + 1}√${m}`];
        return ax(r, `Simplifique √${n}.`, certa, errs, { dica: "Procure um quadrado perfeito que divide " + n + ".", como, passos: [`${n} = ${a * a} × ${m}.`, `√${n} = √${a * a} · √${m} = ${a}√${m}.`], porque: { [errs[1]]: `${a * a} saiu da raiz sem tirar a raiz dele (√${a * a} = ${a}).` }, vis: [{ t: "fatoracao", n }] }); }
      if (nv === 2) { const m = r.pick([2, 3, 5, 6, 7]), [p, q] = r.pick([[2, 3], [2, 5], [3, 4], [1, 4], [2, 4], [3, 5], [1, 3]]), a = p * p * m, b = q * q * m, s = p + q, certa = `${s}√${m}`, errs = [`√${a + b}`, `${s * s}√${m}`, `${p * q}√${m}`, `${s}√${2 * m}`];
        return ax(r, `Calcule √${a} + √${b}.`, certa, errs, { dica: "Simplifique cada raiz; se ficar o mesmo radicando, some os números da frente.", como, passos: [`√${a} = ${p === 1 ? "" : p}√${m}; √${b} = ${q}√${m}.`, `${p === 1 ? "" : p}√${m} + ${q}√${m} = ${certa}.`], porque: { [errs[0]]: "Não se somam os radicandos: √a + √b ≠ √(a + b)." }, vis: [] }); }
      const x = r.pick(["2", "5", "x", "a", "3"]), i = r.int(2, 4), p = r.int(1, 7); if (p % i === 0) return G.pRaiz(r, h, nv);
      const dentro = p === 1 ? x : `(${x}${sup(p)})`, raiz = i === 2 ? `√${dentro}` : `${sup(i)}√${dentro}`, certa = `${x}^(${p}/${i})`, errs = [`${x}^(${i}/${p})`, `${x}^${p * i}`, `${x}^(${p}/${i + 1})`, `${x}^${p - i}`];
      return ax(r, `Escreva ${raiz} como potência.`, certa, errs, { dica: "O expoente de dentro vai em cima; o índice da raiz vai embaixo.", como, passos: [`ⁿ√(aᵐ) = a^(m/n): m = ${p}, n = ${i}.`, `${raiz} = ${certa}.`], porque: { [errs[0]]: "Invertido: o índice da raiz vai no denominador." }, vis: [] });
    }),
    pRacional: comNiveis((r, h, nv) => {
      const como = ["Racionalizar é tirar a raiz do denominador sem mudar o valor.", "Denominador √a: multiplique em cima e embaixo por √a (√a · √a = a).", "Denominador (√a + b) ou (√a − b): multiplique pelo conjugado; (√a + b)(√a − b) = a − b²."];
      if (nv === 3) { const [a, b] = r.pick([[2, 1], [3, 1], [5, 1], [6, 1], [7, 1], [5, 2], [6, 2], [7, 2], [10, 3], [11, 3]]), den = a - b * b, k = r.pick([den, 2 * den, 1, 2, 3]), g = mdc(k, den), kn = k / g, dn = den / g;
        const num_ = `${kn === 1 ? "" : kn}(√${a} − ${b})`, certa = dn === 1 ? num_ : `${num_}/${dn}`;
        return ax(r, `Racionalize ${k}/(√${a} + ${b}).`, certa, [`${k}/(${a} + ${b * b})`, `${kn === 1 ? "" : kn}(√${a} + ${b})${dn === 1 ? "" : "/" + dn}`, `${k}(√${a} − ${b})/${a + b * b}`, `${k}√${a}/${a}`].filter(x => x !== certa), { dica: "Multiplique em cima e embaixo pelo conjugado (√" + a + " − " + b + ").", como,
          passos: [`Embaixo: (√${a} + ${b})(√${a} − ${b}) = ${a} − ${b * b} = ${den}.`, `Em cima: ${k}(√${a} − ${b}).`, `Resultado: ${certa}.`], vis: [] }); }
      const a = r.pick([2, 3, 5, 6, 7]), k = nv === 1 ? r.pick([1, 2, 3, 4, 5]) : r.pick([a, 2 * a, 3 * a, 4]), g = mdc(k, a), n = k / g, d = a / g, certa = (n === 1 ? "" : n) + "√" + a + (d === 1 ? "" : "/" + d);
      return ax(r, `Racionalize ${k}/√${a}.`, certa, [`${k}/${a}`, `${k}√${a}`, `√${a}/${k}`, `${k * a}√${a}`, `${k}√${a}/${a * a}`].filter(x => x !== certa), { dica: `Multiplique em cima e embaixo por √${a}.`, como, passos: [`${k}/√${a} × √${a}/√${a} = ${k}√${a}/${a}.`, g > 1 ? `Simplificando ${k}/${a}: ${certa}.` : `Pronto: ${certa}.`], porque: { [`${k}/${a}`]: "A raiz de cima sumiu: o numerador também é multiplicado por √" + a + "." }, vis: [] });
    }),
    /* ================= Razão, proporção e regra de três ================= */
    rRazao: comNiveis((r, h, nv) => {
      const como = ["Razão é uma divisão que compara duas grandezas: a primeira citada vai em cima.", "Grandezas diferentes formam taxas com unidade: km/h (velocidade), g/cm³ (densidade), hab/km² (densidade demográfica).", "\"A para B\" compara parte com parte; \"A em relação ao total\" compara parte com o todo. Leia com cuidado qual é a pedida."];
      if (nv === 1) { const k = r.int(0, 2);
        if (k === 0) { const v = r.pick([40, 50, 60, 72, 80, 90]), t = r.pick([1.5, 2, 2.5, 3, 4]); return nx(`Um carro percorreu ${fmt(v * t)} km em ${fmt(t)} h. Qual foi a velocidade média, em km/h?`, v, { dica: "Velocidade média = distância ÷ tempo.", como, passos: [`${fmt(v * t)} ÷ ${fmt(t)} = ${v} km/h.`], vis: [] }); }
        if (k === 1) { const d = r.pick([0.8, 1.2, 2.7, 7.8, 11.3, 19.3]), v = r.int(5, 40); return nx(`Um objeto tem massa de ${fmt(d * v)} g e volume de ${v} cm³. Qual é a densidade, em g/cm³?`, d, { dica: "Densidade = massa ÷ volume.", como, passos: [`${fmt(d * v)} ÷ ${v} = ${fmt(d)} g/cm³.`], vis: [] }, 1e-6); }
        const a = r.int(8, 30), b = r.int(8, 30); if (a === b) return G.rRazao(r, h, nv);
        return frac(a, a + b, "", `Numa turma há ${a} meninos e ${b} meninas. Qual é a razão entre o número de meninos e o total de alunos? (fração simplificada)`, { soFracao: true, dica: "O total vai embaixo: meninos + meninas.", como, passos: [`Total: ${a} + ${b} = ${a + b}.`, `Razão: ${a}/${a + b}${mdc(a, a + b) > 1 ? " = " + fracStr(a, a + b) : ""}.`], vis: [{ t: "barras", fr: [[a, a + b, "meninos / total"]] }] }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const a = r.int(6, 30), b = r.int(6, 30); if (a === b) return G.rRazao(r, h, nv);
          const certa = fracStr(a, b), errs = [fracStr(b, a), fracStr(a, a + b), fracStr(b, a + b), fracStr(a + b, b)].filter(x => x !== certa);
          return ax(r, `Numa turma há ${a} meninas e ${b} meninos. Qual é a razão entre meninas e meninos?`, certa, errs, { dica: "Parte para parte: meninas em cima, meninos embaixo.", como, passos: [`Razão: ${a}/${b}${mdc(a, b) > 1 ? " = " + certa : ""}.`, `Atenção: ${fracStr(a, a + b)} seria meninas em relação ao total.`], porque: { [fracStr(b, a)]: "Invertida: a primeira grandeza citada (meninas) vai em cima.", [fracStr(a, a + b)]: "Essa é a razão das meninas em relação ao total, não aos meninos." }, vis: [{ t: "barras", fr: [[a, a + b, "meninas"], [b, a + b, "meninos", "b"]] }] }); }
        if (k === 1) { const d = r.pick([25, 40, 60, 80, 120, 150, 250]), area = r.pick([20, 40, 50, 80, 120, 200]), p = d * area;
          return nx(`Um município tem ${fmt(p)} habitantes e área de ${area} km². Qual é a densidade demográfica, em habitantes por km²?`, d, { dica: "Densidade demográfica = população ÷ área.", como, passos: [`${fmt(p)} ÷ ${area} = ${d} hab/km².`], vis: [] }); }
        const kml = r.pick([8, 9, 10, 11, 12, 12.5, 14, 15]), l = r.pick([20, 30, 40, 50]), km = kml * l, l2 = r.pick([8, 12, 15, 18, 25]);
        return nx(`Um carro gastou ${l} L de gasolina para rodar ${fmt(km)} km. No mesmo ritmo, quantos km roda com ${l2} L?`, kml * l2, { dica: "Ache quantos km ele faz com 1 litro.", como, passos: [`${fmt(km)} ÷ ${l} = ${fmt(kml)} km por litro.`, `${fmt(kml)} × ${l2} = ${fmt(kml * l2)} km.`], vis: [] }, 1e-9); }
      if (r.f() < 0.5) { const [p, q] = r.pick([[2, 3], [3, 5], [1, 4], [2, 5], [3, 4], [4, 7], [5, 3], [3, 2], [7, 5]]), u = r.int(3, 12), tot = (p + q) * u, pede = r.f() < 0.5 ? 0 : 1, cert = pede ? q * u : p * u;
        return nx(`Numa escola, a razão entre meninos e meninas é de ${p} para ${q}. Se há ${tot} alunos, quantos são ${pede ? "as meninas" : "os meninos"}?`, cert, { dica: `Pense em grupos de ${p + q} alunos: ${p} meninos e ${q} meninas em cada.`, como, passos: [`Cada "grupo" tem ${p} + ${q} = ${p + q} alunos.`, `${tot} ÷ ${p + q} = ${u} grupos.`, `${pede ? "Meninas" : "Meninos"}: ${pede ? q : p} × ${u} = ${cert}.`], vis: [{ t: "barras", fr: [[p, p + q, `meninos (${p} de ${p + q})`], [q, p + q, `meninas (${q} de ${p + q})`, "b"]] }] }); }
      const c = [["A", r.pick([180, 240, 300, 360]), r.pick([3, 4, 5])], ["B", r.pick([200, 270, 320, 420]), r.pick([2.5, 3, 3.5, 4])]];
      c[1][2] = c[1][2] === c[0][2] ? c[1][2] + 0.5 : c[1][2];
      const den = c.map(([n, p, a]) => p / a); if (Math.abs(den[0] - den[1]) < 1e-9) return G.rRazao(r, h, nv);
      const maior = den[0] > den[1] ? 0 : 1, certa = `A cidade ${c[maior][0]}`, outra = `A cidade ${c[1 - maior][0]}`;
      return ax(r, `A cidade A tem ${c[0][1]} mil habitantes em ${fmt(c[0][2])} km²; a cidade B tem ${c[1][1]} mil habitantes em ${fmt(c[1][2])} km². Qual é mais densamente povoada?`, certa, [outra, "As duas são iguais", `A que tem mais habitantes`], { dica: "Compare habitantes por km² (população ÷ área), não a população sozinha.", como, passos: [`A: ${c[0][1]} ÷ ${fmt(c[0][2])} = ${fmt(den[0], 2)} mil hab/km².`, `B: ${c[1][1]} ÷ ${fmt(c[1][2])} = ${fmt(den[1], 2)} mil hab/km².`, `Maior densidade: ${c[maior][0]}.`], porque: { [outra]: "Tem densidade menor: confira as divisões.", "A que tem mais habitantes": "População sozinha não diz: depende da área." }, vis: [{ t: "colunas", rot: ["A", "B"], val: den.map(x => r2(x)), foco: maior, leg: "Mil habitantes por km²." }] });
    }),
    rPropFund: comNiveis((r, h, nv) => {
      const como = ["Proporção é a igualdade de duas razões: a/b = c/d.", "Propriedade fundamental: o produto dos meios é igual ao produto dos extremos (multiplicação cruzada): a · d = b · c.", "Quando a soma das partes é dada (x/y = p/q e x + y = S), divida S em p + q partes iguais."];
      if (nv === 1) { const a = r.int(2, 12), b = r.int(2, 15), k = r.int(2, 8); if (a === b) return G.rPropFund(r, h, nv);
        return nx(`${a}/${b} = x/${b * k}. Quanto vale x?`, a * k, { dica: `Quantas vezes ${b} cabe em ${b * k}? Multiplique o ${a} pelo mesmo número.`, como, passos: [`Cruzando: ${b} · x = ${a} · ${b * k} = ${a * b * k}.`, `x = ${a * b * k} ÷ ${b} = ${a * k}.`, `Conferindo: ${b * k} é ${b} × ${k}, e ${a * k} é ${a} × ${k}.`], vis: [{ t: "tabela", lin: [[String(a), "x"], [String(b), String(b * k)]], foco: 0, leg: `× ${k} em cima e embaixo.` }] }); }
      if (nv === 2) { const x = r.int(3, 30), a = r.int(2, 9), c = r.int(2, 12); if (a === c || (a * x) % c) return G.rPropFund(r, h, nv); const b = a * x / c;
        return nx(`${a}/${fmt(b)} = ${c}/x. Quanto vale x?`, x, { dica: "Multiplique cruzado e isole o x.", como, passos: [`${a} · x = ${fmt(b)} · ${c} = ${fmt(b * c)}.`, `x = ${fmt(b * c)} ÷ ${a} = ${x}.`], vis: [] }); }
      if (r.f() < 0.5) { const [p, q] = r.pick([[2, 3], [3, 5], [1, 4], [2, 5], [3, 4], [4, 5], [5, 7], [3, 7]]), u = r.int(2, 15), S = (p + q) * u, pedeX = r.f() < 0.5;
        return nx(`Dois números x e y são tais que x/y = ${p}/${q} e x + y = ${S}. Quanto vale ${pedeX ? "x" : "y"}?`, (pedeX ? p : q) * u, { dica: `x/y = ${p}/${q} quer dizer x = ${p} partes e y = ${q} partes iguais.`, como, passos: [`Partes: ${p} + ${q} = ${p + q}.`, `Cada parte: ${S} ÷ ${p + q} = ${u}.`, `${pedeX ? "x" : "y"} = ${pedeX ? p : q} × ${u} = ${(pedeX ? p : q) * u}.`], vis: [{ t: "barras", fr: [[p, p + q, "x"], [q, p + q, "y", "b"]] }] }); }
      const x = r.int(2, 14), a = r.int(1, 6), b = r.int(2, 5), d = r.int(2, 5); if (b === d) return G.rPropFund(r, h, nv); const c = (x + a) * d / b - x; if (!Number.isInteger(c) || c <= 0) return G.rPropFund(r, h, nv);
      return nx(`(x + ${a})/${b} = (x + ${a + c})/${d}. Quanto vale x?`, x, { dica: "Multiplique cruzado e resolva a equação do 1º grau (use parênteses!).", como, passos: [`${d}(x + ${a}) = ${b}(x + ${a + c}).`, `${d}x + ${d * a} = ${b}x + ${b * (a + c)}.`, `${d - b}x = ${b * (a + c) - d * a} → x = ${x}.`], vis: [] });
    }),
    rDirInv: comNiveis((r, h, nv) => {
      const B = [["a quantidade de pães comprados", "o valor pago", 0], ["os litros de gasolina", "a distância que o carro percorre", 0], ["as horas trabalhadas (valor por hora fixo)", "o salário", 0], ["a área da parede", "as latas de tinta necessárias", 0],
        ["o número de convidados", "a quantidade de refrigerante", 0], ["o lado de um quadrado", "o perímetro do quadrado", 0], ["o número de cópias impressas", "o tempo da impressora", 0], ["a farinha de uma receita", "os ovos da mesma receita", 0],
        ["o tempo com a torneira aberta (vazão fixa)", "a água que sai", 0], ["as páginas lidas (no mesmo ritmo)", "o tempo de leitura", 0], ["os quilos de arroz comprados", "o preço pago", 0],
        ["a velocidade de um carro (mesma distância)", "o tempo da viagem", 1], ["o número de pedreiros (mesma obra)", "os dias para terminar", 1], ["o número de torneiras iguais abertas", "o tempo para encher a caixa", 1], ["o número de pessoas dividindo uma pizza", "o tamanho de cada pedaço", 1],
        ["a vazão de uma bomba", "o tempo para esvaziar a piscina", 1], ["o número de amigos dividindo a conta", "o valor que cada um paga", 1], ["o número de máquinas iguais (mesmo lote)", "o tempo de produção", 1], ["a largura de um retângulo de área fixa", "o comprimento dele", 1],
        ["o número de pessoas num acampamento (mesma comida)", "os dias que a comida dura", 1], ["a idade de uma pessoa", "a altura dela", 2], ["a idade de um carro", "o preço de revenda dele", 2], ["o lado de um quadrado", "a área do quadrado", 2],
        ["o número de questões de uma prova", "a nota do aluno", 2], ["os km rodados num táxi", "o valor da corrida (bandeirada + preço por km)", 2], ["as horas de estudo num dia", "a nota na prova", 2]];
      const como = ["Teste: dobre uma das grandezas e veja o que acontece com a outra.", "Direta: dobra → dobra (a razão y ÷ x é constante). Inversa: dobra → cai pela metade (o produto x · y é constante).", "Cuidado: \"as duas crescem\" não basta. Se há um valor fixo somado (bandeirada, taxa) ou um quadrado (área), não é proporcional."];
      if (nv === 3) { const tipo = r.int(0, 3), xs = r.pick([[1, 2, 4], [2, 4, 6], [1, 3, 5], [2, 3, 6], [2, 5, 10], [1, 2, 5]]); let ys, k;
        if (tipo === 0) { k = r.int(2, 9); ys = xs.map(x => k * x); }
        else if (tipo === 1) { k = r.pick([60, 120, 30, 90, 180]); ys = xs.map(x => k / x); if (ys.some(y => !Number.isInteger(y))) return G.rDirInv(r, h, nv); }
        else if (tipo === 2) { const a = r.int(2, 6), b = r.int(1, 9); ys = xs.map(x => a * x + b); k = [a, b]; }
        else { const b = r.int(25, 60), a = r.int(2, 4); ys = xs.map(x => b - a * x); k = [a, b]; }
        const O = ["Diretamente proporcionais", "Inversamente proporcionais", "Não são proporcionais (as duas crescem, mas não na mesma razão)", "Não são proporcionais (uma diminui, mas o produto não é constante)"];
        const raz = xs.map((x, i) => fmt(r2(ys[i] / x))), prod = xs.map((x, i) => fmt(x * ys[i]));
        return ax(r, `Observe os valores: quando x = ${xs.join(", ")}, y = ${ys.join(", ")}, respectivamente. Como são x e y?`, O[tipo], O, { dica: "Calcule y ÷ x e x · y para cada par. Qual dos dois fica constante?", como, passos: [`y ÷ x: ${raz.join(", ")}${tipo === 0 ? " (constante!)" : ""}.`, `x · y: ${prod.join(", ")}${tipo === 1 ? " (constante!)" : ""}.`, tipo >= 2 ? "Nenhum dos dois é constante: não são proporcionais." : `Então são ${O[tipo].toLowerCase()}.`],
          porque: { [O[0]]: "Precisaria ter y ÷ x sempre igual.", [O[1]]: "Precisaria ter x · y sempre igual.", [O[2]]: "As duas crescerem não basta: a razão teria que ser fixa.", [O[3]]: "Uma diminuir não basta: o produto teria que ser fixo." }, vis: [{ t: "tabela", lin: [["x", "y", "y ÷ x", "x · y"]].concat(xs.map((x, i) => [String(x), String(ys[i]), raz[i], prod[i]])), foco: 0 }] }); }
      const [a, b, k] = r.pick(B), f = nv === 1 ? 2 : r.pick([3, 4, 5]), sobe = nv === 1 || r.f() < 0.6;
      const vb = sobe ? (f === 2 ? "dobrarmos" : f === 3 ? "triplicarmos" : `multiplicarmos por ${f}`) : `dividirmos por ${f}`;
      const O = sobe ? [`Fica ${f} vezes maior também`, `Fica ${f} vezes menor`, "Muda, mas não na mesma proporção (não são proporcionais)", "Fica igual"] : [`Fica ${f} vezes menor também`, `Fica ${f} vezes maior`, "Muda, mas não na mesma proporção (não são proporcionais)", "Fica igual"];
      if (sobe && f === 2) { O[0] = "Dobra também"; O[1] = "Cai pela metade"; }
      const nome = ["diretamente proporcionais", "inversamente proporcionais", "não proporcionais"][k];
      return ax(r, `Se ${vb.replace(/ por \d$/, "")} ${a}${/ por \d$/.test(vb) ? vb.slice(-6) : ""}, o que acontece com ${b}?`, O[k], O, { dica: "Imagine a situação real com números pequenos.", como, passos: [`${a[0].toUpperCase() + a.slice(1)} e ${b}: ${nome}.`, ["As duas mudam na mesma proporção e no mesmo sentido.", "Mudam na mesma proporção, mas em sentidos opostos (o produto fica fixo).", "Não há uma razão fixa entre elas."][k]],
        porque: { [O[3]]: "Mudar uma das grandezas muda a outra aqui (ou não há relação fixa).", [O[0]]: "Isso seria direta.", [O[1]]: "Isso seria inversa." }, vis: [] });
    }),
    r3Simples: comNiveis((r, h, nv) => {
      const como = ["Monte uma tabela: cada grandeza numa coluna, valores da mesma situação na mesma linha.", "Decida se é direta (mais → mais) ou inversa (mais → menos). Direta: multiplique cruzado. Inversa: multiplique em linha reta (o produto se mantém).", "Confira se o resultado faz sentido: mais pintores têm que levar menos dias."];
      const tab = (A, B, l1, l2, dir) => ({ t: "tabela", cab: [A, B], lin: [l1.map(String), l2.map(String)], foco: 1, leg: dir ? "Direta: setas no mesmo sentido, multiplique cruzado." : "Inversa: setas em sentidos opostos, multiplique em linha reta." });
      if (nv === 1) { if (r.f() < 0.5) { const u = r.int(2, 15), a = r.int(2, 9), b = r.int(10, 40); return nx(`${a} kg de carne custam R$ ${a * u}. Quanto custam ${b} kg, em reais?`, u * b, { dica: "Mais carne, mais caro: direta.", como, passos: [`Direta: ${a}/${a * u} = ${b}/x.`, `x = ${a * u} × ${b} ÷ ${a} = ${u * b}.`, `Ou: 1 kg custa ${a * u} ÷ ${a} = ${u}; ${b} kg custam ${u * b}.`], vis: [tab("kg", "R$", [a, a * u], [b, "x"], 1)] }); }
        const w = r.int(2, 6), d = r.int(4, 12), t = w * d, w2 = r.pick([2, 3, 4, 6, 8, 12].filter(x => t % x === 0 && x !== w)) || w * 2;
        return nx(`${w} pintores pintam uma casa em ${d} dias. Em quantos dias ${w2} pintores, no mesmo ritmo, pintariam a mesma casa?`, t / w2, { dica: "Mais pintores, menos dias: inversa.", como, passos: [`Inversa: ${w} × ${d} = ${w2} × x.`, `x = ${t} ÷ ${w2} = ${fmt(t / w2)} dias.`], vis: [tab("pintores", "dias", [w, d], [w2, "x"], 0)] }, 1e-9); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const v1 = r.pick([40, 60, 80, 90, 100, 120]), t1 = r.pick([2, 3, 4, 5, 6]), d = v1 * t1, v2 = r.pick([40, 50, 60, 75, 80, 90, 100, 120, 150].filter(v => v !== v1 && (d / v) * 4 % 1 === 0)), t2 = d / v2;
          if (v2 == null) return G.r3Simples(r, h, nv);
          return nx(`A ${v1} km/h, uma viagem leva ${t1} horas. Quanto tempo levaria a ${v2} km/h? (em horas, decimal)`, t2, { dica: "Mais rápido, menos tempo: inversa.", como, passos: [`Inversa: ${v1} × ${t1} = ${v2} × x.`, `x = ${d} ÷ ${v2} = ${fmt(t2)} h.`, `Faz sentido: ${v2 > v1 ? "mais rápido, menos" : "mais devagar, mais"} tempo.`], vis: [tab("km/h", "horas", [v1, t1], [v2, "x"], 0)] }, 1e-9); }
        if (k === 1) { const a = r.int(2, 6), p = r.pick([4.5, 7.5, 12.5, 3.8, 6.4, 9.9]) * a, b = r.int(3, 15); if (a === b) return G.r3Simples(r, h, nv); const x = r2(p * b / a);
          return nx(`${a} metros de tecido custam R$ ${fmt(p, 2)}. Quanto custam ${b} metros, em reais?`, x, { dica: "Direta: ache o preço de 1 metro.", como, passos: [`1 m: ${fmt(p, 2)} ÷ ${a} = ${dinheiro(p / a)}.`, `${b} m: ${b} × ${fmt(r2(p / a), 2)} = ${dinheiro(x)}.`], vis: [tab("metros", "R$", [a, fmt(p, 2)], [b, "x"], 1)] }, 0.011); }
        const ov = r.pick([2, 3, 4]), xi = r.pick([200, 250, 300, 150]) , pessoas = r.pick([4, 6, 8]), p2 = r.pick([6, 10, 12, 15, 20]); if (p2 === pessoas || (ov * p2) % pessoas) return G.r3Simples(r, h, nv);
        return nx(`Uma receita para ${pessoas} pessoas usa ${ov} ovos e ${xi} g de farinha. Quantos ovos são necessários para ${p2} pessoas?`, ov * p2 / pessoas, { dica: "Mais pessoas, mais ovos: direta. A farinha não importa aqui.", como, passos: [`Direta: ${pessoas}/${ov} = ${p2}/x.`, `x = ${ov} × ${p2} ÷ ${pessoas} = ${ov * p2 / pessoas}.`], vis: [tab("pessoas", "ovos", [pessoas, ov], [p2, "x"], 1)] }); }
      if (r.f() < 0.5) { const [n, d] = r.pick([[3, 5], [2, 3], [1, 4], [3, 4], [2, 5], [5, 8], [3, 8]]), dias = r.int(2, 5) * n, falta = dias * (d - n) / n;
        if (!Number.isInteger(falta)) return G.r3Simples(r, h, nv);
        return nx(`Uma equipe fez ${n}/${d} de uma obra em ${dias} dias. Mantendo o ritmo, quantos dias ainda faltam para terminar?`, falta, { dica: `Falta ${d - n}/${d} da obra. Cuidado: a pergunta é o que FALTA, não o total.`, como, passos: [`Falta 1 − ${n}/${d} = ${d - n}/${d}.`, `Direta: ${n}/${d} da obra → ${dias} dias; ${d - n}/${d} → x.`, `x = ${dias} × ${d - n} ÷ ${n} = ${falta} dias (total ${dias + falta}).`], vis: [{ t: "barras", fr: [[n, d, `feito: ${dias} dias`], [d - n, d, "falta: x", "b"]] }] }); }
      const h1 = r.pick([6, 8, 10]), d1 = r.pick([12, 15, 18, 20, 24, 30]), h2 = r.pick([4, 5, 6, 8, 9, 10, 12].filter(x => x !== h1 && (h1 * d1) % x === 0));
      if (h2 == null) return G.r3Simples(r, h, nv);
      return nx(`Trabalhando ${h1} horas por dia, uma pessoa termina um serviço em ${d1} dias. Se trabalhar ${h2} horas por dia, em quantos dias termina?`, h1 * d1 / h2, { dica: "Mais horas por dia, menos dias: inversa. O total de horas não muda.", como, passos: [`Total de horas: ${h1} × ${d1} = ${h1 * d1} h.`, `${h1 * d1} ÷ ${h2} = ${h1 * d1 / h2} dias.`], vis: [tab("horas/dia", "dias", [h1, d1], [h2, "x"], 0)] });
    }),
    rDivProp: comNiveis((r, h, nv) => {
      const como = ["Divisão proporcional: some as partes, ache quanto vale UMA parte e multiplique.", "Proporcional a 2 e 3: um recebe 2 partes e o outro 3 (5 partes no total).", "Inversamente proporcional: as partes são 1/a, 1/b… Tire o MMC para trabalhar com números inteiros (quem tem mais falta recebe menos)."];
      const nomes = ["Ana", "Bruno", "Caio"];
      if (nv < 3) { const ps = nv === 1 ? [r.int(1, 5), r.int(2, 6)] : [r.int(1, 5), r.int(2, 6), r.int(1, 4)], s = ps.reduce((a, b) => a + b, 0), u = r.int(5, 60) * 10, N = s * u, qual = r.int(0, ps.length - 1), lista = ps.length === 2 ? "Ana e Bruno" : "Ana, Bruno e Caio";
        return nx(`R$ ${fmt(N)} serão divididos entre ${lista} em partes proporcionais a ${ps.slice(0, -1).join(", ")} e ${ps.at(-1)}. Quanto recebe ${nomes[qual]}, em reais?`, ps[qual] * u, { dica: "Some as partes e divida o total por essa soma.", como, passos: [`Partes: ${ps.join(" + ")} = ${s}.`, `Uma parte: ${fmt(N)} ÷ ${s} = ${fmt(u)}.`, `${nomes[qual]}: ${ps[qual]} × ${fmt(u)} = ${fmt(ps[qual] * u)}.`], vis: [{ t: "barras", fr: ps.map((p, i) => [p, s, `${nomes[i]}: ${p} parte${p > 1 ? "s" : ""}`, i % 2 ? "b" : undefined].filter(x => x !== undefined)) }] }); }
      if (r.f() < 0.5) { const [fs, ws] = r.pick([[[2, 3, 6], [3, 2, 1]], [[1, 2, 4], [4, 2, 1]], [[3, 4, 6], [4, 3, 2]], [[2, 5, 10], [5, 2, 1]], [[1, 3], [3, 1]], [[2, 3], [3, 2]], [[4, 6], [3, 2]], [[3, 5], [5, 3]]]), s = ws.reduce((a, b) => a + b, 0), u = r.int(4, 40) * 10, N = s * u, qual = r.int(0, fs.length - 1), m = fs.reduce((a, b) => mmc(a, b));
        return nx(`Um prêmio de R$ ${fmt(N)} será dividido entre ${fs.length === 2 ? "Ana e Bruno" : "Ana, Bruno e Caio"} em partes inversamente proporcionais às faltas de cada um no ano: ${fs.map((f, i) => `${nomes[i]} ${f}`).join(", ")}. Quanto recebe ${nomes[qual]}, em reais?`, ws[qual] * u, { dica: "Inversamente às faltas: proporcional a 1/faltas. Quem faltou mais recebe menos.", como, passos: [`Partes: ${fs.map(f => "1/" + f).join(", ")}. MMC(${fs.join(", ")}) = ${m}.`, `Multiplicando por ${m}: ${ws.join(", ")} (soma ${s}).`, `Uma parte: ${fmt(N)} ÷ ${s} = ${fmt(u)}. ${nomes[qual]}: ${ws[qual]} × ${fmt(u)} = ${fmt(ws[qual] * u)}.`], vis: [{ t: "colunas", rot: fs.map((f, i) => `${nomes[i]} (${f} f.)`), val: ws.map(w => w * u), foco: qual, leg: "Quanto cada um recebe, em reais." }] }); }
      const c1 = r.pick([2, 3, 4, 5]) * 1000, t1 = r.pick([6, 8, 12]), c2 = r.pick([3, 4, 6, 8]) * 1000, t2 = r.pick([3, 4, 6, 9]); const w1 = c1 * t1 / 1000, w2 = c2 * t2 / 1000, g = mdc(w1, w2), a = w1 / g, b = w2 / g;
      if (a === b) return G.rDivProp(r, h, nv); const u = r.int(2, 30) * 10, L = (a + b) * u, qual = r.int(0, 1);
      return nx(`Ana investiu R$ ${fmt(c1)} durante ${t1} meses e Bruno R$ ${fmt(c2)} durante ${t2} meses num negócio. O lucro de R$ ${fmt(L)} é dividido proporcionalmente ao capital vezes o tempo. Quanto recebe ${nomes[qual]}, em reais?`, (qual ? b : a) * u, { dica: "Peso de cada um = capital × tempo. Depois, divisão proporcional comum.", como, passos: [`Ana: ${fmt(c1)} × ${t1} = ${fmt(c1 * t1)}; Bruno: ${fmt(c2)} × ${t2} = ${fmt(c2 * t2)}.`, `Simplificando: ${a} e ${b} (soma ${a + b}).`, `Uma parte: ${fmt(L)} ÷ ${a + b} = ${fmt(u)}. ${nomes[qual]}: ${qual ? b : a} × ${fmt(u)} = ${fmt((qual ? b : a) * u)}.`], vis: [{ t: "barras", fr: [[a, a + b, "Ana"], [b, a + b, "Bruno", "b"]] }] });
    }),
    /* ================= Regra de três composta ================= */
    r3Comp: comNiveis((r, h, nv) => {
      const como = ["Monte a tabela: uma coluna por grandeza, uma linha por situação; marque a coluna do x.", "Compare cada grandeza com a do x, uma de cada vez (fingindo que as outras não mudam): direta mantém a razão, inversa vira de cabeça para baixo.", "Atalho: o \"esforço\" (operários × horas × dias) é diretamente proporcional ao trabalho feito. Iguale esforço ÷ trabalho nas duas linhas."];
      const tab = (cab, l1, l2, rel) => ({ t: "tabela", cab, lin: [l1.map(String), l2.map(String), rel], foco: 1, leg: "Última linha: como cada grandeza se relaciona com o x (↑↑ direta, ↑↓ inversa)." });
      const tx = r.int(1, 4);
      if (nv === 1) { if (r.f() < 0.5) { const m1 = r.int(2, 6), h1 = r.int(2, 8), m2 = r.int(2, 9), h2 = r.int(2, 10), p1 = tx * 10 * m1 * h1, p2 = tx * 10 * m2 * h2; if (m1 === m2 || h1 === h2) return G.r3Comp(r, h, nv);
          return nx(`${m1} máquinas produzem ${fmt(p1)} peças em ${h1} horas. Quantas peças ${m2} máquinas produzem em ${h2} horas?`, p2, { dica: "Mais máquinas, mais peças; mais horas, mais peças: as duas são diretas.", como, passos: [`Uma máquina em 1 hora: ${fmt(p1)} ÷ (${m1} × ${h1}) = ${tx * 10} peças.`, `${m2} máquinas em ${h2} h: ${tx * 10} × ${m2} × ${h2} = ${fmt(p2)} peças.`], vis: [tab(["máquinas", "horas", "peças"], [m1, h1, fmt(p1)], [m2, h2, "x"], ["↑↑", "↑↑", "x"])] }); }
        const p1 = r.int(4, 12), d1 = r.int(5, 15), kg = r.int(1, 3), c1 = p1 * d1 * kg, p2 = r.int(2, 15), d2 = r.int(2, 20), c2 = p2 * d2 * kg; if (p1 === p2 || d1 === d2) return G.r3Comp(r, h, nv);
        return nx(`${p1} pessoas consomem ${c1} kg de arroz em ${d1} dias. Quantos kg ${p2} pessoas consomem em ${d2} dias?`, c2, { dica: "Mais pessoas, mais arroz; mais dias, mais arroz: as duas são diretas.", como, passos: [`Uma pessoa por dia: ${c1} ÷ (${p1} × ${d1}) = ${kg} kg.`, `${p2} pessoas em ${d2} dias: ${kg} × ${p2} × ${d2} = ${c2} kg.`], vis: [tab(["pessoas", "dias", "kg"], [p1, d1, c1], [p2, d2, "x"], ["↑↑", "↑↑", "x"])] }); }
      if (nv === 2) { const w1 = r.int(2, 8), d1 = r.int(3, 10), w2 = r.int(2, 10), d2 = r.int(2, 12), o1 = tx * w1 * d1, o2 = tx * w2 * d2; if (w1 === w2) return G.r3Comp(r, h, nv);
        return nx(`${w1} operários fazem ${o1} m de muro em ${d1} dias. Quantos dias ${w2} operários levam para fazer ${o2} m, no mesmo ritmo?`, d2, { dica: "Mais operários, menos dias (inversa); mais metros, mais dias (direta).", como, passos: [`Um operário faz ${o1} ÷ (${w1} × ${d1}) = ${tx} m por dia.`, `${w2} operários fazem ${w2 * tx} m por dia.`, `${o2} ÷ ${w2 * tx} = ${d2} dias.`, `Pela fórmula: x = ${d1} · (${w1}/${w2}) · (${o2}/${o1}) = ${d2} (operários entra invertido).`], vis: [tab(["operários", "metros", "dias"], [w1, o1, d1], [w2, o2, "x"], ["↑↓", "↑↑", "x"])] }); }
      const w1 = r.int(3, 10), h1 = r.pick([6, 8]), d1 = r.int(4, 15), w2 = r.int(2, 12), h2 = r.pick([4, 5, 6, 8, 10]), d2 = r.int(3, 20), t = r.pick([0.5, 1, 2]), o1 = t * w1 * h1 * d1, o2 = t * w2 * h2 * d2;
      if (w1 === w2 || h1 === h2 || !Number.isInteger(o1) || !Number.isInteger(o2)) return G.r3Comp(r, h, nv);
      return nx(`${w1} operários, trabalhando ${h1} horas por dia, constroem ${fmt(o1)} m² de calçada em ${d1} dias. Quantos dias ${w2} operários, trabalhando ${h2} horas por dia, levam para construir ${fmt(o2)} m²?`, d2, { dica: "Use o esforço: operários × horas por dia × dias é proporcional aos m² feitos.", como,
        passos: [`Esforço da 1ª situação: ${w1} × ${h1} × ${d1} = ${fmt(w1 * h1 * d1)} horas-operário para ${fmt(o1)} m² (${fmt(t)} m² por hora-operário).`, `Para ${fmt(o2)} m²: ${fmt(o2)} ÷ ${fmt(t)} = ${fmt(o2 / t)} horas-operário.`, `Por dia a nova equipe dá ${w2} × ${h2} = ${w2 * h2} horas-operário: ${fmt(o2 / t)} ÷ ${w2 * h2} = ${d2} dias.`],
        vis: [tab(["operários", "h/dia", "m²", "dias"], [w1, h1, fmt(o1), d1], [w2, h2, fmt(o2), "x"], ["↑↓", "↑↓", "↑↑", "x"])] });
    }),
    r3cDirInv: comNiveis((r, h, nv) => {
      const B = [["Numa obra, o número de dias", "o número de operários", 1], ["Numa obra, o número de dias", "o tamanho da obra (metros a construir)", 0], ["Numa obra, o número de dias", "as horas trabalhadas por dia", 1],
        ["Numa fábrica, a quantidade de peças", "as horas de trabalho por dia", 0], ["Numa fábrica, a quantidade de peças", "o número de máquinas iguais", 0], ["Numa fábrica, o tempo para produzir um lote", "o número de máquinas iguais", 1],
        ["Numa viagem, o tempo gasto", "a velocidade média", 1], ["Numa viagem, o tempo gasto", "a distância", 0], ["Numa viagem, o consumo de combustível", "a distância percorrida", 0],
        ["Num acampamento, o número de dias que a comida dura", "o número de pessoas", 1], ["Num acampamento, o número de dias que a comida dura", "a quantidade de comida", 0], ["Num acampamento, a quantidade de comida necessária", "o número de dias", 0],
        ["Ao encher uma piscina, o tempo", "o número de torneiras iguais", 1], ["Ao encher uma piscina, o tempo", "o volume da piscina", 0], ["Numa gráfica, o número de páginas impressas", "o número de impressoras iguais (mesmo tempo)", 0],
        ["Numa gráfica, o tempo para imprimir os livros", "o número de livros", 0], ["Numa colheita, o número de dias", "o número de trabalhadores", 1], ["Numa colheita, a área colhida", "o número de dias", 0]];
      const como = ["Compare cada grandeza com a incógnita, uma de cada vez, fingindo que as outras não mudam.", "Pergunte: \"se essa aumentar, a incógnita aumenta ou diminui?\" Aumenta: direta. Diminui: inversa.", "Na conta, a razão das inversas entra de cabeça para baixo."];
      if (nv === 3) { const k = r.int(0, 1); let txt, a, b, c, d, e, f, nomes;
        if (k === 0) { a = r.int(3, 9); b = r.int(2, 10); c = r.int(4, 12) * 10; d = r.int(2, 8) * 10; e = r.int(4, 15); if (a === b || c === d) return G.r3cDirInv(r, h, nv);
          txt = `${a} operários fazem ${c} m de muro em ${e} dias. Quantos dias ${b} operários levam para fazer ${d} m?`; nomes = ["operários (inversa)", "metros (direta)"]; f = [[a, b], [d, c]]; }
        else { a = r.int(2, 8); b = r.int(2, 9); c = r.int(5, 15); d = r.int(5, 20); e = r.int(4, 12) * 50; if (a === b || c === d || d === 10) return G.r3cDirInv(r, h, nv);
          txt = `${a} torneiras iguais enchem ${e} L em ${c} minutos. Quantos minutos ${b} torneiras levam para encher ${e * d / 10} L?`; nomes = ["torneiras (inversa)", "litros (direta)"]; f = [[a, b], [e * d / 10, e]]; c = [c, e]; }
        const base = k === 0 ? e : c[0], ex = (p, q) => `x = ${fmt(base)} · (${p[0]}/${p[1]}) · (${q[0]}/${q[1]})`, inv = p => [p[1], p[0]];
        const certa = ex(f[0], f[1]), errs = [ex(inv(f[0]), f[1]), ex(f[0], inv(f[1])), ex(inv(f[0]), inv(f[1]))];
        return ax(r, `${txt} Qual conta dá a resposta?`, certa, errs, { dica: "Para cada grandeza: se ela aumentar, o x aumenta ou diminui? A razão das inversas fica de cabeça para baixo.", como, passos: [`${nomes[0][0].toUpperCase() + nomes[0].slice(1)}: mais ${nomes[0].split(" ")[0]}, menos tempo, então a razão entra invertida: ${f[0][0]}/${f[0][1]}.`, `${nomes[1][0].toUpperCase() + nomes[1].slice(1)}: mais ${nomes[1].split(" ")[0]}, mais tempo, então a razão entra como está: ${f[1][0]}/${f[1][1]}.`, (v => `${certa} ${Number.isInteger(v) ? "=" : "≈"} ${fmt(Number.isInteger(v) ? v : r2(v))}.`)(Math.round(base * f[0][0] / f[0][1] * f[1][0] / f[1][1] * 1e9) / 1e9)],
          porque: { [errs[0]]: `A razão de ${nomes[0].split(" ")[0]} deveria estar invertida (é inversa).`, [errs[1]]: `A razão de ${nomes[1].split(" ")[0]} não se inverte (é direta).`, [errs[2]]: "As duas razões estão trocadas." }, vis: [] }); }
      const [inc, g, k] = r.pick(B), sobe = r.f() < 0.5;
      if (nv === 1) { const O = ["Aumenta", "Diminui", "Não muda", "Depende dos outros valores"], c = (k === 0) === sobe ? 0 : 1;
        return ax(r, `${inc} (a incógnita): o que acontece com ela se ${sobe ? "aumentarmos" : "diminuirmos"} ${g}, mantendo o resto igual?`, O[c], O, { dica: "Imagine a situação real: mantendo tudo o mais igual, o que muda?", como, passos: [`${g[0].toUpperCase() + g.slice(1).split(" (")[0]} e a incógnita: ${k ? "inversamente" : "diretamente"} proporcionais.`, `${sobe ? "Aumentando" : "Diminuindo"}, a incógnita ${c === 0 ? "aumenta" : "diminui"}.`], porque: { "Não muda": "Essa grandeza interfere na incógnita.", "Depende dos outros valores": "Mantendo o resto igual, o sentido é sempre o mesmo." }, vis: [] }); }
      const O = ["Fica o dobro", "Fica a metade", "Não muda", "Fica o quádruplo"], c = (k === 0) === sobe ? 0 : 1;
      return ax(r, `${inc} (a incógnita): o que acontece com ela se ${sobe ? "dobrarmos" : "reduzirmos à metade"} ${g}, mantendo o resto igual?`, O[c], O, { dica: `Direta: acompanha a mudança. Inversa: faz o contrário na mesma proporção.`, como, passos: [`${g[0].toUpperCase() + g.slice(1).split(" (")[0]} e a incógnita: ${k ? "inversamente" : "diretamente"} proporcionais.`, `${sobe ? "Dobrando" : "Reduzindo à metade"}, a incógnita ${c === 0 ? "dobra" : "cai pela metade"}.`], porque: { "Fica o quádruplo": "Seria se fosse ao quadrado; aqui a relação é proporcional simples.", "Não muda": "Essa grandeza interfere na incógnita." }, vis: [] });
    }),
    /* ================= Porcentagem e juros simples ================= */
    pcValor: comNiveis((r, h, nv) => {
      const como = ["Porcentagem é fração de 100: p% = p/100 (35% = 0,35).", "\"p% de V\" = p/100 × V. Atalhos: 10% é dividir por 10; 50% é a metade; 25% é a quarta parte; 1% é dividir por 100.", "Parte ÷ todo dá a porcentagem; se a parte e a porcentagem são dadas, o todo é parte ÷ (p/100)."];
      if (nv === 1) { if (r.f() < 0.7) { const p = r.pick([10, 20, 25, 50, 5, 30, 75]), v = r.int(2, 40) * 20, at = { 10: "÷ 10", 50: "metade", 25: "÷ 4", 20: "÷ 10, depois × 2", 5: "metade de 10%", 30: "10% × 3", 75: "três quartos" }[p];
          return nx(`Quanto é ${p}% de ${fmt(v)}?`, p * v / 100, { dica: `Atalho para ${p}%: ${at}.`, como, passos: [`${p}% = ${p}/100 = ${fmt(p / 100)}.`, `${fmt(p / 100)} × ${fmt(v)} = ${fmt(p * v / 100)}.`], vis: [{ t: "porcento", p }] }, 1e-9); }
        const p = r.int(1, 150); return nx(`Escreva ${p}% na forma decimal.`, p / 100, { dica: "Divida por 100: a vírgula anda duas casas para a esquerda.", como, passos: [`${p} ÷ 100 = ${fmt(p / 100)}.`], vis: [] }, 1e-9); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const t = r.pick([20, 25, 40, 50, 80, 200, 250, 500, 800]), p = r.pick([5, 10, 15, 20, 25, 35, 40, 60, 75, 12, 8]), x = t * p / 100; if (!Number.isInteger(x * 100)) return G.pcValor(r, h, nv);
          return nx(`${fmt(x)} é quantos por cento de ${t}?`, p, { dica: "Parte ÷ todo, depois × 100.", como, passos: [`${fmt(x)} ÷ ${t} = ${fmt(p / 100)}.`, `${fmt(p / 100)} × 100 = ${p}%.`], vis: [{ t: "porcento", p }] }, 1e-9); }
        if (k === 1) { const [n, d] = r.pick([[3, 8], [1, 8], [5, 8], [7, 8], [3, 4], [2, 5], [3, 5], [1, 20], [7, 20], [3, 25], [9, 50], [1, 40]]), p = n / d * 100;
          return nx(`Escreva ${n}/${d} em porcentagem.`, p, { dica: "Divida o numerador pelo denominador e multiplique por 100.", como, passos: [`${n} ÷ ${d} = ${fmt(n / d)}.`, `${fmt(n / d)} × 100 = ${fmt(p)}%.`], vis: [{ t: "porcento", p }] }, 1e-9); }
        const p = r.pick([12, 15, 35, 45, 7.5, 2.5, 18, 65]), v = r.int(4, 60) * 20; return nx(`Quanto é ${fmt(p)}% de ${fmt(v)}?`, p * v / 100, { dica: "Separe: 10% + 5% + … ou use o decimal direto.", como, passos: [`${fmt(p)}% = ${fmt(p / 100)}.`, `${fmt(p / 100)} × ${fmt(v)} = ${fmt(p * v / 100)}.`], vis: [{ t: "porcento", p }] }, 1e-9); }
      if (r.f() < 0.6) { const p = r.pick([15, 20, 25, 30, 40, 60, 75, 12, 35]), V = r.int(3, 50) * 20, x = p * V / 100; if (!Number.isInteger(x)) return G.pcValor(r, h, nv);
        return nx(`Numa pesquisa, ${fmt(x)} pessoas, que correspondem a ${p}% dos entrevistados, disseram sim. Quantas pessoas foram entrevistadas?`, V, { dica: `${p}% do total = ${fmt(x)}. Ache primeiro quanto vale 1%.`, como, passos: [`1%: ${fmt(x)} ÷ ${p} = ${fmt(x / p)}.`, `100%: ${fmt(x / p)} × 100 = ${fmt(V)}.`, `Confere: ${p}% de ${fmt(V)} = ${fmt(x)}.`], vis: [{ t: "porcento", p }] }); }
      const a = r.pick([10, 20, 25, 40, 50, 60, 80]), b = r.pick([10, 20, 25, 30, 40, 50]), V = r.pick([200, 400, 500, 800, 1000, 1200, 2000]), x = a * b * V / 10000;
      if (!Number.isInteger(x * 10)) return G.pcValor(r, h, nv);
      return nx(`Numa cidade de ${fmt(V)} famílias, ${a}% têm carro, e ${b}% dessas têm carro elétrico. Quantas famílias têm carro elétrico?`, x, { dica: "Porcentagem de porcentagem: multiplique as duas.", como, passos: [`${a}% de ${fmt(V)} = ${fmt(a * V / 100)} famílias com carro.`, `${b}% de ${fmt(a * V / 100)} = ${fmt(x)}.`, `Ou direto: ${fmt(a / 100)} × ${fmt(b / 100)} = ${fmt(a * b / 10000)} = ${fmt(a * b / 100)}% do total (não ${a + b}%).`], vis: [] }, 1e-9);
    }),
    pcFator: comNiveis((r, h, nv) => {
      const como = ["Fator multiplicativo: aumento de i% → × (1 + i/100); desconto de i% → × (1 − i/100).", "Aumento de 15%: × 1,15. Desconto de 15%: × 0,85. Uma conta só, em vez de calcular a porcentagem e depois somar.", "Para voltar ao preço original, DIVIDA pelo fator (não tire a mesma porcentagem do preço novo)."];
      if (nv === 1) { const i = r.pick([5, 10, 20, 25, 30, 40, 50, 15, 8, 12]), sobe = r.f() < 0.5, f = sobe ? 1 + i / 100 : 1 - i / 100;
        if (r.f() < 0.5) { const P = r.int(2, 30) * 100; return nx(`Um produto de ${dinheiro(P)} teve ${sobe ? "aumento" : "desconto"} de ${i}%. Qual é o novo preço, em reais?`, P * f, { dica: `${i}% de ${fmt(P)} e depois ${sobe ? "some" : "subtraia"}; ou multiplique por ${fmt(f)}.`, como, passos: [`${i}% de ${fmt(P)} = ${fmt(P * i / 100)}.`, `${fmt(P)} ${sobe ? "+" : "−"} ${fmt(P * i / 100)} = ${dinheiro(P * f)}.`, `Numa conta só: ${fmt(P)} × ${fmt(f)} = ${fmt(P * f)}.`], vis: [] }, 0.005); }
        return nx(`Um ${sobe ? "aumento" : "desconto"} de ${i}% equivale a multiplicar o valor por quanto?`, f, { dica: sobe ? "100% + o aumento." : "100% − o desconto.", como, passos: [`${sobe ? "100% + " + i + "%" : "100% − " + i + "%"} = ${sobe ? 100 + i : 100 - i}%.`, `${sobe ? 100 + i : 100 - i}% = ${fmt(f)}.`], vis: [{ t: "porcento", p: sobe ? 100 : 100 - i, leg: sobe ? `O valor inteiro (100%) mais ${i}%: fator ${fmt(f)}.` : `Sobram ${100 - i}% do valor: fator ${fmt(f)}.` }] }, 1e-9); }
      if (nv === 2) { const P = r.int(20, 400) * 5, i = r.pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 35, 18]), sobe = r.f() < 0.5, f = sobe ? 1 + i / 100 : 1 - i / 100;
        return nx(`Um produto de ${dinheiro(P)} teve ${sobe ? "aumento" : "desconto"} de ${i}%. Qual é o novo preço, em reais?`, r2(P * f), { dica: `Multiplique por ${fmt(f)}.`, como, passos: [`Fator: 1 ${sobe ? "+" : "−"} ${fmt(i / 100)} = ${fmt(f)}.`, `${fmt(P)} × ${fmt(f)} = ${dinheiro(P * f)}.`], vis: [] }, 0.005); }
      const i = r.pick([10, 20, 25, 40, 50, 15, 30, 60]), sobe = r.f() < 0.5, f = sobe ? 1 + i / 100 : 1 - i / 100, P = r.int(4, 60) * 20, N = r2(P * f), errado = r2(sobe ? N * (1 - i / 100) : N * (1 + i / 100));
      return nx(`Depois de ${sobe ? "um aumento" : "um desconto"} de ${i}%, um produto passou a custar ${dinheiro(N)}. Qual era o preço antes, em reais?`, P, { dica: `Preço antes × ${fmt(f)} = ${dinheiro(N)}. Divida pelo fator.`, como, passos: [`Antes × ${fmt(f)} = ${fmt(N)}.`, `Antes = ${fmt(N)} ÷ ${fmt(f)} = ${dinheiro(P)}.`, `Errado: ${sobe ? "tirar" : "somar"} ${i}% de ${fmt(N)} dá ${dinheiro(errado)}, porque a porcentagem era sobre o preço antigo.`], vis: [] }, 0.005);
    }),
    pcSucess: comNiveis((r, h, nv) => {
      const como = ["Aumentos e descontos seguidos: MULTIPLIQUE os fatores (nunca some as porcentagens).", "Variação total = (produto dos fatores − 1) × 100%.", "Aumento de x% seguido de desconto de x% não volta ao preço original: sempre fica menor."];
      const d = x => (x > 0 ? "aumento" : "desconto");
      if (nv === 1 && r.f() < 0.5) { const a = r.pick([10, 20, 50, 30, 5, 25, 40]), b = r.pick([10, 20, 50, 30, 5, 25, 40]), sg = r.f() < 0.6 ? 1 : -1; if (a === b) return G.pcSucess(r, h, nv); const f = (1 + sg * a / 100) * (1 + sg * b / 100), v = Math.round((f - 1) * 1e6) / 1e4;
        return nx(`Um preço teve ${d(sg)} de ${a}% e depois outro ${d(sg)} de ${b}%. Qual foi a variação total, em %?${sg < 0 ? " (use − para queda)" : ""}`, v, { dica: `Não é ${sg < 0 ? "−" : ""}${a + b}%: o segundo é sobre o preço já mudado.`, como, passos: [`Fatores: ${fmt(1 + sg * a / 100)} × ${fmt(1 + sg * b / 100)} = ${fmt(f, 6)}.`, `${fmt(f, 6)} − 1 = ${fmt(f - 1, 6)} → ${fmt(v)}%.`, `Com 100 reais: ${fmt(r2(100 * (1 + sg * a / 100)))} → ${fmt(r2(100 * f))}.`], vis: [{ t: "colunas", rot: ["início", `${sg > 0 ? "+" : "−"}${a}%`, `${sg > 0 ? "+" : "−"}${b}%`], val: [100, r2(100 * (1 + sg * a / 100)), r2(100 * f)], foco: 2, leg: "Partindo de 100 reais." }] }, 0.005); }
      if (nv === 1) { const a = r.pick([10, 20, 50, 30, 5]), n = r.pick([2, 2, 3]); if (n === 3 && a > 20) return G.pcSucess(r, h, nv); const f = (1 + a / 100) ** n, v = Math.round((f - 1) * 1e6) / 1e4;
        return nx(`Um preço teve ${n} aumentos seguidos de ${a}%. Qual foi o aumento total, em %?`, v, { dica: `Não é ${n * a}%: cada aumento é sobre o preço já aumentado.`, como, passos: [`Fator: ${fmt(1 + a / 100)}${n === 2 ? sup(2) : sup(3)} = ${fmt(f, 6)}.`, `${fmt(f, 6)} − 1 = ${fmt(f - 1, 6)} → ${fmt(v)}%.`, `Com 100 reais: ${Array.from({ length: n }, (_, k) => fmt(r2(100 * (1 + a / 100) ** (k + 1)))).join(" → ")}.`], vis: [{ t: "colunas", rot: ["início"].concat(Array.from({ length: n }, (_, k) => `${k + 1}º`)), val: Array.from({ length: n + 1 }, (_, k) => r2(100 * (1 + a / 100) ** k)), foco: n, leg: "Partindo de 100 reais." }] }, 0.005); }
      if (nv === 2) { const a = r.pick([10, 20, 25, 30, 50]), b = r.pick([10, 20, 25, 40, 50]), sa = r.sinal(), sb = r.f() < 0.6 ? -sa : sa, f = (1 + sa * a / 100) * (1 + sb * b / 100), v = Math.round((f - 1) * 10000) / 100;
        return nx(`Um preço teve ${d(sa)} de ${a}% e depois ${d(sb)} de ${b}%. Qual é a variação total, em %? (use − se for queda)`, v, { dica: "Multiplique os fatores; não some as porcentagens.", como, passos: [`Fatores: ${fmt(1 + sa * a / 100)} e ${fmt(1 + sb * b / 100)}.`, `${fmt(1 + sa * a / 100)} × ${fmt(1 + sb * b / 100)} = ${fmt(f)}.`, `${fmt(f)} − 1 = ${fmt(f - 1)} → ${fmt(v)}%.`, `Errado: ${sa * a > 0 ? "+" : "−"}${a} ${sb > 0 ? "+" : "−"} ${b} = ${fmt(sa * a + sb * b)}%.`], vis: [{ t: "colunas", rot: ["início", `${sa > 0 ? "+" : "−"}${a}%`, `${sb > 0 ? "+" : "−"}${b}%`], val: [100, r2(100 * (1 + sa * a / 100)), r2(100 * f)], foco: 2, leg: "Partindo de 100 reais." }] }, 0.005); }
      if (r.f() < 0.3) { const x = r.pick([10, 20, 30, 40, 50, 25, 15, 60]), v = -x * x / 100, ord = r.f() < 0.5;
        return nx(`Um produto teve ${ord ? "aumento" : "desconto"} de ${x}% e, depois, ${ord ? "desconto" : "aumento"} de ${x}%. Qual foi a variação total, em %? (use − para queda)`, v, { dica: "Não volta ao mesmo preço: multiplique os fatores.", como, passos: [`${fmt(1 + x / 100)} × ${fmt(1 - x / 100)} = ${fmt((1 + x / 100) * (1 - x / 100), 4)}.`, `${fmt((1 + x / 100) * (1 - x / 100), 4)} − 1 = ${fmt(v / 100, 4)} → ${fmt(v)}%.`, `A segunda porcentagem é calculada sobre outro valor: por isso não se anulam.`], vis: [{ t: "colunas", rot: ["início", `${ord ? "+" : "−"}${x}%`, `${ord ? "−" : "+"}${x}%`], val: [100, r2(100 * (1 + (ord ? 1 : -1) * x / 100)), r2(100 + v)], foco: 2, leg: "Partindo de 100 reais." }] }, 0.005); }
      if (r.f() < 0.5) { const [a, b] = r.pick([[25, 20], [100, 50], [60, 37.5], [150, 60], [300, 75], [400, 80], [20, 16.67], [50, 33.33], [10, 9.09], [40, 28.57]]);
        return nx(`Um produto teve aumento de ${a}%. Que desconto, em %, faz o preço voltar ao valor original? (até 2 casas)`, b, { dica: `Fator do aumento: ${fmt(1 + a / 100)}. O desconto precisa deixar o fator total igual a 1.`, como, passos: [`${fmt(1 + a / 100)} × (1 − d) = 1 → 1 − d = 1 ÷ ${fmt(1 + a / 100)} = ${fmt(1 / (1 + a / 100), 4)}.`, `d = ${fmt(1 - 1 / (1 + a / 100), 4)} → ${fmt(b)}%.`, `Com 100 reais: sobe para ${fmt(100 + a)}; tirar ${fmt(b)}% de ${fmt(100 + a)} volta a 100. Tirar ${a}% não serviria.`], vis: [] }, 0.011); }
      const [a, b] = r.pick([[20, 25], [50, 100], [25, 33.33], [40, 66.67], [75, 300], [80, 400], [60, 150], [37.5, 60], [10, 11.11], [30, 42.86]]);
      return nx(`Um salário teve redução de ${fmt(a)}%. Que aumento, em %, recupera o valor original? (até 2 casas)`, b, { dica: `Depois da redução sobra ${fmt(1 - a / 100)} do salário. O aumento tem que levar de volta a 1.`, como, passos: [`${fmt(1 - a / 100)} × (1 + x) = 1 → 1 + x = 1 ÷ ${fmt(1 - a / 100)} = ${fmt(1 / (1 - a / 100), 4)}.`, `x = ${fmt(1 / (1 - a / 100) - 1, 4)} → ${fmt(b)}%.`, `Com 100 reais: cai para ${fmt(100 - a)}; para voltar a 100 é preciso ganhar ${fmt(a)} sobre ${fmt(100 - a)}, que é ${fmt(b)}%.`], vis: [] }, 0.011);
    }),
    pcVar: comNiveis((r, h, nv) => {
      const como = ["Variação percentual = (novo − antigo) ÷ antigo × 100%. A base é sempre o valor ANTIGO.", "Resultado negativo é queda.", "Pontos percentuais ≠ porcentagem: uma taxa que passa de 8% para 10% subiu 2 pontos percentuais, mas aumentou 25%."];
      if (nv < 3) { const A = r.int(4, 50) * 10, p = nv === 1 ? r.pick([-50, -20, -10, 10, 20, 25, 50, 100]) : r.pick([-40, -25, -15, -5, 5, 15, 30, 35, 60, 12, -12, 150]), B = A * (1 + p / 100);
        if (!Number.isInteger(B * 100)) return G.pcVar(r, h, nv);
        return nx(`Um valor passou de ${fmt(A)} para ${fmt(B)}. Qual foi a variação percentual? (use − se caiu)`, p, { dica: "Diferença ÷ valor antigo.", como, passos: [`Diferença: ${fmt(B)} − ${fmt(A)} = ${fmt(B - A)}.`, `${fmt(B - A)} ÷ ${fmt(A)} = ${fmt(p / 100)} → ${p}%.`, `Errado: dividir pelo valor novo (${fmt(B)}).`], vis: [{ t: "colunas", rot: ["antes", "depois"], val: [A, B], foco: 1, leg: `${p > 0 ? "Subiu" : "Caiu"} ${fmt(Math.abs(B - A))}, que é ${Math.abs(p)}% de ${fmt(A)}.` }] }, 1e-6); }
      const [a, b] = r.pick([[8, 10], [10, 12], [5, 6], [4, 5], [20, 25], [10, 15], [12, 9], [20, 15], [16, 12], [5, 4], [10, 8], [25, 20], [6, 9], [4, 6], [12, 15], [15, 18], [30, 36], [40, 30]]), o = r.pick(["a taxa de desemprego", "a inflação anual", "a taxa de juros", "a aprovação de um prefeito", "a taxa de abandono escolar"]), p = (b - a) / a * 100;
      const s = x => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x)) + "%", certa = s(p), errs = [s(b - a), s(r2((b - a) / b * 100)), s((b - a) * 10), s(p * 2)].filter((x, i, l) => x !== certa && l.indexOf(x) === i).slice(0, 3);
      return ax(r, `De um ano para o outro, ${o} passou de ${a}% para ${b}%. Qual foi a variação percentual dessa taxa?`, certa, errs, { dica: "A taxa é o \"valor\" aqui: (novo − antigo) ÷ antigo.", como, passos: [`Diferença: ${b} − ${a} = ${fmt(b - a)} ponto${Math.abs(b - a) > 1 ? "s" : ""} percentua${Math.abs(b - a) > 1 ? "is" : "l"}.`, `Em porcentagem: ${b - a} ÷ ${a} = ${fmt(p / 100)} → ${certa}.`], porque: { [s(b - a)]: `Isso é a variação em pontos percentuais (${b - a} p.p.), não em porcentagem.`, [s(r2((b - a) / b * 100))]: "Dividiu pelo valor novo; a base é o antigo." }, vis: [{ t: "colunas", rot: ["antes", "depois"], val: [a, b], foco: 1, leg: `${Math.abs(b - a)} pontos percentuais = ${fmt(Math.abs(p))}% de ${a}.` }] });
    }),
    pcJuros: comNiveis((r, h, nv) => {
      const como = ["Juros simples: J = C · i · t, com i na forma decimal (3% = 0,03) e na mesma unidade de tempo que t.", "Montante: M = C + J. Os juros são iguais todo mês (crescimento em linha reta).", "Taxa ao ano e tempo em meses (ou o contrário)? Converta antes: 24% ao ano = 2% ao mês."];
      const C = r.int(2, 50) * 100, i = r.int(1, 5), t = r.int(2, 12), J = C * i * t / 100;
      const linha = (C, i, t) => t <= 8 ? [{ t: "colunas", rot: Array.from({ length: t + 1 }, (_, k) => k === 0 ? "hoje" : `${k}º`), val: Array.from({ length: t + 1 }, (_, k) => C + C * i * k / 100), foco: t, leg: `Sobe ${fmt(C * i / 100)} por mês: sempre o mesmo valor.` }] : [];
      if (nv === 1) return nx(`Capital de ${dinheiro(C)} a juros simples de ${i}% ao mês, por ${t} meses. Quanto rende de juros?`, J, { dica: "J = C · i · t.", como, passos: [`Juros de 1 mês: ${i}% de ${fmt(C)} = ${fmt(C * i / 100)}.`, `Em ${t} meses: ${fmt(C * i / 100)} × ${t} = ${dinheiro(J)}.`], vis: linha(C, i, t) }, 0.005);
      if (nv === 2) { if (r.f() < 0.5) return nx(`Capital de ${dinheiro(C)} a juros simples de ${i}% ao mês, por ${t} meses. Qual é o montante?`, C + J, { dica: "Calcule os juros e some ao capital.", como, passos: [`J = ${fmt(C)} × ${fmt(i / 100)} × ${t} = ${fmt(J)}.`, `M = ${fmt(C)} + ${fmt(J)} = ${dinheiro(C + J)}.`], vis: linha(C, i, t) }, 0.005);
        const ia = r.pick([12, 18, 24, 36, 6]), tm = r.pick([3, 4, 6, 8, 10, 18]), Jm = C * ia / 1200 * tm;
        return nx(`Capital de ${dinheiro(C)} a juros simples de ${ia}% ao ano, por ${tm} meses. Quanto rende de juros?`, Jm, { dica: "Taxa ao ano e tempo em meses: converta a taxa para o mês (÷ 12).", como, passos: [`${ia}% ao ano ÷ 12 = ${fmt(ia / 12)}% ao mês.`, `J = ${fmt(C)} × ${fmt(ia / 1200, 4)} × ${tm} = ${dinheiro(Jm)}.`], vis: [] }, 0.005); }
      const k = r.int(0, 2);
      if (k === 0) return nx(`${dinheiro(C)} aplicados a juros simples de ${i}% ao mês renderam ${dinheiro(J)}. Por quantos meses?`, t, { dica: "Juros de um mês, e quantos meses cabem nos juros totais.", como, passos: [`Juros por mês: ${fmt(C)} × ${fmt(i / 100)} = ${fmt(C * i / 100)}.`, `${fmt(J)} ÷ ${fmt(C * i / 100)} = ${t} meses.`], vis: [] });
      if (k === 1) { const ii = r.pick([2, 4, 5, 8, 10, 2.5, 1.25]); return nx(`A juros simples de ${fmt(ii)}% ao mês, em quantos meses um capital dobra?`, 100 / ii, { dica: "Dobrar = render 100% de juros.", como, passos: [`Dobrar: J = C, ou seja, 100% do capital.`, `Por mês rende ${fmt(ii)}%: 100 ÷ ${fmt(ii)} = ${fmt(100 / ii)} meses.`], vis: [] }, 1e-9); }
      const M = C + J; return nx(`Um capital aplicado a juros simples de ${i}% ao mês gerou montante de ${dinheiro(M)} em ${t} meses. Qual era o capital?`, C, { dica: `M = C · (1 + i · t): o capital cresceu ${i * t}%.`, como, passos: [`Em ${t} meses rende ${i} × ${t} = ${i * t}%: M = C × ${fmt(1 + i * t / 100)}.`, `C = ${fmt(M)} ÷ ${fmt(1 + i * t / 100)} = ${dinheiro(C)}.`, `Errado: tirar ${i * t}% de ${fmt(M)}.`], vis: [] }, 0.005);
    }),
    /* ================= Razão, escalas e gráficos ================= */
    esEscala: comNiveis((r, h, nv) => {
      const como = ["Escala 1 : N quer dizer que 1 cm no desenho vale N cm na realidade.", "Desenho → real: multiplique por N. Real → desenho: divida por N. Converta as unidades no fim (100 cm = 1 m; 100.000 cm = 1 km).", "Área não segue a escala direto: cada lado é multiplicado por N, então a área é multiplicada por N²."];
      const tabE = N => ({ t: "tabela", cab: ["desenho", "real"], lin: [["1 cm", `${fmt(N)} cm`], ["", `${fmt(N / 100)} m`]].concat(N >= 100000 ? [["", `${fmt(N / 100000)} km`]] : []), foco: -1, leg: `Escala 1 : ${fmt(N)}.` });
      if (nv === 1) { if (r.f() < 0.5) { const N = r.pick([100000, 200000, 500000, 1000000, 250000]), cm = r.int(2, 18), km = cm * N / 100000;
          return nx(`Num mapa de escala 1 : ${fmt(N)}, dois pontos estão a ${cm} cm. Qual é a distância real, em km?`, km, { dica: `1 cm no mapa = ${fmt(N / 100000)} km.`, como, passos: [`1 cm = ${fmt(N)} cm = ${fmt(N / 100000)} km.`, `${cm} × ${fmt(N / 100000)} = ${fmt(km)} km.`], vis: [tabE(N)] }, 1e-9); }
        const N = r.pick([50, 100, 200, 25]), cm = r.int(2, 20), m = cm * N / 100;
        return nx(`Na planta de uma casa, na escala 1 : ${N}, uma parede mede ${cm} cm. Quanto ela mede de verdade, em metros?`, m, { dica: `1 cm na planta = ${N} cm = ${fmt(N / 100)} m.`, como, passos: [`${cm} × ${N} = ${fmt(cm * N)} cm.`, `${fmt(cm * N)} cm = ${fmt(m)} m.`], vis: [tabE(N)] }, 1e-9); }
      if (nv === 2) { if (r.f() < 0.5) { const N = r.pick([1000, 2000, 5000, 10000, 25000, 50000, 100000, 200000, 500000]), cm = r.int(2, 18), km = cm * N / 100000;
          return nx(`Numa escala 1 : ${fmt(N)}, uma distância real de ${fmt(km, 5)} km aparece com quantos cm no mapa?`, cm, { dica: "Passe a distância real para cm e divida por " + fmt(N) + ".", como, passos: [`${fmt(km, 5)} km = ${fmt(cm * N)} cm.`, `${fmt(cm * N)} ÷ ${fmt(N)} = ${cm} cm.`], vis: [tabE(N)] }, 1e-9); }
        const cm = r.pick([2, 3, 4, 5, 8]), N = r.pick([50000, 100000, 200000, 250000, 500000, 1000000]), km = cm * N / 100000, certa = `1 : ${fmt(N)}`, errs = [`1 : ${fmt(N / 100)}`, `1 : ${fmt(N * 10)}`, `1 : ${fmt(km)}`, `1 : ${fmt(N * cm)}`].filter(x => x !== certa);
        return ax(r, `Num mapa, ${cm} cm representam ${fmt(km)} km reais. Qual é a escala do mapa?`, certa, errs, { dica: "Deixe as duas medidas em centímetros e veja quanto vale 1 cm.", como, passos: [`${fmt(km)} km = ${fmt(km * 100000)} cm.`, `${fmt(km * 100000)} ÷ ${cm} = ${fmt(N)}: cada 1 cm vale ${fmt(N)} cm.`, `Escala ${certa}.`], porque: { [`1 : ${fmt(km)}`]: "Misturou unidades: os dois lados da escala precisam estar em cm.", [`1 : ${fmt(N * cm)}`]: `Multiplicou por ${cm} em vez de dividir: é quanto vale 1 cm.`, [`1 : ${fmt(N / 100)}`]: "Converteu km para metros, não para centímetros." }, vis: [] }); }
      if (r.f() < 0.5) { const N = r.pick([50, 100, 200]), a = r.int(3, 12), b = r.int(2, 10), A = a * N / 100 * (b * N / 100);
        return nx(`Na planta de um apartamento (escala 1 : ${N}), uma sala é um retângulo de ${a} cm por ${b} cm. Qual é a área real da sala, em m²?`, A, { dica: "Converta cada lado para metros e só depois multiplique.", como, passos: [`Lados reais: ${a} × ${N} = ${fmt(a * N)} cm = ${fmt(a * N / 100)} m; ${b} × ${N} = ${fmt(b * N)} cm = ${fmt(b * N / 100)} m.`, `Área: ${fmt(a * N / 100)} × ${fmt(b * N / 100)} = ${fmt(A)} m².`, `Errado: ${a * b} cm² × ${N} (a área se multiplica por ${N}², não por ${N}).`], vis: [{ t: "ret", w: a, h: b, rw: `${fmt(a * N / 100)} m`, rh: `${fmt(b * N / 100)} m` }] }, 1e-9); }
      const k = r.pick([2, 3, 4, 5, 10]), Am = r.int(2, 12) * 5, certa = Am * k * k, errs = [Am * k, Am * 2 * k, Am * k * k * k, Am + k * k].filter(x => x !== certa);
      return ax(r, `Uma maquete de um parque foi refeita numa escala ${k} vezes maior (cada medida foi multiplicada por ${k}). Se o lago tinha ${Am} cm² na maquete antiga, quantos cm² tem na nova?`, String(certa), errs.map(String), { dica: `Comprimentos × ${k}; área × ${k}² = × ${k * k}.`, como, passos: [`Área = comprimento × largura: cada um foi multiplicado por ${k}.`, `${Am} × ${k} × ${k} = ${fmt(certa)} cm².`], porque: { [String(Am * k)]: `Só multiplicou por ${k}: a área se multiplica por ${k}².`, [String(Am * k * k * k)]: `${k}³ vale para volume, não para área.` }, vis: [{ t: "ret", w: k, h: k, dentro: `${k * k} quadradinhos` }] });
    }),
    esGrafico: comNiveis((r, h, nv) => {
      const como = ["Leia o título, os eixos e as unidades antes de olhar os números.", "Diferença entre dois meses: subtraia (maior − menor). Total: some. Média: total ÷ quantidade.", "Maior aumento absoluto (em unidades) não é o mesmo que maior aumento percentual: o percentual depende de onde partiu."];
      const n = nv === 1 ? 4 : 5, M = MESES.slice(0, n), v = M.map(() => r.int(6, 40) * 5), tab = M.map((m, i) => `${m}: ${v[i]}`).join(" · "), mx = Math.max(...v), col = (foco, leg) => ({ t: "colunas", rot: M, val: v, foco, leg: leg || "Vendas por mês (unidades)." });
      if (nv === 1) { if (r.f() < 0.5 && v.filter(x => x === mx).length === 1) return ax(r, `Vendas de um produto (unidades) — ${tab}. Em que mês houve mais vendas?`, MESES[v.indexOf(mx)], M, { dica: "Procure a coluna mais alta.", como, passos: [`Maior valor: ${mx}, em ${MESES[v.indexOf(mx)]}.`], porque: Object.fromEntries(M.filter((_, i) => v[i] !== mx).map((m, i) => [m, `${m}: ${v[M.indexOf(m)]}, menos que ${mx}.`])), vis: [col(v.indexOf(mx))] });
        return nx(`Vendas de um produto (unidades) — ${tab}. Quantas unidades foram vendidas de ${M[0]} a ${M[2]}?`, v[0] + v[1] + v[2], { dica: "Some os três primeiros meses.", como, passos: [`${v[0]} + ${v[1]} + ${v[2]} = ${v[0] + v[1] + v[2]}.`], vis: [col(-1)] }); }
      if (nv === 2) { if (r.f() < 0.5) { const i = r.int(1, 4); return nx(`Vendas de um produto (unidades) — ${tab}. Quantas unidades a mais (ou a menos, com −) foram vendidas em ${M[i]} em relação a ${M[i - 1]}?`, v[i] - v[i - 1], { dica: `${M[i]} − ${M[i - 1]}.`, como, passos: [`${v[i]} − ${v[i - 1]} = ${fmt(v[i] - v[i - 1])}.`, v[i] < v[i - 1] ? "Negativo: as vendas caíram." : "Positivo: as vendas subiram."], vis: [col(i)] }); }
        const s = v.reduce((a, b) => a + b, 0); return nx(`Vendas de um produto (unidades) — ${tab}. Qual foi a média mensal de vendas nesses ${n} meses?`, s / n, { dica: "Some tudo e divida pelo número de meses.", como, passos: [`Total: ${v.join(" + ")} = ${s}.`, `${s} ÷ ${n} = ${fmt(s / n)}.`], vis: [col(-1, `Média: ${fmt(s / n)} por mês.`)] }, 1e-9); }
      const ab = v.slice(1).map((x, i) => x - v[i]), pc = v.slice(1).map((x, i) => (x - v[i]) / v[i]), iA = ab.indexOf(Math.max(...ab)), iP = pc.indexOf(Math.max(...pc));
      if (iA === iP || Math.max(...ab) <= 0 || ab.filter(x => x === ab[iA]).length > 1 || pc.filter(x => Math.abs(x - pc[iP]) < 1e-9).length > 1) return G.esGrafico(r, h, nv);
      const O = M.slice(1).map((m, i) => `De ${M[i]} para ${m}`);
      return ax(r, `Vendas de um produto (unidades) — ${tab}. Em qual passagem de um mês para o seguinte houve o maior aumento PERCENTUAL?`, O[iP], O, { dica: "Calcule (novo − antigo) ÷ antigo para cada passagem; não basta a maior diferença.", como, passos: M.slice(1).map((m, i) => `${M[i]} → ${m}: ${ab[i] >= 0 ? "+" : "−"}${Math.abs(ab[i])} ÷ ${v[i]} = ${fmt(r2(pc[i] * 100))}%.`).concat([`Maior percentual: ${O[iP].toLowerCase()} (o maior aumento absoluto foi ${O[iA].toLowerCase()}).`]),
        porque: { [O[iA]]: `Teve o maior aumento em unidades (+${ab[iA]}), mas partiu de um valor maior: ${fmt(r2(pc[iA] * 100))}%.` }, vis: [col(iP + 1)] });
    }),
    esVariacao: comNiveis((r, h, nv) => {
      const como = ["Variação absoluta: novo − antigo (na unidade do dado).", "Variação percentual: (novo − antigo) ÷ antigo × 100%.", "Para comparar crescimentos de grupos de tamanhos diferentes, use o percentual, não a diferença."];
      const a = r.int(4, 40) * 25, p = nv === 1 ? r.pick([-20, -10, 10, 20, 50, -50]) : r.pick([-20, -10, 10, 20, 25, 40, 50, -25, 15, -15, 8]), b = a * (1 + p / 100), y = r.int(2015, 2022);
      if (!Number.isInteger(b)) return G.esVariacao(r, h, nv);
      const col = [{ t: "colunas", rot: [String(y), String(y + 1)], val: [a, b], foco: 1 }];
      if (nv === 1) return nx(`Uma tabela mostra ${fmt(a)} matrículas em ${y} e ${fmt(b)} em ${y + 1}. Qual foi a variação absoluta (use − se caiu)?`, b - a, { dica: "Novo − antigo.", como, passos: [`${fmt(b)} − ${fmt(a)} = ${fmt(b - a)}.`], vis: col }, 1e-9);
      if (nv === 2) { if (!Number.isInteger(b * 100)) return G.esVariacao(r, h, nv); return nx(`Uma tabela mostra ${fmt(a)} matrículas em ${y} e ${fmt(b)} em ${y + 1}. Qual foi a variação percentual? (use − se caiu)`, p, { dica: "Diferença ÷ valor do ano anterior.", como, passos: [`Diferença: ${fmt(b - a)}.`, `${fmt(b - a)} ÷ ${fmt(a)} = ${fmt(p / 100)} → ${p}%.`], vis: col }, 1e-6); }
      const A = [r.int(4, 20) * 100, 0], Bc = [r.int(30, 90) * 100, 0], pa = r.pick([20, 25, 30, 40, 50]), pb = r.pick([5, 8, 10, 12, 15]); A[1] = A[0] * (1 + pa / 100); Bc[1] = Bc[0] * (1 + pb / 100);
      if (Bc[1] - Bc[0] <= A[1] - A[0]) return G.esVariacao(r, h, nv);
      const tr = r.f() < 0.5, nP = tr ? "B" : "A", nG = tr ? "A" : "B", L = tr ? [Bc, A] : [A, Bc], pL = tr ? [pb, pa] : [pa, pb];
      const O = [`A cidade ${nP}`, `A cidade ${nG}`, "As duas cresceram igual", "Não dá para comparar"];
      return ax(r, `De ${y} para ${y + 1}, a cidade A passou de ${fmt(L[0][0])} para ${fmt(L[0][1])} habitantes, e a cidade B, de ${fmt(L[1][0])} para ${fmt(L[1][1])}. Qual teve o maior crescimento percentual?`, O[0], O, { dica: "Compare os percentuais, não as diferenças.", como, passos: [`A: +${fmt(L[0][1] - L[0][0])} ÷ ${fmt(L[0][0])} = ${pL[0]}%.`, `B: +${fmt(L[1][1] - L[1][0])} ÷ ${fmt(L[1][0])} = ${pL[1]}%.`, `${nG} ganhou mais habitantes (${fmt(Bc[1] - Bc[0])}), mas ${nP} cresceu mais em proporção.`], porque: { [O[1]]: `${nG} teve a maior diferença absoluta, mas sobre uma base muito maior.`, [O[3]]: "Dá: a porcentagem serve justamente para comparar tamanhos diferentes." }, vis: [{ t: "colunas", rot: ["A", "B"], val: pL, foco: tr ? 1 : 0, leg: "Crescimento percentual." }] });
    }),
    /* ================= Equações do 1º grau ================= */
    eqIsolar: comNiveis((r, h, nv) => {
      const como = ["Equação é uma balança em equilíbrio: o que fizer de um lado, faça do outro.", "Para isolar o x: desfaça as operações na ordem inversa (primeiro o que soma ou subtrai, depois o que multiplica ou divide).", "Termo que muda de lado troca de operação: + vira −, × vira ÷. No fim, substitua o x para conferir."];
      const sg = (b) => `${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
      if (nv === 1) { const x = r.int(1, 15), a = r.int(2, 9), b = r.int(1, 20), c = a * x + b;
        return nx(`${a}x + ${b} = ${c}. Quanto vale x?`, x, { dica: `Primeiro tire o ${b} dos dois lados; depois divida por ${a}.`, como, passos: [`${a}x = ${c} − ${b} = ${c - b}.`, `x = ${c - b} ÷ ${a} = ${x}.`, `Confere: ${a} × ${x} + ${b} = ${c}.`], vis: [] }); }
      if (nv === 2) { const x = r.nz(-12, 15), a = r.nz(2, 9), b = r.int(-20, 20);
        if (r.f() < 0.5) { const c = r.int(1, a - 1) || 1, d = (a - c) * x + b; if (a === c) return G.eqIsolar(r, h, nv);
          return nx(`${a}x ${sg(b)} = ${c === 1 ? "" : c}x ${sg(d)}. Quanto vale x?`, x, { dica: "Letras de um lado, números do outro.", como, passos: [`${a}x − ${c === 1 ? "" : c}x = ${fmt(d)} − ${par(b)}.`, ...(a - c === 1 ? [`x = ${fmt(d - b)}.`] : [`${a - c}x = ${fmt(d - b)}.`, `x = ${fmt(d - b)} ÷ ${a - c} = ${fmt(x)}.`])], vis: [] }); }
        const m = r.int(2, 5), c = a * (x - m); return nx(`${a}(x − ${m}) = ${fmt(c)}. Quanto vale x?`, x, { dica: `Divida os dois lados por ${a} (ou aplique a distributiva).`, como, passos: [`x − ${m} = ${fmt(c)} ÷ ${a} = ${fmt(c / a)}.`, `x = ${fmt(c / a)} + ${m} = ${fmt(x)}.`], vis: [] }); }
      if (r.f() < 0.5) { const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 4], [5, 10]]), m = mmc(p, q), x = m * r.int(1, 8), s = x / p + x / q;
        return nx(`x/${p} + x/${q} = ${fmt(s)}. Quanto vale x?`, x, { dica: `Multiplique tudo pelo MMC(${p}, ${q}) = ${m} para sumir com as frações.`, como, passos: [`× ${m}: ${m / p === 1 ? "" : m / p}x + ${m / q === 1 ? "" : m / q}x = ${fmt(s * m)}.`, `${m / p + m / q}x = ${fmt(s * m)}.`, `x = ${fmt(s * m)} ÷ ${m / p + m / q} = ${x}.`], vis: [] }); }
      const x = r.int(-6, 12), a = r.int(2, 7), b = r.int(1, 6), c = r.int(2, 4), d = r.int(1, 6); if (Math.abs(a - c) < 2) return G.eqIsolar(r, h, nv); const R = a * (x - b) - c * (x + d);
      return nx(`${a}(x − ${b}) − ${c}(x + ${d}) = ${fmt(R)}. Quanto vale x?`, x, { dica: "Distributiva com cuidado no sinal: o − na frente do parêntese troca os sinais de dentro.", como, passos: [`${a}x − ${a * b} − ${c}x − ${c * d} = ${fmt(R)}.`, `${a - c}x − ${a * b + c * d} = ${fmt(R)} → ${a - c}x = ${fmt(R + a * b + c * d)}.`, `x = ${fmt(R + a * b + c * d)} ÷ ${a - c} = ${fmt(x)}.`, `Erro comum: −${c}(x + ${d}) virar −${c}x + ${c * d}.`], vis: [] });
    }),
    eqTraduzir: comNiveis((r, h, nv) => {
      const como = ["Chame de x o que a pergunta quer e escreva cada frase em símbolos: \"o dobro\" = 2x, \"a metade\" = x/2, \"três a mais\" = x + 3.", "Monte uma equação só, resolva e responda o que foi perguntado (às vezes é o outro valor).", "Confira com a história: o resultado faz sentido?"];
      if (nv === 1) { if (r.f() < 0.5) { const x = r.int(3, 40), b = r.int(2, 30), t = r.pick([["dobro", 2], ["triplo", 3]]); return nx(`O ${t[0]} de um número, mais ${b}, é igual a ${t[1] * x + b}. Qual é o número?`, x, { dica: `${t[0][0].toUpperCase() + t[0].slice(1)} = ${t[1]}x.`, como, passos: [`${t[1]}x + ${b} = ${t[1] * x + b}.`, `${t[1]}x = ${t[1] * x}.`, `x = ${x}.`], vis: [] }); }
        const a = r.int(8, 20), d = r.int(2, 9); return nx(`Pedro tem ${d} anos a mais que Ana. Juntos, somam ${2 * a + d} anos. Quantos anos tem Ana?`, a, { dica: "Ana = x; Pedro = x + " + d + ".", como, passos: [`x + (x + ${d}) = ${2 * a + d}.`, `2x = ${2 * a}.`, `x = ${a} (Pedro tem ${a + d}).`], vis: [] }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const f = r.int(4, 8), u = r.pick([2, 2.5, 3, 3.5]), km = r.int(3, 25), t = f + u * km; return nx(`Um táxi cobra R$ ${f} fixos mais ${dinheiro(u)} por km. Uma corrida custou ${dinheiro(t)}. Quantos km foram rodados?`, km, { dica: "Tire a parte fixa e divida pelo preço do km.", como, passos: [`${f} + ${fmt(u)}x = ${fmt(t)}.`, `${fmt(u)}x = ${fmt(t - f)}.`, `x = ${km} km.`], vis: [] }); }
        if (k === 1) { const x = r.int(2, 30) * 2; return nx(`Um número somado com a sua metade dá ${x * 1.5}. Qual é o número?`, x, { dica: "x + x/2: é uma vez e meia o número.", como, passos: [`x + x/2 = ${x * 1.5}.`, `3x/2 = ${x * 1.5} → 3x = ${x * 3}.`, `x = ${x}.`], vis: [] }); }
        const n = r.pick([3, 3, 4]), x = r.int(5, 60), S = n * x + n * (n - 1) / 2; return nx(`A soma de ${n} números inteiros consecutivos é ${S}. Qual é o maior deles?`, x + n - 1, { dica: `Chame o menor de x: x, x + 1${n === 4 ? ", x + 2, x + 3" : ", x + 2"}.`, como, passos: [`${n}x + ${n * (n - 1) / 2} = ${S}.`, `${n}x = ${S - n * (n - 1) / 2} → x = ${x}.`, `Números: ${Array.from({ length: n }, (_, i) => x + i).join(", ")}. O maior: ${x + n - 1}.`], vis: [] }); }
      const k = r.int(0, 2);
      if (k === 0) { const fA = r.pick([20, 30, 40, 50]), uA = r.pick([0.5, 0.6, 0.8, 1]), fB = fA + r.pick([10, 15, 20, 30]), uB = r.pick([0.1, 0.2, 0.25, 0.3]), x = (fB - fA) / (uA - uB); if (!Number.isInteger(x) || uB >= uA) return G.eqTraduzir(r, h, nv);
        return nx(`Plano A: R$ ${fA} por mês mais ${dinheiro(uA)} por minuto. Plano B: R$ ${fB} por mês mais ${dinheiro(uB)} por minuto. Com quantos minutos por mês os dois planos custam o mesmo?`, x, { dica: "Iguale os dois custos: A(x) = B(x).", como, passos: [`${fA} + ${fmt(uA)}x = ${fB} + ${fmt(uB)}x.`, `${fmt(r2(uA - uB))}x = ${fB - fA}.`, `x = ${fB - fA} ÷ ${fmt(r2(uA - uB))} = ${x} minutos. Acima disso, o B compensa.`], vis: [{ t: "grafico", fns: [{ tipo: "afim", a: uA, b: fA, cor: "a" }, { tipo: "afim", a: uB, b: fB, cor: "b" }], xmin: 0, xmax: x * 2, ymin: 0, ymax: (fA + uA * x * 2) * 1.1, ex: "min", ey: "R$", pts: [{ x, y: fA + uA * x, rot: `${x} min` }], leg: "Uma reta para cada plano: onde elas se cruzam, os dois custam o mesmo." }] }); }
        if (k === 1) { const f = r.int(25, 40), s = r.int(3, 12), k2 = r.int(2, 3), d = (f - k2 * s) / (k2 - 1); if (!Number.isInteger(d) || d <= 0) return G.eqTraduzir(r, h, nv);
        return nx(`Um pai tem ${f} anos e o filho, ${s}. Daqui a quantos anos a idade do pai será o ${k2 === 2 ? "dobro" : "triplo"} da do filho?`, d, { dica: "Daqui a x anos os DOIS terão x anos a mais.", como, passos: [`${f} + x = ${k2}(${s} + x).`, `${f} + x = ${k2 * s} + ${k2}x → ${f - k2 * s} = ${k2 - 1}x.`, `x = ${d}. (Pai ${f + d}, filho ${s + d}.)`], vis: [] }); }
      const [p, q] = r.pick([[[1, 3], [1, 4]], [[1, 2], [1, 3]], [[1, 4], [1, 5]], [[2, 5], [1, 4]], [[1, 3], [1, 6]]]), m = mmc(p[1], q[1]), resto = m - p[0] * m / p[1] - q[0] * m / q[1], u = r.int(2, 20) * 100, T = m * u, R = resto * u;
      return nx(`Uma herança foi dividida assim: ${p[0]}/${p[1]} para o filho mais velho, ${q[0]}/${q[1]} para o do meio e os R$ ${fmt(R)} restantes para o caçula. Qual era o valor total da herança, em reais?`, T, { dica: "Some as frações; o que sobra corresponde aos R$ do caçula.", como, passos: [`${p[0]}/${p[1]} + ${q[0]}/${q[1]} = ${fracStr(m - resto, m)}.`, `Sobra ${fracStr(resto, m)} da herança = R$ ${fmt(R)}.`, `Total: ${fmt(R)} ÷ ${fracStr(resto, m)} = ${fmt(T)}.`], vis: [{ t: "barras", fr: [[p[0] * m / p[1], m, "mais velho"], [q[0] * m / q[1], m, "do meio", "b"], [resto, m, `caçula: R$ ${fmt(R)}`]] }] });
    }),
    eqSistema: comNiveis((r, h, nv) => {
      const como = ["Duas incógnitas pedem duas equações. Escreva uma para cada informação.", "Adição: some ou subtraia as equações para sumir com uma letra. Substituição: isole uma letra numa equação e troque na outra.", "No gráfico, cada equação é uma reta; a solução é o ponto onde elas se cruzam."];
      const retas = (a1, b1, c1, a2, b2, c2, x, y, ex, ey) => ({ t: "grafico", fns: [{ tipo: "afim", a: -a1 / b1, b: c1 / b1, cor: "a" }, { tipo: "afim", a: -a2 / b2, b: c2 / b2, cor: "b" }], xmin: Math.min(0, x) - 2, xmax: Math.max(x, y, 6) + 4, ex, ey, pts: [{ x, y, rot: `(${fmt(x)}, ${fmt(y)})` }], leg: "Cada equação é uma reta; a solução é onde elas se cruzam." });
      if (nv === 1) { const x = r.int(1, 15), y = r.int(1, 15); if (x === y) return G.eqSistema(r, h, nv); const S = x + y, D = x - y, pedeX = r.f() < 0.5;
        return nx(`x + y = ${S} e x − y = ${D}. Quanto vale ${pedeX ? "x" : "y"}?`, pedeX ? x : y, { dica: "Some as duas equações: o y some.", como, passos: [`(x + y) + (x − y) = ${S} + ${par(D)} → 2x = ${S + D} → x = ${x}.`, `y = ${S} − ${x} = ${y}.`], vis: [retas(1, 1, S, 1, -1, D, x, y)] }); }
      if (nv === 2) { if (r.f() < 0.5) { const c = r.int(3, 20), g = r.int(3, 25), cab = c + g, pes = 4 * c + 2 * g, pedeC = r.f() < 0.5;
          return nx(`Num sítio há galinhas e coelhos: ${cab} cabeças e ${pes} pés. ${pedeC ? "Quantos coelhos" : "Quantas galinhas"} há?`, pedeC ? c : g, { dica: "Cabeças: g + c. Pés: 2g + 4c.", como, passos: [`g + c = ${cab} e 2g + 4c = ${pes}.`, `Multiplique a 1ª por 2 e subtraia: 2c = ${pes - 2 * cab} → c = ${c}.`, `g = ${cab} − ${c} = ${g}.`, `Truque: se todos fossem galinhas seriam ${2 * cab} pés; cada coelho acrescenta 2.`], vis: [] }); }
        const a = r.int(2, 8), b = r.int(3, 12), p = r.int(2, 6), q = r.int(2, 9), n = r.int(1, 4), m = r.int(1, 5); if (p * m === q * n || a === b) return G.eqSistema(r, h, nv); const T1 = p * b + q * a, T2 = n * b + m * a;
        return nx(`${p} cadernos e ${q} canetas custam R$ ${T1}; ${n} caderno${n > 1 ? "s" : ""} e ${m} caneta${m > 1 ? "s" : ""} custam R$ ${T2}. Quanto custa cada caderno, em reais?`, b, { dica: "Multiplique as equações para igualar o número de canetas e subtraia.", como, passos: [`${p}c + ${q}k = ${T1} e ${n === 1 ? "" : n}c + ${m === 1 ? "" : m}k = ${T2}.`, `Multiplique a 1ª por ${m} e a 2ª por ${q}: ${p * m}c + ${q * m}k = ${T1 * m}; ${n * q}c + ${q * m}k = ${T2 * q}.`, `Subtraindo a ${p * m > n * q ? "2ª da 1ª" : "1ª da 2ª"}: ${Math.abs(p * m - n * q)}c = ${Math.abs(T1 * m - T2 * q)} → c = ${b} (caneta: ${a}).`], vis: [] }); }
      if (r.f() < 0.5) { const i = r.int(20, 50), mm = r.int(10, 40), P = r.pick([20, 30, 40, 50]), tot = i * P + mm * P / 2, pedeM = r.f() < 0.5;
        return nx(`Um show vendeu ${i + mm} ingressos e arrecadou R$ ${fmt(tot)}. A inteira custa R$ ${P} e a meia, R$ ${P / 2}. Quantas ${pedeM ? "meias" : "inteiras"} foram vendidas?`, pedeM ? mm : i, { dica: "i + m = total de ingressos; " + P + "i + " + P / 2 + "m = arrecadação.", como, passos: [`i + m = ${i + mm} e ${P}i + ${P / 2}m = ${fmt(tot)}.`, `Se todos fossem meia: ${i + mm} × ${P / 2} = ${fmt((i + mm) * P / 2)}. Sobram ${fmt(tot - (i + mm) * P / 2)}, e cada inteira acrescenta ${P / 2}.`, `i = ${fmt(tot - (i + mm) * P / 2)} ÷ ${P / 2} = ${i}; m = ${mm}.`], vis: [] }); }
      const x = r.int(-4, 8), y = r.int(-4, 8), a1 = r.int(2, 5), b1 = r.nz(-4, 4), a2 = r.int(1, 4), b2 = r.nz(-3, 3); if (a1 * b2 === a2 * b1) return G.eqSistema(r, h, nv); const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      const t = (a, b, c) => `${a === 1 ? "" : a}x ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y = ${fmt(c)}`;
      return nx(`Resolva: ${t(a1, b1, c1)} e ${t(a2, b2, c2)}. Quanto vale x + y?`, x + y, { dica: "Ache x e y (adição ou substituição) e some no fim.", como, passos: [`Multiplique a 1ª por ${par(b2)} e a 2ª por ${par(b1)} e subtraia: o y some.`, `${a1 * b2 - a2 * b1}x = ${fmt(c1 * b2 - c2 * b1)} → x = ${x}.`, `Na 2ª: ${a2} × ${par(x)} ${b2 < 0 ? "−" : "+"} ${Math.abs(b2) === 1 ? "" : Math.abs(b2)}y = ${fmt(c2)} → y = ${y}.`, `x + y = ${x + y}.`], vis: [retas(a1, b1, c1, a2, b2, c2, x, y)] });
    }),
    eqProdNot: comNiveis((r, h, nv) => {
      const como = ["(a + b)² = a² + 2ab + b²: quadrado do 1º, mais duas vezes o 1º vezes o 2º, mais quadrado do 2º.", "(a − b)² = a² − 2ab + b² (o último termo é sempre +). (a + b)(a − b) = a² − b².", "Erro clássico: (a + b)² ≠ a² + b². Falta o termo do meio, 2ab (no desenho, os dois retângulos)."];
      const area = (a, s) => ({ t: "tabela", lin: [["", "x", `${s}${a}`], ["x", "x²", `${s}${a}x`], [`${s}${a}`, `${s}${a}x`, `${a * a}`]], foco: -1, leg: `Quadrado de lado (x ${s === "−" ? "−" : "+"} ${a}): x² + dois retângulos de ${a}x + ${a * a}.` });
      const a = nv === 1 ? r.int(2, 13) : r.int(1, 9), sq = a * a;
      if (nv === 1) { if (r.f() < 0.5) return ax(r, `(x + ${a})${sup(2)} = ?`, `x² + ${2 * a}x + ${sq}`, [`x² + ${sq}`, `x² + ${a}x + ${sq}`, `x² + ${2 * a}x + ${2 * a}`, `2x + ${2 * a}`], { dica: "Quadrado do 1º + 2 · 1º · 2º + quadrado do 2º.", como, passos: [`x² + 2 · x · ${a} + ${a}²`, `= x² + ${2 * a}x + ${sq}.`], porque: { [`x² + ${sq}`]: "Faltou o termo do meio (2 · x · " + a + ")." , [`x² + ${a}x + ${sq}`]: "O termo do meio é 2 · x · " + a + ", não x · " + a + "." }, vis: [area(a, "+")] });
        return ax(r, `(x − ${a})${sup(2)} = ?`, `x² − ${2 * a}x + ${sq}`, [`x² − ${sq}`, `x² + ${2 * a}x − ${sq}`, `x² − ${2 * a}x − ${sq}`, `x² − ${a}x + ${sq}`], { dica: "Igual ao da soma, mas o termo do meio fica negativo.", como, passos: [`x² − 2 · x · ${a} + ${a}²`, `= x² − ${2 * a}x + ${sq}.`], porque: { [`x² − ${sq}`]: "Faltou o termo do meio.", [`x² − ${2 * a}x − ${sq}`]: `(−${a})² = +${sq}: o último termo é sempre positivo.` }, vis: [] }); }
      if (nv === 2) { if (r.f() < 0.4) return ax(r, `(x + ${a})(x − ${a}) = ?`, `x² − ${sq}`, [`x² + ${sq}`, `x² − ${2 * a}x − ${sq}`, `x² + ${2 * a}x − ${sq}`, `2x − ${sq}`], { dica: "Soma vezes diferença: os termos do meio se cancelam.", como, passos: [`x² − ${a}x + ${a}x − ${sq}.`, `= x² − ${sq}.`], porque: { [`x² + ${sq}`]: `+${a} × (−${a}) = −${sq}.` }, vis: [] });
        const k = r.int(2, 5), b = r.int(1, 7), certa = `${k * k}x² + ${2 * k * b}x + ${b * b}`;
        return ax(r, `(${k}x + ${b})${sup(2)} = ?`, certa, [`${k * k}x² + ${b * b}`, `${k}x² + ${2 * k * b}x + ${b * b}`, `${k * k}x² + ${k * b}x + ${b * b}`, `${2 * k}x² + ${2 * k * b}x + ${b * b}`], { dica: `O quadrado do 1º é (${k}x)² = ${k * k}x², não ${k}x².`, como, passos: [`(${k}x)² + 2 · ${k}x · ${b} + ${b}²`, `= ${certa}.`], porque: { [`${k}x² + ${2 * k * b}x + ${b * b}`]: `(${k}x)² = ${k * k}x²: o ${k} também vai ao quadrado.`, [`${k * k}x² + ${b * b}`]: "Faltou o termo do meio." }, vis: [] }); }
      const k = r.int(0, 2);
      if (k === 0) { const m = r.int(2, 12), certa = `(x + ${m})(x − ${m})`; return ax(r, `Fatore: x² − ${m * m}`, certa, [`(x − ${m})²`, `(x + ${m})²`, `(x − ${m * m})(x + 1)`, `x(x − ${m * m})`], { dica: `${m * m} = ${m}²: é diferença de quadrados.`, como, passos: [`x² − ${m}² = (x + ${m})(x − ${m}).`, `Confere: x² − ${m}x + ${m}x − ${m * m}.`], porque: { [`(x − ${m})²`]: `Daria x² − ${2 * m}x + ${m * m}.` }, vis: [] }); }
      if (k === 1) { const m = r.int(2, 9), s = r.f() < 0.5 ? "+" : "−", certa = `(x ${s} ${m})²`; return ax(r, `Fatore: x² ${s} ${2 * m}x + ${m * m}`, certa, [`(x ${s === "+" ? "−" : "+"} ${m})²`, `(x + ${m})(x − ${m})`, `(x ${s} ${2 * m})²`, `(x ${s} ${m * m})²`], { dica: `Trinômio quadrado perfeito: ${m * m} = ${m}² e ${2 * m}x = 2 · x · ${m}.`, como, passos: [`x² = x², ${m * m} = ${m}², e o meio ${s}${2 * m}x = ${s}2 · x · ${m}.`, `Logo: ${certa}.`], porque: { [`(x + ${m})(x − ${m})`]: `Daria x² − ${m * m}, sem termo do meio.` }, vis: [area(m, s)] }); }
      const n = r.pick([101, 51, 99, 49, 102, 98, 1001, 201]), d = r.int(1, 3), A = n + d, B = n - d;
      return nx(`Calcule de cabeça: ${fmt(A)}² − ${fmt(B)}².`, A * A - B * B, { dica: "a² − b² = (a + b)(a − b).", como, passos: [`(${fmt(A)} + ${fmt(B)})(${fmt(A)} − ${fmt(B)}) = ${fmt(A + B)} × ${A - B}.`, `= ${fmt(A * A - B * B)}.`], vis: [] });
    }),
    /* ================= Conjuntos ================= */
    cjSoA: comNiveis((r, h, nv) => {
      const como = ["No diagrama de Venn, comece SEMPRE pelo meio (a interseção) e vá para fora.", "Só A = n(A) − n(A ∩ B). União: n(A ∪ B) = n(A) + n(B) − n(A ∩ B) (a interseção foi contada duas vezes).", "Se faltar um número, chame de x e monte a equação com a fórmula da união."];
      const k = r.int(2, 20), a = k + r.int(3, 30), b = k + r.int(3, 30), venn = { t: "venn", a: a - k, ab: k, b: b - k };
      if (nv === 1) return r.f() < 0.5 ? nx(`n(A) = ${a}, n(B) = ${b} e n(A ∩ B) = ${k}. No diagrama de Venn, quantos elementos ficam só em A?`, a - k, { dica: "Os da interseção também estão em A: tire-os.", como, passos: [`Meio: ${k}.`, `Só A: ${a} − ${k} = ${a - k}.`], vis: [venn] })
        : nx(`n(A) = ${a}, n(B) = ${b} e n(A ∩ B) = ${k}. Quanto é n(A ∪ B)?`, a + b - k, { dica: "Some os dois e tire a interseção (contada duas vezes).", como, passos: [`${a} + ${b} = ${a + b} (o meio entrou duas vezes).`, `${a + b} − ${k} = ${a + b - k}.`, `Pelo diagrama: ${a - k} + ${k} + ${b - k} = ${a + b - k}.`], vis: [venn] });
      if (nv === 2) return r.f() < 0.5 ? nx(`n(A) = ${a}, n(B) = ${b} e n(A ∪ B) = ${a + b - k}. Quanto é n(A ∩ B)?`, k, { dica: "A soma n(A) + n(B) passa da união exatamente pela interseção.", como, passos: [`${a} + ${b} = ${a + b}.`, `${a + b} − ${a + b - k} = ${k}: essa sobra é a interseção.`], vis: [venn] })
        : nx(`n(A ∪ B) = ${a + b - k}, n(A) = ${a} e n(A ∩ B) = ${k}. Quantos elementos ficam só em B?`, b - k, { dica: "União menos tudo o que está em A.", como, passos: [`Tudo de A: ${a} (inclui o meio).`, `Só B = ${a + b - k} − ${a} = ${b - k}.`], vis: [venn] });
      const m = r.pick([2, 3]), B = r.int(8, 30), K = r.int(2, B - 2), A = m * B, U = A + B - K;
      return nx(`O conjunto A tem o ${m === 2 ? "dobro" : "triplo"} de elementos de B, n(A ∩ B) = ${K} e n(A ∪ B) = ${U}. Quantos elementos tem B?`, B, { dica: `Chame n(B) de x: n(A) = ${m}x. Use a fórmula da união.`, como, passos: [`${m}x + x − ${K} = ${U}.`, `${m + 1}x = ${U + K} → x = ${B}.`, `Confere: A = ${A}, B = ${B}: ${A} + ${B} − ${K} = ${U}.`], vis: [{ t: "venn", a: A - K, ab: K, b: B - K }] });
    }),
    cjOper: comNiveis((r, h, nv) => {
      const como = ["∩ (interseção): o que está nos dois. ∪ (união): o que está em pelo menos um, sem repetir.", "A − B: o que está em A e não está em B (a ordem importa: A − B ≠ B − A).", "Com três conjuntos, resolva primeiro o que está entre parênteses."];
      const U9 = [1, 2, 3, 4, 5, 6, 7, 8, 9], s = l => "{" + (l.length ? l.join(", ") : " ") + "}", ord = l => [...new Set(l)].sort((x, y) => x - y);
      const tira = (X, Y) => X.filter(x => !Y.includes(x)), cap = (X, Y) => X.filter(x => Y.includes(x)), uni = (X, Y) => ord(X.concat(Y));
      const opcoes = (certa, cands) => { const v = [...new Set(cands.map(s))].filter(x => x !== s(certa)); let i = 0; while (v.length < 3) { const extra = s(ord(certa.concat([U9[i]]))); if (!v.includes(extra) && extra !== s(certa)) v.push(extra); i++; } return v; };
      const A = ord(r.emb(U9).slice(0, 4)), B = ord(r.emb(U9).slice(0, 4)), I = cap(A, B), Un = uni(A, B), D = tira(A, B), DB = tira(B, A);
      if (nv < 3) { const ops = nv === 1 ? [["A ∩ B", I, "o que está nos dois"], ["A ∪ B", Un, "tudo o que está em pelo menos um, sem repetir"]] : [["A − B", D, "o que está em A e NÃO está em B"], ["B − A", DB, "o que está em B e NÃO está em A"], ["o complementar de A em relação a U = {1, …, 9}", tira(U9, A), "o que falta em A para completar U"]];
        const [nome, certa, def] = r.pick(ops), errs = opcoes(certa, [I, Un, D, DB, A, B]);
        return ax(r, `A = ${s(A)} e B = ${s(B)}. Quanto é ${nome}?`, s(certa), errs, { dica: `${nome[0] === "o" ? "Complementar" : nome}: ${def}.`, como, passos: [`${nome[0] === "o" ? "Complementar" : nome} = ${def}.`, `Resultado: ${s(certa)}.`], porque: Object.fromEntries([[s(I), "Essa é a interseção (A ∩ B)."], [s(Un), "Essa é a união (A ∪ B)."], [s(D), "Essa é A − B."], [s(DB), "Essa é B − A."]].filter(([k]) => k !== s(certa) && errs.includes(k))), vis: [{ t: "venn", a: D.join(" ") || "∅", ab: I.join(" ") || "∅", b: DB.join(" ") || "∅" }] }); }
      if (r.f() < 0.3) { const n = r.int(3, 6), C = ord(r.emb(U9).slice(0, n)), certa = String(2 ** n);
        return ax(r, `Quantos subconjuntos tem o conjunto ${s(C)}?`, certa, [...new Set([String(2 * n), String(n * n), String(2 ** n - 1), String(2 ** (n + 1))])].filter(x => x !== certa), { dica: "Cada elemento entra ou não entra: 2 escolhas por elemento.", como, passos: [`${n} elementos: 2 × 2 × … (${n} vezes) = 2${sup(n)}.`, `2${sup(n)} = ${certa} (contando o vazio e o próprio conjunto).`], porque: { [String(2 ** n - 1)]: "Faltou contar o conjunto vazio (ou o próprio conjunto)." }, vis: [] }); }
      const C = ord(r.emb(U9).slice(0, 4)), k = r.int(0, 1), certa = k === 0 ? cap(A, uni(B, C)) : tira(uni(A, B), C), nome = k === 0 ? "A ∩ (B ∪ C)" : "(A ∪ B) − C";
      const errs = opcoes(certa, k === 0 ? [uni(cap(A, B), C), cap(cap(A, B), C), uni(A, uni(B, C)), cap(A, B)] : [uni(A, tira(B, C)), tira(A, C), uni(A, B), cap(uni(A, B), C)]);
      return ax(r, `A = ${s(A)}, B = ${s(B)} e C = ${s(C)}. Quanto é ${nome}?`, s(certa), errs, { dica: "Resolva primeiro o parêntese.", como, passos: k === 0 ? [`B ∪ C = ${s(uni(B, C))}.`, `A ∩ ${s(uni(B, C))} = ${s(certa)}.`] : [`A ∪ B = ${s(uni(A, B))}.`, `${s(uni(A, B))} − C (tire o que está em C) = ${s(certa)}.`], vis: [] });
    }),
    cjPesquisa: comNiveis((r, h, nv) => {
      const como = ["Desenhe o Venn e preencha do meio para fora: os dois, só um, só o outro, nenhum.", "Gostam de pelo menos um = total − nenhum.", "A soma \"gostam de X\" + \"gostam de Y\" conta o meio duas vezes: o excesso sobre \"pelo menos um\" é exatamente a interseção."];
      const k = r.int(5, 40), a = k + r.int(10, 60), b = k + r.int(10, 60), n = r.int(5, 40), N = a + b - k + n, [X, Y] = r.pick([["futebol", "vôlei"], ["música", "dança"], ["série", "filme"], ["jornal", "revista"], ["café", "chá"]]), venn = { t: "venn", a: a - k, ab: k, b: b - k, fora: n, na: X, nb: Y };
      if (nv === 1) return nx(`Numa pesquisa com ${N} pessoas, ${a} gostam de ${X}, ${b} gostam de ${Y} e ${k} gostam dos dois. Quantas não gostam de nenhum?`, n, { dica: "Ache quantas gostam de pelo menos um e tire do total.", como, passos: [`Meio: ${k}. Só ${X}: ${a - k}; só ${Y}: ${b - k}.`, `Pelo menos um: ${a - k} + ${k} + ${b - k} = ${a + b - k}.`, `Nenhum: ${N} − ${a + b - k} = ${n}.`], vis: [venn] });
      if (nv === 2) return nx(`Numa pesquisa com ${N} pessoas, ${a} gostam de ${X}, ${b} gostam de ${Y} e ${n} não gostam de nenhum dos dois. Quantas gostam dos dois?`, k, { dica: "Pelo menos um = total − nenhum. Compare com a soma dos dois grupos.", como, passos: [`Pelo menos um: ${N} − ${n} = ${N - n}.`, `${a} + ${b} = ${a + b}: passou ${a + b - (N - n)} porque o meio foi contado duas vezes.`, `Os dois: ${k}.`], vis: [venn] });
      if (r.f() < 0.5) { const pa = r.pick([40, 50, 60, 70]), pb = r.pick([30, 40, 50, 60]), pn = r.pick([10, 15, 20, 25]), pk = pa + pb - (100 - pn); if (pk <= 0 || pk >= Math.min(pa, pb)) return G.cjPesquisa(r, h, nv);
        return nx(`Numa escola, ${pa}% dos alunos leem livros de ficção, ${pb}% leem quadrinhos e ${pn}% não leem nenhum dos dois. Qual porcentagem lê os dois?`, pk, { dica: "Trabalhe com 100%: pelo menos um = 100% − nenhum.", como, passos: [`Pelo menos um: 100 − ${pn} = ${100 - pn}%.`, `${pa} + ${pb} = ${pa + pb}%: o excesso é o meio.`, `Os dois: ${pa + pb} − ${100 - pn} = ${pk}%.`], vis: [{ t: "venn", a: `${pa - pk}%`, ab: `${pk}%`, b: `${pb - pk}%`, fora: `${pn}%`, na: "ficção", nb: "quadrinhos" }] }); }
      return nx(`Numa pesquisa com ${N} pessoas, ${a} gostam de ${X}, ${b} gostam de ${Y} e ${n} não gostam de nenhum dos dois. Quantas gostam de APENAS um dos dois?`, a + b - 2 * k, { dica: "Primeiro ache o meio; depois some só X e só Y.", como, passos: [`Pelo menos um: ${N} − ${n} = ${N - n}. Meio: ${a} + ${b} − ${N - n} = ${k}.`, `Só ${X}: ${a - k}; só ${Y}: ${b - k}.`, `Apenas um: ${a - k} + ${b - k} = ${a + b - 2 * k}.`], vis: [venn] });
    }),
    cjSimb: comNiveis((r, h, nv) => {
      const O = ["∈", "∉", "⊂", "⊄"], como = ["Elemento com conjunto: ∈ (pertence) ou ∉ (não pertence).", "Conjunto com conjunto: ⊂ (está contido) ou ⊄ (não está contido). Chaves { } indicam conjunto.", "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ. Irracionais (√2, π) estão em ℝ, mas não em ℚ. O vazio ∅ está contido em qualquer conjunto."];
      const pq = { "∈": "Elemento que está no conjunto: pertence.", "∉": "Elemento que não está no conjunto.", "⊂": "Todo elemento do primeiro está no segundo.", "⊄": "Algum elemento do primeiro não está no segundo." };
      const porque = c => Object.fromEntries(O.filter(o => o !== c).map(o => [o, (o === "∈" || o === "∉") !== (c === "∈" || c === "∉") ? (c === "∈" || c === "∉" ? "Aqui à esquerda está um elemento, não um conjunto: use ∈ ou ∉." : "À esquerda está um conjunto (entre chaves): use ⊂ ou ⊄.") : pq[o] + " Não é o caso."]));
      if (nv === 3) { const B = [["−3", "ℕ", "∉", "Naturais não têm negativos."], ["−3", "ℤ", "∈", "Inteiros incluem os negativos."], ["0", "ℕ", "∈", "O zero é natural."], ["1/2", "ℤ", "∉", "1/2 não é inteiro."], ["1/2", "ℚ", "∈", "É uma fração de inteiros."], ["√2", "ℚ", "∉", "√2 é irracional."], ["√2", "ℝ", "∈", "Todo irracional é real."], ["π", "ℚ", "∉", "π é irracional."], ["√9", "ℕ", "∈", "√9 = 3, que é natural."], ["0,333…", "ℚ", "∈", "Dízima periódica é racional (1/3)."], ["−√4", "ℤ", "∈", "−√4 = −2, inteiro."], ["√5", "ℤ", "∉", "√5 não é inteiro (é irracional)."],
          ["ℕ", "ℤ", "⊂", "Todo natural é inteiro."], ["ℤ", "ℕ", "⊄", "Os negativos não são naturais."], ["ℚ", "ℝ", "⊂", "Todo racional é real."], ["ℝ", "ℚ", "⊄", "Os irracionais ficam fora de ℚ."], ["{0}", "ℕ", "⊂", "{0} é conjunto, e seu único elemento é natural."], ["∅", "ℕ", "⊂", "O vazio está contido em qualquer conjunto."], ["{−1, 2}", "ℕ", "⊄", "−1 não é natural."], ["{√2}", "ℚ", "⊄", "√2 não é racional."], ["{1/2, 3}", "ℚ", "⊂", "Os dois são racionais."], ["ℤ", "ℚ", "⊂", "Todo inteiro é racional (n/1)."], ["{π}", "ℝ", "⊂", "π é real."], ["2,5", "ℤ", "∉", "2,5 não é inteiro."], ["−7", "ℤ", "∈", "Inteiros incluem os negativos."], ["1,5", "ℚ", "∈", "1,5 = 3/2, racional."], ["√16", "ℕ", "∈", "√16 = 4, natural."], ["{−2}", "ℤ", "⊂", "−2 é inteiro."], ["ℕ", "ℚ", "⊂", "Todo natural é racional."], ["{0, π}", "ℚ", "⊄", "π não é racional."]];
        const [x, C, c, ex] = r.pick(B); return ax(r, `${x} __ ${C}`, c, O, { dica: "Primeiro: o da esquerda é elemento ou conjunto? Depois: está lá dentro?", como, passos: [`${/^[{ℕℤℚℝ∅]/.test(x) ? "À esquerda há um conjunto: ⊂ ou ⊄." : "À esquerda há um elemento: ∈ ou ∉."}`, `${ex} Logo: ${x} ${c} ${C}.`], porque: porque(c), vis: [{ t: "conjuntos", leg: "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ; os irracionais ficam em ℝ, fora de ℚ." }] }); }
      const A = r.emb([1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort(), foraL = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => !A.includes(x)), fora = r.pick(foraL), st = "{" + A.join(", ") + "}";
      if (nv === 1) { if (r.f() < 0.5) { const e = r.pick(A); return ax(r, `${e} __ ${st}`, "∈", O, { dica: "É elemento ou conjunto? Está lá dentro?", como, passos: [`${e} é um elemento (sem chaves).`, `${e} aparece em ${st}: ${e} ∈ ${st}.`], porque: porque("∈"), vis: [] }); }
        return ax(r, `${fora} __ ${st}`, "∉", O, { dica: "É elemento ou conjunto? Está lá dentro?", como, passos: [`${fora} é um elemento.`, `${fora} não aparece em ${st}: ∉.`], porque: porque("∉"), vis: [] }); }
      const [p, q] = r.emb(A).slice(0, 2).sort();
      if (r.f() < 0.5) return ax(r, `{${p}, ${q}} __ ${st}`, "⊂", O, { dica: "Com chaves é conjunto: veja se TODOS os elementos estão no outro.", como, passos: [`{${p}, ${q}} é um conjunto.`, `${p} e ${q} estão em ${st}: ⊂.`], porque: porque("⊂"), vis: [] });
      const pf = [p, fora].sort((x, y) => x - y).join(", "); return ax(r, `{${pf}} __ ${st}`, "⊄", O, { dica: "Com chaves é conjunto: basta um elemento de fora para não estar contido.", como, passos: [`{${pf}} é um conjunto.`, `O ${fora} não está em ${st}: ⊄.`], porque: porque("⊄"), vis: [] });
    }),
    /* ================= Equação do 2º grau e inequações ================= */
    q2Bhaskara: comNiveis((r, h, nv) => {
      const como = ["Escreva na forma ax² + bx + c = 0 e anote a, b e c (com os sinais).", "Incompletas resolvem sem Bhaskara: x² − 49 = 0 → x = ±7; x² − 5x = 0 → x(x − 5) = 0 → 0 ou 5.", "Bhaskara: Δ = b² − 4ac e x = (−b ± √Δ) ÷ 2a. Confira trocando o x na equação."];
      if (nv === 1) { const m = r.int(2, 12); if (r.f() < 0.3) { const k = r.pick([2, 3, 4, 5]); return nx(`${k}x² − ${k * m * m} = 0. Qual é a raiz positiva?`, m, { dica: `Divida tudo por ${k} e isole o x².`, como, passos: [`x² = ${k * m * m} ÷ ${k} = ${m * m}.`, `x = ±${m}. Positiva: ${m}.`], vis: [parab(k, 0, -k * m * m, [-m, m])] }); }
        if (r.f() < 0.5) return nx(`x² − ${m * m} = 0. Qual é a raiz positiva?`, m, { dica: "Isole o x² e tire a raiz (lembre do ±).", como, passos: [`x² = ${m * m}.`, `x = ±√${m * m} = ±${m}. Positiva: ${m}.`], vis: [parab(1, 0, -m * m, [-m, m])] });
        return nx(`x² − ${m}x = 0. Qual é a raiz diferente de zero?`, m, { dica: "Coloque o x em evidência.", como, passos: [`x(x − ${m}) = 0.`, `x = 0 ou x − ${m} = 0 → x = ${m}.`], vis: [parab(1, -m, 0, [0, m])] }); }
      if (nv === 2) { const x1 = r.int(-9, 9), x2 = r.int(-9, 9); if (x1 === x2 || x1 * x2 === 0) return G.q2Bhaskara(r, h, nv); const b = -(x1 + x2), c = x1 * x2, D = b * b - 4 * c, mx = r.f() < 0.5;
        return nx(`${eq2(1, b, c)}. Qual é a ${mx ? "maior" : "menor"} raiz?`, mx ? Math.max(x1, x2) : Math.min(x1, x2), { dica: "Calcule Δ = b² − 4ac primeiro.", como, passos: [`a = 1, b = ${b}, c = ${c}.`, `Δ = ${par(b)}² − 4 · 1 · ${par(c)} = ${D}; √Δ = ${Math.sqrt(D)}.`, `x = (${-b} ± ${Math.sqrt(D)}) ÷ 2 → ${Math.min(x1, x2)} e ${Math.max(x1, x2)}.`], vis: [parab(1, b, c, [x1, x2])] }); }
      const a = r.pick([2, 4, 5]), p = r.nz(-9, 9), q = r.nz(-6, 6); if (p % a === 0 || p / a === q) return G.q2Bhaskara(r, h, nv);
      const b = -(p + a * q), c = p * q, D = b * b - 4 * a * c, x1 = p / a, mx = r.f() < 0.5, resp = mx ? Math.max(x1, q) : Math.min(x1, q);
      return nx(`${eq2(a, b, c)}. Qual é a ${mx ? "maior" : "menor"} raiz? (decimal)`, resp, { dica: "a ≠ 1: o denominador da fórmula é 2a.", como, passos: [`a = ${a}, b = ${b}, c = ${c}.`, `Δ = ${b * b} − 4 · ${a} · ${par(c)} = ${D}; √Δ = ${Math.sqrt(D)}.`, `x = (${-b} ± ${Math.sqrt(D)}) ÷ ${2 * a} → ${fmt(Math.min(x1, q))} e ${fmt(Math.max(x1, q))}.`], vis: [parab(a, b, c, [x1, q])] }, 1e-9);
    }),
    q2SomaProd: comNiveis((r, h, nv) => {
      const como = ["Em ax² + bx + c = 0: soma das raízes = −b/a; produto = c/a.", "Com a = 1, procure dois números com soma −b e produto c (soma e produto \"de cabeça\").", "Dadas as raízes r₁ e r₂: x² − Sx + P = 0, com S = r₁ + r₂ e P = r₁ · r₂."];
      const x1 = r.int(-8, 9), x2 = r.int(-8, 9), S = x1 + x2, P = x1 * x2;
      if (nv === 1) { const soma = r.f() < 0.5; return nx(`Na equação ${eq2(1, -S, P)}, qual é ${soma ? "a soma" : "o produto"} das raízes?`, soma ? S : P, { dica: soma ? "Soma = −b/a." : "Produto = c/a.", como, passos: [`a = 1, b = ${-S}, c = ${P}.`, soma ? `Soma = −(${-S})/1 = ${S}.` : `Produto = ${P}/1 = ${P}.`, `(As raízes são ${Math.min(x1, x2)} e ${Math.max(x1, x2)}.)`], vis: [] }); }
      if (nv === 2) { if (r.f() < 0.5) { const a = r.int(1, 12), b = r.int(1, 12); if (a === b) return G.q2SomaProd(r, h, nv);
          return nx(`Dois números positivos têm soma ${a + b} e produto ${a * b}. Qual é o maior deles?`, Math.max(a, b), { dica: "Teste pares de divisores do produto até achar a soma certa.", como, passos: [`Divisores de ${a * b} que somam ${a + b}: ${Math.min(a, b)} e ${Math.max(a, b)}.`, `Ou: são as raízes de x² − ${a + b}x + ${a * b} = 0.`], vis: [] }); }
        const k = r.pick([2, 3, 4, 5]), soma = r.f() < 0.5; return nx(`Na equação ${eq2(k, -k * S, k * P)}, qual é ${soma ? "a soma" : "o produto"} das raízes?`, soma ? S : P, { dica: `Não esqueça de dividir por a = ${k}.`, como, passos: [`a = ${k}, b = ${-k * S}, c = ${k * P}.`, soma ? `Soma = −b/a = ${k * S}/${k} = ${S}.` : `Produto = c/a = ${k * P}/${k} = ${P}.`], vis: [] }); }
      if (r.f() < 0.5) { if (x1 === x2) return G.q2SomaProd(r, h, nv); const certa = eq2(1, -S, P), errs = [eq2(1, S, P), eq2(1, -S, -P), eq2(1, S, -P), eq2(1, -P, S)].filter((x, i, l) => x !== certa && l.indexOf(x) === i);
        if (errs.length < 3) return G.q2SomaProd(r, h, nv);
        return ax(r, `Qual equação tem raízes ${x1} e ${x2}?`, certa, errs, { dica: "x² − (soma)x + (produto) = 0. Atenção ao sinal do termo em x.", como, passos: [`S = ${x1} + ${par(x2)} = ${S}; P = ${x1} · ${par(x2)} = ${P}.`, `x² − ${par(S)}x + ${par(P)} = 0 → ${certa}.`], porque: { [eq2(1, S, P)]: `O termo em x é −S: aqui ficou +S (as raízes seriam ${-x1} e ${-x2}).` }, vis: [parab(1, -S, P, [x1, x2])] }); }
      if (P === 0) return G.q2SomaProd(r, h, nv);
      return nx(`As raízes de ${eq2(1, -S, P)} são r₁ e r₂. Quanto vale 1/r₁ + 1/r₂? (decimal)`, S / P, { dica: "1/r₁ + 1/r₂ = (r₁ + r₂)/(r₁ · r₂) = S/P. Não precisa achar as raízes.", como, passos: [`S = ${S}; P = ${P}.`, `1/r₁ + 1/r₂ = S/P = ${S}/${par(P)} = ${fmt(S / P, 4)}.`], vis: [] }, 1e-3);
    }),
    q2Delta: comNiveis((r, h, nv) => {
      const como = ["Δ = b² − 4ac decide quantas raízes reais a equação tem.", "Δ > 0: duas raízes diferentes (a parábola corta o eixo x em dois pontos). Δ = 0: uma raiz (encosta). Δ < 0: nenhuma (não toca).", "Cuidado com o sinal: −4ac com c negativo vira soma."];
      const O = ["Duas raízes reais diferentes", "Uma raiz real (duas iguais)", "Nenhuma raiz real", "Duas raízes reais opostas (x e −x)"];
      const a = r.nz(-3, 4), b = r.nz(-8, 8), c = r.nz(-9, 9), D = b * b - 4 * a * c, k = D > 0 ? 0 : D === 0 ? 1 : 2;
      if (nv === 1) return nx(`Calcule o Δ da equação ${eq2(a, b, c)}.`, D, { dica: "Δ = b² − 4ac.", como, passos: [`a = ${a}, b = ${b}, c = ${c}.`, `b² = ${b * b}; 4ac = 4 · ${par(a)} · ${par(c)} = ${4 * a * c}.`, `Δ = ${b * b} − ${par(4 * a * c)} = ${D}.`], vis: [] });
      if (nv === 2) { if (r.f() < 0.25) { const m = r.int(1, 6), s = m % 2 ? -1 : 1; return ax(r, `${eq2(1, 2 * m * s, m * m)}. Quantas raízes reais?`, O[1], O, { dica: "Calcule Δ.", como, passos: [`Δ = ${4 * m * m} − 4 · 1 · ${m * m} = 0.`, "Δ = 0: uma raiz (duas iguais)."], porque: { [O[3]]: "Raízes opostas só quando b = 0." }, vis: [parab(1, 2 * m * s, m * m, [-m * s])] }); }
        const raizes = k === 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : k === 1 ? [-b / (2 * a)] : [];
        return ax(r, `${eq2(a, b, c)}. Quantas raízes reais?`, O[k], O, { dica: "Calcule Δ e olhe o sinal.", como, passos: [`Δ = ${par(b)}² − 4 · ${par(a)} · ${par(c)} = ${b * b} − ${par(4 * a * c)} = ${D}.`, ["Δ > 0: duas raízes diferentes.", "Δ = 0: uma raiz.", "Δ < 0: nenhuma raiz real."][k]], porque: { [O[3]]: "Raízes opostas só quando b = 0 (aqui b ≠ 0)." }, vis: [parab(a, b, c, raizes)] }); }
      const t = r.int(0, 2), m = r.int(1, 12);
      if (t === 2) return nx(`Para qual valor positivo de k a equação x² + kx + ${m * m} = 0 tem uma única raiz real?`, 2 * m, { dica: "Uma única raiz: Δ = 0.", como, passos: [`Δ = k² − 4 · ${m * m} = 0.`, `k² = ${4 * m * m} → k = ${2 * m} (positivo).`, `Confere: x² + ${2 * m}x + ${m * m} = (x + ${m})².`], vis: [parab(1, 2 * m, m * m, [-m])] });
      if (t === 0) return nx(`Para que valor de k a equação x² − ${2 * m}x + k = 0 tem uma única raiz real?`, m * m, { dica: "Uma única raiz: Δ = 0.", como, passos: [`Δ = ${4 * m * m} − 4k = 0.`, `4k = ${4 * m * m} → k = ${m * m}.`, `Confere: x² − ${2 * m}x + ${m * m} = (x − ${m})².`], vis: [parab(1, -2 * m, m * m, [m])] });
      const bb = r.int(3, 14), lim = bb * bb / 4, resp = Number.isInteger(lim) ? lim - 1 : Math.floor(lim);
      return nx(`Qual é o maior valor inteiro de k para que x² + ${bb}x + k = 0 tenha duas raízes reais diferentes?`, resp, { dica: "Duas raízes diferentes: Δ > 0 (estritamente).", como, passos: [`Δ = ${bb * bb} − 4k > 0.`, `k < ${bb * bb}/4 = ${fmt(lim)}.`, `Maior inteiro: ${resp}${Number.isInteger(lim) ? ` (com k = ${lim}, Δ = 0: uma raiz só)` : ""}.`], vis: [] });
    }),
    q2Ineq: comNiveis((r, h, nv) => {
      const como = ["Inequação se resolve como equação: isole o x.", "Multiplicou ou dividiu por número NEGATIVO? Vire o sinal (< vira >).", "Inequação do 2º grau: ache as raízes e pense no desenho da parábola (com a > 0, fica negativa entre as raízes)."];
      if (nv === 1) { const a = r.int(2, 9), x0 = r.int(-5, 12), b = r.int(1, 20), c = a * x0 + b, maior = r.f() < 0.5, resp = maior ? x0 + 1 : x0 - 1;
        return nx(`${a}x + ${b} ${maior ? ">" : "<"} ${c}. Qual é o ${maior ? "menor" : "maior"} número inteiro que satisfaz?`, resp, { dica: "Resolva como equação, mantendo o sinal.", como, passos: [`${a}x ${maior ? ">" : "<"} ${c} − ${b} = ${c - b}.`, `x ${maior ? ">" : "<"} ${x0}.`, `${maior ? "Menor" : "Maior"} inteiro: ${resp} (o ${x0} não serve: a desigualdade é estrita).`], vis: [{ t: "reta", min: x0 - 4, max: x0 + 4, passo: 1, pts: [{ x: x0, rot: String(x0), cor: "bad" }, { x: resp, rot: String(resp), cor: "a", cima: false }] }] }); }
      if (nv === 2) { const a = -r.int(2, 6), b = r.nz(-15, 15), c = r.int(-20, 20), maior = r.f() < 0.5, lim = (c - b) / a, x_maior = !maior;
        const resp = x_maior ? Math.floor(lim) + 1 : Math.ceil(lim) - 1;
        return nx(`${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} ${maior ? ">" : "<"} ${c}. Qual é o ${x_maior ? "menor" : "maior"} número inteiro que satisfaz?`, resp, { dica: "Ao dividir por número negativo, o sinal da desigualdade vira.", como, passos: [`${a}x ${maior ? ">" : "<"} ${c - b}.`, `Dividindo por ${a} (negativo, VIRA): x ${x_maior ? ">" : "<"} ${fmt(lim, 3)}.`, `${x_maior ? "Menor" : "Maior"} inteiro: ${resp}.`], vis: [] }); }
      if (r.f() < 0.5) { const fa = r.int(20, 50), ua = r.pick([0.5, 1, 1.5]), fb = r.int(0, 10), ub = ua + r.pick([0.5, 1, 1.5, 2]), lim = (fa - fb) / (ub - ua), n = Math.floor(lim) + 1;
        return nx(`Plano A: R$ ${fa} fixos + ${dinheiro(ua)} por minuto. Plano B: R$ ${fb} fixos + ${dinheiro(ub)} por minuto. A partir de quantos minutos inteiros o plano A fica mais barato?`, n, { dica: "Monte A < B e resolva.", como, passos: [`${fa} + ${fmt(ua)}x < ${fb} + ${fmt(ub)}x.`, `${fa - fb} < ${fmt(ub - ua)}x → x > ${fmt(lim, 3)}.`, `Primeiro inteiro: ${n}.`], vis: [{ t: "grafico", fns: [{ tipo: "afim", a: ua, b: fa, cor: "a" }, { tipo: "afim", a: ub, b: fb, cor: "b" }], xmin: 0, xmax: Math.ceil(lim * 2), ymin: 0, ymax: (fb + ub * lim * 2) * 1.1, ex: "min", ey: "R$", pts: [{ x: lim, y: fa + ua * lim, rot: `${fmt(lim, 1)} min` }], leg: "Depois do cruzamento, a reta de A (a menos inclinada) fica por baixo." }] }); }
      const x1 = r.int(-6, 4), d = r.int(2, 7), x2 = x1 + d, neg = r.f() < 0.5, resp = neg ? d - 1 : null;
      if (neg) return nx(`Quantos números inteiros satisfazem ${eq2(1, -(x1 + x2), x1 * x2).replace(" = 0", "")} < 0?`, resp, { dica: "Ache as raízes; com a > 0, a parábola é negativa ENTRE elas.", como, passos: [`Raízes: ${x1} e ${x2}.`, `Negativa para ${x1} < x < ${x2} (sem as raízes, que dão zero).`, `Inteiros: ${Array.from({ length: d - 1 }, (_, i) => x1 + 1 + i).join(", ")} → ${resp}.`], vis: [parab(1, -(x1 + x2), x1 * x2, [x1, x2])] });
      return nx(`Qual é o maior inteiro x que satisfaz ${eq2(1, -(x1 + x2), x1 * x2).replace(" = 0", "")} ≤ 0?`, x2, { dica: "≤ 0: entre as raízes, incluindo elas.", como, passos: [`Raízes: ${x1} e ${x2}.`, `≤ 0 para ${x1} ≤ x ≤ ${x2}.`, `Maior inteiro: ${x2}.`], vis: [parab(1, -(x1 + x2), x1 * x2, [x1, x2])] });
    }),
    q2Area: comNiveis((r, h, nv) => {
      const como = ["Chame a medida desconhecida de x e escreva a área em função dele.", "Leve tudo para um lado (= 0) e resolva; Bhaskara ou soma e produto.", "Medida não pode ser negativa: descarte a raiz negativa."];
      if (nv === 1) { const L = r.int(3, 25); if (r.f() < 0.4) { const x = r.int(2, 15); return nx(`Um terreno retangular tem comprimento igual ao dobro da largura e área de ${2 * x * x} m². Quanto mede a largura, em m?`, x, { dica: "Largura x, comprimento 2x.", como, passos: [`x · 2x = 2x² = ${2 * x * x}.`, `x² = ${x * x} → x = ${x} m.`], vis: [{ t: "ret", w: 6, h: 3, rw: "2x", rh: "x", dentro: `${2 * x * x} m²` }] }); }
        return nx(`Um terreno quadrado tem ${L * L} m² de área. Quanto mede o lado, em m?`, L, { dica: "Área do quadrado = lado².", como, passos: [`x² = ${L * L}.`, `x = √${L * L} = ${L} m (−${L} não serve como medida).`], vis: [{ t: "ret", w: 4, h: 4, rw: "x", rh: "x", dentro: `${L * L} m²` }] }); }
      if (nv === 2) { const x = r.int(3, 20), k = r.int(1, 8), A = x * (x + k), D = k * k + 4 * A;
        return nx(`Um terreno retangular tem comprimento ${k} m maior que a largura e área de ${A} m². Quanto mede a largura, em m?`, x, { dica: "Largura x, comprimento x + " + k + ".", como, passos: [`x(x + ${k}) = ${A} → x² + ${k}x − ${A} = 0.`, `Δ = ${k * k} + ${fmt(4 * A)} = ${fmt(D)}; √Δ = ${Math.sqrt(D)}.`, `x = (−${k} + ${Math.sqrt(D)}) ÷ 2 = ${x} (a outra raiz é negativa).`], vis: [{ t: "ret", w: 6, h: 4, rw: `x + ${k}`, rh: "x", dentro: `${A} m²` }] }); }
      if (r.f() < 0.5) { const a = r.int(4, 12), b = r.int(3, 10), x = r.int(1, 4), T = (a + 2 * x) * (b + 2 * x);
        return nx(`Um jardim retangular de ${a} m por ${b} m será cercado por uma calçada de largura constante. A área total (jardim + calçada) será ${T} m². Qual é a largura da calçada, em m?`, x, { dica: "Com a calçada, cada lado ganha 2x (um x de cada lado).", como, passos: [`(${a} + 2x)(${b} + 2x) = ${T}.`, `4x² + ${2 * (a + b)}x + ${a * b} = ${T} → 4x² + ${2 * (a + b)}x − ${T - a * b} = 0.`, `Resolvendo: x = ${x} m (a outra raiz é negativa).`], vis: [{ t: "ret", w: a + 2 * x, h: b + 2 * x, rw: `${a} + 2x`, rh: `${b} + 2x`, dentro: `jardim ${a} × ${b}` }] }); }
      const n = r.int(4, 30); return nx(`O produto de dois números naturais consecutivos é ${n * (n + 1)}. Qual é o menor deles?`, n, { dica: "x(x + 1) = produto. Dá para estimar pela raiz quadrada.", como, passos: [`x² + x − ${n * (n + 1)} = 0.`, `Δ = 1 + ${fmt(4 * n * (n + 1))} = ${fmt((2 * n + 1) ** 2)}; √Δ = ${2 * n + 1}.`, `x = (−1 + ${2 * n + 1}) ÷ 2 = ${n}. Confere: ${n} × ${n + 1} = ${n * (n + 1)}.`], vis: [] });
    }),
    /* ================= Funções ================= */
    fnAfimLei(r) { const a = r.pick([3.5, 4, 4.5, 5, 6]), b = r.pick([2, 2.5, 3, 1.8, 2.2]), [o, u] = r.pick([["Um táxi cobra", "por km rodado"], ["Uma academia cobra matrícula de", "por aula"], ["Um encanador cobra a visita de", "por hora de serviço"]]), F = v => fmt(v, 2);
      return alt(r, `${o} R$ ${F(a)} mais R$ ${F(b)} ${u}. Qual lei dá o valor V em função de x?`, `V(x) = ${F(a)} + ${F(b)}x`, [`V(x) = ${F(a)}x + ${F(b)}`, `V(x) = ${F(a + b)}x`, `V(x) = ${F(a * b)}x`, `V(x) = ${F(b)} + x`], `Valor fixo é o termo independente (b); o que se paga por unidade multiplica o x (a). V(x) = ${F(a)} + ${F(b)}x.`); },
    fnCoef(r) { const a = r.nz(-30, 40), b = r.int(50, 500), x1 = r.int(1, 4), x2 = x1 + r.int(1, 5), y1 = a * x1 + b, y2 = a * x2 + b, pedeA = r.f() < 0.6;
      return num(`Um reservatório segue uma função afim: após ${x1} h tinha ${y1} L e após ${x2} h tinha ${y2} L. ${pedeA ? "Qual é a taxa de variação, em L por hora? (use − se diminui)" : "Quantos litros havia no início (t = 0)?"}`, pedeA ? a : b,
        `Taxa (coeficiente angular) = Δy/Δx = (${y2} − ${y1})/(${x2} − ${x1}) = ${a}. ${pedeA ? "" : "Valor inicial (coeficiente linear): b = y − a·x = " + y1 + " − (" + a + "×" + x1 + ") = " + b + " L."}`); },
    fnVertice(r) { const xv = r.int(2, 40), m = r.f() < 0.7 ? -1 : 1, c = r.int(-300, 100), b = -2 * m * xv, yv = m * xv * xv + b * xv + c, pedeX = r.f() < 0.5;
      const lei = `${m < 0 ? "−" : ""}x² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${c < 0 ? "−" : "+"} ${Math.abs(c)}`;
      return num(`${m < 0 ? "O lucro de uma loja é L(x) = " : "O custo é C(x) = "}${lei}, em que x é a quantidade vendida. ${pedeX ? "Para qual x " + (m < 0 ? "o lucro é máximo" : "o custo é mínimo") + "?" : "Qual é o " + (m < 0 ? "lucro máximo" : "custo mínimo") + "?"}`, pedeX ? xv : yv,
        `x do vértice = −b/2a = ${-b}/${2 * m} = ${xv}. ${pedeX ? "" : "Valor: substitua x = " + xv + " na função: " + fmt(yv) + ". "}${m < 0 ? "a < 0: concavidade para baixo, o vértice é ponto de máximo." : "a > 0: concavidade para cima, o vértice é mínimo."}`); },
    fnExpo(r) { const N = r.pick([100, 200, 500, 1000, 3000]), h = r.pick([1, 2, 3, 5]), n = r.int(2, 5), dobra = r.f() < 0.6, t = h * n, v = dobra ? N * 2 ** n : N / 2 ** n;
      return dobra ? num(`Uma colônia de bactérias começa com ${fmt(N)} e dobra a cada ${h} hora${h > 1 ? "s" : ""}. Quantas bactérias haverá após ${t} horas?`, v, `Em ${t} h cabem ${n} períodos de ${h} h. N = ${fmt(N)} · 2${sup(n)} = ${fmt(N)} × ${2 ** n} = ${fmt(v)}. Crescimento exponencial: multiplica pelo mesmo fator a cada período.`)
        : num(`Uma substância tem meia-vida de ${h} ano${h > 1 ? "s" : ""}. Partindo de ${fmt(N)} g, quantos gramas restam após ${t} anos?`, v, `${n} meias-vidas: ${fmt(N)} ÷ 2${sup(n)} = ${fmt(N)} ÷ ${2 ** n} = ${fmt(v)} g.`, 1e-6); },
    fnLog(r) { const k = r.int(0, 2);
      if (k === 0) { const b = r.pick([2, 3, 5, 10]), e = r.int(2, b === 2 ? 10 : b === 10 ? 6 : 4); return num(`log${["₂", "₃", "₅"][[2, 3, 5].indexOf(b)] || ""} ${fmt(b ** e)} = ?`, e, `Logaritmo é o expoente: ${b} elevado a quanto dá ${fmt(b ** e)}? ${b}${sup(e)} = ${fmt(b ** e)}, então ${e}.`); }
      if (k === 1) { const b = r.pick([2, 3]), e = r.int(3, 8), N = r.pick([10, 50, 100]); return num(`Uma população de ${N} indivíduos ${b === 2 ? "dobra" : "triplica"} a cada ano: P(t) = ${N} · ${b}^t. Em quantos anos chega a ${fmt(N * b ** e)}?`, e, `${N} · ${b}^t = ${fmt(N * b ** e)} → ${b}^t = ${fmt(b ** e)} → t = ${e} (porque ${b}${sup(e)} = ${fmt(b ** e)}).`); }
      const [i, lg] = r.pick([[0.1, 0.04], [0.25, 0.1], [0.6, 0.2]]), t = 0.3 / lg;
      return num(`Um investimento cresce ${fmt(i * 100)}% ao ano: M = C · ${fmt(1 + i)}^t. Use log 2 = 0,3 e log ${fmt(1 + i)} = ${fmt(lg)}. Em quantos anos o valor dobra?`, t, `${fmt(1 + i)}^t = 2 → aplique log dos dois lados: t · log ${fmt(1 + i)} = log 2 → t = 0,3 ÷ ${fmt(lg)} = ${fmt(t)} anos.`, 0.01); },
    fnTipo(r) { const B = [["Uma reta que sobe", "Afim"], ["f(x) = 3x − 7", "Afim"], ["Uma reta horizontal", "Constante"], ["f(x) = 5", "Constante"], ["Uma parábola", "Quadrática"], ["f(x) = −2x² + 8x", "Quadrática"],
        ["Curva que cresce cada vez mais rápido e corta o eixo y em 1", "Exponencial"], ["f(x) = 3 · 2^x", "Exponencial"], ["Curva que cresce cada vez mais devagar e só existe para x > 0", "Logarítmica"], ["f(x) = log₂ x", "Logarítmica"],
        ["Valor de uma conta de luz: taxa fixa + preço por kWh", "Afim"], ["Altura de uma bola chutada para cima, ao longo do tempo", "Quadrática"], ["Dívida no cartão com juros compostos ao longo dos meses", "Exponencial"], ["Massa de material radioativo ao longo do tempo (cai pela metade a cada período)", "Exponencial"]];
      const [d, t] = r.pick(B);
      return alt(r, `${d}: que tipo de função é?`, t, ["Afim", "Constante", "Quadrática", "Exponencial", "Logarítmica"], `Afim: reta (taxa constante). Quadrática: parábola (x²). Exponencial: multiplica pelo mesmo fator a cada passo (x no expoente). Logarítmica: inverso da exponencial. Resposta: ${t}.`); },

    /* ================= Juros compostos ================= */
    jcMontante(r) { const C = r.int(1, 50) * 1000, i = r.pick([5, 10, 20]), t = r.int(2, 3), M = r2(C * (1 + i / 100) ** t);
      return num(`${dinheiro(C)} aplicados a juros compostos de ${i}% ao mês por ${t} meses. Qual é o montante, em reais?`, M, `M = C · (1 + i)^t = ${fmt(C)} · ${fmt(1 + i / 100)}${sup(t)} = ${fmt(C)} × ${fmt((1 + i / 100) ** t, 4)} = ${dinheiro(M)}.`, 0.01); },
    jcVsSimples(r) { const C = r.int(1, 20) * 1000, i = r.pick([10, 20]), t = r.int(2, 3), Mc = C * (1 + i / 100) ** t, Ms = C * (1 + i * t / 100);
      return num(`${dinheiro(C)} a ${i}% ao mês por ${t} meses. Quantos reais a mais rende a juros compostos do que a juros simples?`, r2(Mc - Ms), `Simples: ${fmt(C)} × (1 + ${fmt(i * t / 100)}) = ${dinheiro(Ms)}. Compostos: ${fmt(C)} × ${fmt(1 + i / 100)}${sup(t)} = ${dinheiro(Mc)}. Diferença: ${dinheiro(Mc - Ms)}. Nos compostos, o juro rende juro.`, 0.01); },
    jcAvistaPrazo(r) { if (r.f() < 0.5) { const P = r.int(10, 80) * 50, d = r.pick([5, 8, 10, 15]), n = r.pick([2, 3, 4, 5]), q = Math.ceil(P / n), av = r2(P * (1 - d / 100));
        return num(`Um produto custa ${dinheiro(av)} à vista (com ${d}% de desconto sobre ${dinheiro(P)}) ou ${n} parcelas de ${dinheiro(q)}. Quantos reais a mais se paga no parcelado?`, r2(n * q - av), `Parcelado: ${n} × ${fmt(q)} = ${dinheiro(n * q)}. Diferença: ${fmt(n * q)} − ${fmt(av)} = ${dinheiro(n * q - av)}.`, 0.01); }
      const v = r.int(10, 60) * 10, j = r.pick([2, 4, 5, 8, 10]), p = v * (1 + j / 100);
      return num(`Uma loja vende por ${dinheiro(v)} à vista ou ${dinheiro(p)} para pagar em 30 dias. Qual é a taxa de juros embutida, em %?`, j, `Juros = ${fmt(p)} − ${fmt(v)} = ${fmt(p - v)}. Taxa = ${fmt(p - v)} ÷ ${fmt(v)} = ${fmt(j / 100)} = ${j}% (sempre sobre o valor à vista).`, 0.01); },
    jcEquiv(r) { const i = r.pick([2, 5, 10, 20, 50]), t = r.int(2, 3), e = Math.round(((1 + i / 100) ** t - 1) * 10000) / 100;
      return num(`Uma taxa de ${i}% ao mês, em juros compostos, equivale a quantos % em ${t} meses?`, e, `(1 + ${fmt(i / 100)})${sup(t)} − 1 = ${fmt((1 + i / 100) ** t, 4)} − 1 = ${fmt(e / 100, 4)} = ${fmt(e)}%. Não é ${i * t}%: nos compostos não se soma.`, 0.01); },

    /* ================= Estatística ================= */
    stMedia(r) { if (r.f() < 0.6) { const n = r.int(4, 7), v = Array.from({ length: n }, () => r.int(2, 20)), s = v.reduce((a, b) => a + b, 0);
        return num(`Calcule a média aritmética de: ${v.join("; ")}. (até 2 casas)`, r2(s / n), `Some e divida pela quantidade: ${s} ÷ ${n} = ${fmt(s / n, 2)}.`, 0.011); }
      const ns = [r.int(4, 10), r.int(4, 10), r.int(4, 10)], ps = [1, 2, r.int(3, 4)].sort(() => r.f() - 0.5), sp = ps.reduce((a, b) => a + b), sn = ns.reduce((a, x, i) => a + x * ps[i], 0);
      return num(`Notas ${ns.join(", ")} com pesos ${ps.join(", ")}. Qual é a média ponderada? (até 2 casas)`, r2(sn / sp), `Multiplique cada nota pelo peso: ${ns.map((x, i) => x + "×" + ps[i]).join(" + ")} = ${sn}. Divida pela soma dos pesos (${sp}): ${fmt(sn / sp, 2)}.`, 0.011); },
    stMediana(r) { const n = r.int(5, 8), v = Array.from({ length: n }, () => r.int(1, 30)), o = v.slice().sort((a, b) => a - b), med = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2;
      if (r.f() < 0.35) { const mo = r.int(1, 30), l = r.emb(v.slice(0, n - 2).filter(x => x !== mo).concat([mo, mo, mo])), cnt = {}; l.forEach(x => (cnt[x] = (cnt[x] || 0) + 1));
        if (Object.values(cnt).filter(c => c >= 3).length > 1) return G.stMediana(r);
        return num(`Qual é a moda de: ${l.join("; ")}?`, mo, `Moda é o valor que mais aparece: ${mo} (${cnt[mo]} vezes).`); }
      return num(`Qual é a mediana de: ${v.join("; ")}?`, med, `Ordene primeiro: ${o.join("; ")}. ${n % 2 ? "Quantidade ímpar: o do meio, " + med : "Quantidade par: média dos dois do meio, (" + o[n / 2 - 1] + " + " + o[n / 2] + ")/2 = " + fmt(med)}.`, 1e-9); },
    stFreq(r) { const f = [r.int(1, 9), r.int(2, 12), r.int(1, 9), r.int(0, 6)], tot = f.reduce((a, b) => a + b), s = f.reduce((a, x, i) => a + x * i, 0), tab = f.map((x, i) => `${i} filho${i === 1 ? "" : "s"}: ${x} famílias`).join(" · "), k = r.int(0, 1);
      if (k === 0) return num(`Tabela — ${tab}. Qual é a média de filhos por família? (até 2 casas)`, r2(s / tot), `Some valor × frequência: ${f.map((x, i) => i + "×" + x).join(" + ")} = ${s}. Total de famílias: ${tot}. Média = ${s} ÷ ${tot} = ${fmt(s / tot, 2)}.`, 0.011);
      return num(`Tabela — ${tab}. Quantas famílias têm pelo menos 2 filhos?`, f[2] + f[3], `"Pelo menos 2" = 2 ou mais: ${f[2]} + ${f[3]} = ${f[2] + f[3]}.`); },
    stDesvio(r) { if (r.f() < 0.5) { const m = r.int(5, 8), a = [m, m, m + 1, m - 1, m], b = [m - 4, m + 4, m + 3, m - 3, m], nA = r.pick(["A", "B"]);
        const regular = nA === "A" ? a : b, outro = nA === "A" ? b : a;
        return alt(r, `Notas de dois alunos com a mesma média ${m}. ${nA === "A" ? "A" : "B"}: ${regular.join(", ")} · ${nA === "A" ? "B" : "A"}: ${outro.join(", ")}. Qual tem menor desvio padrão (é mais regular)?`, `Aluno ${nA}`, ["Aluno A", "Aluno B", "Os dois têm o mesmo"], `Desvio padrão mede o quanto os valores se espalham em torno da média. As notas de ${nA} ficam coladas na média: menor desvio, mais regular.`); }
      /* cada pergunta com as próprias alternativas (bug de 08/12/2026: misturava "O time B" com "Dobra") */
      const B = [["Se somarmos 2 pontos à nota de todos os alunos, o desvio padrão", "Não muda", ["Aumenta 2", "Dobra", "Diminui 2", "Fica zero"]], ["Se todos os valores de um conjunto forem iguais, o desvio padrão é", "Zero", ["Igual à média", "Um", "Igual ao valor repetido", "Negativo"]], ["Um time A tem DP de gols 0,8 e um time B, 2,5, com a mesma média. O mais regular é", "O time A", ["O time B", "Os dois são igualmente regulares", "Não dá para saber sem a média"]]];
      const [p, c, errs] = r.pick(B);
      return alt(r, p + ":", c, errs, `Desvio padrão: quanto menor, mais regular. Somar o mesmo valor a todos desloca tudo junto, sem mudar o espalhamento; valores iguais não se espalham (DP = 0).`); },
    stMedida(r) { const B = [["Salários de uma empresa: vários de R$ 2 mil e o do dono, de R$ 80 mil. Qual medida representa melhor o salário típico?", "Mediana"], ["Uma loja quer saber qual número de sapato mais vende para fazer o estoque.", "Moda"],
        ["Notas de uma turma bem parecidas, sem valores extremos. Qual medida usar para o desempenho geral?", "Média"], ["Preços de imóveis numa rua com uma mansão muito cara. Qual medida resiste ao valor extremo?", "Mediana"], ["Cor de camiseta preferida pelos alunos (dados não numéricos).", "Moda"], ["Tempo médio de entrega em dias parecidos, sem atrasos fora do comum.", "Média"]];
      const [p, c] = r.pick(B);
      return alt(r, p, c, ["Média", "Mediana", "Moda"], `Média é puxada por valores extremos; a mediana não. Moda serve para o mais frequente (até com dados não numéricos). Resposta: ${c}.`); },

    /* ================= Geometria plana: ângulos ================= */
    gaComp(r) { const k = r.int(0, 2), x = r.int(10, 80);
      if (k === 0) return num(`Qual é o complemento de um ângulo de ${x}°?`, 90 - x, `Complementares somam 90°: 90 − ${x} = ${90 - x}°.`);
      if (k === 1) { const y = r.int(20, 160); return num(`Qual é o suplemento de um ângulo de ${y}°?`, 180 - y, `Suplementares somam 180°: 180 − ${y} = ${180 - y}°.`); }
      const a = r.int(2, 5), b = r.int(5, 40), x2 = r.int(15, 40), c = a * x2 + b - x2; return num(`Dois ângulos opostos pelo vértice medem ${a}x + ${b} e x + ${c}. Quanto vale x?`, x2, `Opostos pelo vértice são iguais: ${a}x + ${b} = x + ${c} → ${a - 1}x = ${c - b} → x = ${x2}.`); },
    gaParalelas(r) { const x = r.int(35, 145), k = r.int(0, 2), tipos = [["alternos internos", "são iguais", x], ["correspondentes", "são iguais", x], ["colaterais internos", "somam 180°", 180 - x]];
      if (r.f() < 0.3) { const t = r.int(20, 40), a = r.int(2, 4), b = r.int(1, 30); const c = a * t + b - t; return num(`Duas retas paralelas são cortadas por uma transversal. Dois ângulos alternos internos medem ${a}x + ${b} e x + ${c}. Quanto vale x?`, t, `Alternos internos são iguais: ${a}x + ${b} = x + ${c} → ${a - 1}x = ${c - b} → x = ${t}.`); }
      const [n, regra, v] = tipos[k]; return num(`Duas retas paralelas são cortadas por uma transversal. Um ângulo mede ${x}°. Quanto mede o ângulo ${n.replace(/s\b/g, "")} a ele?`, v, `Ângulos ${n} ${regra}: ${v}°.`); },
    gaSomaInt(r) { const n = r.int(3, 20);
      return r.f() < 0.6 ? num(`Qual é a soma dos ângulos internos de um polígono de ${n} lados?`, (n - 2) * 180, `S = (n − 2) · 180° = ${n - 2} × 180 = ${fmt((n - 2) * 180)}°.`)
        : num(`A soma dos ângulos internos de um polígono é ${fmt((n - 2) * 180)}°. Quantos lados ele tem?`, n, `(n − 2) · 180 = ${fmt((n - 2) * 180)} → n − 2 = ${n - 2} → n = ${n}.`); },
    gaRegular(r) { const n = r.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), i = (n - 2) * 180 / n, k = r.int(0, 2);
      if (k === 0) return num(`Quanto mede cada ângulo interno de um polígono regular de ${n} lados?`, i, `Soma: (${n} − 2) × 180 = ${fmt((n - 2) * 180)}°. Dividido por ${n}: ${fmt(i)}°.`, 1e-9);
      if (k === 1) return num(`Quanto mede cada ângulo externo de um polígono regular de ${n} lados?`, 360 / n, `A soma dos externos é sempre 360°: 360 ÷ ${n} = ${fmt(360 / n)}°.`, 1e-9);
      return num(`Cada ângulo interno de um polígono regular mede ${fmt(i)}°. Quantos lados ele tem?`, n, `Externo = 180 − ${fmt(i)} = ${fmt(180 - i)}°. Lados = 360 ÷ ${fmt(180 - i)} = ${n}.`); },

    /* ================= Triângulos ================= */
    trClassif(r) { if (r.f() < 0.5) { const t = r.int(0, 2), a = r.int(3, 12), L = [[a, a, a], [a, a, a + r.int(1, a - 1)], [a, a + 1, a + 2]][t].sort(() => r.f() - 0.5), O = ["Equilátero", "Isósceles", "Escaleno"];
        return alt(r, `Um triângulo tem lados ${L.join(" cm, ")} cm. Pelos lados, ele é:`, O[t], O, `Equilátero: 3 lados iguais. Isósceles: 2 iguais. Escaleno: todos diferentes.`); }
      const a = r.int(20, 80), b = r.int(20, 160 - a), c = 180 - a - b, O = ["Acutângulo", "Retângulo", "Obtusângulo"], k = Math.max(a, b, c) < 90 ? 0 : Math.max(a, b, c) === 90 ? 1 : 2;
      return alt(r, `Um triângulo tem ângulos de ${a}° e ${b}°. Pelos ângulos, ele é:`, O[k], O, `O terceiro ângulo: 180 − ${a} − ${b} = ${c}°. ${["Todos menores que 90°: acutângulo", "Tem um de 90°: retângulo", "Tem um maior que 90°: obtusângulo"][k]}.`); },
    trSoma(r) { if (r.f() < 0.6) { const a = r.int(20, 100), b = r.int(20, 160 - a - 1); return num(`Dois ângulos de um triângulo medem ${a}° e ${b}°. Quanto mede o terceiro?`, 180 - a - b, `A soma dos ângulos internos é 180°: 180 − ${a} − ${b} = ${180 - a - b}°.`); }
      const v = r.int(10, 80) * 2; return num(`Num triângulo isósceles, o ângulo entre os lados iguais mede ${v}°. Quanto mede cada ângulo da base?`, (180 - v) / 2, `Os ângulos da base são iguais: (180 − ${v}) ÷ 2 = ${(180 - v) / 2}°.`); },
    trPitag(r) { const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]), k = r.pick([1, 1, 2, 3]), A = a * k, B = b * k, C = c * k;
      if (r.f() < 0.5) return num(`Os catetos de um triângulo retângulo medem ${A} e ${B}. Quanto mede a hipotenusa?`, C, `a² = b² + c² = ${A * A} + ${B * B} = ${C * C}. a = √${C * C} = ${C}.`);
      return num(`Uma escada de ${C} m está apoiada num muro, com o pé a ${A} m do muro. A que altura ela toca o muro, em m?`, B, `A escada é a hipotenusa: ${C}² = ${A}² + h² → h² = ${C * C} − ${A * A} = ${B * B} → h = ${B} m.`); },
    trSemel(r) { const a = r.int(2, 9), b = r.int(3, 12), k = r.pick([2, 3, 4, 1.5, 2.5]);
      return num(`Dois triângulos são semelhantes. No menor, dois lados correspondentes medem ${a} cm e ${b} cm. No maior, o lado correspondente a ${a} cm mede ${fmt(a * k)} cm. Quanto mede o correspondente a ${b} cm?`, b * k, `Razão de semelhança: ${fmt(a * k)} ÷ ${a} = ${fmt(k)}. Lado: ${b} × ${fmt(k)} = ${fmt(b * k)} cm.`, 1e-9); },
    trSombra(r) { const h = r.pick([1.5, 1.6, 1.8, 2]), s = r.pick([0.5, 0.6, 0.8, 1, 1.2]), k = r.int(3, 12), S = s * k, P = h * k;
      return num(`Uma pessoa de ${fmt(h)} m projeta uma sombra de ${fmt(s)} m. No mesmo instante, um poste projeta sombra de ${fmt(S)} m. Qual é a altura do poste, em m?`, P, `Os raios de sol formam triângulos semelhantes: H/${fmt(S)} = ${fmt(h)}/${fmt(s)} → H = ${fmt(S)} × ${fmt(h)} ÷ ${fmt(s)} = ${fmt(P)} m.`, 1e-6); },

    /* ================= Teorema de Tales ================= */
    taProp(r) { const a = r.int(2, 9), b = r.int(2, 9), k = r.pick([2, 3, 1.5, 4]);
      return num(`Um feixe de retas paralelas corta duas transversais. Na primeira, os segmentos medem ${a} e ${b}; na segunda, o segmento correspondente a ${a} mede ${fmt(a * k)}. Quanto mede o correspondente a ${b}?`, b * k, `Tales: os segmentos são proporcionais. ${a}/${b} = ${fmt(a * k)}/x → x = ${b} × ${fmt(a * k)} ÷ ${a} = ${fmt(b * k)}.`, 1e-9); },
    taTerreno(r) { const f = [r.int(10, 30), r.int(10, 30), r.int(10, 30)], s = f[0] + f[1] + f[2], k = r.pick([1.2, 1.5, 2]), T = s * k, i = r.int(0, 2);
      return num(`Três terrenos ficam entre duas ruas paralelas, com divisas paralelas entre si. As frentes para a rua A medem ${f.join(" m, ")} m. A frente total para a rua B mede ${fmt(T)} m. Quanto mede a frente do terreno ${i + 1} para a rua B?`, f[i] * k, `Pelo Teorema de Tales, cada frente na rua B é proporcional à frente na rua A. Razão: ${fmt(T)} ÷ ${s} = ${fmt(k)}. Terreno ${i + 1}: ${f[i]} × ${fmt(k)} = ${fmt(f[i] * k)} m.`, 1e-6); },

    /* ================= Áreas e perímetros ================= */
    arFig(r) { const k = r.int(0, 6), a = r.int(2, 20), b = r.int(2, 20), c = r.int(2, 20);
      const F = [[`Área de um quadrado de lado ${a} cm (em cm²)`, a * a, `A = lado² = ${a}² = ${a * a} cm².`], [`Perímetro de um retângulo de ${a} cm por ${b} cm`, 2 * (a + b), `Perímetro = soma dos lados = 2 × (${a} + ${b}) = ${2 * (a + b)} cm.`],
        [`Área de um retângulo de ${a} m por ${b} m (em m²)`, a * b, `A = base × altura = ${a * b} m².`], [`Área de um triângulo de base ${a * 2} cm e altura ${b} cm`, a * b, `A = base × altura ÷ 2 = ${a * 2} × ${b} ÷ 2 = ${a * b} cm².`],
        [`Área de um paralelogramo de base ${a} cm e altura ${b} cm`, a * b, `A = base × altura = ${a * b} cm² (a altura é perpendicular à base, não o lado inclinado).`],
        [`Área de um trapézio de bases ${a + c} m e ${a} m e altura ${b * 2} m`, (2 * a + c) * b, `A = (B + b) × h ÷ 2 = (${a + c} + ${a}) × ${b * 2} ÷ 2 = ${(2 * a + c) * b} m².`],
        [`Área de um losango de diagonais ${a * 2} cm e ${b} cm`, a * b, `A = D × d ÷ 2 = ${a * 2} × ${b} ÷ 2 = ${a * b} cm².`]][k];
      return num(F[0] + "?", F[1], F[2]); },
    arCirc(r) { const rr = r.int(2, 20), pi = r.pick([3, 3.14]), area = r.f() < 0.5, v = area ? pi * rr * rr : 2 * pi * rr;
      return num(`Use π = ${fmt(pi)}. ${area ? "Qual é a área de um círculo" : "Qual é o comprimento de uma circunferência"} de raio ${rr} cm?`, r2(v), area ? `A = π · r² = ${fmt(pi)} × ${rr * rr} = ${fmt(v)} cm².` : `C = 2 · π · r = 2 × ${fmt(pi)} × ${rr} = ${fmt(v)} cm.`, 0.011); },
    arComp(r) { if (r.f() < 0.5) { const a = r.int(8, 20), b = r.int(6, 15), c = r.int(2, a - 3), d = r.int(2, b - 3);
        return num(`Um terreno em L é um retângulo de ${a} m por ${b} m do qual foi tirado um canto retangular de ${c} m por ${d} m. Qual é a área, em m²?`, a * b - c * d, `Retângulo inteiro menos o pedaço tirado: ${a * b} − ${c * d} = ${a * b - c * d} m².`); }
      const l = r.int(4, 12) * 2, h = r.int(2, 8); return num(`A fachada de uma casa é um quadrado de lado ${l} m com um telhado triangular em cima, de base ${l} m e altura ${h} m. Qual é a área total da fachada, em m²?`, l * l + l * h / 2, `Quadrado: ${l * l}. Triângulo: ${l} × ${h} ÷ 2 = ${l * h / 2}. Total: ${l * l + l * h / 2} m².`); },
    arConv(r) { const k = r.int(0, 3), v = r.int(2, 90) / (r.f() < 0.5 ? 1 : 10);
      if (k === 0) return num(`${fmt(v)} m² = quantos cm²?`, Math.round(v * 10000), `1 m = 100 cm, então 1 m² = 100 × 100 = 10.000 cm². ${fmt(v)} × 10.000 = ${fmt(v * 10000)} cm².`);
      if (k === 1) return num(`${fmt(v)} hectares = quantos m²?`, Math.round(v * 10000), `1 hectare = 10.000 m² (um quadrado de 100 m × 100 m). ${fmt(v * 10000)} m².`);
      if (k === 2) { const m = r.int(2, 90) * 1000; return num(`${fmt(m)} cm² = quantos m²?`, m / 10000, `Divida por 10.000: ${fmt(m / 10000)} m².`, 1e-9); }
      return num(`${fmt(v)} km² = quantos hectares?`, Math.round(v * 100), `1 km² = 1.000.000 m² = 100 hectares. ${fmt(v)} × 100 = ${fmt(v * 100)} ha.`); },
    arAmpl(r) { if (r.f() < 0.5) { const k = r.pick([2, 3, 4, 5]); return num(`Uma foto foi ampliada e cada medida ficou ${k} vezes maior. A área ficou quantas vezes maior?`, k * k, `A área cresce com o quadrado da razão: ${k}² = ${k * k} vezes.`); }
      const p = r.pick([10, 20, 30, 50]), f = (1 + p / 100) ** 2; return num(`Se o lado de um quadrado aumenta ${p}%, a área aumenta quantos %?`, Math.round((f - 1) * 10000) / 100, `Fator do lado: ${fmt(1 + p / 100)}. Fator da área: ${fmt(1 + p / 100)}² = ${fmt(f)}. Aumento: ${fmt((f - 1) * 100)}% (e não ${p}%).`, 0.01); },

    /* ================= Geometria espacial ================= */
    spSolido(r) { const B = [["Duas bases circulares paralelas e uma superfície lateral curva", "Cilindro"], ["Uma base circular e um vértice", "Cone"], ["Planificação: um retângulo e dois círculos", "Cilindro"], ["Planificação: um setor circular e um círculo", "Cone"],
        ["Todos os pontos da superfície à mesma distância do centro", "Esfera"], ["Base quadrada e quatro faces triangulares que se encontram num vértice", "Pirâmide"], ["Duas bases poligonais iguais e paralelas e faces laterais retangulares", "Prisma"], ["Planificação com seis quadrados iguais", "Cubo"], ["Formato de uma lata de refrigerante", "Cilindro"], ["Formato de uma casquinha de sorvete", "Cone"], ["Formato de uma caixa de sapato com 2 bases hexagonais (lápis sem ponta)", "Prisma"]];
      const [d, s] = r.pick(B); return alt(r, `${d}: que sólido é?`, s, ["Cilindro", "Cone", "Esfera", "Pirâmide", "Prisma", "Cubo"], `Prismas e cilindros têm 2 bases iguais (volume = base × altura). Pirâmides e cones têm 1 base e um vértice (volume = base × altura ÷ 3). Resposta: ${s}.`); },
    spPrisma(r) { const k = r.int(0, 2), a = r.int(2, 15), b = r.int(2, 12), c = r.int(2, 10);
      if (k === 0) return num(`Volume de um paralelepípedo de ${a} cm × ${b} cm × ${c} cm (em cm³)?`, a * b * c, `V = comprimento × largura × altura = ${fmt(a * b * c)} cm³.`);
      if (k === 1) return num(`Volume de um cubo de aresta ${a} cm (em cm³)?`, a ** 3, `V = a³ = ${a}³ = ${fmt(a ** 3)} cm³.`);
      return num(`Use π = 3. Volume de um cilindro de raio ${b} cm e altura ${c} cm (em cm³)?`, 3 * b * b * c, `V = área da base × altura = π r² h = 3 × ${b * b} × ${c} = ${fmt(3 * b * b * c)} cm³.`); },
    spPiram(r) { if (r.f() < 0.5) { const l = r.int(2, 12), h = r.int(1, 10) * 3; return num(`Volume de uma pirâmide de base quadrada de lado ${l} m e altura ${h} m (em m³)?`, l * l * h / 3, `V = área da base × altura ÷ 3 = ${l * l} × ${h} ÷ 3 = ${l * l * h / 3} m³.`); }
      const rr = r.int(1, 10), h = r.int(1, 12); return num(`Use π = 3. Volume de um cone de raio ${rr} cm e altura ${h} cm (em cm³)?`, rr * rr * h, `V = π r² h ÷ 3 = 3 × ${rr * rr} × ${h} ÷ 3 = ${rr * rr * h} cm³.`); },
    spCap(r) { const k = r.int(0, 2);
      if (k === 0) { const a = r.pick([1, 1.5, 2, 2.5, 3]), b = r.pick([1, 1.2, 1.5, 2]), c = r.pick([0.5, 1, 1.2, 1.5]); const v = Math.round(a * b * c * 1000); return num(`Uma caixa-d'água tem ${fmt(a)} m × ${fmt(b)} m × ${fmt(c)} m. Quantos litros cabem nela?`, v, `V = ${fmt(a)} × ${fmt(b)} × ${fmt(c)} = ${fmt(a * b * c)} m³. 1 m³ = 1.000 L → ${fmt(v)} L.`); }
      if (k === 1) { const a = r.int(5, 30), b = r.int(5, 20), c = r.int(5, 20); return num(`Um aquário de ${a} cm × ${b} cm × ${c} cm comporta quantos litros?`, a * b * c / 1000, `V = ${a * b * c} cm³. 1.000 cm³ = 1 dm³ = 1 L → ${fmt(a * b * c / 1000)} L.`, 1e-9); }
      const L = r.int(2, 90) * 100; return num(`${fmt(L)} L correspondem a quantos m³?`, L / 1000, `Divida por 1.000: ${fmt(L / 1000)} m³.`, 1e-9); },
    spEuler(r) { const [V, A, F] = r.pick([[8, 12, 6], [4, 6, 4], [6, 12, 8], [12, 30, 20], [20, 30, 12], [5, 8, 5], [6, 9, 5], [10, 15, 7], [12, 18, 8]]), k = r.int(0, 2);
      if (k === 0) return num(`Um poliedro convexo tem ${A} arestas e ${F} faces. Quantos vértices?`, V, `Euler: V − A + F = 2 → V = 2 + ${A} − ${F} = ${V}.`);
      if (k === 1) return num(`Um poliedro convexo tem ${V} vértices e ${F} faces. Quantas arestas?`, A, `V − A + F = 2 → A = ${V} + ${F} − 2 = ${A}.`);
      return num(`Um poliedro convexo tem ${V} vértices e ${A} arestas. Quantas faces?`, F, `V − A + F = 2 → F = 2 − ${V} + ${A} = ${F}.`); },

    /* ================= Trigonometria ================= */
    tgDef(r) { const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), k = r.int(0, 2), nome = ["seno", "cosseno", "tangente"][k], v = [[a, c], [b, c], [a, b]][k];
      return frac(v[0], v[1], `Em relação ao ângulo α: oposto = ${a}, adjacente = ${b}, hipotenusa = ${c}. ${["sen = oposto/hipotenusa", "cos = adjacente/hipotenusa", "tg = oposto/adjacente"][k]} = ${v[0]}/${v[1]}${mdc(v[0], v[1]) > 1 ? " = " + fracStr(v[0], v[1]) : ""}.`,
        `Num triângulo retângulo, o cateto oposto ao ângulo α mede ${a}, o adjacente mede ${b} e a hipotenusa mede ${c}. Quanto vale o ${nome} de α? (fração ou decimal)`); },
    tgNotaveis(r) { const T = { "sen 30°": "1/2", "cos 30°": "√3/2", "tg 30°": "√3/3", "sen 45°": "√2/2", "cos 45°": "√2/2", "tg 45°": "1", "sen 60°": "√3/2", "cos 60°": "1/2", "tg 60°": "√3" }, k = r.pick(Object.keys(T));
      return alt(r, `Quanto vale ${k}?`, T[k], ["1/2", "√2/2", "√3/2", "√3/3", "√3", "1", "2"], `Tabela: 30° → sen 1/2, cos √3/2, tg √3/3 · 45° → sen e cos √2/2, tg 1 · 60° → sen √3/2, cos 1/2, tg √3. Dica: o seno cresce (1, √2, √3 sobre 2) e o cosseno faz o caminho contrário.`); },
    tgAltura(r) { if (r.f() < 0.5) { const L = r.int(2, 30) * 2; return num(`Uma rampa de ${L} m de comprimento forma 30° com o chão. Qual é a altura que ela atinge, em m?`, L / 2, `A rampa é a hipotenusa e a altura é o oposto a 30°: sen 30° = h/${L} → h = ${L} × 1/2 = ${L / 2} m.`); }
      const [ang, s, c, t] = r.pick([[37, 0.6, 0.8, 0.75], [53, 0.8, 0.6, 4 / 3]]), d = r.int(2, 20) * 3; return num(`Do chão, a ${d} m de um prédio, uma pessoa vê o topo sob um ângulo de ${ang}°. Use tg ${ang}° = ${fmt(t, 2)}. Qual é a altura do prédio, em m?`, r2(d * t), `tg = oposto/adjacente → h = ${d} × ${fmt(t, 2)} = ${fmt(d * t, 2)} m.`, 0.011); },
    tgRad(r) { const P = [[30, "π/6"], [45, "π/4"], [60, "π/3"], [90, "π/2"], [120, "2π/3"], [135, "3π/4"], [150, "5π/6"], [180, "π"], [270, "3π/2"], [360, "2π"]], [g, rad] = r.pick(P);
      return r.f() < 0.5 ? alt(r, `${g}° em radianos é:`, rad, P.map(x => x[1]), `180° = π rad. ${g}° = ${g}/180 · π = ${rad}.`) : num(`${rad} rad = quantos graus?`, g, `Troque π por 180°: ${rad.replace("π", "180")} = ${g}°.`); },

    /* ================= Análise combinatória ================= */
    coPFC(r) { const k = r.int(0, 2);
      if (k === 0) { const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 5); return num(`Você tem ${a} camisetas, ${b} calças e ${c} tênis. Quantos looks diferentes dá para montar?`, a * b * c, `Princípio multiplicativo: cada escolha se combina com todas as outras. ${a} × ${b} × ${c} = ${a * b * c}.`); }
      if (k === 1) { const n = r.int(3, 5), rep = r.f() < 0.5, v = rep ? 10 ** n : Array.from({ length: n }, (_, i) => 10 - i).reduce((x, y) => x * y); return num(`Quantas senhas de ${n} dígitos (0 a 9) existem ${rep ? "podendo repetir" : "sem repetir dígito"}?`, v, rep ? `10 opções para cada posição: 10${sup(n)} = ${fmt(v)}.` : `${Array.from({ length: n }, (_, i) => 10 - i).join(" × ")} = ${fmt(v)} (a cada posição, uma opção a menos).`); }
      const c = r.int(2, 5), e = r.int(2, 4); return num(`Um restaurante tem ${c} entradas, ${c + 2} pratos principais e ${e} sobremesas. Quantas refeições completas (uma de cada) são possíveis?`, c * (c + 2) * e, `${c} × ${c + 2} × ${e} = ${c * (c + 2) * e}.`); },
    coPerm(r) { const W = [["AMOR", 24, "4! = 24"], ["LIVRO", 120, "5! = 120"], ["BRASIL", 720, "6! = 720"], ["ARARA", 10, "5!/(3! · 2!) = 120/12 = 10 (A repete 3 vezes, R 2)"], ["BANANA", 60, "6!/(3! · 2!) = 720/12 = 60 (A 3 vezes, N 2)"], ["CASA", 12, "4!/2! = 24/2 = 12 (A repete 2)"], ["OVO", 3, "3!/2! = 3 (O repete 2)"], ["ESCOLA", 720, "6! = 720"], ["PAPA", 6, "4!/(2! · 2!) = 6"]];
      if (r.f() < 0.25) { const n = r.int(3, 7); return num(`De quantas maneiras ${n} pessoas podem se sentar em fila em ${n} cadeiras?`, fat(n), `Permutação: ${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(" × ")} = ${fmt(fat(n))}.`); }
      const [w, v, s] = r.pick(W); return num(`Quantos anagramas tem a palavra ${w}?`, v, `Permutação das letras${/repete|vezes/.test(s) ? ", dividindo pelas repetições" : ""}: ${s}.`); },
    coArrComb(r) { const B = [["Escolher 3 alunos para uma comissão", 1], ["Escolher presidente, vice e tesoureiro entre 10 pessoas", 0], ["Formar o pódio (1º, 2º e 3º) de uma corrida", 0], ["Escolher 2 sabores de sorvete para uma casquinha (a ordem não muda nada)", 1],
        ["Quantidade de apertos de mão entre 8 pessoas", 1], ["Criar senhas de 4 dígitos distintos", 0], ["Escolher 5 jogadores entre 12 para um time, sem posições", 1], ["Sortear 6 números da Mega-Sena", 1], ["Formar números de 3 algarismos distintos", 0], ["Escolher um representante e um suplente da turma", 0]];
      const [d, k] = r.pick(B), O = ["Arranjo (a ordem importa)", "Combinação (a ordem não importa)"];
      return alt(r, `${d}: é arranjo ou combinação?`, O[k], O, `Teste trocando a ordem: se vira outra coisa (presidente/vice, senha, pódio), é arranjo. Se continua igual (comissão, grupo, sorteio), é combinação.`); },
    coProb(r) { const k = r.int(0, 2), n = r.int(5, 12);
      if (k === 0) { const p = r.int(2, 3); return num(`Quantas comissões de ${p} pessoas podem ser formadas com ${n} pessoas?`, comb(n, p), `Comissão: a ordem não importa → C(${n},${p}) = ${n}!/(${p}! · ${n - p}!) = ${fmt(comb(n, p))}.`); }
      if (k === 1) return num(`De quantas maneiras podemos escolher presidente e vice entre ${n} pessoas?`, n * (n - 1), `A ordem importa (arranjo): ${n} × ${n - 1} = ${n * (n - 1)}.`);
      return num(`Numa reunião com ${n} pessoas, cada uma aperta a mão de todas as outras uma vez. Quantos apertos de mão?`, comb(n, 2), `Cada aperto é um par sem ordem: C(${n},2) = ${n} × ${n - 1} ÷ 2 = ${comb(n, 2)}.`); },

    /* ================= Probabilidade ================= */
    prSimples(r) { const k = r.int(0, 2);
      if (k === 0) { const a = r.int(2, 9), v = r.int(2, 9), b = r.int(1, 8), t = a + v + b; return frac(a, t, `Favoráveis ÷ possíveis: ${a} azuis em ${t} bolas = ${a}/${t}${mdc(a, t) > 1 ? " = " + fracStr(a, t) : ""}.`, `Uma urna tem ${a} bolas azuis, ${v} vermelhas e ${b} brancas. Qual é a probabilidade de sortear uma azul? (fração)`); }
      if (k === 1) { const [d, f] = r.pick([["um número par", 3], ["um número maior que 4", 2], ["um múltiplo de 3", 2], ["um número primo", 3], ["o número 6", 1]]); return frac(f, 6, `Num dado há 6 resultados. Favoráveis: ${f}. P = ${f}/6${f > 1 ? " = " + fracStr(f, 6) : ""}.`, `Lançando um dado comum, qual é a probabilidade de sair ${d}? (fração)`); }
      const [d, f] = r.pick([["um rei", 4], ["uma carta de copas", 13], ["uma figura (valete, dama ou rei)", 12], ["um ás vermelho", 2]]); return frac(f, 52, `O baralho tem 52 cartas. Favoráveis: ${f}. P = ${f}/52 = ${fracStr(f, 52)}.`, `De um baralho de 52 cartas, qual é a probabilidade de tirar ${d}? (fração)`); },
    prComp(r) { if (r.f() < 0.5) { const p = r.pick([5, 10, 12, 15, 20, 30, 35]); return num(`A probabilidade de chover amanhã é ${p}%. Qual é a probabilidade de NÃO chover, em %?`, 100 - p, `Evento complementar: 100% − ${p}% = ${100 - p}%.`); }
      const n = r.int(2, 4); return frac(2 ** n - 1, 2 ** n, `Calcule o contrário: nenhuma cara = todas coroas = (1/2)${sup(n)} = 1/${2 ** n}. Pelo menos uma: 1 − 1/${2 ** n} = ${2 ** n - 1}/${2 ** n}.`, `Lançando uma moeda ${n} vezes, qual é a probabilidade de sair pelo menos uma cara? (fração)`); },
    prIndep(r) { const k = r.int(0, 2);
      if (k === 0) return frac(1, 12, `Independentes: multiplique. P(cara) × P(6) = 1/2 × 1/6 = 1/12.`, `Lançam-se uma moeda e um dado. Qual é a probabilidade de sair cara e 6? (fração)`);
      if (k === 1) { const a = r.int(2, 6), b = r.int(2, 6), t = a + b; return frac(a * a, t * t, `Com reposição, as retiradas são independentes: ${a}/${t} × ${a}/${t} = ${a * a}/${t * t}${mdc(a * a, t * t) > 1 ? " = " + fracStr(a * a, t * t) : ""}.`, `Uma caixa tem ${a} bolas pretas e ${b} brancas. Tira-se uma, devolve-se e tira-se outra. Qual é a probabilidade de as duas serem pretas? (fração)`); }
      const [d, f, s] = r.pick([["sair um número par ou maior que 4", 4, "pares: 3 (2, 4, 6); maiores que 4: 2 (5, 6); o 6 está nos dois. 3 + 2 − 1 = 4"], ["sair um número ímpar ou o 2", 4, "ímpares: 3; o 2: 1; sem interseção. 3 + 1 = 4"], ["sair múltiplo de 2 ou de 3", 4, "múltiplos de 2: 3; de 3: 2; o 6 está nos dois. 3 + 2 − 1 = 4"]]);
      return frac(f, 6, `União: P(A ou B) = P(A) + P(B) − P(A e B). Num dado: ${s} casos. P = ${f}/6 = ${fracStr(f, 6)}.`, `Num dado comum, qual é a probabilidade de ${d}? (fração)`); },
    prCond(r) { const a = r.int(5, 40), b = r.int(5, 40), c = r.int(5, 40), d = r.int(5, 40), k = r.int(0, 1);
      const tab = `Pesquisa — Homens: ${a} sim, ${b} não · Mulheres: ${c} sim, ${d} não.`;
      return k === 0 ? frac(c, c + d, `Probabilidade condicional: o universo vira só as mulheres (${c} + ${d} = ${c + d}). Favoráveis: ${c}. P = ${c}/${c + d}${mdc(c, c + d) > 1 ? " = " + fracStr(c, c + d) : ""}.`, `${tab} Sorteando uma mulher, qual é a probabilidade de ela ter respondido sim? (fração)`)
        : frac(a, a + c, `Dado que respondeu sim, o universo são os ${a + c} que disseram sim. Homens entre eles: ${a}. P = ${a}/${a + c}${mdc(a, a + c) > 1 ? " = " + fracStr(a, a + c) : ""}.`, `${tab} Sabendo que a pessoa sorteada respondeu sim, qual é a probabilidade de ser homem? (fração)`);
    }
  };
  E.registrar(G);
  if (typeof module !== "undefined" && module.exports) module.exports = G;
})(typeof window !== "undefined" ? window : this);
