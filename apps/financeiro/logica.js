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

  /* ---------- gastos fixos por mês ----------
     Um gasto fixo pode começar num mês (desde: "AAAA-MM"); antes disso ele não aparece nem conta (desde 07/12/2026). */
  const ativoNoMes = (f, ym) => !!f.on && (!f.desde || !ym || f.desde <= ym);
  const fixosDoMes = (S, ym) => S.fixos.filter(f => ativoNoMes(f, ym));
  const somaFixos = (S, ym) => fixosDoMes(S, ym).reduce((a, f) => a + f.v, 0);
  /* o que ainda falta neste mês: renda sem valor recebido anotado e gastos (fixos e que variam) não marcados como pagos */
  function restoDoMes(S, ym) {
    const d = (S.meses && S.meses[ym]) || { rec: {}, pago: {} };
    const receber = S.renda.reduce((a, r) => a + (String(d.rec[r.id] || "").trim() ? 0 : r.v), 0);
    const fix = fixosDoMes(S, ym).reduce((a, f) => a + (d.pago[f.id] ? 0 : f.v), 0);
    const fx = S.faixas.filter(f => !d.pago[f.id]);
    return { receber, fix, lo: fx.reduce((a, f) => a + Math.min(f.min, f.max), 0), hi: fx.reduce((a, f) => a + Math.max(f.min, f.max), 0) };
  }

  /* ---------- previsão ----------
     Começa no saldo de hoje + extra a receber + o que falta receber neste mês − o que falta pagar neste mês (aba Mês).
     Cada mês seguinte: soma a renda e tira os gastos fixos ligados daquele mês, gastos de faixa (mínimo no melhor caso,
     máximo no pior), dia a dia e juros do cheque especial (sobre o que estiver negativo, até o limite). Pendências que você deve saem no início. */
  function calcular(S, hojeYM) {
    const meses = horizonte(S.meta && S.meta.mes, hojeYM), N = meses.length;
    const renda = S.renda.reduce((a, r) => a + r.v, 0);
    const fix = somaFixos(S, meses[0]);
    const lo = S.faixas.reduce((a, f) => a + Math.min(f.min, f.max), 0), hi = S.faixas.reduce((a, f) => a + Math.max(f.min, f.max), 0);
    const pend = S.pend.reduce((a, p) => a + (p.pago ? 0 : p.v), 0);
    const taxa = (S.juros || 0) / 100;
    const sobra = c => renda - fix - c - S.dia;
    const resto = restoDoMes(S, hojeYM);
    function serie(c, cHoje) {
      let a = S.saldo + S.extra + resto.receber - resto.fix - cHoje, j = 0; const acc = [a];
      for (let i = 0; i < N; i++) { const neg = a < 0 ? (S.limite > 0 ? Math.min(-a, S.limite) : -a) : 0, ji = Math.round(neg * taxa); j += ji; a = a + renda - somaFixos(S, meses[i]) - c - S.dia - ji; acc.push(a); }
      return { acc, fin: acc.map(v => v - pend), j };
    }
    const P = serie(hi, resto.hi), M = serie(lo, resto.lo), meta = (S.meta && S.meta.v) || 0;
    const pior = P.fin[N], melhor = M.fin[N];
    const estado = pior >= meta ? "good" : melhor >= meta ? "warn" : "bad";
    const passaLimite = S.limite > 0 ? P.acc.findIndex(v => v < -S.limite) : -1;
    return { meses, N, renda, fix, lo, hi, pend, resto, sobraPior: sobra(hi), sobraMelhor: sobra(lo), P, M, pior, melhor, meta, estado, falta: Math.max(0, meta - pior), passaLimite };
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

  /* ---------- cenários, verba em ordem e fila de compras ----------
     Previsto: os valores cadastrados (gastos que variam pela média).
     Conservador (padrão): renda um pouco menor e contas um pouco maiores, só para ter margem
       (ex.: renda R$ 880 −3% → R$ 850; contas R$ 170 +10% → R$ 190), sempre de R$ 10 em R$ 10.
     Pessimista: renda bem menor e contas bem maiores (gastos que variam no máximo).
     Pendências ficam de fora: são dívidas paradas, não gasto do mês. */
  const CENARIOS = ["previsto", "conservador", "pessimista"];
  const CEN_NOMES = { previsto: "Previsto", conservador: "Conservador", pessimista: "Pessimista" };
  const cenPadrao = () => ({ cons: { r: 3, c: 10 }, pess: { r: 25, c: 50 } });
  const abaixo10 = c => Math.floor(Math.round(c) / 1000) * 1000;
  const acima10 = c => Math.ceil(Math.round(c) / 1000) * 1000;
  function cenario(S, cen, ym) {   // ym: mês de referência (só conta os gastos fixos que já começaram)
    cen = CENARIOS.indexOf(cen) > -1 ? cen : "conservador";
    const cfg = S.cenCfg || cenPadrao();
    const renda = S.renda.reduce((a, r) => a + r.v, 0);
    const fix = somaFixos(S, ym);
    const media = S.faixas.reduce((a, f) => a + Math.round((f.min + f.max) / 2), 0);
    const hi = S.faixas.reduce((a, f) => a + Math.max(f.min, f.max), 0);
    let r = renda, c = fix + media + (S.dia || 0);
    if (cen === "conservador") { r = abaixo10(renda * (100 - cfg.cons.r) / 100); c = acima10(c * (100 + cfg.cons.c) / 100); }
    if (cen === "pessimista") { r = abaixo10(renda * (100 - cfg.pess.r) / 100); c = acima10((fix + hi + (S.dia || 0)) * (100 + cfg.pess.c) / 100); }
    return { cen, nome: CEN_NOMES[cen], renda: r, contas: c, livre: r - c };
  }
  /* Reparte o que sobra depois das contas, na ordem da lista (a ordem é a prioridade).
     Cada envelope pede um valor fixo ou uma % do que sobra; se o dinheiro acaba, os últimos ficam sem. */
  function distribuirVerba(livre, verba) {
    let resto = Math.max(0, livre);
    const itens = (verba || []).map(v => {
      const quer = v.modo === "pct" ? Math.round(Math.max(0, livre) * v.v / 100 / 100) * 100 : v.v;
      const recebe = Math.min(quer, resto); resto -= recebe;
      return { id: v.id, n: v.n, compra: !!v.compra, quer, recebe, falta: quer - recebe };
    });
    return { itens, sobra: resto, negativo: Math.max(0, -livre) };
  }
  /* Em que mês cada compra cabe: cada categoria junta, todo mês, o que o envelope dela recebe;
     os itens entram na ordem da lista. Índice 0 = este mês. */
  function filaCompras(compras, dist, hojeYM) {
    const mensal = {}; (dist.itens || []).forEach(i => { mensal[i.id] = i.recebe; });
    const acum = {};
    return (compras || []).filter(c => !c.feito).map(c => {
      const o = { id: c.id, n: c.n, preco: c.preco, link: c.link, cat: c.cat, mes: "", em: -1, motivo: "" };
      if (!c.preco) { o.motivo = "preço a definir"; return o; }
      if (!(c.cat in mensal)) { o.motivo = "escolha a categoria"; return o; }
      const m = mensal[c.cat]; acum[c.cat] = (acum[c.cat] || 0) + c.preco;
      if (m <= 0) { o.motivo = "sem verba nesse cenário"; return o; }
      const i = Math.ceil(acum[c.cat] / m) - 1;
      if (i > 35) { o.motivo = "mais de 3 anos"; return o; }
      o.em = i; o.mes = somaMes(hojeYM, i); return o;
    });
  }
  /* sugestão para montar a verba em 1 toque (dá para mudar tudo depois) */
  const verbaSugerida = () => [
    { id: uid(), n: "Investir", modo: "pct", v: 10, compra: false },
    { id: uid(), n: "Sair", modo: "pct", v: 10, compra: false },
    { id: uid(), n: "Imprevistos", modo: "pct", v: 10, compra: false },
    { id: uid(), n: "Aparência", modo: "valor", v: 10000, compra: true },
    { id: uid(), n: "Quarto", modo: "valor", v: 5000, compra: true }
  ];
  const okLink = s => (typeof s === "string" && /^https?:\/\/\S+$/i.test(s.trim()) ? s.trim().slice(0, 500) : "");

  /* ---------- dados ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const cent = x => (num(x) ? Math.round(x) : 0);
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "i" + Math.random().toString(36).slice(2, 9);
  /* limites altos de propósito (só contra arquivo quebrado): os antigos, 60 por lista e 300 compras, cortavam o item
     mais novo, que entra no fim (bug de 07/12/2026) */
  const lista = (a, f) => (Array.isArray(a) ? a.filter(o => o && typeof o === "object").slice(0, 2000).map(f) : []);
  const padrao = () => ({ v: 1, atualizado: 0, saldo: 0, extra: 0, limite: 0, juros: 7, dia: 0, meta: { v: 0, mes: "" }, renda: [], faixas: [], fixos: [], pend: [], conf: [], meses: {}, extrato: [], tab: "", cen: "conservador", cenCfg: cenPadrao(), verba: [], compras: [] });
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
    o.fixos = lista(src.fixos, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), on: r.on !== false, nota: str(r.nota, 90), desde: okMes(r.desde) ? r.desde : "" }));
    o.pend = lista(src.pend, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), pago: r.pago === true, nota: str(r.nota, 90) }));
    o.conf = lista(src.conf, r => ({ id: str(r.id, 20) || uid(), t: str(r.t, 200), ok: r.ok === true }));
    const ms = src.meses && typeof src.meses === "object" ? src.meses : {};
    Object.keys(ms).filter(okMes).sort().slice(-120).forEach(k => {
      const m = ms[k] || {}, rec = {}, pago = {};
      Object.keys(m.rec || {}).slice(0, 2000).forEach(i => { if (typeof m.rec[i] === "string") rec[i.slice(0, 20)] = m.rec[i].slice(0, 20); });
      Object.keys(m.pago || {}).slice(0, 2000).forEach(i => { if (m.pago[i] === true) pago[i.slice(0, 20)] = true; });
      o.meses[k] = { rec, pago };
    });
    o.extrato = (Array.isArray(src.extrato) ? src.extrato : []).filter(t => t && okData(t.d) && num(t.v)).slice(-3000).map(t => ({ d: t.d, n: str(t.n, 80), v: Math.round(t.v), c: str(t.c, 30) || "outros" }));
    o.tab = okMes(src.tab) ? src.tab : "";
    o.cen = CENARIOS.indexOf(src.cen) > -1 ? src.cen : "conservador";
    const cc = src.cenCfg && typeof src.cenCfg === "object" ? src.cenCfg : {}, pc = (x, d, mx) => (num(x) ? Math.max(0, Math.min(mx, Math.round(x))) : d);
    o.cenCfg = { cons: { r: pc((cc.cons || {}).r, 3, 90), c: pc((cc.cons || {}).c, 10, 300) }, pess: { r: pc((cc.pess || {}).r, 25, 90), c: pc((cc.pess || {}).c, 50, 300) } };
    o.verba = lista(src.verba, r => { const modo = r.modo === "pct" ? "pct" : "valor"; return { id: str(r.id, 20) || uid(), n: str(r.n, 40), modo, v: modo === "pct" ? pc(r.v, 0, 100) : Math.max(0, cent(r.v)), compra: r.compra === true }; });
    o.compras = (Array.isArray(src.compras) ? src.compras : []).filter(r => r && typeof r === "object").slice(0, 5000).map(r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 80), preco: Math.max(0, cent(r.preco)), link: okLink(r.link), cat: str(r.cat, 20), feito: okData(r.feito) ? r.feito : "" }));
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

  const F = { ativoNoMes, fixosDoMes, somaFixos, restoDoMes, parseValor, fmt, fmt0, simples, pad, isoHoje, okData, okMes, somaMes, nomeMes, curtoMes, horizonte, calcular, lerExtratoCSV, juntarExtrato, resumoExtrato, saldoDiario, uid, padrao, limpar, mesclar, CENARIOS, CEN_NOMES, cenPadrao, cenario, distribuirVerba, filaCompras, verbaSugerida, okLink };
  if (typeof module !== "undefined" && module.exports) module.exports = F; else raiz.FinLogica = F;
})(typeof window !== "undefined" ? window : this);
