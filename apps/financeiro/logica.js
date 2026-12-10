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

  /* ---------- despesas por mês (desde 07/12/2026) ----------
     Cada despesa (lista "fixos", nome antigo mantido para não perder dados) tem um tipo:
       fixa: todo mês · variavel: entre v (mínimo) e max (máximo) · parcelada: parc parcelas a partir de "desde" · unica: só no mês "desde".
     "desde" e "ate" (AAAA-MM) limitam os meses; antes ou depois disso ela não aparece nem conta. "venc" é o dia do vencimento (0 = sem dia)
     e "campo" diz com qual pagamento (salário, adiantamento...) ela é paga. */
  const TIPOS = ["fixa", "variavel", "parcelada", "unica"];
  const TIPO_NOMES = { fixa: "Fixa", variavel: "Variável", parcelada: "Parcelada", unica: "Única" };
  const difMeses = (a, b) => { const [y1, m1] = a.split("-").map(Number), [y2, m2] = b.split("-").map(Number); return (y2 - y1) * 12 + m2 - m1; };
  /* último mês em que a despesa vale ("" = sem fim) */
  const fimDe = f => (f.tipo === "unica" ? f.desde || "" : f.tipo === "parcelada" && f.desde && f.parc > 0 ? somaMes(f.desde, f.parc - 1) : f.ate || "");
  const ativoNoMes = (f, ym) => {
    if (!f.on) return false; if (!ym) return true;
    if (f.tipo === "unica" && !f.desde) return false;   // única sem mês: não conta em mês nenhum até escolher o mês
    const fim = fimDe(f);
    return (!f.desde || f.desde <= ym) && (!fim || ym <= fim);
  };
  /* número da parcela naquele mês (1 = primeira), 0 se não for parcelada */
  const parcelaNoMes = (f, ym) => (f.tipo === "parcelada" && f.desde && ym >= f.desde ? difMeses(f.desde, ym) + 1 : 0);
  const vMin = f => (f.tipo === "variavel" && f.max ? Math.min(f.v, f.max) : f.v);
  const vMax = f => (f.tipo === "variavel" && f.max ? Math.max(f.v, f.max) : f.v);
  const fixosDoMes = (S, ym) => S.fixos.filter(f => ativoNoMes(f, ym));
  /* valor de verdade naquele mês (aba Mês, ✎): substitui o previsto só naquele mês; null ou ausente = o previsto (desde 07/12/2026) */
  const valMes = (S, f, ym) => { const m = S.meses && S.meses[ym], x = m && m.val ? m.val[f.id] : null; return num(x) ? x : null; };
  const loNoMes = (S, f, ym) => { const x = valMes(S, f, ym); return x === null ? vMin(f) : x; };
  const hiNoMes = (S, f, ym) => { const x = valMes(S, f, ym); return x === null ? vMax(f) : x; };
  /* quanto sai no mês: fix (fixas, parceladas e únicas), lo e hi (variáveis no mínimo e no máximo), med (variáveis pela média).
     pagos: ids já pagos, que ficam de fora. Gastos que variam do formato antigo (faixas) também contam. */
  function custoMes(S, ym, pagos, gasto) {
    let fix = 0, lo = 0, hi = 0, med = 0; pagos = pagos || {}; gasto = gasto || {};
    fixosDoMes(S, ym).forEach(f => {
      if (pagos[f.id]) return; const g = gasto[f.id] || 0, a = Math.max(0, loNoMes(S, f, ym) - g), b = Math.max(0, hiNoMes(S, f, ym) - g);
      if (f.tipo === "variavel") { lo += a; hi += b; med += Math.round((a + b) / 2); } else fix += b;
    });
    (S.faixas || []).forEach(f => { if (pagos[f.id]) return; lo += Math.min(f.min, f.max); hi += Math.max(f.min, f.max); med += Math.round((f.min + f.max) / 2); });
    return { fix, lo, hi, med };
  }
  const somaFixos = (S, ym) => custoMes(S, ym).fix;
  /* o que ainda falta neste mês: renda sem valor recebido anotado e despesas não marcadas como pagas.
     Despesa ligada a uma categoria de gasto rápido (10/12/2026): o que já foi lançado nela no mês sai do que falta,
     porque esse dinheiro já saiu do saldo (sem isso a previsão contava o gasto duas vezes). */
  function restoDoMes(S, ym) {
    const d = (S.meses && S.meses[ym]) || { rec: {}, pago: {} };
    const receber = S.renda.reduce((a, r) => a + (String(d.rec[r.id] || "").trim() ? 0 : r.v), 0);
    const c = custoMes(S, ym, d.pago, gastoLigado(S, ym));
    return { receber, fix: c.fix, lo: c.lo, hi: c.hi };
  }

  /* ---------- campos de pagamento (salário, adiantamento...) ----------
     Cada campo cai num dia: "util" = n-ésimo dia útil do mês (seg a sex, sem feriados nacionais), "dia" = dia fixo do mês.
     O dinheiro do campo é o valor da renda ligada a ele. */
  function feriados(ano) {
    const f = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
    // Sexta-feira Santa (2 dias antes da Páscoa; cálculo de Meeus)
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((b + 8) / 25), h = Math.floor((b - g + 1) / 3);
    const i = (19 * a + b - d - h + 15) % 30, k = Math.floor(c / 4), l = c % 4, m = (32 + 2 * e + 2 * k - i - l) % 7, n = Math.floor((a + 11 * i + 22 * m) / 451);
    const pm = Math.floor((i + m - 7 * n + 114) / 31), pd = ((i + m - 7 * n + 114) % 31) + 1, sx = new Date(ano, pm - 1, pd - 2);
    f.push(pad(sx.getMonth() + 1) + "-" + pad(sx.getDate()));
    return f;
  }
  function diaUtil(ym, n) {
    const [a, m] = ym.split("-").map(Number), fer = feriados(a), ult = new Date(a, m, 0).getDate();
    let k = 0, last = 1;
    for (let d = 1; d <= ult; d++) { const w = new Date(a, m - 1, d).getDay(); if (w === 0 || w === 6 || fer.indexOf(pad(m) + "-" + pad(d)) > -1) continue; last = d; if (++k === n) return d; }
    return last;
  }
  const diaDoCampo = (c, ym) => (c.tipo === "dia" ? Math.min(c.d, new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate()) : diaUtil(ym, c.d));
  const descCampo = c => (c.tipo === "dia" ? "dia " + c.d : c.d + "º dia útil");
  /* renda "extra" = o Extra a receber (férias, 13º): entra uma vez, só no mês atual (hoje); sem hoje, sempre */
  const entraCampo = (S, c, ym, hoje) => { if (c.renda === "extra") return !hoje || ym === hoje ? S.extra : 0; const r = S.renda.find(x => x.id === c.renda); return r ? r.v : 0; };
  const temRenda = (S, c) => c.renda === "extra" || S.renda.some(r => r.id === c.renda);
  /* ordem de vencimento: com dia primeiro, do menor para o maior; empate pelo nome */
  const porVenc = (a, b) => (a.venc || 99) - (b.venc || 99) || String(a.n).localeCompare(String(b.n), "pt-BR");
  /* As despesas separadas por campo, cada grupo em ordem de vencimento, com quanto entra, quanto sai no mês e a sobra.
     Despesas sem campo (ou com um campo que não existe mais) ficam no grupo "sem". Grupos em ordem do dia em que caem. */
  function porCampo(S, ym, hoje) {
    const grupos = S.campos.map(c => ({ campo: c, dia: diaDoCampo(c, ym), entra: entraCampo(S, c, ym, hoje), itens: [] })).sort((a, b) => a.dia - b.dia);
    const sem = { campo: null, dia: 0, entra: 0, itens: [] };
    S.fixos.forEach(f => (grupos.find(g => g.campo.id === f.campo) || sem).itens.push(f));
    grupos.concat([sem]).forEach(g => {
      g.itens.sort(porVenc); const at = g.itens.filter(f => ativoNoMes(f, ym));
      g.lo = at.reduce((a, f) => a + loNoMes(S, f, ym), 0); g.hi = at.reduce((a, f) => a + hiNoMes(S, f, ym), 0); g.sobra = g.entra - g.hi;
    });
    return { grupos, sem };
  }
  /* Sugere em qual campo pagar cada despesa, no mês ym:
     1. pelo vencimento: o último campo que cai até o dia do vencimento naquele mês (o mais tarde possível sem atrasar); vencimento
        antes do primeiro campo vai para o último (o do mês anterior); sem vencimento entra depois, onde sobrar mais;
     2. pelos valores: se um campo não fecha (sai mais do que entra), passa despesas dele para um campo anterior (pagar antes nunca
        atrasa; tenta do mais perto para o mais longe), enquanto couber lá. Variáveis contam no máximo.
     Campo do Extra a receber (entra uma vez) só recebe despesas que terminam naquele mês (única, última parcela); campo sem renda
     ligada não é equilibrado (não se sabe quanto entra). Não muda nada: devolve o mapa id → campo, as mudanças e como cada campo fica. */
  function sugerirCampos(S, ym, hoje) {
    if (!S.campos.length) return null;
    const cs = S.campos.map(c => ({ id: c.id, n: c.n, dia: diaDoCampo(c, ym), entra: entraCampo(S, c, ym, hoje), tem: temRenda(S, c), extra: c.renda === "extra" }))
      .sort((a, b) => a.dia - b.dia), N = cs.length;
    const hi = f => hiNoMes(S, f, ym), idx = {}, sobra = cs.map(x => x.entra), at = f => ativoNoMes(f, ym);
    const pode = (f, i) => !cs[i].extra || (at(f) && fimDe(f) === ym);
    const alvo = f => { const ok = cs.map((x, i) => i).filter(i => pode(f, i)); if (!ok.length) return 0; let k = -1; ok.forEach(i => { if (cs[i].dia <= f.venc) k = i; }); return k < 0 ? ok[ok.length - 1] : k; };
    const semDia = [];
    S.fixos.forEach(f => { if (!f.venc) { semDia.push(f); return; } const k = alvo(f); idx[f.id] = k; if (at(f)) sobra[k] -= hi(f); });
    semDia.slice().sort((a, b) => hi(b) - hi(a)).forEach(f => {
      let k = -1; sobra.forEach((v, i) => { if (pode(f, i) && (k < 0 || v > sobra[k])) k = i; }); if (k < 0) k = 0;
      if (!at(f)) { const atual = cs.findIndex(x => x.id === f.campo); if (atual > -1) k = atual; }
      idx[f.id] = k; if (at(f)) sobra[k] -= hi(f);
    });
    for (let volta = 0; volta < 200 && N > 1; volta++) {
      const k = sobra.findIndex((v, i) => cs[i].tem && v < 0); if (k < 0) break;
      const falta = -sobra[k]; let feito = false;
      for (let passo = 1; passo < N && !feito; passo++) {
        const p = (k - passo + N) % N, cabe = sobra[p];
        const cand = S.fixos.filter(f => idx[f.id] === k && at(f) && pode(f, p) && hi(f) > 0 && hi(f) <= cabe);
        if (!cand.length) continue;
        const resolve = cand.filter(f => hi(f) >= falta).sort((a, b) => hi(a) - hi(b))[0];
        const f = resolve || cand.sort((a, b) => hi(b) - hi(a))[0];
        idx[f.id] = p; sobra[k] += hi(f); sobra[p] -= hi(f); feito = true;
      }
      if (!feito) break;
    }
    const mapa = {}; S.fixos.forEach(f => { mapa[f.id] = cs[idx[f.id]].id; });
    const mudancas = S.fixos.filter(f => mapa[f.id] !== f.campo).map(f => ({ id: f.id, n: f.n, de: f.campo, para: mapa[f.id] }));
    return { mapa, mudancas, campos: cs.map((x, i) => ({ id: x.id, n: x.n, entra: x.entra, sobra: sobra[i] })) };
  }

  /* ---------- previsão ----------
     Começa no saldo de hoje + extra a receber + o que falta receber neste mês − o que falta pagar neste mês (aba Mês).
     Cada mês seguinte: soma a renda e tira os gastos fixos ligados daquele mês, gastos de faixa (mínimo no melhor caso,
     máximo no pior), dia a dia e juros do cheque especial (sobre o que estiver negativo, até o limite). Pendências que você deve saem no início. */
  function calcular(S, hojeYM) {
    const meses = horizonte(S.meta && S.meta.mes, hojeYM), N = meses.length;
    const renda = S.renda.reduce((a, r) => a + r.v, 0);
    const c0 = custoMes(S, meses[0]), fix = c0.fix, lo = c0.lo, hi = c0.hi;
    const pend = S.pend.reduce((a, p) => a + (p.pago ? 0 : p.v), 0);
    const taxa = (S.juros || 0) / 100;
    const sobra = c => renda - fix - c - S.dia;
    const resto = restoDoMes(S, hojeYM);
    const custos = meses.map(m => custoMes(S, m));
    function serie(pior) {
      let a = S.saldo + S.extra + resto.receber - resto.fix - (pior ? resto.hi : resto.lo), j = 0; const acc = [a];
      for (let i = 0; i < N; i++) { const neg = a < 0 ? (S.limite > 0 ? Math.min(-a, S.limite) : -a) : 0, ji = Math.round(neg * taxa); j += ji; a = a + renda - custos[i].fix - (pior ? custos[i].hi : custos[i].lo) - S.dia - ji; acc.push(a); }
      return { acc, fin: acc.map(v => v - pend), j };
    }
    const P = serie(true), M = serie(false), meta = (S.meta && S.meta.v) || 0;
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
    const cm = custoMes(S, ym), fix = cm.fix, media = cm.med, hi = cm.hi;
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

  /* ---------- lançamento rápido, categorias e histórico do saldo (10/12/2026) ----------
     lanc: gastos e receitas lançados no Início: {id, d (AAAA-MM-DD), v (centavos; negativo = gasto), cat, obs, em (quando foi lançado)}.
     cats: categorias {id, n, tipo: "gasto"|"receita", desp}; desp = id da despesa do planejamento que a categoria vai gastando.
     movs: o resto do que mexeu no saldo (conta paga, renda recebida, saldo corrigido à mão): {id, d, em, v, t: "conta"|"renda"|"ajuste", txt}.
     apagados: ids de lançamentos e movimentos apagados de propósito (a junção com o outro aparelho não traz de volta). */
  const catsPadrao = () => [
    ["cg-alim", "Alimentação"], ["cg-merc", "Mercado"], ["cg-transp", "Transporte"], ["cg-lazer", "Lazer"], ["cg-saude", "Saúde"], ["cg-casa", "Casa"], ["cg-outros", "Outros"]
  ].map(([id, n]) => ({ id, n, tipo: "gasto", desp: "" })).concat([
    ["cr-extra", "Salário extra"], ["cr-freela", "Freela"], ["cr-presente", "Presente"], ["cr-outros", "Outros"]
  ].map(([id, n]) => ({ id, n, tipo: "receita", desp: "" })));
  const lancDoMes = (S, ym) => (S.lanc || []).filter(l => l.d.slice(0, 7) === ym);
  /* quanto já foi lançado em cada despesa ligada, no mês: {idDespesa: centavos gastos} (receita na categoria desconta) */
  function gastoLigado(S, ym) {
    const out = {}, desp = {};
    (S.cats || []).forEach(c => { if (c.tipo === "gasto" && c.desp && (S.fixos || []).some(f => f.id === c.desp)) desp[c.id] = c.desp; });
    lancDoMes(S, ym).forEach(l => { const k = desp[l.cat]; if (k) out[k] = (out[k] || 0) - l.v; });
    Object.keys(out).forEach(k => { if (out[k] <= 0) delete out[k]; });
    return out;
  }
  /* orçamento do mês: cada despesa ligada com o que já foi gasto e o máximo; e os gastos fora do orçamento */
  function orcamento(S, ym) {
    const g = gastoLigado(S, ym), pago = ((S.meses || {})[ym] || {}).pago || {}, ligadas = {};
    (S.cats || []).forEach(c => { if (c.tipo === "gasto" && c.desp) (ligadas[c.desp] = ligadas[c.desp] || []).push(c); });
    const itens = (S.fixos || []).filter(f => ligadas[f.id] && ativoNoMes(f, ym)).map(f => {
      const gasto = g[f.id] || 0, lo = loNoMes(S, f, ym), hi = hiNoMes(S, f, ym);
      return { desp: f.id, n: f.n, cats: ligadas[f.id].map(c => c.id), nomes: ligadas[f.id].map(c => c.n), gasto, lo, hi, falta: Math.max(0, hi - gasto), passou: Math.max(0, gasto - hi), pago: !!pago[f.id] };
    });
    const dentro = {}; itens.forEach(i => i.cats.forEach(c => { dentro[c] = 1; }));
    const ls = lancDoMes(S, ym);
    const fora = ls.filter(l => l.v < 0 && !dentro[l.cat]).reduce((a, l) => a - l.v, 0);
    const receitas = ls.filter(l => l.v > 0).reduce((a, l) => a + l.v, 0);
    return { itens, fora, receitas, gastos: ls.filter(l => l.v < 0).reduce((a, l) => a - l.v, 0) };
  }
  /* uso de cada categoria (para pôr as mais usadas primeiro) */
  function usoCats(S) { const u = {}; (S.lanc || []).forEach(l => { u[l.cat] = (u[l.cat] || 0) + 1; }); return u; }
  /* Histórico do saldo: lançamentos + movimentos, do mais novo para o mais antigo (por dia e, no mesmo dia, pela hora em que
     foi registrado). O saldo depois de cada linha é calculado de trás para frente a partir do saldo de hoje, então sempre
     bate com ele, mesmo depois de apagar ou corrigir um lançamento. inicio = o saldo antes da primeira linha. */
  function historico(S) {
    const nomeCat = id => { const c = (S.cats || []).find(x => x.id === id); return c ? c.n : "Sem categoria"; };
    const its = (S.lanc || []).map(l => ({ id: l.id, d: l.d, em: l.em, v: l.v, tipo: "lanc", cat: l.cat, txt: nomeCat(l.cat), obs: l.obs }))
      .concat((S.movs || []).map(m => ({ id: m.id, d: m.d, em: m.em, v: m.v, tipo: m.t, cat: "", txt: m.txt, obs: "" })))
      .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.em - a.em));
    let s = S.saldo;
    its.forEach(i => { i.saldo = s; s -= i.v; });
    return { itens: its, inicio: { saldo: s, d: its.length ? its[its.length - 1].d : "" } };
  }
  /* resumo de um mês do histórico: o que entrou, o que saiu (ajustes à mão ficam de fora) e saídas por categoria */
  function resumoHist(itens, ym) {
    const doMes = itens.filter(i => i.d.slice(0, 7) === ym && i.tipo !== "ajuste"), cats = {};
    doMes.forEach(i => { if (i.v >= 0) return; const k = i.tipo === "lanc" ? i.txt : i.tipo === "conta" ? "Contas do mês" : i.txt; cats[k] = (cats[k] || 0) - i.v; });
    return { entrou: doMes.filter(i => i.v > 0).reduce((a, i) => a + i.v, 0), saiu: doMes.filter(i => i.v < 0).reduce((a, i) => a - i.v, 0),
      cats: Object.keys(cats).map(n => ({ n, v: cats[n] })).sort((a, b) => b.v - a.v), n: doMes.length };
  }

  /* ---------- dados ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const cent = x => (num(x) ? Math.round(x) : 0);
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "i" + Math.random().toString(36).slice(2, 9);
  /* limites altos de propósito (só contra arquivo quebrado): os antigos, 60 por lista e 300 compras, cortavam o item
     mais novo, que entra no fim (bug de 07/12/2026) */
  const lista = (a, f) => (Array.isArray(a) ? a.filter(o => o && typeof o === "object").slice(0, 2000).map(f) : []);
  const padrao = () => ({ v: 1, atualizado: 0, saldo: 0, saldoEm: "", extra: 0, limite: 0, juros: 7, dia: 0, meta: { v: 0, mes: "" }, renda: [], faixas: [], fixos: [], campos: [], pend: [], conf: [], meses: {}, extrato: [], tab: "", cen: "conservador", cenCfg: cenPadrao(), verba: [], compras: [], lanc: [], cats: catsPadrao(), movs: [], apagados: [] });
  /* Valida um estado (do aparelho, de arquivo ou da sincronização) */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-financeiro" && src.dados) src = src.dados;
    ["saldo", "extra", "limite", "dia"].forEach(k => { o[k] = cent(src[k]); });
    /* saldoEm: dia em que o saldo de hoje foi digitado ou mexido pelas contas pagas (08/12/2026) */
    o.saldoEm = okData(src.saldoEm) ? src.saldoEm : "";
    o.juros = num(src.juros) ? Math.max(0, Math.min(30, src.juros)) : 7;
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    const mt = src.meta && typeof src.meta === "object" ? src.meta : {};
    o.meta = { v: cent(mt.v), mes: okMes(mt.mes) ? mt.mes : "" };
    o.renda = lista(src.renda, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), nota: str(r.nota, 90) }));
    const dia = x => (num(x) && x >= 1 && x <= 31 ? Math.round(x) : 0);
    o.fixos = lista(src.fixos, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), on: r.on !== false, nota: str(r.nota, 90), desde: okMes(r.desde) ? r.desde : "",
      tipo: TIPOS.indexOf(r.tipo) > -1 ? r.tipo : "fixa", max: Math.max(0, cent(r.max)), venc: dia(r.venc), ate: okMes(r.ate) ? r.ate : "",
      parc: num(r.parc) ? Math.max(0, Math.min(600, Math.round(r.parc))) : 0, campo: str(r.campo, 20) }));
    /* gastos que variam do formato antigo viram despesas variáveis, com o mesmo id (os pagamentos marcados continuam valendo) */
    lista(src.faixas, r => r).forEach(r => {
      const id = str(r.id, 20) || uid(); if (o.fixos.some(f => f.id === id)) return;
      const a = cent(r.min), b = cent(r.max);
      o.fixos.push({ id, n: str(r.n, 60), v: Math.min(a, b), on: true, nota: str(r.nota, 90), desde: "", tipo: "variavel", max: Math.max(a, b), venc: 0, ate: "", parc: 0, campo: "" });
    });
    o.campos = lista(src.campos, r => { const tipo = r.tipo === "dia" ? "dia" : "util"; return { id: str(r.id, 20) || uid(), n: str(r.n, 40), tipo, d: dia(r.d) || (tipo === "dia" ? 20 : 5), renda: str(r.renda, 20) }; }).slice(0, 12);
    o.pend = lista(src.pend, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 60), v: cent(r.v), pago: r.pago === true, nota: str(r.nota, 90) }));
    o.conf = lista(src.conf, r => ({ id: str(r.id, 20) || uid(), t: str(r.t, 200), ok: r.ok === true }));
    const ms = src.meses && typeof src.meses === "object" ? src.meses : {};
    Object.keys(ms).filter(okMes).sort().slice(-120).forEach(k => {
      const m = ms[k] || {}, rec = {}, pago = {}, val = {}, obs = {};
      Object.keys(m.rec || {}).slice(0, 2000).forEach(i => { if (typeof m.rec[i] === "string") rec[i.slice(0, 20)] = m.rec[i].slice(0, 20); });
      Object.keys(m.pago || {}).slice(0, 2000).forEach(i => { if (m.pago[i] === true) pago[i.slice(0, 20)] = true; });
      /* val: valor de verdade da conta naquele mês (null = voltou ao previsto); obs: observação ("" = apagada). Guardam o vazio
         para a junção com o outro aparelho não trazer de volta o que foi apagado */
      Object.keys(m.val || {}).slice(0, 2000).forEach(i => { const x = m.val[i]; if (x === null || num(x)) val[i.slice(0, 20)] = x === null ? null : Math.max(0, Math.round(x)); });
      Object.keys(m.obs || {}).slice(0, 2000).forEach(i => { if (typeof m.obs[i] === "string") obs[i.slice(0, 20)] = m.obs[i].slice(0, 200); });
      o.meses[k] = { rec, pago, val, obs };
    });
    o.extrato = (Array.isArray(src.extrato) ? src.extrato : []).filter(t => t && okData(t.d) && num(t.v)).slice(-3000).map(t => ({ d: t.d, n: str(t.n, 80), v: Math.round(t.v), c: str(t.c, 30) || "outros" }));
    o.tab = okMes(src.tab) ? src.tab : "";
    o.cen = CENARIOS.indexOf(src.cen) > -1 ? src.cen : "conservador";
    const cc = src.cenCfg && typeof src.cenCfg === "object" ? src.cenCfg : {}, pc = (x, d, mx) => (num(x) ? Math.max(0, Math.min(mx, Math.round(x))) : d);
    o.cenCfg = { cons: { r: pc((cc.cons || {}).r, 3, 90), c: pc((cc.cons || {}).c, 10, 300) }, pess: { r: pc((cc.pess || {}).r, 25, 90), c: pc((cc.pess || {}).c, 50, 300) } };
    o.verba = lista(src.verba, r => { const modo = r.modo === "pct" ? "pct" : "valor"; return { id: str(r.id, 20) || uid(), n: str(r.n, 40), modo, v: modo === "pct" ? pc(r.v, 0, 100) : Math.max(0, cent(r.v)), compra: r.compra === true }; });
    o.compras = (Array.isArray(src.compras) ? src.compras : []).filter(r => r && typeof r === "object").slice(0, 5000).map(r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 80), preco: Math.max(0, cent(r.preco)), link: okLink(r.link), cat: str(r.cat, 20), feito: okData(r.feito) ? r.feito : "" }));
    /* lançamento rápido, categorias e histórico (10/12/2026). Sem a lista de categorias (arquivo antigo), entram as padrão,
       sempre com os mesmos ids (dois aparelhos chegam às mesmas). Lista vazia de propósito continua vazia. */
    const em = x => (num(x) && x > 0 ? Math.round(x) : 0);
    o.lanc = (Array.isArray(src.lanc) ? src.lanc : []).filter(r => r && typeof r === "object" && okData(r.d) && num(r.v) && r.v !== 0).slice(-10000)
      .map(r => ({ id: str(r.id, 20) || uid(), d: r.d, v: Math.round(r.v), cat: str(r.cat, 20), obs: str(r.obs, 200), em: em(r.em) }));
    o.cats = Array.isArray(src.cats) ? lista(src.cats, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 40), tipo: r.tipo === "receita" ? "receita" : "gasto", desp: r.tipo === "receita" ? "" : str(r.desp, 20) })).slice(0, 100) : catsPadrao();
    o.movs = (Array.isArray(src.movs) ? src.movs : []).filter(r => r && typeof r === "object" && okData(r.d) && num(r.v) && r.v !== 0).slice(-10000)
      .map(r => ({ id: str(r.id, 20) || uid(), d: r.d, em: em(r.em), v: Math.round(r.v), t: ["conta", "renda", "ajuste"].indexOf(r.t) > -1 ? r.t : "ajuste", txt: str(r.txt, 120) }));
    o.apagados = (Array.isArray(src.apagados) ? src.apagados : []).filter(x => typeof x === "string" && x).map(x => x.slice(0, 20)).slice(-20000);
    return o;
  }
  /* Junta dois aparelhos: valores e listas do mais recente; meses juntam os pagamentos marcados; extratos se somam sem repetir. */
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const o = JSON.parse(JSON.stringify(novo));
    Object.keys(velho.meses || {}).forEach(k => {
      const v = velho.meses[k], n = o.meses[k];
      o.meses[k] = n ? { rec: Object.assign({}, v.rec, n.rec), pago: Object.assign({}, v.pago, n.pago), val: Object.assign({}, v.val, n.val), obs: Object.assign({}, v.obs, n.obs) } : JSON.parse(JSON.stringify(v));
    });
    o.extrato = juntarExtrato(velho.extrato || [], o.extrato || []);
    /* lançamentos e movimentos juntam pelo id; o apagado num aparelho continua apagado. O saldo é o do aparelho mais recente:
       o que só o outro lançou (ou só o outro apagou) acerta o saldo pela diferença, senão o dinheiro sumiria ou contaria duas vezes. */
    const apN = new Set(novo.apagados || []), apV = new Set(velho.apagados || []), apag = new Set([...apN, ...apV]);
    let delta = 0;
    ["lanc", "movs"].forEach(k => {
      const nov = o[k] || [], idsN = new Set(nov.map(x => x.id));
      // só o outro aparelho lançou: entra, e o valor entra no saldo
      (velho[k] || []).forEach(x => { if (!idsN.has(x.id) && !apag.has(x.id)) { nov.push(JSON.parse(JSON.stringify(x))); delta += x.v; } });
      // só o outro aparelho apagou: sai, e o valor sai do saldo (lá ele já tinha sido devolvido)
      o[k] = nov.filter(x => { if (!apag.has(x.id)) return true; if (apV.has(x.id) && !apN.has(x.id)) delta -= x.v; return false; });
    });
    o.saldo = (o.saldo || 0) + delta;
    o.apagados = [...apag].slice(-20000);
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    return o;
  }

  const F = { valMes, loNoMes, hiNoMes, TIPOS, TIPO_NOMES, fimDe, parcelaNoMes, vMin, vMax, custoMes, feriados, diaUtil, diaDoCampo, descCampo, entraCampo, temRenda, porVenc, porCampo, sugerirCampos, difMeses, ativoNoMes, fixosDoMes, somaFixos, restoDoMes, parseValor, fmt, fmt0, simples, pad, isoHoje, okData, okMes, somaMes, nomeMes, curtoMes, horizonte, calcular, lerExtratoCSV, juntarExtrato, resumoExtrato, saldoDiario, uid, padrao, limpar, mesclar, CENARIOS, CEN_NOMES, cenPadrao, cenario, distribuirVerba, filaCompras, verbaSugerida, okLink, catsPadrao, lancDoMes, gastoLigado, orcamento, usoCats, historico, resumoHist };
  if (typeof module !== "undefined" && module.exports) module.exports = F; else raiz.FinLogica = F;
})(typeof window !== "undefined" ? window : this);
