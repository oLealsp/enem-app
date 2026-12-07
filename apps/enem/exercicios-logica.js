/* Exercícios da Trilha: modo de estudo por matéria, critério de domínio, conferência de respostas,
   flashcards e junção entre aparelhos. Separado da interface; funciona no navegador (window.Exercicios)
   e no Node (testes em testes/exercicios.test.js). Os geradores ficam em geradores-*.js e se registram aqui.

   Dados (dentro do progresso, em S.mapa[conteúdo].hab[i], i = posição do item em "O que você precisa saber"):
     { reg: [ {ts, d, t, n, ok} ] }
       t: 'd' diagnóstico (n exercícios, ok acertos) · 'b' bloco de treino completo · 'p' treino interrompido
          'r' revisão intercalada (conta no total) · 'c' flashcard (n=1, ok=1 lembrei / 0 não lembrei)
   Nada aqui apaga registro: a junção une as listas dos dois aparelhos. */
(function (raiz) {
  "use strict";

  /* ---------- modo de estudo por disciplina ---------- */
  const MODO = {
    "Matemática básica": "treino", "Matemática": "treino",
    "Biologia": "conceito", "Física": "conceito", "Química": "conceito",
    "História": "aplicar", "Geografia": "aplicar", "Filosofia": "aplicar", "Sociologia": "aplicar", "Redação": "aplicar",
    "Português": "interpretar", "Literatura": "interpretar", "Geral": "interpretar", "Inglês": "interpretar", "Espanhol": "interpretar"
  };
  const MODOS = {
    treino: { nome: "Treino pesado", como: "Explicação curta, exemplo resolvido e muitos exercícios corrigidos na hora, até o domínio. Depois, questões do ENEM." },
    conceito: { nome: "Conceito e memória", como: "Texto e videoaula, depois flashcards (e exercícios nas partes de cálculo) até lembrar sem olhar. Depois, questões do ENEM." },
    aplicar: { nome: "Ver e aplicar", como: "Videoaula, texto, resumo de memória e questões do ENEM." },
    interpretar: { nome: "Interpretação", como: "Pouca teoria: leia a técnica e treine com muitas questões do ENEM." }
  };
  const modoDe = disc => MODO[disc] || "aplicar";
  /* etapas que contam para finalizar, na ordem em que aparecem */
  function requisitos(modo, temHab, temQ) {
    const q = temQ ? ["q"] : [];
    if (modo === "treino") return temHab ? ["hab"].concat(q) : ["texto", "video", "resumo"].concat(q.length ? q : ["q"]);
    if (modo === "conceito") return ["texto", "video"].concat(temHab ? ["hab"] : ["resumo"], q.length ? q : ["q"]);
    if (modo === "interpretar") return ["texto", "q"];
    return ["video", "texto", "resumo", "q"];
  }
  const MINQ_MODO = { treino: 5, conceito: 5, aplicar: 5, interpretar: 10 };

  /* ---------- critério de domínio ---------- */
  const CRIT = { diagN: 10, diagOk: 9, bloco: 20, meta: 0.9, dias: 2, minTotal: 60, revN: 10 };
  const regDe = h => (h && Array.isArray(h.reg) ? h.reg : []);
  /* exercícios: domina com 9/10 no diagnóstico, ou com blocos de 20 a 90% em 2 dias diferentes e 60 exercícios no total */
  function estadoTreino(h) {
    const reg = regDe(h).filter(r => r.t !== "c");
    const feitos = reg.reduce((a, r) => a + (r.n || 0), 0), acertos = reg.reduce((a, r) => a + (r.ok || 0), 0);
    const diag = reg.filter(r => r.t === "d").sort((a, b) => b.ok / b.n - a.ok / a.n)[0] || null;
    const bons = reg.filter(r => r.t === "b" && r.n >= CRIT.bloco && r.ok / r.n >= CRIT.meta);
    const diasBons = [...new Set(bons.map(r => r.d))].sort();
    const blocos = reg.filter(r => r.t === "b").length;
    let dom = null;
    if (diag && diag.n >= CRIT.diagN && diag.ok >= CRIT.diagOk) dom = { via: "diag", d: diag.d };
    else if (diasBons.length >= CRIT.dias && feitos >= CRIT.minTotal) dom = { via: "treino", d: diasBons[CRIT.dias - 1] };
    const ult = reg.filter(r => r.t === "b").sort((a, b) => a.ts - b.ts).pop() || null;
    let falta = "";
    if (!dom) {
      if (!diag && !blocos) falta = "Faça o diagnóstico: 10 exercícios. Acertando 9, você pula esta parte.";
      else {
        const p = [];
        const fd = CRIT.dias - diasBons.length;
        if (fd > 0) p.push(fd === CRIT.dias ? "2 blocos com 90% de acerto, em dias diferentes" : "mais 1 bloco com 90% de acerto, em outro dia");
        if (feitos < CRIT.minTotal) p.push("mais " + (CRIT.minTotal - feitos) + " exercícios no total");
        falta = "Falta: " + p.join(" e ") + ".";
      }
    }
    return { dom: !!dom, via: dom ? dom.via : "", diaDom: dom ? dom.d : "", feitos, acertos, diag, diasBons, blocos, ult, falta };
  }
  /* blocos com 90% já feitos hoje não contam de novo para o critério (precisa ser outro dia) */
  const precisaOutroDia = (h, hoje) => { const e = estadoTreino(h); return !e.dom && e.diasBons.includes(hoje) && e.diasBons.length < CRIT.dias; };

  /* flashcards: domina ao lembrar em 2 dias diferentes, com a última resposta "lembrei". Intervalos: 1 e 3 dias. */
  function estadoCard(h, hoje) {
    const reg = regDe(h).filter(r => r.t === "c").sort((a, b) => a.ts - b.ts);
    const ult = reg[reg.length - 1] || null;
    const diasOk = [...new Set(reg.filter(r => r.ok).map(r => r.d))].sort();
    const dom = !!ult && !!ult.ok && diasOk.length >= 2;
    let prox = hoje;
    if (ult && ult.ok) prox = somaDia(ult.d, diasOk.length >= 2 ? 3 : 1);
    return { dom, diaDom: dom ? diasOk[1] : "", vistos: reg.length, diasOk, ult, prox, devido: !dom && (!ult || prox <= hoje) };
  }

  /* ---------- registros ---------- */
  function registro(t, n, ok, d, ts) { return { ts: ts || Date.now(), d, t, n, ok }; }
  const TIPOS = ["d", "b", "p", "r", "c"];
  const regOk = r => r && typeof r === "object" && Number.isFinite(r.ts) && typeof r.d === "string" && TIPOS.includes(r.t) && Number.isFinite(r.n) && Number.isFinite(r.ok);
  /* valida um hab vindo de backup ou sincronização: tira só registros quebrados, mantém todo o resto */
  function limparHab(hab) {
    if (!hab || typeof hab !== "object" || Array.isArray(hab)) return {};
    const o = {};
    for (const k of Object.keys(hab)) {
      const h = hab[k];
      if (!h || typeof h !== "object" || Array.isArray(h)) continue;
      o[k] = Object.assign({}, h, { reg: (Array.isArray(h.reg) ? h.reg : []).filter(regOk) });
    }
    return o;
  }
  /* junta dois aparelhos: une os registros (sem repetir) e preserva os demais campos */
  function mesclarHab(a, b) {
    a = limparHab(a); b = limparHab(b);
    const o = {};
    for (const k of new Set([...Object.keys(b), ...Object.keys(a)])) {
      const x = a[k], y = b[k];
      if (!x) { o[k] = y; continue; }
      if (!y) { o[k] = x; continue; }
      const m = new Map();
      for (const r of [...y.reg, ...x.reg]) m.set(r.ts + "|" + r.t, r);
      o[k] = Object.assign({}, y, x, { reg: [...m.values()].sort((p, q) => p.ts - q.ts) });
    }
    return o;
  }

  /* ---------- conferência de respostas ---------- */
  /* lê o que a pessoa digitou: aceita 3,5 · 3.5 · 7/2 · −4 · 1.200 (milhar) · R$ 12 · 15% · x = 3 */
  function ler(txt) {
    let s = String(txt == null ? "" : txt).trim().replace(/[−–]/g, "-").replace(/\s+/g, "");
    s = s.replace(/^[a-zA-Z]+=/, "").replace(/^R\$/i, "").replace(/%$/, "").replace(/[a-zA-Z°²³]+$/, "");
    if (!s) return NaN;
    const fr = s.match(/^(-?)(\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
    if (fr) { const a = ler(fr[2]), b = ler(fr[3]); return b ? (fr[1] ? -1 : 1) * a / b : NaN; }
    if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");   // 1.200 é milhar; 0.125 é decimal (bug de 07/12/2026)
    if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  }
  const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const mmc = (a, b) => Math.abs(a * b) / mdc(a, b);
  /* ex: {t:'num', r, tol} · {t:'frac', r:[num, den]} · {t:'alt', c: índice certo} */
  function conferir(ex, resp) {
    if (ex.t === "alt") return { ok: +resp === ex.c };
    const v = ler(resp);
    if (!Number.isFinite(v)) return { ok: false, invalida: true, msg: "Não entendi a resposta. Use números, vírgula, / para fração e − para negativo." };
    if (ex.t === "frac") {
      const alvo = ex.r[0] / ex.r[1];
      if (Math.abs(v - alvo) > 1e-9) return { ok: false };
      const m = String(resp).replace(/\s/g, "").match(/^[-−]?(\d+)\/(\d+)$/);
      if (m && mdc(+m[1], +m[2]) !== 1) return { ok: false, quase: true, msg: "O valor está certo, mas falta simplificar a fração." };
      if (!m && !Number.isInteger(v) && ex.soFracao) return { ok: false, quase: true, msg: "O valor está certo, mas a resposta pedida é em fração." };
      return { ok: true };
    }
    const tol = ex.tol != null ? ex.tol : Math.max(1e-9, Math.abs(ex.r) * 1e-9);
    return { ok: Math.abs(v - ex.r) <= tol + 1e-12 };
  }

  /* ---------- números em português ---------- */
  function fmt(x, casas) {
    if (!Number.isFinite(x)) return String(x);
    const c = casas == null ? 4 : casas;
    let v = Math.round(x * Math.pow(10, c)) / Math.pow(10, c);
    if (Object.is(v, -0)) v = 0;
    const neg = v < 0, a = Math.abs(v);
    let [i, d] = String(a.toFixed(c)).split(".");
    d = (d || "").replace(/0+$/, "");
    if (i.length >= 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "−" : "") + i + (d ? "," + d : "");
  }
  const dinheiro = x => "R$ " + (() => { const s = fmt(Math.round(x * 100) / 100, 2); const p = s.split(","); return p[0] + "," + ((p[1] || "") + "00").slice(0, 2); })();
  const fracStr = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = mdc(n, d) || 1; n /= g; d /= g; return d === 1 ? fmt(n) : (n < 0 ? "−" : "") + Math.abs(n) + "/" + d; };

  /* ---------- sorteio (com semente, para os testes repetirem) ---------- */
  function rng(semente) {
    let a = (semente >>> 0) || 1;
    const f = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = { f };
    r.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
    r.pick = l => l[Math.floor(f() * l.length)];
    r.emb = l => { const c = l.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
    r.nz = (lo, hi) => { let v = 0; while (!v) v = r.int(lo, hi); return v; };
    r.sinal = () => (f() < 0.5 ? -1 : 1);
    return r;
  }

  /* ---------- registro de geradores ---------- */
  const GEN = {};
  /* alternativas: embaralha a certa com as erradas (sem repetir) e devolve {alts, c} */
  function alternativas(r, certa, erradas) {
    const vistos = new Set([String(certa)]), err = [];
    for (const e of erradas) { const s = String(e); if (!vistos.has(s)) { vistos.add(s); err.push(s); } }
    const l = r.emb([String(certa)].concat(r.emb(err).slice(0, 4)));
    return { alts: l, c: l.indexOf(String(certa)) };
  }
  /* sinal de menos tipográfico e parênteses em negativo depois de operação: "25 − -144" vira "25 − (−144)" */
  const sinais = t => String(t).replace(/(^|[\s(=\/])-(?=\d)/g, "$1\u2212").replace(/([\u2212+×÷·] )\u2212(\d[\d.,]*)/g, "$1(\u2212$2)");
  function registrar(mapa) { Object.assign(GEN, mapa); }
  /* um exercício pronto para mostrar: {g, p, t, r|c, alts?, sol, tol?} */
  function gerar(id, semente) {
    const g = GEN[id];
    if (!g) throw new Error("gerador desconhecido: " + id);
    const r = rng(semente);
    const ex = g(r, H);
    ex.g = id;
    ex.p = sinais(ex.p); ex.sol = sinais(ex.sol);
    if (!ex.t) ex.t = ex.alts ? "alt" : "num";
    return ex;
  }
  /* lista de n exercícios de um ou vários geradores (intercalados), sem enunciados repetidos quando possível */
  function lista(ids, n, semente) {
    ids = [].concat(ids);
    const r = rng(semente), out = [], vistos = new Set();
    for (let k = 0, tent = 0; out.length < n && tent < n * 8; tent++) {
      const id = ids.length === 1 ? ids[0] : (k < ids.length ? ids[k] : r.pick(ids));
      const ex = gerar(id, r.int(1, 2147483646));
      if (vistos.has(ex.p) && tent < n * 6) continue;
      vistos.add(ex.p); out.push(ex); k++;
    }
    return out;
  }

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  function somaDia(s, n) { const p = s.split("-"); const d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  /* ajudantes que os geradores recebem */
  const H = { fmt, dinheiro, fracStr, mdc, mmc, alternativas };

  const api = { MODO, MODOS, modoDe, requisitos, MINQ_MODO, CRIT, estadoTreino, precisaOutroDia, estadoCard, registro, limparHab, mesclarHab,
    ler, conferir, fmt, dinheiro, fracStr, mdc, mmc, rng, GEN, registrar, gerar, lista, alternativas, somaDia, H };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Exercicios = api;
})(typeof window !== "undefined" ? window : this);
