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
  /* Gasto planejado (10/12/2026): ainda não saiu do saldo, então sai aqui (plan); se a categoria é ligada a uma despesa, ele também
     gasta o orçamento dela, como um lançamento (dentro do orçamento, a previsão não muda; só o que passar pesa). */
  function restoDoMes(S, ym) {
    const d = (S.meses && S.meses[ym]) || { rec: {}, pago: {} };
    const receber = S.renda.reduce((a, r) => a + (String(d.rec[r.id] || "").trim() ? 0 : r.v), 0);
    const pl = planMes(S, ym, true);
    const c = custoMes(S, ym, d.pago, gastoLigado(S, ym, pl));
    return { receber, fix: c.fix, lo: c.lo, hi: c.hi, plan: somaPlan(pl) };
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
    /* gastos planejados de cada mês (os deste mês já estão em resto.plan) */
    const planos = meses.map(m => planMes(S, m, false));
    const custos = meses.map((m, i) => custoMes(S, m, {}, gastoLigado(S, m, planos[i])));
    function serie(pior) {
      let a = S.saldo + S.extra + resto.receber - resto.fix - (pior ? resto.hi : resto.lo) - resto.plan, j = 0; const acc = [a];
      for (let i = 0; i < N; i++) { const neg = a < 0 ? (S.limite > 0 ? Math.min(-a, S.limite) : -a) : 0, ji = Math.round(neg * taxa); j += ji; a = a + renda - custos[i].fix - (pior ? custos[i].hi : custos[i].lo) - S.dia - ji - somaPlan(planos[i]); acc.push(a); }
      const cx = totalCaixas(S);
      return { acc, fin: acc.map(v => v - pend + cx), j };
    }
    const P = serie(true), M = serie(false), meta = (S.meta && S.meta.v) || 0;
    const pior = P.fin[N], melhor = M.fin[N];
    const estado = pior >= meta ? "good" : melhor >= meta ? "warn" : "bad";
    const passaLimite = S.limite > 0 ? P.acc.findIndex(v => v < -S.limite) : -1;
    return { meses, N, renda, fix, lo, hi, pend, resto, sobraPior: sobra(hi), sobraMelhor: sobra(lo), P, M, pior, melhor, meta, estado, falta: Math.max(0, meta - pior), passaLimite };
  }

  /* ---------- extrato ----------
     O extrato do banco fica em S.extrato ({d, n, v, c}) e é escrito pelo fechamento de domingo direto no arquivo de dados.
     A importação de CSV, o gráfico e o resumo saíram em 14/12/2026 (o dono nunca usou); os dados continuam e entram na
     junção, no "Com o seu dinheiro" da trilha e no relatório. */
  const chaveTx = t => t.d + "|" + t.n + "|" + t.v;
  /* junta um extrato novo ao que já existe, sem repetir lançamentos */
  function juntarExtrato(velho, novo) {
    const m = new Map(); velho.concat(novo).forEach(t => m.set(chaveTx(t), t));
    return [...m.values()].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)).slice(-3000);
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
  /* extra: outros gastos que contam no mês (os planejados) */
  function gastoLigado(S, ym, extra) {
    const out = {}, desp = {};
    (S.cats || []).forEach(c => { if (c.tipo === "gasto" && c.desp && (S.fixos || []).some(f => f.id === c.desp)) desp[c.id] = c.desp; });
    lancDoMes(S, ym).concat(extra || []).forEach(l => { const k = desp[l.cat]; if (k) out[k] = (out[k] || 0) - l.v; });
    Object.keys(out).forEach(k => { if (out[k] <= 0) delete out[k]; });
    return out;
  }
  /* orçamento do mês: cada despesa ligada com o que já foi gasto e o máximo; e os gastos fora do orçamento */
  /* hojeYM: mês de hoje (os planejados atrasados contam nele). plan = planejado na despesa; falta já desconta o planejado */
  function orcamento(S, ym, hojeYM) {
    const pl = planMes(S, ym, ym === hojeYM), gp = gastoLigado(S, ym, pl), g = gastoLigado(S, ym), pago = ((S.meses || {})[ym] || {}).pago || {}, ligadas = {};
    (S.cats || []).forEach(c => { if (c.tipo === "gasto" && c.desp) (ligadas[c.desp] = ligadas[c.desp] || []).push(c); });
    const itens = (S.fixos || []).filter(f => ligadas[f.id] && ativoNoMes(f, ym)).map(f => {
      const gasto = g[f.id] || 0, plan = Math.max(0, (gp[f.id] || 0) - gasto), lo = loNoMes(S, f, ym), hi = hiNoMes(S, f, ym);
      return { desp: f.id, n: f.n, cats: ligadas[f.id].map(c => c.id), nomes: ligadas[f.id].map(c => c.n), gasto, plan, lo, hi, falta: Math.max(0, hi - gasto - plan), passou: Math.max(0, gasto - hi), pago: !!pago[f.id] };
    });
    const dentro = {}; itens.forEach(i => i.cats.forEach(c => { dentro[c] = 1; }));
    const ls = lancDoMes(S, ym);
    const fora = ls.filter(l => l.v < 0 && !dentro[l.cat]).reduce((a, l) => a - l.v, 0);
    const receitas = ls.filter(l => l.v > 0).reduce((a, l) => a + l.v, 0);
    const planFora = pl.filter(l => !dentro[l.cat]).reduce((a, l) => a - l.v, 0);
    return { itens, fora, receitas, gastos: ls.filter(l => l.v < 0).reduce((a, l) => a - l.v, 0), planFora, plan: somaPlan(pl) };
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
    const doMes = itens.filter(i => i.d.slice(0, 7) === ym && i.tipo !== "ajuste" && i.tipo !== "caixa"), cats = {};
    doMes.forEach(i => { if (i.v >= 0) return; const k = i.tipo === "lanc" ? i.txt : i.tipo === "conta" ? "Contas do mês" : i.txt; cats[k] = (cats[k] || 0) - i.v; });
    return { entrou: doMes.filter(i => i.v > 0).reduce((a, i) => a + i.v, 0), saiu: doMes.filter(i => i.v < 0).reduce((a, i) => a - i.v, 0),
      cats: Object.keys(cats).map(n => ({ n, v: cats[n] })).sort((a, b) => b.v - a.v), n: doMes.length };
  }

  /* ---------- gasto planejado e "Dá para gastar?" (10/12/2026) ----------
     plan: gastos que a pessoa pretende fazer, com data: {id, d, v (centavos, negativo), cat, obs, em}. Não mexem no saldo de hoje;
     entram na previsão, no saldo até o próximo pagamento e no orçamento da categoria. No dia, o app pergunta se saiu: confirmar
     vira lançamento (e o planejado vai para apagados); "não gastei" só apaga. Planejado com data que já passou conta como de hoje. */
  const planMes = (S, ym, atual) => (S.plan || []).filter(p => (atual ? p.d.slice(0, 7) <= ym : p.d.slice(0, 7) === ym));
  const somaPlan = ps => ps.reduce((a, p) => a - p.v, 0);
  const nomeCatDe = (S, id) => { const c = (S.cats || []).find(x => x.id === id); return c ? c.n || "Sem nome" : "Sem categoria"; };
  const diasNoMes = ym => new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate();
  const somaDia = (d, n) => { const [a, m, x] = d.split("-").map(Number); return isoHoje(new Date(a, m - 1, x + n)); };
  /* próximo dia de pagamento depois de "depois" (campos com renda ligada; o Extra, que entra uma vez, não conta) */
  function proximoPag(S, depois) {
    const cs = (S.campos || []).filter(c => c.renda && c.renda !== "extra" && temRenda(S, c)); if (!cs.length) return null;
    let ym = depois.slice(0, 7);
    for (let k = 0; k < 3; k++, ym = somaMes(ym, 1)) {
      const ds = cs.map(c => ({ d: ym + "-" + pad(diaDoCampo(c, ym)), c })).filter(x => x.d > depois).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
      if (ds.length) return { d: ds[0].d, n: ds[0].c.n || "Pagamento", campo: ds[0].c.id };
    }
    return null;
  }
  /* Saldo dia a dia de hoje até a véspera do próximo pagamento depois de "apos" (sem campos de pagamento: até o fim do mês).
     Sai cada conta não paga no dia do vencimento (atrasada ou sem mês pago: hoje), no máximo (pior caso), menos o que já foi
     lançado ou planejado na categoria ligada; contas sem dia e o dia a dia se espalham pelos dias do mês; os planejados saem no dia
     deles; pagamentos no meio do caminho entram (se a renda daquele mês ainda não foi anotada). Ponto mais baixo e juros do limite. */
  function saldoAte(S, hoje, apos, pagDado) {
    apos = okData(apos) && apos > hoje ? apos : hoje;
    const pag = pagDado !== undefined ? pagDado : proximoPag(S, apos), hYM = hoje.slice(0, 7);
    let fim = pag ? somaDia(pag.d, -1) : apos.slice(0, 7) + "-" + pad(diasNoMes(apos.slice(0, 7)));
    const teto = somaDia(hoje, 75); if (fim > teto) fim = teto; if (fim < hoje) fim = hoje;
    const ev = {}, add = (d, n, v, t, id, ym) => { if (v) (ev[d] = ev[d] || []).push(id ? { n, v, t, id, ym } : { n, v, t }); };
    /* caixinha com destino (18/12/2026): o dinheiro guardado volta no dia da conta que ela paga */
    const cxResta = {}; (S.caixas || []).forEach(c => { if (c.paga) cxResta[c.id] = caixaSaldo(S, c); });
    const daCaixa = (d, f, v) => (S.caixas || []).forEach(c => { if (c.paga !== f.id || !(cxResta[c.id] > 0) || v <= 0) return; const x = Math.min(cxResta[c.id], v); cxResta[c.id] -= x; v -= x; add(d, "Da caixinha " + (c.n || ""), x, "caixa", c.id, d.slice(0, 7)); });
    const espalha = (de, ate, ult, v, n, t) => {   // reparte v pelos dias de "de" até o fim do mês, e soma só os que caem até "ate"
      const ym = de.slice(0, 7), d0 = +de.slice(8), qt = ult - d0 + 1; let tot = 0;
      for (let i = 0; i < qt; i++) { const d = ym + "-" + pad(d0 + i); if (d > ate) break; const x = Math.round(v * (i + 1) / qt) - Math.round(v * i / qt); tot += x; add(d, n, -x, t); }
      return tot;   // o que caiu até "ate"
    };
    for (let ym = hYM; ym <= fim.slice(0, 7); ym = somaMes(ym, 1)) {
      const m = (S.meses && S.meses[ym]) || {}, pago = m.pago || {}, rec = m.rec || {}, ult = diasNoMes(ym), primeiro = ym === hYM ? hoje : ym + "-01";
      const g = gastoLigado(S, ym, planMes(S, ym, ym === hYM));
      fixosDoMes(S, ym).forEach(f => {
        if (pago[f.id]) return; const v = Math.max(0, hiNoMes(S, f, ym) - (g[f.id] || 0)); if (!v) return;
        if (!f.venc) { const na = espalha(primeiro, fim, ult, v, "Gastos sem dia", "dia"); if (primeiro <= fim) daCaixa(primeiro, f, na); return; }
        let d = ym + "-" + pad(Math.min(f.venc, ult)); if (d < primeiro) d = primeiro;
        if (d <= fim) { add(d, f.n || "Conta sem nome", -v, "conta", f.id, ym); daCaixa(d, f, v); }
      });
      if (S.dia > 0) espalha(primeiro, fim, ult, ym === hYM ? Math.round(S.dia * (ult - +hoje.slice(8) + 1) / ult) : S.dia, "Dia a dia", "dia");
      (S.campos || []).forEach(c => {
        const d = ym + "-" + pad(diaDoCampo(c, ym)); if (d <= hoje || d > fim) return;
        if (c.renda === "extra") { if (ym === hYM && S.extra > 0) add(d, c.n || "Extra", S.extra, "renda"); return; }
        const r = S.renda.find(x => x.id === c.renda); if (!r || !r.v || String(rec[r.id] || "").trim()) return;
        add(d, c.n || r.n || "Renda", r.v, "renda");
      });
    }
    (S.plan || []).forEach(p => { const d = p.d < hoje ? hoje : p.d; if (d <= fim) add(d, nomeCatDe(S, p.cat) + (p.obs ? " · " + p.obs : ""), p.v, p.id === "__teste" ? "teste" : "plan", p.id === "__teste" ? "" : p.id, d.slice(0, 7)); });
    const taxa = (S.juros || 0) / 100 / 30, dias = []; let s = S.saldo, juros = 0, min = null;
    for (let d = hoje; d <= fim; d = somaDia(d, 1)) {
      const es = ev[d] || [], v = es.reduce((a, e) => a + e.v, 0); s += v; dias.push({ d, v, s, ev: es });
      if (!min || s < min.s) min = { d, s };
      if (s < 0) juros += Math.round((S.limite > 0 ? Math.min(-s, S.limite) : -s) * taxa);
    }
    return { hoje, fim, pag, dias, min, juros, negativo: min.s < 0, passaLimite: min.s < -(S.limite || 0) };
  }
  /* Sobra livre do mês: o "Pode gastar" do cenário escolhido, menos os gastos fora do orçamento (lançados e planejados) e o que passou
     do máximo nas despesas ligadas, mais as receitas lançadas. */
  function livreMes(S, ym, hYM) {
    const base = cenario(S, S.cen, ym).livre, lig = {}, pl = planMes(S, ym, ym === hYM);
    (S.cats || []).forEach(c => { if (c.tipo === "gasto" && c.desp && (S.fixos || []).some(f => f.id === c.desp)) lig[c.id] = 1; });
    let fora = 0, receitas = 0, passou = 0;
    lancDoMes(S, ym).concat(pl).forEach(l => { if (l.v < 0 && !lig[l.cat]) fora -= l.v; else if (l.v > 0) receitas += l.v; });
    const g = gastoLigado(S, ym, pl);
    Object.keys(g).forEach(id => { const f = S.fixos.find(x => x.id === id); if (f && ativoNoMes(f, ym)) passou += Math.max(0, g[id] - hiNoMes(S, f, ym)); });
    return { base, fora, passou, receitas, resta: base - fora - passou + receitas };
  }
  const ddmm = d => d.slice(8) + "/" + d.slice(5, 7);
  /* Dá para gastar? g = {v (centavos), d (dia), cat}. Responde nível 0 (não prejudica), 1 (dá, mas tem custo) ou 2 (prejudica),
     com os motivos, e o teto: o maior valor (redondo) que fica todo no verde. Não grava nada. */
  function viabilidade(S, g, hoje) {
    const d = okData(g.d) && g.d > hoje ? g.d : hoje, ym = d.slice(0, 7), hYM = hoje.slice(0, 7), lim = S.limite || 0;
    const com = x => Object.assign({}, S, { plan: (S.plan || []).concat(x > 0 ? [{ id: "__teste", d, v: -x, cat: g.cat || "", obs: "", em: 0 }] : []) });
    const cat = (S.cats || []).find(c => c.id === g.cat && c.tipo === "gasto");
    const desp = cat && cat.desp ? (S.fixos || []).find(f => f.id === cat.desp && ativoNoMes(f, ym)) : null;
    const a = saldoAte(S, hoje, d), p0 = calcular(S, hYM), l0 = livreMes(S, ym, hYM), meta = (S.meta && S.meta.v) || 0;
    const g0 = desp ? gastoLigado(S, ym, planMes(S, ym, ym === hYM))[desp.id] || 0 : 0, falta = desp ? Math.max(0, hiNoMes(S, desp, ym) - g0) : 0;
    const vb = cat ? orcamentoVerba(S, ym, hYM).find(i => i.id === cat.id) || null : null;
    const ateTxt = a.pag ? "até o " + a.pag.n + " (" + ddmm(a.pag.d) + ")" : "até o fim do mês";
    function avaliar(x) {
      const S2 = com(x), it = [], b = saldoAte(S2, hoje, d);
      // 1. dinheiro até o próximo pagamento
      const contaNoDia = (b.dias.find(z => z.d === b.min.d) || { ev: [] }).ev.filter(e => e.t === "conta").map(e => e.n)[0];
      const onde = fmt(b.min.s) + " em " + ddmm(b.min.d) + (contaNoDia ? ", quando sai " + contaNoDia : "");
      if (!b.negativo) it.push({ k: "saldo", nivel: 0, t: "Contas em dia " + ateTxt, txt: "O saldo não fica negativo. Ponto mais baixo: " + fmt(b.min.s) + " em " + ddmm(b.min.d) + "." });
      else if (b.passaLimite) it.push({ k: "saldo", nivel: 2, t: lim > 0 ? "Passa do limite do cheque especial" : "Falta dinheiro para as contas", txt: (a.passaLimite ? "Mesmo sem esse gasto já faltava. " : "") + "O saldo chega a " + onde + (lim > 0 ? " (limite de " + fmt(lim) + ")." : ".") });
      else it.push({ k: "saldo", nivel: 1, t: a.negativo ? "Aumenta o uso do cheque especial" : "Entra no cheque especial", txt: "O saldo chega a " + onde + ". Juros de cerca de " + fmt(Math.max(0, b.juros - a.juros)) + " a mais " + ateTxt + "." });
      // 2. meta
      if (meta > 0) {
        const p1 = x > 0 ? calcular(S2, hYM).pior : p0.pior, mm = nomeMes(p0.meses[p0.N - 1]);
        if (p1 >= meta) it.push({ k: "meta", nivel: 0, t: "Mantém a meta", txt: "No pior caso ainda sobra " + fmt(p1 - meta) + " acima da meta em " + mm + "." });
        else if (p1 === p0.pior) it.push({ k: "meta", nivel: 0, t: "Não mexe na meta", txt: "Este gasto fica depois de " + mm + "." });
        else if (p0.pior >= meta) it.push({ k: "meta", nivel: 2, t: "Atrasa a meta", txt: "No pior caso passa a faltar " + fmt(meta - p1) + " para a meta em " + mm + "." });
        else it.push({ k: "meta", nivel: 1, t: "A meta fica mais longe", txt: "Ela já não fechava no pior caso (faltavam " + fmt(meta - p0.pior) + "); passa a faltar " + fmt(meta - p1) + "." });
      }
      // 3. orçamento da categoria
      if (desp) {
        if (x <= falta) it.push({ k: "orc", nivel: 0, t: "Cabe no orçamento de " + (desp.n || "Sem nome"), txt: "Ainda sobram " + fmt(falta - x) + " nele em " + nomeMes(ym).toLowerCase() + "." });
        else it.push({ k: "orc", nivel: 1, t: "Passa do orçamento de " + (desp.n || "Sem nome"), txt: "Passa " + fmt(x - falta) + " (faltavam " + fmt(falta) + " em " + nomeMes(ym).toLowerCase() + ")." });
      }
      // 3b. verba da categoria (categorias com verba, 14/12/2026)
      if (vb) {
        if (x <= vb.falta) it.push({ k: "verba", nivel: 0, t: "Cabe na verba de " + (vb.n || "Sem nome"), txt: "Ainda sobram " + fmt(vb.falta - x) + " nela em " + nomeMes(ym).toLowerCase() + "." });
        else it.push({ k: "verba", nivel: 1, t: "Passa da verba de " + (vb.n || "Sem nome"), txt: "Passa " + fmt(x - vb.falta) + " (faltavam " + fmt(vb.falta) + " em " + nomeMes(ym).toLowerCase() + ")." });
      }
      // 4. sobra livre do mês
      const l1 = x > 0 ? livreMes(S2, ym, hYM) : l0;
      if (l1.resta === l0.resta) { if (desp) it.push({ k: "livre", nivel: 0, t: "Não mexe na sobra livre do mês", txt: "Sai do orçamento da categoria." }); }
      else if (l1.resta >= 0) it.push({ k: "livre", nivel: 0, t: "Cabe na sobra livre do mês", txt: "Ficam " + fmt(l1.resta) + " livres em " + nomeMes(ym).toLowerCase() + "." });
      else if (l0.resta > 0) it.push({ k: "livre", nivel: 1, t: "Passa da sobra livre do mês", txt: "Passa " + fmt(-l1.resta) + " do que sobra livre em " + nomeMes(ym).toLowerCase() + " (pode gastar " + fmt(l0.base) + ", já foram " + fmt(l0.fora + l0.passou) + ")." });
      else it.push({ k: "livre", nivel: 1, t: "A sobra livre do mês já acabou", txt: "Em " + nomeMes(ym).toLowerCase() + " já não sobrava nada livre (" + fmt(l0.resta) + ")." });
      return { nivel: it.reduce((m, i) => Math.max(m, i.nivel), 0), itens: it.sort((p, q) => q.nivel - p.nivel), ate: b };
    }
    const v = Math.max(0, Math.round(g.v || 0)), r = avaliar(v);
    // teto: maior valor que fica no verde (de real em real), arredondado para baixo
    let teto = 0;
    if (avaliar(100).nivel === 0) {
      let lo = 1, hi = 2; while (hi < 10000000 && avaliar(hi * 100).nivel === 0) { lo = hi; hi *= 2; }
      while (hi - lo > 1) { const mid = Math.floor((lo + hi) / 2); if (avaliar(mid * 100).nivel === 0) lo = mid; else hi = mid; }
      teto = (lo >= 100 ? Math.floor(lo / 10) * 10 : lo >= 20 ? Math.floor(lo / 5) * 5 : lo) * 100;
    }
    return { nivel: r.nivel, itens: r.itens, ate: r.ate, teto, d, v };
  }

  /* ---------- categorias com verba (14/12/2026) ----------
     A verba do mês (o "Pode gastar" do cenário, repartido em ordem) é dada às categorias de gasto: cada item de S.verba aponta
     para uma categoria pelo id ({id, modo, v, compra}). Os envelopes antigos viram categorias com o mesmo id no limpar, então a
     fila de compras (compras[].cat) continua ligada. O nome vem da categoria (o n do item fica só como reserva). */
  const verbaCats = S => (S.verba || []).map(v => { const c = (S.cats || []).find(x => x.id === v.id); return Object.assign({}, v, { n: c ? c.n : v.n }); });
  /* sugestão de verba em categorias (14/12/2026): usa a categoria de gasto com o mesmo nome (sem diferença de maiúsculas)
     ou cria uma; o que já tinha verba com esse nome mantém o id, para a fila de compras continuar ligada. Não muda S. */
  function verbaSugeridaCats(S) {
    const cats = (S.cats || []).map(c => Object.assign({}, c)), mesmo = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
    const verba = verbaSugerida().map(v => {
      const velho = (S.verba || []).find(x => mesmo(x.n, v.n) || mesmo((cats.find(c => c.id === x.id) || {}).n, v.n));
      const c = velho && cats.find(x => x.id === velho.id) || cats.find(x => x.tipo === "gasto" && mesmo(x.n, v.n));
      if (c) v.id = c.id; else if (velho) v.id = velho.id;
      if (!cats.some(x => x.id === v.id)) cats.push({ id: v.id, n: v.n, tipo: "gasto", desp: "" });
      return v;
    });
    return { verba, cats };
  }
  /* verba de cada categoria no mês: o que recebe, o que já foi lançado (e planejado) nela, quanto falta ou passou */
  /* refYM: mês cujas contas definem a verba. No mês atual é o primeiro mês da previsão, o mesmo do "Pode gastar"
     (que usa um mês inteiro de contas), para a verba das categorias somar o que o cartão mostra. */
  function orcamentoVerba(S, ym, hojeYM, refYM) {
    const d = distribuirVerba(cenario(S, S.cen, refYM || (ym === hojeYM ? somaMes(hojeYM, 1) : ym)).livre, verbaCats(S)), pl = planMes(S, ym, ym === hojeYM), ls = lancDoMes(S, ym);
    return d.itens.map(i => {
      const gasto = ls.filter(l => l.cat === i.id).reduce((a, l) => a - l.v, 0), plan = pl.filter(l => l.cat === i.id).reduce((a, l) => a - l.v, 0);
      return Object.assign({}, i, { gasto: Math.max(0, gasto), plan, falta: Math.max(0, i.recebe - gasto - plan), passou: Math.max(0, gasto + plan - i.recebe) });
    });
  }

  /* ---------- Livre até o próximo pagamento, dia de pagamento, próximas contas, caixinhas e conferir com o banco (18/12/2026) ----------
     O Início responde uma pergunta: quanto dá para gastar até o próximo pagamento. Livre = o ponto mais baixo do saldo dia a dia até a
     véspera do próximo pagamento que ainda não caiu (saldo − contas não pagas − planejados + caixinhas que pagam uma conta). O dia a dia
     não é descontado: o Livre é o dinheiro do dia a dia, e o "por dia" mostra o ritmo. */
  const rendaNoMes = (S, ym, id) => String((((S.meses || {})[ym] || {}).rec || {})[id] || "").trim();
  /* próximo pagamento que ainda não caiu (pula o campo cuja renda do mês já foi anotada) */
  function proximoPagReal(S, hoje) {
    const cs = (S.campos || []).filter(c => c.renda && c.renda !== "extra" && temRenda(S, c)); if (!cs.length) return null;
    let ym = hoje.slice(0, 7);
    for (let k = 0; k < 4; k++, ym = somaMes(ym, 1)) {
      const ds = cs.map(c => ({ d: ym + "-" + pad(diaDoCampo(c, ym)), c })).filter(x => x.d > hoje && !rendaNoMes(S, ym, x.c.renda))
        .sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
      if (ds.length) { const r = S.renda.find(x => x.id === ds[0].c.renda); return { d: ds[0].d, n: ds[0].c.n || (r && r.n) || "Pagamento", campo: ds[0].c.id, renda: ds[0].c.renda }; }
    }
    return null;
  }
  const caixaSaldo = (S, c) => (c ? c.ini : 0) - (S.movs || []).filter(m => m.t === "caixa" && c && m.cx === c.id).reduce((a, m) => a + m.v, 0);
  const totalCaixas = S => (S.caixas || []).reduce((a, c) => a + caixaSaldo(S, c), 0);
  /* contas e planejados até "fim" que ainda não saíram, para a lista "Próximas contas" (cada uma com id e mês, para agir nela) */
  function contasAte(S, hoje, fim) {
    const out = [], hYM = hoje.slice(0, 7);
    for (let ym = hYM; ym <= fim.slice(0, 7); ym = somaMes(ym, 1)) {
      const m = (S.meses && S.meses[ym]) || {}, pago = m.pago || {}, ult = diasNoMes(ym), g = gastoLigado(S, ym, planMes(S, ym, ym === hYM));
      fixosDoMes(S, ym).forEach(f => {
        if (pago[f.id]) return; const v = Math.max(0, hiNoMes(S, f, ym) - (g[f.id] || 0)); if (!v) return;
        let d = f.venc ? ym + "-" + pad(Math.min(f.venc, ult)) : ""; if (d && d > fim) return;
        out.push({ t: "conta", id: f.id, ym, n: f.n || "Conta sem nome", v, d, atrasada: !!d && d < hoje, tipo: f.tipo });
      });
    }
    (S.plan || []).forEach(p => { if (p.d <= fim) out.push({ t: "plan", id: p.id, ym: p.d.slice(0, 7), n: nomeCatDe(S, p.cat) + (p.obs ? " · " + p.obs : ""), v: -p.v, d: p.d, atrasada: p.d < hoje }); });
    return out.sort((a, b) => ((a.d || "9") < (b.d || "9") ? -1 : (a.d || "9") > (b.d || "9") ? 1 : 0));
  }
  function livreAte(S, hoje) {
    /* o dia a dia (S.dia) não entra: o Livre é ele */
    const pag = proximoPagReal(S, hoje), a = saldoAte(Object.assign({}, S, { dia: 0 }), hoje, hoje, pag);
    const ev = [].concat(...a.dias.map(x => x.ev)), soma = t => ev.filter(e => e.t === t).reduce((x, e) => x + e.v, 0);
    const livre = a.min.s, dias = a.dias.length;
    return { pag, fim: a.fim, dias, livre, porDia: livre > 0 ? Math.floor(livre / dias) : 0, saldo: S.saldo,
      contas: (-soma("conta") - soma("dia")) || 0, plan: -soma("plan") || 0, caixa: soma("caixa") || 0, entra: soma("renda") || 0, min: a.min,
      negativo: a.negativo, passaLimite: a.passaLimite, juros: a.juros, lista: contasAte(S, hoje, a.fim) };
  }
  /* dia de pagamento: campos deste mês cujo dia já chegou e cuja renda ainda não foi anotada (e o extra a receber, no dia dele) */
  function pagamentosPendentes(S, hoje) {
    const ym = hoje.slice(0, 7), out = [];
    (S.campos || []).forEach(c => {
      const d = ym + "-" + pad(diaDoCampo(c, ym)); if (d > hoje) return;
      if (c.renda === "extra") { if (S.extra > 0) out.push({ campo: c.id, renda: "extra", n: c.n || "Extra a receber", d, previsto: S.extra }); return; }
      const r = S.renda.find(x => x.id === c.renda); if (!r || !r.v || rendaNoMes(S, ym, r.id)) return;
      out.push({ campo: c.id, renda: r.id, n: c.n || r.n || "Pagamento", d, previsto: r.v });
    });
    return out.sort((a, b) => (a.d < b.d ? -1 : 1));
  }
  const garanteMes = (S, ym) => { S.meses = S.meses || {}; const m = S.meses[ym] = S.meses[ym] || {}; ["rec", "pago", "val", "obs"].forEach(k => { m[k] = m[k] || {}; }); return m; };
  const novoMov = (S, hoje, v, t, txt, extra) => { const m = Object.assign({ id: uid(), d: hoje, em: Date.now(), v, t, txt: str(txt, 120) }, extra || {}); S.movs.push(m); S.saldo += v; S.saldoEm = hoje; return m; };
  /* tira um movimento ou lançamento (Desfazer): sai da lista, vai para apagados e o valor volta ao saldo */
  function desfazerMov(S, id) {
    for (const k of ["movs", "lanc"]) { const i = (S[k] || []).findIndex(x => x.id === id); if (i > -1) { S.saldo -= S[k][i].v; S[k].splice(i, 1); S.apagados.push(id); return true; } }
    return false;
  }
  /* "Caiu o pagamento?": anota o valor de verdade no mês (aba Mês) e soma no saldo a diferença; fixar = contar com esse valor nos
     próximos meses. Extra: zera o "Extra a receber" e soma no saldo. Devolve o que precisa para desfazer. */
  function registrarRenda(S, hoje, rendaId, valor, fixar) {
    const ym = hoje.slice(0, 7), v = Math.max(0, Math.round(valor || 0)), volta = { rendaId, ym, mov: null };
    if (rendaId === "extra") {
      volta.extra = S.extra; S.extra = 0;
      if (v) volta.mov = novoMov(S, hoje, v, "renda", "Recebido · Extra").id;
      return volta;
    }
    const r = S.renda.find(x => x.id === rendaId); if (!r) return null;
    const m = garanteMes(S, ym), antes = parseValor(m.rec[r.id] || "");
    volta.rec = m.rec[r.id]; volta.rv = r.v;
    m.rec[r.id] = simples(v);
    if (v - antes) volta.mov = novoMov(S, hoje, v - antes, "renda", (v - antes > 0 ? "Recebido" : "Corrigido") + " · " + (r.n || "renda")).id;
    if (fixar) r.v = v;
    return volta;
  }
  function voltarRenda(S, vo) {
    if (!vo) return; if (vo.mov) desfazerMov(S, vo.mov);
    if (vo.rendaId === "extra") { S.extra = vo.extra; return; }
    const r = S.renda.find(x => x.id === vo.rendaId), m = garanteMes(S, vo.ym);
    /* grava o vazio em vez de apagar a chave: a junção com a nuvem traria o valor de volta (achado do guardião, 19/12/2026) */
    m.rec[vo.rendaId] = vo.rec === undefined ? "" : vo.rec;
    if (r) r.v = vo.rv;
  }
  /* conta deste mês que não vai acontecer, que muda de valor ou que passa para o mês que vem. Cada uma devolve só o que mexeu
     daquela conta (valor e observação do mês, a despesa criada ou o mês da única) para o Desfazer. Antes devolvia a foto
     inteira dos meses e das despesas, e apagava o que chegasse do outro aparelho nesses segundos (guardião, 19/12/2026). */
  const antesConta = (S, ym, id) => { const m = (S.meses || {})[ym] || {}; return { ym, id, val: (m.val || {})[id], obs: (m.obs || {})[id] }; };
  function voltarConta(S, a) {
    if (!a) return;
    /* grava o vazio (val null, obs ""): apagar a chave deixaria a junção trazer de volta o valor da nuvem */
    const m = garanteMes(S, a.ym); m.val[a.id] = a.val === undefined ? null : a.val; m.obs[a.id] = a.obs === undefined ? "" : a.obs;
    if (a.novo) { const i = (S.fixos || []).findIndex(x => x.id === a.novo); if (i > -1) S.fixos.splice(i, 1); }
    if (a.desde !== undefined) { const f = (S.fixos || []).find(x => x.id === a.id); if (f) f.desde = a.desde; }
  }
  function pularNoMes(S, ym, id) {
    const a = antesConta(S, ym, id), m = garanteMes(S, ym); m.val[id] = 0; m.obs[id] = "Não vai ter este mês"; return a;
  }
  function mudarValorMes(S, ym, id, v) {
    const a = antesConta(S, ym, id), m = garanteMes(S, ym); m.val[id] = Math.max(0, Math.round(v || 0)); return a;
  }
  /* passa o valor deste mês para o mês que vem: a única muda de mês; as outras ficam zeradas neste mês e ganham uma única no próximo */
  function adiarConta(S, ym, id) {
    const f = (S.fixos || []).find(x => x.id === id); if (!f) return null;
    const a = antesConta(S, ym, id), n = somaMes(ym, 1), v = hiNoMes(S, f, ym);
    if (f.tipo === "unica") { a.desde = f.desde; f.desde = n; return a; }
    const m = garanteMes(S, ym); m.val[id] = 0; m.obs[id] = "Passou para " + nomeMes(n).toLowerCase();
    if (v > 0) S.fixos.push({ id: a.novo = uid(), n: str((f.n || "Conta") + " (de " + curtoMes(ym).toLowerCase() + ")", 80), v, on: true, nota: str("Passou de " + nomeMes(ym).toLowerCase() + (f.nota ? " · " + f.nota : ""), 90), desde: n, tipo: "unica", max: 0, venc: f.venc || 0, ate: "", parc: 0, campo: f.campo || "" });
    return a;
  }
  /* caixinhas: guardar tira do saldo, tirar devolve; não é gasto nem conta paga */
  function novaCaixa(S, n, paga, ini) {
    const c = { id: uid(), n: str(n || "Caixinha", 40), paga: str(paga || "", 20), ini: Math.max(0, Math.round(ini || 0)), em: Date.now() };
    S.caixas = S.caixas || []; S.caixas.push(c); return c;
  }
  function guardarCaixa(S, hoje, id, v) {
    const c = (S.caixas || []).find(x => x.id === id); v = Math.round(v || 0); if (!c || v <= 0) return null;
    return novoMov(S, hoje, -v, "caixa", "Guardado · " + (c.n || "caixinha"), { cx: c.id });
  }
  function tirarCaixa(S, hoje, id, v) {
    const c = (S.caixas || []).find(x => x.id === id); v = Math.min(Math.round(v || 0), caixaSaldo(S, c)); if (!c || v <= 0) return null;
    return novoMov(S, hoje, v, "caixa", "Resgatado · " + (c.n || "caixinha"), { cx: c.id });
  }
  /* conferir com o banco: a diferença vira lançamentos nas categorias escolhidas (partes: [{cat, v > 0}]); o que sobrar vira ajuste.
     O saldo fica igual ao do banco. Devolve o que precisa para desfazer. */
  function aplicarConferencia(S, hoje, banco, partes) {
    banco = Math.round(banco || 0); const dif = banco - S.saldo, sinal = dif < 0 ? -1 : 1, volta = { saldo: S.saldo, saldoEm: S.saldoEm, ids: [] };
    let resto = Math.abs(dif);
    (partes || []).forEach(p => {
      const v = Math.min(Math.round(p.v || 0), resto); if (!(v > 0) || !p.cat) return;
      const l = { id: uid(), d: hoje, v: sinal * v, cat: str(p.cat, 20), obs: "Conferido com o banco", em: Date.now() };
      S.lanc.push(l); volta.ids.push(l.id); resto -= v;
    });
    if (resto) { const m = { id: uid(), d: hoje, em: Date.now(), v: sinal * resto, t: "ajuste", txt: "Conferido com o banco" }; S.movs.push(m); volta.ids.push(m.id); }
    S.saldo = banco; S.saldoEm = hoje;
    return volta;
  }
  function voltarConferencia(S, vo) {
    if (!vo) return;
    /* tira só o que a conferência criou, pela diferença: voltar o saldo inteiro apagaria o que a sincronização somou
       nesse meio-tempo (guardião, 19/12/2026) */
    vo.ids.forEach(id => desfazerMov(S, id));
    S.saldoEm = vo.saldoEm;
  }
  /* aviso de sincronização no Início (19/12/2026): a Samanta marcada como paga em 18/12 nunca chegou à nuvem (nenhuma
     sincronização entre 08:12 de 18/12 e 07:59 de 19/12) e o dono não tinha como saber. token = sincronização ligada;
     base = "atualizado" da última sincronização que deu certo (atlas:financeiro:sync); atualizado = do estado; agora em ms.
     null = tudo certo; "sem" = este aparelho não sincroniza e tem dados; "pendente" = mudança há mais de 2 min sem ir para a nuvem. */
  function avisoSync(token, base, atualizado, agora) {
    const at = num(atualizado) ? atualizado : 0, b = num(base) ? base : 0;
    if (!token) return at ? { tipo: "sem" } : null;
    if (at > b && agora - at > 2 * 60 * 1000) return { tipo: "pendente", desde: at };
    return null;
  }
  /* ---------- extrato nas categorias (25/12/2026) ----------
     O extrato usa os nomes do banco ("99 (corridas)", "Bar e adega"). Aqui cada linha acha a categoria do dono: primeiro pelo nome
     igual, depois por palavras. Conta fixa, transferência, renda, juros e caixinha ficam de fora (já entram em outro lugar). */
  const semAc = x => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const PALAVRAS = [
    [/\b(99|uber|corrida|onibus|metro|trem|bilhete|combustivel|posto|estacionamento)/, ["transporte"]],
    [/\b(bar\b|adega|zig|evento|balada|show|cinema|ingresso|cerveja)/, ["sair", "lazer"]],
    [/\b(mercado|supermercado|hortifruti|acougue)/, ["mercado", "alimentacao"]],
    [/\b(lanche|mercearia|restaurante|ifood|padaria|comida|alimentacao)/, ["alimentacao", "dia a dia"]],
    [/\b(farmacia|drogaria|remedio|medico|consulta|dentista)/, ["saude"]],
    [/\b(barbeiro|cabelo|roupa|perfume|aparencia)/, ["aparencia"]],
    [/\b(compras? online|google|streaming|assinatura|saque|outros)/, ["outros"]]
  ];
  const FORA_EXTRATO = /salario|entrada|juros|iof|limite|divida|emprestimo|caixinha|pix para|transfer|recarga|celular|\bmae\b|\bpai\b/;
  function catDoExtrato(S, linha) {
    const gastos = (S.cats || []).filter(c => c.tipo === "gasto"), k = semAc(linha.c), igual = gastos.find(c => semAc(c.n) === k);
    if (igual) return igual.id;
    if (FORA_EXTRATO.test(k)) return null;
    if ((S.fixos || []).some(f => { const n = semAc(f.n); return n.length > 3 && (k.indexOf(n) > -1 || n.indexOf(k) > -1); })) return null;
    for (const [re, nomes] of PALAVRAS) if (re.test(k)) for (const n of nomes) { const c = gastos.find(x => semAc(x.n) === n); if (c) return c.id; }
    return null;
  }
  /* quanto o extrato mostra em cada categoria no mês e até que dia ele vai */
  function extratoCats(S, ym) {
    const l = (S.extrato || []).filter(x => x.d.slice(0, 7) === ym), out = { por: {}, de: "", ate: "", semCat: 0 };
    l.forEach(x => {
      if (!out.de || x.d < out.de) out.de = x.d; if (x.d > out.ate) out.ate = x.d;
      if (x.v >= 0) return; const c = catDoExtrato(S, x);
      if (c) out.por[c] = (out.por[c] || 0) - x.v; else if (!FORA_EXTRATO.test(semAc(x.c))) out.semCat += -x.v;
    });
    return out;
  }
  /* gasto por categoria no mês de hoje: verba (o que a categoria pede no cenário deste mês), lançado, extrato e planejado.
     Nos dias que o extrato cobre, vale o maior entre o lançado e o extrato: a mesma compra está nos dois e não conta duas vezes. */
  function gastoCats(S, hoje) {
    const ym = hoje.slice(0, 7), d = distribuirVerba(cenario(S, S.cen, ym).livre, verbaCats(S)), ls = lancDoMes(S, ym), pl = planMes(S, ym, true), ex = extratoCats(S, ym);
    const lanca = (id, f) => Math.max(0, ls.filter(l => l.cat === id && f(l)).reduce((a, l) => a - l.v, 0)), coberto = l => ex.ate && l.d >= ex.de && l.d <= ex.ate;
    const gastoDe = id => { const den = lanca(id, coberto), e = ex.por[id] || 0; return { gasto: lanca(id, l => !coberto(l)) + Math.max(den, e), ext: Math.max(0, e - den) }; };
    const planDe = id => pl.filter(p => p.cat === id).reduce((a, p) => a - p.v, 0);
    const itens = d.itens.map(i => {
      const g = gastoDe(i.id), plan = planDe(i.id);
      return { id: i.id, n: i.n, verba: i.quer, gasto: g.gasto, ext: g.ext, plan, falta: Math.max(0, i.quer - g.gasto - plan), passou: i.quer > 0 ? Math.max(0, g.gasto + plan - i.quer) : 0 };
    });
    /* categoria de gasto sem verba, mas com gasto no mês: aparece também (sem limite, então sem "passou") */
    (S.cats || []).forEach(c => {
      if (c.tipo !== "gasto" || itens.some(i => i.id === c.id)) return;
      const g = gastoDe(c.id), plan = planDe(c.id);
      if (g.gasto || plan) itens.push({ id: c.id, n: c.n, verba: 0, gasto: g.gasto, ext: g.ext, plan, falta: 0, passou: 0, semVerba: true });
    });
    /* Livre negativo: a verba vira promessa sem dinheiro. As categorias continuam aparecendo, mas travadas. */
    const travado = livreAte(S, hoje).livre < 0, ordem = ordemDinheiro(S, hoje);
    itens.forEach(i => { if (/^invest/.test(semAc(i.n)) && ordem.passo !== "investir") i.espera = ordem.passo; });
    return { itens, somaFalta: itens.reduce((a, i) => a + i.falta, 0), extAte: ex.ate, semCat: ex.semCat, travado, ordem };
  }
  /* A ordem do dinheiro: sair do limite (juros de 7% ao mês não têm investimento que pague), reserva de um mês de contas, investir.
     A reserva é o que está nas caixinhas que não pagam conta. */
  function ordemDinheiro(S, hoje) {
    const contas = cenario(S, "previsto", hoje.slice(0, 7)).contas, livres = (S.caixas || []).filter(c => !c.paga).reduce((a, c) => a + Math.max(0, caixaSaldo(S, c)), 0);
    const limite = Math.max(0, -S.saldo), falta = Math.max(0, contas - livres);
    return { passo: limite ? "limite" : falta ? "reserva" : "investir", limite, reserva: livres, meta: contas, falta, juros: S.juros || 0 };
  }

  /* ---------- Trilha do dinheiro (14/12/2026) ----------
     Lições de fim de semana: módulos > etapas (uma por semana, ~25 min) > lições (leitura + perguntas). O conteúdo fica em
     trilha-conteudo.js (window.FinTrilhaConteudo); aqui só o progresso, que é dado do dono e sincroniza.
     trilha: {feitas: {etapa: data}, missoes: {etapa: data}, resp: {pergunta: {n, ok, nivel, ult, prox}}, atual}
     atual (a etapa em andamento, salva a cada passo): null | {e, passo ("aq", "l0", "q0", ..., "fim"), y (rolagem), aq: [perguntas
     do aquecimento, fixadas no começo], r: {pergunta: opção escolhida}, ok, tot (acertos e respondidas na etapa), ini (data)}.
     Revisão espaçada: acertou sobe de nível e volta em 7, 21 e 56 dias; no nível 4 não volta mais; errou volta no próximo aquecimento. */
  const INTERVALOS = [7, 21, 56];
  const trilhaPadrao = () => ({ feitas: {}, missoes: {}, resp: {}, atual: null });
  function etapasDe(C) {
    const out = []; ((C && C.modulos) || []).forEach((m, mi) => (m.etapas || []).forEach((e, ei) => out.push({ id: e.id, m: mi, i: ei, mod: m, et: e })));
    return out;
  }
  /* pergunta → etapa (para o aquecimento e para achar a pergunta pelo id) */
  function perguntasDe(C) {
    const out = {}; etapasDe(C).forEach(x => (x.et.licoes || []).forEach((l, li) => (l.perguntas || []).forEach(q => { out[q.id] = { q, e: x.id, l: li }; })));
    return out;
  }
  const etapaAtual = (T, C) => etapasDe(C).find(x => !(T.feitas || {})[x.id]) || null;
  function progressoTrilha(T, C) {
    const es = etapasDe(C), feitas = es.filter(x => (T.feitas || {})[x.id]).length;
    return { feitas, prontas: es.length, total: Math.max((C && C.total) || 0, es.length) };
  }
  /* passos de uma etapa: aquecimento (se houver), cada lição seguida das perguntas dela, fim */
  function passosEtapa(et, temAq) {
    const p = temAq ? ["aq"] : [];
    (et.licoes || []).forEach((l, i) => { p.push("l" + i); if ((l.perguntas || []).length) p.push("q" + i); });
    p.push("fim"); return p;
  }
  /* perguntas que vencem até hoje, de outras etapas: as erradas primeiro, depois as que venceram há mais tempo */
  function aquecimento(T, C, eId, hoje, max) {
    const qs = perguntasDe(C), r = T.resp || {};
    return Object.keys(r).filter(id => qs[id] && qs[id].e !== eId && r[id].prox && r[id].prox <= hoje)
      .sort((a, b) => (r[a].ok === r[b].ok ? (r[a].prox < r[b].prox ? -1 : r[a].prox > r[b].prox ? 1 : 0) : r[a].ok ? 1 : -1))
      .slice(0, max || 5);
  }
  /* registra uma resposta (muda T) e devolve o registro da pergunta */
  function responder(T, qid, certo, hoje) {
    T.resp = T.resp || {};
    const r = Object.assign({ n: 0, ok: false, nivel: 0, ult: "", prox: "" }, T.resp[qid]);
    r.n++; r.ok = !!certo; r.ult = hoje;
    if (certo) { r.nivel = Math.min(4, r.nivel + 1); r.prox = r.nivel <= 3 ? somaDia(hoje, INTERVALOS[r.nivel - 1]) : ""; }
    else { r.nivel = 0; r.prox = hoje; }
    T.resp[qid] = r; return r;
  }
  /* revisão avulsa (sem etapa): as que venceram, menos as respondidas hoje; as erradas hoje voltam no próximo aquecimento,
     não na mesma hora */
  const paraRevisar = (T, C, hoje, max) => aquecimento(T, C, "", hoje, 999).filter(id => T.resp[id].ult !== hoje).slice(0, max || 999);
  const vencendo = (T, C, hoje) => paraRevisar(T, C, hoje).length;
  function limparTrilha(t) {
    const o = trilhaPadrao(); if (!t || typeof t !== "object") return o;
    const chave = k => typeof k === "string" && k && k.length <= 30;
    ["feitas", "missoes"].forEach(k => { const x = t[k] && typeof t[k] === "object" ? t[k] : {}; Object.keys(x).slice(0, 5000).forEach(e => { if (chave(e) && okData(x[e])) o[k][e] = x[e]; }); });
    const rs = t.resp && typeof t.resp === "object" ? t.resp : {};
    Object.keys(rs).slice(0, 20000).forEach(q => {
      const r = rs[q]; if (!chave(q) || !r || typeof r !== "object") return;
      o.resp[q] = { n: num(r.n) ? Math.max(0, Math.round(r.n)) : 0, ok: r.ok === true, nivel: num(r.nivel) ? Math.max(0, Math.min(4, Math.round(r.nivel))) : 0, ult: okData(r.ult) ? r.ult : "", prox: okData(r.prox) ? r.prox : "" };
    });
    const a = t.atual;
    if (a && typeof a === "object" && chave(a.e) && /^(aq|l\d{1,2}|q\d{1,2}|fim)$/.test(a.passo)) {
      const r = {}; Object.keys(a.r && typeof a.r === "object" ? a.r : {}).slice(0, 200).forEach(q => { if (chave(q) && num(a.r[q])) r[q] = Math.max(0, Math.min(9, Math.round(a.r[q]))); });
      o.atual = { e: a.e, passo: a.passo, y: num(a.y) ? Math.max(0, Math.round(a.y)) : 0, aq: (Array.isArray(a.aq) ? a.aq : []).filter(chave).slice(0, 10), r,
        ok: num(a.ok) ? Math.max(0, Math.round(a.ok)) : 0, tot: num(a.tot) ? Math.max(0, Math.round(a.tot)) : 0, ini: okData(a.ini) ? a.ini : "" };
    }
    return o;
  }
  /* junta dois aparelhos: etapas e missões feitas se somam; cada pergunta fica com a resposta mais recente; a etapa em
     andamento é a do aparelho mais recente (n) */
  function mesclarTrilha(n, v) {
    n = limparTrilha(n); v = limparTrilha(v);
    const o = { feitas: Object.assign({}, v.feitas, n.feitas), missoes: Object.assign({}, v.missoes, n.missoes), resp: Object.assign({}, v.resp), atual: n.atual };
    Object.keys(n.resp).forEach(q => { const a = n.resp[q], b = o.resp[q]; if (!b || a.ult > b.ult || (a.ult === b.ult && a.n >= b.n)) o.resp[q] = a; });
    return o;
  }
  /* "Com o seu dinheiro": texto com {0}, {1}... no lugar dos valores (centavos), para a tela formatar (e o olhinho esconder).
     null quando faltam dados. */
  function seuDinheiro(S, chave, hoje) {
    const hYM = (hoje || isoHoje()).slice(0, 7), prox = somaMes(hYM, 1), renda = (S.renda || []).reduce((a, r) => a + r.v, 0);
    const taxa = String(S.juros || 0).replace(".", ",") + "%";
    if (chave === "juros") {
      const pm = {}; (S.extrato || []).filter(t => t.v < 0 && /juros|iof/i.test(t.c + " " + t.n)).forEach(t => { const k = t.d.slice(0, 7); pm[k] = (pm[k] || 0) - t.v; });
      const ks = Object.keys(pm).sort().slice(-3); if (!ks.length) return null;
      const vals = ks.map(k => pm[k]), tot = vals.reduce((a, x) => a + x, 0), media = tot / ks.length;
      return { txt: "A taxa cadastrada no seu Financeiro é " + taxa + " ao mês. Nos últimos " + ks.length + " meses do extrato, juros e IOF do limite levaram " + vals.map((x, i) => "{" + i + "}").join(", ") + ". Somando, {" + vals.length + "}: no ritmo de uns {" + (vals.length + 1) + "} por ano, só por ficar no vermelho.", vals: vals.concat([tot, Math.round(media * 12 / 1000) * 1000]) };
    }
    if (chave === "contas" || chave === "sobra") {
      if (!renda) return null; const c = custoMes(S, prox), contas = c.fix + c.hi, pct = Math.round(contas / renda * 100);
      return { txt: "Somando as suas rendas, entram {0} por mês. As contas de " + nomeMes(prox).toLowerCase() + " levam {1}: " + pct + "% do que entra. Sobram {2} para o dia a dia e para todo o resto.", vals: [renda, contas, renda - contas] };
    }
    if (chave === "hora") {
      if (!renda) return null;
      return { txt: "Com {0} por mês e 220 horas de trabalho (a jornada de 44 horas por semana), cada hora sua vale cerca de {1}. Um gasto de {2} custa umas " + String(Math.round(5000 / (renda / 220) * 10) / 10).replace(".", ",") + " horas de trabalho.", vals: [renda, Math.round(renda / 220), 5000] };
    }
    if (chave === "limite") {
      if (!S.limite && S.saldo >= 0) return null;
      if (S.saldo >= 0) return { txt: "Hoje o seu saldo está positivo ({0}): nenhum juro do limite correndo.", vals: [S.saldo] };
      const uso = Math.min(-S.saldo, S.limite || -S.saldo);
      return { txt: "Hoje você usa {0} do limite. A " + taxa + " ao mês, se ficar assim, isso custa cerca de {1} por mês, ou {2} em um ano com juros compostos.", vals: [uso, Math.round(uso * (S.juros || 0) / 100), Math.round(uso * (Math.pow(1 + (S.juros || 0) / 100, 12) - 1))] };
    }
    if (chave === "gastos") {
      const c = {}; (S.extrato || []).filter(t => t.v < 0 && t.d.slice(0, 7) === hYM).forEach(t => { c[t.c] = (c[t.c] || 0) - t.v; });
      lancDoMes(S, hYM).filter(l => l.v < 0).forEach(l => { const n = nomeCatDe(S, l.cat); c[n] = (c[n] || 0) - l.v; });
      const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 3); if (!top.length) return null;
      return { txt: "Neste mês, as maiores saídas foram: " + top.map((n, i) => n + " ({" + i + "})").join(", ") + ".", vals: top.map(n => c[n]) };
    }
    if (chave === "verba") {
      const d = distribuirVerba(cenario(S, S.cen, prox).livre, verbaCats(S)); if (!d.itens.length) return null;
      return { txt: "Do que sobra em " + nomeMes(prox).toLowerCase() + " ({0}), a sua verba vai nesta ordem: " + d.itens.map((x, i) => (x.n || "Sem nome") + " {" + (i + 1) + "}").join(", ") + ".", vals: [Math.max(0, cenario(S, S.cen, prox).livre)].concat(d.itens.map(x => x.recebe)) };
    }
    return null;
  }
  /* taxa de juros ao mês embutida num parcelado: à vista = parcela × (1 − (1 + i)^−n) / i, primeira parcela daqui a um mês */
  function taxaParcelado(vista, n, parcela) {
    if (!(vista > 0 && n > 0 && parcela > 0) || parcela * n <= vista) return 0;
    const vp = i => parcela * (1 - Math.pow(1 + i, -n)) / i; let lo = 1e-9, hi = 5;
    for (let k = 0; k < 200; k++) { const mid = (lo + hi) / 2; if (vp(mid) > vista) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  /* ---------- dados ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const cent = x => (num(x) ? Math.round(x) : 0);
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "i" + Math.random().toString(36).slice(2, 9);
  /* limites altos de propósito (só contra arquivo quebrado): os antigos, 60 por lista e 300 compras, cortavam o item
     mais novo, que entra no fim (bug de 07/12/2026) */
  const lista = (a, f) => (Array.isArray(a) ? a.filter(o => o && typeof o === "object").slice(0, 2000).map(f) : []);
  const padrao = () => ({ v: 1, atualizado: 0, saldo: 0, saldoEm: "", extra: 0, limite: 0, juros: 7, dia: 0, meta: { v: 0, mes: "" }, renda: [], faixas: [], fixos: [], campos: [], pend: [], conf: [], meses: {}, extrato: [], tab: "", cen: "conservador", cenCfg: cenPadrao(), verba: [], compras: [], lanc: [], cats: catsPadrao(), movs: [], plan: [], apagados: [], trilha: trilhaPadrao(), caixas: [], mud: {} });
  /* Quando cada parte foi mexida (17/12/2026). Antes, a junção ficava com o arquivo inteiro do aparelho que mexeu por último:
     em 13/12, um navegador com dados de antes de 07/12 salvou uma lição da trilha e desfez o fechamento de domingo (saldo,
     despesas, campos, pendências, verba). Agora cada parte vem de quem mexeu nela por último.
     mud: {chave: ms, "*": atualizado}. "*" diferente de atualizado = arquivo de formato antigo ou editado fora do app
     (o Claude no fechamento): tudo conta como mexido no "atualizado" dele, como era antes.
     saldo (junto com saldoEm) só conta quando é digitado (ou restaurado/importado); lançamentos e contas pagas mexem nele
     pela diferença, e a junção já soma o que só o outro aparelho lançou. */
  const MUD_CHAVES = ["saldo", "extra", "limite", "juros", "dia", "meta", "renda", "faixas", "fixos", "campos", "pend", "conf", "meses", "extrato", "cen", "cenCfg", "verba", "compras", "cats", "caixas"];
  function mudDe(src) {
    const at = num(src && src.atualizado) ? src.atualizado : 0, m = src && src.mud && typeof src.mud === "object" ? src.mud : {};
    const externo = m["*"] !== at, o = {};
    MUD_CHAVES.forEach(k => { const t = num(m[k]) && m[k] > 0 ? Math.round(m[k]) : 0; o[k] = externo ? Math.max(t, at) : t; });
    o["*"] = at;
    return o;
  }
  /* foto de cada parte, para saber o que mudou desde a última vez que o aparelho salvou */
  function fotoMud(S) {
    const f = {};
    /* mês vazio não conta: a tela cria o mês da aba só de desenhar (achado do guardião, 17/12/2026) */
    const vazio = m => !m || ["rec", "pago", "val", "obs"].every(c => !m[c] || !Object.keys(m[c]).length);
    const meses = {}; Object.keys(S.meses || {}).sort().forEach(k => { if (!vazio(S.meses[k])) meses[k] = S.meses[k]; });
    MUD_CHAVES.forEach(k => { f[k] = JSON.stringify(k === "saldo" ? [S.saldo, S.saldoEm] : k === "meses" ? meses : S[k]); });
    f.lanc = JSON.stringify(S.lanc); f.movs = JSON.stringify(S.movs);
    return f;
  }
  /* marca o que mudou desde a foto; o saldo só conta como digitado se nenhum lançamento ou movimento mudou junto */
  function marcarMud(S, foto, agora) {
    const m = mudDe(S), nova = fotoMud(S), pelaDiferenca = nova.lanc !== foto.lanc || nova.movs !== foto.movs;
    MUD_CHAVES.forEach(k => { if (nova[k] !== foto[k] && !(k === "saldo" && pelaDiferenca)) m[k] = agora; });
    m["*"] = agora; S.mud = m; S.atualizado = agora;
    return nova;
  }
  /* saldo conferido com o banco: conta como digitado, mesmo com lançamentos novos junto */
  function marcarChave(S, k) { const m = mudDe(S); m[k] = S.atualizado; S.mud = m; }
  /* importar, restaurar e apagar: tudo conta como mexido agora */
  function marcarTudo(S, agora) {
    const m = {}; MUD_CHAVES.forEach(k => { m[k] = agora; }); m["*"] = agora; S.mud = m; S.atualizado = agora;
  }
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
      /* pago false = desmarcada de propósito (19/12/2026): guarda o vazio para a junção não trazer o "pago" de volta */
      Object.keys(m.pago || {}).slice(0, 2000).forEach(i => { if (typeof m.pago[i] === "boolean") pago[i.slice(0, 20)] = m.pago[i]; });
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
    /* envelopes da verba (formato até 13/12/2026) viram categorias de gasto com o mesmo id, sem perder nenhum */
    o.verba.forEach(v => { if (!o.cats.some(c => c.id === v.id)) o.cats.push({ id: v.id, n: v.n, tipo: "gasto", desp: "" }); });
    o.movs = (Array.isArray(src.movs) ? src.movs : []).filter(r => r && typeof r === "object" && okData(r.d) && num(r.v) && r.v !== 0).slice(-10000)
      .map(r => Object.assign({ id: str(r.id, 20) || uid(), d: r.d, em: em(r.em), v: Math.round(r.v), t: ["conta", "renda", "ajuste", "caixa"].indexOf(r.t) > -1 ? r.t : "ajuste", txt: str(r.txt, 120) }, r.t === "caixa" ? { cx: str(r.cx, 20) } : {}));
    /* caixinhas (18/12/2026): {id, n, paga (id da conta que ela paga, ou ""), ini (já guardado antes, em centavos), em};
       o saldo de cada uma é ini menos os movimentos "caixa" dela (guardar tira do saldo, tirar devolve) */
    o.caixas = lista(src.caixas, r => ({ id: str(r.id, 20) || uid(), n: str(r.n, 40), paga: str(r.paga, 20), ini: Math.max(0, cent(r.ini)), em: em(r.em) }));
    /* gastos planejados (10/12/2026): sempre gasto (v negativo); a data pode ser futura */
    o.plan = (Array.isArray(src.plan) ? src.plan : []).filter(r => r && typeof r === "object" && okData(r.d) && num(r.v) && r.v !== 0).slice(-2000)
      .map(r => ({ id: str(r.id, 20) || uid(), d: r.d, v: -Math.abs(Math.round(r.v)), cat: str(r.cat, 20), obs: str(r.obs, 200), em: em(r.em) }));
    o.apagados = (Array.isArray(src.apagados) ? src.apagados : []).filter(x => typeof x === "string" && x).map(x => x.slice(0, 20)).slice(-20000);
    o.trilha = limparTrilha(src.trilha);
    o.mud = mudDe(o.atualizado === src.atualizado ? src : { atualizado: o.atualizado });
    return o;
  }
  /* Junta dois aparelhos, parte por parte: cada parte vem de quem mexeu nela por último (mud); empate fica com o mais recente.
     Meses juntam os pagamentos marcados e extratos se somam sem repetir (nos dois, quem mexeu por último ganha no que diverge). */
  function mesclar(a, b) {
    const novo = (b.atualizado || 0) > (a.atualizado || 0) ? b : a, velho = novo === a ? b : a;
    const ma = mudDe(a), mb = mudDe(b), cl = x => JSON.parse(JSON.stringify(x));
    const de = k => (ma[k] === mb[k] ? novo : ma[k] > mb[k] ? a : b), outro = x => (x === a ? b : a);
    const o = cl(novo);
    MUD_CHAVES.forEach(k => { if (k !== "saldo" && k !== "meses" && k !== "extrato" && de(k)[k] !== undefined) o[k] = cl(de(k)[k]); });
    const mV = de("meses"), mP = outro(mV); o.meses = cl(mV.meses || {});
    Object.keys(mP.meses || {}).forEach(k => {
      const v = mP.meses[k], n = o.meses[k];
      o.meses[k] = n ? { rec: Object.assign({}, v.rec, n.rec), pago: Object.assign({}, v.pago, n.pago), val: Object.assign({}, v.val, n.val), obs: Object.assign({}, v.obs, n.obs) } : cl(v);
    });
    const eV = de("extrato");
    o.extrato = juntarExtrato(outro(eV).extrato || [], eV.extrato || []);
    /* lançamentos e movimentos juntam pelo id; o apagado num aparelho continua apagado. O saldo vem de quem o digitou por
       último (sN): o que sN não tem (só o outro lançou) entra no saldo, e o que só o outro apagou sai dele. */
    const sN = de("saldo"); o.saldo = sN.saldo; o.saldoEm = sN.saldoEm;
    const apS = new Set(sN.apagados || []), apag = new Set([...(novo.apagados || []), ...(velho.apagados || [])]);
    let delta = 0;
    ["lanc", "movs"].forEach(k => {
      /* a lista parte do mesmo aparelho do saldo: um lançamento corrigido fica com o valor que está no saldo */
      const lst = cl(sN[k] || []), ids = new Set(lst.map(x => x.id)), emS = new Set(ids);
      const doOutro = new Map((outro(sN)[k] || []).map(x => [x.id, x]));
      /* navegador antigo (antes do v19) transforma guardado/resgatado de caixinha em "ajuste" sem a caixinha: o mesmo id que
         tem caixinha no outro lado fica com ela (o valor é o mesmo, o saldo não muda) */
      lst.forEach(x => { const y = doOutro.get(x.id); if (y && y.t === "caixa" && y.cx && !x.cx) { x.t = "caixa"; x.cx = y.cx; } });
      doOutro.forEach(x => { if (!ids.has(x.id)) { lst.push(cl(x)); ids.add(x.id); } });
      o[k] = lst.filter(x => {
        if (apag.has(x.id)) { if (emS.has(x.id) && !apS.has(x.id)) delta -= x.v; return false; }
        if (!emS.has(x.id)) delta += x.v;
        return true;
      });
    });
    o.saldo = (o.saldo || 0) + delta;
    /* planejados: juntam pelo id, sem mexer no saldo (ainda não saíram); confirmado ou cancelado num aparelho não volta */
    const pn = o.plan || [], idsP = new Set(pn.map(x => x.id));
    (velho.plan || []).forEach(x => { if (!idsP.has(x.id)) pn.push(cl(x)); });
    o.plan = pn.filter(x => !apag.has(x.id));
    /* caixinhas juntam pelo id: criada em dois aparelhos, as duas ficam (guardião, 19/12/2026). Ainda não existe apagar caixinha;
       quando existir, ela precisa ir para apagados. */
    const cV = de("caixas"), cx = cl(cV.caixas || []), idsC = new Set(cx.map(x => x.id));
    (outro(cV).caixas || []).forEach(x => { if (!idsC.has(x.id)) { cx.push(cl(x)); idsC.add(x.id); } });
    o.caixas = cx.filter(x => !apag.has(x.id));
    o.apagados = [...apag].slice(-20000);
    o.trilha = mesclarTrilha(novo.trilha, velho.trilha);
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    o.mud = {}; MUD_CHAVES.forEach(k => { o.mud[k] = Math.max(ma[k], mb[k]); }); o.mud["*"] = o.atualizado;
    return o;
  }

  const F = { valMes, loNoMes, hiNoMes, TIPOS, TIPO_NOMES, fimDe, parcelaNoMes, vMin, vMax, custoMes, feriados, diaUtil, diaDoCampo, descCampo, entraCampo, temRenda, porVenc, porCampo, sugerirCampos, difMeses, ativoNoMes, fixosDoMes, somaFixos, restoDoMes, parseValor, fmt, fmt0, simples, pad, isoHoje, okData, okMes, somaMes, nomeMes, curtoMes, horizonte, calcular, juntarExtrato, uid, padrao, limpar, mesclar, proximoPagReal, caixaSaldo, totalCaixas, contasAte, livreAte, pagamentosPendentes, garanteMes, desfazerMov, registrarRenda, voltarRenda, pularNoMes, mudarValorMes, adiarConta, voltarConta, novaCaixa, guardarCaixa, tirarCaixa, aplicarConferencia, voltarConferencia, gastoCats, catDoExtrato, extratoCats, ordemDinheiro, avisoSync, marcarChave, MUD_CHAVES, mudDe, fotoMud, marcarMud, marcarTudo, CENARIOS, CEN_NOMES, cenPadrao, cenario, distribuirVerba, filaCompras, verbaSugerida, okLink, catsPadrao, lancDoMes, gastoLigado, orcamento, usoCats, historico, resumoHist, planMes, somaPlan, somaDia, proximoPag, saldoAte, livreMes, viabilidade, verbaCats, verbaSugeridaCats, orcamentoVerba, INTERVALOS, trilhaPadrao, etapasDe, perguntasDe, etapaAtual, progressoTrilha, passosEtapa, aquecimento, responder, vencendo, paraRevisar, limparTrilha, mesclarTrilha, seuDinheiro, taxaParcelado };
  if (typeof module !== "undefined" && module.exports) module.exports = F; else raiz.FinLogica = F;
})(typeof window !== "undefined" ? window : this);
