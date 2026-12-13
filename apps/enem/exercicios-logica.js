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
  /* n3: acertos no nível 3 (ENEM) que o registro precisa ter para contar. Registros antigos, sem n3, valem como antes
     (o que já estava dominado continua dominado). Desde 08/12/2026. */
  const CRIT = { diagN: 10, diagOk: 9, bloco: 20, meta: 0.9, dias: 2, minTotal: 60, revN: 10, n3Diag: 5, n3Bloco: 8 };
  const regDe = h => (h && Array.isArray(h.reg) ? h.reg : []);
  const n3ok = (r, min) => r.n3 == null || r.n3 >= min;
  /* exercícios: domina com 9/10 no diagnóstico, ou com blocos de 20 a 90% em 2 dias diferentes e 60 exercícios no total.
     Nos itens com níveis (niveis = true), o diagnóstico e os blocos também precisam de acertos no nível 3. */
  function estadoTreino(h, niveis) {
    const reg = regDe(h).filter(r => r.t !== "c");
    const feitos = reg.reduce((a, r) => a + (r.n || 0), 0), acertos = reg.reduce((a, r) => a + (r.ok || 0), 0);
    const diags = reg.filter(r => r.t === "d");
    const diagBom = diags.find(r => r.n >= CRIT.diagN && r.ok >= CRIT.diagOk && n3ok(r, CRIT.n3Diag)) || null;
    const diag = diagBom || diags.sort((a, b) => b.ok / b.n - a.ok / a.n)[0] || null;
    const noventa = r => r.t === "b" && r.n >= CRIT.bloco && r.ok / r.n >= CRIT.meta;
    const bons = reg.filter(r => noventa(r) && n3ok(r, CRIT.n3Bloco));
    const semNivel3 = reg.filter(r => noventa(r) && !n3ok(r, CRIT.n3Bloco)).length;
    const diasBons = [...new Set(bons.map(r => r.d))].sort();
    const blocos = reg.filter(r => r.t === "b").length;
    let dom = null;
    if (diagBom) dom = { via: "diag", d: diagBom.d };
    else if (diasBons.length >= CRIT.dias && feitos >= CRIT.minTotal) dom = { via: "treino", d: diasBons[CRIT.dias - 1] };
    const ult = reg.filter(r => r.t === "b").sort((a, b) => a.ts - b.ts).pop() || null;
    let falta = "";
    if (!dom) {
      if (!diag && !blocos) falta = "Faça o diagnóstico: 10 exercícios. Acertando 9, você pula esta parte.";
      else {
        const p = [];
        const fd = CRIT.dias - diasBons.length;
        const n3 = niveis ? " e " + CRIT.n3Bloco + " acertos no nível 3 (ENEM)" : "";
        if (fd > 0) p.push(fd === CRIT.dias ? "2 blocos com 90% de acerto" + n3 + ", em dias diferentes" : "mais 1 bloco com 90% de acerto" + n3 + ", em outro dia");
        if (feitos < CRIT.minTotal) p.push("mais " + (CRIT.minTotal - feitos) + " exercícios no total");
        falta = "Falta: " + p.join(" e ") + "." + (semNivel3 && fd > 0 ? " Bloco com 90% só conta se chegar ao nível 3 e acertar lá." : "");
      }
    }
    return { dom: !!dom, via: dom ? dom.via : "", diaDom: dom ? dom.d : "", feitos, acertos, diag, diasBons, blocos, ult, falta };
  }
  /* blocos com 90% já feitos hoje não contam de novo para o critério (precisa ser outro dia) */
  const precisaOutroDia = (h, hoje) => { const e = estadoTreino(h); return !e.dom && e.diasBons.includes(hoje) && e.diasBons.length < CRIT.dias; };

  /* flashcards: domina ao lembrar em 2 dias diferentes, com a última resposta "lembrei". Intervalos: 1 e 3 dias. */
  /* intervalos dos flashcards pelo número de dias diferentes em que lembrou: 1 dia, 3, depois manutenção em 7, 21 e 60 */
  const INT_CARD = [1, 1, 3, 7, 21, 60];
    function estadoCard(h, hoje) {
    const reg = regDe(h).filter(r => r.t === "c").sort((a, b) => a.ts - b.ts);
    const ult = reg[reg.length - 1] || null;
    const diasOk = [...new Set(reg.filter(r => r.ok).map(r => r.d))].sort();
    const dom = !!ult && !!ult.ok && diasOk.length >= 2;
    let prox = hoje;
    if (ult && ult.ok) prox = somaDia(ult.d, INT_CARD[Math.min(diasOk.length, INT_CARD.length - 1)]);
    /* manut: card já dominado que chegou a hora de lembrar de novo (13/12/2026: antes, dominado não voltava nunca) */
    return { dom, diaDom: dom ? diasOk[1] : "", vistos: reg.length, diasOk, ult, prox, devido: !dom && (!ult || prox <= hoje), manut: dom && prox <= hoje };
  }

  /* ---------- registros ---------- */
  /* n3 (opcional): acertos no nível 3, nos itens com níveis */
  function registro(t, n, ok, d, ts, n3) { const r = { ts: ts || Date.now(), d, t, n, ok }; if (Number.isFinite(n3)) r.n3 = n3; return r; }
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
  const sinais = t => String(t).replace(/(^|[\s(=\/⟦∕])-(?=\d)/g, "$1−").replace(/([−+×÷·] )−(\d[\d.,]*)/g, "$1(−$2)");
  /* fração empilhada no texto: fr(3, 4) vira ⟦3∕4⟧, que a tela desenha como fração de verdade (e plano() volta para 3/4) */
  const fr = (n, d) => "⟦" + (typeof n === "number" ? fmt(n) : n) + "∕" + (typeof d === "number" ? fmt(d) : d) + "⟧";
  const plano = t => String(t == null ? "" : t).replace(/⟦([^⟦⟧∕]*)∕([^⟦⟧]*)⟧/g, (m, n, d) => (/[\s+−]/.test(n) ? "(" + n + ")" : n) + "/" + (/[\s+−]/.test(d) ? "(" + d + ")" : d));
  function registrar(mapa) { Object.assign(GEN, mapa); }
  /* gerador com 3 níveis: 1 fixar (conta direta), 2 aplicar (duas etapas, pegadinha), 3 ENEM (contexto e várias etapas) */
  const comNiveis = f => { f.nv = true; return f; };
  const temNiveis = id => !!(GEN[id] && GEN[id].nv);
  const NIVEL = { 1: "fixar", 2: "aplicar", 3: "ENEM" };
  /* um exercício pronto para mostrar:
     {g, p, t, r|c, alts?, sol, tol?, nv?, dica?, como?: [..], passos?: [..], porque?: {alternativa: motivo}, vis?: [..], fig?: [..] (desenho mostrado já na pergunta)} */
  function gerar(id, semente, nv) {
    const g = GEN[id];
    if (!g) throw new Error("gerador desconhecido: " + id);
    nv = g.nv ? Math.min(3, Math.max(1, nv || 1)) : undefined;
    const r = rng(semente);
    const ex = g(r, H, nv);
    ex.g = id;
    if (nv) ex.nv = nv;
    ex.p = sinais(ex.p);
    if (!ex.sol && ex.passos) ex.sol = ex.passos.join(" ");
    ex.sol = sinais(ex.sol || "");
    if (ex.dica) ex.dica = sinais(ex.dica);
    if (ex.como) ex.como = ex.como.map(sinais);
    if (ex.passos) ex.passos = ex.passos.map(sinais);
    if (ex.porque) { const o = {}; for (const k of Object.keys(ex.porque)) if (!ex.alts || ex.alts.includes(k)) o[k] = sinais(ex.porque[k]); ex.porque = o; }
    if (!ex.t) ex.t = ex.alts ? "alt" : "num";
    return ex;
  }
  /* ---------- nível adaptativo ---------- */
  /* começa no 2 no diagnóstico e no misturado (quem sabe, pula rápido); no bloco, no 1, ou no 2 se já teve bloco bom */
  function nivelInicial(modo, h) {
    if (modo === "diag" || modo === "rev") return 2;
    return regDe(h).some(r => r.t === "b" && r.n >= CRIT.bloco && r.ok / r.n >= CRIT.meta) ? 2 : 1;
  }
  /* sobe depois de 3 acertos seguidos, desce depois de 2 erros seguidos */
  function nivelAgora(res, nv0) {
    let nv = nv0 || 1, certos = 0, erros = 0;
    for (const x of res || []) {
      if (!x) continue;
      if (x.ok) { certos++; erros = 0; if (certos >= 3 && nv < 3) { nv++; certos = 0; } }
      else { erros++; certos = 0; if (erros >= 2 && nv > 1) { nv--; erros = 0; } }
    }
    return nv;
  }
  /* ---------- sessão sem repetição ---------- */
  /* resposta para mostrar: com casas suficientes (bug de 08/12/2026: 0,000764 aparecia como 0,0008, que a conferência recusava) */
  const resposta = ex => (ex.t === "alt" ? ex.alts[ex.c] : ex.t === "frac" ? fracStr(ex.r[0], ex.r[1]) : fmt(ex.r, ex.tol != null && ex.tol >= 0.001 ? Math.max(2, Math.ceil(-Math.log10(ex.tol))) : 8));
  /* mesma pergunta com as mesmas alternativas (ou a mesma resposta, nas de digitar) conta como repetida */
  const chave = ex => plano(ex.p) + "|" + (ex.alts ? ex.alts.map(plano).sort().join("¦") : resposta(ex));
  /* aceita o exercício? não repete enunciado+resposta, nem a resposta do anterior, nem a mesma resposta muitas vezes */
  function cabe(ex, l, n, estrito) {
    if (l.some(x => chave(x) === chave(ex) || plano(x.p) === plano(ex.p) && !ex.alts)) return false;
    if (!estrito) return true;
    const rp = resposta(ex), ant = l[l.length - 1];
    if (ant && ant.g === ex.g && resposta(ant) === rp) return false;
    return l.filter(x => x.g === ex.g && resposta(x) === rp).length < Math.max(1, Math.ceil(n / 5));
  }
  /* n exercícios de vários itens ([{i, g}]), intercalados; cada um ganha hi = item */
  function sessao(itens, n, semente, nv) {
    const r = rng(semente), out = [];
    let ord = r.emb(itens.slice()), k = 0;
    for (let t = 0; out.length < n && t < n * 10; t++) {
      if (k >= ord.length) { ord = r.emb(itens.slice()); k = 0; }
      const it = ord[k], ex = gerar(it.g, r.int(1, 2147483646), nv);
      if (!cabe(ex, out, n, t < n * 6) && t < n * 9) { if (itens.length > 1) k++; continue; }
      ex.hi = it.i; out.push(ex); if (itens.length > 1) k++;
    }
    return out;
  }
  /* antes de mostrar o exercício pos: se o nível mudou, troca por um do nível certo (do mesmo item, sem repetir) */
  function ajustar(l, pos, nv, semente) {
    const ex = l[pos];
    if (!ex || !temNiveis(ex.g) || ex.nv === nv) return null;
    const r = rng(semente), antes = l.slice(0, pos);
    let novo = null;
    for (let t = 0; t < 40; t++) { const x = gerar(ex.g, r.int(1, 2147483646), nv); novo = x; if (cabe(x, antes, l.length, t < 25)) break; }
    novo.hi = ex.hi;
    return novo;
  }
  /* lista de n exercícios de um ou vários geradores (intercalados), sem repetir */
  function lista(ids, n, semente, nv) { return sessao([].concat(ids).map((g, i) => ({ i, g })), n, semente, nv); }

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  function somaDia(s, n) { const p = s.split("-"); const d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  /* ajudantes que os geradores recebem */
  const H = { fmt, dinheiro, fracStr, mdc, mmc, alternativas, fr, comNiveis };

  const api = { MODO, MODOS, modoDe, requisitos, MINQ_MODO, CRIT, estadoTreino, precisaOutroDia, estadoCard, INT_CARD, registro, limparHab, mesclarHab,
    ler, conferir, fmt, dinheiro, fracStr, mdc, mmc, rng, GEN, registrar, gerar, lista, alternativas, somaDia, H,
    fr, plano, comNiveis, temNiveis, NIVEL, nivelInicial, nivelAgora, resposta, chave, sessao, ajustar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Exercicios = api;
})(typeof window !== "undefined" ? window : this);
