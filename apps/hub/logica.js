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
  const ICONES_APP = ["link", "wallet", "book", "dumbbell", "spark", "shield", "scissors", "glass", "globe", "car", "coin", "owl", "glove", "scroll", "grid"];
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
      ],
      tasks: [], events: [], goals: [], habits: [],
      review: { week: "", done: {} },
      revisao: REVISAO_PADRAO.map(r => r.slice()),
      evitar: EVITAR_PADRAO.slice(),
      impulso: { nome: "", dicas: [], ajuda: "" },
      restarts: [], mission: "", resets: [], refocos: [],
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
    if (h.log && typeof h.log === "object") Object.keys(h.log).filter(okDate).slice(-1500).forEach(k => { const v = h.log[k]; if (v === true) o.log[k] = 1; else if (num(v)) o.log[k] = v; });
    if (h.notes && typeof h.notes === "object") Object.keys(h.notes).filter(okDate).slice(-1000).forEach(k => { const v = str(h.notes[k], 300); if (v) o.notes[k] = v; });
    if (h.hist && typeof h.hist === "object") Object.keys(h.hist).filter(k => /^\d{4}-\d{2}$/.test(k)).forEach(k => { if (num(h.hist[k]) && h.hist[k] >= 0) o.hist[k] = h.hist[k]; });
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
  /* Aceita o estado salvo (v3), o do artefato antigo (v2) e o arquivo exportado ({tipo, dados} ou {s}). */
  function clean(src) {
    const D = padrao();
    if (src && typeof src === "object" && src.dados && typeof src.dados === "object") src = src.dados;
    else if (src && typeof src === "object" && src.s && typeof src.s === "object" && !src.v) src = src.s;
    if (!src || typeof src !== "object" || (src.v !== 2 && src.v !== 3)) return D;
    const o = { v: 3 };
    o.nome = str(src.nome, 40);
    const ap = arr(src.apps, 40);
    o.apps = ap ? ap.map(a => Object.assign({}, a, { u: linkApp(a) })).filter(a => okLink(a.u)).map(a => ({ id: str(a.id, 20) || uid(), n: str(a.n, 40), u: str(a.u, 500), i: ICONES_APP.includes(a.i) ? a.i : "link", c: okHex(a.c) ? a.c : "#334155", k: a.k === "proj" || a.p === true ? "proj" : "app" })) : D.apps;
    const ts = arr(src.tasks, 500); o.tasks = ts ? ts.map(t => ({ id: str(t.id, 20) || uid(), t: str(t.t, 140), l: ["inbox", "hoje", "depois"].includes(t.l) ? t.l : "inbox", a: AREAS.includes(t.a) ? t.a : "", done: t.done === true, doneAt: okDate(t.doneAt) ? t.doneAt : "", foco: t.foco === true })) : D.tasks;
    const ev = arr(src.events, 500); o.events = ev ? ev.map(cleanEvent).filter(Boolean) : D.events;
    const gs = arr(src.goals, 60); o.goals = gs ? gs.map(g => ({ id: str(g.id, 20) || uid(), t: str(g.t, 120), why: str(g.why, 300), hz: ["mes", "ano", "sonho"].includes(g.hz) ? g.hz : "ano", a: AREAS.includes(g.a) ? g.a : "", steps: (arr(g.steps, 40) || []).map(s => ({ id: str(s.id, 20) || uid(), t: str(s.t, 120), done: s.done === true })) })) : D.goals;
    const hb = arr(src.habits, 40); o.habits = hb ? hb.map(cleanHabit) : D.habits;
    const rv = Array.isArray(src.revisao) ? src.revisao.filter(r => Array.isArray(r) && typeof r[0] === "string" && typeof r[1] === "string" && r[0] && r[1].trim()).slice(0, 15).map(r => [r[0].slice(0, 20), r[1].trim().slice(0, 120)]) : null;
    o.revisao = rv && rv.length ? rv : D.revisao;
    o.review = { week: okDate(src.review && src.review.week) ? src.review.week : "", done: {} };
    if (src.review && src.review.done && typeof src.review.done === "object") o.revisao.forEach(r => { if (src.review.done[r[0]] === true) o.review.done[r[0]] = true; });
    o.evitar = strs(src.evitar, 12, 40) || D.evitar;
    const im = src.impulso && typeof src.impulso === "object" ? src.impulso : {};
    o.impulso = { nome: str(im.nome, 40).trim(), dicas: strs(im.dicas, 10, 120) || [], ajuda: str(im.ajuda, 300).trim() };
    o.restarts = Array.isArray(src.restarts) ? src.restarts.filter(okDate).slice(-200) : [];
    o.mission = str(src.mission, 300);
    o.resets = Array.isArray(src.resets) ? src.resets.filter(okDate).slice(-500) : [];
    o.refocos = Array.isArray(src.refocos) ? src.refocos.filter(okDate).slice(-500) : [];
    o.apagados = {};
    if (src.apagados && typeof src.apagados === "object") Object.keys(src.apagados).slice(-500).forEach(k => { if (num(src.apagados[k])) o.apagados[str(k, 20)] = src.apagados[k]; });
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
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const apagados = Object.assign({}, velho.apagados, novo.apagados);
    const lista = (n, v) => { const m = new Map(); v.forEach(x => m.set(x.id, x)); n.forEach(x => m.set(x.id, x)); return [...m.values()].filter(x => !apagados[x.id]); };
    const o = JSON.parse(JSON.stringify(novo));
    ["apps", "tasks", "events", "goals"].forEach(k => { o[k] = JSON.parse(JSON.stringify(lista(novo[k] || [], velho[k] || []))); });
    const hv = new Map((velho.habits || []).map(h => [h.id, h]));
    o.habits = lista(novo.habits || [], velho.habits || []).map(h => {
      const x = JSON.parse(JSON.stringify(h)), y = hv.get(h.id);
      if (y && (novo.habits || []).some(n => n.id === h.id)) {
        x.log = Object.assign({}, y.log, h.log); x.notes = Object.assign({}, y.notes, h.notes); x.hist = Object.assign({}, y.hist, h.hist);
      }
      return x;
    });
    o.apagados = apagados;
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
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
    occurs, eventosNoDia, proximoEvento,
    habStart, dayVal, isDone, calcScores, scoreAt, monthVal, totalVal, streaks, freqTxt,
    decidirSync, mesclar
  };
  if (typeof module !== "undefined" && module.exports) module.exports = L; else raiz.HubLogica = L;
})(typeof window !== "undefined" ? window : this);
