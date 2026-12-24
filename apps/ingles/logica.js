/* Lógica da Trilha de Inglês, separada da interface.
   Funciona no navegador (window.InglesLogica) e no Node (require), para os testes com node --test.
   Nada aqui mexe na tela nem no localStorage. */
(function (raiz) {
  "use strict";

  /* ---------- datas ---------- */
  const pad = n => String(n).padStart(2, "0");
  const dk = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const addDays = (k, n) => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return dk(d); };
  const okData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;

  /* ---------- nível ---------- */
  /* nível de gramática pelo número de unidades concluídas ou dispensadas (de 50) */
  const nivel = n => (n < 8 ? "A1" : n < 16 ? "A2" : n < 28 ? "B1" : n < 38 ? "B2" : n < 46 ? "C1" : "C1+");
  const nivelLeitura = n => (n < 9 ? "A2" : n < 20 ? "B1" : "B2");

  /* ---------- resposta e revisão espaçada ----------
     Errou: volta amanhã. Acertou com dúvida, chute ou dica: volta (acerto frágil).
     Acertou com certeza numa revisão: sobe de caixa (1, 3, 7, 14 dias) e sai da fila depois da 4ª. */
  function registrarResposta(S, r, hoje) {
    const sure = r.conf === "c" && !r.hint;
    if (r.tag !== "pre" && S.cal[r.conf] && !r.hint) { S.cal[r.conf].n++; if (r.ok) S.cal[r.conf].ok++; }
    if (!r.qid) return;
    const s = S.qs[r.qid] || (S.qs[r.qid] = { ok: 0, n: 0 }); s.n++; if (r.ok) s.ok++; s.last = hoje; s.lc = r.conf;
    if (r.ok && !sure) s.fr = (s.fr || 0) + 1;
    if (!r.ok && r.conf === "c") s.cw = (s.cw || 0) + 1;
    if (r.tag === "pl") return;
    const rv = S.review.find(x => x.q === r.qid);
    if (!r.ok) { if (rv) { rv.box = 0; rv.due = addDays(hoje, 1); rv.cw = r.conf === "c"; } else S.review.push({ q: r.qid, box: 0, due: addDays(hoje, 1), cw: r.conf === "c" }); }
    else if (!sure) { if (!rv) S.review.push({ q: r.qid, box: 0, due: addDays(hoje, 2), fr: true }); else rv.due = addDays(hoje, 1); }
    else if (rv && ["rev", "bank"].includes(r.tag)) { rv.box++; if (rv.box > 3) S.review = S.review.filter(x => x !== rv); else rv.due = addDays(hoje, [1, 3, 7, 14][rv.box]); }
  }
  const pendentes = (S, hoje) => S.review.filter(r => r.due <= hoje);

  /* ---------- texto de leitura colado de volta da IA ----------
     Aceita a resposta com ou sem ```json, com texto antes ou depois. Devolve o texto pronto ou null. */
  function lerTextoGerado(txt, th, lv, agora) {
    if (typeof txt !== "string") return null;
    const i = txt.indexOf("{"), j = txt.lastIndexOf("}"); if (i < 0 || j <= i) return null;
    let r; try { r = JSON.parse(txt.slice(i, j + 1)); } catch (e) { return null; }
    const ok = r && typeof r.t === "string" && Array.isArray(r.p) && r.p.length && Array.isArray(r.g) && Array.isArray(r.q) && r.q.length &&
      r.q.every(q => Array.isArray(q) && Array.isArray(q[1]) && q[1].length >= 2 && Number.isInteger(q[2]) && q[2] >= 0 && q[2] < q[1].length);
    if (!ok) return null;
    return {
      id: "g" + (agora || Date.now()), th, lv, t: String(r.t).slice(0, 120), p: r.p.slice(0, 5).map(x => String(x).slice(0, 2000)),
      g: r.g.filter(x => Array.isArray(x)).slice(0, 10).map(x => [String(x[0]).slice(0, 80), String(x[1] || "").slice(0, 120)]),
      q: r.q.slice(0, 5).map(q => [String(q[0]).slice(0, 300), q[1].slice(0, 5).map(x => String(x).slice(0, 200)), q[2], String(q[3] || "").slice(0, 400), String(q[4] || "").slice(0, 300)]), ai: true
    };
  }

  /* ---------- dados ---------- */
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const arr = x => (Array.isArray(x) ? x : []);
  const num = x => typeof x === "number" && isFinite(x);
  const padrao = () => ({ v: 2, updated: 0, atualizado: 0, placement: null, units: {}, qs: {}, review: [], texts: {}, gen: [], evals: [], days: {}, cal: { c: { ok: 0, n: 0 }, d: { ok: 0, n: 0 }, g: { ok: 0, n: 0 } }, ust: {}, curso: cursoPadrao() });
  const limparDia = d => ({ app: num(d.app) ? Math.max(0, Math.min(86400, d.app)) : 0, duo: num(d.duo) ? Math.max(0, Math.min(600, d.duo)) : 0, gem: num(d.gem) ? Math.max(0, Math.min(600, d.gem)) : 0, done: !!d.done, kind: typeof d.kind === "string" ? d.kind.slice(0, 20) : undefined });
  /* Valida um estado (do aparelho, de arquivo, do backup antigo copiado do artefato ou da sincronização). */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-ingles" && src.dados) src = src.dados;
    o.updated = num(src.updated) ? src.updated : 0;
    o.atualizado = num(src.atualizado) ? src.atualizado : o.updated;
    o.placement = src.placement && typeof src.placement === "object" ? src.placement : null;
    o.units = obj(src.units); o.ust = obj(src.ust); o.texts = obj(src.texts);
    Object.keys(obj(src.qs)).slice(0, 2000).forEach(k => { const s = src.qs[k]; if (s && num(s.n) && num(s.ok)) o.qs[k] = s; });
    o.review = arr(src.review).filter(r => r && typeof r.q === "string" && okData(r.due)).slice(0, 3000);
    o.gen = arr(src.gen).filter(t => t && typeof t.id === "string" && Array.isArray(t.p) && Array.isArray(t.q)).slice(-12);
    o.evals = arr(src.evals).filter(e => e && okData(e.d)).slice(-60);
    Object.keys(obj(src.days)).filter(okData).sort().slice(-5000)   /* eram 150 dias: o histórico mais antigo sumia (bug de 07/12/2026) */
      .forEach(k => { o.days[k] = limparDia(obj(src.days[k])); if (o.days[k].kind === undefined) delete o.days[k].kind; });
    ["c", "d", "g"].forEach(k => { const c = obj(obj(src.cal)[k]); o.cal[k] = { ok: num(c.ok) ? c.ok : 0, n: num(c.n) ? c.n : 0 }; });
    o.curso = limparCurso(src.curso);
    return o;
  }
  /* Junta dois aparelhos sem perder estudo: dias somam pelo maior valor, questões pelo histórico maior,
     textos gerados e avaliações se juntam; o resto vem do estado mais recente. */
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const o = JSON.parse(JSON.stringify(novo));
    ["units", "ust", "texts"].forEach(k => { o[k] = Object.assign({}, JSON.parse(JSON.stringify(velho[k] || {})), o[k]); });
    Object.keys(velho.qs || {}).forEach(k => { const v = velho.qs[k], n = o.qs[k]; if (!n || (v.n || 0) > (n.n || 0)) o.qs[k] = JSON.parse(JSON.stringify(v)); });
    Object.keys(velho.days || {}).forEach(k => {
      const v = velho.days[k], n = o.days[k];
      if (!n) { o.days[k] = Object.assign({}, v); return; }
      o.days[k] = { app: Math.max(v.app || 0, n.app || 0), duo: Math.max(v.duo || 0, n.duo || 0), gem: Math.max(v.gem || 0, n.gem || 0), done: !!(v.done || n.done) };
      const kind = n.kind || v.kind; if (kind) o.days[k].kind = kind;
    });
    const ids = new Set((o.gen || []).map(t => t.id));
    o.gen = (velho.gen || []).filter(t => !ids.has(t.id)).concat(o.gen || []).sort((x, y) => (x.id > y.id ? 1 : -1)).slice(-12);
    const ev = new Map(); (velho.evals || []).concat(o.evals || []).forEach(e => ev.set(e.d + "|" + e.ok + "|" + e.n, e));
    o.evals = [...ev.values()].sort((x, y) => (x.d > y.d ? 1 : -1)).slice(-60);
    const tot = c => ["c", "d", "g"].reduce((s, k) => s + ((c || {})[k] || {}).n || 0, 0);
    if (tot(velho.cal) > tot(o.cal)) o.cal = JSON.parse(JSON.stringify(velho.cal));
    if (!o.placement && velho.placement) o.placement = JSON.parse(JSON.stringify(velho.placement));
    o.curso = mesclarCurso(a.curso, b.curso);
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0); o.updated = Math.max(a.updated || 0, b.updated || 0);
    return o;
  }

  /* ---------- Plano de 6 meses (aulas em curso.js, desde 24/12/2026) ----------
     S.curso = { aulas: { id: reg }, rev: { "aula.passo": { box, due, em } } }
     reg = { i (passo atual), rv (itens de revisão sorteados no começo), r (respostas por chave), seg, em (última mudança),
             fim (data em que concluiu pela 1ª vez), aberta (há uma volta em andamento), res [{ d, ok, n, ar }] (um resultado por volta) }
     A chave de um passo é a posição dele na aula ("3"); a de revisão é "v" + posição na lista rv. */
  const cursoPadrao = () => ({ aulas: {}, rev: {} });
  const CONTA = ["q", "f", "dit"];
  function limparCurso(src) {
    const o = cursoPadrao(), s = obj(src);
    Object.keys(obj(s.aulas)).slice(0, 2000).forEach(id => {
      const a = s.aulas[id]; if (!a || typeof a !== "object" || Array.isArray(a)) return;
      const n = Object.assign({}, a, {
        i: num(a.i) ? Math.max(0, Math.floor(a.i)) : 0, rv: arr(a.rv).filter(x => typeof x === "string"), r: {}, seg: num(a.seg) ? Math.max(0, a.seg) : 0,
        em: num(a.em) ? a.em : 0, fim: okData(a.fim) ? a.fim : null, aberta: !!a.aberta, res: arr(a.res).filter(x => x && okData(x.d) && num(x.ok) && num(x.n))
      });
      Object.keys(obj(a.r)).forEach(k => { const v = a.r[k]; if (v && typeof v === "object" && !Array.isArray(v)) n.r[k] = v; });
      o.aulas[id] = n;
    });
    Object.keys(obj(s.rev)).slice(0, 5000).forEach(k => { const v = s.rev[k]; if (v && okData(v.due)) o.rev[k] = Object.assign({}, v, { box: num(v.box) ? v.box : 0, em: num(v.em) ? v.em : 0 }); });
    return o;
  }
  /* Dois aparelhos: vale a volta mexida por último em cada aula, sem perder a conclusão nem os resultados; a fala escrita num teste também fica. */
  function mesclarCurso(a, b) {
    a = limparCurso(a); b = limparCurso(b); const o = cursoPadrao();
    new Set(Object.keys(a.aulas).concat(Object.keys(b.aulas))).forEach(id => {
      const x = a.aulas[id], y = b.aulas[id]; if (!x || !y) { o.aulas[id] = x || y; return; }
      const novo = y.em > x.em ? y : x, velho = novo === y ? x : y, res = new Map();
      velho.res.concat(novo.res).forEach(r => res.set(r.d + "|" + (r.em || 0) + "|" + r.ok + "|" + r.n, r));
      /* a mesma volta aberta nos dois: junta as respostas e fica com a mais adiantada (as chaves "v" são da lista de revisão dela) */
      let volta = {};
      if (x.aberta && y.aberta && x.res.length === y.res.length) {
        const fr = velho.i > novo.i ? velho : novo, tr = fr === novo ? velho : novo, r = {};
        Object.keys(tr.r).forEach(k => { if (k[0] !== "v" || JSON.stringify(tr.rv) === JSON.stringify(fr.rv)) r[k] = tr.r[k]; });
        volta = { i: fr.i, rv: fr.rv, r: Object.assign(r, fr.r), seg: Math.max(x.seg, y.seg) };
      }
      o.aulas[id] = Object.assign({}, novo, volta, { fim: [x.fim, y.fim].filter(Boolean).sort()[0] || null, res: [...res.values()].sort((p, q) => (p.d === q.d ? (p.em || 0) - (q.em || 0) : p.d > q.d ? 1 : -1)) });
    });
    new Set(Object.keys(a.rev).concat(Object.keys(b.rev))).forEach(k => { const x = a.rev[k], y = b.rev[k]; o.rev[k] = !x || (y && y.em > x.em) ? y : x; });
    return o;
  }
  const passoRev = (C, k) => { const j = k.lastIndexOf("."), a = C.aula(k.slice(0, j)), p = a && a.passos[+k.slice(j + 1)]; return p && ["f", "dit"].includes(p.k) ? p : p && p.k === "q" && !p.tx && !p.ou ? p : null; };
  /* itens de revisão vencidos que ainda existem no conteúdo */
  const revCurso = (C, cur, hoje) => Object.keys(cur.rev).filter(k => cur.rev[k].due <= hoje && passoRev(C, k)).sort((x, y) => (cur.rev[x].due > cur.rev[y].due ? 1 : -1));
  /* abre a aula: continua a volta em andamento ou começa uma nova (com até 3 revisões na frente; teste não tem revisão) */
  function abrirAula(C, cur, id, hoje, agora) {
    const a = C.aula(id); if (!a) return null;
    const reg = cur.aulas[id] || (cur.aulas[id] = { i: 0, rv: [], r: {}, seg: 0, em: 0, fim: null, aberta: false, res: [] });
    if (!reg.aberta) { reg.i = 0; reg.r = {}; reg.seg = 0; reg.aberta = true; reg.em = agora; reg.rv = a.tipo === "teste" ? [] : revCurso(C, cur, hoje).filter(k => !k.startsWith(id + ".")).slice(0, 3); }
    return reg;
  }
  /* passos da volta: [{ ch, p, rev (chave da revisão ou "") }] */
  function passosAula(C, id, reg) {
    const a = C.aula(id); if (!a) return [];
    return (reg.rv || []).map((k, i) => ({ ch: "v" + i, p: passoRev(C, k), rev: k })).filter(x => x.p).concat(a.passos.map((p, i) => ({ ch: String(i), p, rev: "" })));
  }
  const normFrase = s => String(s || "").toLowerCase().replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
  const fraseCerta = (p, txt) => p.en.some(e => normFrase(e) === normFrase(txt));
  /* guarda a resposta de um passo. Erro entra na revisão (amanhã); acerto numa revisão sobe de caixa: 3, 7 e 14 dias, e sai. */
  function responderAula(cur, id, item, resp, hoje, agora) {
    const reg = cur.aulas[id]; if (!reg) return;
    reg.r[item.ch] = resp; reg.em = agora;
    if (!CONTA.includes(item.p.k)) return;
    const k = item.rev || id + "." + item.ch, rv = cur.rev[k];
    if (!resp.ok) { if (!item.p.tx && !item.p.ou) cur.rev[k] = { box: 0, due: addDays(hoje, 1), em: agora }; }
    else if (item.rev && rv) { const box = rv.box + 1; cur.rev[k] = box > 3 ? { box, due: "9999-12-31", em: agora } : { box, due: addDays(hoje, [1, 3, 7, 14][box]), em: agora }; }
  }
  /* placar da volta por área: frases, ouvir e ler. Pular o áudio (sem som) deixa a área com n = 0. */
  function placarAula(C, id, reg) {
    const ar = { frases: [0, 0], ouvir: [0, 0], ler: [0, 0] }; let ok = 0, n = 0;
    passosAula(C, id, reg).forEach(x => {
      if (x.rev || !CONTA.includes(x.p.k)) return; const v = reg.r[x.ch]; if (!v || v.pulou) return;
      const k = x.p.ou || x.p.k === "dit" ? "ouvir" : x.p.tx ? "ler" : "frases"; ar[k][1]++; n++; if (v.ok) { ar[k][0]++; ok++; }
    });
    return { ok, n, ar };
  }
  function concluirAula(C, cur, id, hoje, agora) {
    const reg = cur.aulas[id]; if (!reg || !reg.aberta) return null;
    const pl = placarAula(C, id, reg), r = { d: hoje, em: agora, ok: pl.ok, n: pl.n, ar: pl.ar, seg: reg.seg, r: JSON.parse(JSON.stringify(reg.r)), rv: reg.rv.slice() };   // r: o que a pessoa escreveu e marcou nesta volta não some ao refazer
    const fl = passosAula(C, id, reg).filter(x => x.p.k === "fala").map(x => reg.r[x.ch]).pop();
    if (fl) r.fala = { seg: fl.seg || 0, trav: num(fl.trav) ? fl.trav : null, txt: fl.txt || "", pal: contarPalavras(fl.txt) };
    reg.res.push(r); reg.aberta = false; reg.em = agora; if (!reg.fim) reg.fim = hoje;
    return r;
  }
  const contarPalavras = t => (String(t || "").match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ]+)*/g) || []).length;
  /* próxima aula: a que está aberta (a mexida por último), senão a primeira ainda não concluída, na ordem */
  function proximaAula(C, cur) {
    const ab = C.AULAS.filter(a => (cur.aulas[a.id] || {}).aberta && !cur.aulas[a.id].fim).sort((x, y) => cur.aulas[y.id].em - cur.aulas[x.id].em)[0];
    return ab || C.AULAS.find(a => !(cur.aulas[a.id] || {}).fim) || null;
  }
  /* média das áreas feitas, em %, e a regra combinada: 80 avança, 60 a 79 avança revendo, menos de 60 repete */
  function decisaoTeste(res) {
    const m = {}; Object.keys(res.ar || {}).forEach(k => { const x = res.ar[k]; if (x[1]) m[k] = x[0] / x[1]; });
    const ks = Object.keys(m); if (!ks.length) return { pct: null, tipo: "", fraca: "" };
    const pct = Math.round(ks.reduce((s, k) => s + m[k], 0) / ks.length * 100), fraca = ks.slice().sort((a, b) => m[a] - m[b])[0];
    return { pct, tipo: pct >= 80 ? "avanca" : pct >= 60 ? "avanca-revendo" : "repete", fraca };
  }

  /* ---------- cartão para compartilhar (dia e semana) ----------
     Minutos de cada dia: trilha (segundos → min) + Duolingo + Gemini; meta de 30 min. extra: {nivel, sessao (nome da sessão feita)}. */
  const DIA_CURTO = ["D", "S", "T", "Q", "Q", "S", "S"];
  const minDia = d => (d ? Math.round((d.app || 0) / 60) + (d.duo || 0) + (d.gem || 0) : 0);
  const isoDe = s => { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const somaDia = (s, n) => { const d = isoDe(s); d.setDate(d.getDate() + n); return dk(d); };
  function diasSeguidos(days, hoje) {
    const ativo = k => { const d = days[k]; return !!d && (d.done || minDia(d) > 0); };
    let k = ativo(hoje) ? hoje : somaDia(hoje, -1), n = 0;
    while (ativo(k) && n < 400) { n++; k = somaDia(k, -1); }
    return n;
  }
  function resumoCartao(S, hoje, periodo, extra) {
    extra = extra || {}; const days = S.days || {}, dt = isoDe(hoje);
    const seg = somaDia(hoje, -((dt.getDay() + 6) % 7)), semana = [0, 1, 2, 3, 4, 5, 6].map(i => somaDia(seg, i));
    const mins = semana.map(k => minDia(days[k])), seq = diasSeguidos(days, hoje), nivel = extra.nivel || "–";
    const barras = { r: semana.map(k => DIA_CURTO[isoDe(k).getDay()]), v: mins, meta: 30, marca: semana.indexOf(hoje), titulo: "Minutos na semana" };
    const longa = d => { const t = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
    if (periodo === "semana") {
      const tot = mins.reduce((a, x) => a + x, 0), ativos = mins.filter(x => x > 0).length, feitas = semana.filter(k => days[k] && days[k].done).length;
      const dm = d => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }), a = isoDe(semana[0]), b = isoDe(semana[6]);
      return { kicker: "ATLAS · Inglês", titulo: "Minha semana", sub: a.getMonth() === b.getMonth() ? a.getDate() + " a " + dm(b) : dm(a) + " a " + dm(b),
        destaque: { v: String(tot), u: "min na semana" },
        stats: [{ k: "Sessões", v: String(feitas) }, { k: "Dias ativos", v: ativos + "/7" }, { k: "Média por dia", v: Math.round(tot / 7) + " min" }, { k: "Nível", v: nivel }],
        selos: [feitas >= 6 ? "Semana completa" : "", seq > 1 ? seq + " dias seguidos" : ""], barras };
    }
    const d = days[hoje] || {}, tot = minDia(d);
    return { kicker: "ATLAS · Inglês", titulo: d.done && extra.sessao ? extra.sessao : "Inglês de hoje", sub: longa(dt),
      destaque: { v: String(tot), u: "de 30 min" },
      stats: [{ k: "Trilha", v: Math.round((d.app || 0) / 60) + " min" }, { k: "Duolingo", v: (d.duo || 0) + " min" }, { k: "Gemini", v: (d.gem || 0) + " min" }, { k: "Nível", v: nivel }],
      selos: [tot >= 30 ? "30 minutos fechados" : d.done ? "Sessão feita" : "", seq > 1 ? seq + " dias seguidos" : ""], barras };
  }

  const I = { pad, dk, addDays, okData, nivel, nivelLeitura, registrarResposta, pendentes, lerTextoGerado, padrao, limpar, mesclar, minDia, diasSeguidos, resumoCartao,
    cursoPadrao, limparCurso, mesclarCurso, revCurso, abrirAula, passosAula, fraseCerta, responderAula, placarAula, concluirAula, contarPalavras, proximaAula, decisaoTeste };
  if (typeof module !== "undefined" && module.exports) module.exports = I; else raiz.InglesLogica = I;
})(typeof window !== "undefined" ? window : this);
