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

  /* ---------- ajudantes de Física ---------- */
  const NEWTON = [["Num ônibus que freia de repente, os passageiros são jogados para a frente.", "1ª lei (inércia)"], ["Quanto maior a força no carrinho, maior a aceleração dele.", "2ª lei (F = m·a)"], ["Ao nadar, você empurra a água para trás e é empurrado para a frente.", "3ª lei (ação e reação)"],
    ["Um foguete expele gases para baixo e sobe.", "3ª lei (ação e reação)"], ["Um caminhão carregado demora mais para acelerar que um vazio, com a mesma força.", "2ª lei (F = m·a)"], ["Uma toalha puxada rápido deixa a louça parada na mesa.", "1ª lei (inércia)"], ["Ao chutar uma parede, o pé dói.", "3ª lei (ação e reação)"],
    ["Sem atrito, um disco no gelo continuaria deslizando em linha reta para sempre.", "1ª lei (inércia)"], ["O cinto de segurança segura o corpo, que continuaria indo para a frente numa batida.", "1ª lei (inércia)"], ["Uma arma dá um coice para trás ao disparar.", "3ª lei (ação e reação)"],
    ["Um carro de corrida é feito leve para acelerar mais com o mesmo motor.", "2ª lei (F = m·a)"], ["Para andar, o pé empurra o chão para trás e o chão empurra o pé para a frente.", "3ª lei (ação e reação)"], ["Chutar uma bola de futebol e uma bola de boliche com a mesma força: a de futebol sai bem mais rápido.", "2ª lei (F = m·a)"], ["Numa curva fechada, o carro tende a seguir reto e você sente o corpo ir para fora.", "1ª lei (inércia)"],
    ["O encosto de cabeça do carro protege o pescoço quando o carro é atingido por trás.", "1ª lei (inércia)"], ["Um cachorro molhado se sacode e a água sai voando pela tangente.", "1ª lei (inércia)"], ["Um barco a remo anda para a frente quando o remo empurra a água para trás.", "3ª lei (ação e reação)"],
    ["Um balão de festa solto, esvaziando, sai voando no sentido oposto ao do ar que escapa.", "3ª lei (ação e reação)"], ["Um carrinho de supermercado cheio exige mais força para atingir a mesma aceleração que um vazio.", "2ª lei (F = m·a)"],
    ["Dobrando a força num mesmo objeto, a aceleração dobra.", "2ª lei (F = m·a)"], ["Um helicóptero empurra o ar para baixo com as pás e se sustenta no ar.", "3ª lei (ação e reação)"], ["Um caminhão pesado precisa de freios mais fortes para parar no mesmo espaço que um carro.", "2ª lei (F = m·a)"]];
  const NEWTON_CONC = [
    { p: "Um livro está parado sobre uma mesa. Qual é a reação ao peso do livro (a força com que a Terra o puxa)?", c: "A força com que o livro puxa a Terra para cima", e: ["A força normal que a mesa faz no livro", "A força que o livro faz na mesa", "O atrito da mesa", "Não há reação, pois o livro está parado"],
      dica: "Ação e reação trocam os papéis: se a Terra puxa o livro, a reação é o livro puxando…", passos: ["Peso: Terra puxa livro. Reação: livro puxa Terra (mesmo tamanho, sentido oposto, no outro corpo).", "A normal também equilibra o peso, mas age no mesmo corpo (o livro): não é par de ação e reação."],
      porque: { "A força normal que a mesa faz no livro": "A normal equilibra o peso, mas as duas agem no livro: par de ação e reação age em corpos diferentes.", "Não há reação, pois o livro está parado": "Toda força tem reação, parado ou não." } },
    { p: "Se ação e reação têm o mesmo tamanho e sentidos opostos, por que um cavalo consegue puxar uma carroça?", c: "Porque as duas forças agem em corpos diferentes e não se anulam", e: ["Porque a força do cavalo é maior que a reação da carroça", "Porque a reação só aparece depois que a carroça anda", "Porque a 3ª lei não vale para animais", "Porque a carroça não tem massa"],
      dica: "Em quem age cada força do par?", passos: ["Cavalo puxa carroça; carroça puxa cavalo. Cada força está num corpo diferente.", "O que faz o cavalo andar é o chão empurrando os cascos para a frente (reação ao cavalo empurrar o chão para trás)."],
      porque: { "Porque a força do cavalo é maior que a reação da carroça": "Ação e reação têm sempre o mesmo tamanho." } },
    { p: "Um ônibus faz uma curva para a esquerda. Para que lado os passageiros sentem que são jogados?", c: "Para a direita, porque o corpo tende a seguir em linha reta", e: ["Para a esquerda, junto com o ônibus", "Para a frente, porque o ônibus acelera", "Para trás, porque o ônibus freia", "Para cima, por causa da força centrífuga do motor"],
      dica: "Inércia: o corpo quer continuar o que fazia (andar reto).", passos: ["O ônibus vira para a esquerda; o corpo tende a continuar reto.", "Em relação ao ônibus, parece que o corpo vai para a direita (para fora da curva)."] },
    { p: "Um astronauta no espaço, longe de tudo, empurra uma caixa e larga. O que acontece com a caixa?", c: "Segue em linha reta com velocidade constante", e: ["Para logo depois, porque a força acabou", "Vai freando até parar", "Volta para o astronauta", "Acelera cada vez mais"],
      dica: "Depois de largar, há alguma força na caixa?", passos: ["Sem forças (sem atrito, sem ar), a resultante é zero.", "1ª lei: velocidade constante, em linha reta. Força não é preciso para manter o movimento, só para mudá-lo."],
      porque: { "Para logo depois, porque a força acabou": "Essa é a ideia de Aristóteles; Newton mostrou que sem força o movimento continua.", "Acelera cada vez mais": "Aceleração exige força resultante." } },
    { p: "Um carro anda em linha reta numa estrada, a 80 km/h constantes. O que se pode dizer da força resultante nele?", c: "É zero: a força do motor equilibra o atrito e a resistência do ar", e: ["Aponta para a frente, senão o carro pararia", "É igual ao peso do carro", "Aponta para trás, por causa do atrito", "É de 80 N"],
      dica: "Velocidade constante e em linha reta significa aceleração…", passos: ["Velocidade constante em linha reta: aceleração zero.", "F = m·a com a = 0: força resultante zero (as forças se equilibram)."],
      porque: { "Aponta para a frente, senão o carro pararia": "Se apontasse para a frente, o carro aceleraria; para manter a velocidade basta equilibrar." } }];
  const OHM_CONC = [
    { p: "No chuveiro elétrico, a posição \"inverno\" esquenta mais a água. Comparada à posição \"verão\", a resistência no inverno é:", c: "Menor, para passar mais corrente e dissipar mais potência", e: ["Maior, para esquentar mais", "Igual; muda só a tensão", "Zero", "Maior, para passar mais corrente"],
      dica: "A tensão da casa é fixa. Use P = U²/R: o que acontece com P se R diminui?", passos: ["A tensão é fixa (127 V ou 220 V).", "P = U²/R: com R menor, P maior, água mais quente."],
      porque: { "Maior, para esquentar mais": "Com tensão fixa, mais resistência significa menos corrente e menos potência.", "Igual; muda só a tensão": "A tensão da tomada não muda; a chave do chuveiro muda o pedaço de resistor usado." }, vis: [{ t: "circuito", tipo: "serie", rs: [8], u: 220 }] },
    { p: "Dois chuveiros têm a mesma potência, um de 127 V e outro de 220 V. Qual puxa mais corrente?", c: "O de 127 V, porque i = P/U e a tensão é menor", e: ["O de 220 V, porque a tensão é maior", "Os dois puxam a mesma corrente", "Depende só do tamanho do chuveiro", "Nenhum puxa corrente"],
      dica: "Com P igual, i = P/U.", passos: ["i = P/U: com P fixo, menor U dá maior i.", "Por isso chuveiro de 127 V pede fio mais grosso."],
      porque: { "O de 220 V, porque a tensão é maior": "Com a mesma potência, mais tensão quer dizer menos corrente.", "Os dois puxam a mesma corrente": "Só se as tensões fossem iguais." } },
    { p: "O que mede o kWh que aparece na conta de luz?", c: "Energia: potência × tempo", e: ["Potência dos aparelhos", "Corrente elétrica", "Tensão da rede", "Velocidade da energia"],
      dica: "O k é quilo, o W é watt (potência) e o h é hora.", passos: ["kW × h = potência × tempo = energia.", "1 kWh = 1 000 W durante 1 hora = 3,6 × 10⁶ J."],
      porque: { "Potência dos aparelhos": "Potência é kW; o kWh já multiplica pelo tempo." } }];
  const CIRC_CONC = [
    { p: "Numa casa, as tomadas e lâmpadas são ligadas em paralelo. Por quê?", c: "Assim todas recebem a mesma tensão e uma pode desligar sem apagar as outras", e: ["Para a corrente ser a mesma em todas", "Para gastar menos energia", "Porque em série a tensão ficaria maior em cada uma", "Porque paralelo não tem resistência"],
      dica: "Pense no que acontece se você desliga uma lâmpada da sala.", passos: ["Em paralelo, cada aparelho fica ligado direto na tensão da rede.", "Cada um tem seu caminho: desligar um não interrompe os outros."],
      porque: { "Para a corrente ser a mesma em todas": "Corrente igual em todos é característica da ligação em série.", "Porque em série a tensão ficaria maior em cada uma": "Em série a tensão se divide: cada um ficaria com menos." }, vis: [{ t: "circuito", tipo: "paralelo", rs: [60, 120], u: 127 }] },
    { p: "Num pisca-pisca antigo, as lâmpadas estão em série. Se uma queima, o que acontece?", c: "Todas apagam, porque o único caminho da corrente foi interrompido", e: ["Só ela apaga", "As outras brilham mais", "As outras brilham menos", "Nada muda"],
      dica: "Em série a corrente tem um caminho só.", passos: ["Série: um caminho só. Lâmpada queimada = circuito aberto.", "Sem corrente, todas apagam."],
      porque: { "Só ela apaga": "Isso acontece em paralelo.", "As outras brilham mais": "Sem caminho fechado, não passa corrente em nenhuma." }, vis: [{ t: "circuito", tipo: "serie", rs: [10, 10, 10], u: 12 }] },
    { p: "Ao ligar mais um aparelho em paralelo na mesma tomada (benjamim), o que acontece com a corrente total no fio?", c: "Aumenta, porque a resistência equivalente diminui", e: ["Diminui, porque a resistência aumenta", "Fica igual, porque a tensão é a mesma", "Zera", "Aumenta, porque a tensão aumenta"],
      dica: "Mais um caminho em paralelo: Req fica maior ou menor?", passos: ["Cada ramo novo em paralelo diminui a Req.", "i = U/Req: com U fixo e Req menor, a corrente total cresce. É por isso que benjamim sobrecarrega a tomada."],
      porque: { "Fica igual, porque a tensão é a mesma": "A tensão é a mesma, mas cada aparelho soma sua corrente.", "Aumenta, porque a tensão aumenta": "A tensão da rede não muda." } }];
  const ONDA_CONC = [
    { p: "Quando a luz passa do ar para a água, qual grandeza da onda NÃO muda?", c: "A frequência", e: ["A velocidade", "O comprimento de onda", "A direção, sempre", "Todas mudam"],
      dica: "Quem define a frequência é a fonte que gerou a onda.", passos: ["A frequência é a da fonte e não muda na refração.", "A velocidade diminui na água; como v = λ·f com f fixo, o λ também diminui."],
      porque: { "A velocidade": "A luz é mais lenta na água.", "O comprimento de onda": "λ diminui junto com a velocidade." } },
    { p: "Som e luz: qual afirmação está correta?", c: "O som é onda mecânica (precisa de meio); a luz é eletromagnética (anda no vácuo)", e: ["Os dois andam no vácuo", "O som é mais rápido que a luz", "A luz precisa do ar para se propagar", "Os dois são ondas mecânicas"],
      dica: "No espaço dá para ver uma explosão, mas não para ouvi-la.", passos: ["Som: vibração de partículas do meio (mecânica).", "Luz: campo elétrico e magnético, anda até no vácuo a 3 × 10⁸ m/s."],
      porque: { "O som é mais rápido que a luz": "Luz ≈ 300 000 km/s; som no ar ≈ 340 m/s." } },
    { p: "Um som mais agudo, comparado a um mais grave no mesmo ar, tem:", c: "Frequência maior e comprimento de onda menor", e: ["Frequência menor e comprimento de onda maior", "Velocidade maior", "Amplitude maior, sempre", "Frequência e comprimento de onda maiores"],
      dica: "Agudo ou grave é a altura do som, ligada à frequência. A velocidade no mesmo ar é a mesma.", passos: ["Agudo = frequência alta.", "Mesma velocidade no ar: v = λ·f, então λ menor."],
      porque: { "Velocidade maior": "No mesmo meio, todos os sons têm a mesma velocidade.", "Amplitude maior, sempre": "Amplitude é volume (intensidade), não altura." }, vis: [{ t: "onda", n: 4 }] }];
  const VISAO = [["Miopia (não enxerga bem de longe)", "Lente divergente", "miopia"], ["Hipermetropia (não enxerga bem de perto)", "Lente convergente", "hipermetropia"], ["Presbiopia, a vista cansada da idade", "Lente convergente", "hipermetropia"],
    ["Lupa para ler letras pequenas", "Lente convergente", "hipermetropia"], ["Olho alongado, imagem se forma antes da retina", "Lente divergente", "miopia"], ["Olho curto, imagem se forma depois da retina", "Lente convergente", "hipermetropia"], ["Óculos de grau −3", "Lente divergente", "miopia"], ["Óculos de grau +2", "Lente convergente", "hipermetropia"]];

  /* ---------- ajudantes de Química ---------- */
  const ELEM = [["H", 1, 1], ["He", 2, 4], ["Li", 3, 7], ["Be", 4, 9], ["B", 5, 11], ["C", 6, 12], ["N", 7, 14], ["O", 8, 16], ["F", 9, 19], ["Ne", 10, 20], ["Na", 11, 23], ["Mg", 12, 24], ["Al", 13, 27], ["Si", 14, 28], ["P", 15, 31], ["S", 16, 32], ["Cl", 17, 35], ["Ar", 18, 40], ["K", 19, 39], ["Ca", 20, 40]];
  const NOBRES = ["He", "Ne", "Ar"];
  const camadas = Z => { const o = []; let resto = Z; for (const c of [2, 8, 8, 2]) { if (resto <= 0) break; o.push(Math.min(c, resto)); resto -= c; } return o; };
  const sobre = (A, s) => sup(A) + s;
  /* [íon, Z, carga, nêutrons] */
  const ISOELET = [["Na⁺", 11, 1, 12], ["Mg²⁺", 12, 2, 12], ["Al³⁺", 13, 3, 14], ["F⁻", 9, -1, 10], ["O²⁻", 8, -2, 8], ["N³⁻", 7, -3, 7], ["K⁺", 19, 1, 20], ["Ca²⁺", 20, 2, 20], ["Cl⁻", 17, -1, 18], ["S²⁻", 16, -2, 16], ["Li⁺", 3, 1, 4]];
  const PARES_ISO = [[["C", 6, 12], ["C", 6, 14], "Isótopos"], [["H", 1, 1], ["H", 1, 3], "Isótopos"], [["O", 8, 16], ["O", 8, 18], "Isótopos"], [["Cl", 17, 35], ["Cl", 17, 37], "Isótopos"], [["U", 92, 235], ["U", 92, 238], "Isótopos"], [["H", 1, 2], ["H", 1, 3], "Isótopos"], [["C", 6, 13], ["C", 6, 12], "Isótopos"], [["Mg", 12, 24], ["Mg", 12, 26], "Isótopos"],
    [["K", 19, 40], ["Ca", 20, 40], "Isóbaros"], [["C", 6, 14], ["N", 7, 14], "Isóbaros"], [["Ar", 18, 40], ["Ca", 20, 40], "Isóbaros"], [["Ar", 18, 40], ["K", 19, 40], "Isóbaros"], [["H", 1, 3], ["He", 2, 3], "Isóbaros"], [["Fe", 26, 58], ["Ni", 28, 58], "Isóbaros"],
    [["Cl", 17, 37], ["Ca", 20, 40], "Isótonos"], [["B", 5, 11], ["C", 6, 12], "Isótonos"], [["Na", 11, 23], ["Mg", 12, 24], "Isótonos"], [["N", 7, 15], ["O", 8, 16], "Isótonos"], [["C", 6, 13], ["N", 7, 14], "Isótonos"], [["Mg", 12, 26], ["Si", 14, 28], "Isótonos"], [["K", 19, 39], ["Ca", 20, 40], "Isótonos"]];
  const PH_COISAS = [["Suco de limão", 2], ["Água pura a 25 °C", 7], ["Sabão", 10], ["Vinagre", 3], ["Leite de magnésia", 10.5], ["Água sanitária", 12], ["Refrigerante", 3], ["Sangue humano", 7.4], ["Café", 5], ["Leite", 6.5], ["Suco gástrico", 1.5], ["Água do mar", 8], ["Amoníaco de limpeza", 11.5], ["Tomate", 4.2], ["Clara de ovo", 8], ["Chuva normal", 5.6], ["Bicarbonato de sódio em água", 8.3]];
  const PH_CONC = [
    { p: "Para diminuir a acidez de um solo (pH 4,5) antes de plantar, o agricultor faz a calagem. O que ele adiciona?", c: "Calcário (CaCO₃), de caráter básico", e: ["Ácido sulfúrico, para equilibrar", "Sal de cozinha (NaCl)", "Mais água da chuva", "Vinagre"],
      dica: "Para subir o pH, precisa de algo que neutralize ácido.", passos: ["Solo ácido: pH baixo. Para subir o pH, adiciona-se uma base.", "O calcário neutraliza a acidez (CaCO₃ + 2 H⁺ → Ca²⁺ + H₂O + CO₂)."], porque: { "Ácido sulfúrico, para equilibrar": "Ácido deixaria o solo mais ácido ainda.", "Mais água da chuva": "A chuva já é levemente ácida (pH ≈ 5,6)." }, vis: [{ t: "ph", marcas: [{ v: 4.5, rot: "solo" }, { v: 6.5, rot: "depois" }] }] },
    { p: "Para aliviar a azia (excesso de ácido no estômago), o mais indicado é tomar:", c: "Leite de magnésia ou bicarbonato (bases fracas)", e: ["Suco de limão", "Refrigerante", "Água sanitária, uma base forte", "Vinagre"],
      dica: "Ácido se neutraliza com base. Mas uma base forte seria segura para beber?", passos: ["Azia: ácido demais no estômago.", "Base fraca neutraliza sem ferir: leite de magnésia [Mg(OH)₂] ou bicarbonato."], porque: { "Água sanitária, uma base forte": "Base forte queima a boca e o esôfago: nunca se bebe.", "Suco de limão": "É ácido: pioraria a azia." }, vis: [{ t: "ph", marcas: [{ v: 1.5, rot: "estômago" }, { v: 10.5, rot: "magnésia" }] }] },
    { p: "A chuva ácida é causada principalmente por:", c: "Óxidos de enxofre e nitrogênio da queima de combustíveis", e: ["Gás oxigênio do ar", "Vapor d'água dos oceanos", "Gás carbônico consumido na fotossíntese", "Ozônio da estratosfera"],
      dica: "Pense em fábricas, carros e termelétricas.", passos: ["SO₂ e NOₓ saem da queima de carvão, diesel e gasolina.", "Na água da chuva viram ácido sulfúrico e nítrico: o pH cai abaixo de 5,6."], porque: { "Gás carbônico consumido na fotossíntese": "O CO₂ deixa a chuva normal levemente ácida (5,6), mas a chuva ácida vem dos óxidos de S e N." } },
    { p: "Uma picada de formiga injeta ácido fórmico na pele. O que ajuda a neutralizar?", c: "Uma pasta de bicarbonato de sódio (básica)", e: ["Suco de limão (ácido)", "Vinagre (ácido)", "Álcool", "Açúcar"],
      dica: "Contra ácido, use uma base fraca.", passos: ["Ácido + base → sal + água (neutralização).", "Bicarbonato é uma base fraca, segura para a pele."], porque: { "Suco de limão (ácido)": "Ácido não neutraliza ácido.", "Vinagre (ácido)": "Ácido não neutraliza ácido." } }];
  const MISTURAS = [["Água pura", "Substância pura", [{ rot: "água", h: 1 }]], ["Gás oxigênio (O₂)", "Substância pura", [{ rot: "O₂", h: 1 }]], ["Água com sal dissolvido", "Mistura homogênea", [{ rot: "água + sal", h: 1 }]], ["Ar filtrado", "Mistura homogênea", [{ rot: "N₂ + O₂ + outros", h: 1 }]],
    ["Água e óleo", "Mistura heterogênea", [{ rot: "óleo", h: 0.8 }, { rot: "água", h: 1.2 }]], ["Granito", "Mistura heterogênea", [{ rot: "mica", h: 0.5, graos: true }, { rot: "feldspato", h: 0.6 }, { rot: "quartzo", h: 0.6, graos: true }]], ["Álcool 70% (álcool e água)", "Mistura homogênea", [{ rot: "álcool + água", h: 1 }]],
    ["Água com areia", "Mistura heterogênea", [{ rot: "água", h: 1.2 }, { rot: "areia", h: 0.6, graos: true }]], ["Ouro 24 quilates", "Substância pura", [{ rot: "ouro", h: 1 }]], ["Gasolina", "Mistura homogênea", [{ rot: "hidrocarbonetos", h: 1 }]],
    ["Leite visto ao microscópio (gotículas de gordura)", "Mistura heterogênea", [{ rot: "gordura", h: 0.5, graos: true }, { rot: "água", h: 1.2 }]], ["Bronze (cobre e estanho)", "Mistura homogênea", [{ rot: "cobre + estanho", h: 1 }]], ["Água gaseificada com bolhas", "Mistura heterogênea", [{ rot: "bolhas de CO₂", h: 0.5, graos: true }, { rot: "água + CO₂ dissolvido", h: 1.2 }]],
    ["Sangue visto ao microscópio", "Mistura heterogênea", [{ rot: "plasma", h: 1.1 }, { rot: "células", h: 0.7, graos: true }]], ["Vinagre (ácido acético e água)", "Mistura homogênea", [{ rot: "ácido acético + água", h: 1 }]], ["Diamante", "Substância pura", [{ rot: "carbono", h: 1 }]],
    ["Água destilada", "Substância pura", [{ rot: "água", h: 1 }]], ["Areia e limalha de ferro", "Mistura heterogênea", [{ rot: "limalha", h: 0.6, graos: true }, { rot: "areia", h: 0.6, graos: true }]], ["Soro fisiológico", "Mistura homogênea", [{ rot: "água + sal", h: 1 }]],
    ["Gás nitrogênio (N₂)", "Substância pura", [{ rot: "N₂", h: 1 }]], ["Açúcar dissolvido em água", "Mistura homogênea", [{ rot: "água + açúcar", h: 1 }]], ["Água, óleo e areia", "Mistura heterogênea", [{ rot: "óleo", h: 0.6 }, { rot: "água", h: 1 }, { rot: "areia", h: 0.5, graos: true }]]];
  const COMPON = [{ n: "sal dissolvido" }, { n: "açúcar dissolvido" }, { n: "álcool" }, { n: "óleo", fase: true, cima: true }, { n: "areia", fase: true, graos: true }, { n: "cubos de gelo", fase: true, cima: true, agua: true }, { n: "limalha de ferro", fase: true, graos: true }];
  const AQUEC = [["Ao aquecer uma amostra, a temperatura fica parada durante a fusão e também durante a ebulição. A amostra é:", "Substância pura", "Dois patamares: fusão e ebulição em temperatura constante."],
    ["Uma amostra funde numa faixa de temperatura, mas ferve sempre na mesma temperatura. Ela é:", "Mistura azeotrópica", "Patamar só na ebulição."], ["Uma amostra funde numa temperatura fixa, mas ferve numa faixa de temperatura. Ela é:", "Mistura eutética", "Patamar só na fusão."],
    ["Ao aquecer uma amostra, a temperatura não para de subir em nenhuma mudança de estado. Ela é:", "Mistura comum", "Sem patamares."], ["O álcool 96 °GL (96% de álcool e 4% de água) ferve sempre a 78,2 °C, como se fosse puro. Ele é:", "Mistura azeotrópica", "Ferve em temperatura constante sem ser puro."],
    ["A solda de estanho e chumbo usada em eletrônica funde numa temperatura fixa (183 °C). Ela é:", "Mistura eutética", "Funde em temperatura constante sem ser pura."], ["A água do mar começa a ferver perto de 100 °C e a temperatura vai subindo enquanto ferve. Ela é:", "Mistura comum", "Sem patamar: a temperatura sobe durante a ebulição."]];
  const METODOS = ["Filtração", "Decantação", "Destilação simples", "Destilação fracionada", "Evaporação", "Separação magnética", "Centrifugação", "Flotação", "Cromatografia"];
  const PRINC = { "Filtração": "Filtração: o filtro segura o sólido não dissolvido e deixa passar o líquido.", "Decantação": "Decantação: o mais denso assenta ou fica embaixo; com dois líquidos usa-se o funil de separação.", "Destilação simples": "Destilação simples: ferve o líquido e condensa o vapor; o sólido dissolvido fica no balão.",
    "Destilação fracionada": "Destilação fracionada: separa líquidos misturados pelas temperaturas de ebulição, numa coluna.", "Evaporação": "Evaporação: deixa o líquido sumir para ficar com o sólido dissolvido.", "Separação magnética": "Separação magnética: o ímã puxa só o material magnético (ferro).",
    "Centrifugação": "Centrifugação: gira rápido e acelera a decantação.", "Flotação": "Flotação: num líquido, uma parte boia e a outra afunda.", "Cromatografia": "Cromatografia: cada substância corre uma distância diferente no papel com o solvente." };
  const PROP = { "Filtração": "Tamanho das partículas", "Decantação": "Densidade (o mais denso fica embaixo)", "Destilação simples": "Temperatura de ebulição", "Separação magnética": "Atração por ímã (magnetismo)", "Cromatografia": "Afinidade com o papel e o solvente (adsorção)" };
  const SEPARA = [["Separar areia da água", "Filtração", [{ rot: "água", h: 1.2 }, { rot: "areia", h: 0.6, graos: true }]], ["Obter água pura da água do mar", "Destilação simples", [{ rot: "água + sal", h: 1 }]], ["Separar água e óleo", "Decantação", [{ rot: "óleo", h: 0.8 }, { rot: "água", h: 1.2 }]],
    ["Separar os componentes do petróleo", "Destilação fracionada"], ["Separar limalha de ferro da areia", "Separação magnética", [{ rot: "limalha", h: 0.6, graos: true }, { rot: "areia", h: 0.6, graos: true }]], ["Coar o café", "Filtração"], ["Separar álcool da água", "Destilação fracionada", [{ rot: "álcool + água", h: 1 }]],
    ["Obter sal nas salinas", "Evaporação", [{ rot: "água do mar", h: 1 }]], ["Separar o plasma das células do sangue rapidamente", "Centrifugação", [{ rot: "plasma", h: 1.1 }, { rot: "células", h: 0.7, graos: true }]], ["Separar serragem de areia usando água", "Flotação", [{ rot: "serragem", h: 0.5, graos: true }, { rot: "água", h: 1 }, { rot: "areia", h: 0.5, graos: true }]],
    ["Separar os pigmentos da tinta de uma caneta", "Cromatografia"], ["Obter oxigênio e nitrogênio do ar liquefeito", "Destilação fracionada"], ["Separar a nata do leite na indústria", "Centrifugação"], ["Ficar só com o sal de uma solução de água e sal", "Evaporação", [{ rot: "água + sal", h: 1 }]],
    ["Deixar a terra assentar no fundo de um balde de água barrenta", "Decantação", [{ rot: "água", h: 1.2 }, { rot: "terra", h: 0.6, graos: true }]], ["Segurar a poeira no aspirador de pó", "Filtração"], ["Obter água potável com um destilador solar", "Destilação simples", [{ rot: "água salobra", h: 1 }]],
    ["Separar acetona da água", "Destilação fracionada", [{ rot: "acetona + água", h: 1 }]], ["Separar gasolina e água", "Decantação", [{ rot: "gasolina", h: 0.8 }, { rot: "água", h: 1.2 }]], ["Separar os pigmentos da clorofila de uma folha", "Cromatografia"],
    ["Separar latas de aço do lixo reciclável", "Separação magnética"], ["Preparar uma amostra de sangue para exame no laboratório", "Centrifugação", [{ rot: "plasma", h: 1.1 }, { rot: "células", h: 0.7, graos: true }]], ["Separar cascas de arroz dos grãos mergulhando em água", "Flotação", [{ rot: "cascas", h: 0.5, graos: true }, { rot: "água", h: 1 }, { rot: "grãos", h: 0.5, graos: true }]]];
  const SEQ = [["areia, sal e água", "Filtração (tira a areia) e depois destilação simples (separa água e sal)"], ["água, óleo e areia", "Filtração (tira a areia) e depois decantação no funil (separa água e óleo)"],
    ["limalha de ferro, areia e sal", "Ímã (tira o ferro); água e filtração (tira a areia); evaporação (sobra o sal)"], ["água, álcool e areia", "Filtração (tira a areia) e depois destilação fracionada (separa água e álcool)"], ["serragem, areia e sal", "Água e flotação (tira a serragem); filtração (tira a areia); evaporação (sobra o sal)"]];
  const SEP_CONC = [
    { p: "Numa estação de tratamento de água, qual é a ordem das etapas principais?", c: "Floculação, decantação, filtração e cloração", e: ["Cloração, filtração, floculação e decantação", "Filtração, cloração, decantação e floculação", "Decantação, floculação, cloração e filtração", "Destilação, filtração e cloração"],
      dica: "Primeiro é preciso juntar a sujeira fina em flocos; o cloro vem no fim, para a água já limpa.", passos: ["Floculação: sulfato de alumínio junta a sujeira em flocos.", "Decantação: os flocos assentam.", "Filtração: areia e cascalho seguram o que sobrou.", "Cloração: mata os microrganismos."], porque: { "Destilação, filtração e cloração": "Destilar a água de uma cidade inteira gastaria energia demais." } },
    { p: "Por que a destilação fracionada consegue separar gasolina, querosene e diesel do petróleo?", c: "Porque cada fração tem uma faixa de temperatura de ebulição diferente", e: ["Porque têm densidades diferentes e boiam", "Porque o petróleo é uma mistura heterogênea", "Porque reagem com o calor e viram outras substâncias", "Porque têm cores diferentes"],
      dica: "O que acontece com cada fração ao subir pela coluna quente?", passos: ["O petróleo aquecido vira vapor e sobe pela coluna, que esfria para cima.", "Cada fração condensa na altura em que a temperatura fica abaixo da sua ebulição."], porque: { "Porque reagem com o calor e viram outras substâncias": "Destilação é processo físico: as substâncias não mudam." } },
    { p: "Na destilação simples de água com sal, onde fica o sal no fim?", c: "No balão aquecido, porque não evapora", e: ["No condensador", "Junto com a água destilada", "Evapora junto com a água", "Some, porque se decompõe"],
      dica: "Qual dos dois ferve a 100 °C?", passos: ["A água ferve, vira vapor, condensa e é recolhida.", "O sal (ebulição de 1 413 °C) fica no balão."] },
    { p: "Por que se usa sulfato de alumínio no tratamento de água?", c: "Para juntar as partículas finas de sujeira em flocos que assentam", e: ["Para matar as bactérias", "Para tirar o sal da água", "Para dar cor à água", "Para corrigir o cheiro de cloro"],
      dica: "Pense na etapa de floculação.", passos: ["Partículas muito finas não assentam sozinhas.", "O sulfato de alumínio forma flocos que arrastam a sujeira para o fundo."], porque: { "Para matar as bactérias": "Isso é a cloração." } }];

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
    fiNewton: comNiveis((r, h, nv) => {
      const como = ["1ª lei (inércia): sem força resultante, o corpo continua parado ou em linha reta com a mesma velocidade.", "2ª lei: força resultante = massa × aceleração (F = m·a). Mais força, mais aceleração; mais massa, menos.", "3ª lei (ação e reação): forças em pares, de mesma intensidade e sentidos opostos, em corpos DIFERENTES (por isso não se anulam)."];
      const L = ["1ª lei (inércia)", "2ª lei (F = m·a)", "3ª lei (ação e reação)"], PQ = { [L[0]]: "Inércia: o corpo tende a manter o que já fazia.", [L[1]]: "2ª lei fala de quanto acelera para uma força e uma massa.", [L[2]]: "3ª lei precisa de dois corpos trocando forças." };
      if (nv === 1) { const [d, c] = r.pick(NEWTON); const o = {}; for (const l of L) if (l !== c) o[l] = PQ[l] + " Não é o caso aqui.";
        return alt(r, `${d} Qual lei de Newton explica melhor?`, c, L.concat(["Lei da gravitação universal"]), "", {
          dica: "Pergunte: o corpo está \"querendo continuar\" o que fazia (1ª)? Compara força e aceleração (2ª)? Tem dois corpos se empurrando (3ª)?", como,
          passos: [c === L[0] ? "O corpo continua no estado em que estava: inércia." : c === L[1] ? "A situação compara força, massa e aceleração: F = m·a." : "Há dois corpos trocando forças opostas: ação e reação.", `Resposta: ${c}.`],
          porque: Object.assign(o, { "Lei da gravitação universal": "Gravitação explica a atração entre massas (planetas, peso), não esta situação." }), vis: c === L[1] ? [{ t: "forcas", m: "m", fs: [{ v: 20, ang: 0, rot: "F" }] }] : [] }); }
      if (nv === 2) { if (r.f() < 0.35) { const Q = r.pick(NEWTON_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] }); }
        const m1 = r.pick([40, 50, 60, 70, 80]), m2 = r.pick([20, 25, 30, 40, 50]), F = r.pick([40, 60, 80, 100, 120, 200]), pedeA = r.f() < 0.5;
        return num(`Num rinque de gelo sem atrito, um patinador A (${m1} kg) empurra uma patinadora B (${m2} kg) com uma força de ${F} N. Qual é a aceleração ${pedeA ? "do patinador A" : "da patinadora B"}, em m/s²?`, F / (pedeA ? m1 : m2), "", 1e-6, {
          dica: "3ª lei: B empurra A de volta com a mesma força. Depois use a = F/m com a massa de quem a pergunta quer.", como,
          passos: [`3ª lei: A empurra B com ${F} N e B empurra A com ${F} N, em sentido oposto.`, `2ª lei para ${pedeA ? "A" : "B"}: a = ${F} ÷ ${pedeA ? m1 : m2} = ${fmt(F / (pedeA ? m1 : m2))} m/s².`, "Mesma força, massas diferentes: o mais leve acelera mais."],
          vis: [{ t: "forcas", m: (pedeA ? m1 : m2) + " kg", fs: [{ v: F, ang: pedeA ? 180 : 0, rot: F + " N" }] }] }); }
      const m = r.pick([50, 60, 70, 80, 90]), a = r.pick([1, 2, 3]), sobe = r.f() < 0.5, N = m * (10 + (sobe ? a : -a));
      return num(`Use g = 10 m/s². Uma pessoa de ${m} kg está sobre uma balança dentro de um elevador que ${sobe ? "acelera para cima" : "acelera para baixo"} a ${a} m/s². Quanto a balança marca, em newtons?`, N, "", null, {
        dica: "A balança mede a normal (N), não o peso. Escreva a 2ª lei com as duas forças: peso para baixo e normal para cima.", como: como.concat(["Peso P = m·g. A balança marca a força normal."]),
        passos: [`Peso: ${m} × 10 = ${m * 10} N (para baixo).`, sobe ? `Acelerando para cima, a resultante aponta para cima: N − P = m·a → N = ${m * 10} + ${m} × ${a}.` : `Acelerando para baixo, a resultante aponta para baixo: P − N = m·a → N = ${m * 10} − ${m} × ${a}.`, `N = ${N} N (a pessoa se sente ${sobe ? "mais pesada" : "mais leve"}).`],
        vis: [{ t: "forcas", m: m + " kg", fs: [{ v: N, ang: 0, rot: "N = " + N + " N" }, { v: m * 10, ang: 180, rot: "P = " + m * 10 + " N" }] }] });
    }),
    fiFma: comNiveis((r, h, nv) => {
      const como = ["Some as forças com sinal: mesmo sentido somam, sentidos opostos subtraem. O que sobra é a força resultante.", "2ª lei de Newton: resultante = massa × aceleração (F = m·a).", "Isole o que a pergunta quer: a = F/m, m = F/a."];
      if (nv === 1) { const k = r.int(0, 2), m = r.int(2, 40), a = r.int(1, 8), F = m * a;
        const [p, res, pas] = [[`Qual força resultante é necessária para dar aceleração de ${a} m/s² a um corpo de ${m} kg, em N?`, F, `F = m·a = ${m} × ${a} = ${F} N.`], [`Uma força resultante de ${F} N age sobre um corpo de ${m} kg. Qual é a aceleração, em m/s²?`, a, `a = F/m = ${F} ÷ ${m} = ${a} m/s².`], [`Uma força resultante de ${F} N dá a um corpo aceleração de ${a} m/s². Qual é a massa do corpo, em kg?`, m, `m = F/a = ${F} ÷ ${a} = ${m} kg.`]][k];
        return num(p, res, "", null, { dica: "Escreva F = m·a e coloque os dois valores que o enunciado deu.", como, passos: ["F = m·a.", pas], vis: [{ t: "forcas", m: k === 2 ? "? kg" : m + " kg", fs: [{ v: F, ang: 0, rot: k === 0 ? "F = ?" : F + " N" }] }] }); }
      if (nv === 2) { const k = r.int(0, 2), mm = r.pick([2, 4, 5, 8, 10]);
        if (k === 2) { const F = r.int(6, 20) * 5, fat = r.int(1, F / 5 - 1) * 5;
          return num(`Uma pessoa empurra uma caixa de ${mm} kg com ${F} N, e o atrito com o chão vale ${fat} N. Qual é a aceleração da caixa, em m/s²?`, (F - fat) / mm, "", 1e-6, {
            dica: "O atrito é contra o movimento: subtraia antes de dividir pela massa.", como, passos: [`Resultante: ${F} − ${fat} = ${F - fat} N.`, `a = ${F - fat} ÷ ${mm} = ${fmt((F - fat) / mm)} m/s².`],
            vis: [{ t: "forcas", m: mm + " kg", fs: [{ v: F, ang: 0, rot: F + " N" }, { v: fat, ang: 180, rot: "atrito " + fat + " N" }] }] }); }
        const F1 = r.int(10, 60), F2 = r.int(5, F1 - 2), opostas = k === 0, R = opostas ? F1 - F2 : F1 + F2;
        return num(`Duas forças de ${F1} N e ${F2} N, ${opostas ? "em sentidos opostos" : "no mesmo sentido"}, agem num bloco de ${mm} kg. Qual é a aceleração, em m/s²?`, R / mm, "", 1e-6, {
          dica: opostas ? "Forças opostas: a resultante é a diferença." : "Mesmo sentido: a resultante é a soma.", como, passos: [`Resultante: ${F1} ${opostas ? "−" : "+"} ${F2} = ${R} N.`, `a = ${R} ÷ ${mm} = ${fmt(R / mm)} m/s².`],
          vis: [{ t: "forcas", m: mm + " kg", fs: opostas ? [{ v: F1, ang: 0 }, { v: F2, ang: 180 }] : [{ v: F1, ang: 0 }, { v: F2, ang: 0, cor: "b" }] }] }); }
      const m1 = r.pick([2, 3, 4, 5]), m2 = r.pick([1, 2, 3, 5, 6]), a = r.pick([1, 2, 3, 4]), F = (m1 + m2) * a, pedeT = r.f() < 0.5;
      return num(`Dois blocos, A (${m1} kg) e B (${m2} kg), estão ligados por um fio num piso sem atrito. Uma força de ${F} N puxa o bloco A, e A puxa B pelo fio. ${pedeT ? "Qual é a tração no fio, em N?" : "Qual é a aceleração do conjunto, em m/s²?"}`, pedeT ? m2 * a : a, "", null, {
        dica: pedeT ? "Primeiro ache a aceleração do conjunto; depois olhe só para o bloco B: a única força nele é a tração." : "Os dois andam juntos: trate como um bloco só, com a soma das massas.", como: como.concat(["Em sistemas de blocos: conjunto inteiro para a aceleração, um bloco isolado para a força entre eles."]),
        passos: [`Conjunto: a = F/(mA + mB) = ${F} ÷ ${m1 + m2} = ${a} m/s².`].concat(pedeT ? [`Bloco B sozinho: T = mB·a = ${m2} × ${a} = ${m2 * a} N.`, `Confere no A: ${F} − ${m2 * a} = ${m1 * a} = ${m1} × ${a}.`] : []),
        vis: [{ t: "forcas", m: `${m1 + m2} kg`, fs: [{ v: F, ang: 0, rot: F + " N" }] }] });
    }),
    fiOhm: comNiveis((r, h, nv) => {
      const como = ["Lei de Ohm: U = R·i (tensão em volts, resistência em ohms, corrente em ampères).", "Potência elétrica: P = U·i. Com Ohm, também P = R·i² = U²/R.", "Energia gasta = potência × tempo; em kWh, potência em kW e tempo em horas."];
      const cir = (R, U) => [{ t: "circuito", tipo: "serie", rs: [R], u: U }];
      if (nv === 1) { const k = r.int(0, 2), R = r.pick([2, 4, 5, 10, 20, 50, 100]), i = r.pick([0.5, 1, 2, 3, 4, 5]), U = R * i;
        const [p, res, pas] = [[`Um resistor de ${R} Ω é percorrido por ${fmt(i)} A. Qual é a tensão, em V?`, U, `U = R·i = ${R} × ${fmt(i)} = ${fmt(U)} V.`], [`Um resistor de ${R} Ω está ligado em ${fmt(U)} V. Qual é a corrente, em A?`, i, `i = U/R = ${fmt(U)} ÷ ${R} = ${fmt(i)} A.`], [`Um resistor ligado em ${fmt(U)} V é percorrido por ${fmt(i)} A. Qual é a resistência, em Ω?`, R, `R = U/i = ${fmt(U)} ÷ ${fmt(i)} = ${R} Ω.`]][k];
        return num(p, res, "", 1e-6, { dica: "Escreva U = R·i e isole o que falta.", como, passos: ["U = R·i.", pas], vis: cir(k === 2 ? "?" : R, k === 0 ? "?" : U) }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const U = r.pick([110, 220]), i = r.pick([2, 5, 10, 20]); return num(`Um aparelho ligado em ${U} V é percorrido por ${i} A. Qual é a potência, em W?`, U * i, "", null, { dica: "Potência = tensão × corrente.", como, passos: [`P = U·i = ${U} × ${i} = ${fmt(U * i)} W.`], vis: cir(U / i, U) }); }
        if (k === 1) { const P = r.pick([1100, 2200, 4400, 5500, 6600]), V = r.pick([110, 220]); return num(`Um chuveiro de ${fmt(P)} W funciona em ${V} V. Qual é a corrente, em A?`, P / V, "", 1e-6, { dica: "Use P = U·i e isole a corrente.", como, passos: [`i = P/U = ${fmt(P)} ÷ ${V} = ${fmt(P / V)} A.`, "É por isso que chuveiro pede fio grosso e disjuntor próprio."], vis: cir(r2(V * V / P), V) }); }
        const R = r.pick([2, 5, 10, 20]), i = r.pick([2, 3, 4, 5]); return num(`Um resistor de ${R} Ω é percorrido por ${i} A. Que potência ele dissipa, em W?`, R * i * i, "", null, { dica: "Junte P = U·i com U = R·i.", como, passos: [`U = R·i = ${R} × ${i} = ${R * i} V.`, `P = U·i = ${R * i} × ${i} = ${R * i * i} W (ou P = R·i² direto).`], vis: cir(R, R * i) }); }
      if (r.f() < 0.65) { const P = r.pick([3000, 4500, 5400, 6000]), min = r.pick([10, 15, 20, 30]), dias = 30, preco = r.pick([0.6, 0.8, 0.9, 1]), kwh = P / 1000 * min / 60 * dias;
        return num(`Um chuveiro de ${fmt(P)} W é usado ${min} minutos por dia, durante ${dias} dias. Com o kWh a ${dinheiro(preco)}, quanto custa esse uso no mês, em reais? (até 2 casas)`, r2(kwh * preco), "", 0.011, {
          dica: "Passe a potência para kW e o tempo total para horas; multiplique para ter kWh.", como,
          passos: [`Potência: ${fmt(P)} W = ${fmt(P / 1000)} kW.`, `Tempo: ${min} min × ${dias} = ${min * dias} min = ${fmt(min * dias / 60)} h.`, `Energia: ${fmt(P / 1000)} × ${fmt(min * dias / 60)} = ${fmt(kwh)} kWh.`, `Custo: ${fmt(kwh)} × ${fmt(preco)} = ${dinheiro(r2(kwh * preco))}.`], vis: [] }); }
      const Q = r.pick(OHM_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] });
    }),
    fiCircuito: comNiveis((r, h, nv) => {
      const como = ["Série: um caminho só. A corrente é a mesma em todos e as resistências se somam (Req = R1 + R2 + …).", "Paralelo: vários caminhos. A tensão é a mesma em todos e Req fica menor que o menor resistor (1/Req = 1/R1 + 1/R2 + …; para dois: produto ÷ soma).", "Com Req, a corrente total sai de i = U/Req."];
      if (nv === 1) { const a = r.pick([2, 3, 4, 6, 10, 12]), b = r.pick([3, 4, 6, 12, 15, 20, 30]), serie = r.f() < 0.5; if (a === b) return G.fiCircuito(r, h, nv);
        return num(`Dois resistores de ${a} Ω e ${b} Ω estão em ${serie ? "série" : "paralelo"}. Qual é a resistência equivalente, em Ω? (até 2 casas)`, serie ? a + b : r2(a * b / (a + b)), "", serie ? null : 0.011, {
          dica: serie ? "Em série, as resistências se somam." : "Em paralelo com dois resistores: produto dividido pela soma.", como,
          passos: serie ? [`Req = ${a} + ${b} = ${a + b} Ω.`] : [`Req = (${a} × ${b}) ÷ (${a} + ${b}) = ${a * b} ÷ ${a + b} = ${fmt(a * b / (a + b), 2)} Ω.`, `Confere: é menor que ${Math.min(a, b)} Ω, o menor dos dois.`], vis: [{ t: "circuito", tipo: serie ? "serie" : "paralelo", rs: [a, b] }] }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const rs = [r.pick([2, 3, 5]), r.pick([4, 6, 10]), r.pick([1, 8, 12])], U = rs.reduce((x, y) => x + y) * r.pick([1, 2, 3]), Rq = rs.reduce((x, y) => x + y);
          return num(`Três resistores de ${rs.join(" Ω, ")} Ω estão em série numa bateria de ${U} V. Qual é a corrente no circuito, em A?`, U / Rq, "", 1e-6, { dica: "Primeiro a resistência equivalente; depois i = U/Req.", como, passos: [`Req = ${rs.join(" + ")} = ${Rq} Ω.`, `i = ${U} ÷ ${Rq} = ${fmt(U / Rq)} A (a mesma em todos).`], vis: [{ t: "circuito", tipo: "serie", rs, u: U }] }); }
        if (k === 1) { const R = r.pick([12, 24, 30, 60]), n = r.pick([2, 3, 4, 6]); return num(`${n} lâmpadas iguais de ${R} Ω estão ligadas em paralelo. Qual é a resistência equivalente, em Ω?`, R / n, "", 1e-6, { dica: "Resistores iguais em paralelo: divida o valor de um pelo número deles.", como, passos: [`1/Req = ${n} × 1/${R} → Req = ${R} ÷ ${n} = ${fmt(R / n)} Ω.`], vis: [{ t: "circuito", tipo: "paralelo", rs: Array(Math.min(n, 3)).fill(R) }] }); }
        const a = r.pick([3, 4, 6, 12]), b = r.pick([6, 12, 4, 2]), U = r.pick([12, 24]); if (a === b) return G.fiCircuito(r, h, nv); const it = U / a + U / b;
        return num(`Dois resistores de ${a} Ω e ${b} Ω estão em paralelo numa fonte de ${U} V. Qual é a corrente total que sai da fonte, em A?`, it, "", 1e-6, { dica: "Em paralelo, cada resistor recebe a tensão inteira: ache a corrente de cada um e some.", como, passos: [`i₁ = ${U} ÷ ${a} = ${fmt(U / a)} A; i₂ = ${U} ÷ ${b} = ${fmt(U / b)} A.`, `Total: ${fmt(U / a)} + ${fmt(U / b)} = ${fmt(it)} A.`], vis: [{ t: "circuito", tipo: "paralelo", rs: [a, b], u: U }] }); }
      if (r.f() < 0.5) { const R1 = r.pick([2, 4, 5, 8]), [R2, R3] = r.pick([[6, 3], [4, 4], [12, 6], [10, 10], [6, 12]]), par = R2 * R3 / (R2 + R3), Rq = R1 + par, U = Rq * r.pick([1, 2, 3]);
        return num(`Um resistor de ${R1} Ω está em série com um conjunto de dois resistores em paralelo (${R2} Ω e ${R3} Ω), numa fonte de ${U} V. Qual é a corrente total, em A?`, U / Rq, "", 1e-6, {
          dica: "Resolva de dentro para fora: primeiro o paralelo vira um resistor só; depois some com o de série.", como,
          passos: [`Paralelo: ${R2} × ${R3} ÷ (${R2} + ${R3}) = ${fmt(par)} Ω.`, `Série com ${R1} Ω: Req = ${R1} + ${fmt(par)} = ${fmt(Rq)} Ω.`, `i = ${U} ÷ ${fmt(Rq)} = ${fmt(U / Rq)} A.`], vis: [{ t: "circuito", tipo: "paralelo", rs: [R2, R3] }, { t: "circuito", tipo: "serie", rs: [R1, r2(par)], u: U }] }); }
      const Q = r.pick(CIRC_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] });
    }),
    fiOnda: comNiveis((r, h, nv) => {
      const como = ["Comprimento de onda (λ): distância entre duas cristas seguidas. Frequência (f): quantas ondas passam por segundo (Hz). Período: T = 1/f.", "Equação fundamental: v = λ·f.", "Quando a onda muda de meio, a frequência não muda (quem manda é a fonte); mudam a velocidade e o λ."];
      if (nv === 1) { const k = r.int(0, 2), l = r.pick([0.5, 1, 1.5, 2, 3, 4]), f = r.pick([10, 20, 50, 100, 170, 200]), v = l * f;
        const [p, res, pas] = [[`Uma onda tem comprimento ${fmt(l)} m e frequência ${f} Hz. Qual é a velocidade, em m/s?`, v, `v = λ·f = ${fmt(l)} × ${f} = ${fmt(v)} m/s.`], [`Uma onda de ${fmt(v)} m/s tem frequência ${f} Hz. Qual é o comprimento de onda, em m?`, l, `λ = v/f = ${fmt(v)} ÷ ${f} = ${fmt(l)} m.`], [`Uma onda de ${fmt(v)} m/s tem comprimento de onda ${fmt(l)} m. Qual é a frequência, em Hz?`, f, `f = v/λ = ${fmt(v)} ÷ ${fmt(l)} = ${f} Hz.`]][k];
        return num(p, res, "", 1e-6, { dica: "Escreva v = λ·f e isole o que falta.", como, passos: ["v = λ·f.", pas], vis: [{ t: "onda", n: 2, lam: k === 1 ? "?" : fmt(l) + " m" }] }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const n = r.pick([2, 3, 4]), L = n * r.pick([0.5, 1, 2]), f = r.pick([5, 10, 20]); return num(`Num trecho de corda de ${fmt(L)} m cabem exatamente ${n} comprimentos de onda (como na figura). A frequência é ${f} Hz. Qual é a velocidade da onda, em m/s?`, L / n * f, "", 1e-6, { dica: "Primeiro ache um λ: divida o trecho pelo número de ondas.", como, passos: [`λ = ${fmt(L)} ÷ ${n} = ${fmt(L / n)} m.`, `v = ${fmt(L / n)} × ${f} = ${fmt(L / n * f)} m/s.`], vis: [{ t: "onda", n, lam: fmt(L / n) + " m" }] }); }
        if (k === 1) { const f = r.pick([85, 170, 340, 680, 1700]); return num(`O som se propaga no ar a 340 m/s. Qual é o comprimento de onda de um som de ${f} Hz, em m?`, 340 / f, "", 1e-6, { dica: "λ = v/f.", como, passos: [`λ = 340 ÷ ${f} = ${fmt(340 / f)} m.`, "Som mais agudo (frequência maior) tem λ menor."], vis: [{ t: "onda", n: f >= 680 ? 4 : 2, lam: fmt(340 / f) + " m" }] }); }
        const f = r.pick([2, 4, 5, 10, 20, 50]); return num(`Uma onda tem frequência de ${f} Hz. Qual é o período, em segundos?`, 1 / f, "", 1e-6, { dica: "Período é o tempo de uma onda inteira: o inverso da frequência.", como, passos: [`T = 1/f = 1 ÷ ${f} = ${fmt(1 / f)} s.`], vis: [{ t: "onda", n: 2 }] }); }
      if (r.f() < 0.5) { const f = r.pick([88, 90, 96, 100, 104]); return num(`Uma rádio FM transmite em ${f} MHz. Use c = 3 × 10⁸ m/s. Qual é o comprimento de onda, em metros? (até 2 casas)`, r2(3e8 / (f * 1e6)), "", 0.011, { dica: "Passe MHz para Hz (× 10⁶) e use λ = c/f.", como, passos: [`f = ${f} × 10⁶ Hz.`, `λ = 3 × 10⁸ ÷ (${f} × 10⁶) = 300 ÷ ${f} = ${fmt(3e8 / (f * 1e6), 2)} m.`], vis: [{ t: "onda", n: 2, lam: fmt(3e8 / (f * 1e6), 2) + " m" }] }); }
      if (r.f() < 0.6) { const f = r.pick([100, 200, 250, 500, 1000]), luz = false, v1 = 340, v2 = r.pick([1500, 1450, 5000]), meio = { 1500: "água do mar", 1450: "água doce", 5000: "aço" }[v2];
        return num(`Um som de ${f} Hz passa do ar (340 m/s) para ${meio === "aço" ? "um trilho de aço" : "a " + meio} (${fmt(v2)} m/s). Qual é o comprimento de onda nesse novo meio, em metros?`, v2 / f, "", 1e-6, {
          dica: "Na mudança de meio a frequência continua a mesma. Use λ = v/f com a velocidade nova.", como,
          passos: [`A frequência continua ${f} Hz.`, `No ar: λ = 340 ÷ ${f} = ${fmt(v1 / f)} m. No novo meio: λ = ${fmt(v2)} ÷ ${f} = ${fmt(v2 / f)} m.`, "Velocidade maior, λ maior (f igual)."], vis: [{ t: "onda", n: 2, lam: fmt(v2 / f) + " m" }] }); }
      const Q = r.pick(ONDA_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [{ t: "onda", n: 2 }] });
    }),
    fiVisao: comNiveis((r, h, nv) => {
      const como = ["Olho normal: a imagem se forma exatamente na retina.", "Miopia: olho alongado, imagem antes da retina; não vê bem de longe. Corrige com lente divergente (grau negativo).", "Hipermetropia: olho curto, imagem depois da retina; não vê bem de perto. Corrige com lente convergente (grau positivo). Presbiopia (vista cansada) também usa convergente.", "Vergência (grau, em dioptrias): V = 1/f, com f em metros."];
      if (nv === 1 && r.f() < 0.4) { const g = r.pick([-6, -5, -4, -3.5, -3, -2.5, -2, -1.5, -1, -0.75, -0.5, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5, 4]), conv = g > 0, certa = conv ? "Convergente, para hipermetropia ou vista cansada" : "Divergente, para miopia";
        return alt(r, `Uma receita de óculos indica lente de ${g > 0 ? "+" : ""}${fmt(g)} di (graus). Que lente é essa e para que serve?`, certa, ["Divergente, para miopia", "Convergente, para hipermetropia ou vista cansada", "Divergente, para hipermetropia", "Convergente, para miopia", "Cilíndrica, para astigmatismo"], "", {
          dica: "O sinal do grau diz o tipo: positivo junta os raios (convergente); negativo espalha (divergente).", como,
          passos: [`Grau ${conv ? "positivo" : "negativo"}: lente ${conv ? "convergente" : "divergente"}.`, conv ? "Convergente puxa a imagem para a frente: corrige hipermetropia e vista cansada." : "Divergente empurra a imagem para trás: corrige miopia."],
          porque: { "Convergente, para miopia": "O míope já junta os raios demais (antes da retina): precisa espalhar.", "Divergente, para hipermetropia": "O hipermetrope precisa de ajuda para juntar os raios: convergente.", "Cilíndrica, para astigmatismo": "Astigmatismo aparece como cilíndrico (CIL) na receita; aqui é o esférico." }, vis: [{ t: "olho", defeito: conv ? "hipermetropia" : "miopia" }] }); }
      if (nv === 1) { const [d, c, def] = r.pick(VISAO); return alt(r, `${d}: que tipo de lente corrige ou resolve?`, c, ["Lente divergente", "Lente convergente", "Espelho plano", "Lente cilíndrica"], "", {
        dica: "Onde a imagem se forma: antes da retina pede empurrar o foco para trás (divergente); depois, puxar para a frente (convergente).", como,
        passos: [def === "miopia" ? "Imagem antes da retina: a lente divergente espalha os raios e o foco vai para trás." : "Imagem depois da retina (ou objeto perto demais): a lente convergente junta os raios antes.", `Resposta: ${c}.`],
        porque: { "Lente divergente": "Divergente espalha os raios: serve para miopia.", "Lente convergente": "Convergente junta os raios: serve para hipermetropia, vista cansada e lupa.", "Espelho plano": "Espelho reflete; óculos e lupa refratam (lentes).", "Lente cilíndrica": "Lente cilíndrica corrige astigmatismo." }, vis: [{ t: "olho", defeito: def }] }); }
      if (nv === 2) { if (r.f() < 0.5) { const def = r.pick(["miopia", "hipermetropia"]), certa = def === "miopia" ? "Antes da retina" : "Depois da retina";
          return alt(r, `Numa pessoa com ${def}, olhando um objeto ${def === "miopia" ? "distante" : "próximo"}, onde se forma a imagem sem óculos?`, certa, ["Antes da retina", "Depois da retina", "Exatamente na retina", "No cristalino"], "", { dica: def === "miopia" ? "O olho do míope é mais comprido que o normal." : "O olho do hipermetrope é mais curto que o normal.", como, passos: [def === "miopia" ? "Olho alongado: os raios se cruzam antes de chegar à retina." : "Olho curto: a retina chega antes de os raios se cruzarem.", `Resposta: ${certa}.`], porque: { "Exatamente na retina": "Assim é o olho normal." }, vis: [{ t: "olho", defeito: def }] }); }
        if (r.f() < 0.5) { const fc = r.pick([10, 20, 25, 40, 50, 80, 100, 200]), conv = r.f() < 0.5, V = (conv ? 1 : -1) * 100 / fc;
          return num(`Uma lente ${conv ? "convergente" : "divergente"} tem distância focal de ${fc} cm. Qual é a vergência (grau), em dioptrias? (com sinal)`, V, "", 1e-6, { dica: "Passe a distância focal para metros e use V = 1/f (divergente tem f negativo).", como, passos: [`f = ${conv ? "" : "−"}${fmt(fc / 100)} m.`, `V = 1 ÷ ${conv ? "" : "(−"}${fmt(fc / 100)}${conv ? "" : ")"} = ${fmt(V)} di.`], vis: [{ t: "olho", defeito: conv ? "hipermetropia" : "miopia" }] }); }
        const g = r.pick([-5, -4, -2.5, -2, -1.25, -1, -0.5, 0.5, 1, 1.25, 2, 2.5, 4, 5]); return num(`Uma lente de ${g > 0 ? "+" : ""}${fmt(g)} di (graus). Qual é o módulo da distância focal, em metros?`, Math.abs(1 / g), "", 1e-6, { dica: "V = 1/f, então f = 1/V.", como, passos: [`f = 1/V = 1 ÷ ${fmt(g)} = ${fmt(1 / g)} m.`, g < 0 ? "Negativa: lente divergente (miopia)." : "Positiva: lente convergente (hipermetropia ou vista cansada)."], vis: [{ t: "olho", defeito: g < 0 ? "miopia" : "hipermetropia" }] }); }
      if (r.f() < 0.3) { const V = r.pick([-0.5, -1, -1.25, -2, -2.5, -4, -5]), d = -1 / V;
        return num(`Uma pessoa míope usa óculos de ${fmt(V)} di. Sem os óculos, até que distância ela enxerga nítido (ponto remoto), em metros?`, d, "", 1e-6, { dica: "A lente que corrige miopia tem f = −(ponto remoto). Então ponto remoto = −1/V.", como, passos: [`f = 1/V = 1 ÷ (${fmt(V)}) = −${fmt(d)} m.`, `Ponto remoto = ${fmt(d)} m: além disso, tudo fica borrado.`], vis: [{ t: "olho", defeito: "miopia" }] }); }
      if (r.f() < 0.5) { const d = r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.25, 2, 2.5, 4, 5]); return num(`Uma pessoa míope enxerga nítido só até ${fmt(d)} m (ponto remoto). Qual deve ser o grau da lente que corrige, em dioptrias? (com sinal)`, -1 / d, "", 1e-6, { dica: "A lente tem que fazer um objeto muito distante parecer estar no ponto remoto: f = −(ponto remoto).", como, passos: [`Lente divergente com f = −${fmt(d)} m.`, `V = 1/f = 1 ÷ (−${fmt(d)}) = ${fmt(-1 / d)} di.`], vis: [{ t: "olho", defeito: "miopia" }] }); }
      const dp = r.pick([0.5, 1, 0.4, 2, 0.8, 1.25, 0.625, 5]), V = 1 / 0.25 - 1 / dp;
      return num(`Uma pessoa com hipermetropia só lê nítido a partir de ${fmt(dp)} m (ponto próximo). Para ler a 25 cm, qual deve ser o grau da lente, em dioptrias?`, V, "", 1e-6, { dica: "Use V = 1/0,25 − 1/(ponto próximo): a lente leva a imagem do livro a 25 cm para o ponto próximo.", como, passos: [`V = 1/0,25 − 1/${fmt(dp)} = 4 − ${fmt(1 / dp)} = ${fmt(V)} di.`, "Positiva: lente convergente."], vis: [{ t: "olho", defeito: "hipermetropia" }] });
    }),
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
    fiTipoOnda(r) { return banco(r, [["Som", "Mecânica"], ["Luz", "Eletromagnética"], ["Onda no mar", "Mecânica"], ["Raio X", "Eletromagnética"], ["Micro-ondas do forno", "Eletromagnética"], ["Ultrassom", "Mecânica"], ["Sinal de Wi-Fi", "Eletromagnética"], ["Terremoto (onda sísmica)", "Mecânica"], ["Ondas de rádio", "Eletromagnética"]],
      d => `${d} é uma onda:`, ["Mecânica", "Eletromagnética"], "Mecânica precisa de um meio material (não passa no vácuo): som, ondas do mar, sísmicas. Eletromagnética passa no vácuo, a 3 × 10⁸ m/s: luz, rádio, raio X, micro-ondas."); },
    fiSom(r) { return banco(r, [["Diferença entre um som grave e um agudo", "Altura (frequência)"], ["Diferença entre um som forte e um fraco (volume)", "Intensidade (amplitude)"], ["Diferença entre a mesma nota tocada num violão e num piano", "Timbre (forma da onda)"], ["Voz feminina costuma ser mais aguda que a masculina", "Altura (frequência)"], ["Medida em decibéis (dB)", "Intensidade (amplitude)"], ["Reconhecer a voz de alguém ao telefone", "Timbre (forma da onda)"]],
      d => `${d}: qual qualidade do som?`, ["Altura (frequência)", "Intensidade (amplitude)", "Timbre (forma da onda)"], "Altura: grave ou agudo (frequência). Intensidade: forte ou fraco (amplitude, decibéis). Timbre: o que diferencia instrumentos e vozes na mesma nota."); },
    fiConta(r) { const P = r.pick([1000, 2000, 4000, 5000, 5500]), min = r.pick([10, 15, 20, 30]), d = 30, pr = r.pick([0.5, 0.6, 0.8, 1]), kwh = P / 1000 * (min / 60) * d;
      return num(`Um chuveiro de ${fmt(P)} W é usado ${min} minutos por dia, durante ${d} dias. O kWh custa ${dinheiro(pr)}. Quanto custa esse uso, em reais?`, r2(kwh * pr), `Tempo: ${min} min = ${fmt(min / 60, 3)} h por dia → ${fmt(min / 60 * d)} h no mês. Energia: ${fmt(P / 1000)} kW × ${fmt(min / 60 * d)} h = ${fmt(kwh)} kWh. Custo: ${fmt(kwh)} × ${fmt(pr)} = ${dinheiro(kwh * pr)}.`, 0.011); },
    /* ================= Química ================= */
    quFisQui(r) { return banco(r, [["Gelo derretendo", "Físico"], ["Ferro enferrujando", "Químico"], ["Papel queimando", "Químico"], ["Água fervendo", "Físico"], ["Açúcar dissolvido no café", "Físico"], ["Comida apodrecendo", "Químico"], ["Vidro quebrando", "Físico"], ["Bolo assando no forno", "Químico"], ["Leite azedando", "Químico"], ["Amassar uma lata", "Físico"], ["Comprimido efervescente na água (solta gás)", "Químico"], ["Evaporação do álcool", "Físico"]],
      d => `${d} é um fenômeno:`, ["Físico", "Químico"], "Físico: muda forma ou estado, mas a substância continua a mesma. Químico: forma substância nova (sinais: gás, mudança de cor, cheiro, luz, calor)."); },
    quDens(r) { const k = r.int(0, 2), d = r.pick([0.8, 1, 1.2, 2.7, 7.9, 11.3, 13.6]), V = r.int(2, 50) * 5;
      if (k === 0) return num(`Um objeto tem ${fmt(d * V)} g e ocupa ${V} cm³. Qual é a densidade, em g/cm³?`, d, `d = m/V = ${fmt(d * V)} ÷ ${V} = ${fmt(d)} g/cm³.`, 1e-6);
      if (k === 1) return num(`Um líquido tem densidade ${fmt(d)} g/cm³. Qual é a massa de ${V} cm³ dele, em g?`, d * V, `m = d·V = ${fmt(d)} × ${V} = ${fmt(d * V)} g.`, 1e-6);
      return alt(r, `Um material de densidade ${fmt(d)} g/cm³ é colocado na água (1 g/cm³). O que acontece?`, d > 1 ? "Afunda" : d < 1 ? "Flutua" : "Fica em equilíbrio no meio da água", ["Afunda", "Flutua", "Fica em equilíbrio no meio da água"], `Mais denso que a água afunda; menos denso flutua. ${fmt(d)} ${d > 1 ? ">" : d < 1 ? "<" : "="} 1.`); },
    quAtomo: comNiveis((r, h, nv) => {
      const como = ["Número atômico Z = número de prótons: é ele que diz qual é o elemento.", "Número de massa A = prótons + nêutrons (os elétrons quase não têm massa). Então n = A − Z.", "Átomo neutro: elétrons = prótons. Cátion (+) perdeu elétrons; ânion (−) ganhou. Os prótons nunca mudam numa reação química."];
      const [s, Z, A] = r.pick(nv === 1 ? ELEM : ELEM.slice(2).filter(x => !NOBRES.includes(x[0]))), n = A - Z, at = (e, sim) => [{ t: "atomo", sim: sim || s, p: Z, n, e }];
      if (nv === 1) { const k = r.int(0, 2);
        const [p, res, pas] = [[`Um átomo de ${s} tem número atômico ${Z} e número de massa ${A}. Quantos nêutrons ele tem?`, n, `n = A − Z = ${A} − ${Z} = ${n}.`], [`Um átomo neutro de ${s} tem ${Z} prótons e ${n} nêutrons. Qual é o número de massa?`, A, `A = p + n = ${Z} + ${n} = ${A}.`], [`Um átomo neutro de ${s} tem ${Z} elétrons e número de massa ${A}. Quantos prótons ele tem?`, Z, `Neutro: prótons = elétrons = ${Z}.`]][k];
        return num(p, res, "", null, { dica: "Use A = p + n e lembre: no átomo neutro, elétrons = prótons.", como, passos: ["A = p + n; Z = p.", pas], vis: at(Z) }); }
      const q = r.pick([1, 2, 3, -1, -2, -3].filter(x => Z - x >= 0 && Math.abs(x) <= 3)), ion = s + (Math.abs(q) > 1 ? sup(Math.abs(q)) : "") + (q > 0 ? "⁺" : "⁻"), e = Z - q;
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) return num(`Quantos elétrons tem o íon ${ion}, sabendo que Z = ${Z}?`, e, "", null, { dica: q > 0 ? "Carga positiva: o átomo PERDEU elétrons." : "Carga negativa: o átomo GANHOU elétrons.", como, passos: [`Neutro: ${Z} elétrons.`, `${q > 0 ? "Perdeu" : "Ganhou"} ${Math.abs(q)}: ${Z} ${q > 0 ? "−" : "+"} ${Math.abs(q)} = ${e} elétrons.`, "Os prótons continuam " + Z + "."], vis: at(e, ion) });
        if (k === 1) return num(`O íon ${s}${q > 0 ? "" : ""} com carga ${q > 0 ? "+" + q : q} tem ${e} elétrons e ${n} nêutrons. Qual é o número de massa dele?`, A, "", null, { dica: "Volte para o número de prótons primeiro: desfaça a perda ou o ganho de elétrons.", como, passos: [`Carga ${q > 0 ? "+" + q : q}: ${q > 0 ? "perdeu" : "ganhou"} ${Math.abs(q)} elétron${Math.abs(q) > 1 ? "s" : ""}, então prótons = ${e} ${q > 0 ? "+" : "−"} ${Math.abs(q)} = ${Z}.`, `A = p + n = ${Z} + ${n} = ${A}.`], vis: at(e, ion) });
        return num(`Quantas partículas há no total (prótons + nêutrons + elétrons) no íon ${ion} (Z = ${Z}, A = ${A})?`, Z + n + e, "", null, { dica: "Conte cada tipo separado e some no fim.", como, passos: [`Prótons: ${Z}. Nêutrons: ${A} − ${Z} = ${n}. Elétrons: ${Z} ${q > 0 ? "−" : "+"} ${Math.abs(q)} = ${e}.`, `Total: ${Z} + ${n} + ${e} = ${Z + n + e}.`], vis: at(e, ion) }); }
      const k = r.int(0, 2), cam = camadas(Z), val = cam[cam.length - 1];
      if (k === 0) return num(`Quantos elétrons há na última camada (camada de valência) de um átomo neutro de ${s} (Z = ${Z})? Use as camadas K = 2, L = 8, M = 8, N.`, val, "", null, { dica: "Distribua os elétrons enchendo as camadas na ordem: K até 2, L até 8, M até 8.", como: como.concat(["A camada de valência (a última) decide como o átomo se liga."]), passos: [`${Z} elétrons: ${cam.map((x, i) => "KLMN"[i] + " = " + x).join(", ")}.`, `Última camada: ${val} elétron${val > 1 ? "s" : ""}.`], vis: at(Z) });
      if (k === 1) { if (val === 8 || val === 4) return G.quAtomo(r, h, nv); const ganha = val >= 5, carga = ganha ? 8 - val : val, certa = ganha ? `Ânion ${carga > 1 ? carga : ""}− (ganha ${carga} elétron${carga > 1 ? "s" : ""})` : `Cátion ${carga > 1 ? carga : ""}+ (perde ${carga} elétron${carga > 1 ? "s" : ""})`;
        const errs = [1, 2, 3].flatMap(c => [`Cátion ${c > 1 ? c : ""}+ (perde ${c} elétron${c > 1 ? "s" : ""})`, `Ânion ${c > 1 ? c : ""}− (ganha ${c} elétron${c > 1 ? "s" : ""})`]).concat(["Fica neutro, já é estável"]);
        return alt(r, `O ${s} tem Z = ${Z}. Pela regra do octeto, que íon ele tende a formar?`, certa, errs, "", { dica: "Distribua os elétrons e veja a última camada: é mais fácil perder poucos ou ganhar poucos até ficar com 8?", como: como.concat(["Regra do octeto: o átomo fica estável com 8 na última camada (2 se for só a K). Até 3 elétrons na última: perde (cátion). 5 a 7: ganha (ânion)."]),
          passos: [`Camadas: ${cam.map((x, i) => "KLMN"[i] + " = " + x).join(", ")}.`, ganha ? `${val} na última: falta${carga > 1 ? "m" : ""} ${carga} para 8, então ganha ${carga}.` : `${val} na última: perde ${carga} e a camada de baixo (cheia) vira a última.`, `Íon: ${s}${carga > 1 ? sup(carga) : ""}${ganha ? "⁻" : "⁺"}.`],
          porque: { "Fica neutro, já é estável": "Só os gases nobres já têm 8 (ou 2) na última camada." }, vis: at(Z) }); }
      const ref = r.pick([["Ne", 10], ["Ar", 18]]), ops = ISOELET.filter(x => x[1] - x[2] === ref[1]), cand = r.pick(ops), errs = ISOELET.filter(x => x[1] - x[2] !== ref[1]).map(x => x[0]);
      return alt(r, `Qual destes íons tem o mesmo número de elétrons que o gás nobre ${ref[0]} (Z = ${ref[1]})?`, cand[0], errs, "", { dica: "Calcule os elétrons de cada íon: Z menos a carga.", como, passos: [`${ref[0]} neutro tem ${ref[1]} elétrons.`, `${cand[0]}: Z = ${cand[1]}, carga ${cand[2] > 0 ? "+" + cand[2] : cand[2]} → ${cand[1]} ${cand[2] > 0 ? "−" : "+"} ${Math.abs(cand[2])} = ${ref[1]} elétrons (isoeletrônico).`],
        porque: Object.fromEntries(ISOELET.filter(x => x[1] - x[2] !== ref[1]).map(x => [x[0], `${x[0]} tem ${x[1]} ${x[2] > 0 ? "−" : "+"} ${Math.abs(x[2])} = ${x[1] - x[2]} elétrons.`])), vis: [{ t: "atomo", sim: cand[0], p: cand[1], n: cand[3], e: ref[1] }] });
    }),
    quIso: comNiveis((r, h, nv) => {
      const como = ["IsótoPos: mesmo número de Prótons (mesmo elemento, massa diferente).", "IsóbAros: mesmo número de mAssa (A), elementos diferentes.", "IsótoNos: mesmo número de Nêutrons.", "Monte uma tabela com Z, A e n = A − Z de cada átomo e veja qual coluna se repete."];
      const tab = (l, foco) => [{ t: "tabela", cab: ["Átomo", "Prótons", "Massa", "Nêutrons"], lin: l.map(([s, Z, A]) => [sobre(A, s), String(Z), String(A), String(A - Z)]), foco }];
      if (nv === 1) { const [a, b, c] = r.pick(PARES_ISO);
        return alt(r, `${sobre(a[2], a[0])} (Z = ${a[1]}) e ${sobre(b[2], b[0])} (Z = ${b[1]}) são:`, c, ["Isótopos", "Isóbaros", "Isótonos", "Isoeletrônicos"], "", { dica: "Calcule os nêutrons dos dois (n = A − Z) e compare Z, A e n.", como,
          passos: [`${sobre(a[2], a[0])}: p = ${a[1]}, A = ${a[2]}, n = ${a[2] - a[1]}.`, `${sobre(b[2], b[0])}: p = ${b[1]}, A = ${b[2]}, n = ${b[2] - b[1]}.`, `Igual: ${c === "Isótopos" ? "prótons" : c === "Isóbaros" ? "massa" : "nêutrons"} → ${c.toLowerCase()}.`],
          porque: { ...Object.fromEntries([["Isótopos", "prótons", a[1], b[1]], ["Isóbaros", "massas", a[2], b[2]], ["Isótonos", "nêutrons", a[2] - a[1], b[2] - b[1]]].map(([k, o, x, y]) => [k, k === c ? `Certa: ${o} iguais (${x} e ${y}).` : `Precisaria de ${o} iguais, mas são ${x} e ${y}.`])), "Isoeletrônicos": "Isoeletrônico é ter o mesmo número de elétrons; o termo é usado para íons e átomos de elementos diferentes." }, vis: tab([a, b]) }); }
      if (nv === 2) { const [s1, Z1, A1] = r.pick(ELEM.slice(2)), Z2 = r.int(Math.max(3, Z1 - 4), Math.min(20, Z1 + 4)), tipo = r.int(0, 1); if (Z2 === Z1) return G.quIso(r, h, nv);
        const s2 = ELEM.find(x => x[1] === Z2)[0], A2 = tipo === 0 ? Z2 + (A1 - Z1) : A1;
        return num(`O átomo ${sobre(A1, s1)} (Z = ${Z1}) é ${tipo === 0 ? "isótono" : "isóbaro"} de um átomo de ${s2} (Z = ${Z2}). Quantos nêutrons tem esse átomo de ${s2}?`, A2 - Z2, "", null, { dica: tipo === 0 ? "Isótonos têm o mesmo número de nêutrons: calcule os do primeiro." : "Isóbaros têm a mesma massa: use A do primeiro e o Z do segundo.", como,
          passos: tipo === 0 ? [`${s1}: n = ${A1} − ${Z1} = ${A1 - Z1}.`, `Isótono: o ${s2} também tem ${A1 - Z1} nêutrons.`] : [`Isóbaro: o ${s2} também tem A = ${A1}.`, `n = ${A1} − ${Z2} = ${A1 - Z2}.`], vis: tab([[s1, Z1, A1], [s2, Z2, A2]]) }); }
      const x = r.int(2, 9), a1 = r.int(2, 4), a2 = r.int(1, a1 - 1), b2 = r.int(3, 12), b1 = b2 - (a1 - a2) * x; if (a1 * x + b1 < 1) return G.quIso(r, h, nv);
      const Z = a1 * x + b1, kA = r.int(2, 3), nA = r.int(0, 6), A = kA * x + Math.max(nA, Z - kA * x + 1), cA = A - kA * x;
      const exp = (a, b, v) => `${a === 1 ? "" : a}${v}${b > 0 ? " + " + b : b < 0 ? " − " + (-b) : ""}`;
      return num(`Os átomos X (Z = ${exp(a1, b1, "x")}, A = ${exp(kA, cA, "x")}) e Y (Z = ${exp(a2, b2, "x")}) são isótopos. Qual é o número de massa de X?`, A, "", null, { dica: "Isótopos têm o mesmo Z: iguale as duas expressões de Z e ache x.", como: como.concat(["Questão de álgebra disfarçada: a palavra-chave diz qual grandeza igualar."]),
        passos: [`Isótopos: Z igual → ${exp(a1, b1, "x")} = ${exp(a2, b2, "x")}.`, `${a1 - a2 === 1 ? "" : a1 - a2}x = ${b2 - b1} → x = ${x}.`, `Z = ${Z}; A = ${kA} × ${x}${cA ? (cA > 0 ? " + " + cA : " − " + -cA) : ""} = ${A}.`], vis: [] });
    }),
    quPH: comNiveis((r, h, nv) => {
      const como = ["pH mede a acidez: pH < 7 ácido, = 7 neutro, > 7 básico (a 25 °C).", "pH = −log[H⁺]: se [H⁺] = 10⁻ⁿ mol/L, o pH é n.", "pH + pOH = 14. Cada unidade de pH a menos é 10 vezes mais H⁺ (10 vezes mais ácido)."];
      const fx = (v, rot) => [{ t: "ph", marcas: [{ v, rot }] }];
      if (nv === 1) { if (r.f() < 0.5) { const n = r.int(1, 13); return num(`Uma solução tem [H⁺] = 10${sup(-n)} mol/L. Qual é o pH?`, n, "", null, { dica: "Com [H⁺] = 10⁻ⁿ, o pH é o expoente sem o sinal.", como, passos: [`pH = −log 10${sup(-n)} = ${n}.`, `${n < 7 ? "Menor que 7: ácida" : n === 7 ? "Igual a 7: neutra" : "Maior que 7: básica"}.`], vis: fx(n) }); }
        const [d, v] = r.pick(PH_COISAS), c = v < 7 ? "Ácida" : v === 7 ? "Neutra" : "Básica";
        return alt(r, `${d} (pH ${fmt(v)}): a solução é`, c, ["Ácida", "Neutra", "Básica", "Anfótera"], "", { dica: "Compare com 7.", como, passos: [`pH ${fmt(v)} ${v < 7 ? "< 7: ácida" : v === 7 ? "= 7: neutra" : "> 7: básica"}.`], porque: { "Anfótera": "Anfótero é a substância que reage como ácido ou como base; pH classifica a solução em ácida, neutra ou básica." }, vis: fx(v, d.split(" (")[0].toLowerCase()) }); }
      if (nv === 2) { const k = r.int(0, 2);
        if (k === 0) { const n = r.int(1, 13); return num(`Uma solução tem [OH⁻] = 10${sup(-n)} mol/L, a 25 °C. Qual é o pH?`, 14 - n, "", null, { dica: "Com [OH⁻] você acha o pOH; depois use pH + pOH = 14.", como, passos: [`pOH = ${n}.`, `pH = 14 − ${n} = ${14 - n} (${14 - n < 7 ? "ácida" : 14 - n === 7 ? "neutra" : "básica"}).`], vis: fx(14 - n) }); }
        if (k === 1) { const a = r.int(1, 5), d = r.int(1, 4), b = a + d; return num(`Uma solução tem pH ${a} e outra tem pH ${b}. A de pH ${a} tem quantas vezes mais H⁺ que a outra?`, 10 ** d, "", null, { dica: "Cada unidade de pH é um fator 10 na concentração de H⁺.", como, passos: [`Diferença: ${b} − ${a} = ${d} unidade${d > 1 ? "s" : ""}.`, `10${d > 1 ? sup(d) : ""} = ${fmt(10 ** d)} vezes (pegadinha: não é ${d} vezes).`], vis: [{ t: "ph", marcas: [{ v: a, rot: "A" }, { v: b, rot: "B" }] }] }); }
        const n = r.int(1, 4), f = r.pick([10, 100, 1000]), ex = Math.log10(f); return num(`Uma solução de ácido forte tem pH ${n}. Ela é diluída ${fmt(f)} vezes com água pura. Qual é o novo pH?`, n + ex, "", null, { dica: "Diluir 10 vezes divide o [H⁺] por 10: o pH sobe 1.", como, passos: [`[H⁺] = 10${sup(-n)} ÷ ${fmt(f)} = 10${sup(-(n + ex))} mol/L.`, `Novo pH = ${n + ex}. (Diluir nunca passa de 7: o ácido fica fraco, não vira base.)`], vis: [{ t: "ph", marcas: [{ v: n, rot: "antes" }, { v: n + ex, rot: "depois" }] }] }); }
      const k3 = r.int(0, 2);
      if (k3 === 0) { const a = r.int(1, 6), d = r.int(1, 4), p2 = a + d, b = 14 - p2;
        return num(`A solução A tem [H⁺] = 10${sup(-a)} mol/L e a solução B tem [OH⁻] = 10${sup(-b)} mol/L, a 25 °C. A solução A tem quantas vezes mais H⁺ que a B?`, 10 ** d, "", null, { dica: "Passe as duas para pH; depois cada unidade de diferença é ×10.", como, passos: [`A: pH = ${a}.`, `B: pOH = ${b}, pH = 14 − ${b} = ${p2}.`, `Diferença ${d}: 10${d > 1 ? sup(d) : ""} = ${fmt(10 ** d)} vezes.`], vis: [{ t: "ph", marcas: [{ v: a, rot: "A" }, { v: p2, rot: "B" }] }] }); }
      if (k3 === 1) { const d = r.int(1, 3); return num(`A chuva normal tem pH próximo de 5,6. Uma chuva ácida medida numa cidade teve pH ${fmt(5.6 - d)}. Quantas vezes mais H⁺ ela tem que a chuva normal?`, 10 ** d, "", null, { dica: "Diferença de pH em unidades inteiras: cada uma é ×10.", como: como.concat(["Chuva ácida: óxidos de enxofre e nitrogênio (queima de combustíveis) viram ácidos na água da chuva."]), passos: [`Diferença: 5,6 − ${fmt(5.6 - d)} = ${d}.`, `10${d > 1 ? sup(d) : ""} = ${fmt(10 ** d)} vezes mais H⁺.`], vis: [{ t: "ph", marcas: [{ v: 5.6, rot: "normal" }, { v: 5.6 - d, rot: "ácida" }] }] }); }
      const Q = r.pick(PH_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] });
    }),
    quMistura: comNiveis((r, h, nv) => {
      const como = ["Substância pura: um tipo só de partícula; funde e ferve em temperatura constante.", "Mistura homogênea: uma fase só (a olho nu e no microscópio comum parece uma coisa só).", "Mistura heterogênea: duas ou mais fases (dá para ver as partes).", "Fase é cada parte uniforme; componente é cada substância. Gelo e água líquida: 2 fases, 1 componente."];
      if (nv === 1) { const [d, c, cam] = r.pick(MISTURAS);
        return alt(r, `${d} é:`, c, ["Substância pura", "Mistura homogênea", "Mistura heterogênea", "Elemento químico"], "", { dica: "Primeiro: tem mais de uma substância? Se tem, dá para ver as partes?", como,
          passos: [c === "Substância pura" ? "Um tipo só de partícula: substância pura." : `Mais de uma substância: mistura. ${c === "Mistura homogênea" ? "Uma fase só: homogênea." : "Dá para ver mais de uma fase: heterogênea."}`],
          porque: { "Elemento químico": "Elemento é o tipo de átomo (como C, O, Fe); a pergunta é sobre o material." }, vis: [{ t: "fases", camadas: cam }] }); }
      if (nv === 2 || r.f() < 0.5) { const extras = r.emb(COMPON).slice(0, r.int(2, 4)), fasesSep = extras.filter(x => x.fase), comp = 1 + extras.filter(x => !x.agua).length, fases = 1 + fasesSep.length, pedeF = r.f() < 0.6;
        const nomes = ["água"].concat(extras.map(x => x.n)), cam = fasesSep.filter(x => x.cima).map(x => ({ rot: x.n, h: 0.7 })).concat([{ rot: ["água"].concat(extras.filter(x => !x.fase).map(x => x.n)).join(" + "), h: 1.4 }]).concat(fasesSep.filter(x => !x.cima).map(x => ({ rot: x.n, h: 0.6, graos: x.graos })));
        return num(`Num recipiente há: ${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}. ${pedeF ? "Quantas fases" : "Quantos componentes (substâncias diferentes)"} tem o sistema?`, pedeF ? fases : comp, "", null, { dica: pedeF ? "Junte numa fase só tudo o que se dissolve na água; cada coisa que fica separada é mais uma fase." : "Conte substâncias, não partes: gelo é água.", como,
          passos: [`Dissolvido na água (1 fase): ${["água"].concat(extras.filter(x => !x.fase).map(x => x.n)).join(", ")}.`, fasesSep.length ? `Fases separadas: ${fasesSep.map(x => x.n).join(", ")}.` : "Nada fica separado.", pedeF ? `Fases: 1 + ${fasesSep.length} = ${fases}.` : `Componentes: ${comp}${extras.some(x => x.agua) ? " (o gelo é a mesma substância da água)" : ""}.`], vis: [{ t: "fases", camadas: cam }] }); }
      const [d, c, ex] = r.pick(AQUEC);
      return alt(r, d, c, ["Substância pura", "Mistura comum", "Mistura azeotrópica", "Mistura eutética"], "", { dica: "Olhe os patamares: temperatura constante na fusão? E na ebulição?", como: como.concat(["Patamar = temperatura parada durante a mudança de estado. Pura: dois patamares. Azeotrópica: só na ebulição. Eutética: só na fusão. Comum: nenhum."]),
        passos: [ex, `Resposta: ${c}.`], porque: { "Substância pura": "Pura tem patamar na fusão E na ebulição.", "Mistura comum": "Mistura comum não tem patamar nenhum.", "Mistura azeotrópica": "Azeotrópica: ebulição constante, fusão variável.", "Mistura eutética": "Eutética: fusão constante, ebulição variável." }, vis: [] });
    }),
    quSep: comNiveis((r, h, nv) => {
      const como = ["Sólido + líquido (sólido não dissolvido): filtração; ou decantação, se o sólido assenta.", "Líquidos que não se misturam: decantação no funil de separação. Líquidos misturados: destilação fracionada (temperaturas de ebulição diferentes).", "Sólido dissolvido num líquido: destilação simples (quer o líquido) ou evaporação (quer o sólido).", "Ímã separa material magnético; centrifugação acelera a decantação."];
      if (nv === 1) { const [d, c, cam] = r.pick(SEPARA); return alt(r, `${d}: qual é o melhor método?`, c, METODOS, "", { dica: "Classifique a mistura: sólido com líquido? dois líquidos? algo dissolvido?", como, passos: [`${d}: ${c.toLowerCase()}.`, PRINC[c]], porque: Object.fromEntries(METODOS.filter(m => m !== c).map(m => [m, PRINC[m]])), vis: cam ? [{ t: "fases", camadas: cam }] : [] }); }
      if (nv === 2 || r.f() < 0.5) { if (r.f() < 0.5) { const m = r.pick(Object.keys(PROP)), certa = PROP[m];
          return alt(r, `Em que propriedade se baseia a ${m.split(" (")[0].toLowerCase()}?`, certa, Object.values(PROP), "", { dica: "Pense no que faz uma parte ir para um lado e a outra para outro.", como, passos: [PRINC[m]], porque: Object.fromEntries(Object.entries(PROP).filter(([k]) => k !== m).map(([k, v]) => [v, `Isso é o que usa a ${k.split(" (")[0].toLowerCase()}.`])), vis: [] }); }
        if (r.f() < 0.5) { const [d, c, cam] = r.pick(SEPARA.filter(x => PROP[x[1]])); return alt(r, `${d}: que propriedade dos materiais o método usado aproveita?`, PROP[c], Object.values(PROP), "", { dica: "Primeiro descubra o método; depois pense no que ele aproveita.", como, passos: [`Método: ${c.toLowerCase()}.`, PRINC[c]], porque: Object.fromEntries(Object.entries(PROP).filter(([k]) => k !== c).map(([k, v]) => [v, `Isso é o que usa a ${k.toLowerCase()}.`])), vis: cam ? [{ t: "fases", camadas: cam }] : [] }); }
        const [d, c] = r.pick(SEQ); return alt(r, `Para separar todos os componentes de ${d}, qual sequência funciona?`, c, SEQ.map(x => x[1]), "", { dica: "Comece pelo que é mais fácil de tirar (sólido não dissolvido, ímã) e deixe o dissolvido para o fim.", como, passos: [c + "."], vis: [] }); }
      const Q = r.pick(SEP_CONC); return alt(r, Q.p, Q.c, Q.e, "", { dica: Q.dica, como, passos: Q.passos, porque: Q.porque, vis: Q.vis || [] });
    }),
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
