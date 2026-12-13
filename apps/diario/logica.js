/* Lógica do Diário, separada da interface (10/12/2026).
   Funciona no navegador (window.DiarioLogica) e no Node (testes com node --test).
   Nada aqui mexe na tela nem no localStorage. Nenhum dado pessoal no código: tudo vem do estado da pessoa. */
(function (raiz) {
  "use strict";

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const isoHoje = (d = new Date()) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const okData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && (() => { const [a, b, c] = s.split("-").map(Number), d = new Date(a, b - 1, c); return d.getMonth() === b - 1 && d.getDate() === c; })();
  const okMes = s => typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
  const somaDias = (iso, n) => { const [a, b, c] = iso.split("-").map(Number); return isoHoje(new Date(a, b - 1, c + n)); };
  const somaMes = (ym, n) => { let [a, m] = ym.split("-").map(Number); m += n; a += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1; return a + "-" + pad(m); };
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const porExtenso = iso => { const [a, b, c] = iso.split("-").map(Number), d = new Date(a, b - 1, c); return SEMANA[d.getDay()] + ", " + c + " de " + MESES[b - 1]; };
  const nomeMes = ym => { const m = MESES[+ym.slice(5) - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + " de " + ym.slice(0, 4); };
  /* grade do mês para o calendário: semanas de domingo a sábado, "" fora do mês */
  function gradeMes(ym) {
    const [a, m] = ym.split("-").map(Number), ini = new Date(a, m - 1, 1).getDay(), fim = new Date(a, m, 0).getDate(), out = [];
    for (let i = 0; i < ini; i++) out.push("");
    for (let d = 1; d <= fim; d++) out.push(ym + "-" + pad(d));
    while (out.length % 7) out.push("");
    return out;
  }

  /* ---------- humor e emoções ---------- */
  const HUMORES = [null, "Muito mal", "Mal", "Mais ou menos", "Bem", "Muito bem"];
  const EMOCOES = ["ansioso", "cansado", "triste", "irritado", "sozinho", "travado", "calmo", "focado", "grato", "animado", "orgulhoso", "inspirado"];

  /* ---------- texto ---------- */
  const palavras = t => (String(t || "").match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
  const tiraAcento = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  /* [[Nome da página]] no texto: devolve os nomes, sem repetir, na ordem */
  function ligacoesDoTexto(t) {
    const out = [], vistos = new Set(), re = /\[\[([^\[\]\n]{1,80})\]\]/g; let m;
    while ((m = re.exec(String(t || "")))) { const n = m[1].trim(), k = tiraAcento(n); if (n && !vistos.has(k)) { vistos.add(k); out.push(n); } }
    return out;
  }
  /* para uma página: as que ela liga (existentes ou ainda não criadas) e as que ligam para ela */
  function ligacoes(paginas, id) {
    const p = paginas.find(x => x.id === id); if (!p) return { vai: [], vem: [] };
    const porNome = new Map(paginas.map(x => [tiraAcento(x.t.trim()), x]));
    const vai = ligacoesDoTexto(p.txt).map(n => ({ n, id: (porNome.get(tiraAcento(n)) || {}).id || "" }));
    const meu = tiraAcento(p.t.trim());
    const vem = meu ? paginas.filter(x => x.id !== id && ligacoesDoTexto(x.txt).some(n => tiraAcento(n) === meu)).map(x => ({ n: x.t, id: x.id })) : [];
    return { vai, vem };
  }
  /* busca nas páginas: título, texto, etiquetas e notas da margem; sem acento e sem diferença de maiúsculas */
  function buscar(paginas, q, tag) {
    const k = tiraAcento(q).trim(), t = tiraAcento(tag || "");
    return paginas.filter(p => (!t || p.tags.some(x => tiraAcento(x) === t)) && (!k || tiraAcento(p.t + " " + p.txt + " " + p.tags.join(" ") + " " + p.margem.map(m => m.t).join(" ")).includes(k)))
      .sort((a, b) => (b.fixa ? 1 : 0) - (a.fixa ? 1 : 0) || b.editada - a.editada);
  }
  /* etiquetas com quantas páginas usam cada uma, das mais usadas para as menos */
  function etiquetas(paginas) {
    const m = new Map(); paginas.forEach(p => p.tags.forEach(t => { const k = tiraAcento(t); const o = m.get(k) || { t, n: 0 }; o.n++; m.set(k, o); }));
    return [...m.values()].sort((a, b) => b.n - a.n || a.t.localeCompare(b.t, "pt-BR"));
  }
  const lerTags = s => { const out = [], vistos = new Set(); String(s || "").split(/[,#\n]/).map(x => x.trim().slice(0, 30)).filter(Boolean).forEach(x => { const k = tiraAcento(x); if (!vistos.has(k)) { vistos.add(k); out.push(x); } }); return out.slice(0, 20); };

  /* ---------- hábitos do ATLAS (só leitura) ----------
     Lê o estado do ATLAS (atlas:hub) e diz quais hábitos foram feitos em cada dia, com a mesma regra do ATLAS:
     sim/não = marcado; mensurável = atingiu o alvo (no mínimo) ou ficou dentro dele (no máximo). */
  function habitosDoHub(hub) {
    if (!hub || typeof hub !== "object" || !Array.isArray(hub.habits)) return [];
    return hub.habits.filter(h => h && typeof h === "object" && !h.arch && typeof h.n === "string" && h.n.trim())
      .map(h => ({ id: String(h.id || ""), n: h.n.trim().slice(0, 60), type: h.type === "num" ? "num" : "bool", target: typeof h.target === "number" && h.target > 0 ? h.target : 1, tmode: h.tmode === "max" ? "max" : "min", unit: typeof h.unit === "string" ? h.unit.slice(0, 20) : "", log: h.log && typeof h.log === "object" ? h.log : {} }));
  }
  function feito(h, d) {
    let v = h.log[d]; if (v === true) v = 1; if (typeof v !== "number" || v === -1) return false;
    return h.type === "num" ? (h.tmode === "max" ? v <= h.target : v >= h.target) : v > 0;
  }

  /* ---------- Destino do ATLAS (só leitura, 13/12/2026) ----------
     O ATLAS guarda em atlas:hub.destino os hábitos que a pessoa está largando: { id, n, ini, rec, quedas: [ms], criado }.
     O Diário mostra, no dia aberto, quantos dias limpos havia (ou se houve recaída) e, em Padrões, o humor nos dias de recaída. */
  const msOk = x => typeof x === "number" && isFinite(x) && x > 0;
  function destinoDoHub(hub) {
    if (!hub || typeof hub !== "object" || !Array.isArray(hub.destino)) return [];
    return hub.destino.filter(x => x && typeof x === "object" && typeof x.n === "string" && x.n.trim() && msOk(x.ini))
      .map(x => { const quedas = (Array.isArray(x.quedas) ? x.quedas.filter(msOk) : []).sort((a, b) => a - b); return { id: String(x.id || ""), n: x.n.trim().slice(0, 40), ini: x.ini, quedas, criado: msOk(x.criado) ? Math.min(x.criado, x.ini, quedas[0] || x.ini) : Math.min(x.ini, quedas[0] || x.ini) }; });
  }
  const diaDe = ms => isoHoje(new Date(ms));
  /* no dia d (fim do dia, ou agora se d é hoje): { st: "antes" | "queda" | "limpo", dias } */
  function destinoNoDia(x, d, agora) {
    const [a, b, c] = d.split("-").map(Number), fim = Math.min(new Date(a, b - 1, c + 1).getTime() - 1, agora);
    if (fim < x.criado) return { st: "antes", dias: 0 };
    if (x.quedas.some(q => diaDe(q) === d)) return { st: "queda", dias: 0 };
    const desde = Math.max(x.criado, ...x.quedas.filter(q => q <= fim));
    return { st: "limpo", dias: Math.floor((fim - desde) / 864e5) };
  }
  /* humor nos dias com recaída e nos outros (só dias com humor, depois do começo); mostra com 2 recaídas e 3 outros dias */
  function humorRecaidas(S, x, ate, n) {
    const ini = diaDe(x.criado), qd = new Set(x.quedas.map(diaDe));
    const dias = humorJanela(S, ate, n || 90).filter(y => y.h && y.d >= ini);
    const com = dias.filter(y => qd.has(y.d)).map(y => y.h), sem = dias.filter(y => !qd.has(y.d)).map(y => y.h);
    const ok = com.length >= 2 && sem.length >= 3;
    return { n: x.n, nQ: com.length, nO: sem.length, q: umaCasa(media(com)), o: umaCasa(media(sem)), ok, quedas90: x.quedas.filter(q => diaDe(q) > somaDias(ate, -(n || 90)) && diaDe(q) <= ate).length };
  }

  /* ---------- padrões ---------- */
  const media = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const umaCasa = x => (x === null ? null : Math.round(x * 10) / 10);
  /* dias com humor marcado, de ate-n+1 até ate */
  function humorJanela(S, ate, n) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = somaDias(ate, -i), e = S.dias[d]; out.push({ d, h: e && e.humor ? e.humor : 0 }); } return out; }
  /* dias seguidos com algo escrito ou marcado, terminando hoje (ou ontem, se hoje ainda está em branco) */
  function sequencia(S, hoje) {
    const tem = d => { const e = S.dias[d]; return !!(e && (e.humor || e.txt.trim() || e.bom.trim() || e.emo.length)); };
    let d = tem(hoje) ? hoje : somaDias(hoje, -1), n = 0;
    while (tem(d) && n < 5000) { n++; d = somaDias(d, -1); }
    return n;
  }
  /* humor nos dias em que cada hábito foi feito e nos outros (só dias com humor, depois que o hábito existe).
     Só mostra a comparação com pelo menos 3 dias de cada lado. Ordena pela maior diferença. */
  function humorPorHabito(S, habitos, ate, n) {
    const dias = humorJanela(S, ate, n || 90).filter(x => x.h);
    return habitos.map(h => {
      const ini = Object.keys(h.log).filter(okData).sort()[0] || "";
      const valem = dias.filter(x => !ini || x.d >= ini), com = valem.filter(x => feito(h, x.d)).map(x => x.h), sem = valem.filter(x => !feito(h, x.d)).map(x => x.h);
      const ok = com.length >= 3 && sem.length >= 3, a = umaCasa(media(com)), b = umaCasa(media(sem));
      return { id: h.id, n: h.n, com: a, sem: b, nCom: com.length, nSem: sem.length, ok, dif: ok ? umaCasa(a - b) : null };
    }).sort((x, y) => (y.ok ? 1 : 0) - (x.ok ? 1 : 0) || Math.abs(y.dif || 0) - Math.abs(x.dif || 0));
  }
  /* emoções mais marcadas na janela, com o humor médio dos dias em que apareceram */
  function emocoesFrequentes(S, ate, n) {
    const m = {};
    humorJanela(S, ate, n || 90).forEach(x => { const e = S.dias[x.d]; if (!e) return; e.emo.forEach(k => { (m[k] = m[k] || { e: k, n: 0, hs: [] }); m[k].n++; if (e.humor) m[k].hs.push(e.humor); }); });
    return Object.values(m).map(o => ({ e: o.e, n: o.n, humor: umaCasa(media(o.hs)) })).sort((a, b) => b.n - a.n || a.e.localeCompare(b.e, "pt-BR"));
  }
  function resumo(S, hoje) {
    const j30 = humorJanela(S, hoje, 30).filter(x => x.h).map(x => x.h), j7 = humorJanela(S, hoje, 7).filter(x => x.h).map(x => x.h);
    const escritos = Object.keys(S.dias).filter(d => { const e = S.dias[d]; return e.txt.trim() || e.bom.trim(); }).length;
    const pal = Object.keys(S.dias).reduce((a, d) => a + palavras(S.dias[d].txt) + palavras(S.dias[d].bom), 0) + S.paginas.reduce((a, p) => a + palavras(p.txt), 0);
    return { media30: umaCasa(media(j30)), media7: umaCasa(media(j7)), dias30: j30.length, sequencia: sequencia(S, hoje), escritos, paginas: S.paginas.length, palavras: pal };
  }

  /* ---------- senha ----------
     A senha nunca é guardada: só um resumo (PBKDF2 com sal, 150 mil voltas). O código de recuperação também.
     Os textos não são cifrados de propósito: esquecer a senha não pode apagar o diário (prioridade do repositório). */
  const ITER = 150000;
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  const deHex = s => new Uint8Array((String(s).match(/../g) || []).map(h => parseInt(h, 16)));
  async function resumoSenha(subtle, senha, salHex, iter) {
    const k = await subtle.importKey("raw", new TextEncoder().encode(String(senha).normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    return hex(await subtle.deriveBits({ name: "PBKDF2", salt: deHex(salHex), iterations: iter || ITER, hash: "SHA-256" }, k, 256));
  }
  const novoSal = cr => hex(cr.getRandomValues(new Uint8Array(16)));
  /* código de recuperação: 3 grupos de 4 letras e números, sem os que se confundem (0/O, 1/I/L) */
  function novoCodigo(cr) {
    const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", b = cr.getRandomValues(new Uint8Array(12));
    return [...b].map(x => A[x % A.length]).join("").replace(/(.{4})(?=.)/g, "$1-");
  }
  const normCodigo = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function criarSenha(cr, senha, codigo) {
    const sal = novoSal(cr), salR = novoSal(cr);
    return { v: 1, iter: ITER, sal, hash: await resumoSenha(cr.subtle, senha, sal), salR, rec: await resumoSenha(cr.subtle, normCodigo(codigo), salR) };
  }
  async function confere(cr, cfg, senha) { return !!cfg && (await resumoSenha(cr.subtle, senha, cfg.sal, cfg.iter)) === cfg.hash; }
  async function confereCodigo(cr, cfg, codigo) { return !!cfg && !!cfg.rec && (await resumoSenha(cr.subtle, normCodigo(codigo), cfg.salR, cfg.iter)) === cfg.rec; }
  const okCfgSenha = c => !!c && typeof c === "object" && /^[0-9a-f]{32}$/.test(c.sal) && /^[0-9a-f]{64}$/.test(c.hash) && typeof c.iter === "number";
  /* trancar ao voltar para o app depois de quantos minutos fora (0 = na hora) */
  const TRANCAR = [0, 1, 5, 15];

  /* ---------- dados ---------- */
  const num = x => typeof x === "number" && isFinite(x);
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const uid = () => "d" + Math.random().toString(36).slice(2, 9);
  const padrao = () => ({ v: 1, atualizado: 0, dias: {}, paginas: [], trancar: 1, apagados: [] });
  const TXT = 100000;   // limite alto de propósito: só contra arquivo quebrado
  function limparDia(e) {
    e = e && typeof e === "object" ? e : {};
    return { humor: num(e.humor) && e.humor >= 1 && e.humor <= 5 ? Math.round(e.humor) : 0, emo: Array.isArray(e.emo) ? [...new Set(e.emo.filter(x => typeof x === "string" && x.trim()).map(x => x.trim().slice(0, 30)))].slice(0, 30) : [],
      txt: str(e.txt, TXT), bom: str(e.bom, 2000), em: num(e.em) ? e.em : 0 };
  }
  function limparPagina(p) {
    return { id: str(p.id, 20) || uid(), t: str(p.t, 120), txt: str(p.txt, TXT), tags: Array.isArray(p.tags) ? lerTags(p.tags.filter(x => typeof x === "string").join(",")) : [],
      margem: Array.isArray(p.margem) ? p.margem.filter(m => m && typeof m === "object" && typeof m.t === "string" && m.t.trim()).slice(0, 200).map(m => ({ id: str(m.id, 20) || uid(), t: m.t.slice(0, 500), em: num(m.em) ? m.em : 0 })) : [],
      fixa: p.fixa === true, criada: num(p.criada) ? p.criada : 0, editada: num(p.editada) ? p.editada : 0 };
  }
  const vazioDia = e => !e.humor && !e.emo.length && !e.txt && !e.bom;
  /* Valida um estado (do aparelho ou de arquivo). Aceita o arquivo exportado ({tipo:"atlas-diario", dados}). */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-diario" && src.dados) src = src.dados;
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    const ds = src.dias && typeof src.dias === "object" ? src.dias : {};
    Object.keys(ds).filter(okData).sort().forEach(k => { const e = limparDia(ds[k]); if (!vazioDia(e)) o.dias[k] = e; });
    o.paginas = (Array.isArray(src.paginas) ? src.paginas : []).filter(p => p && typeof p === "object").slice(0, 20000).map(limparPagina);
    o.trancar = TRANCAR.indexOf(src.trancar) > -1 ? src.trancar : 1;
    o.apagados = (Array.isArray(src.apagados) ? src.apagados : []).filter(x => typeof x === "string" && x).map(x => x.slice(0, 20)).slice(-5000);
    return o;
  }
  /* Importar um arquivo sem perder o que já está no aparelho: junta os dias (o mais recente de cada dia vence) e as páginas pelo id
     (a editada por último vence); o que foi apagado de propósito continua apagado. */
  function juntar(a, b) {
    const o = limpar(JSON.parse(JSON.stringify(a))), n = limpar(b), apag = new Set(o.apagados.concat(n.apagados));
    Object.keys(n.dias).forEach(d => { if (!o.dias[d] || (n.dias[d].em || 0) > (o.dias[d].em || 0)) o.dias[d] = n.dias[d]; });
    const m = new Map(o.paginas.map(p => [p.id, p]));
    n.paginas.forEach(p => { const x = m.get(p.id); if (!x || p.editada > x.editada) m.set(p.id, p); });
    o.paginas = [...m.values()].filter(p => !apag.has(p.id));
    o.apagados = [...apag].slice(-5000);
    o.atualizado = Math.max(o.atualizado, n.atualizado);
    return o;
  }

  const L = { pad, isoHoje, okData, okMes, somaDias, somaMes, porExtenso, nomeMes, gradeMes, HUMORES, EMOCOES, palavras, tiraAcento, ligacoesDoTexto, ligacoes, buscar, etiquetas, lerTags,
    destinoDoHub, destinoNoDia, humorRecaidas,
    habitosDoHub, feito, humorJanela, sequencia, humorPorHabito, emocoesFrequentes, resumo, ITER, resumoSenha, novoCodigo, normCodigo, criarSenha, confere, confereCodigo, okCfgSenha, TRANCAR,
    uid, padrao, limparDia, limparPagina, limpar, juntar };
  if (typeof module !== "undefined" && module.exports) module.exports = L; else raiz.DiarioLogica = L;
})(typeof window !== "undefined" ? window : this);
