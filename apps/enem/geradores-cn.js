/* Geradores de exercícios das partes de cálculo e classificação de Física, Química e Biologia.
   Mesmo formato de geradores-mt.js. As partes só de conceito viram flashcards (fonte/dados/habilidades.json). */
(function (raiz) {
  "use strict";
  const E = typeof module !== "undefined" && module.exports ? require("./exercicios-logica.js") : raiz.Exercicios;
  const { fmt, fracStr, dinheiro, alternativas, fr, comNiveis } = E.H;
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const sup = n => String(n).split("").map(c => SUP[c] || c).join("");
  const r2 = x => Math.round(x * 100) / 100;
  const num = (p, r, sol, tol, extra) => Object.assign(tol == null ? { p, r, sol } : { p, r, sol, tol }, extra || {});
  const frac = (n, d, sol, p, extra) => Object.assign({ p, t: "frac", r: [n, d], sol }, extra || {});
  const alt = (r, p, certa, erradas, sol, extra) => Object.assign({ p, sol }, alternativas(r, certa, erradas), extra || {});
  /* banco de classificação: [enunciado, resposta]; as opções são todas as respostas possíveis */
  const banco = (r, B, pergunta, opcoes, explica) => { const [d, c] = r.pick(B); return alt(r, pergunta(d), c, opcoes, typeof explica === "function" ? explica(d, c) : explica + " Resposta: " + c + "."); };

  /* ---------- ajudantes de Biologia ---------- */
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const frS = (n, d) => { const t = fracStr(n, d); return t.includes("/") ? fr(t.split("/")[0], t.split("/")[1]) : t; };
  /* gametas com repetição (para contar as 4 ou 16 casas) e sem repetição (para escrever); mesma junção de visual.js */
  const gamC = g => (g.length === 2 ? [g[0], g[1]] : [g[0], g[1]].flatMap(x => [g[2], g[3]].map(y => x + y)));
  const gam = g => [...new Set(gamC(g))];
  const jn = (x, y) => { const pares = {}; (x + y).split("").forEach(c => (pares[c.toLowerCase()] ??= []).push(c)); return Object.keys(pares).sort().map(k => pares[k].sort().join("")).join(""); };
  const cruza = (p1, p2) => gamC(p1).flatMap(a => gamC(p2).map(b => jn(a, b)));
  const minus = a => (a[0] === a[0].toLowerCase() ? 1 : 0);
  const ordem = (a, b) => [a, b].sort((x, y) => (x === "Y") - (y === "Y") || minus(x) - minus(y) || (x < y ? -1 : x > y ? 1 : 0)).join("");
  const TRACOS = [
    { l: "A", ser: "ervilha", dom: "semente amarela", rec: "semente verde" }, { l: "B", ser: "coelho", dom: "pelo preto", rec: "pelo branco" },
    { l: "R", ser: "planta", dom: "flor roxa", rec: "flor branca" }, { l: "E", ser: "cobaia", dom: "pelo curto", rec: "pelo longo" },
    { l: "C", ser: "ervilha", dom: "planta alta", rec: "planta anã" }, { l: "M", ser: "pessoa", dom: "pigmentação normal", rec: "albinismo", hum: true }];
  const DIBRIDO = [{ ser: "ervilha", a: ["semente amarela", "semente verde"], b: ["semente lisa", "semente rugosa"] },
    { ser: "cobaia", a: ["pelo preto", "pelo branco"], b: ["pelo curto", "pelo longo"] }, { ser: "tomateiro", a: ["caule roxo", "caule verde"], b: ["folha recortada", "folha lisa"] }];
  /* sistema ABO e Rh */
  const ABO = ["O", "A", "B", "AB"], RECEBE = { O: ["O"], A: ["A", "O"], B: ["B", "O"], AB: ["O", "A", "B", "AB"] };
  const ANTIG = { O: "nenhum", A: "A", B: "B", AB: "A e B" }, ANTIC = { O: "anti-A e anti-B", A: "anti-B", B: "anti-A", AB: "nenhuma" };
  const ag = t => (t === "O" ? "nenhum antígeno" : "antígeno " + ANTIG[t]), ac = t => (t === "AB" ? "nenhum anticorpo" : ANTIC[t]);
  const lista = arr => { const l = ABO.filter(x => arr.includes(x)); return l.length === 1 ? "Só " + l[0] : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; };
  const daLista = op => op.replace("Só ", "").split(/, | e /);
  const OPC_ABO = ["Só O", "O e A", "O e B", "O, A, B e AB", "A e AB", "B e AB", "Só AB", "Só A"];
  function porqueABO(tp, doa) {
    const o = {}, certo = doa ? ABO.filter(x => RECEBE[x].includes(tp)) : RECEBE[tp];
    for (const op of OPC_ABO) { const l = daLista(op), sobra = l.find(x => !certo.includes(x)), falta = certo.find(x => !l.includes(x));
      if (sobra) o[op] = doa ? `O plasma de ${sobra} tem ${ANTIC[sobra]} e ataca o antígeno ${ANTIG[tp]} do sangue ${tp}.` : `${sobra} tem ${ag(sobra)}, e o plasma de ${tp} tem ${ANTIC[tp]}: as hemácias aglutinam.`;
      else if (falta) o[op] = doa ? `Incompleta: ${falta} também pode receber sangue ${tp}.` : `Incompleta: ${falta} também pode doar para ${tp}.`; }
    return o;
  }
  const TIPOS8 = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"];
  const recebe8 = t => TIPOS8.filter(o => RECEBE[t.slice(0, -1)].includes(o.slice(0, -1)) && (t.endsWith("+") || o.endsWith("−")));
  /* motivo de cada alternativa errada nas listas com Rh: o primeiro tipo que sobra ou que falta */
  function porque8(tp, doa, ops) {
    const certo = doa ? TIPOS8.filter(o => recebe8(o).includes(tp)) : recebe8(tp), o = {};
    for (const op of ops) { const l = op.split(", "), sobra = l.find(x => !certo.includes(x)), falta = certo.find(x => !l.includes(x));
      const [de, para] = doa ? [tp, sobra] : [sobra, tp];
      if (sobra) o[op] = `${de} não pode doar para ${para}: ` + (RECEBE[para.slice(0, -1)].includes(de.slice(0, -1)) ? "Rh+ doado a Rh− faz o receptor produzir anti-Rh." : `o plasma de ${para.slice(0, -1)} tem ${ANTIC[para.slice(0, -1)]}.`);
      else if (falta) o[op] = doa ? `Incompleta: ${tp} também pode doar para ${falta}.` : `Incompleta: ${falta} também pode doar para ${tp}.`; }
    return o;
  }
  const lista8 = arr => TIPOS8.filter(x => arr.includes(x)).join(", ");
  const CRUZ_ABO = [["Iᴬi", "ii"], ["Iᴬi", "Iᴮi"], ["IᴬIᴮ", "ii"], ["IᴬIᴮ", "IᴬIᴮ"], ["Iᴬi", "Iᴬi"], ["IᴬIᴮ", "Iᴬi"], ["Iᴮi", "IᴬIᴮ"], ["Iᴮi", "Iᴮi"], ["IᴬIᴬ", "Iᴮi"], ["IᴮIᴮ", "Iᴬi"], ["Iᴮi", "ii"]];
  const gamS = g => [...new Set(g.match(/I[ᴬᴮ]|i/g))];
  const fenS = z => (/Iᴬ/.test(z) && /Iᴮ/.test(z) ? "AB" : /Iᴬ/.test(z) ? "A" : /Iᴮ/.test(z) ? "B" : "O");
  /* [tipo da mãe, do pai, do 1º filho, genótipo deduzido da mãe, do pai] */
  const DEDUZ = [["A", "B", "O", "Iᴬi", "Iᴮi"], ["A", "A", "O", "Iᴬi", "Iᴬi"], ["B", "B", "O", "Iᴮi", "Iᴮi"], ["A", "O", "O", "Iᴬi", "ii"], ["B", "O", "O", "Iᴮi", "ii"], ["AB", "A", "B", "IᴬIᴮ", "Iᴬi"], ["B", "AB", "A", "Iᴮi", "IᴬIᴮ"], ["O", "A", "O", "ii", "Iᴬi"]];
  const CADEIAS = [["capim", "gafanhoto", "sapo", "cobra"], ["capim", "preá", "cobra", "gavião"], ["algas", "pequenos crustáceos", "sardinha", "atum"], ["milho", "rato", "cobra", "gavião"], ["fitoplâncton", "zooplâncton", "lambari", "garça"]];
  const FEM = ["cobra", "sardinha", "garça"], PLUR = ["algas", "pequenos crustáceos"];
  const art = c => (PLUR.includes(c) ? (c.startsWith("algas") ? "as " : "os ") : FEM.includes(c) ? "a " : "o ") + c;
  const ao = c => (PLUR.includes(c) ? (c.startsWith("algas") ? "às " : "aos ") : FEM.includes(c) ? "à " : "ao ") + c;
  const PATERN = [["O", "A", "A ou AB"], ["O", "B", "B ou AB"], ["A", "B", "B ou AB"], ["B", "A", "A ou AB"], ["A", "AB", "B ou AB"], ["B", "AB", "A ou AB"], ["O", "O", "A, B ou O (não AB)"]];
  /* daltonismo: [mãe, pai, num, den, pergunta, gametas da mãe, do pai, casas destacadas, conta] */
  const DALT = [
    ["XᴰXᵈ (portadora)", "XᴰY (normal)", 1, 4, "Qual é a probabilidade de nascer um menino daltônico, entre todos os filhos possíveis?", ["Xᴰ", "Xᵈ"], ["Xᴰ", "Y"], ["XᵈY"], "Menino daltônico (XᵈY): 1 das 4 casas = 1/4."],
    ["XᴰXᵈ (portadora)", "XᴰY (normal)", 1, 2, "Sabendo que nasceu um menino, qual é a probabilidade de ele ser daltônico?", ["Xᴰ", "Xᵈ"], ["Xᴰ", "Y"], ["XᵈY"], "Só os meninos contam: XᴰY e XᵈY. Daltônico: 1 de 2 = 1/2."],
    ["XᴰXᵈ (portadora)", "XᴰY (normal)", 1, 4, "Qual é a probabilidade de nascer uma menina portadora (XᴰXᵈ), entre todos os filhos possíveis?", ["Xᴰ", "Xᵈ"], ["Xᴰ", "Y"], ["XᴰXᵈ"], "Menina portadora (XᴰXᵈ): 1 das 4 casas = 1/4. Nenhuma menina é daltônica: todas recebem o Xᴰ do pai."],
    ["XᴰXᵈ (portadora)", "XᵈY (daltônico)", 1, 4, "Qual é a probabilidade de nascer uma menina daltônica, entre todos os filhos possíveis?", ["Xᴰ", "Xᵈ"], ["Xᵈ", "Y"], ["XᵈXᵈ"], "Menina daltônica (XᵈXᵈ): 1 das 4 casas = 1/4."],
    ["XᴰXᵈ (portadora)", "XᵈY (daltônico)", 1, 2, "Sabendo que nasceu uma menina, qual é a probabilidade de ela ser daltônica?", ["Xᴰ", "Xᵈ"], ["Xᵈ", "Y"], ["XᵈXᵈ"], "Só as meninas contam: XᴰXᵈ e XᵈXᵈ. Daltônica: 1 de 2 = 1/2."],
    ["XᵈXᵈ (daltônica)", "XᴰY (normal)", 1, 2, "Qual é a probabilidade de um filho deles (menino ou menina) ser daltônico?", ["Xᵈ"], ["Xᴰ", "Y"], ["XᵈY"], "Filhos: XᴰXᵈ (menina portadora) e XᵈY (menino daltônico). Daltônicos: 1 de 2 = 1/2; todos os meninos são daltônicos."]];
  const CONCEITO_ENERGIA = [
    { p: "Por que as cadeias alimentares raramente passam de 4 ou 5 níveis tróficos?", c: "A energia diminui a cada nível: a maior parte é gasta na respiração e perdida como calor", e: ["Os predadores de topo comem pouco", "Os decompositores não reciclam a matéria", "A energia aumenta a cada nível e sobra para poucos", "Os produtores só fazem fotossíntese de dia"],
      dica: "Pense no que acontece com a energia em cada passagem de nível.", passos: ["Só cerca de 10% passa de um nível ao seguinte.", "Depois de 4 ou 5 passagens, sobra tão pouco que não sustenta outro nível."],
      porque: { "A energia aumenta a cada nível e sobra para poucos": "É o contrário: a energia diminui a cada nível.", "Os decompositores não reciclam a matéria": "Eles reciclam a matéria; quem não é reciclada é a energia." }, vis: [{ t: "piramide", un: "kcal", niveis: [{ rot: "Produtores", v: 10000 }, { rot: "Consumidor 1º", v: 1000 }, { rot: "Consumidor 2º", v: 100 }, { rot: "Consumidor 3º", v: 10 }] }] },
    { p: "Um inseticida que não se degrada (como o DDT) foi aplicado numa lavoura. Em qual ser da cadeia a concentração por quilo de corpo tende a ser maior?", c: "No predador do topo, como o gavião", e: ["Nas plantas, que receberam o produto direto", "Nos insetos herbívoros", "Igual em todos os níveis", "Nos decompositores do solo"],
      dica: "Cada predador come muitas presas ao longo da vida e não elimina o produto.", passos: ["O produto se acumula no corpo e não é eliminado (bioacumulação).", "Cada nível come muita biomassa do nível de baixo: a concentração aumenta subindo a cadeia (magnificação trófica)."],
      porque: { "Nas plantas, que receberam o produto direto": "Recebem primeiro, mas cada consumidor junta o que estava em muitas plantas.", "Igual em todos os níveis": "Não: o produto se concentra subindo a cadeia." }, vis: [{ t: "piramide", un: "ppm", tit: "Concentração do inseticida", foco: 3, niveis: [{ rot: "Plantas", v: 0.04 }, { rot: "Insetos", v: 0.4 }, { rot: "Pássaros", v: 4 }, { rot: "Gavião", v: 40 }] }] },
    { p: "Numa única árvore vivem milhares de pulgões e, sobre eles, centenas de joaninhas. Como fica a pirâmide de NÚMEROS dessa cadeia?", c: "Invertida na base: 1 produtor embaixo e milhares de consumidores acima", e: ["Normal, com a base larga", "Igual à pirâmide de energia", "Não é possível montar pirâmide de números", "Invertida, como sempre acontece com a de energia"],
      dica: "Conte os indivíduos de cada nível: quantas árvores e quantos pulgões?", passos: ["Produtor: 1 árvore. Herbívoros: milhares de pulgões. Carnívoros: centenas de joaninhas.", "A base (1) é menor que o nível de cima: a pirâmide de números fica invertida.", "A de energia nunca inverte: a árvore tem muito mais energia que os pulgões juntos."],
      porque: { "Invertida, como sempre acontece com a de energia": "A pirâmide de energia nunca é invertida.", "Igual à pirâmide de energia": "A de energia é normal; a de números aqui é invertida." } },
    { p: "Qual pirâmide ecológica NUNCA pode ser invertida?", c: "A de energia", e: ["A de números", "A de biomassa", "Todas podem ser invertidas", "Nenhuma pode ser invertida"],
      dica: "Algum nível pode ter mais energia que o nível que o alimenta?", passos: ["Cada nível só recebe parte da energia do nível de baixo.", "Números (uma árvore e muitos insetos) e biomassa (fitoplâncton que se renova rápido) podem inverter; energia, nunca."],
      porque: { "A de números": "Inverte: uma árvore sustenta milhares de insetos.", "A de biomassa": "Pode inverter no mar: o fitoplâncton tem pouca massa num instante, mas se renova muito rápido." } }];

  const G = {
    /* ================= Física ================= */
    fiEscVet(r) { return banco(r, [["Massa", "Escalar"], ["Temperatura", "Escalar"], ["Tempo", "Escalar"], ["Energia", "Escalar"], ["Volume", "Escalar"], ["Força", "Vetorial"], ["Velocidade", "Vetorial"], ["Aceleração", "Vetorial"], ["Peso", "Vetorial"], ["Deslocamento", "Vetorial"], ["Impulso", "Vetorial"], ["Distância percorrida", "Escalar"]],
      d => `${d} é uma grandeza:`, ["Escalar", "Vetorial"], "Escalar: basta o número e a unidade (massa, tempo, energia). Vetorial: precisa também de direção e sentido (força, velocidade, peso)."); },
    fiSI(r) { return banco(r, [["Comprimento", "metro (m)"], ["Massa", "quilograma (kg)"], ["Tempo", "segundo (s)"], ["Força", "newton (N)"], ["Energia", "joule (J)"], ["Potência", "watt (W)"], ["Temperatura", "kelvin (K)"], ["Corrente elétrica", "ampère (A)"], ["Pressão", "pascal (Pa)"]],
      d => `Qual é a unidade de ${d.toLowerCase()} no Sistema Internacional?`, ["metro (m)", "quilograma (kg)", "segundo (s)", "newton (N)", "joule (J)", "watt (W)", "kelvin (K)", "ampère (A)", "pascal (Pa)", "grama (g)", "quilômetro por hora (km/h)", "caloria (cal)"],
      "SI: m, kg, s, A, K (fundamentais); N, J, W, Pa (derivadas). Grama, km/h e caloria não são do SI."); },
    fiConv(r) { const v = r.pick([18, 36, 54, 72, 90, 108, 126, 144]), ida = r.f() < 0.5;
      return ida ? num(`${v} km/h = quantos m/s?`, v / 3.6, `De km/h para m/s, divida por 3,6: ${v} ÷ 3,6 = ${fmt(v / 3.6)} m/s.`, 1e-6) : num(`${fmt(v / 3.6)} m/s = quantos km/h?`, v, `De m/s para km/h, multiplique por 3,6: ${fmt(v / 3.6)} × 3,6 = ${v} km/h.`, 1e-6); },
    fiDerivada(r) { return banco(r, [["newton (N)", "kg · m/s²"], ["joule (J)", "kg · m²/s²"], ["watt (W)", "J/s"], ["pascal (Pa)", "N/m²"], ["volt (V)", "W/A"], ["coulomb (C)", "A · s"]],
      d => `A unidade ${d} equivale a:`, ["kg · m/s²", "kg · m²/s²", "J/s", "N/m²", "W/A", "A · s", "kg · m/s", "m/s"],
      "Monte pela fórmula: F = m·a (kg·m/s²); E = F·d (N·m = kg·m²/s²); P = E/t (J/s); p = F/A (N/m²); Q = i·t (A·s); U = P/i (W/A)."); },
    fiOrdem(r) { const m = r.int(10, 99) / 10, e = r.int(-6, 9), og = m >= 3.16 ? e + 1 : e, val = m * 10 ** e;
      return num(`Qual é a ordem de grandeza de ${e >= 0 ? fmt(Math.round(val)) : fmt(val, 9)}? (diga o expoente de 10)`, og, `Em notação científica: ${fmt(m)} × 10${sup(e)}. Como ${fmt(m)} ${m >= 3.16 ? "≥" : "<"} 3,16 (√10), a ordem de grandeza é 10${sup(og)}.`); },
    fiVm(r) { const k = r.int(0, 1);
      if (k === 0) { const v = r.pick([40, 50, 60, 80, 90, 100]), t = r.pick([1.5, 2, 2.5, 3, 4]); return num(`Um ônibus percorre ${fmt(v * t)} km em ${fmt(t)} h. Qual é a velocidade média, em km/h?`, v, `vm = Δs/Δt = ${fmt(v * t)} ÷ ${fmt(t)} = ${v} km/h.`); }
      const v1 = r.pick([40, 60, 80]), v2 = r.pick([60, 80, 120]), t1 = r.int(1, 3), t2 = r.int(1, 3), vm = (v1 * t1 + v2 * t2) / (t1 + t2);
      return num(`Um carro anda ${t1} h a ${v1} km/h e depois ${t2} h a ${v2} km/h. Qual é a velocidade média da viagem toda, em km/h? (até 2 casas)`, r2(vm), `Distância total: ${v1 * t1} + ${v2 * t2} = ${v1 * t1 + v2 * t2} km. Tempo total: ${t1 + t2} h. vm = ${v1 * t1 + v2 * t2} ÷ ${t1 + t2} = ${fmt(vm, 2)} km/h (não é a média das velocidades).`, 0.011); },
    fiMRUV(r) { const k = r.int(0, 2);
      if (k === 0) { const v0 = r.int(0, 10), a = r.int(1, 5), t = r.int(2, 10); return num(`Um corpo parte com ${v0} m/s e acelera ${a} m/s². Qual é a velocidade após ${t} s, em m/s?`, v0 + a * t, `v = v₀ + a·t = ${v0} + ${a} × ${t} = ${v0 + a * t} m/s.`); }
      if (k === 1) { const a = r.int(1, 6) * 2, t = r.int(2, 10); return num(`Um carro parte do repouso com aceleração de ${a} m/s². Que distância percorre em ${t} s, em m?`, a * t * t / 2, `s = v₀t + at²/2 = 0 + ${a} × ${t * t} ÷ 2 = ${a * t * t / 2} m.`); }
      const v = r.pick([10, 20, 30]), a = r.pick([2, 4, 5]); return num(`Um carro a ${v} m/s freia com desaceleração de ${a} m/s² até parar. Que distância percorre freando, em m?`, v * v / (2 * a), `Torricelli: v² = v₀² + 2aΔs → 0 = ${v * v} − 2 × ${a} × Δs → Δs = ${v * v} ÷ ${2 * a} = ${fmt(v * v / (2 * a))} m.`, 1e-6); },
    fiQueda(r) { const t = r.int(1, 6), k = r.int(0, 1);
      return k === 0 ? num(`Use g = 10 m/s². Uma pedra cai do repouso durante ${t} s. Qual é a velocidade ao chegar ao chão, em m/s?`, 10 * t, `Queda livre: v = g·t = 10 × ${t} = ${10 * t} m/s.`)
        : num(`Use g = 10 m/s². Uma pedra cai do repouso e leva ${t} s para chegar ao chão. De que altura caiu, em m?`, 5 * t * t, `h = g·t²/2 = 10 × ${t * t} ÷ 2 = ${5 * t * t} m.`); },
    fiNewton(r) { return banco(r, [["Num ônibus que freia de repente, os passageiros são jogados para a frente.", "1ª lei (inércia)"], ["Quanto maior a força no carrinho, maior a aceleração dele.", "2ª lei (F = m·a)"], ["Ao nadar, você empurra a água para trás e é empurrado para a frente.", "3ª lei (ação e reação)"],
        ["Um foguete expele gases para baixo e sobe.", "3ª lei (ação e reação)"], ["Um caminhão carregado demora mais para acelerar que um vazio, com a mesma força.", "2ª lei (F = m·a)"], ["Uma toalha puxada rápido deixa a louça parada na mesa.", "1ª lei (inércia)"], ["Ao chutar uma parede, o pé dói.", "3ª lei (ação e reação)"], ["Sem atrito, um disco no gelo continuaria deslizando em linha reta para sempre.", "1ª lei (inércia)"]],
      d => `${d} Qual lei de Newton explica?`, ["1ª lei (inércia)", "2ª lei (F = m·a)", "3ª lei (ação e reação)"], "1ª: um corpo mantém seu estado se a força resultante é zero. 2ª: F = m·a. 3ª: toda ação tem reação de mesma intensidade, sentido oposto e em corpos diferentes."); },
    fiFma(r) { const k = r.int(0, 2), m = r.int(2, 50), a = r.int(1, 8);
      if (k === 0) return num(`Qual força resultante é necessária para dar aceleração de ${a} m/s² a um corpo de ${m} kg, em N?`, m * a, `F = m·a = ${m} × ${a} = ${m * a} N.`);
      if (k === 1) return num(`Uma força resultante de ${m * a} N age sobre um corpo de ${m} kg. Qual é a aceleração, em m/s²?`, a, `a = F/m = ${m * a} ÷ ${m} = ${a} m/s².`);
      const F1 = r.int(20, 80), F2 = r.int(5, F1 - 5), mm = r.pick([2, 5, 10]); return num(`Duas forças opostas, de ${F1} N e ${F2} N, agem num bloco de ${mm} kg. Qual é a aceleração, em m/s²?`, (F1 - F2) / mm, `Resultante: ${F1} − ${F2} = ${F1 - F2} N (forças opostas se subtraem). a = ${F1 - F2} ÷ ${mm} = ${fmt((F1 - F2) / mm)} m/s².`, 1e-6); },
    fiEnergia(r) { const k = r.int(0, 2);
      if (k === 0) { const m = r.int(1, 10) * 100, v = r.pick([10, 20, 30]); return num(`Qual é a energia cinética de um carro de ${fmt(m)} kg a ${v} m/s, em J?`, m * v * v / 2, `Ec = m·v²/2 = ${fmt(m)} × ${v * v} ÷ 2 = ${fmt(m * v * v / 2)} J.`); }
      if (k === 1) { const m = r.int(2, 80), h = r.int(2, 50); return num(`Use g = 10 m/s². Qual é a energia potencial gravitacional de um corpo de ${m} kg a ${h} m de altura, em J?`, m * 10 * h, `Ep = m·g·h = ${m} × 10 × ${h} = ${fmt(m * 10 * h)} J.`); }
      const kk = r.pick([100, 200, 400, 500, 1000]), x = r.pick([0.1, 0.2, 0.3, 0.5]); return num(`Uma mola de constante ${kk} N/m é comprimida ${fmt(x)} m. Qual é a energia elástica, em J?`, r2(kk * x * x / 2), `Ee = k·x²/2 = ${kk} × ${fmt(x * x)} ÷ 2 = ${fmt(kk * x * x / 2)} J.`, 1e-6); },
    fiConserv(r) { const h = r.pick([5, 20, 45, 80]), v = Math.sqrt(20 * h);
      return r.f() < 0.5 ? num(`Use g = 10 m/s² e despreze atritos. Um carrinho parte do repouso a ${h} m de altura numa montanha-russa. Qual é a velocidade no ponto mais baixo, em m/s?`, v, `Ep vira Ec: m·g·h = m·v²/2 → v = √(2gh) = √(2 × 10 × ${h}) = √${20 * h} = ${v} m/s. A massa não importa.`)
        : num(`Use g = 10 m/s² e despreze atritos. Uma bola é lançada para cima a ${v} m/s. Qual altura máxima atinge, em m?`, h, `Ec vira Ep: v²/2 = g·h → h = ${v * v} ÷ 20 = ${h} m.`); },
    fiTrabPot(r) { const k = r.int(0, 2);
      if (k === 0) { const F = r.int(10, 200), d = r.int(2, 30); return num(`Uma força de ${F} N empurra uma caixa por ${d} m, na direção do movimento. Qual é o trabalho, em J?`, F * d, `τ = F·d = ${F} × ${d} = ${fmt(F * d)} J.`); }
      if (k === 1) { const E = r.int(2, 60) * 100, t = r.pick([2, 4, 5, 10, 20]); return num(`Um motor realiza ${fmt(E)} J de trabalho em ${t} s. Qual é a potência, em W?`, E / t, `P = τ/Δt = ${fmt(E)} ÷ ${t} = ${fmt(E / t)} W.`, 1e-6); }
      const m = r.int(5, 60), h = r.int(2, 20), t = r.pick([2, 4, 5, 10]); return num(`Use g = 10 m/s². Um guindaste ergue ${m} kg a ${h} m de altura em ${t} s. Qual é a potência média, em W?`, m * 10 * h / t, `Trabalho = m·g·h = ${fmt(m * 10 * h)} J. P = ${fmt(m * 10 * h)} ÷ ${t} = ${fmt(m * 10 * h / t)} W.`, 1e-6); },
    fiKwh(r) { const P = r.pick([100, 1000, 1500, 2000, 4000, 5500]), h = r.pick([0.5, 1, 2, 3, 4]), d = 30, kwh = P / 1000 * h * d;
      return num(`Um aparelho de ${fmt(P)} W fica ligado ${fmt(h)} h por dia durante ${d} dias. Quanto consome, em kWh?`, kwh, `E = P·t = ${fmt(P / 1000)} kW × ${fmt(h * d)} h = ${fmt(kwh)} kWh (W ÷ 1.000 vira kW).`, 1e-6); },
    fiTemp(r) { const k = r.int(0, 2);
      if (k === 0) { const c = r.int(-4, 20) * 5; return num(`${c} °C = quantos °F?`, c * 9 / 5 + 32, `C/5 = (F − 32)/9 → F = ${c} × 9/5 + 32 = ${fmt(c * 9 / 5 + 32)} °F.`, 1e-6); }
      if (k === 1) { const c = r.int(-10, 20) * 5, f = c * 9 / 5 + 32; return num(`${fmt(f)} °F = quantos °C?`, c, `C = (F − 32) × 5/9 = (${fmt(f)} − 32) × 5/9 = ${c} °C.`, 1e-6); }
      const c = r.int(-50, 120); return r.f() < 0.5 ? num(`${c} °C = quantos kelvin?`, c + 273, `K = C + 273 = ${c + 273} K.`) : num(`${c + 273} K = quantos °C?`, c, `C = K − 273 = ${c} °C.`); },
    fiCalor(r) { const k = r.int(0, 2);
      if (k === 0) { const m = r.int(1, 20) * 50, dt = r.int(2, 16) * 5; return num(`Quantas calorias são necessárias para aquecer ${m} g de água de ${20} °C para ${20 + dt} °C? (c = 1 cal/g·°C)`, m * dt, `Q = m·c·ΔT = ${m} × 1 × ${dt} = ${fmt(m * dt)} cal.`); }
      if (k === 1) { const m = r.int(1, 20) * 10; return num(`Quantas calorias são necessárias para derreter ${m} g de gelo a 0 °C? (L = 80 cal/g)`, m * 80, `Mudança de estado: a temperatura não muda. Q = m·L = ${m} × 80 = ${fmt(m * 80)} cal.`); }
      const m = r.pick([100, 200, 500]), c = r.pick([0.1, 0.2, 0.5]), Q = m * c * r.pick([10, 20, 30]); return num(`Um bloco de ${m} g recebe ${fmt(Q)} cal e sua temperatura sobe ${fmt(Q / (m * c))} °C. Qual é o calor específico, em cal/g·°C?`, c, `c = Q/(m·ΔT) = ${fmt(Q)} ÷ (${m} × ${fmt(Q / (m * c))}) = ${fmt(c)} cal/g·°C.`, 1e-6); },
    fiPropag(r) { return banco(r, [["O cabo de uma panela de metal esquenta.", "Condução"], ["O ar quente sobe e o frio desce numa sala com aquecedor.", "Convecção"], ["O calor do Sol chega à Terra pelo espaço vazio.", "Irradiação"], ["O congelador fica no alto da geladeira para o ar frio descer e circular.", "Convecção"],
        ["Você sente o calor de uma fogueira à distância.", "Irradiação"], ["Uma colher de metal na sopa quente esquenta até a ponta.", "Condução"], ["As brisas do mar e da terra no litoral.", "Convecção"], ["A estufa de plantas esquenta com a luz do Sol.", "Irradiação"], ["Encostar a mão num metal gelado e sentir frio.", "Condução"]],
      d => `${d} Qual processo de propagação de calor predomina?`, ["Condução", "Convecção", "Irradiação"], "Condução: de partícula a partícula, típica de sólidos. Convecção: correntes de fluido (ar, água) quente sobe e frio desce. Irradiação: ondas eletromagnéticas, funciona até no vácuo."); },
    fiDilat(r) { const L = r.pick([10, 20, 50, 100, 200]), a = r.pick([1.2e-5, 2.4e-5, 1.7e-5]), dt = r.pick([20, 30, 40, 50]), dL = L * a * dt;
      return num(`Uma barra de ${L} m, com coeficiente de dilatação linear ${fmt(a * 1e5)} × 10⁻⁵ °C⁻¹, é aquecida em ${dt} °C. Quanto ela dilata, em milímetros?`, Math.round(dL * 1e6) / 1e3, `ΔL = L₀·α·ΔT = ${L} × ${fmt(a * 1e5)} × 10⁻⁵ × ${dt} = ${fmt(dL, 5)} m = ${fmt(dL * 1000, 3)} mm.`, 1e-6); },
    fiPrimeiraLei(r) { const Q = r.int(2, 20) * 100, t = r.int(1, Q / 100 - 1) * 100, k = r.int(0, 1);
      return k === 0 ? num(`Um gás recebe ${fmt(Q)} J de calor e realiza ${fmt(t)} J de trabalho. Qual é a variação da energia interna, em J?`, Q - t, `1ª lei: ΔU = Q − τ = ${fmt(Q)} − ${fmt(t)} = ${fmt(Q - t)} J. O calor que entra vira trabalho ou aumenta a energia interna.`)
        : num(`Um gás recebe ${fmt(Q)} J de calor e sua energia interna aumenta ${fmt(Q - t)} J. Quanto trabalho ele realiza, em J?`, t, `τ = Q − ΔU = ${fmt(Q)} − ${fmt(Q - t)} = ${fmt(t)} J.`); },
    fiRend(r) { const Q = r.int(2, 20) * 500, p = r.pick([20, 25, 30, 40, 50]), t = Q * p / 100;
      return r.f() < 0.5 ? num(`Uma máquina térmica recebe ${fmt(Q)} J da fonte quente e realiza ${fmt(t)} J de trabalho. Qual é o rendimento, em %?`, p, `η = τ/Q = ${fmt(t)} ÷ ${fmt(Q)} = ${fmt(p / 100)} = ${p}%. O resto (${fmt(Q - t)} J) vai para a fonte fria.`, 1e-6)
        : num(`Uma máquina de rendimento ${p}% recebe ${fmt(Q)} J por ciclo. Quanto calor ela rejeita para a fonte fria, em J?`, Q - t, `Trabalho: ${p}% de ${fmt(Q)} = ${fmt(t)} J. Rejeitado: ${fmt(Q)} − ${fmt(t)} = ${fmt(Q - t)} J.`); },
    fiEspelho(r) { return banco(r, [["Espelho de banheiro (imagem do mesmo tamanho)", "Plano"], ["Espelho de maquiagem que aumenta o rosto", "Côncavo"], ["Retrovisor de moto que amplia o campo de visão", "Convexo"], ["Espelho de segurança em garagens e lojas", "Convexo"], ["Refletor de lanterna e farol de carro", "Côncavo"], ["Antena parabólica (concentra os sinais)", "Côncavo"], ["Espelho de provador de roupas", "Plano"]],
      d => `${d}: que tipo de espelho é?`, ["Plano", "Côncavo", "Convexo"], "Plano: imagem igual e virtual. Côncavo: amplia de perto e concentra luz (faróis, maquiagem). Convexo: imagem menor e campo de visão maior (retrovisores, segurança)."); },
    fiVisao(r) { return banco(r, [["Miopia (não enxerga bem de longe)", "Lente divergente"], ["Hipermetropia (não enxerga bem de perto)", "Lente convergente"], ["Presbiopia, a vista cansada da idade", "Lente convergente"], ["Lupa para ler letras pequenas", "Lente convergente"], ["Olho alongado, imagem se forma antes da retina", "Lente divergente"], ["Olho curto, imagem se forma depois da retina", "Lente convergente"]],
      d => `${d}: qual lente corrige ou é usada?`, ["Lente divergente", "Lente convergente", "Lente cilíndrica"], "Miopia: imagem antes da retina, corrige com divergente. Hipermetropia e presbiopia: imagem depois da retina, corrige com convergente. Astigmatismo é que usa lente cilíndrica."); },
    fiOnda(r) { const k = r.int(0, 2);
      if (k === 0) { const l = r.pick([0.5, 1, 1.5, 2, 3, 4]), f = r.pick([10, 50, 100, 170, 200, 340]); return num(`Uma onda tem comprimento ${fmt(l)} m e frequência ${f} Hz. Qual é a velocidade, em m/s?`, l * f, `v = λ·f = ${fmt(l)} × ${f} = ${fmt(l * f)} m/s.`, 1e-6); }
      if (k === 1) { const f = r.pick([85, 170, 340, 680, 1700]); return num(`O som se propaga no ar a 340 m/s. Qual é o comprimento de onda de um som de ${f} Hz, em m?`, 340 / f, `λ = v/f = 340 ÷ ${f} = ${fmt(340 / f)} m.`, 1e-6); }
      const f = r.pick([100, 88, 98, 105]); return num(`Uma rádio FM transmite em ${f} MHz. Use c = 3 × 10⁸ m/s. Qual é o comprimento de onda, em m? (até 2 casas)`, r2(3e8 / (f * 1e6)), `λ = c/f = 3 × 10⁸ ÷ (${f} × 10⁶) = ${fmt(3e8 / (f * 1e6), 2)} m. (1 MHz = 10⁶ Hz)`, 0.011); },
    fiTipoOnda(r) { return banco(r, [["Som", "Mecânica"], ["Luz", "Eletromagnética"], ["Onda no mar", "Mecânica"], ["Raio X", "Eletromagnética"], ["Micro-ondas do forno", "Eletromagnética"], ["Ultrassom", "Mecânica"], ["Sinal de Wi-Fi", "Eletromagnética"], ["Terremoto (onda sísmica)", "Mecânica"], ["Ondas de rádio", "Eletromagnética"]],
      d => `${d} é uma onda:`, ["Mecânica", "Eletromagnética"], "Mecânica precisa de um meio material (não passa no vácuo): som, ondas do mar, sísmicas. Eletromagnética passa no vácuo, a 3 × 10⁸ m/s: luz, rádio, raio X, micro-ondas."); },
    fiSom(r) { return banco(r, [["Diferença entre um som grave e um agudo", "Altura (frequência)"], ["Diferença entre um som forte e um fraco (volume)", "Intensidade (amplitude)"], ["Diferença entre a mesma nota tocada num violão e num piano", "Timbre (forma da onda)"], ["Voz feminina costuma ser mais aguda que a masculina", "Altura (frequência)"], ["Medida em decibéis (dB)", "Intensidade (amplitude)"], ["Reconhecer a voz de alguém ao telefone", "Timbre (forma da onda)"]],
      d => `${d}: qual qualidade do som?`, ["Altura (frequência)", "Intensidade (amplitude)", "Timbre (forma da onda)"], "Altura: grave ou agudo (frequência). Intensidade: forte ou fraco (amplitude, decibéis). Timbre: o que diferencia instrumentos e vozes na mesma nota."); },
    fiOhm(r) { const k = r.int(0, 2), R = r.pick([2, 4, 5, 10, 20, 50]), i = r.pick([0.5, 1, 2, 3, 4]), U = R * i;
      if (k === 0) return num(`Um resistor de ${R} Ω é percorrido por ${fmt(i)} A. Qual é a tensão, em V?`, U, `Lei de Ohm: U = R·i = ${R} × ${fmt(i)} = ${fmt(U)} V.`, 1e-6);
      if (k === 1) return num(`Um aparelho ligado em ${fmt(U)} V é percorrido por ${fmt(i)} A. Qual é a potência, em W?`, U * i, `P = U·i = ${fmt(U)} × ${fmt(i)} = ${fmt(U * i)} W.`, 1e-6);
      const P = r.pick([1100, 2200, 4400, 5500]), V = r.pick([110, 220]); return num(`Um chuveiro de ${fmt(P)} W funciona em ${V} V. Qual é a corrente, em A?`, P / V, `i = P/U = ${fmt(P)} ÷ ${V} = ${fmt(P / V)} A.`, 1e-6); },
    fiConta(r) { const P = r.pick([1000, 2000, 4000, 5000, 5500]), min = r.pick([10, 15, 20, 30]), d = 30, pr = r.pick([0.5, 0.6, 0.8, 1]), kwh = P / 1000 * (min / 60) * d;
      return num(`Um chuveiro de ${fmt(P)} W é usado ${min} minutos por dia, durante ${d} dias. O kWh custa ${dinheiro(pr)}. Quanto custa esse uso, em reais?`, r2(kwh * pr), `Tempo: ${min} min = ${fmt(min / 60, 3)} h por dia → ${fmt(min / 60 * d)} h no mês. Energia: ${fmt(P / 1000)} kW × ${fmt(min / 60 * d)} h = ${fmt(kwh)} kWh. Custo: ${fmt(kwh)} × ${fmt(pr)} = ${dinheiro(kwh * pr)}.`, 0.011); },
    fiCircuito(r) { const a = r.pick([2, 3, 4, 6, 10, 12]), b = r.pick([3, 4, 6, 12, 15, 20]), serie = r.f() < 0.5;
      return serie ? num(`Dois resistores de ${a} Ω e ${b} Ω estão em série. Qual é a resistência equivalente, em Ω?`, a + b, `Em série, soma: ${a} + ${b} = ${a + b} Ω. A corrente é a mesma nos dois.`)
        : num(`Dois resistores de ${a} Ω e ${b} Ω estão em paralelo. Qual é a resistência equivalente, em Ω? (até 2 casas)`, r2(a * b / (a + b)), `Em paralelo (dois resistores): produto ÷ soma = ${a * b} ÷ ${a + b} = ${fmt(a * b / (a + b), 2)} Ω. Fica menor que o menor resistor; a tensão é a mesma nos dois (como nas tomadas de casa).`, 0.011); },

    /* ================= Química ================= */
    quFisQui(r) { return banco(r, [["Gelo derretendo", "Físico"], ["Ferro enferrujando", "Químico"], ["Papel queimando", "Químico"], ["Água fervendo", "Físico"], ["Açúcar dissolvido no café", "Físico"], ["Comida apodrecendo", "Químico"], ["Vidro quebrando", "Físico"], ["Bolo assando no forno", "Químico"], ["Leite azedando", "Químico"], ["Amassar uma lata", "Físico"], ["Comprimido efervescente na água (solta gás)", "Químico"], ["Evaporação do álcool", "Físico"]],
      d => `${d} é um fenômeno:`, ["Físico", "Químico"], "Físico: muda forma ou estado, mas a substância continua a mesma. Químico: forma substância nova (sinais: gás, mudança de cor, cheiro, luz, calor)."); },
    quDens(r) { const k = r.int(0, 2), d = r.pick([0.8, 1, 1.2, 2.7, 7.9, 11.3, 13.6]), V = r.int(2, 50) * 5;
      if (k === 0) return num(`Um objeto tem ${fmt(d * V)} g e ocupa ${V} cm³. Qual é a densidade, em g/cm³?`, d, `d = m/V = ${fmt(d * V)} ÷ ${V} = ${fmt(d)} g/cm³.`, 1e-6);
      if (k === 1) return num(`Um líquido tem densidade ${fmt(d)} g/cm³. Qual é a massa de ${V} cm³ dele, em g?`, d * V, `m = d·V = ${fmt(d)} × ${V} = ${fmt(d * V)} g.`, 1e-6);
      return alt(r, `Um material de densidade ${fmt(d)} g/cm³ é colocado na água (1 g/cm³). O que acontece?`, d > 1 ? "Afunda" : d < 1 ? "Flutua" : "Fica em equilíbrio no meio da água", ["Afunda", "Flutua", "Fica em equilíbrio no meio da água"], `Mais denso que a água afunda; menos denso flutua. ${fmt(d)} ${d > 1 ? ">" : d < 1 ? "<" : "="} 1.`); },
    quMistura(r) { return banco(r, [["Água pura", "Substância pura"], ["Gás oxigênio (O₂)", "Substância pura"], ["Água com sal dissolvido", "Mistura homogênea"], ["Ar filtrado", "Mistura homogênea"], ["Água e óleo", "Mistura heterogênea"], ["Granito", "Mistura heterogênea"], ["Álcool 70%", "Mistura homogênea"], ["Água com areia", "Mistura heterogênea"], ["Ouro 24 quilates", "Substância pura"], ["Água gaseificada com bolhas", "Mistura heterogênea"], ["Gasolina", "Mistura homogênea"]],
      d => `${d} é:`, ["Substância pura", "Mistura homogênea", "Mistura heterogênea"], "Substância pura: um só tipo de partícula, temperatura de fusão e ebulição constantes. Homogênea: uma fase só (não se vê a diferença). Heterogênea: duas ou mais fases visíveis."); },
    quSep(r) { return banco(r, [["Separar areia da água", "Filtração"], ["Obter água pura da água do mar", "Destilação simples"], ["Separar água e óleo", "Decantação (funil de separação)"], ["Separar os componentes do petróleo", "Destilação fracionada"], ["Separar limalha de ferro da areia", "Separação magnética"], ["Coar o café", "Filtração"], ["Separar álcool da água", "Destilação fracionada"], ["Obter sal nas salinas", "Evaporação"], ["Separar o soro do sangue (rápido, por rotação)", "Centrifugação"]],
      d => `${d}: qual método?`, ["Filtração", "Destilação simples", "Decantação (funil de separação)", "Destilação fracionada", "Separação magnética", "Evaporação", "Centrifugação"],
      "Sólido + líquido insolúvel: filtração. Líquidos que não se misturam: decantação. Sólido dissolvido: destilação simples (quer o líquido) ou evaporação (quer o sólido). Líquidos misturados: destilação fracionada. Ímã: separação magnética."); },
    quAtomo(r) { const E = [["C", 6, 12], ["N", 7, 14], ["O", 8, 16], ["Na", 11, 23], ["Mg", 12, 24], ["Al", 13, 27], ["Cl", 17, 35], ["K", 19, 39], ["Ca", 20, 40], ["Fe", 26, 56], ["S", 16, 32]], [s, Z, A] = r.pick(E), k = r.int(0, 2);
      if (k === 0) return num(`Um átomo de ${s} tem número atômico ${Z} e número de massa ${A}. Quantos nêutrons ele tem?`, A - Z, `A = p + n → n = A − Z = ${A} − ${Z} = ${A - Z}.`);
      if (k === 1) return num(`Um átomo neutro de ${s} tem ${Z} prótons e ${A - Z} nêutrons. Qual é o número de massa?`, A, `A = prótons + nêutrons = ${Z} + ${A - Z} = ${A}. Os elétrons quase não têm massa.`);
      const q = r.pick([1, 2, 3, -1, -2]); return num(`Quantos elétrons tem o íon ${s}${q > 0 ? (q > 1 ? sup(q) : "") + "⁺" : (q < -1 ? sup(-q) : "") + "⁻"}, sabendo que Z = ${Z}?`, Z - q, `${q > 0 ? "Cátion perdeu" : "Ânion ganhou"} ${Math.abs(q)} elétron${Math.abs(q) > 1 ? "s" : ""}: ${Z} ${q > 0 ? "−" : "+"} ${Math.abs(q)} = ${Z - q}. Os prótons não mudam.`); },
    quIso(r) { const P = [["¹²C e ¹⁴C (Z = 6 nos dois)", "Isótopos"], ["¹H, ²H e ³H (Z = 1)", "Isótopos"], ["⁴⁰K (Z = 19) e ⁴⁰Ca (Z = 20)", "Isóbaros"], ["¹⁴C (Z = 6) e ¹⁴N (Z = 7)", "Isóbaros"], ["³⁷Cl (Z = 17, 20 nêutrons) e ⁴⁰Ca (Z = 20, 20 nêutrons)", "Isótonos"], ["²³⁵U e ²³⁸U (Z = 92)", "Isótopos"], ["¹¹B (Z = 5, 6 nêutrons) e ¹²C (Z = 6, 6 nêutrons)", "Isótonos"]];
      return banco(r, P, d => `${d} são:`, ["Isótopos", "Isóbaros", "Isótonos"], "IsótoPos: mesmo número de Prótons (mesmo elemento). IsóbAros: mesma mAssa (A). IsótoNos: mesmo número de Nêutrons."); },
    quLig(r) { return banco(r, [["Sódio (metal) e cloro (ametal): NaCl", "Iônica"], ["Hidrogênio e oxigênio: H₂O", "Covalente"], ["Átomos de cobre num fio", "Metálica"], ["Carbono e oxigênio: CO₂", "Covalente"], ["Magnésio (metal) e oxigênio (ametal): MgO", "Iônica"], ["Átomos de ferro numa barra", "Metálica"], ["Dois átomos de cloro: Cl₂", "Covalente"], ["Potássio (metal) e bromo (ametal): KBr", "Iônica"], ["Carbono e hidrogênio no metano: CH₄", "Covalente"]],
      d => `${d}: que ligação química?`, ["Iônica", "Covalente", "Metálica"], "Metal + ametal: iônica (transfere elétrons, forma íons). Ametal + ametal (ou H): covalente (compartilha elétrons). Metal + metal: metálica (mar de elétrons, conduz corrente)."); },
    quBal(r) { const B = [["H₂ + O₂ → H₂O", "H₂", [2, 1, 2], ["H₂", "O₂", "H₂O"]], ["N₂ + H₂ → NH₃", "H₂", [1, 3, 2], ["N₂", "H₂", "NH₃"]], ["CH₄ + O₂ → CO₂ + H₂O", "O₂", [1, 2, 1, 2], ["CH₄", "O₂", "CO₂", "H₂O"]], ["Fe + O₂ → Fe₂O₃", "Fe", [4, 3, 2], ["Fe", "O₂", "Fe₂O₃"]],
        ["Al + O₂ → Al₂O₃", "O₂", [4, 3, 2], ["Al", "O₂", "Al₂O₃"]], ["C₃H₈ + O₂ → CO₂ + H₂O", "O₂", [1, 5, 3, 4], ["C₃H₈", "O₂", "CO₂", "H₂O"]], ["Na + Cl₂ → NaCl", "NaCl", [2, 1, 2], ["Na", "Cl₂", "NaCl"]], ["CaCO₃ → CaO + CO₂", "CaO", [1, 1, 1], ["CaCO₃", "CaO", "CO₂"]], ["Zn + HCl → ZnCl₂ + H₂", "HCl", [1, 2, 1, 1], ["Zn", "HCl", "ZnCl₂", "H₂"]], ["C₂H₆O + O₂ → CO₂ + H₂O", "CO₂", [1, 3, 2, 3], ["C₂H₆O", "O₂", "CO₂", "H₂O"]]];
      const [eq, q, cf, sp] = r.pick(B), i = sp.indexOf(q), bal = sp.map((s, j) => (cf[j] > 1 ? cf[j] : "") + s);
      const lados = eq.split(" → ")[0].split(" + ").length, txt = bal.slice(0, lados).join(" + ") + " → " + bal.slice(lados).join(" + ");
      return num(`Balanceie com os menores coeficientes inteiros: ${eq}. Qual é o coeficiente de ${q}?`, cf[i], `Equação balanceada: ${txt}. Confira átomo por átomo: a quantidade de cada elemento é a mesma dos dois lados (comece pelo elemento que aparece em menos substâncias e deixe H e O por último).`); },
    quTipoReacao(r) { return banco(r, [["A + B → AB (ex.: 2 H₂ + O₂ → 2 H₂O)", "Síntese (adição)"], ["AB → A + B (ex.: CaCO₃ → CaO + CO₂)", "Decomposição (análise)"], ["A + BC → AC + B (ex.: Zn + 2 HCl → ZnCl₂ + H₂)", "Simples troca (deslocamento)"], ["AB + CD → AD + CB (ex.: NaCl + AgNO₃ → AgCl + NaNO₃)", "Dupla troca"],
        ["2 H₂O₂ → 2 H₂O + O₂", "Decomposição (análise)"], ["Fe + CuSO₄ → FeSO₄ + Cu", "Simples troca (deslocamento)"], ["HCl + NaOH → NaCl + H₂O", "Dupla troca"], ["N₂ + 3 H₂ → 2 NH₃", "Síntese (adição)"]],
      d => `${d}: que tipo de reação?`, ["Síntese (adição)", "Decomposição (análise)", "Simples troca (deslocamento)", "Dupla troca"], "Síntese: vários formam um. Decomposição: um vira vários. Simples troca: um elemento sozinho toma o lugar de outro. Dupla troca: dois compostos trocam de parceiros (neutralização ácido + base é dupla troca)."); },
    quLavoisier(r) { const a = r.int(2, 50), b = r.int(2, 50), k = r.int(0, 1);
      return k === 0 ? num(`Numa reação em recipiente fechado, ${a} g de A reagem totalmente com ${b} g de B, formando só C. Qual é a massa de C, em g?`, a + b, `Lavoisier: em sistema fechado, a massa se conserva. ${a} + ${b} = ${a + b} g.`)
        : num(`Em recipiente fechado, ${a} g de A reagem com B e formam ${a + b} g de produto, sem sobra. Quantos gramas de B reagiram?`, b, `Massa dos reagentes = massa dos produtos: ${a} + B = ${a + b} → B = ${b} g.`); },
    quConc(r) { if (r.f() < 0.5) { const m = r.int(2, 60), V = r.pick([0.2, 0.25, 0.5, 1, 2]); return num(`Dissolvem-se ${m} g de sal em água até completar ${fmt(V)} L de solução. Qual é a concentração comum, em g/L?`, m / V, `C = m/V = ${m} ÷ ${fmt(V)} = ${fmt(m / V)} g/L.`, 1e-6); }
      const [s, M] = r.pick([["NaOH", 40], ["NaCl", 58.5], ["glicose (C₆H₁₂O₆)", 180], ["HCl", 36.5]]), n = r.pick([0.1, 0.2, 0.5, 1, 2]), V = r.pick([0.5, 1, 2]);
      return num(`Dissolvem-se ${fmt(n * M)} g de ${s} (massa molar ${fmt(M)} g/mol) em água até ${fmt(V)} L de solução. Qual é a concentração em mol/L?`, n / V, `Mols: ${fmt(n * M)} ÷ ${fmt(M)} = ${fmt(n)} mol. M = n/V = ${fmt(n)} ÷ ${fmt(V)} = ${fmt(n / V)} mol/L.`, 1e-6); },
    quDil(r) { const C1 = r.pick([2, 4, 5, 6, 10]), V1 = r.pick([100, 200, 250, 500]), f = r.pick([2, 4, 5, 10]), V2 = V1 * f, k = r.int(0, 1);
      return k === 0 ? num(`${V1} mL de uma solução ${C1} mol/L são diluídos com água até ${fmt(V2)} mL. Qual é a nova concentração, em mol/L?`, C1 / f, `Na diluição a quantidade de soluto não muda: C₁V₁ = C₂V₂ → ${C1} × ${V1} = C₂ × ${fmt(V2)} → C₂ = ${fmt(C1 / f)} mol/L.`, 1e-6)
        : num(`Quanta água (em mL) deve ser adicionada a ${V1} mL de solução ${C1} mol/L para ela ficar com ${fmt(C1 / f)} mol/L?`, V2 - V1, `C₁V₁ = C₂V₂ → V₂ = ${C1} × ${V1} ÷ ${fmt(C1 / f)} = ${fmt(V2)} mL. Água adicionada: ${fmt(V2)} − ${V1} = ${fmt(V2 - V1)} mL.`); },
    quPH(r) { if (r.f() < 0.5) { const n = r.int(1, 13); return num(`Uma solução tem [H⁺] = 10${sup(-n)} mol/L. Qual é o pH?`, n, `pH = −log[H⁺] = −log 10${sup(-n)} = ${n}. ${n < 7 ? "Ácida" : n === 7 ? "Neutra" : "Básica"} (a 25 °C).`); }
      return banco(r, [["Suco de limão (pH 2)", "Ácida"], ["Água pura a 25 °C (pH 7)", "Neutra"], ["Sabão (pH 10)", "Básica"], ["Vinagre (pH 3)", "Ácida"], ["Leite de magnésia (pH 10,5)", "Básica"], ["Água sanitária (pH 12)", "Básica"], ["Refrigerante (pH 3)", "Ácida"], ["Sangue humano (pH 7,4)", "Básica"]],
        d => `${d}: a solução é`, ["Ácida", "Neutra", "Básica"], "pH < 7: ácida; pH = 7: neutra; pH > 7: básica. Cada unidade a menos de pH é 10 vezes mais ácida."); },
    quEsteq(r) { const k = r.int(0, 2);
      if (k === 0) { const n = r.int(1, 10); return num(`Na reação 2 H₂ + O₂ → 2 H₂O, quantos mols de água se formam a partir de ${n * 2} mol de H₂?`, n * 2, `Proporção 2 H₂ : 2 H₂O, ou seja, 1 : 1. ${n * 2} mol de H₂ formam ${n * 2} mol de H₂O.`); }
      if (k === 1) { const n = r.int(1, 8); return num(`Na combustão CH₄ + 2 O₂ → CO₂ + 2 H₂O, quantos gramas de CO₂ se formam queimando ${n * 16} g de metano? (CH₄ = 16 g/mol; CO₂ = 44 g/mol)`, n * 44, `${n * 16} g de CH₄ = ${n} mol. Proporção 1 : 1 → ${n} mol de CO₂ = ${n} × 44 = ${n * 44} g.`); }
      const n = r.int(1, 6); return num(`Nas CNTP, 1 mol de gás ocupa 22,4 L. Na reação N₂ + 3 H₂ → 2 NH₃, quantos litros de NH₃ se formam a partir de ${n} mol de N₂?`, r2(n * 2 * 22.4), `Proporção 1 N₂ : 2 NH₃ → ${2 * n} mol de NH₃ × 22,4 L = ${fmt(n * 2 * 22.4)} L.`, 0.011); },
    quFuncao(r) { return banco(r, [["Grupo —OH ligado a carbono saturado (ex.: etanol)", "Álcool"], ["Grupo —COOH (ex.: ácido acético, do vinagre)", "Ácido carboxílico"], ["Grupo —CHO na ponta da cadeia (ex.: formol)", "Aldeído"], ["Grupo C=O no meio da cadeia (ex.: acetona)", "Cetona"], ["Grupo —COO— entre carbonos (cheiro de frutas)", "Éster"], ["Grupo —NH₂ (ex.: metilamina)", "Amina"], ["Só carbono e hidrogênio (ex.: gás de cozinha)", "Hidrocarboneto"], ["Grupo —O— entre dois carbonos (ex.: éter etílico)", "Éter"], ["—OH ligado direto ao anel aromático", "Fenol"]],
      d => `${d}: qual função orgânica?`, ["Álcool", "Ácido carboxílico", "Aldeído", "Cetona", "Éster", "Amina", "Hidrocarboneto", "Éter", "Fenol"], "Decore pelos grupos: OH (álcool, ou fenol no anel), COOH (ácido), CHO (aldeído), C=O no meio (cetona), COO (éster), O entre carbonos (éter), NH₂ (amina)."); },

    /* ================= Biologia (com níveis: 1 fixar, 2 aplicar, 3 ENEM) ================= */
    biMendel: comNiveis((r, h, nv) => {
      const T = r.pick(TRACOS), X = T.l, x = X.toLowerCase(), D = X + X, He = X + x, Re = x + x;
      const quadro = (p1, p2) => cruza(p1, p2), fen = g => (g === g.toLowerCase() ? T.rec : T.dom);
      const como = ["Cada pai passa só um alelo do gene para o filho (um gameta).", "No quadro de Punnett, os gametas de um pai vão no alto e os do outro do lado; cada casa tem a mesma chance.", `${T.dom} (${X}) domina: basta um ${X}. ${cap(T.rec)} só aparece em ${Re}.`];
      const intro = `${cap(T.ser)}: ${T.dom} (${X}) domina ${T.rec} (${x}).`;
      if (nv === 1) {
        const [p1, p2] = r.pick([[D, Re], [He, He], [He, Re], [D, He]]), q = quadro(p1, p2);
        const alvos = [...new Set(q)].map(g => ({ rot: "genótipo " + g, ok: c => c === g })).concat([{ rot: T.dom, ok: c => fen(c) === T.dom }, { rot: T.rec, ok: c => fen(c) === T.rec }]).filter(a => q.some(a.ok) && !q.every(a.ok));
        if (!alvos.length) return G.biMendel(r, h, nv);
        const a = r.pick(alvos), k = q.filter(a.ok).length;
        return frac(k, 4, "", `${intro} No cruzamento ${p1} × ${p2}, qual é a probabilidade de um descendente com ${a.rot}? (fração)`, {
          dica: `Escreva os gametas: ${p1} forma ${gam(p1).join(" e ")}; ${p2} forma ${gam(p2).join(" e ")}. Depois monte o quadro 2 × 2.`, como,
          passos: [`Gametas: ${p1} → ${gam(p1).join(", ")}; ${p2} → ${gam(p2).join(", ")}.`, `As 4 casas do quadro: ${q.join(", ")}.`, `Com ${a.rot}: ${k} de 4 casas = ${frS(k, 4)}.`],
          vis: [{ t: "punnett", p1, p2, marca: [...new Set(q.filter(a.ok))] }] });
      }
      if (nv === 2) {
        const k = r.int(0, 3);
        if (k === 0) { const pedeRec = r.f() < 0.5;
          return frac(pedeRec ? 1 : 3, 4, "", `${intro} Dois indivíduos com ${T.dom} tiveram um descendente com ${T.rec}. Qual é a probabilidade de o próximo descendente ter ${pedeRec ? T.rec : T.dom}? (fração)`, {
            dica: `Quem tem ${T.rec} é ${Re}: recebeu um ${x} de cada pai. Então qual é o genótipo dos pais?`, como: como.concat(["Filho recessivo de pais dominantes denuncia: os dois pais são heterozigotos."]),
            passos: [`O filho ${T.rec} é ${Re}: cada pai tem um ${x}.`, `Como os pais têm ${T.dom}, também têm um ${X}: os dois são ${He}.`, `${He} × ${He} → ${X}${X}, ${X}${x}, ${X}${x}, ${x}${x}.`, pedeRec ? `${cap(T.rec)} (${Re}): 1 de 4 = ${fr(1, 4)}. Cada filho é um sorteio novo: o primeiro não muda a chance do próximo.` : `${cap(T.dom)}: 3 de 4 = ${fr(3, 4)}.`],
            vis: [{ t: "punnett", p1: He, p2: He, marca: pedeRec ? [Re] : [D, He] }] }); }
        if (k === 1) return frac(2, 3, "", `${intro} Do cruzamento ${He} × ${He}, sorteia-se um descendente com ${T.dom}. Qual é a probabilidade de ele ser heterozigoto (${He})? (fração)`, {
          dica: `A pergunta já diz que ele tem ${T.dom}: descarte a casa ${Re} e conte só nas que sobram.`, como: como.concat(["Quando a pergunta já dá uma informação (\"sabendo que tem…\"), o total passa a ser só as casas que combinam com ela."]),
          passos: [`Quadro: ${D}, ${He}, ${He}, ${Re}.`, `Com ${T.dom}: ${D}, ${He}, ${He} → 3 casas (o total agora é 3, não 4).`, `Heterozigotos entre elas: 2. Probabilidade = ${fr(2, 3)} (pegadinha clássica: não é ${fr(1, 2)}).`],
          vis: [{ t: "punnett", p1: He, p2: He, marca: [He] }] });
        if (k === 2) { const [p1, p2] = r.pick([[He, He], [He, Re], [D, He]]), q = quadro(p1, p2), N = r.pick([80, 120, 200, 240, 400, 480, 800, 1000]);
          const op = [{ rot: T.dom, ok: c => fen(c) === T.dom }, { rot: T.rec, ok: c => fen(c) === T.rec }, { rot: "genótipo " + He, ok: c => c === He }].filter(z => q.some(z.ok) && !q.every(z.ok));
          if (!op.length || T.hum) return G.biMendel(r, h, nv);
          const a = r.pick(op), c = q.filter(a.ok).length;
          return num(`${intro} Do cruzamento ${p1} × ${p2} nasceram ${N} descendentes. Quantos devem ter ${a.rot}?`, N * c / 4, "", null, {
            dica: "Ache primeiro a probabilidade no quadro; depois aplique ao total.", como: como.concat(["Número esperado = probabilidade × total."]),
            passos: [`Quadro de ${p1} × ${p2}: ${q.join(", ")}.`, `Com ${a.rot}: ${c} de 4 = ${frS(c, 4)}.`, `${frS(c, 4)} de ${N} = ${N * c / 4}.`],
            vis: [{ t: "punnett", p1, p2, marca: [...new Set(q.filter(a.ok))] }] }); }
        const todos = r.f() < 0.5, certa = todos ? D : He;
        return alt(r, `${intro} Um indivíduo com ${T.dom} foi cruzado com um ${Re} (cruzamento-teste). ${todos ? "Todos os descendentes tiveram " + T.dom : "Metade dos descendentes teve " + T.dom + " e metade " + T.rec}. Qual é o genótipo do indivíduo com ${T.dom}?`, certa, [todos ? He : D, Re, "Não dá para saber", `${D} ou ${He}, tanto faz`], "", {
          dica: `O ${Re} só dá gametas ${x}. Então quem decide o filho é o outro pai.`, como: como.concat(["Cruzamento-teste: cruzar com o recessivo revela o genótipo, porque o recessivo não esconde nada."]),
          passos: [`${Re} só forma gametas ${x}.`, todos ? `Se todos os filhos têm ${T.dom}, o outro pai só mandou ${X}: é ${D}.` : `Se metade saiu ${Re}, o outro pai mandou ${x} metade das vezes: é ${He}.`],
          porque: { [certa]: "Certa: o resultado do cruzamento-teste mostra os gametas do pai dominante.", [Re]: `${Re} teria ${T.rec}, e o enunciado diz que ele tem ${T.dom}.`, ["Não dá para saber"]: "Dá: é para isso que serve o cruzamento-teste.", [todos ? He : D]: todos ? `${He} daria metade ${Re}.` : `${D} daria todos com ${T.dom}.` },
          vis: [{ t: "punnett", p1: certa, p2: Re, marca: [Re] }] });
      }
      const k = r.int(0, 3), A = "AaBb", AB = DIBRIDO[r.int(0, DIBRIDO.length - 1)];
      const intro2 = `${cap(AB.ser)}: ${AB.a[0]} (A) domina ${AB.a[1]} (a); ${AB.b[0]} (B) domina ${AB.b[1]} (b). Os genes ficam em cromossomos diferentes.`;
      const fenD = g => (/A/.test(g) ? AB.a[0] : AB.a[1]) + " e " + (/B/.test(g) ? AB.b[0] : AB.b[1]);
      const como3 = ["Genes em cromossomos diferentes se separam de forma independente (2ª lei de Mendel).", "Jeito rápido: calcule cada gene sozinho e multiplique as probabilidades.", "Jeito do quadro: AaBb forma 4 gametas (AB, Ab, aB, ab) e o quadro fica 4 × 4 = 16 casas."];
      if (k === 0 || k === 1) { const p2 = k === 0 ? A : "aabb", q = cruza(A, p2), n = q.length;
        const classes = [...new Set(q.map(fenD))], alvo = r.pick(classes), c = q.filter(g => fenD(g) === alvo).length, pa = alvo.split(" e ")[0] === AB.a[0], pb = alvo.split(" e ")[1] === AB.b[0];
        const pA = k === 0 ? (pa ? 3 : 1) : 2, pB = k === 0 ? (pb ? 3 : 1) : 2, f4 = x => frS(x, 4);
        return frac(c, n, "", `${intro2} No cruzamento ${A} × ${p2}, qual é a probabilidade de um descendente com ${alvo}? (fração)`, {
          dica: k === 0 ? "Separe: Aa × Aa dá 3/4 dominante e 1/4 recessivo; o mesmo para Bb × Bb. Depois multiplique." : "Aa × aa dá metade de cada; Bb × bb também. Multiplique.", como: como3,
          passos: [`Gene A: ${k === 0 ? "Aa × Aa" : "Aa × aa"} → ${alvo.split(" e ")[0]} = ${f4(pA)}.`, `Gene B: ${k === 0 ? "Bb × Bb" : "Bb × bb"} → ${alvo.split(" e ")[1]} = ${f4(pB)}.`, `Juntos: ${f4(pA)} × ${f4(pB)} = ${frS(pA * pB, 16)}${k === 0 ? " (a famosa proporção 9 : 3 : 3 : 1)" : ""}.`],
          vis: [{ t: "punnett", p1: A, p2, marca: [...new Set(q.filter(g => fenD(g) === alvo))] }] }); }
      if (k === 2) { const g = r.pick(["AABB", "AaBb", "aabb", "AaBB", "AABb", "aaBb"]), q = cruza(A, A), c = q.filter(z => z === g).length;
        const um = s => (s[0] === s[1] ? 1 : 2);
        return frac(c, 16, "", `${intro2} No cruzamento ${A} × ${A}, qual é a probabilidade de um descendente com genótipo ${g}? (fração)`, {
          dica: "Separe por gene: Aa × Aa dá AA 1/4, Aa 2/4, aa 1/4. O mesmo vale para B.", como: como3,
          passos: [`Gene A: ${g.slice(0, 2)} sai em ${fr(um(g.slice(0, 2)), 4)} dos filhos de Aa × Aa.`, `Gene B: ${g.slice(2)} sai em ${fr(um(g.slice(2)), 4)} dos filhos de Bb × Bb.`, `Juntos: ${fr(um(g.slice(0, 2)), 4)} × ${fr(um(g.slice(2)), 4)} = ${frS(c, 16)}.`],
          vis: [{ t: "punnett", p1: A, p2: A, marca: [g] }] }); }
      const tipo = r.int(0, 2), [pn, pd, txt, cont] = [[1, 16, `os dois com ${T.rec}`, `${fr(1, 4)} × ${fr(1, 4)}`], [9, 16, `os dois com ${T.dom}`, `${fr(3, 4)} × ${fr(3, 4)}`], [3, 16, `o primeiro com ${T.dom} e o segundo com ${T.rec}`, `${fr(3, 4)} × ${fr(1, 4)}`]][tipo];
      return frac(pn, pd, "", `${intro} Um casal ${He} × ${He} vai ter dois filhos. Qual é a probabilidade de ${txt}? (fração)`, {
        dica: "Cada filho é um sorteio independente: ache a chance de cada um e multiplique (regra do \"e\").", como: como.concat(["Eventos independentes que precisam acontecer juntos (\"e\"): multiplique."]),
        passos: [`Cada filho: ${T.dom} = ${fr(3, 4)}, ${T.rec} = ${fr(1, 4)}.`, `Os dois eventos juntos: ${cont} = ${fr(pn, pd)}.`],
        vis: [{ t: "punnett", p1: He, p2: He, marca: tipo === 1 ? [D, He] : [Re] }] });
    }),

    biSangue: comNiveis((r, h, nv) => {
      const como = ["Na hemácia ficam os aglutinogênios (antígenos): A tem A, B tem B, AB tem os dois, O não tem nenhum.", "No plasma ficam as aglutininas (anticorpos) contra o que a pessoa NÃO tem: A tem anti-B, B tem anti-A, O tem anti-A e anti-B, AB não tem.", "Transfusão dá certo se o sangue doado não tem antígeno que o plasma de quem recebe ataca."];
      const vis = foco => [{ t: "doacao", foco }];
      if (nv === 1) {
        const k = r.int(0, 11), tp = r.pick(ABO);
        if (k === 10) { const neg = r.f() < 0.5, certa = neg ? "Só Rh−" : "Rh+ e Rh−";
          return alt(r, `Pelo fator Rh, uma pessoa ${neg ? "Rh−" : "Rh+"} pode receber sangue de quem?`, certa, ["Só Rh−", "Só Rh+", "Rh+ e Rh−", "De ninguém"], "", {
            dica: "Rh+ tem o antígeno D na hemácia. Quem pode fabricar anticorpo contra ele?", como: como.concat(["Rh− não tem o antígeno D e pode fabricar anti-Rh depois de contato com sangue Rh+."]),
            passos: [neg ? "Rh− pode fabricar anti-Rh: sangue Rh+ seria atacado." : "Rh+ já tem o antígeno D: não fabrica anti-Rh, aceita Rh+ e Rh−.", `Resposta: ${certa}.`], porque: { "Só Rh+": "Rh+ nunca é o único: Rh− (sem antígeno) serve para todos no fator Rh." }, vis: [] }); }
        if (k === 11) { const certa = { A: "IᴬIᴬ ou Iᴬi", B: "IᴮIᴮ ou Iᴮi", AB: "IᴬIᴮ", O: "ii" }[tp];
          return alt(r, `Uma pessoa tem sangue tipo ${tp}. Qual pode ser o genótipo dela?`, certa, ["IᴬIᴬ ou Iᴬi", "IᴮIᴮ ou Iᴮi", "IᴬIᴮ", "ii", "Só IᴬIᴬ", "Iᴬi ou ii"], "", {
            dica: "Iᴬ e Iᴮ são codominantes; i é recessivo e só aparece em dose dupla.", como: ["Alelos do ABO: Iᴬ e Iᴮ são codominantes (juntos dão AB); i é recessivo.", "O recessivo i fica escondido quando tem Iᴬ ou Iᴮ junto."],
            passos: [`Tipo ${tp}: ${certa}.`, tp === "A" || tp === "B" ? "Os dois genótipos dão o mesmo tipo, porque o i fica escondido." : tp === "AB" ? "Iᴬ e Iᴮ juntos aparecem os dois: codominância." : "O i só aparece sozinho, em dose dupla."],
            porque: { "Só IᴬIᴬ": "Iᴬi também é tipo A: o i fica escondido.", "Iᴬi ou ii": "ii é tipo O." }, vis: [] }); }
        if (k <= 4) { const doa = k <= 1, certa = lista(doa ? ABO.filter(o => RECEBE[o].includes(tp)) : RECEBE[tp]);
          return alt(r, doa ? `Uma pessoa de sangue tipo ${tp} pode DOAR para quais tipos (sistema ABO)?` : `Um paciente de sangue tipo ${tp} pode RECEBER sangue de quais tipos (sistema ABO)?`, certa, OPC_ABO, "", {
            dica: doa ? `Quais tipos NÃO têm anticorpo contra o antígeno do sangue ${tp}?` : `Que anticorpo tem o plasma do tipo ${tp}? Ele ataca qual antígeno?`, como,
            passos: [`Tipo ${tp}: ${ag(tp)} na hemácia; ${ac(tp)} no plasma.`, doa ? (tp === "O" ? `Sem antígeno, nenhum plasma ataca o sangue O: ${certa}.` : `O sangue ${tp} só pode ir para quem não tem anticorpo contra ${ANTIG[tp]}: ${certa}.`) : (tp === "AB" ? `Sem anticorpo no plasma, aceita qualquer hemácia: ${certa}.` : (tp === "O" ? `O anti-A e o anti-B atacam as hemácias A, B e AB: ${certa}.` : `Pode receber só sangue sem o antígeno que o ${ANTIC[tp]} ataca: ${certa}.`))],
            porque: porqueABO(tp, doa), vis: vis(tp) }); }
        if (k <= 7) { const pedeAc = k <= 6, certa = pedeAc ? ANTIC[tp] : ANTIG[tp];
          return alt(r, pedeAc ? `Que aglutininas (anticorpos) existem no plasma de uma pessoa de sangue tipo ${tp}?` : `Que aglutinogênios (antígenos) existem nas hemácias de uma pessoa de sangue tipo ${tp}?`, certa, pedeAc ? ["anti-A e anti-B", "anti-B", "anti-A", "nenhuma", "anti-A, anti-B e anti-Rh"] : ["A e B", "A", "B", "nenhum", "A, B e O"], "", {
            dica: pedeAc ? "O corpo só fabrica anticorpo contra o antígeno que ele NÃO tem." : "O nome do tipo diz o antígeno da hemácia.", como,
            passos: [`Tipo ${tp}: ${ag(tp)} na hemácia.`, `O plasma tem anticorpo contra o que falta: ${ac(tp)}.`],
            porque: pedeAc ? { "anti-A, anti-B e anti-Rh": "Anti-Rh não nasce com a pessoa: só aparece em Rh− depois de contato com sangue Rh+." } : { "A, B e O": "Não existe antígeno O: o tipo O é justamente o que não tem antígeno." }, vis: vis(tp) }); }
        const uni = k === 8, certa = uni ? "O" : "AB";
        return alt(r, uni ? "Qual tipo sanguíneo é chamado de doador universal (sistema ABO)?" : "Qual tipo sanguíneo é chamado de receptor universal (sistema ABO)?", certa, ["O", "AB", "A", "B", "Nenhum"], "", {
          dica: uni ? "Doador universal: a hemácia não tem antígeno nenhum para ser atacada." : "Receptor universal: o plasma não tem anticorpo para atacar nada.", como,
          passos: [uni ? "O não tem antígeno A nem B: nenhum plasma ataca as hemácias dele." : "AB não tem anti-A nem anti-B no plasma: aceita qualquer hemácia."],
          porque: { [uni ? "AB" : "O"]: uni ? "AB é o receptor universal (recebe de todos, doa só para AB)." : "O é o doador universal (doa para todos, recebe só de O)." }, vis: vis(certa) });
      }
      if (nv === 2) {
        if (r.f() < 0.45) { const tp = r.pick(TIPOS8), doa = r.f() < 0.4, certa = lista8(doa ? TIPOS8.filter(o => recebe8(o).includes(tp)) : recebe8(tp));
          const abo = tp.slice(0, -1), semRh = lista8(doa ? TIPOS8.filter(o => RECEBE[o.slice(0, -1)].includes(abo)) : TIPOS8.filter(o => RECEBE[abo].includes(o.slice(0, -1)))), troca = lista8(doa ? recebe8(tp) : TIPOS8.filter(o => recebe8(o).includes(tp)));
          const errs = [semRh, troca, lista8(TIPOS8.filter(o => o.slice(0, -1) === abo)), lista8([tp]), lista8(TIPOS8), lista8(TIPOS8.filter(o => o.endsWith("−"))), lista8(TIPOS8.filter(o => o.endsWith(tp.slice(-1)) && o !== tp))];
          const pq = porque8(tp, doa, errs.filter(e => e !== certa)); if (semRh !== certa) pq[semRh] = "Esqueceu o fator Rh: " + pq[semRh]; if (troca !== certa && troca !== semRh) pq[troca] = doa ? "Essa é a lista de quem ele pode RECEBER, não para quem doa." : "Essa é a lista para quem ele DOA, não de quem recebe.";
          return alt(r, doa ? `Uma pessoa de sangue ${tp} pode doar para quais tipos (ABO e Rh)?` : `Um paciente ${tp} pode receber sangue de quais tipos (ABO e Rh)?`, certa, errs, "", {
            dica: "Resolva em duas partes: primeiro o ABO, depois o Rh (Rh− só recebe Rh−; Rh+ recebe dos dois).", como: como.concat(["Fator Rh: Rh+ tem o antígeno D. Rh− pode fabricar anti-Rh, então só recebe Rh−."]),
            passos: [`ABO: tipo ${abo} ${doa ? "doa para " + lista(ABO.filter(o => RECEBE[o].includes(abo))) : "recebe de " + lista(RECEBE[abo])}.`, `Rh: ${doa ? (tp.endsWith("+") ? "Rh+ só doa para Rh+" : "Rh− doa para Rh− e Rh+") : (tp.endsWith("+") ? "Rh+ recebe de Rh+ e Rh−" : "Rh− só recebe de Rh−")}.`, `Juntando as duas condições: ${certa}.`],
            porque: pq, vis: vis(abo) }); }
        const [p1, p2] = r.pick(CRUZ_ABO), ga = gamS(p1), gb = gamS(p2), q = ga.flatMap(a => gb.map(b => ordem(a, b))), tipos = [...new Set(q.map(fenS))].filter(t => !q.every(z => fenS(z) === t)), alvo = r.pick(tipos);
        if (!alvo) return G.biSangue(r, h, nv);
        const c = q.filter(z => fenS(z) === alvo).length;
        return frac(c, q.length, "", `Um pai ${p1} e uma mãe ${p2}. Qual é a probabilidade de um filho de sangue tipo ${alvo}? (fração)`, {
          dica: `Escreva os gametas: ${p1} → ${ga.join(" ou ")}; ${p2} → ${gb.join(" ou ")}. Iᴬ e Iᴮ são codominantes, i é recessivo.`, como: ["Alelos do ABO: Iᴬ e Iᴮ são codominantes (juntos dão AB); i é recessivo.", "Tipo A = IᴬIᴬ ou Iᴬi; B = IᴮIᴮ ou Iᴮi; AB = IᴬIᴮ; O = ii.", "Monte o quadro de Punnett com os gametas dos dois."],
          passos: [`Gametas: ${p1} → ${ga.join(", ")}; ${p2} → ${gb.join(", ")}.`, `Filhos: ${q.map(z => z + " (" + fenS(z) + ")").join(", ")}.`, `Tipo ${alvo}: ${c} de ${q.length} = ${frS(c, q.length)}.`],
          vis: [{ t: "punnett", p1, p2, ga, gb, marca: [...new Set(q.filter(z => fenS(z) === alvo))] }] });
      }
      const k = r.int(0, 3);
      if (k === 0) { const [mT, pT, fT, mG, pG] = r.pick(DEDUZ), ga = gamS(mG), gb = gamS(pG), q = ga.flatMap(a => gb.map(b => ordem(a, b))), tipos = [...new Set(q.map(fenS))].filter(t => !q.every(z => fenS(z) === t)), pede = r.pick(tipos), c = q.filter(z => fenS(z) === pede).length;
        return frac(c, q.length, "", `Uma mulher de sangue tipo ${mT} e um homem tipo ${pT} tiveram um primeiro filho tipo ${fT}. Qual é a probabilidade de o próximo filho ser tipo ${pede}? (fração)`, {
          dica: `O filho ${fT} é ${{ A: "IᴬIᴬ ou Iᴬi", B: "IᴮIᴮ ou Iᴮi", AB: "IᴬIᴮ", O: "ii" }[fT]}. Que alelo ele precisou receber de cada pai?`, como: ["Filho com o alelo recessivo (i) revela que os pais o carregam.", "Tipo A pode ser IᴬIᴬ ou Iᴬi; o filho decide qual.", "Cada filho é um sorteio novo: o primeiro não muda a chance do próximo."],
          passos: [`O filho ${fT} recebeu ${fT === "O" ? "um i de cada pai" : fT === "B" ? "i do pai tipo A (e Iᴮ do outro)" : "um alelo de cada"}.`, `Então: mulher ${mG}, homem ${pG}.`, `${mG} × ${pG} → ${q.map(z => z + " (" + fenS(z) + ")").join(", ")}.`, `Tipo ${pede}: ${c} de ${q.length} = ${frS(c, q.length)}.`],
          vis: [{ t: "punnett", p1: mG, p2: pG, ga, gb, marca: [...new Set(q.filter(z => fenS(z) === pede))] }] }); }
      if (k === 1) { const [m, f, certa] = r.pick(PATERN);
        return alt(r, `A mãe tem sangue tipo ${m} e o filho, tipo ${f}. O pai pode ter qual tipo sanguíneo?`, certa, ["A ou AB", "B ou AB", "Só AB", "Só O", "A, B ou O (não AB)", "Qualquer tipo"], "", {
          dica: "Veja que alelo o filho tem que a mãe não poderia ter dado: ele veio do pai.", como: ["O filho recebe um alelo da mãe e um do pai.", "O alelo que a mãe não tem veio obrigatoriamente do pai."],
          passos: [`Mãe ${m}: pode dar ${m === "O" ? "só i" : m === "A" ? "Iᴬ ou i" : m === "B" ? "Iᴮ ou i" : "Iᴬ ou Iᴮ"}.`, `Filho ${f}: ${{ A: "IᴬIᴬ ou Iᴬi", B: "IᴮIᴮ ou Iᴮi", AB: "IᴬIᴮ", O: "ii" }[f]}.`, `Então o pai tem que ter: ${certa}.`],
          porque: { "Qualquer tipo": "Não: o alelo que a mãe não tem precisa vir do pai.", "Só AB": "AB funciona, mas não é o único possível." }, vis: vis(f) }); }
      if (k === 2) { const caso = r.pick(DALT), [mae, pai, pn, pd, pergunta, ga, gb, marca, pq] = caso;
        return frac(pn, pd, "", `O daltonismo é recessivo e ligado ao cromossomo X (Xᵈ). Uma mulher ${mae} e um homem ${pai}. ${pergunta} (fração)`, {
          dica: "Homem tem um X só: se ele vier com Xᵈ, o menino é daltônico. Monte o quadro com Xᴰ, Xᵈ e Y.", como: ["Herança ligada ao X: o pai passa o X para as filhas e o Y para os filhos.", "Mulher precisa de XᵈXᵈ para ser daltônica; homem só de XᵈY.", "Leia com atenção se a pergunta é \"entre todos os filhos\" ou \"entre os meninos\": muda o total."],
          passos: [`Gametas: mãe → ${ga.join(", ")}; pai → ${gb.join(", ")}.`, `Filhos: ${ga.flatMap(a => gb.map(b => ordem(a, b))).join(", ")}.`, pq],
          vis: [{ t: "punnett", p1: mae, p2: pai, ga, gb, marca }] }); }
      const certa = "Na 2ª gestação de filho Rh+, se a mãe já foi sensibilizada no 1º parto";
      return alt(r, "Uma mulher Rh− tem filhos com um homem Rh+ homozigoto (DD). Quando há risco de eritroblastose fetal (doença hemolítica do recém-nascido)?", certa, ["Já na 1ª gestação, sempre", "Só se o filho for Rh−", "Quando a mãe é Rh+ e o filho Rh−", "Nunca: o sangue da mãe e o do filho não se misturam"], "", {
        dica: "A mãe Rh− só fabrica anti-Rh depois de entrar em contato com sangue Rh+. Quando isso acontece?", como: ["Rh− não nasce com anti-Rh: fabrica depois de contato com sangue Rh+ (no parto ou numa transfusão).", "Na gestação seguinte, esses anticorpos atravessam a placenta e atacam as hemácias de um feto Rh+."],
        passos: ["Pai DD: todos os filhos são Dd (Rh+).", "No 1º parto, sangue do bebê passa para a mãe, que fabrica anti-Rh.", "Na 2ª gestação, os anti-Rh passam pela placenta e destroem as hemácias do feto Rh+. Prevenção: soro anti-D logo após o 1º parto."],
        porque: { "Já na 1ª gestação, sempre": "Na 1ª a mãe ainda não tem anti-Rh (só se já tiver recebido sangue Rh+ antes).", "Só se o filho for Rh−": "Filho Rh− não tem o antígeno: não é atacado.", "Quando a mãe é Rh+ e o filho Rh−": "Mãe Rh+ não fabrica anti-Rh.", "Nunca: o sangue da mãe e o do filho não se misturam": "No parto há mistura, e os anticorpos atravessam a placenta." },
        vis: [] });
    }),

    biEnergia: comNiveis((r, h, nv) => {
      const NOMES = ["produtores", "consumidores primários", "consumidores secundários", "consumidores terciários"], ROT = ["Produtores", "Consumidor 1º", "Consumidor 2º", "Consumidor 3º"];
      const como = ["A energia entra pelos produtores (fotossíntese) e passa de nível em nível pela alimentação.", "Em cada passagem, a maior parte (cerca de 90%) é gasta na respiração e perdida como calor; só uma fração passa para o nível de cima.", "Por isso a pirâmide de energia é sempre mais larga na base e as cadeias são curtas."];
      const pir = (vals, foco, tit) => [{ t: "piramide", un: "kcal", tit, foco, niveis: vals.map((v, i) => ({ rot: ROT[i], v })) }];
      if (nv === 1) { const E = r.pick([1000, 2000, 5000, 10000, 20000, 30000, 50000, 100000]), n = r.int(1, 3), vals = [0, 1, 2, 3].slice(0, n + 1).map(i => E / 10 ** i), cad = r.pick(CADEIAS);
        const comCad = r.f() >= 0.4, nomes = comCad ? cad : NOMES, p = !comCad ? `Os produtores de um ecossistema fixam ${fmt(E)} kcal. Se só 10% da energia passa de um nível trófico para o seguinte, quanto chega aos ${NOMES[n]}, em kcal?` : `Na cadeia ${cad.join(" → ")}, ${art(cad[0])} ${PLUR.includes(cad[0]) ? "fixam" : "fixa"} ${fmt(E)} kcal. Se só 10% da energia passa de um nível para o seguinte, quanto chega ${ao(cad[n])}, em kcal?`;
        return num(p, E / 10 ** n, "", null, {
          dica: "Cada passagem de nível guarda 10%: divida por 10 a cada degrau.", como,
          passos: vals.slice(1).map((v, i) => `${cap(nomes[i + 1])}: 10% de ${fmt(vals[i])} = ${fmt(v)} kcal.`).concat([`Resposta: ${fmt(E / 10 ** n)} kcal (${n} passage${n > 1 ? "ns" : "m"}).`]),
          vis: pir(vals, n, "Só 10% passa para o nível de cima") }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const p = r.pick([5, 15, 20, 25]), E = r.pick([2000, 4000, 8000, 10000, 40000, 80000]), n = r.int(1, 3), vals = [E]; for (let i = 1; i <= n; i++) vals.push(vals[i - 1] * p / 100);
          return num(`Num ecossistema a eficiência de transferência entre níveis é de ${p}%. Os produtores fixam ${fmt(E)} kcal. Quanto chega aos ${NOMES[n]}, em kcal?`, vals[n], "", 1e-6, {
            dica: `A cada nível, multiplique por ${fmt(p / 100)} (${p}%).`, como,
            passos: vals.slice(1).map((v, i) => `${cap(NOMES[i + 1])}: ${p}% de ${fmt(vals[i])} = ${fmt(v)} kcal.`), vis: pir(vals, n, `Passa ${p}% a cada nível`) }); }
        if (k === 1) { const n = r.int(2, 3), V = r.pick([10, 20, 50, 80, 100, 150]), vals = [0, 1, 2, 3].slice(0, n + 1).map(i => V * 10 ** (n - i));
          return num(`Com 10% de transferência entre níveis, os ${NOMES[n]} de uma cadeia recebem ${fmt(V)} kcal. Quanta energia os produtores fixaram, em kcal?`, V * 10 ** n, "", null, {
            dica: "Caminho de volta: cada nível de baixo tem 10 vezes a energia do de cima. Multiplique por 10 a cada degrau descendo.", como,
            passos: [`Dos ${NOMES[n]} até os produtores são ${n} degraus.`, `${fmt(V)} × 10${n === 2 ? "²" : "³"} = ${fmt(V * 10 ** n)} kcal.`], vis: pir(vals, 0, "Volta: ×10 a cada nível descendo") }); }
        const m = r.pick([1, 2, 3, 5, 10]), cad = r.pick(CADEIAS);
        return num(`Na cadeia ${cad.join(" → ")}, só 10% da biomassa passa de um nível para o outro. Quantos kg de ${cad[0]} são necessários para formar ${m} kg de ${cad[3]}?`, m * 1000, "", null, {
          dica: `Do ${cad[0]} até ${cad[3]} são 3 passagens. Cada uma exige 10 vezes mais embaixo.`, como: como.concat(["A mesma regra dos 10% vale aproximadamente para biomassa."]),
          passos: [`${m} kg de ${cad[3]} pedem ${m * 10} kg de ${cad[2]}.`, `${m * 10} kg de ${cad[2]} pedem ${m * 100} kg de ${cad[1]}.`, `${m * 100} kg de ${cad[1]} pedem ${fmt(m * 1000)} kg de ${cad[0]}.`],
          vis: [{ t: "piramide", un: "kg", foco: 0, niveis: cad.map((c, i) => ({ rot: cap(c), v: m * 10 ** (3 - i) })) }] }); }
      const k = r.int(0, 5);
      if (k <= 2) { const p1 = r.pick([10, 15, 20]), p2 = r.pick([5, 10, 20]), E = r.pick([10000, 20000, 40000, 50000, 100000]), v1 = E * p1 / 100, v2 = v1 * p2 / 100;
        return num(`Os produtores de um lago fixam ${fmt(E)} kcal. A eficiência é de ${p1}% dos produtores para os herbívoros e de ${p2}% dos herbívoros para os carnívoros. Quanto chega aos carnívoros, em kcal?`, v2, "", 1e-6, {
          dica: "Faça uma passagem de cada vez, cada uma com sua porcentagem.", como,
          passos: [`Herbívoros: ${p1}% de ${fmt(E)} = ${fmt(v1)} kcal.`, `Carnívoros: ${p2}% de ${fmt(v1)} = ${fmt(v2)} kcal.`, `Pegadinha: não some as porcentagens; elas se multiplicam (${fmt(p1 / 100)} × ${fmt(p2 / 100)} = ${fmt(p1 * p2 / 10000)}).`],
          vis: [{ t: "piramide", un: "kcal", foco: 2, niveis: [{ rot: "Produtores", v: E }, { rot: "Herbívoros", v: v1 }, { rot: "Carnívoros", v: v2 }] }] }); }
      if (k === 3) { const E = r.pick([1000, 2000, 5000, 10000]);
        return num(`Uma lavoura produz ${fmt(E)} kcal em grãos. Comendo os grãos direto, uma pessoa aproveita 10%. Se os grãos alimentarem um boi e a pessoa comer o boi, aproveita 10% do que o boi aproveitou. Quantas vezes mais energia a pessoa obtém comendo os grãos direto?`, 10, "", null, {
          dica: "Calcule as duas rotas e divida uma pela outra.", como: como.concat(["Cada nível a mais na cadeia multiplica a perda por 10: comer mais perto dos produtores sustenta mais gente."]),
          passos: [`Grãos direto: 10% de ${fmt(E)} = ${fmt(E / 10)} kcal.`, `Via boi: 10% de ${fmt(E)} = ${fmt(E / 10)} no boi; 10% disso = ${fmt(E / 100)} kcal na pessoa.`, `${fmt(E / 10)} ÷ ${fmt(E / 100)} = 10 vezes.`],
          vis: pir([E, E / 10, E / 100], 1, "Um nível a menos, 10 vezes mais energia") }); }
      const Q = r.pick(CONCEITO_ENERGIA);
      return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] });
    })
  };
  E.registrar(G);
  if (typeof module !== "undefined" && module.exports) module.exports = G;
})(typeof window !== "undefined" ? window : this);
