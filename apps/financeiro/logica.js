/* Lógica do Financeiro, separada da interface.
   Valores sempre em centavos (inteiros). Funciona no navegador (window.FinLogica) e no Node (testes com node --test).
   Nada aqui mexe na tela nem no localStorage. Nenhum dado pessoal: tudo vem do estado da pessoa. */
(function (raiz) {
  "use strict";

  /* ---------- dinheiro ---------- */
  /* "1.234,56", "R$ 1.234,56", "-29,4", "1234.5", "1.000" -> centavos */
  function parseValor(s) {
    s = String(s == null ? "" : s).replace(/[^\d,.\-]/g, ""); if (!s) return 0;
    const neg = s.indexOf("-") > -1; s = s.replace(/-/g, "");
    if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    const n = parseFloat(s); return isFinite(n) ? Math.round(n * 100) * (neg ? -1 : 1) : 0;
  }
  const fmt = c => (c < 0 ? "−" : "") + "R$ " + (Math.abs(c) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt0 = c => (c < 0 ? "−" : "") + "R$ " + Math.round(Math.abs(c) / 100).toLocaleString("pt-BR");
  const simples = c => (c / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- meses ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const isoHoje = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const okData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && (() => { const [a, b, c] = s.split("-").map(Number), d = new Date(a, b - 1, c); return d.getMonth() === b - 1 && d.getDate() === c; })();
  const okMes = s => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
  const somaMes = (ym, n) => { let [a, m] = ym.split("-").map(Number); m += n; a += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1; return a + "-" + pad(m); };
  const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const nomeMes = ym => MESES[+ym.slice(5) - 1] + "/" + ym.slice(0, 4);
  const curtoMes = ym => MESES[+ym.slice(5) - 1].slice(0, 3);
  /* meses da previsão: do próximo até o mês da meta (se a meta estiver no futuro), senão os próximos 3; no máximo 24 */
  function horizonte(metaMes, hojeYM) {
    const out = []; const ate = okMes(metaMes) && metaMes > hojeYM ? metaMes : somaMes(hojeYM, 3);
    for (let m = somaMes(hojeYM, 1); m <= ate && out.length < 24; m = somaMes(m, 1)) out.push(m);
    return out;
  }

  /* ---------- previsão ----------
     Cada mês: soma a renda e tira gastos fixos ligados, gastos de faixa (mínimo no melhor caso, máximo no pior),
     dia a dia e juros do cheque especial (sobre o que estiver negativo, até o limite). Pendências que você deve saem no início. */
  function calcular(S, hojeYM) {
    const meses = horizonte(S.meta && S.meta.mes, hojeYM), N = meses.length;
    const renda = S.renda.reduce((a, r) => a + r.v, 0);
    const fix = S.fixos.reduce((a, f) => a + (f.on ? f.v : 0), 0);
    const lo = S.faixas.reduce((a, f) => a + Math.min(f.min, f.max), 0), hi = S.faixas.reduce((a, f) => a + Math.max(f.min, f.max), 0);
    const pend = S.pend.reduce((a, p) => a + (p.pago ? 0 : p.v), 0);
    const taxa = (S.juros || 0) / 100;
    const sobra = c => renda - fix - c - S.dia;
    function serie(c) {
      let a = S.saldo + S.extra, j = 0; const acc = [a];
      for (let i = 0; i < N; i++) { const neg = a < 0 ? (S.limite > 0 ? Math.min(-a, S.limite) : -a) : 0, ji = Math.round(neg * taxa); j += ji; a = a + sobra(c) - ji; acc.push(a); }
      return { acc, fin: acc.map(v => v - pend), j };
    }
    const P = serie(hi), M = serie(lo), meta = (S.meta && S.meta.v) || 0;
    const pior = P.fin[N], melhor = M.fin[N];
    const estado = pior >= meta ? "good" : melhor >= meta ? "warn" : "bad";
    const passaLimite = S.limite > 0 ? P.acc.findIndex(v => v < -S.limite) : -1;
    return { meses, N, renda, fix, lo, hi, pend, sobraPior: sobra(hi), sobraMelhor: sobra(lo), P, M, pior, melhor, meta, estado, falta: Math.max(0, meta - pior), passaLimite };
  }

  /* ---------- extrato ---------- */
  /* Lê um extrato em CSV (separado por ; , ou tab): data, descrição, valor e, se houver, categoria.
     Datas em dd/mm/aaaa ou aaaa-mm-dd; saídas negativas. Linhas que não são lançamento (cabeçalho, saldo) são ignoradas. */
  function lerExtratoCSV(txt) {
    const out = [];
    String(txt || "").split(/\r?\n/).forEach(l => {
      if (!l.trim()) return;
      const sep = l.indexOf(";") > -1 ? ";" : l.indexOf("\t") > -1 ? "\t" : ",";
      const c = l.split(sep).map(x => x.trim().replace(/^"|"$/g, ""));
      if (c.length < 3) return;
      let d = c[0], m;
      if ((m = d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) d = (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + pad(+m[2]) + "-" + pad(+m[1]);
      if (!okData(d)) return;
      if (/^saldo/i.test(c[1])) return;
      const v = parseValor(c[2]); if (!v) return;
      out.push({ d, n: c[1].slice(0, 80), v, c: (c[3] || "").toLowerCase().slice(0, 30) || "outros" });
    });
    return out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  }
  const chaveTx = t => t.d + "|" + t.n + "|" + t.v;
  /* junta um extrato novo ao que já existe, sem repetir lançamentos */
  function juntarExtrato(velho, novo) {
    const m = new Map(); velho.concat(novo).forEach(t => m.set(chaveTx(t), t));
    return [...m.values()].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).slice(-3000);
  }
  /* para onde foi o dinheiro (saídas líquidas por categoria), entradas e saídas por mês, dias no vermelho e juros */
  function resumoExtrato(tx, saldoHoje) {
    const cat = {}, mes = {};
    tx.forEach(t => {
      (cat[t.c] = cat[t.c] || { c: t.c, v: 0, n: 0 }); cat[t.c].v -= t.v; cat[t.c].n++;
      const k = t.d.slice(0, 7); (mes[k] = mes[k] || { ym: k, ent: 0, sai: 0 }); if (t.v > 0) mes[k].ent += t.v; else mes[k].sai -= t.v;
    });
    const cats = Object.values(cat).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const dias = saldoDiario(tx, saldoHoje);
    const juros = tx.filter(t => /juros|iof|tarifa/i.test(t.c + " " + t.n) && t.v < 0).reduce((a, t) => a - t.v, 0);
    return { cats, meses: Object.values(mes).sort((a, b) => (a.ym < b.ym ? -1 : 1)), dias, vermelho: dias.filter(d => d.v < 0).length, juros, entradas: tx.filter(t => t.v > 0).reduce((a, t) => a + t.v, 0) };
  }
  /* saldo no fim de cada dia, de um dia antes do primeiro lançamento até o último; a linha termina no saldo de hoje */
  function saldoDiario(tx, saldoHoje) {
    if (!tx.length) return [];
    const ini = tx[0].d, fim = tx[tx.length - 1].d, out = [];
    const [a, b, c] = ini.split("-").map(Number); const dt = new Date(a, b - 1, c - 1);
    const total = tx.reduce((s, t) => s + t.v, 0); let bal = saldoHoje - total, i = 0;
    for (;;) {
      const k = isoHoje(dt);
      while (i < tx.length && tx[i].d === k) { bal += tx[i].v; i++; }
      out.push({ d: k, v: bal }); if (k >= fim || out.length > 800) break;
      dt.setDate(dt.getDate() + 1);
    }
    return out;
  }

  /* ---------- dados ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const cent = x => (num(x) ? Math.round(x) : 0);
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "i" + Math.random().toString(36).slice(2, 9);
  const lista = (a, f) => (Array.isArray(a) ? a.filter(o => o && typeof o === "object").slice(0, 60).map(f) : []);
  const padrao = () => ({ v: 1, atualizado: 0, saldo: 0, extra: 0, limite: 0, juros: 7, dia: 0, meta: { v: 0, mes: "" }, renda: [], faixas: [], fixos: [], pend: [], conf: [], meses: {}, extrato: [], tab: "" });
  /* Valida um estado (do aparelho, de arquivo ou da sincronização) */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-financeiro" && src.dados) src = src.dados;
    ["saldo", "extra", "limite", "dia"].forEach(k => { o[k] = cent(src[k]); });
    o.juros = num(src.juros) ? Math.max(0, Math.min(30, src.juros)) : 7;
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    const mt = src.meta && typeof src.meta === "object" ? src.meta : {};
    o.meta = { v: cent(mt.v), mes: okMes(mt.mes) ? mt.mes : "" };
    o.renda = lista(src.renda, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), nota: str(r.nota, 90) }));
    o.faixas = lista(src.faixas, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), min: cent(r.min), max: cent(r.max), nota: str(r.nota, 90) }));
    o.fixos = lista(src.fixos, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), on: r.on !== false, nota: str(r.nota, 90) }));
    o.pend = lista(src.pend, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), pago: r.pago === true, nota: str(r.nota, 90) }));
    o.conf = lista(src.conf, r => ({ id: str(r.id, 20) || uid(), t: str(r.t, 200), ok: r.ok === true }));
    const ms = src.meses && typeof src.meses === "object" ? src.meses : {};
    Object.keys(ms).filter(okMes).slice(-36).forEach(k => {
      const m = ms[k] || {}, rec = {}, pago = {};
      Object.keys(m.rec || {}).slice(0, 30).forEach(i => { if (typeof m.rec[i] === "string") rec[i.slice(0, 20)] = m.rec[i].slice(0, 20); });
      Object.keys(m.pago || {}).slice(0, 80).forEach(i => { if (m.pago[i] === true) pago[i.slice(0, 20)] = true; });
      o.meses[k] = { rec, pago };
    });
    o.extrato = (Array.isArray(src.extrato) ? src.extrato : []).filter(t => t && okData(t.d) && num(t.v)).slice(-3000).map(t => ({ d: t.d, n: str(t.n, 80), v: Math.round(t.v), c: str(t.c, 30) || "outros" }));
    o.tab = okMes(src.tab) ? src.tab : "";
    return o;
  }
  /* Junta dois aparelhos: valores e listas do mais recente; meses juntam os pagamentos marcados; extratos se somam sem repetir. */
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const o = JSON.parse(JSON.stringify(novo));
    Object.keys(velho.meses || {}).forEach(k => {
      const v = velho.meses[k], n = o.meses[k];
      o.meses[k] = n ? { rec: Object.assign({}, v.rec, n.rec), pago: Object.assign({}, v.pago, n.pago) } : JSON.parse(JSON.stringify(v));
    });
    o.extrato = juntarExtrato(velho.extrato || [], o.extrato || []);
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    return o;
  }

  const F = { parseValor, fmt, fmt0, simples, pad, isoHoje, okData, okMes, somaMes, nomeMes, curtoMes, horizonte, calcular, lerExtratoCSV, juntarExtrato, resumoExtrato, saldoDiario, uid, padrao, limpar, mesclar };
  if (typeof module !== "undefined" && module.exports) module.exports = F; else raiz.FinLogica = F;
})(typeof window !== "undefined" ? window : this);
