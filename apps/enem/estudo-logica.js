/* O que estudar e o que revisar hoje (25/12/2026). Só contas, sem tela e sem gravar nada.
   - Revisão com teto por dia: erro e dúvida primeiro; o que passou do teto espera, nada some da fila.
   - Área e conteúdo pelo peso na nota (Economia na USP pelo Enem 2027) e pelo que ainda falta acertar.
   - Pausa da aula vira card quando a resposta não veio inteira.
   Funciona no navegador (window.Estudo) e no node --test. */
(function (raiz) {
  "use strict";
  /* pesos do Enem-USP 2027 para Ciências Econômicas (FEA). Mudou o edital: troque aqui e em apps/hub/logica.js */
  const PESOS = { MT: 3, RD: 2, CH: 2, CN: 1, LC: 1 };
  const TETO_MIN = 15, TETOS = [10, 15, 20, 30], MIN_Q = 2, SEG_CARD = 10, MIN_CONT = 15;
  const tetoDe = cfg => TETOS.includes(+(cfg || {}).revMin) ? +cfg.revMin : TETO_MIN;
  const dias = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);

  /* 0 = errou, 1 = acertou na dúvida ou no chute, 2 = acertou com certeza */
  const grupo = t => !t || !t.ok ? 0 : t.c === "confiante" ? 2 : 1;

  /* Fila de questões do dia. pend: ids vencidos; ult: {id: última resposta}; rev: {id: {p}}; area: id => área.
     Ordem: grupo, peso da área, mais atrasada. Depois intercala as áreas, sem tirar o erro da frente do acerto. */
  function filaQuestoes(pend, ult, rev, area, hoje, max) {
    const l = pend.map(id => ({ id, g: grupo(ult[id]), a: area(id) || "", d: dias((rev[id] || {}).p || hoje, hoje) }))
      .sort((x, y) => x.g - y.g || (PESOS[y.a] || 0) - (PESOS[x.a] || 0) || y.d - x.d || (x.id < y.id ? -1 : 1));
    const o = [];
    for (const g of [0, 1, 2]) {
      const por = {}; for (const x of l) if (x.g === g) (por[x.a] = por[x.a] || []).push(x);
      const ks = Object.keys(por);
      while (ks.some(k => por[k].length)) for (const k of ks) if (por[k].length) o.push(por[k].shift());
    }
    return max == null ? o : o.slice(0, Math.max(0, max));
  }

  /* O dia de revisão dentro do teto. feitosMin: minutos de revisão já feitos hoje. Cards levam até um terço do tempo.
     A revisão de conteúdo (15 min, com 5 questões dentro) ocupa o dia sozinha: quando não há mais nada, ou, com atraso de
     2 dias ou mais, dia sim, dia não (o.dia = número do dia), para uma fila grande de questões nunca deixar o conteúdo para sempre. */
  function planoRevisao(o) {
    const teto = o.teto || TETO_MIN, sobra = Math.max(0, teto - (o.feitosMin || 0));
    const vezCont = (o.conteudos || 0) > 0 && !(o.feitosMin > 0) && ((!o.cards && !o.questoes) || ((o.atraso || 0) >= 2 && (o.dia || 0) % 2 === 0));
    if (vezCont) return { teto, cards: 0, questoes: 0, conteudos: 1, min: MIN_CONT, esperam: (o.cards || 0) + (o.questoes || 0) + o.conteudos - 1, cumprido: false };
    const minCards = o.questoes ? Math.min(sobra, Math.ceil(teto / 3)) : sobra;
    let cards = Math.min(o.cards || 0, Math.floor(minCards * 60 / SEG_CARD));
    const gasto = cards * SEG_CARD / 60, questoes = Math.min(o.questoes || 0, Math.floor((sobra - gasto) / MIN_Q + 1e-9));
    const resto = sobra - gasto - questoes * MIN_Q;
    if (cards < (o.cards || 0)) cards = Math.min(o.cards, cards + Math.floor(resto * 60 / SEG_CARD));
    const min = Math.round(cards * SEG_CARD / 60 + questoes * MIN_Q);
    return { teto, cards, questoes, conteudos: 0, min: cards || questoes ? Math.max(1, min) : 0,
      esperam: (o.cards || 0) - cards + (o.questoes || 0) - questoes + (o.conteudos || 0), cumprido: sobra < MIN_Q };
  }

  /* Área que está mais longe da parte dela no tempo dos últimos 7 dias. min: {MT: minutos…}. Sem estudo nenhum: a de maior peso. */
  function areaSugerida(min) {
    const ks = Object.keys(PESOS), tp = ks.reduce((a, k) => a + PESOS[k], 0), tm = ks.reduce((a, k) => a + ((min || {})[k] || 0), 0);
    return ks.map(k => ({ k, falta: PESOS[k] / tp - (tm ? ((min || {})[k] || 0) / tm : 0) }))
      .sort((a, b) => b.falta - a.falta || PESOS[b.k] - PESOS[a.k])[0].k;
  }

  /* Conteúdo por peso × (1 − acerto). lista: [{c, k: questões na prova, n: feitas, ok: certas, st: status, base: pré-requisito}].
     Com poucas questões feitas, o acerto é puxado para 50% (2 certas em 2 não provam domínio). Começado vale um pouco mais: terminar antes de abrir outro. */
  const FIM = ["Estudado", "Em revisão", "Consolidado"];
  function ordemConteudos(lista) {
    const tot = lista.reduce((a, x) => a + (x.k || 0), 0) || 1;
    return lista.filter(x => !FIM.includes(x.st)).map((x, i) => {
      const ac = ((x.ok || 0) + 2) / ((x.n || 0) + 4), peso = (x.k || 0) / tot;
      return { c: x.c, peso: Math.round(1000 * peso) / 10, ac: x.n ? Math.round(100 * x.ok / x.n) : null, n: x.n || 0, nota: peso * (1 - ac) * (x.st === "Em estudo" ? 1.25 : 1), i };
    }).sort((a, b) => b.nota - a.nota || a.i - b.i);
  }

  /* Pausa da aula. nota: 3 lembrei, 2 quase, 1 não lembrei. O card usa o formato de "Minhas perguntas" (perg), com id fixo por pausa. */
  const idPausa = k => "au-" + k;
  const semMarca = s => String(s || "").replace(/\[\[[cl]:[^|\]]+\|([^\]]+)\]\]/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*([^*\n]+?)\*/g, "$1");
  /* exercício em lista ("Faça as sete…") ou resposta longa não cabe num card */
  const podeCard = (q, a) => !/^(Faça|Resolva|Responda) (as|os|às|aos|a lista)\b/.test(String(q)) && String(a || "").length <= 420;
  function pausaVira(perg, k, nota, q, a, amanha, em3, agora) {
    const l = (perg || []).slice(), i = l.findIndex(x => x.id === idPausa(k));
    if (nota >= 3) { // lembrou: não cria card; o que já existia continua, um pouco mais espaçado
      if (i >= 0 && !(l[i].b > 0)) l[i] = Object.assign({}, l[i], { b: 1, due: em3, ult: agora });
      return l;
    }
    const novo = Object.assign({}, i >= 0 ? l[i] : {}, { id: idPausa(k), q: semMarca(q), a: semMarca(a), b: 0, due: amanha, ult: agora });
    if (i >= 0) l[i] = novo; else l.push(novo);
    return l;
  }

  /* Três questões do fim da aula: a do começo primeiro (para comparar), depois inéditas, das fáceis às difíceis. nivel: id => nota TRI da questão (0 = sem dado) */
  function questoesDoFim(ids, feitas, nivel, pre, n) {
    const resto = ids.filter(id => id !== pre).sort((x, y) => (feitas[x] ? 1 : 0) - (feitas[y] ? 1 : 0) || (nivel(x) || 600) - (nivel(y) || 600));
    return (pre && ids.includes(pre) ? [pre] : []).concat(resto).slice(0, n || 3);
  }
  /* Questão de antes da aula: média ou fácil, inédita, e nunca a que a própria aula resolve */
  function questaoDeAntes(ids, feitas, nivel, fora) {
    const l = ids.filter(id => !feitas[id] && !(fora || []).includes(id)).sort((x, y) => Math.abs((nivel(x) || 700) - 550) - Math.abs((nivel(y) || 700) - 550) || (x < y ? -1 : 1));
    return l[0] || "";
  }
  /* Erra com pressa? Entre os erros com motivo marcado, pelo menos 5, um terço ou mais por atenção */
  function erraComPressa(motivos) {
    const l = Object.values(motivos || {}).filter(Boolean), a = l.filter(x => x === "atencao").length;
    return l.length >= 5 && a / l.length >= 1 / 3;
  }
  /* Fim de semana: uma redação por semana e um simulado curto a cada 14 dias. Dia: 0 domingo, 6 sábado */
  function fimDeSemana(o) {
    if (o.dia !== 0 && o.dia !== 6) return "";
    const ult = l => Math.max(0, ...(l || []).map(x => +x || 0)), faz = l => (o.agora - ult(l)) / 864e5;
    if (o.temRedacao && faz(o.redacoes) > 6) return "RD";
    if (o.temProva && faz(o.simulados) > 13) return "SIM";
    return "";
  }
  const api = { PESOS, TETO_MIN, TETOS, MIN_Q, tetoDe, grupo, filaQuestoes, planoRevisao, areaSugerida, ordemConteudos, idPausa, semMarca, podeCard, pausaVira, fimDeSemana, questoesDoFim, questaoDeAntes, erraComPressa };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Estudo = api;
})(typeof self !== "undefined" ? self : this);
