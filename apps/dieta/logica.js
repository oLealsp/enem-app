/* Lógica da Dieta, separada da interface (20/12/2026).
   Funciona no navegador (window.DietaLogica) e no Node (testes com node --test).
   Nada aqui mexe na tela nem no localStorage. Nenhum dado pessoal no código: tudo vem do estado da pessoa.
   Fontes do cálculo (veja apps/dieta/CLAUDE.md):
   - gasto em repouso: Mifflin-St Jeor (Frankenfield 2005, a que mais acerta dentro de 10%);
   - ritmo de perda de 0,25% a 1% do peso por semana (Helms 2014, JISSN); padrão 0,5%;
   - proteína 1,4 a 2,0 g/kg (ISSN 2017); padrão 1,8 g/kg;
   - fibra 14 g a cada 1.000 kcal (Dietary Reference Intakes, IOM), no mínimo 25 g;
   - tendência do peso: média móvel exponencial de 10% por dia (The Hacker's Diet);
   - gasto real: média do que comeu menos a variação da tendência × 7.700 kcal/kg (como o MacroFactor). */
(function (raiz) {
  "use strict";
  const ALI = (typeof module !== "undefined" && module.exports) ? require("./alimentos.js") : raiz.DietaAlimentos;

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const isoHoje = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const okData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && (() => { const [a, b, c] = s.split("-").map(Number), d = new Date(a, b - 1, c); return d.getMonth() === b - 1 && d.getDate() === c; })();
  const dataDe = iso => { const [a, b, c] = iso.split("-").map(Number); return new Date(a, b - 1, c); };
  const somaDias = (iso, n) => { const d = dataDe(iso); d.setDate(d.getDate() + n); return isoHoje(d); };
  const diasEntre = (a, b) => Math.round((dataDe(b) - dataDe(a)) / 864e5);
  const segunda = iso => { const d = dataDe(iso), w = (d.getDay() + 6) % 7; return somaDias(iso, -w); };
  const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const SEM_CURTA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const porExtenso = iso => { const d = dataDe(iso); return SEMANA[d.getDay()] + ", " + d.getDate() + " de " + MESES[d.getMonth()]; };
  const diaMes = iso => { const d = dataDe(iso); return d.getDate() + "/" + pad(d.getMonth() + 1); };

  /* ---------- números ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const r1 = x => Math.round(x * 10) / 10;
  const r10 = x => Math.round(x / 10) * 10;
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const soma = a => a.reduce((s, x) => s + x, 0);
  const media = a => (a.length ? soma(a) / a.length : null);
  const tiraAcento = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  /* ---------- refeições ---------- */
  const REFEICOES = [
    { id: "cafe", n: "Café da manhã", on: true }, { id: "lanche-m", n: "Lanche da manhã", on: false }, { id: "almoco", n: "Almoço", on: true },
    { id: "lanche", n: "Lanche da tarde", on: true }, { id: "jantar", n: "Jantar", on: true }, { id: "ceia", n: "Ceia", on: true }];
  const IDS_REF = REFEICOES.map(r => r.id);
  // quanto de cada coisa vai em cada refeição (depois normalizado entre as ativas)
  const PARTE_KCAL = { cafe: 0.22, "lanche-m": 0.10, almoco: 0.33, lanche: 0.13, jantar: 0.25, ceia: 0.07 };
  const PARTE_PROT = { cafe: 0.17, "lanche-m": 0.08, almoco: 0.33, lanche: 0.12, jantar: 0.30, ceia: 0.07 };
  const ativas = refs => (Array.isArray(refs) && refs.length ? refs : REFEICOES).filter(r => r.on);
  function partes(refs, tabela) {
    const at = ativas(refs), tot = soma(at.map(r => tabela[r.id])) || 1, o = {};
    at.forEach(r => { o[r.id] = tabela[r.id] / tot; });
    return o;
  }
  /* refeição mais provável para a hora (minutos desde meia-noite), entre as ativas */
  function refeicaoDaHora(refs, min) {
    const ordem = [["cafe", 600], ["lanche-m", 690], ["almoco", 900], ["lanche", 1080], ["jantar", 1290], ["ceia", 1440]];
    const at = new Set(ativas(refs).map(r => r.id));
    const i = ordem.findIndex(o => min < o[1]);
    for (let k = Math.max(0, i); k < ordem.length; k++) if (at.has(ordem[k][0])) return ordem[k][0];
    for (let k = ordem.length - 1; k >= 0; k--) if (at.has(ordem[k][0])) return ordem[k][0];
    return "almoco";
  }

  /* ---------- meta ---------- */
  const ATIVIDADES = [
    [1.2, "Parado", "Trabalho sentado e quase sem exercício"],
    [1.375, "Leve", "Sentado no trabalho, treina 1 a 3 vezes por semana"],
    [1.45, "Moderado", "Treino curto (30 min) quase todo dia"],
    [1.55, "Ativo", "Treino de 1 hora, 3 a 5 vezes por semana"],
    [1.725, "Muito ativo", "Trabalho pesado ou treino longo todo dia"]];
  const RITMOS = { perder: [0.25, 0.5, 0.75, 1], manter: [0], ganhar: [0.25, 0.5] };
  const KCAL_KG = 7700;
  const idade = (perfil, hoje) => (num(perfil.ano) ? (+String(hoje || isoHoje()).slice(0, 4)) - perfil.ano : 30);
  /* gasto em repouso (Mifflin-St Jeor) */
  function tmb(perfil, peso, hoje) {
    const base = 10 * peso + 6.25 * perfil.alt - 5 * idade(perfil, hoje);
    return Math.round(base + (perfil.sexo === "f" ? -161 : 5));
  }
  const imc = (peso, alt) => peso / Math.pow(alt / 100, 2);
  /* peso de referência para a proteína: com IMC 30 ou mais, o peso de IMC 27 (não pede proteína demais) */
  const pesoProteina = (peso, alt) => (imc(peso, alt) >= 30 ? 27 * Math.pow(alt / 100, 2) : peso);
  const piso = (perfil, peso, hoje) => Math.max(tmb(perfil, peso, hoje), perfil.sexo === "f" ? 1200 : 1500);
  /* macros a partir das calorias: proteína por kg, gordura 25% (no mínimo 0,6 g/kg), carboidrato no resto */
  function macros(kcal, perfil, peso) {
    const pr = pesoProteina(peso, perfil.alt), p = Math.round(pr * (perfil.prot || 1.8));
    const g = Math.round(Math.max(kcal * 0.25 / 9, pr * 0.6)), c = Math.max(0, Math.round((kcal - p * 4 - g * 9) / 4));
    return { p, g, c, f: Math.max(25, Math.round(kcal / 1000 * 14)) };
  }
  /* déficit (negativo = superávit) por dia, pelo ritmo em % do peso por semana */
  function ajusteDia(perfil, peso) {
    const r = perfil.obj === "manter" ? 0 : (perfil.ritmo || 0) / 100 * peso * KCAL_KG / 7;
    return perfil.obj === "ganhar" ? -Math.min(r, 500) : r;
  }
  /* meta a partir do gasto (do cálculo ou do ajuste semanal). Nunca abaixo do gasto em repouso (nem de 1500/1200). */
  function metaDe(perfil, peso, gasto, hoje) {
    const t = tmb(perfil, peso, hoje), aj = ajusteDia(perfil, peso);
    let kcal = gasto - Math.min(aj, gasto * 0.25, 1000), avisos = [];
    const p0 = piso(perfil, peso, hoje);
    if (kcal < p0) { kcal = p0; avisos.push("piso"); }
    if (imc(peso, perfil.alt) < 18.5 && perfil.obj === "perder") { kcal = Math.max(kcal, Math.round(gasto)); avisos.push("imc"); }
    kcal = r10(kcal);
    return Object.assign({ kcal, gasto: Math.round(gasto), tmb: t, avisos }, macros(kcal, perfil, peso));
  }
  const gastoCalculado = (perfil, peso, hoje) => Math.round(tmb(perfil, peso, hoje) * (perfil.ativ || 1.45));
  function metaInicial(perfil, peso, hoje) { return metaDe(perfil, peso, gastoCalculado(perfil, peso, hoje), hoje); }
  /* ao salvar o perfil: se só mudaram ritmo, objetivo, peso alvo ou proteína, mantém o gasto aprendido; senão recalcula */
  function recalcularMeta(novo, antigo, metaAntiga, peso, hoje) {
    const mesmoCorpo = antigo && metaAntiga && ["sexo", "ano", "alt", "ativ"].every(k => antigo[k] === novo[k]);
    return metaDe(novo, peso, mesmoCorpo ? metaAntiga.gasto : gastoCalculado(novo, peso, hoje), hoje);
  }
  /* meta digitada à mão: macros recalculados a partir das calorias */
  function metaManual(kcal, perfil, peso, gasto) { kcal = r10(lim(kcal, 800, 6000)); return Object.assign({ kcal, gasto: Math.round(gasto || kcal), tmb: perfil ? tmb(perfil, peso) : 0, avisos: [], manual: true }, perfil ? macros(kcal, perfil, peso) : { p: 0, g: 0, c: 0, f: 25 }); }

  /* ---------- alimentos e itens ---------- */
  const todos = meus => (Array.isArray(meus) ? meus.filter(m => !m.x) : []).concat(ALI.ALIMENTOS);
  const alimentoPor = (id, meus) => todos(meus).find(a => a.id === id) || null;
  const unidade = a => (a && a.ml ? "ml" : "g");
  /* números de uma quantidade em gramas (ou ml) */
  function nutrir(a, gr) {
    const k = gr / 100;
    return { kcal: Math.round(a.kcal * k), p: r1(a.p * k), c: r1(a.c * k), g: r1(a.g * k), f: r1(a.f * k), alc: a.ml ? r1((a.alc || 0) * k) : 0 };
  }
  const gramasDe = (a, q, mi) => (mi >= 0 && a.med[mi] ? q * a.med[mi].q : q);
  const nomeMedida = (a, mi) => (mi >= 0 && a.med[mi] ? a.med[mi].n : unidade(a));
  /* um item anotado guarda uma cópia dos números: mudar a lista de alimentos não muda o histórico */
  function itemDe(a, q, mi, r, agora, extra) {
    const gr = r1(gramasDe(a, q, mi));
    return Object.assign({ id: uid(), r, a: a.id, n: a.n, t: a.t, q: r1(q), m: nomeMedida(a, mi), gr }, nutrir(a, gr), { pl: "", u: agora || Date.now() }, extra || {});
  }
  /* item "rápido": só nome, calorias e proteína (comer fora) */
  function itemRapido(n, kcal, p, r, agora) {
    return { id: uid(), r, a: "", n: String(n || "Rápido").slice(0, 60) || "Rápido", t: "", q: 1, m: "porção", gr: 0, kcal: Math.round(lim(+kcal || 0, 0, 5000)), p: r1(lim(+p || 0, 0, 400)), c: 0, g: 0, f: 0, alc: 0, pl: "", u: agora || Date.now() };
  }
  /* mesma comida em outra quantidade (editar um item) */
  function requantificar(it, a, q, mi, agora) {
    if (!a) { const k = q / (it.q || 1); return Object.assign({}, it, { q: r1(q), kcal: Math.round(it.kcal * k), p: r1(it.p * k), c: r1(it.c * k), g: r1(it.g * k), f: r1(it.f * k), alc: r1(it.alc * k), gr: r1(it.gr * k), u: agora }); }
    const gr = r1(gramasDe(a, q, mi));
    return Object.assign({}, it, { q: r1(q), m: nomeMedida(a, mi), gr }, nutrir(a, gr), { u: agora });
  }
  function totais(itens) {
    const o = { kcal: 0, p: 0, c: 0, g: 0, f: 0, alc: 0, n: 0 };
    (itens || []).forEach(i => { o.kcal += i.kcal; o.p += i.p; o.c += i.c; o.g += i.g; o.f += i.f; o.alc += i.alc || 0; o.n++; });
    ["p", "c", "g", "f", "alc"].forEach(k => { o[k] = r1(o[k]); });
    return o;
  }
  const itensDia = (S, d) => ((S.dias[d] && S.dias[d].itens) || []);
  function porRefeicao(S, d) {
    const its = itensDia(S, d), o = {};
    IDS_REF.forEach(r => { const l = its.filter(i => i.r === r).sort((a, b) => a.u - b.u); o[r] = { itens: l, tot: totais(l) }; });
    return o;
  }
  /* busca sem acento: começa com o termo primeiro, depois palavra que começa, depois contém */
  function buscar(lista, q, grupo) {
    const k = tiraAcento(q).trim(), l = lista.filter(a => !grupo || a.t === grupo);
    if (!k) return l.slice();
    const partes = k.split(/\s+/);
    return l.map(a => { const n = tiraAcento(a.n); if (!partes.every(p => n.includes(p))) return null;
      const s = n.startsWith(k) ? 0 : n.split(/[\s(,-]+/).some(w => w.startsWith(partes[0])) ? 1 : 2; return { a, s }; })
      .filter(Boolean).sort((x, y) => x.s - y.s || x.a.n.length - y.a.n.length).map(x => x.a);
  }
  /* o que mais aparece nesta refeição nos últimos 30 dias (com a última quantidade usada), depois nas outras */
  function recentes(S, r, ate, n) {
    const m = new Map();
    for (let i = 0; i < 30; i++) {
      const d = somaDias(ate, -i);
      itensDia(S, d).forEach(it => { const k = it.a || "r:" + it.n; const o = m.get(k) || { k, it, vezes: 0, aqui: 0, ult: 0 };
        o.vezes++; if (it.r === r) o.aqui++; if (it.u > o.ult) { o.ult = it.u; o.it = it; } m.set(k, o); });
    }
    return [...m.values()].sort((a, b) => b.aqui - a.aqui || b.vezes - a.vezes || b.ult - a.ult).slice(0, n || 8).map(o => o.it);
  }
  /* "Repetir": a última vez (até 7 dias antes) em que esta refeição foi anotada */
  function repetirDe(S, d, r) {
    for (let i = 1; i <= 7; i++) { const x = somaDias(d, -i), l = itensDia(S, x).filter(it => it.r === r); if (l.length) return { d: x, itens: l }; }
    return null;
  }
  const copiaItens = (itens, r, agora, pl) => itens.map((it, i) => Object.assign({}, it, { id: uid(), r, u: (agora || Date.now()) + i, pl: pl || "" }));

  /* quantidade numa medida caseira para um peso (para trocas e cardápio): a medida que chega mais perto, em meias unidades */
  function medidaPara(a, gr) {
    let best = null;
    a.med.forEach((m, mi) => { const q = Math.round(gr / m.q * 2) / 2; if (q < 0.5 || q > 6) return; const e = Math.abs(q * m.q - gr) / gr; if (!best || e < best.e - 1e-9) best = { q, mi, e }; });
    if (!best || best.e > 0.2) { const q = Math.max(5, Math.round(gr / 5) * 5); return { q, mi: -1, gr: q }; }
    return { q: best.q, mi: best.mi, gr: best.q * a.med[best.mi].q };
  }
  /* 1 se os dois alimentos estão numa mesma família do "não como" (ovo e ovo mexido), senão 0 */
  const mesmaFamilia = (x, y) => (FAMILIAS.some(f => f[2].includes(x) && f[2].includes(y)) ? 1 : 0);
  /* "Troquei": alimentos do mesmo grupo na quantidade que dá as mesmas calorias */
  function trocas(meus, alvo, evitar) {
    const a = alimentoPor(alvo.a, meus); if (!a) return [];
    const kcal = alvo.kcal, ev = new Set(expandeEvitar(evitar));
    if (kcal < 5) return [];
    return todos(meus).filter(b => b.t === a.t && b.id !== a.id && !ev.has(b.id) && b.kcal >= 5)
      .map(b => { const gr = kcal / b.kcal * 100; if (gr > 800) return null; const m = medidaPara(b, gr), nu = nutrir(b, m.gr);
        return { a: b, q: m.q, mi: m.mi, m: nomeMedida(b, m.mi), gr: m.gr, kcal: nu.kcal, p: nu.p, dif: Math.abs(nu.kcal - kcal) / kcal }; })
      .filter(x => x && x.dif <= 0.25)
      .sort((x, y) => (mesmaFamilia(a.id, y.a.id) - mesmaFamilia(a.id, x.a.id)) || (["carne", "leite", "feijao"].includes(a.t) ? Math.abs(x.p - alvo.p) - Math.abs(y.p - alvo.p) : 0) || x.dif - y.dif || x.a.n.localeCompare(y.a.n, "pt-BR"))
      .slice(0, 14);
  }

  /* ---------- cardápio da semana ----------
     Modelos com comida brasileira comum e barata (Guia Alimentar: comida de verdade primeiro).
     Cada item: [alimento, quantidade, índice da medida, papel, passo]. Papel: p = fonte de proteína (ajusta pela proteína),
     c = base (ajusta pelas calorias), x = fixo. */
  /* Castanha-do-pará fica em 1 unidade fixa: tem muito selênio (uma a duas por dia bastam); o que cresce é a de caju. */
  const MODELOS = {
    cafe: [
      ["Pão com ovo mexido", [["pao-frances", 1, 0, "c", 0.5], ["ovo-mexido", 2, 0, "p", 1], ["cafe-leite", 1, 0, "x"], ["banana-prata", 1, 0, "x", 1]]],
      ["Tapioca com queijo e mamão", [["tapioca", 1, 0, "c", 0.5], ["minas", 1, 0, "p", 1], ["cafe", 1, 0, "x"], ["mamao", 1, 0, "x"]]],
      ["Cuscuz com ovo", [["cuscuz", 1, 0, "c", 0.5], ["ovo", 2, 0, "p", 1], ["cafe-leite", 1, 0, "x"]]],
      ["Iogurte com aveia e banana", [["iogurte-nat", 1, 0, "p", 0.5], ["aveia", 2, 0, "c", 1], ["banana-nanica", 1, 0, "x", 1]]],
      ["Pão integral com queijo e peito de peru", [["pao-int", 2, 0, "c", 1], ["peito-peru", 2, 0, "p", 1], ["minas", 1, 0, "x", 1], ["cafe", 1, 0, "x"]]],
      ["Crepioca com frango", [["crepioca", 1, 0, "c", 0.5], ["frango-cozido", 2, 0, "p", 1], ["cafe", 1, 0, "x"], ["mamao", 1, 0, "x"]]]],
    "lanche-m": [
      ["Fruta e castanhas", [["maca", 1, 0, "x"], ["castanha-para", 1, 0, "x"], ["castanha-caju", 1, 1, "c", 0.5]]],
      ["Iogurte natural", [["iogurte-nat", 1, 0, "p", 0.5]]],
      ["Banana com pasta de amendoim", [["banana-prata", 1, 0, "x", 1], ["pasta-amendoim", 1, 0, "c", 0.5]]]],
    almoco: [
      ["Arroz, feijão, frango e salada", [["arroz", 4, 0, "c", 1], ["feijao", 1, 0, "x"], ["frango-peito", 1, 0, "p", 0.5], ["salada", 1, 0, "x"], ["abobrinha", 2, 0, "x", 1], ["azeite", 1, 1, "x"]]],
      ["Arroz, feijão, carne moída e abóbora", [["arroz", 4, 0, "c", 1], ["feijao", 1, 0, "x"], ["carne-moida", 4, 0, "p", 1], ["abobora", 2, 0, "x", 1], ["salada", 1, 0, "x"]]],
      ["Arroz, feijão, ovos e beterraba", [["arroz", 4, 0, "c", 1], ["feijao", 1, 0, "x"], ["ovo", 2, 0, "p", 1], ["beterraba", 2, 0, "x", 1], ["salada", 1, 0, "x"], ["azeite", 1, 1, "x"]]],
      ["Macarrão com carne moída", [["macarrao", 1, 0, "c", 0.5], ["carne-moida", 4, 0, "p", 1], ["salada", 1, 0, "x"], ["parmesao", 1, 0, "x"]]],
      ["Arroz, feijão, peixe e brócolis", [["arroz", 4, 0, "c", 1], ["feijao", 1, 0, "x"], ["tilapia", 1, 0, "p", 0.5], ["brocolis", 3, 0, "x", 1], ["salada", 1, 0, "x"], ["azeite", 1, 1, "x"]]],
      ["Arroz integral, lentilha e frango", [["arroz-int", 4, 0, "c", 1], ["lentilha", 1, 0, "x"], ["frango-peito", 1, 0, "p", 0.5], ["cenoura", 2, 0, "x", 1], ["salada", 1, 0, "x"]]],
      ["Batata-doce, feijão e patinho", [["batata-doce", 1, 1, "c", 0.5], ["feijao", 1, 0, "x"], ["patinho", 1, 0, "p", 0.5], ["chuchu", 2, 0, "x", 1], ["salada", 1, 0, "x"]]],
      ["Arroz, feijão, alcatra e legumes", [["arroz", 4, 0, "c", 1], ["feijao", 1, 0, "x"], ["alcatra", 1, 0, "p", 0.5], ["legumes-vapor", 1, 0, "x", 1], ["salada", 1, 0, "x"]]]],
    lanche: [
      ["Iogurte com banana e aveia", [["iogurte-nat", 1, 0, "p", 0.5], ["banana-prata", 1, 0, "x", 1], ["aveia", 1, 0, "c", 1]]],
      ["Pão com queijo e café", [["pao-frances", 1, 0, "c", 0.5], ["minas", 1, 0, "p", 1], ["cafe", 1, 0, "x"]]],
      ["Sanduíche de atum", [["pao-int", 2, 0, "c", 1], ["atum-agua", 3, 1, "p", 1], ["tomate", 2, 1, "x", 1]]],
      ["Ovos cozidos e fruta", [["ovo", 2, 0, "p", 1], ["maca", 1, 0, "c", 0.5]]],
      ["Banana com pasta de amendoim", [["banana-nanica", 1, 0, "c", 0.5], ["pasta-amendoim", 1, 0, "p", 0.5]]],
      ["Iogurte proteico com banana e aveia", [["iogurte-prot-zl", 1, 0, "p", 0.5], ["banana-prata", 1, 0, "x", 1], ["aveia", 1, 0, "c", 1]]]],
    jantar: [
      ["Omelete com salada e pão", [["omelete", 1, 0, "p", 0.5], ["pao-frances", 1, 0, "c", 0.5], ["salada", 1, 0, "x"]]],
      ["Arroz, feijão, frango e legumes", [["arroz", 3, 0, "c", 1], ["feijao", 1, 0, "x"], ["frango-peito", 1, 0, "p", 0.5], ["cenoura-cozida", 2, 0, "x", 1], ["salada", 1, 0, "x"]]],
      ["Sopa de legumes com frango", [["sopa-legumes", 2, 0, "c", 0.5], ["frango-peito", 3, 1, "p", 1], ["torrada", 2, 0, "x", 1]]],
      ["Cuscuz com frango desfiado", [["cuscuz", 1, 0, "c", 0.5], ["frango-peito", 3, 1, "p", 1], ["salada", 1, 0, "x"]]],
      ["Tapioca com frango e queijo", [["tapioca", 1, 0, "c", 0.5], ["frango-peito", 3, 1, "p", 1], ["minas", 1, 0, "x", 1]]],
      ["Arroz, feijão, carne de panela e chuchu", [["arroz", 3, 0, "c", 1], ["feijao", 1, 0, "x"], ["carne-panela", 1, 0, "p", 0.5], ["chuchu", 2, 0, "x", 1], ["salada", 1, 0, "x"]]],
      ["Batata, peixe e salada", [["batata", 1, 0, "c", 0.5], ["merluza", 1, 0, "p", 0.5], ["salada", 1, 0, "x"], ["azeite", 1, 1, "x"]]],
      ["Wrap de frango com salada", [["wrap", 1, 0, "c", 0.5], ["frango-cozido", 3, 0, "p", 1], ["alface", 2, 0, "x", 1], ["tomate", 2, 1, "x", 1]]]],
    ceia: [
      ["Iogurte natural", [["iogurte-nat", 1, 0, "p", 0.5]]],
      ["Leite", [["leite-desn", 1, 0, "p", 0.5]]],
      ["Iogurte com mamão", [["iogurte-desn", 1, 0, "p", 0.5], ["mamao", 1, 0, "x"]]],
      ["Iogurte proteico", [["iogurte-prot-zl", 1, 0, "p", 0.5]]],
      ["Ovo cozido", [["ovo", 1, 0, "p", 1]]],
      ["Castanhas", [["castanha-para", 1, 0, "x"], ["castanha-caju", 1, 1, "c", 0.5]]]]
  };
  /* "Não como": grupos prontos (valem para todos os alimentos da família) ou alimentos soltos */
  const FAMILIAS = [
    ["f:ovo", "Ovo", ["ovo", "ovo-frito", "ovo-mexido", "omelete", "omelete-simples", "clara", "ovo-codorna", "crepioca", "maionese", "salada-maionese", "salpicao"]],
    ["f:lactose", "Lactose (troca por zero lactose)", ["leite", "leite-desn", "iogurte-nat", "iogurte-desn", "iogurte-frutas", "iogurte-grego", "minas", "mussarela", "prato", "parmesao", "requeijao", "requeijao-light", "ricota", "cottage", "whey", "leite-po", "creme-leite", "cafe-leite", "omelete", "vitamina", "leite-cond", "pao-queijo", "coalho", "cream-cheese", "baiao", "pizza-calabresa", "pizza", "misto", "lasanha", "pudim", "doce-leite", "chocolate", "sorvete", "brigadeiro", "strogo-frango", "strogo-carne", "pure"]],
    ["f:gluten", "Glúten (trigo, cevada)", ["pao-frances", "pao-forma", "pao-int", "macarrao", "torrada", "bisc-cream", "bisc-maisena", "bisc-recheado", "bolo", "bolo-choc", "pizza", "esfiha", "x-burguer", "misto", "cachorro-quente", "lasanha", "pastel", "coxinha", "granola", "barra-cereal", "pao-hamburguer", "pao-sirio", "wrap", "macarrao-int", "frango-empanado", "nuggets", "peixe-frito", "kibe", "sand-natural", "wrap-frango", "pao-chapa", "empada", "enroladinho", "pizza-calabresa", "yakisoba", "almondega", "cerveja", "chope", "cerveja-zero", "puro-malte", "ipa"]],
    ["f:peixe", "Peixe e frutos do mar", ["tilapia", "merluza", "salmao", "atum-oleo", "atum-agua", "sardinha", "camarao", "sushi", "peixe-frito", "pescada", "bacalhau", "sardinha-assada", "moqueca"]],
    ["f:porco", "Carne de porco", ["lombo", "bisteca", "linguica", "presunto", "mortadela", "salsicha", "feijoada", "bacon", "enroladinho", "pizza-calabresa", "tropeiro", "cachorro-quente"]],
    ["f:vermelha", "Carne vermelha", ["patinho", "carne-moida", "contra-file", "carne-panela", "costela", "figado", "hamburguer", "strogo-carne", "feijoada", "alcatra", "maminha", "picanha", "fraldinha", "cupim", "carne-seca", "carne-sol", "almondega", "arroz-carreteiro", "kibe", "esfiha", "pastel", "x-burguer", "lasanha", "marmita-pf"]],
    ["f:amendoim", "Amendoim e castanhas", ["amendoim", "pasta-amendoim", "castanha-para", "castanha-caju", "nozes", "pacoca", "amendoa", "pe-moleque", "bebida-amendoa"]]];
  /* Quem não come um alimento do cardápio ganha a versão parecida que pode comer, em vez de perder a refeição.
     Hoje: leite e derivados viram a versão zero lactose (desnatada ou light quando existe); omelete vira omelete sem queijo. */
  const SUBSTITUTOS = { leite: "leite-zl-desn", "leite-desn": "leite-zl-desn", "iogurte-nat": "iogurte-zl", "iogurte-desn": "iogurte-zl", "iogurte-frutas": "iogurte-zl",
    "iogurte-grego": "iogurte-grego-zl", minas: "minas-zl", mussarela: "mussarela-zl", prato: "mussarela-zl", requeijao: "requeijao-zl", "requeijao-light": "requeijao-zl",
    whey: "whey-iso", "creme-leite": "creme-leite-zl", "cafe-leite": "cafe-leite-zl", vitamina: "vitamina-zl", omelete: "omelete-simples" };
  /* o alimento que vale no cardápio para quem evita "evs" (Set): ele mesmo, o substituto, ou null */
  function podeComer(id, evs) { if (!evs.has(id)) return id; const s = SUBSTITUTOS[id]; return s && !evs.has(s) ? s : null; };
  function expandeEvitar(lista) {
    const o = new Set();
    (lista || []).forEach(k => { const f = FAMILIAS.find(x => x[0] === k); if (f) f[2].forEach(id => o.add(id)); else o.add(k); });
    return [...o];
  }
  const passoDe = x => x[4] || 0.5;
  const arred = (q, passo) => Math.max(passo, Math.round(q / passo) * passo);
  /* monta uma refeição de um modelo para chegar perto das calorias e da proteína pedidas */
  function montarRefeicao(modelo, alvoKcal, alvoProt, meus, evitar) {
    const ev = new Set(evitar || []);
    const its = modelo.map(x => { const id = podeComer(x[0], ev); return id ? [id].concat(x.slice(1)) : null; }).filter(Boolean).map(x => { const a = alimentoPor(x[0], meus); return a ? { a, x, base: nutrir(a, gramasDe(a, x[1], x[2])) } : null; }).filter(Boolean);
    const de = papel => its.filter(i => i.x[3] === papel), tot = (l, k) => soma(l.map(i => i.base[k]));
    const P = de("p"), C = de("c"), X = de("x");
    let sp = 1, sc = 1;
    if (P.length && alvoProt > 0) { const falta = alvoProt - tot(X, "p") - tot(C, "p"); sp = lim(falta / (tot(P, "p") || 1), 0.5, 1.6); }
    if (C.length) {
      let resta = alvoKcal - tot(X, "kcal") - tot(P, "kcal") * sp;
      /* refeição grande (poucas refeições no dia ou meta alta): a proteína cresce um pouco e a base pode ir a 4,5× */
      if (resta / (tot(C, "kcal") || 1) > 3 && P.length) { sp = Math.min(2.2, sp * 1.35); resta = alvoKcal - tot(X, "kcal") - tot(P, "kcal") * sp; }
      sc = lim(resta / (tot(C, "kcal") || 1), 0.5, 4.5);
    }
    else if (P.length && !(alvoProt > 0)) sp = lim((alvoKcal - tot(X, "kcal")) / (tot(P, "kcal") || 1), 0.5, 2.5);
    return its.map(i => { const s = i.x[3] === "p" ? sp : i.x[3] === "c" ? sc : 1;
      let q = arred(i.x[1] * s, passoDe(i.x)), mi = i.x[2], gr = r1(gramasDe(i.a, q, mi));
      if (q > 4) { const m = medidaPara(i.a, gr); if (m.mi >= 0 && m.q < q) { q = m.q; mi = m.mi; gr = r1(m.gr); } }   // 12 colheres viram 3,5 escumadeiras
      return Object.assign({ a: i.a.id, n: i.a.n, t: i.a.t, q, m: nomeMedida(i.a, mi), gr }, nutrir(i.a, gr)); });
  }
  /* embaralha sempre do mesmo jeito para a mesma semente */
  function embaralha(l, semente) {
    const a = l.slice(); let s = (semente * 9301 + 49297) % 233280 || 1;
    for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* cardápio de 7 dias (segunda a domingo) para a meta. opt: { kcal, prot, refeicoes, evitar, semente, meus, ini } */
  function montarCardapio(opt) {
    const pk = partes(opt.refeicoes, PARTE_KCAL), pp = partes(opt.refeicoes, PARTE_PROT), ev = expandeEvitar(opt.evitar), evs = new Set(ev);
    const dias = [];
    for (let i = 0; i < 7; i++) dias.push({});
    Object.keys(pk).forEach((r, ri) => {
      let cands = MODELOS[r].filter(m => !m[1].some(x => !podeComer(x[0], evs)));
      if (!cands.length) cands = MODELOS[r];
      cands = embaralha(cands, (opt.semente || 1) + ri * 7);
      for (let i = 0; i < 7; i++) {
        const mod = cands[i % cands.length], itens = montarRefeicao(mod[1], opt.kcal * pk[r], opt.prot * pp[r], opt.meus, ev);
        if (itens.length) dias[i][r] = { n: mod[0], itens };
      }
    });
    return { ini: opt.ini, kcal: opt.kcal, prot: opt.prot, semente: opt.semente || 1, dias };
  }
  const totaisPlanoDia = dia => totais([].concat(...Object.values(dia || {}).map(x => x.itens)));
  /* qual dia do cardápio vale para a data (o cardápio se repete a cada semana) */
  const diaPlano = (plano, d) => (plano && plano.dias ? plano.dias[(dataDe(d).getDay() + 6) % 7] : null);
  const marcaPlano = (d, r) => "pl:" + d + ":" + r;
  const comeuDoPlano = (S, d, r) => itensDia(S, d).some(i => i.pl === marcaPlano(d, r));
  /* alimentos que aparecem nos modelos (para a lista "não como") */
  function alimentosDosModelos() { const s = new Set(); Object.values(MODELOS).forEach(l => l.forEach(m => m[1].forEach(x => s.add(x[0])))); return [...s]; }

  /* ---------- peso ---------- */
  function serie(pesos) {
    return Object.keys(pesos || {}).filter(okData).sort().map(d => ({ d, kg: pesos[d].kg })).filter(x => num(x.kg) && x.kg > 0);
  }
  /* tendência (média móvel exponencial, 10% por dia; num intervalo sem pesagem, o passo cresce como se fossem vários dias) */
  function tendencia(pesos) {
    const s = serie(pesos); let t = null, ant = null;
    return s.map(x => { if (t === null) t = x.kg; else { const k = Math.max(1, diasEntre(ant, x.d)), al = 1 - Math.pow(0.9, k); t = t + al * (x.kg - t); } ant = x.d; return { d: x.d, kg: x.kg, t: Math.round(t * 100) / 100 }; });
  }
  const pesoAtual = S => { const t = tendencia(S.pesos); return t.length ? t[t.length - 1].t : (S.perfil && num(S.perfil.peso) ? S.perfil.peso : null); };
  const ultimaPesagem = S => { const s = serie(S.pesos); return s.length ? s[s.length - 1] : null; };
  /* ritmo da tendência em kg por semana (regressão linear dos últimos n dias); precisa de 7 dias de intervalo */
  function ritmo(tend, ate, n) {
    const ini = somaDias(ate, -(n || 21)), pts = tend.filter(x => x.d >= ini && x.d <= ate);
    if (pts.length < 3 || diasEntre(pts[0].d, pts[pts.length - 1].d) < 7) return null;
    const xs = pts.map(p => diasEntre(ini, p.d)), ys = pts.map(p => p.t), mx = media(xs), my = media(ys);
    const b = soma(xs.map((x, i) => (x - mx) * (ys[i] - my))) / (soma(xs.map(x => (x - mx) * (x - mx))) || 1);
    return Math.round(b * 7 * 100) / 100;
  }
  /* quando chega no peso alvo, no ritmo atual (null se não está indo para lá) */
  function previsao(tAtual, kgSem, alvo, hoje) {
    if (!num(tAtual) || !num(kgSem) || !num(alvo) || !kgSem) return null;
    const falta = alvo - tAtual;
    if (Math.abs(falta) < 0.1) return { d: hoje, semanas: 0 };
    if (Math.sign(falta) !== Math.sign(kgSem)) return null;
    const sem = falta / kgSem; if (sem > 156) return null;
    return { d: somaDias(hoje, Math.round(sem * 7)), semanas: Math.round(sem * 10) / 10 };
  }

  /* degraus até o peso alvo (como o Happy Scale): a cada "passo" kg a partir do peso do começo; cada degrau diz se já foi
     alcançado (pela tendência) e, se não, a data prevista no ritmo atual. Devolve no máximo 12 degraus. */
  function degraus(S, hoje, passo) {
    passo = passo || 2;
    const tend = tendencia(S.pesos), alvo = S.perfil && S.perfil.alvo;
    if (!tend.length || !num(alvo) || !alvo) return null;
    const ini = tend[0].t, desce = alvo < ini, atual = tend[tend.length - 1].t;
    const sinal = desce ? -1 : 1, total = Math.abs(alvo - ini);
    if (total < 0.5) return null;
    /* degraus em números redondos (múltiplos do passo), o primeiro pelo menos 1 kg depois do começo; o último é o alvo
       (um degrau a menos de 1 kg do alvo fica de fora) */
    const kgSem = ritmo(tend, hoje), lista = [], marcas = [];
    let m = desce ? Math.floor((ini - 1) / passo) * passo : Math.ceil((ini + 1) / passo) * passo;
    while ((desce ? m > alvo : m < alvo) && marcas.length < 11) { if (Math.abs(m - alvo) >= 1) marcas.push(m); m += sinal * passo; }
    marcas.push(alvo);
    for (const alvoDegrau of marcas) {
      const kg = Math.round(alvoDegrau * 10) / 10;
      const feito = desce ? atual <= kg : atual >= kg;
      let d = "";
      if (feito) { const x = tend.find(p => (desce ? p.t <= kg : p.t >= kg)); d = x ? x.d : hoje; }
      else { const pv = previsao(atual, kgSem, kg, hoje); d = pv ? pv.d : ""; }
      lista.push({ kg, feito, d, prev: !feito && !!d });
    }
    const pct = Math.max(0, Math.min(1, (desce ? ini - atual : atual - ini) / total));
    return { ini: Math.round(ini * 10) / 10, alvo, atual, pct: Math.round(pct * 1000) / 1000, feitos: lista.filter(x => x.feito).length, lista };
  }

  /* ---------- gasto real e revisão da semana ---------- */
  /* dia que vale para a conta: anotado com pelo menos 40% da meta (dia pela metade engana a conta) */
  const diaValido = (S, d) => { const k = totais(itensDia(S, d)).kcal, m = S.meta ? S.meta.kcal : 2000; return k >= m * 0.4; };
  /* gasto observado nos últimos 21 dias até ontem. Precisa de 10 dias válidos e 4 pesagens cobrindo 10 dias. */
  function gastoObservado(S, hoje, janela) {
    const n = janela || 21, fim = somaDias(hoje, -1), ini = somaDias(fim, -(n - 1));
    const dias = []; for (let i = 0; i < n; i++) { const d = somaDias(ini, i); if (diaValido(S, d)) dias.push(totais(itensDia(S, d)).kcal); }
    const tend = tendencia(S.pesos), dentro = tend.filter(x => x.d >= ini && x.d <= fim);
    const out = { ok: false, dias: dias.length, pesagens: dentro.length, faltaDias: Math.max(0, 10 - dias.length), faltaPesos: Math.max(0, 4 - dentro.length) };
    if (dias.length < 10 || dentro.length < 4) return out;
    const a = dentro[0], b = dentro[dentro.length - 1], span = diasEntre(a.d, b.d);
    if (span < 10) { out.faltaPesos = Math.max(out.faltaPesos, 1); return out; }
    const obs = media(dias) - (b.t - a.t) * KCAL_KG / span;
    return Object.assign(out, { ok: true, obs: Math.round(obs), media: Math.round(media(dias)), delta: Math.round((b.t - a.t) * 100) / 100, span });
  }
  const ultimoCheckin = S => (S.checkins.length ? S.checkins[S.checkins.length - 1].d : (S.meta && S.meta.desde) || "");
  /* revisão semanal: depois de 7 dias da última. O gasto anda metade do caminho até o observado, no máximo 250 kcal por semana. */
  function checkin(S, hoje) {
    if (!S.perfil || !S.meta) return null;
    const ult = ultimoCheckin(S);
    if (ult && diasEntre(ult, hoje) < 7) return null;
    const ob = gastoObservado(S, hoje), peso = pesoAtual(S);
    if (!ob.ok) return { d: hoje, ok: false, faltaDias: ob.faltaDias, faltaPesos: ob.faltaPesos, dias: ob.dias, pesagens: ob.pesagens };
    const gasto = Math.round(S.meta.gasto + lim((ob.obs - S.meta.gasto) / 2, -250, 250));
    const nova = metaDe(S.perfil, peso, gasto, hoje);
    return { d: hoje, ok: true, de: S.meta.kcal, para: nova.kcal, gastoAnt: S.meta.gasto, gasto, obs: ob.obs, media: ob.media, delta: ob.delta, span: ob.span, meta: nova };
  }
  /* guarda a revisão (aplicada ou mantida); devolve { meta, checkins } novos */
  function registrarCheckin(S, ck, aplicar, agora) {
    const reg = { d: ck.d, de: ck.de, para: ck.para, gasto: ck.gasto, obs: ck.obs, ok: aplicar ? "aplicado" : "mantido", u: agora || 0 };
    const checkins = S.checkins.filter(c => c.d !== ck.d).concat([reg]);
    const meta = aplicar ? Object.assign({}, ck.meta, { desde: S.meta.desde, u: agora, manual: false }) : Object.assign({}, S.meta, { gasto: ck.gasto, u: agora });
    return { meta, checkins };
  }

  /* ---------- ritmo conforme o treino, modo mínimo e fibra (25/12/2026) ----------
     Superávit sem treino vira gordura: quem quer ganhar peso e ainda não firmou 3 treinos por semana ganha mais devagar (0,25%).
     treinos: dias com treino feito, vindos do app Treino (só leitura). O app sugere; quem muda é o dono. */
  const TREINO_MIN = 3, RITMO_CALMO = 0.25, RITMO_CHEIO = 0.5;
  function conselhoRitmo(S, treinos, hoje) {
    const p = S.perfil; if (!p || !S.meta || S.meta.manual || p.obj !== "ganhar" || !Array.isArray(treinos)) return null;
    const ini = somaDias(hoje, -13), dias = new Set(treinos.filter(d => okData(d) && d >= ini && d <= hoje)).size, porSem = dias / 2;
    const ok = S.cfg.rit; if (ok && diasEntre(ok.d, hoje) < 14) return null;
    let para = 0;
    if (porSem < 2 && p.ritmo > RITMO_CALMO) para = RITMO_CALMO; else if (porSem >= TREINO_MIN && p.ritmo > 0 && p.ritmo <= RITMO_CALMO) para = RITMO_CHEIO;
    if (!para) return null;
    const novo = Object.assign({}, p, { ritmo: para }), m = metaDe(novo, pesoAtual(S) || p.peso, S.meta.gasto, hoje);
    return { de: p.ritmo, para, dias, sobe: para > p.ritmo, perfil: novo, meta: m, kcalDe: S.meta.kcal, kcalPara: m.kcal };
  }
  /* modo mínimo: na semana, 3 pesagens e a proteína do dia. O resto continua lá, dobrado. */
  const PESAGENS_SEM = 3;
  function minimo(S, hoje) {
    const seg = segunda(hoje); let pes = 0, prot = 0;
    for (let i = 0; i < 7; i++) { const d = somaDias(seg, i); if (S.pesos[d] && S.pesos[d].kg > 0) pes++; if (S.meta && totais(itensDia(S, d)).p >= S.meta.p * 0.9) prot++; }
    const p = totais(itensDia(S, hoje)).p, alvo = S.meta ? S.meta.p : 0;
    return { pesagens: pes, pesagensMeta: PESAGENS_SEM, pesouHoje: !!(S.pesos[hoje] && S.pesos[hoje].kg > 0), prot: Math.round(p), alvo, falta: Math.max(0, Math.round(alvo - p)), diasProt: prot };
  }
  /* porções que mais rendem proteína (ou fibra) entre o que o dono come: primeiro o que ele já anotou, depois a tabela */
  function porcoesRicas(S, campo, n, minimoG) {
    const ev = new Set(expandeEvitar(S.cfg.evitar)), usados = {}, dias = Object.keys(S.dias).sort().slice(-30);
    dias.forEach(d => itensDia(S, d).forEach(i => { if (i.a) usados[i.a] = (usados[i.a] || 0) + 1; }));
    const vistos = new Set();
    return todos(S.meus).filter(a => !ev.has(a.id) && a.med && a.med.length && !(a.alc > 0)).map(a => {
      const gr = gramasDe(a, 1, 0), x = nutrir(a, gr); return { a, gr, g: x[campo], kcal: x.kcal, uso: usados[a.id] || 0 };
    }).filter(x => x.g >= minimoG && x.kcal > 0 && x.kcal <= 450 && x.gr >= 25).sort((x, y) => y.uso - x.uso || y.g / y.kcal - x.g / x.kcal || y.g - x.g)
      .filter(x => { const k = tiraAcento(x.a.n).split(/[ ,(]/)[0]; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, n);
  }
  /* fibra: média dos últimos 7 dias anotados por inteiro (até ontem) e do cardápio; baixa = menos de 75% da meta */
  function fibra(S, hoje) {
    const meta = S.meta ? S.meta.f : 0; if (!meta) return null;
    const v = []; for (let i = 1; i <= 14 && v.length < 7; i++) { const d = somaDias(hoje, -i); if (diaValido(S, d)) v.push(totais(itensDia(S, d)).f); }
    const c = S.plano ? S.plano.dias.map(d => totaisPlanoDia(d)).filter(x => x.kcal > 0).map(x => x.f) : [];
    const comida = v.length >= 3 ? Math.round(media(v)) : null, plano = c.length ? Math.round(media(c)) : null;
    return { meta, comida, dias: v.length, plano, baixa: comida !== null && comida < meta * 0.75, planoBaixo: plano !== null && plano < meta * 0.75 };
  }

  /* ---------- semana, sequência e gráficos ---------- */
  function semana(S, seg) {
    const meta = S.meta ? S.meta.kcal : 0, dias = [];
    for (let i = 0; i < 7; i++) { const d = somaDias(seg, i), t = totais(itensDia(S, d)); dias.push({ d, kcal: t.kcal, p: t.p, c: t.c, g: t.g, f: t.f, alc: t.alc, reg: t.n > 0, dentro: !!meta && t.n > 0 && Math.abs(t.kcal - meta) <= meta * 0.1 }); }
    const reg = dias.filter(x => x.reg);
    return { dias, meta, registrados: reg.length, dentro: dias.filter(x => x.dentro).length, mediaKcal: reg.length ? Math.round(media(reg.map(x => x.kcal))) : 0, mediaP: reg.length ? Math.round(media(reg.map(x => x.p))) : 0 };
  }
  function sequencia(S, hoje) {
    const tem = d => itensDia(S, d).length > 0;
    let d = tem(hoje) ? hoje : somaDias(hoje, -1), n = 0;
    while (tem(d) && n < 3650) { n++; d = somaDias(d, -1); }
    return n;
  }
  function serieKcal(S, ate, n) { const o = []; for (let i = n - 1; i >= 0; i--) { const d = somaDias(ate, -i), t = totais(itensDia(S, d)); o.push({ d, kcal: t.kcal, p: t.p, reg: t.n > 0 }); } return o; }

  /* ---------- bebida: o que o copo custava ---------- */
  const DOSES = [["cerveja", "Latas de cerveja", "cerveja", 350], ["destilado", "Doses de destilado", "destilado", 50], ["vinho", "Taças de vinho", "vinho", 150], ["caipirinha", "Caipirinhas", "caipirinha", 200]];
  const kcalDose = k => { const d = DOSES.find(x => x[0] === k), a = alimentoPor(d[2]); return Math.round(a.kcal * d[3] / 100); };
  function kcalSemanaBebida(b) { return b ? soma(DOSES.map(d => (num(b[d[0]]) ? b[d[0]] : 0) * kcalDose(d[0]))) : 0; }
  /* desde quando parou (ou diminuiu): calorias que deixou de beber, descontando o que anotou de álcool depois */
  function bebidaPoupada(S, hoje) {
    const b = S.bebida; if (!b || !okData(b.desde) || b.desde > hoje) return null;
    const ks = kcalSemanaBebida(b); if (!ks) return null;
    const dias = diasEntre(b.desde, hoje) + 1, previsto = ks * dias / 7;
    let bebido = 0, doses = 0;
    Object.keys(S.dias).filter(d => d >= b.desde && d <= hoje).forEach(d => itensDia(S, d).forEach(it => { if (it.t === "alcool" || it.alc > 0) { bebido += it.kcal; doses += (it.alc || 0) / 14; } }));
    const poupado = Math.max(0, Math.round(previsto - bebido));
    return { dias, kcalSemana: ks, previsto: Math.round(previsto), bebido, doses: r1(doses), poupado, latas: Math.floor(poupado / kcalDose("cerveja")), gordura: Math.round(poupado / 7.7) };
  }

  /* ---------- água ----------
     Meta: 35 ml por kg (do peso usado na proteína: com IMC 30 ou mais, o peso de IMC 27), arredondada a 50 ml, entre 1,5 e 4 L.
     cfg.aguaMeta: 0 = automática, -1 = sem cartão de água, 500 a 8000 = à mão. Antes de 20/12/2026 a água era contada em copos de 250 ml
     ({n, u}); esse formato continua valendo (n × 250 ml). */
  const COPO_ANTIGO = 250, AGUA_ML_KG = 35;
  const RECIPIENTES = [{ id: "copo", n: "Copo", ml: 250 }, { id: "americano", n: "Copo americano", ml: 190 }, { id: "garrafinha", n: "Garrafinha", ml: 500 }, { id: "garrafa", n: "Garrafa", ml: 1000 }];
  const FRACOES = [[0.25, "¼"], [0.5, "½"], [0.75, "¾"], [1, "inteira"]];
  function metaAgua(S) {
    const m = S && S.cfg && num(S.cfg.aguaMeta) ? S.cfg.aguaMeta : 0;
    if (m < 0) return { ml: 0, auto: false, kg: 0 };
    if (m > 0) return { ml: m, auto: false, kg: 0 };
    const kg = pesoAtual(S); if (!num(kg) || kg <= 0) return { ml: 2000, auto: true, kg: 0 };
    const pk = S.perfil && num(S.perfil.alt) && S.perfil.alt > 0 ? pesoProteina(kg, S.perfil.alt) : kg;
    return { ml: lim(Math.round(pk * AGUA_ML_KG / 50) * 50, 1500, 4000), auto: true, kg: r1(pk) };
  }
  const aguaMl = a => (!a || typeof a !== "object" ? 0 : num(a.ml) ? a.ml : num(a.n) ? a.n * COPO_ANTIGO : 0);
  const aguaDia = (S, d) => aguaMl(S.dias[d] && S.dias[d].agua);
  /* anota água bebida (ml), com o nome do recipiente; guarda cada gole para poder desfazer o último */
  function beberAgua(S, d, ml, agora, nome) {
    ml = Math.round(ml); if (!num(ml) || ml <= 0 || ml > 5000) return false;
    const e = S.dias[d] || (S.dias[d] = { itens: [] }), tot = aguaMl(e.agua) + ml; if (tot > 20000) return false;
    const reg = (e.agua && Array.isArray(e.agua.reg) ? e.agua.reg : []).concat([{ t: agora, ml, n: str(nome, 30) }]).slice(-80);
    e.agua = Object.assign({}, e.agua, { ml: tot, n: Math.round(tot / COPO_ANTIGO), reg, u: agora }); return true;
  }
  /* tira o último gole anotado (no formato antigo, sem goles, tira um copo de 250 ml); devolve quantos ml tirou.
     Com "t" (o horário do gole), tira exatamente aquele gole, para o Desfazer não levar um gole que chegou de outro aparelho. */
  function tirarAgua(S, d, agora, t) {
    const e = S.dias[d]; if (!e || !e.agua) return 0;
    const reg = Array.isArray(e.agua.reg) ? e.agua.reg.slice() : [], tem = aguaMl(e.agua);
    let ult;
    if (t !== undefined) { const i = reg.map(g => g.t).lastIndexOf(t); if (i < 0) return 0; ult = reg.splice(i, 1)[0]; } else ult = reg.pop();
    const tira = Math.min(tem, ult ? ult.ml : COPO_ANTIGO); if (!tira) return 0;
    e.agua = Object.assign({}, e.agua, { ml: tem - tira, n: Math.round((tem - tira) / COPO_ANTIGO), reg, u: agora }); return tira;
  }
  function limparAgua(a) {
    if (!a || typeof a !== "object") return null;
    const o = { ml: Math.round(lim(aguaMl(a), 0, 20000)), u: nnum(a.u, 0, 1e14, 0) };
    if (num(a.n)) o.n = lim(a.n, 0, 80);   // copos: o formato antigo fica guardado e, ao anotar, vira um espelho (ml ÷ 250) para versões antigas do app
    if (Array.isArray(a.reg)) o.reg = a.reg.filter(g => g && typeof g === "object" && num(g.ml) && g.ml > 0)
      .map(g => ({ t: nnum(g.t, 0, 1e14, 0), ml: Math.round(lim(g.ml, 1, 5000)), n: str(g.n, 30) })).slice(-80);
    return o;
  }
  function limparRecipientes(l) {
    const o = (Array.isArray(l) ? l : []).filter(r => r && typeof r === "object" && num(r.ml) && r.ml >= 10 && str(r.n, 30).trim()).slice(0, 8)
      .map(r => ({ id: str(r.id, 24) || "r-" + uid(), n: str(r.n, 30).trim(), ml: Math.round(lim(r.ml, 10, 5000)) }));
    return o.length ? o : RECIPIENTES.map(r => Object.assign({}, r));
  }

  /* ---------- dados ---------- */
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "i" + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 7);
  const padrao = () => ({ v: 1, atualizado: 0, perfil: null, meta: null, cfg: { refeicoes: REFEICOES.map(r => Object.assign({}, r)), evitar: [], copos: 8, aguaMeta: 0, recip: RECIPIENTES.map(r => Object.assign({}, r)), u: 0 },
    dias: {}, pesos: {}, meus: [], salvas: [], plano: null, bebida: null, checkins: [], apagados: [] });
  const nnum = (x, a, b, d) => (num(x) ? lim(x, a, b) : d);
  const faixa = (x, a, b, d) => (num(x) && x >= a && x <= b ? x : d);   // fora da faixa = "não informado" (0 não vira o mínimo)
  function limparItem(i) {
    if (!i || typeof i !== "object") return null;
    const r = IDS_REF.includes(i.r) ? i.r : "almoco";
    return { id: str(i.id, 24) || uid(), r, a: str(i.a, 40), n: str(i.n, 80) || "Alimento", t: str(i.t, 20), q: nnum(i.q, 0, 100000, 1), m: str(i.m, 40), gr: nnum(i.gr, 0, 100000, 0),
      kcal: nnum(i.kcal, 0, 20000, 0), p: nnum(i.p, 0, 2000, 0), c: nnum(i.c, 0, 2000, 0), g: nnum(i.g, 0, 2000, 0), f: nnum(i.f, 0, 2000, 0), alc: nnum(i.alc, 0, 2000, 0),
      pl: str(i.pl, 40), u: nnum(i.u, 0, 1e14, 0) };
  }
  function limparAlimento(a) {
    if (!a || typeof a !== "object" || !str(a.n, 80).trim()) return null;
    const med = (Array.isArray(a.med) ? a.med : []).filter(m => m && typeof m === "object" && num(m.q) && m.q > 0).slice(0, 8).map(m => ({ n: str(m.n, 40) || "porção", q: lim(m.q, 0.1, 5000) }));
    return { id: str(a.id, 24) || "m-" + uid(), n: str(a.n, 80).trim(), t: ALI.GRUPOS.some(g => g[0] === a.t) ? a.t : "pronto", kcal: nnum(a.kcal, 0, 1000, 0), p: nnum(a.p, 0, 100, 0), c: nnum(a.c, 0, 100, 0),
      g: nnum(a.g, 0, 100, 0), f: nnum(a.f, 0, 100, 0), med, s: "P", ml: a.ml ? 1 : 0, alc: nnum(a.alc, 0, 80, 0), u: nnum(a.u, 0, 1e14, 0) };
  }
  function limparPerfil(p) {
    if (!p || typeof p !== "object") return null;
    const alt = faixa(p.alt, 120, 230, 0); if (!alt) return null;
    return { sexo: p.sexo === "f" ? "f" : "m", ano: nnum(p.ano, 1900, 2100, 1990), alt, peso: faixa(p.peso, 30, 350, 0), alvo: faixa(p.alvo, 30, 350, 0),
      ativ: ATIVIDADES.some(a => a[0] === p.ativ) ? p.ativ : 1.45, obj: ["perder", "manter", "ganhar"].includes(p.obj) ? p.obj : "perder",
      ritmo: nnum(p.ritmo, 0, 1, 0.5), prot: nnum(p.prot, 1.2, 2.5, 1.8), u: nnum(p.u, 0, 1e14, 0) };
  }
  function limparMeta(m) {
    if (!m || typeof m !== "object" || !num(m.kcal) || m.kcal <= 0) return null;
    return { kcal: lim(Math.round(m.kcal), 500, 8000), p: nnum(m.p, 0, 1000, 0), c: nnum(m.c, 0, 2000, 0), g: nnum(m.g, 0, 1000, 0), f: nnum(m.f, 0, 200, 25),
      gasto: nnum(m.gasto, 500, 10000, m.kcal), tmb: nnum(m.tmb, 0, 10000, 0), avisos: Array.isArray(m.avisos) ? m.avisos.filter(x => typeof x === "string").slice(0, 5) : [],
      manual: m.manual === true, desde: okData(m.desde) ? m.desde : "", u: nnum(m.u, 0, 1e14, 0) };
  }
  function limparPlanoItem(i) { const x = limparItem(Object.assign({ r: "almoco" }, i)); if (!x) return null; delete x.id; delete x.r; delete x.pl; delete x.u; return x; }
  function limparPlano(p) {
    if (!p || typeof p !== "object" || !Array.isArray(p.dias)) return null;
    const dias = [];
    for (let i = 0; i < 7; i++) { const d = p.dias[i] && typeof p.dias[i] === "object" ? p.dias[i] : {}, o = {};
      IDS_REF.forEach(r => { const x = d[r]; if (x && typeof x === "object" && Array.isArray(x.itens)) { const its = x.itens.map(limparPlanoItem).filter(Boolean).slice(0, 20); if (its.length) o[r] = { n: str(x.n, 80), itens: its }; } });
      dias.push(o); }
    return { ini: okData(p.ini) ? p.ini : "", kcal: nnum(p.kcal, 0, 10000, 0), prot: nnum(p.prot, 0, 1000, 0), semente: nnum(p.semente, 0, 1e9, 1), dias, u: nnum(p.u, 0, 1e14, 0) };
  }
  function limparBebida(b) {
    if (!b || typeof b !== "object") return null;
    const o = { desde: okData(b.desde) ? b.desde : "", u: nnum(b.u, 0, 1e14, 0) };
    DOSES.forEach(d => { o[d[0]] = nnum(b[d[0]], 0, 500, 0); });
    return o;
  }
  function limparCfg(c) {
    const o = padrao().cfg; if (!c || typeof c !== "object") return o;
    const refs = Array.isArray(c.refeicoes) ? c.refeicoes : [];
    o.refeicoes = REFEICOES.map(r => { const x = refs.find(y => y && y.id === r.id); return { id: r.id, n: x && str(x.n, 40).trim() ? str(x.n, 40).trim() : r.n, on: x ? x.on !== false : r.on }; });
    if (!o.refeicoes.some(r => r.on)) o.refeicoes.find(r => r.id === "almoco").on = true;
    o.evitar = (Array.isArray(c.evitar) ? c.evitar : []).filter(x => typeof x === "string" && x).map(x => x.slice(0, 40)).slice(0, 200);
    o.copos = nnum(c.copos, 0, 30, 8); o.u = nnum(c.u, 0, 1e14, 0);
    /* meta de água em ml; quem vem do formato antigo (só copos): 0 copos = sem cartão, 8 (o padrão) = automática, outro número = copos × 250 ml */
    if (num(c.aguaMeta)) o.aguaMeta = c.aguaMeta < 0 ? -1 : c.aguaMeta === 0 ? 0 : Math.round(lim(c.aguaMeta, 500, 8000));
    else o.aguaMeta = o.copos === 0 ? -1 : o.copos === 8 ? 0 : Math.round(lim(o.copos * COPO_ANTIGO, 500, 8000));
    o.recip = limparRecipientes(c.recip);
    /* 25/12/2026: modo mínimo e "manter este ritmo" (não perguntar de novo por 14 dias) */
    if (c.min === true) o.min = true;
    if (num(c.minU) && c.minU > 0) o.minU = c.minU;
    if (c.rit && typeof c.rit === "object" && okData(c.rit.d)) o.rit = { d: c.rit.d, u: nnum(c.rit.u, 0, 1e14, 0) };
    return o;
  }
  /* Valida um estado (do aparelho ou de arquivo). Aceita o arquivo exportado ({tipo:"atlas-dieta", dados}). */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-dieta" && src.dados) src = src.dados;
    o.atualizado = nnum(src.atualizado, 0, 1e14, 0);
    o.perfil = limparPerfil(src.perfil); o.meta = limparMeta(src.meta); o.cfg = limparCfg(src.cfg);
    const ds = src.dias && typeof src.dias === "object" ? src.dias : {};
    Object.keys(ds).filter(okData).sort().forEach(d => { const e = ds[d] && typeof ds[d] === "object" ? ds[d] : {};
      const itens = (Array.isArray(e.itens) ? e.itens : []).map(limparItem).filter(Boolean).slice(0, 300);
      const agua = limparAgua(e.agua);
      if (itens.length || (agua && (agua.u || agua.ml || agua.n))) o.dias[d] = agua ? { itens, agua } : { itens }; });
    const ps = src.pesos && typeof src.pesos === "object" ? src.pesos : {};
    Object.keys(ps).filter(okData).sort().forEach(d => { const x = ps[d]; const kg = x && typeof x === "object" ? x.kg : x;
      if (num(kg) && kg >= 0 && kg <= 350) o.pesos[d] = { kg: Math.round(kg * 100) / 100, u: x && num(x.u) ? x.u : 0 }; });
    o.meus = (Array.isArray(src.meus) ? src.meus : []).map(limparAlimento).filter(Boolean).slice(0, 2000);
    o.salvas = (Array.isArray(src.salvas) ? src.salvas : []).filter(s => s && typeof s === "object" && Array.isArray(s.itens)).slice(0, 500)
      .map(s => ({ id: str(s.id, 24) || uid(), n: str(s.n, 60).trim() || "Refeição", r: IDS_REF.includes(s.r) ? s.r : "", itens: s.itens.map(limparPlanoItem).filter(Boolean).slice(0, 30), u: nnum(s.u, 0, 1e14, 0) }))
      .filter(s => s.itens.length);
    o.plano = limparPlano(src.plano); o.bebida = limparBebida(src.bebida);
    o.checkins = (Array.isArray(src.checkins) ? src.checkins : []).filter(c => c && okData(c.d)).slice(-200)
      .map(c => ({ d: c.d, de: nnum(c.de, 0, 10000, 0), para: nnum(c.para, 0, 10000, 0), gasto: nnum(c.gasto, 0, 10000, 0), obs: nnum(c.obs, -10000, 20000, 0), ok: ["aplicado", "mantido"].includes(c.ok) ? c.ok : "", u: nnum(c.u, 0, 1e14, 0) }));
    o.apagados = (Array.isArray(src.apagados) ? src.apagados : []).filter(x => typeof x === "string" && x).map(x => x.slice(0, 24)).slice(-5000);
    return o;
  }
  const maisNovo = (a, b) => (!a ? b : !b ? a : ((b.u || 0) > (a.u || 0) ? b : a));
  function juntaCfg25(base, a, b) {
    const o = Object.assign({}, base), m = (b.minU || 0) > (a.minU || 0) ? b : a, r = maisNovo(a.rit, b.rit);
    delete o.min; delete o.minU; delete o.rit;
    if (m.min) o.min = true; if (m.minU) o.minU = m.minU; if (r) o.rit = r;
    return o;
  }
  /* Junta dois estados (sincronização e importação) sem perder nada: cada item, pesagem, alimento e refeição salva vence pelo
     horário da última mudança; o que foi apagado de propósito (apagados) continua apagado. */
  function mesclar(a, b) {
    const temAgua = x => !!(x && typeof x === "object" && (x.tipo === "atlas-dieta" ? x.dados && x.dados.cfg : x.cfg) && "recip" in (x.tipo === "atlas-dieta" ? x.dados.cfg : x.cfg));
    const ta = temAgua(a), tb = temAgua(b);
    a = limpar(JSON.parse(JSON.stringify(a))); b = limpar(b);
    const o = padrao(), apag = new Set(a.apagados.concat(b.apagados));
    o.atualizado = Math.max(a.atualizado, b.atualizado);
    o.perfil = maisNovo(a.perfil, b.perfil); o.meta = maisNovo(a.meta, b.meta); o.cfg = maisNovo(a.cfg, b.cfg);
    /* cfg vinda de uma versão antiga (sem meta de água em ml nem recipientes) vence pelo horário, mas não apaga esses dois campos */
    if (ta !== tb) { const nova = ta ? a.cfg : b.cfg; if (o.cfg !== nova) o.cfg = Object.assign({}, o.cfg, { aguaMeta: nova.aguaMeta, recip: nova.recip }); }
    /* modo mínimo e aviso do ritmo têm horário próprio: uma versão antiga do app não os apaga */
    o.cfg = juntaCfg25(o.cfg, a.cfg, b.cfg);
    o.plano = maisNovo(a.plano, b.plano); o.bebida = maisNovo(a.bebida, b.bebida);
    new Set(Object.keys(a.dias).concat(Object.keys(b.dias))).forEach(d => {
      const x = a.dias[d] || { itens: [] }, y = b.dias[d] || { itens: [] }, m = new Map();
      x.itens.concat(y.itens).forEach(it => { const v = m.get(it.id); if (!v || it.u > v.u) m.set(it.id, it); });
      const itens = [...m.values()].filter(it => !apag.has(it.id)).sort((p, q) => p.u - q.u), agua = maisNovo(x.agua, y.agua);
      if (itens.length || agua) o.dias[d] = agua ? { itens, agua } : { itens };
    });
    new Set(Object.keys(a.pesos).concat(Object.keys(b.pesos))).forEach(d => { o.pesos[d] = maisNovo(a.pesos[d], b.pesos[d]); });
    const porId = (l1, l2) => { const m = new Map(); l1.concat(l2).forEach(x => { m.set(x.id, maisNovo(m.get(x.id), x)); }); return [...m.values()].filter(x => !apag.has(x.id)); };
    o.meus = porId(a.meus, b.meus); o.salvas = porId(a.salvas, b.salvas);
    /* revisão da mesma data nos dois aparelhos: a que tem decisão, depois a mais nova, depois "aplicado" (igual nos dois sentidos) */
    const melhor = (v, c) => (!!c.ok !== !!v.ok ? (c.ok ? c : v) : c.u !== v.u ? (c.u > v.u ? c : v) : c.ok !== v.ok ? (c.ok === "aplicado" ? c : v) : (JSON.stringify(c) > JSON.stringify(v) ? c : v));
    const ck = new Map(); a.checkins.concat(b.checkins).forEach(c => { const v = ck.get(c.d); ck.set(c.d, v ? melhor(v, c) : c); });
    o.checkins = [...ck.values()].sort((p, q) => (p.d < q.d ? -1 : 1));
    o.apagados = [...apag].slice(-5000);
    return o;
  }

  /* O que veio da nuvem ao só baixar. Se o arquivo foi gravado por uma versão antiga do app (cfg sem recipientes), ele não traz
     a meta de água em ml, os recipientes nem os goles: em vez de substituir, junta com o estado do aparelho (nada local se perde). */
  function daNuvem(local, remoto) {
    const r = remoto && typeof remoto === "object" && remoto.tipo === "atlas-dieta" ? remoto.dados : remoto;
    const antigo = !!(r && typeof r === "object" && r.cfg && typeof r.cfg === "object" && !("recip" in r.cfg));
    if (antigo && local) return limpar(mesclar(local, remoto));
    const o = limpar(remoto); if (local) o.cfg = juntaCfg25(o.cfg, limpar(local).cfg, o.cfg);
    return o;
  }

  const L = { pad, isoHoje, okData, somaDias, diasEntre, segunda, porExtenso, diaMes, SEMANA, SEM_CURTA, tiraAcento,
    REFEICOES, IDS_REF, PARTE_KCAL, PARTE_PROT, partes, ativas, refeicaoDaHora,
    ATIVIDADES, RITMOS, KCAL_KG, idade, tmb, imc, pesoProteina, piso, macros, ajusteDia, metaDe, gastoCalculado, metaInicial, recalcularMeta, metaManual,
    todos, alimentoPor, unidade, nutrir, gramasDe, nomeMedida, itemDe, itemRapido, requantificar, totais, itensDia, porRefeicao, buscar, recentes, repetirDe, copiaItens,
    medidaPara, trocas, FAMILIAS, expandeEvitar, SUBSTITUTOS, podeComer, MODELOS, montarRefeicao, montarCardapio, totaisPlanoDia, diaPlano, marcaPlano, comeuDoPlano, alimentosDosModelos,
    serie, tendencia, pesoAtual, ultimaPesagem, ritmo, previsao, degraus, diaValido, gastoObservado, ultimoCheckin, checkin, registrarCheckin,
    TREINO_MIN, conselhoRitmo, minimo, porcoesRicas, fibra,
    semana, sequencia, serieKcal, DOSES, kcalDose, kcalSemanaBebida, bebidaPoupada,
    COPO_ANTIGO, AGUA_ML_KG, RECIPIENTES, FRACOES, metaAgua, aguaMl, aguaDia, beberAgua, tirarAgua, limparAgua, limparRecipientes,
    uid, padrao, daNuvem, limparItem, limparAlimento, limparPerfil, limparMeta, limparPlano, limparBebida, limparCfg, limpar, mesclar };
  if (typeof module !== "undefined" && module.exports) module.exports = L; else raiz.DietaLogica = L;
})(typeof window !== "undefined" ? window : this);
