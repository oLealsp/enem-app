/* Lógica do hub ATLAS, separada da interface.
   Funciona no navegador (window.HubLogica) e no Node (require), para os testes com node --test.
   Nada aqui mexe na tela nem no localStorage. */
(function (raiz) {
  "use strict";

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseD = s => { const [a, b, c] = s.split("-").map(Number); return new Date(a, b - 1, c); };
  const addD = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return iso(d); };
  const hoje = () => iso(new Date());
  const daysIn = ym => new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate();
  const hm2m = s => (s ? (+s.slice(0, 2)) * 60 + (+s.slice(3, 5)) : 0);
  const m2hm = m => pad(Math.floor(m / 60) % 24) + ":" + pad(m % 60);
  /* segunda-feira da semana do dia s */
  function weekKey(s) { const d = parseD(s); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return iso(d); }
  const uid = () => Math.random().toString(36).slice(2, 10);

  /* ---------- constantes ---------- */
  const AREAS = ["Casa", "Estudo", "Trabalho", "Finanças", "Saúde", "Pessoal"];
  const CATS = [["estudo", "Estudo", "#2340D8"], ["trabalho", "Trabalho", "#475569"], ["saude", "Saúde e treino", "#C2410C"], ["financas", "Finanças", "#0D6A5A"], ["casa", "Casa", "#0E7C86"], ["pessoal", "Pessoal", "#7C3AED"], ["", "Sem categoria", "#7D8391"]];
  const HCOL = ["#0E9AA7", "#2F7BEA", "#E0533D", "#B04BC4", "#7B61D9", "#2E9E5B", "#E08A00", "#D6336C", "#8D6E63", "#5F7A8A"];
  const ICONES_APP = ["link", "wallet", "book", "dumbbell", "spark", "shield", "scissors", "glass", "globe", "car", "coin", "owl", "glove", "scroll", "grid", "quill", "pom"];
  /* Apps novos do repositório: entram uma vez em "Meus apps" de quem já usa o ATLAS (o id fica em "oferecidos").
     Se a pessoa tirar o app depois, ele não volta. */
  const APPS_NOVOS = [{ id: "diario", n: "Diário", u: "../diario/", i: "quill", c: "#3A2350", k: "app" }, { id: "dieta", n: "Dieta", u: "../dieta/", i: "pom", c: "#5A1A2E", k: "app" }];
  /* Itens neutros. Os do dono ficam no aparelho (Ajustes) e no arquivo de importação, nunca aqui. */
  const REVISAO_PADRAO = [
    ["financas", "Olhar as finanças da semana"],
    ["entrada", "Esvaziar a caixa de entrada de tarefas"],
    ["agenda", "Olhar a agenda dos próximos 7 dias"],
    ["tres", "Escolher até 3 tarefas para segunda"],
    ["estudo", "Ver o progresso nos estudos"],
    ["meta", "Reler uma meta e marcar um passo"]];
  const EVITAR_PADRAO = ["Rolar rede social", "Celular na cama", "Pedir delivery"];

  /* ---------- validação ---------- */
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const num = x => typeof x === "number" && isFinite(x);
  const okDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const okHM = s => typeof s === "string" && /^\d{2}:\d{2}$/.test(s);
  const okHex = s => typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s);
  /* link de app: https:// ou um app deste repositório (../nome/) */
  const okLink = s => typeof s === "string" && (/^https:\/\/\S+$/.test(s) || /^\.\.\/[a-z0-9-]+\/?$/.test(s));
  const linkInterno = s => /^\.\.\//.test(s);
  /* O artefato antigo guardava a Trilha pelo endereço da raiz do GitHub Pages, que agora leva ao ATLAS. */
  const linkTrilha = a => (a && typeof a.u === "string" && /^https:\/\/[a-z0-9-]+\.github\.io\/[a-z0-9-]+\/?$/i.test(a.u) && (a.id === "trilha" || /trilha do conhecimento|^trilha$/i.test(a.n || "")) ? "../enem/" : a && a.u);
  /* Financeiro, Treino e Inglês eram artefatos do claude.ai; agora moram neste repositório e abrem dentro do ATLAS.
     Um link salvo para o artefato (em "Meus apps", não em Projetos) vira o app daqui, pelo nome ou pelo emblema. */
  const APPS_MIGRADOS = [[/financ/i, "coin", "../financeiro/"], [/treino/i, "glove", "../treino/"], [/ingl[eê]s/i, "scroll", "../ingles/"]];
  const linkApp = a => {
    const u = linkTrilha(a);
    if (a && a.k !== "proj" && a.p !== true && typeof u === "string" && /^https:\/\/claude\.ai\//.test(u))
      for (const [re, ic, dest] of APPS_MIGRADOS) if (re.test(a.n || "") || a.i === ic) return dest;
    return u;
  };
  const arr = (a, n) => (Array.isArray(a) ? a.filter(o => o && typeof o === "object").slice(0, n) : null);
  const strs = (a, n, len) => (Array.isArray(a) ? a.filter(x => typeof x === "string" && x.trim()).map(x => x.trim().slice(0, len)).slice(0, n) : null);

  function newHabit(o, t) { return Object.assign({ id: uid(), n: "", q: "", type: "bool", unit: "", target: 1, tmode: "min", fn: 1, fp: 1, c: HCOL[0], log: {}, notes: {}, hist: {}, imp: "", arch: false, created: t || hoje() }, o || {}); }
  function newEvent(o, t) { return Object.assign({ id: uid(), t: "", d: t || hoje(), h: "", e: "", cat: "", r: "none", days: [], until: "", skip: [], note: "", place: "" }, o || {}); }

  function padrao() {
    return {
      v: 3, nome: "",
      apps: [
        { id: "trilha", n: "Trilha", u: "../enem/", i: "owl", c: "#14295F", k: "app" },
        { id: "fin", n: "Financeiro", u: "../financeiro/", i: "coin", c: "#5A4410", k: "app" },
        { id: "treino", n: "Treino", u: "../treino/", i: "glove", c: "#5E2210", k: "app" },
        { id: "ingles", n: "Inglês", u: "../ingles/", i: "scroll", c: "#0C4A4C", k: "app" }
      ].concat(APPS_NOVOS.map(a => Object.assign({}, a))),
      oferecidos: APPS_NOVOS.map(a => a.id),
      tasks: [], events: [], goals: [], habits: [],
      review: { week: "", done: {} },
      revisao: REVISAO_PADRAO.map(r => r.slice()),
      evitar: EVITAR_PADRAO.slice(),
      impulso: { nome: "", dicas: [], ajuda: "" },
      restarts: [], mission: "", resets: [], refocos: [], contagens: [], destino: [], semanas: [], sono: [], avisos: avisosPadrao(),
      apagados: {}, atualizado: 0
    };
  }

  function cleanHabit(h) {
    const o = newHabit({
      id: str(h.id, 20) || uid(), n: str(h.n, 60), q: str(h.q, 120), type: h.type === "num" ? "num" : "bool", unit: str(h.unit, 20),
      target: num(h.target) && h.target > 0 ? h.target : 1, tmode: h.tmode === "max" ? "max" : "min",
      fn: num(h.fn) && h.fn >= 1 ? Math.min(31, Math.round(h.fn)) : 1, fp: num(h.fp) && h.fp >= 1 ? Math.min(31, Math.round(h.fp)) : 1,
      c: okHex(h.c) ? h.c : HCOL[0], imp: okDate(h.imp) ? h.imp : "", arch: h.arch === true, created: okDate(h.created) ? h.created : hoje()
    });
    if (o.fn > o.fp) o.fn = o.fp;
    if (h.log && typeof h.log === "object") Object.keys(h.log).filter(okDate).sort().slice(-20000).forEach(k => { const v = h.log[k]; if (v === true) o.log[k] = 1; else if (num(v)) o.log[k] = v; });
    if (h.notes && typeof h.notes === "object") Object.keys(h.notes).filter(okDate).sort().slice(-20000).forEach(k => { const v = str(h.notes[k], 300); if (v) o.notes[k] = v; });
    if (h.hist && typeof h.hist === "object") Object.keys(h.hist).filter(k => /^\d{4}-\d{2}$/.test(k)).forEach(k => { if (num(h.hist[k]) && h.hist[k] >= 0) o.hist[k] = h.hist[k]; });
    if (h.au && typeof h.au === "object") { const au = {}; Object.keys(h.au).filter(okDate).sort().slice(-14).forEach(k => { if (num(h.au[k])) au[k] = h.au[k]; }); if (Object.keys(au).length) o.au = au; }
    return o;
  }
  function cleanEvent(e) {
    if (!okDate(e.d)) return null;
    const r = ["none", "daily", "weekdays", "weekly", "monthly", "yearly"].includes(e.r) ? e.r : "none";
    return newEvent({
      id: str(e.id, 20) || uid(), t: str(e.t, 120), d: e.d, h: okHM(e.h) ? e.h : "", e: okHM(e.e) ? e.e : "", cat: CATS.some(c => c[0] === e.cat) ? e.cat : "", r,
      days: Array.isArray(e.days) ? e.days.filter(x => Number.isInteger(x) && x >= 0 && x < 7).slice(0, 7) : (r === "weekly" ? [parseD(e.d).getDay()] : []),
      until: okDate(e.until) ? e.until : "", skip: Array.isArray(e.skip) ? e.skip.filter(okDate).slice(-300) : [], note: str(e.note, 300), place: str(e.place, 120)
    });
  }
  /* ---------- metas: mural, submetas e indicadores ---------- */
  /* lista: "" = meta; "ir" = lugar para ir; "fazer" = coisa para fazer (as compras moram no Financeiro).
     Submeta = até 5 indicadores com alvo. Os automáticos vêm do resumo que a Trilha grava (atlas:trilha:resumo). */
  const LISTAS = ["", "ir", "fazer"];
  const ARTES = ["", "relogio", "livro", "mar", "montanha"];
  const IND_TIPOS = ["conteudos", "questoes", "acerto", "nota", "simulados", "manual"];
  const IND_NOMES = { conteudos: "Conteúdos vistos", questoes: "Questões feitas", acerto: "Acerto", nota: "Nota prevista (TRI)", simulados: "Simulados feitos", manual: "Outro (eu conto)" };
  const FONTES_AREA = [["MT", "Matemática"], ["CN", "Natureza"], ["CH", "Humanas"], ["LC", "Linguagens"]];
  const DISCIPLINAS = ["Física", "Química", "Biologia", "História", "Geografia", "Filosofia", "Sociologia", "Português", "Literatura", "Inglês"];
  const nn = x => (num(x) && x >= 0 ? Math.min(x, 1e6) : 0);
  function cleanInd(i) {
    i = i && typeof i === "object" ? i : {};
    return { id: str(i.id, 20) || uid(), k: IND_TIPOS.includes(i.k) ? i.k : "manual", f: str(i.f, 40), n: str(i.n, 60), alvo: nn(i.alvo), atual: nn(i.atual) };
  }
  function cleanSub(x) {
    x = x && typeof x === "object" ? x : {};
    return { id: str(x.id, 20) || uid(), t: str(x.t, 120), inds: (arr(x.inds, 5) || []).map(cleanInd) };
  }
  function cleanGoal(g) {
    g = g && typeof g === "object" ? g : {};
    return {
      id: str(g.id, 20) || uid(), t: str(g.t, 120), why: str(g.why, 300), hz: ["mes", "ano", "sonho"].includes(g.hz) ? g.hz : "ano", a: AREAS.includes(g.a) ? g.a : "",
      steps: (arr(g.steps, 40) || []).map(s => ({ id: str(s.id, 20) || uid(), t: str(s.t, 120), done: s.done === true })),
      lista: LISTAS.includes(g.lista) ? g.lista : "", destaque: g.destaque === true, arte: ARTES.includes(g.arte) ? g.arte : "", foto: g.foto === true,
      data: okDate(g.data) ? g.data : "", subs: (arr(g.subs, 12) || []).map(cleanSub), ref: str(g.ref, 20)
    };
  }
  /* resumo da Trilha (texto do localStorage) -> objeto ou null */
  function lerResumo(txt) {
    let r; try { r = JSON.parse(txt); } catch (e) { return null; }
    if (!r || typeof r !== "object" || r.v !== 1 || !r.areas || typeof r.areas !== "object") return null;
    return { em: num(r.em) ? r.em : 0, sims: nn(r.sims), areas: r.areas, disc: r.disc && typeof r.disc === "object" ? r.disc : {} };
  }
  const nomeFonte = f => { const a = FONTES_AREA.find(x => x[0] === f); return a ? a[1] : f; };
  /* valor de um indicador: { atual (ou null sem dados), alvo, pct 0..1, txt } */
  function valorInd(ind, R) {
    const fonte = R && ind.f ? (R.areas[ind.f] || R.disc[ind.f] || null) : null;
    const n = v => (num(v) ? v : 0);
    let atual = null, alvo = ind.alvo;
    switch (ind.k) {
      case "manual": atual = ind.atual; break;
      case "simulados": atual = R ? R.sims : null; break;
      case "conteudos": if (fonte) { atual = n(fonte.cf); if (!alvo) alvo = n(fonte.ct); } break;
      case "questoes": if (fonte) atual = n(fonte.q); break;
      case "acerto": if (fonte && n(fonte.q) > 0) atual = Math.round(n(fonte.ok) / fonte.q * 100); break;
      case "nota": if (fonte && num(fonte.nota)) atual = fonte.nota; break;
    }
    const pct = alvo > 0 && atual != null ? Math.min(1, atual / alvo) : 0;
    const un = ind.k === "acerto" ? "%" : "";
    const txt = atual == null ? (ind.k === "nota" ? "sem nota ainda (mín. 8 questões)" : "sem dados da Trilha ainda") + (alvo ? " · alvo " + alvo + un : "")
      : atual + un + (alvo ? " de " + alvo + un : "");
    return { atual, alvo, pct, txt };
  }
  const media = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const progSub = (sub, R) => media(sub.inds.filter(i => i.alvo > 0 || i.k === "conteudos").map(i => valorInd(i, R).pct));
  /* progresso da meta: média das submetas e dos passos (os passos contam como uma parte); null sem nada para medir */
  function progMeta(g, R) {
    const partes = g.subs.filter(x => x.inds.length).map(x => progSub(x, R));
    if (g.steps.length) partes.push(g.steps.filter(s => s.done).length / g.steps.length);
    return partes.length ? media(partes) : null;
  }
  /* dias de hoje até a data (0 = hoje; negativo = passou); null sem data */
  const diasAte = (data, t) => (okDate(data) ? Math.round((parseD(data) - parseD(t || hoje())) / 864e5) : null);
  /* modelo pronto para uma submeta de estudo: os alvos são sugestões, a pessoa ajusta */
  function modeloSub(f) {
    return cleanSub({ t: nomeFonte(f) + " afiada", inds: [
      { k: "conteudos", f, alvo: 0 }, { k: "questoes", f, alvo: 300 }, { k: "acerto", f, alvo: 70 }, { k: "simulados", f: "", alvo: 4 }, { k: "nota", f, alvo: 700 }] });
  }

  /* ---------- sugestão de metas para Economia ----------
     Notas de corte de Economia nas melhores públicas de SP, ampla concorrência (pesquisa de 05/12/2026; conferir no edital do ano).
     Desde 25/12/2026 o corte é comparado com a média ponderada (PESOS_ECONOMIA): Economia dá peso maior a Matemática, Redação e Humanas.
     Os pesos são uma aproximação do que as três universidades costumam usar; cada edital tem os seus.
     Os alvos por prova somam o corte: Matemática puxa mais (é o curso), Linguagens e Humanas têm teto mais baixo no ENEM. */
  const CORTES_ECONOMIA = [
    { id: "fea-usp", nome: "USP · FEA São Paulo", via: "Enem-USP 2026, último chamado ~839 (integral) e ~833 (noturno)", corte: 839,
      alvos: { MT: 920, CN: 790, CH: 780, LC: 730, RED: 980 }, q: 600, ac: 80, sims: 8, red: 30 },
    { id: "unifesp", nome: "Unifesp · Osasco", via: "Sisu 2026, ~792", corte: 792,
      alvos: { MT: 860, CN: 730, CH: 750, LC: 700, RED: 920 }, q: 450, ac: 75, sims: 6, red: 24 },
    { id: "ufscar", nome: "UFSCar · Sorocaba", via: "Sisu, ~754", corte: 754,
      alvos: { MT: 820, CN: 690, CH: 720, LC: 680, RED: 860 }, q: 300, ac: 70, sims: 4, red: 16 }
  ];
  const RED_NOTA = "Nota da redação", RED_FEITAS = "Redações escritas";
  const PESOS_ECONOMIA = { MT: 3, RED: 2, CH: 2, CN: 1, LC: 1 };
  /* notas: [{ f, atual }] → média com os pesos, contando só as provas que já têm nota */
  function mediaPesos(notas) { let s = 0, p = 0; notas.forEach(x => { if (x.atual != null) { const w = PESOS_ECONOMIA[x.f] || 1; s += x.atual * w; p += w; } }); return p ? s / p : null; }
  const corteEconomia = id => CORTES_ECONOMIA.find(c => c.id === id) || null;
  /* as 5 submetas sugeridas (4 áreas com números da Trilha + Redação contada à mão) */
  function sugerirEconomia(id) {
    const c = corteEconomia(id) || CORTES_ECONOMIA[0];
    const subs = FONTES_AREA.map(([f]) => cleanSub({ t: nomeFonte(f) + " afiada", inds: [
      { k: "conteudos", f, alvo: 0 }, { k: "questoes", f, alvo: c.q }, { k: "acerto", f, alvo: c.ac }, { k: "simulados", f: "", alvo: c.sims }, { k: "nota", f, alvo: c.alvos[f] }] }));
    subs.push(cleanSub({ t: "Redação afiada", inds: [{ k: "manual", n: RED_NOTA, alvo: c.alvos.RED }, { k: "manual", n: RED_FEITAS, alvo: c.red }] }));
    return { corte: c, subs };
  }
  /* junta a sugestão nas submetas da meta sem perder nada: submeta com o mesmo nome só tem os alvos trocados
     (o que você já contou à mão fica); indicador que falta entra se couber (até 5); submeta nova entra no fim (até 12). */
  function aplicarSugestao(g, subs) {
    const chave = t => String(t || "").trim().toLowerCase();
    const mesmo = (a, b) => a.k === b.k && (a.k === "manual" ? chave(a.n) === chave(b.n) : a.k === "simulados" || a.f === b.f);
    let novas = 0, atualizadas = 0;
    subs.forEach(su => {
      const ex = g.subs.find(x => chave(x.t) === chave(su.t));
      if (!ex) { if (g.subs.length < 12) { g.subs.push(cleanSub(JSON.parse(JSON.stringify(su)))); novas++; } return; }
      su.inds.forEach(i => {
        const e = ex.inds.find(x => mesmo(x, i));
        if (e) e.alvo = i.alvo; else if (ex.inds.length < 5) ex.inds.push(cleanInd(Object.assign({}, i, { id: uid() })));
      });
      atualizadas++;
    });
    return { novas, atualizadas };
  }
  /* quanto falta para o corte: média prevista com as notas que já existem (TRI da Trilha + redação contada à mão) */
  function distanciaCorte(g, R) {
    const c = corteEconomia(g.ref); if (!c) return null;
    const provas = FONTES_AREA.map(([f, n]) => { const a = R && R.areas[f]; return { f, n, atual: a && num(a.nota) ? a.nota : null, alvo: c.alvos[f] }; });
    let red = null;
    g.subs.forEach(s => s.inds.forEach(i => { if (i.k === "manual" && i.n.trim().toLowerCase() === RED_NOTA.toLowerCase() && i.atual > 0) red = i.atual; }));
    provas.push({ f: "RED", n: "Redação", atual: red, alvo: c.alvos.RED });
    const tem = provas.filter(p => p.atual != null);
    const mp = mediaPesos(provas), mediaP = mp == null ? null : Math.round(mp);
    return { corte: c, provas, media: mediaP, n: tem.length, faltam: mediaP == null ? null : Math.max(0, c.corte - mediaP), pct: mediaP == null ? 0 : Math.min(1, mediaP / c.corte) };
  }

  /* ---------- Obra da semana (Início, desde 15/12/2026) ----------
     Cada dia em que um hábito ativo teve registro (> 0; nos de limite, dentro do limite) é um andar.
     O alvo de cada hábito na semana sai da frequência dele (todo dia = 7; 3 vezes por semana = 3).
     A semana vai de segunda a domingo (weekKey). Passou do alvo, não conta andar a mais. */
  function andarDia(h, d) {
    const v = h.log[d]; if (v === undefined || v === -1 || !num(v)) return false;
    return h.type === "num" && h.tmode === "max" ? v <= h.target : v > 0;
  }
  const alvoSemana = h => Math.max(1, Math.min(7, Math.round(h.fn * 7 / h.fp)));
  function placarSemana(habits, t) {
    t = t || hoje(); const ini = weekKey(t), dias = []; for (let i = 0; i < 7; i++) dias.push(addD(ini, i));
    const itens = (habits || []).filter(h => !h.arch && (!h.created || h.created <= dias[6])).map(h => {
      const marc = dias.map(d => (d > t ? null : andarDia(h, d))), feitos = marc.filter(x => x === true).length, alvo = alvoSemana(h);
      return { id: h.id, n: h.n, c: h.c, alvo, feitos, conta: Math.min(feitos, alvo), dias: marc };
    });
    const andares = itens.reduce((a, i) => a + i.conta, 0), meta = itens.reduce((a, i) => a + i.alvo, 0);
    /* basta: 80% já fecha a semana. Falhar um dia não atrapalha o hábito (Lally, 2010); o que passar disso é cobertura */
    const basta = Math.ceil(meta * .8 - 1e-9);
    return { ini, dias, itens, andares, meta, basta, fechou: meta > 0 && andares >= basta, pct: meta ? andares / meta : 0 };
  }
  /* semanas completas antes da atual (a mais recente primeiro), só as que tinham hábito */
  function semanasAntes(habits, t, n) {
    t = t || hoje(); const out = []; let dom = addD(weekKey(t), -1);
    for (let k = 0; k < (n || 12); k++) { const p = placarSemana(habits, dom); if (p.meta) out.push({ ini: p.ini, andares: p.andares, meta: p.meta }); dom = addD(dom, -7); }
    return out;
  }
  /* revisão rápida de domingo: no domingo vale a semana que está acabando; na segunda, ainda dá para fazer a da semana anterior */
  function semanaParaRevisar(t) {
    t = t || hoje(); const dw = parseD(t).getDay();
    if (dw === 0) return weekKey(t);
    if (dw === 1) return weekKey(addD(t, -1));
    return "";
  }
  /* semanas: [{ w (segunda da semana), ok (o que funcionou), trav (o que travou), aj (ajuste para a próxima), andares, meta, u (ms) }] */
  function cleanSemana(x) {
    if (!x || typeof x !== "object" || !okDate(x.w)) return null;
    return { w: x.w, ok: str(x.ok, 300), trav: str(x.trav, 300), aj: str(x.aj, 300), andares: nn(x.andares), meta: nn(x.meta), u: num(x.u) ? x.u : 0 };
  }
  /* junta pela semana: se os dois aparelhos revisaram a mesma, vale a mais recente */
  function juntaSemanas(a, b) {
    const m = new Map();
    (a || []).concat(b || []).forEach(x => { const y = m.get(x.w); if (!y || (x.u || 0) > (y.u || 0)) m.set(x.w, x); });
    return [...m.values()].sort((x, y) => (x.w < y.w ? -1 : 1)).slice(-104).map(x => JSON.parse(JSON.stringify(x)));
  }
  /* ajuste combinado na última revisão, para lembrar durante a semana seguinte (no máximo 8 dias depois) */
  function ajusteAtual(semanas, t) {
    t = t || hoje(); const l = (semanas || []).filter(x => x.aj && x.w <= weekKey(t)).sort((x, y) => (x.w < y.w ? 1 : -1))[0];
    return l && addD(l.w, 14) > t ? l : null;
  }

  /* ---------- contagem regressiva (Início) ----------
     Cada data: { id, t (nome), d (AAAA-MM-DD), h (HH:MM; vazio = começo do dia), p (principal: fica em destaque),
     ini (AAAA-MM-DD em que a contagem começou; vazio nas antigas) }. */
  function cleanContagem(c) {
    if (!c || typeof c !== "object" || !okDate(c.d)) return null;
    return { id: str(c.id, 20) || uid(), t: str(c.t, 80), d: c.d, h: okHM(c.h) ? c.h : "", p: c.p === true, ini: okDate(c.ini) ? c.ini : "" };
  }
  /* momento da data em milissegundos (hora local do aparelho) */
  const momento = c => { const [a, b, d] = c.d.split("-").map(Number); return new Date(a, b - 1, d, c.h ? +c.h.slice(0, 2) : 0, c.h ? +c.h.slice(3, 5) : 0).getTime(); };
  /* quanto falta de agora (ms) até a data. Os minutos arredondam para cima: zera só na hora exata.
     { dias, horas, min, passou, hoje (passou, mas ainda é o dia), diasPassados } */
  function faltaPara(c, agora) {
    const ms = momento(c) - agora;
    if (ms > 0) { const m = Math.ceil(ms / 6e4); return { dias: Math.floor(m / 1440), horas: Math.floor(m % 1440 / 60), min: m % 60, passou: false, hoje: false, diasPassados: 0 }; }
    const dp = diasAte(iso(new Date(agora)), c.d);
    return { dias: 0, horas: 0, min: 0, passou: true, hoje: dp === 0, diasPassados: dp };
  }
  /* quanto do caminho já passou, de 0 a 1, desde o dia em que a contagem começou (a areia da ampulheta); null sem começo */
  function caminhoContagem(c, agora) {
    if (!okDate(c.ini)) return null;
    const ini = parseD(c.ini).getTime(), fim = momento(c);
    if (fim <= ini) return 1;
    return Math.max(0, Math.min(1, (agora - ini) / (fim - ini)));
  }
  /* a principal (a marcada; sem marca, a próxima que vem) e as outras: as que vêm por data, depois as que já passaram */
  function ordemContagens(lista, agora) {
    const vem = lista.filter(c => momento(c) > agora).sort((a, b) => momento(a) - momento(b));
    const foi = lista.filter(c => momento(c) <= agora).sort((a, b) => momento(b) - momento(a));
    const todas = vem.concat(foi);
    const principal = todas.find(c => c.p) || todas[0] || null;
    return { principal, outras: todas.filter(c => c !== principal) };
  }

  /* Limites altos de propósito: só protegem contra arquivo quebrado. Os antigos (500 tarefas, 500 eventos, 60 metas…)
     cortavam o que era criado por último, porque item novo entra no fim da lista (bug de 07/12/2026). */
  /* Aceita o estado salvo (v3), o do artefato antigo (v2) e o arquivo exportado ({tipo, dados} ou {s}). */
  /* ---------- Destino: largar hábitos (sigiloso, 13/12/2026) ----------
     Cada item: { id, n (nome ou apelido), ini (ms: começo da contagem atual), rec (ms: maior tempo limpo já feito),
     quedas: [ms das recaídas], criado (ms) }. Recaída zera a contagem e guarda o recorde; as conquistas ganhas ficam.
     Sincroniza com o resto do ATLAS: junta pelo id, as recaídas dos dois aparelhos se somam. */
  const DIA_MS = 864e5;
  const CONQUISTAS = [[1, "1 dia"], [3, "3 dias"], [7, "1 semana"], [14, "2 semanas"], [30, "1 mês"], [60, "2 meses"], [90, "3 meses"], [180, "6 meses"], [365, "1 ano"], [730, "2 anos"]];
  const msOk = x => num(x) && x > 0 && x < 8.64e15;
  /* tipos (13/12/2026): decidem o emblema, a cor e o que se ganha. "gasto": R$ por dia que deixa de gastar; "tempo": minutos por dia de volta */
  const DEST_TIPOS = [["bebida", "Bebida", "gasto"], ["cigarro", "Cigarro", "gasto"], ["porno", "Pornografia", "tempo"], ["redes", "Redes sociais", "tempo"],
    ["apostas", "Apostas", "gasto"], ["acucar", "Açúcar", "gasto"], ["jogos", "Jogos", "tempo"], ["outro", "Outro", ""]];
  const tipoDest = k => DEST_TIPOS.find(t => t[0] === k) || DEST_TIPOS[DEST_TIPOS.length - 1];
  /* o que já ganhou nesta sequência: { gasto: centavos } ou { tempo: minutos } (null se não informou) */
  function ganho(x, agora) {
    const dias = tempoLimpo(x, agora).ms / DIA_MS, t = tipoDest(x.tipo)[2];
    if (t === "gasto" && x.custo > 0) return { gasto: Math.floor(dias * x.custo) };
    if (t === "tempo" && x.min > 0) return { tempo: Math.floor(dias * x.min) };
    return null;
  }
  function cleanDestino(x) {
    if (!x || typeof x !== "object") return null;
    const n = str(x.n, 40).trim(); if (!n || !msOk(x.ini)) return null;
    const quedas = [...new Set((Array.isArray(x.quedas) ? x.quedas : []).filter(msOk))].sort((a, b) => a - b).slice(-3000);
    const o = { id: str(x.id, 20) || uid(), n, ini: x.ini, rec: num(x.rec) && x.rec > 0 ? x.rec : 0, quedas, criado: msOk(x.criado) ? x.criado : x.ini, tipo: tipoDest(x.tipo)[0] };
    if (num(x.custo) && x.custo > 0) o.custo = Math.min(Math.round(x.custo), 1e7);
    if (num(x.min) && x.min > 0) o.min = Math.min(Math.round(x.min), 1440);
    return o;
  }
  /* tempo limpo agora: { ms, dias, horas, min } (relógio do aparelho; início no futuro conta como zero) */
  function tempoLimpo(x, agora) {
    const ms = Math.max(0, agora - x.ini);
    return { ms, dias: Math.floor(ms / DIA_MS), horas: Math.floor(ms % DIA_MS / 36e5), min: Math.floor(ms % 36e5 / 6e4) };
  }
  const melhorTempo = (x, agora) => Math.max(x.rec || 0, tempoLimpo(x, agora).ms);
  /* conquistas: ganha quando o melhor tempo (recorde ou contagem atual) passa do marco; recaída não tira o que foi ganho */
  function conquistas(x, agora) { const m = melhorTempo(x, agora); return CONQUISTAS.map(([d, t]) => ({ d, t, ok: m >= d * DIA_MS })); }
  /* próximo marco da contagem atual: { d, t, falta (ms), pct 0..1 desde o marco anterior } ou null depois do último */
  function proximoMarco(x, agora) {
    const ms = tempoLimpo(x, agora).ms, i = CONQUISTAS.findIndex(([d]) => ms < d * DIA_MS);
    if (i < 0) return null;
    const ant = i ? CONQUISTAS[i - 1][0] * DIA_MS : 0, alvo = CONQUISTAS[i][0] * DIA_MS;
    return { d: CONQUISTAS[i][0], t: CONQUISTAS[i][1], falta: alvo - ms, pct: (ms - ant) / (alvo - ant) };
  }
  /* registra a recaída agora: guarda o recorde, anota a data, recomeça a contagem */
  function recair(x, agora) {
    const o = JSON.parse(JSON.stringify(x));
    o.rec = Math.max(o.rec || 0, Math.max(0, agora - o.ini)); o.quedas = o.quedas.concat(agora).slice(-3000); o.ini = Math.max(o.ini, agora);
    return o;
  }
  /* recaídas nos últimos n dias (para o resumo) */
  const quedasEm = (x, agora, n) => x.quedas.filter(q => q > agora - n * DIA_MS && q <= agora).length;
  /* mesmo item mudado nos dois aparelhos: nome do mais novo, a contagem mais recente, o maior recorde, todas as recaídas */
  function juntaDestino(novo, velho) {
    const o = JSON.parse(JSON.stringify(novo));
    o.ini = Math.max(novo.ini, velho.ini); o.rec = Math.max(novo.rec || 0, velho.rec || 0);
    o.quedas = [...new Set(novo.quedas.concat(velho.quedas))].sort((a, b) => a - b).slice(-3000);
    o.criado = Math.min(novo.criado || novo.ini, velho.criado || velho.ini);
    return o;
  }
  /* PIN do Destino: só o resumo fica no aparelho (PBKDF2 com sal), nunca o PIN. Não sincroniza. */
  const PIN_ITER = 150000;
  const hexB = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  const deHexB = h => new Uint8Array((String(h).match(/../g) || []).map(x => parseInt(x, 16)));
  async function resumoPin(subtle, pin, sal, iter) {
    const k = await subtle.importKey("raw", new TextEncoder().encode(String(pin).normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    return hexB(await subtle.deriveBits({ name: "PBKDF2", salt: deHexB(sal), iterations: iter || PIN_ITER, hash: "SHA-256" }, k, 256));
  }
  async function criarPin(cr, pin) { const sal = hexB(cr.getRandomValues(new Uint8Array(16))); return { v: 1, iter: PIN_ITER, sal, hash: await resumoPin(cr.subtle, pin, sal) }; }
  async function conferePin(cr, cfg, pin) { return okPin(cfg) && (await resumoPin(cr.subtle, pin, cfg.sal, cfg.iter)) === cfg.hash; }
  const okPin = c => !!c && typeof c === "object" && /^[0-9a-f]{32}$/.test(c.sal) && /^[0-9a-f]{64}$/.test(c.hash) && num(c.iter);
  const pinValido = p => /^\d{4,8}$/.test(String(p || ""));
  /* esqueceu o PIN: o pedido de tirar o PIN libera um novo depois de 24 h (a contagem não se perde) */
  const PIN_ESPERA = DIA_MS;
  const pinLiberado = (pedido, agora) => msOk(pedido) && agora - pedido >= PIN_ESPERA;

  /* ---------- avisos no celular (23/12/2026) ----------
     Os horários abaixo são genéricos (o repositório é público): os do dono ficam só nos dados dele.
     O estado guarda só horário, dias, ligado e o hábito ligado ao aviso; nomes e textos ficam aqui. "mais" = minutos depois
     da hora (refeição: pergunta meia hora depois). O id das refeições é o mesmo da Dieta. */
  const SEG_SEX = [1, 2, 3, 4, 5], SEG_SAB = [1, 2, 3, 4, 5, 6];
  const comida = (id, n, h, txts) => ({ id, n, h, dias: SEG_SAB, mais: 30, app: "dieta", some: "algo dessa refeição estiver anotado na Dieta", tit: n, txts });
  const AVISOS_DEF = [
    { id: "cama", n: "Arrumar a cama", h: "07:00", dias: SEG_SAB, app: "hub", hab: true, some: "o hábito estiver marcado", tit: "Bom dia. Arruma a cama", txts: ["Primeira vitória do dia, em dois minutos.", "O dia começa arrumado. Marca aqui depois.", "Mais um andar na Obra da semana."] },
    comida("cafe", "Café da manhã", "07:00", ["Já tomou café? Anota aqui.", "O que teve no café? Leva meio minuto.", "Café tomado? Marca o Comi."]),
    { id: "estudo", n: "Estudo", h: "08:00", dias: SEG_SEX, app: "enem", some: "você já estudou hoje na Trilha", tit: "Hora do estudo", txts: ["Senta e abre a Trilha. Começar é a parte difícil.", "O ENEM vem primeiro. Um conteúdo já conta.", "Meia hora focada já move a trilha.", "Veja o que vence hoje na Revisão."] },
    comida("lanche-m", "Lanche da manhã", "10:00", ["Fez o lanche? Anota aqui.", "Lanche da manhã: comeu o quê?"]),
    { id: "sabado", n: "Sábado livre: o que falta", h: "09:00", dias: [6], app: "hub", itens: [["estudo", "estudo"], ["treino", "treino"]], some: "estudo e treino já estiverem feitos", tit: "Sábado no seu ritmo", txts: ["Escolhe a hora e encaixa.", "O horário é seu."] },
    comida("almoco", "Almoço", "12:30", ["Já almoçou? Anota o que comeu.", "Almoço feito? Comi ou Troquei, um toque só.", "O que teve no almoço hoje?"]),
    comida("lanche", "Café da tarde", "15:00", ["Tomou o café da tarde? Anota aqui.", "Café da tarde: comeu o quê?"]),
    comida("jantar", "Jantar", "19:00", ["Já jantou? Anota aqui.", "O que teve no jantar?", "Jantar anotado, dia quase fechado."]),
    { id: "treino", n: "Treino", h: "18:00", dias: SEG_SEX, app: "treino", some: "o treino de hoje estiver concluído", tit: "Hora do treino", txts: ["Trinta minutos. Coloca a luva.", "O treino de hoje já está montado.", "Dia ruim também conta: faz o parcial."] },
    { id: "complementar", n: "Estudo complementar", h: "19:30", dias: SEG_SEX, app: "enem", some: "você fez uma segunda sessão hoje, ou uma à noite", tit: "Estudo complementar", txts: ["Revisão e questões, sem conteúdo novo pesado.", "Fecha os cards que vencem hoje.", "Meia hora e o dia do ENEM está fechado."] },
    { id: "ingles", n: "Inglês", h: "20:30", dias: SEG_SAB, app: "ingles", some: "a sessão de inglês ou 10 minutos estiverem feitos", tit: "Hora do inglês", txts: ["Meia hora e o dia está fechado.", "Continua de onde parou.", "Time for English. Vamos lá."] },
    comida("ceia", "Ceia", "22:00", ["Fez a ceia? Anota e fecha o dia.", "Última refeição do dia: comeu o quê?"]),
    { id: "leitura", n: "Leitura", h: "21:30", dias: [0, 1, 2, 3, 4, 5, 6], app: "hub", hab: true, some: "as folhas estiverem anotadas", tit: "Hora da leitura", txts: ["Dez folhas e cama.", "Larga a tela e pega o livro.", "Onde a história parou?"] }
  ];
  const avisosPadrao = () => ({ u: 0, l: AVISOS_DEF.map(a => ({ id: a.id, on: true, h: a.h, dias: a.dias.slice(), hab: "", u: 0 })) });
  function cleanAvisos(x) {
    const P = avisosPadrao(), U = x && num(x.u) && x.u > 0 ? x.u : 0; if (!x || typeof x !== "object" || !Array.isArray(x.l)) return P;
    const l = P.l.map(p => {
      const a = x.l.find(y => y && y.id === p.id); if (!a) return p;
      return { id: p.id, on: a.on !== false, h: okHM(a.h) ? a.h : p.h, dias: Array.isArray(a.dias) ? [...new Set(a.dias.filter(d => Number.isInteger(d) && d >= 0 && d < 7))].sort() : p.dias, hab: str(a.hab, 20), u: num(a.u) ? Math.max(0, a.u) : U };
    });
    const o = { u: Math.max(U, ...l.map(a => a.u)), l }; if (x.lote === false) o.lote = false; if (num(x.lu) && x.lu > 0) o.lu = x.lu; // lote: juntar os avisos próximos (ligado, a não ser que o dono desligue)
    return o;
  }
  /* junta aviso por aviso: em cada um vale a mudança mais recente. Versão antiga, sem avisos, chega com u = 0 e não apaga nada */
  function juntaAvisos(a, b) {
    const x = cleanAvisos(a), y = cleanAvisos(b);
    const o = { u: Math.max(x.u, y.u), l: x.l.map((p, i) => (y.l[i].u > p.u ? y.l[i] : p)) }, q = (y.lu || 0) > (x.lu || 0) ? y : x;
    if (q.lote === false) o.lote = false; if (q.lu) o.lu = q.lu;
    return o;
  }
  /* importar ou restaurar: os horários do arquivo valem como mudança de agora, para o servidor e a sincronização aceitarem;
     arquivo de antes dos avisos mantém os atuais */
  function trocaAvisos(novo, atual, agora) {
    const n = cleanAvisos(novo); if (!n.u) return cleanAvisos(atual);
    const o = { u: agora, l: n.l.map(a => Object.assign({}, a, { u: agora })) }; if (n.lote === false) { o.lote = false; o.lu = agora; } else if (n.lu) o.lu = agora;
    return o;
  }
  const diasTxt = ds => { const k = ds.slice().sort().join(""); return { "": "nenhum dia", "0123456": "todo dia", "123456": "seg a sáb", "12345": "seg a sex", "06": "fim de semana" }[k] || ds.slice().sort().map(d => ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d]).join(", "); };
  /* o que vai para o servidor: só os ligados, com horário em minutos do dia e o endereço de cada app */
  function pacoteAvisos(av, base, o) {
    const tr = o && Array.isArray(o.treino) ? o.treino : null; // dias escolhidos no app Treino
    return cleanAvisos(av).l.map(a => (a.id === "treino" && tr ? Object.assign({}, a, { dias: tr }) : a)).filter(a => a.on && a.dias.length).map(a => {
      const d = AVISOS_DEF.find(x => x.id === a.id), itens = (d.itens || []).filter(i => i[0] !== "treino" || !tr || tr.includes(6));
      return { id: a.id, m: Math.min(1439, hm2m(a.h) + (d.mais || 0)), dias: a.dias, tit: d.tit, txts: d.txts, itens, url: new URL("../" + d.app + "/" + (d.hab ? "#rotina" : ""), base).href };
    });
  }
  /* junta os avisos com até 45 min entre o primeiro e o último num só ("Ainda falta: treino e jantar"), no horário do que não é comida.
     Os dias mudam de um aviso para outro, então monta dia por dia e depois reúne os lotes iguais. O servidor não precisa mudar: ele já
     sabe tirar da lista o que foi feito ("itens"). */
  function juntarLotes(pac, janela) {
    const J = janela || 45, nome = {}, lotes = new Map(); AVISOS_DEF.forEach(d => { nome[d.id] = d.id === "cama" ? "a cama" : d.n.toLowerCase(); });
    const comidaId = id => AVISOS_DEF.find(d => d.id === id && d.app === "dieta");
    const poe = (k, a, dw) => { const x = lotes.get(k); if (x) x.dias.push(dw); else lotes.set(k, Object.assign(a, { dias: [dw] })); };
    for (let dw = 0; dw < 7; dw++) {
      const l = pac.filter(a => a.dias.includes(dw)).sort((a, b) => a.m - b.m); let i = 0;
      while (i < l.length) {
        if (l[i].itens.length) { poe(l[i].id, Object.assign({}, l[i]), dw); i++; continue; }
        const g = [l[i]]; let j = i + 1; while (j < l.length && !l[j].itens.length && l[j].m - g[0].m <= J && g.length < 6) g.push(l[j++]);
        i = j;
        if (g.length === 1) { poe(g[0].id, Object.assign({}, g[0]), dw); continue; }
        const pr = g.filter(a => !comidaId(a.id)), ch = pr[0] || g[g.length - 1], ns = g.map(a => nome[a.id]), ids = g.map(a => a.id).join("-");
        const tit = ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1];
        poe(ch.m + ids, { id: ("l-" + ids).slice(0, 40), m: ch.m, tit: tit.charAt(0).toUpperCase() + tit.slice(1), txts: ["Um de cada vez.", "Começa pelo mais fácil."], itens: g.map((a, k) => [a.id, ns[k]]), url: ch.url }, dw);
      }
    }
    return [...lotes.values()].sort((a, b) => a.m - b.m);
  }

  /* ---------- hábitos preenchidos pelos apps (25/12/2026) ----------
     Estudo, treino e inglês feitos nos apps marcam o hábito sozinhos, hoje e ontem. h.au = { dia: valor que entrou sozinho }.
     O que o dono escreveu à mão nunca muda; se ele apagar uma marca automática, ela não volta. */
  function feitoNosApps(D, d) {
    const o = {}, obj = x => (x && typeof x === "object" ? x : {});
    const ses = obj(obj(D.treino).sessions); if (Object.keys(ses).some(k => { const s = obj(ses[k]); return (s.status === "completa" || s.status === "parcial") && (okDate(s.d) ? s.d : num(s.u) && s.u > 0 ? iso(new Date(s.u)) : "") === d; })) o.treino = 1;
    const ing = obj(obj(obj(D.ingles).days)[d]), im = Math.round((num(ing.app) ? ing.app : 0) / 60 + (num(ing.duo) ? ing.duo : 0) + (num(ing.gem) ? ing.gem : 0)); if (ing.done || im >= 10) o.ingles = Math.max(1, im);
    const h = obj(obj(D.trilha).hoje); if (h.d === d && Array.isArray(h.b)) { const m = Math.round(h.b.reduce((a, x) => a + (Array.isArray(x) && num(x[0]) && num(x[1]) ? Math.max(0, x[1] - x[0]) : 0), 0) / 6e4); if (m >= 1) o.estudo = m; }
    return o;
  }
  /* achar(id) devolve o hábito daquele aviso (AtlasAvisos.habitoDe); muda os hábitos e devolve quantas marcas entraram */
  function preencherHabitos(D, t, achar) {
    let n = 0;
    [t, addD(t, -1)].forEach(d => { const f = feitoNosApps(D, d); Object.keys(f).forEach(id => {
      const h = achar(id); if (!h || h.arch || (h.created && d < h.created) || (h.type === "num" && (h.tmode === "max" || !/^min/i.test(h.unit)))) return;
      const v = h.type === "num" ? f[id] : 1, tem = h.log[d], ja = (h.au || {})[d];
      if (tem === undefined ? ja !== undefined : !(ja !== undefined && tem === ja && v > tem)) return;
      h.log[d] = v; h.au = Object.assign({}, h.au, { [d]: v }); Object.keys(h.au).sort().slice(0, -14).forEach(k => delete h.au[k]); n++;
    }); });
    return n;
  }

  /* ---------- sono (25/12/2026) ----------
     Dois toques: "Vou dormir" e "Acordei". Cada noite: { id: "s-" + dia em que ela começou, de (ms), ate (ms; 0 = ainda dormindo), u (ms) }.
     A noite vai de meio-dia a meio-dia, então dormir à 0h30 ainda é a noite do dia anterior. */
  const H = 36e5, noiteDe = ms => iso(new Date(ms - 12 * H));
  function cleanSono(x) {
    if (!x || typeof x !== "object" || !/^s-\d{4}-\d{2}-\d{2}$/.test(x.id) || !msOk(x.de)) return null;
    const o = { id: x.id, de: x.de, ate: msOk(x.ate) && x.ate > x.de && x.ate - x.de <= 24 * H ? x.ate : 0, u: num(x.u) ? x.u : 0 };
    if (x.no === true) o.no = true; // desfeita: fica anotada, para não voltar do outro aparelho
    return o;
  }
  function juntaSono(a, b) {
    const m = new Map(); (a || []).concat(b || []).forEach(x => { const y = m.get(x.id); if (!y || (x.u || 0) > (y.u || 0)) m.set(x.id, x); });
    return [...m.values()].sort((x, y) => (x.id < y.id ? -1 : 1)).slice(-4000).map(x => Object.assign({}, x));
  }
  const poeSono = (l, x) => juntaSono((l || []).filter(y => y.id !== x.id), [x]);
  /* noite aberta há menos de 16 h */
  const dormindo = (l, agora) => (l || []).filter(x => !x.no && !x.ate && x.de <= agora && agora - x.de < 16 * H).sort((a, b) => b.de - a.de)[0] || null;
  const deitar = (l, agora) => poeSono(l, { id: "s-" + noiteDe(agora), de: agora, ate: 0, u: agora });
  function acordar(l, agora) { const x = dormindo(l, agora); return x ? poeSono(l, Object.assign({}, x, { ate: agora, u: agora })) : l || []; }
  function desfazSono(l, agora) { const x = dormindo(l, agora); return x ? poeSono(l, Object.assign({}, x, { no: true, u: agora })) : l || []; }
  /* noite escrita à mão: dia em que ela terminou (d), hora que dormiu e hora que acordou */
  function noiteManual(d, de, ate, agora) {
    if (!okDate(d) || !okHM(de) || !okHM(ate)) return null;
    const base = parseD(d), fim = new Date(base), ini = new Date(base); fim.setHours(+ate.slice(0, 2), +ate.slice(3, 5)); ini.setHours(+de.slice(0, 2), +de.slice(3, 5));
    if (ini >= fim) ini.setDate(ini.getDate() - 1);
    return cleanSono({ id: "s-" + addD(d, -1), de: ini.getTime(), ate: fim.getTime(), u: agora });
  }
  /* últimas 7 noites completas: horas em média, hora de acordar em média (min do dia) e quanto ela varia (min, para mais ou para menos) */
  function resumoSono(l, t) {
    const de = addD(t || hoje(), -7), ns = (l || []).filter(x => !x.no && x.ate && x.id.slice(2) >= de).sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, 7);
    if (!ns.length) return { n: 0, noites: [] };
    const hs = ns.map(x => (x.ate - x.de) / H), ac = ns.map(x => { const d = new Date(x.ate); return d.getHours() * 60 + d.getMinutes(); }), md = media(ac);
    return { n: ns.length, noites: ns, horas: media(hs), acorda: Math.round(md), varia: Math.round(media(ac.map(x => Math.abs(x - md)))), ultima: ns[0] };
  }
  const horasTxt = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + "h" + (m % 60 ? pad(m % 60) : ""); };

  /* ---------- ação da hora (Início, 25/12/2026) ----------
     Escolhe uma coisa só, pelos horários dos avisos do dono, pelo que já foi feito hoje (feitos = AtlasAvisos.feitos) e pela ordem das metas.
     peso cai 6 pontos por hora de atraso; "ate" = minutos depois dos quais já não se propõe (treinar tarde rouba sono). */
  const ACOES = {
    estudo: { p: 100, t: "Estudar para o ENEM", b: "Estudar agora", s: "Um conteúdo já move a trilha." },
    treino: { p: 80, t: "Treinar", b: "Abrir o treino", s: "O treino da vez já está montado.", ate: 100 },
    ingles: { p: 60, t: "Inglês", b: "Abrir o inglês", s: "Continua de onde você parou." },
    complementar: { p: 55, t: "Revisar e fazer questões", b: "Abrir a revisão", s: "Os cards de hoje cabem em 15 minutos.", h: "#revisao" },
    leitura: { p: 40, t: "Ler", b: "Anotar as folhas", s: "Dez folhas, sem tela." },
    cama: { p: 38, t: "Arrumar a cama", b: "Feito", s: "Dois minutos e o dia começa arrumado.", ate: 240 }
  };
  function acaoDaHora(o) {
    const agora = new Date(o.agora), dw = agora.getDay(), m = agora.getHours() * 60 + agora.getMinutes(), fe = new Set(o.feitos || []), av = cleanAvisos(o.avisos).l, l = [];
    av.forEach(a => {
      const d = AVISOS_DEF.find(x => x.id === a.id), com = d.app === "dieta", A = ACOES[a.id] || (com ? { p: 34, b: "Anotar", s: "Meio minuto.", ate: 180 } : null);
      if (!A || !a.on || fe.has(a.id)) return;
      const dias = a.id === "treino" && o.treino ? o.treino : a.dias, sab = dw === 6 && a.id === "estudo" && !a.dias.includes(6) && (av.find(x => x.id === "sabado") || {}).on;
      if (!dias.includes(dw) && !sab) return;
      const h = hm2m(sab ? av.find(x => x.id === "sabado").h : a.h), at = m - h;
      l.push({ id: a.id, h, hm: m2hm(h), app: d.app, hash: A.h || "", t: com ? "Anotar " + d.n.toLowerCase() : A.t, b: A.b, s: A.s, n: d.n, vale: at >= -30 && !(A.ate && at > A.ate), nota: A.p - Math.max(0, at) / 10 });
    });
    const agoraL = l.filter(x => x.vale).sort((a, b) => b.nota - a.nota), acao = agoraL[0] || null;
    return { acao, tambem: agoraL.slice(1, 3), depois: l.filter(x => x.h - m > 30).sort((a, b) => a.h - b.h).slice(0, 3) };
  }

  function clean(src) {
    const D = padrao();
    if (src && typeof src === "object" && src.dados && typeof src.dados === "object") src = src.dados;
    else if (src && typeof src === "object" && src.s && typeof src.s === "object" && !src.v) src = src.s;
    if (!src || typeof src !== "object" || (src.v !== 2 && src.v !== 3)) return D;
    const o = { v: 3 };
    o.nome = str(src.nome, 40);
    const ap = arr(src.apps, 200);
    o.apps = ap ? ap.map(a => Object.assign({}, a, { u: linkApp(a) })).filter(a => okLink(a.u)).map(a => ({ id: str(a.id, 20) || uid(), n: str(a.n, 40), u: str(a.u, 500), i: ICONES_APP.includes(a.i) ? a.i : "link", c: okHex(a.c) ? a.c : "#334155", k: a.k === "proj" || a.p === true ? "proj" : "app" })) : D.apps;
    const ts = arr(src.tasks, 20000); o.tasks = ts ? ts.map(t => ({ id: str(t.id, 20) || uid(), t: str(t.t, 140), l: ["inbox", "hoje", "depois"].includes(t.l) ? t.l : "inbox", a: AREAS.includes(t.a) ? t.a : "", done: t.done === true, doneAt: okDate(t.doneAt) ? t.doneAt : "", foco: t.foco === true })) : D.tasks;
    const ev = arr(src.events, 20000); o.events = ev ? ev.map(cleanEvent).filter(Boolean) : D.events;
    const gs = arr(src.goals, 2000); o.goals = gs ? gs.map(cleanGoal) : D.goals;
    const hb = arr(src.habits, 500); o.habits = hb ? hb.map(cleanHabit) : D.habits;
    const rv = Array.isArray(src.revisao) ? src.revisao.filter(r => Array.isArray(r) && typeof r[0] === "string" && typeof r[1] === "string" && r[0] && r[1].trim()).slice(0, 15).map(r => [r[0].slice(0, 20), r[1].trim().slice(0, 120)]) : null;
    o.revisao = rv && rv.length ? rv : D.revisao;
    o.review = { week: okDate(src.review && src.review.week) ? src.review.week : "", done: {} };
    if (src.review && src.review.done && typeof src.review.done === "object") o.revisao.forEach(r => { if (src.review.done[r[0]] === true) o.review.done[r[0]] = true; });
    o.evitar = strs(src.evitar, 12, 40) || D.evitar;
    const im = src.impulso && typeof src.impulso === "object" ? src.impulso : {};
    o.impulso = { nome: str(im.nome, 40).trim(), dicas: strs(im.dicas, 10, 120) || [], ajuda: str(im.ajuda, 300).trim() };
    o.restarts = Array.isArray(src.restarts) ? src.restarts.filter(okDate).slice(-5000) : [];
    o.mission = str(src.mission, 300);
    o.resets = Array.isArray(src.resets) ? src.resets.filter(okDate).slice(-5000) : [];
    o.refocos = Array.isArray(src.refocos) ? src.refocos.filter(okDate).slice(-5000) : [];
    const ct = arr(src.contagens, 200); o.contagens = ct ? ct.map(cleanContagem).filter(Boolean) : [];
    const dt = arr(src.destino, 50); o.destino = dt ? dt.map(cleanDestino).filter(Boolean) : [];
    const sm = arr(src.semanas, 500); o.semanas = sm ? juntaSemanas(sm.map(cleanSemana).filter(Boolean), []) : [];
    const so = arr(src.sono, 5000); o.sono = so ? juntaSono(so.map(cleanSono).filter(Boolean), []) : [];
    o.avisos = cleanAvisos(src.avisos);
    o.apagados = {};
    if (src.apagados && typeof src.apagados === "object") Object.keys(src.apagados).slice(-500).forEach(k => { if (num(src.apagados[k])) o.apagados[str(k, 20)] = src.apagados[k]; });
    /* app novo (Diário, 10/12/2026; Dieta, 20/12/2026) aparece uma vez para quem já tinha o ATLAS */
    o.oferecidos = (strs(src.oferecidos, 50, 20) || []).filter((x, i, a) => a.indexOf(x) === i);
    APPS_NOVOS.forEach(n => {
      if (o.oferecidos.includes(n.id)) return;
      if (!o.apps.some(a => a.id === n.id || a.u === n.u) && !o.apagados[n.id]) o.apps.push(Object.assign({}, n));
      o.oferecidos.push(n.id);
    });
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    return o;
  }

  /* ---------- agenda ---------- */
  function occurs(e, d) {
    if (d < e.d) return false; if (e.until && d > e.until) return false; if (e.skip.includes(d)) return false;
    const dw = parseD(d).getDay();
    switch (e.r) {
      case "none": return d === e.d;
      case "daily": return true;
      case "weekdays": return dw >= 1 && dw <= 5;
      case "weekly": return (e.days.length ? e.days : [parseD(e.d).getDay()]).includes(dw);
      case "monthly": return e.d.slice(8) === d.slice(8);
      case "yearly": return e.d.slice(5) === d.slice(5);
    }
    return false;
  }
  const eventosNoDia = (events, d) => events.filter(e => occurs(e, d)).sort((a, b) => ((a.h || "00:00") < (b.h || "00:00") ? -1 : (a.h === b.h ? 0 : 1)));
  /* próximo compromisso a partir de hoje t, às hm (o de hoje só conta se ainda não acabou) */
  function proximoEvento(events, t, hm) {
    for (let i = 0; i < 60; i++) { const d = addD(t, i); const ev = eventosNoDia(events, d).filter(e => i > 0 || !e.h || (e.e || e.h) >= hm); if (ev.length) return { e: ev[0], d }; }
    return null;
  }

  /* ---------- hábitos ---------- */
  function habStart(h, t) {
    let s = h.created || t || hoje(); const hk = Object.keys(h.hist).sort(); if (hk.length && hk[0] + "-01" < s) s = hk[0] + "-01";
    const lk = Object.keys(h.log).sort(); if (lk.length && lk[0] < s) s = lk[0]; return s;
  }
  /* 0..1, ou null para dia pulado */
  function dayVal(h, d) {
    const v = h.log[d];
    if (v === -1) return null;
    if (v !== undefined) {
      if (h.type === "num") return h.tmode === "max" ? (v <= h.target ? 1 : 0) : Math.min(1, v / h.target);
      return v > 0 ? 1 : 0;
    }
    if (h.imp && d < h.imp) { const ym = d.slice(0, 7), c = h.hist[ym]; if (c != null) { const per = h.type === "num" ? h.target : 1; return Math.min(1, c / (daysIn(ym) * per) / (h.fn / h.fp)); } }
    return 0;
  }
  const isDone = (h, d) => { const v = h.log[d]; if (v === undefined || v === -1) return false; return h.type === "num" ? (h.tmode === "max" ? v <= h.target : v >= h.target) : v > 0; };
  /* estabilidade dia a dia, do início do hábito até t (sobe quando faz, desce devagar quando falha) */
  function calcScores(h, t) {
    t = t || hoje();
    const mult = Math.pow(0.5, Math.sqrt(h.fn / h.fp) / 13); let s = 0, d = habStart(h, t); const out = {}, win = [];
    let guard = 0;
    while (d <= t && guard++ < 2000) {
      const v = dayVal(h, d); win.push(v == null ? 0 : v); if (win.length > h.fp) win.shift();
      if (v !== null) { const x = h.fp === 1 ? v : Math.min(1, win.reduce((a, b) => a + b, 0) / h.fn); s = s * mult + x * (1 - mult); }
      out[d] = s; d = addD(d, 1);
    }
    return out;
  }
  function scoreAt(sc, d) { if (sc[d] != null) return sc[d]; const ks = Object.keys(sc); if (!ks.length || d < ks[0]) return 0; return sc[ks[ks.length - 1]]; }
  function monthVal(h, ym) { let v = h.hist[ym] || 0; Object.keys(h.log).forEach(k => { if (k.slice(0, 7) === ym) { const x = h.log[k]; if (x > 0) v += h.type === "num" ? x : 1; } }); return v; }
  function totalVal(h) { let v = Object.values(h.hist).reduce((a, b) => a + b, 0); Object.values(h.log).forEach(x => { if (x > 0) v += h.type === "num" ? x : 1; }); return v; }
  /* as 4 maiores sequências; dia pulado não quebra a sequência */
  function streaks(h, t) {
    t = t || hoje();
    const out = []; let cur = null; let d = habStart(h, t); let g = 0;
    while (d <= t && g++ < 2000) {
      const v = h.log[d]; const ok = isDone(h, d) || (v === -1 && cur);
      if (ok) { if (!cur) cur = { s: d, e: d, n: 0 }; cur.e = d; if (v !== -1) cur.n++; } else if (cur) { out.push(cur); cur = null; }
      d = addD(d, 1);
    }
    if (cur) out.push(cur);
    return out.filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 4);
  }
  const freqTxt = h => (h.fp === 1 ? "Todo dia" : (h.fn === 1 ? "A cada " + h.fp + " dias" : (h.fp === 7 ? h.fn + " vezes por semana" : (h.fp === 30 ? h.fn + " vezes por mês" : h.fn + " vezes em " + h.fp + " dias"))));

  /* ---------- sincronização entre aparelhos ---------- */
  /* O que fazer ao encontrar o arquivo remoto.
     base: S.atualizado na última sincronização; shaVisto: versão do arquivo na última sincronização. */
  function decidirSync(o) {
    if (o.shaRemoto == null) return "enviar";
    const mudouAqui = o.localAtualizado > (o.base || 0);
    const mudouLa = o.shaRemoto !== o.shaVisto;
    if (mudouAqui && mudouLa) return "mesclar";
    if (mudouLa) return "baixar";
    if (mudouAqui) return "enviar";
    return "nada";
  }
  /* Junta dois estados: listas pelo id (o mais novo vence em conflito), registros dos hábitos dia a dia.
     Itens apagados em qualquer aparelho continuam apagados. */
  function juntarDatas(x, y) {
    const conta = l => { const m = {}; (Array.isArray(l) ? l : []).forEach(d => { m[d] = (m[d] || 0) + 1; }); return m; };
    const cx = conta(x), cy = conta(y), out = [];
    Object.keys(Object.assign({}, cx, cy)).sort().forEach(d => { for (let i = Math.max(cx[d] || 0, cy[d] || 0); i > 0; i--) out.push(d); });
    return out;
  }
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const apagados = Object.assign({}, velho.apagados, novo.apagados);
    const lista = (n, v) => { const m = new Map(); v.forEach(x => m.set(x.id, x)); n.forEach(x => m.set(x.id, x)); return [...m.values()].filter(x => !apagados[x.id]); };
    const o = JSON.parse(JSON.stringify(novo));
    ["apps", "tasks", "events", "goals", "contagens"].forEach(k => { o[k] = JSON.parse(JSON.stringify(lista(novo[k] || [], velho[k] || []))); });
    const hv = new Map((velho.habits || []).map(h => [h.id, h]));
    o.habits = lista(novo.habits || [], velho.habits || []).map(h => {
      const x = JSON.parse(JSON.stringify(h)), y = hv.get(h.id);
      if (y && (novo.habits || []).some(n => n.id === h.id)) {
        x.log = Object.assign({}, y.log, h.log); x.notes = Object.assign({}, y.notes, h.notes); x.hist = Object.assign({}, y.hist, h.hist); if (y.au || h.au) x.au = Object.assign({}, y.au, h.au);
      }
      return x;
    });
    /* Destino: pelo id; se os dois aparelhos mexeram no mesmo item, nada se perde (juntaDestino) */
    const dv = new Map((velho.destino || []).map(x => [x.id, x])), dn = new Map((novo.destino || []).map(x => [x.id, x]));
    o.destino = lista(novo.destino || [], velho.destino || []).map(x => (dn.has(x.id) && dv.has(x.id) ? juntaDestino(dn.get(x.id), dv.get(x.id)) : JSON.parse(JSON.stringify(x))));
    /* Reset, Refoco e recomeço: registros de datas dos dois aparelhos (no mesmo dia, vale a maior contagem) */
    ["restarts", "resets", "refocos"].forEach(k => { o[k] = juntarDatas(a[k], b[k]); });
    /* revisões de domingo: pela semana, vale a mais recente */
    o.semanas = juntaSemanas(a.semanas, b.semanas);
    o.sono = juntaSono(a.sono, b.sono);
    o.avisos = juntaAvisos(novo.avisos, velho.avisos);
    /* só uma principal: vale a do aparelho que mudou por último */
    const pNovo = (novo.contagens || []).find(c => c.p);
    if (pNovo) o.contagens.forEach(c => { if (c.id !== pNovo.id) c.p = false; });
    o.apagados = apagados;
    o.oferecidos = [...new Set((novo.oferecidos || []).concat(velho.oferecidos || []))];
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    return o;
  }

  /* o que chega do GitHub: vale o arquivo, mas o que uma versão antiga do ATLAS não conhece (sono, marcas automáticas, avisos em lote) continua */
  function daNuvem(local, src) {
    const o = clean(src), hv = new Map((local.habits || []).map(h => [h.id, h]));
    o.avisos = juntaAvisos(o.avisos, local.avisos); o.sono = juntaSono(o.sono, local.sono);
    o.habits.forEach(h => { const y = hv.get(h.id); if (y && y.au) h.au = Object.assign({}, y.au, h.au); });
    return o;
  }

  /* ---------- textos ---------- */
  /* "1 tarefa", "2 tarefas": escolhe singular ou plural pelo número. */
  const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);

  /* Agenda aberta de um dia para o outro: se o dia selecionado era o "hoje" de antes, passa para o novo hoje.
     Se a pessoa escolheu outro dia de propósito, ele fica. */
  const seguirHoje = (sel, hojeVisto, hojeAgora) => (sel === hojeVisto && hojeVisto !== hojeAgora ? hojeAgora : sel);

  const L = {
    plural, seguirHoje,
    pad, iso, parseD, addD, hoje, daysIn, hm2m, m2hm, weekKey, uid,
    AREAS, CATS, HCOL, ICONES_APP, REVISAO_PADRAO, EVITAR_PADRAO,
    okDate, okHM, okHex, okLink, linkInterno, linkTrilha, linkApp,
    newHabit, newEvent, padrao, clean, cleanHabit, cleanEvent,
    DIA_MS, CONQUISTAS, DEST_TIPOS, tipoDest, ganho, cleanDestino, tempoLimpo, melhorTempo, conquistas, proximoMarco, recair, quedasEm, juntaDestino, criarPin, conferePin, okPin, pinValido, pinLiberado, PIN_ESPERA,
    LISTAS, ARTES, IND_TIPOS, IND_NOMES, FONTES_AREA, DISCIPLINAS, cleanGoal, cleanSub, cleanInd, lerResumo, nomeFonte, valorInd, progSub, progMeta, diasAte, modeloSub, CORTES_ECONOMIA, RED_NOTA, corteEconomia, sugerirEconomia, aplicarSugestao, distanciaCorte,
    occurs, eventosNoDia, proximoEvento,
    habStart, dayVal, isDone, calcScores, scoreAt, monthVal, totalVal, streaks, freqTxt,
    AVISOS_DEF, avisosPadrao, cleanAvisos, juntaAvisos, trocaAvisos, diasTxt, pacoteAvisos, juntarLotes, PESOS_ECONOMIA, mediaPesos, feitoNosApps, preencherHabitos, cleanSono, juntaSono, dormindo, deitar, acordar, desfazSono, noiteManual, resumoSono, horasTxt, ACOES, acaoDaHora, daNuvem,
    decidirSync, mesclar, juntarDatas,
    cleanContagem, faltaPara, ordemContagens, caminhoContagem,
    andarDia, alvoSemana, placarSemana, semanasAntes, semanaParaRevisar, cleanSemana, juntaSemanas, ajusteAtual
  };
  if (typeof module !== "undefined" && module.exports) module.exports = L; else raiz.HubLogica = L;
})(typeof window !== "undefined" ? window : this);
