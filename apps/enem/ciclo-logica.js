/* Ciclo de estudo (30/12/2026): a roda das matérias. Não depende do dia da semana: só anda quando o dono estuda.
   A posição não fica guardada: é refeita a partir das sessões já registradas (S.estudo) e das marcas "já estudei" e "pular".
   Assim, juntar dois aparelhos nunca deixa a roda em dois lugares. O estado guarda só a configuração: S.ciclo = {ini, u, off, pesos, marcas}.
   Sem interface: navegador (window.Ciclo) e node --test. */
(function (raiz) {
  "use strict";
  const AREAS = ["MT", "CN", "CH", "LC", "RD"], NOMES = { MT: "Matemática", CN: "Natureza", CH: "Humanas", LC: "Linguagens", RD: "Redação" };
  /* vezes por volta. Cada área objetiva tem 45 questões; Matemática leva mais porque é treino e porque 15 conteúdos de Natureza dependem dela;
     Natureza leva três, uma para cada matéria (Biologia, Física, Química); Redação, uma por volta. */
  const PESOS = { MT: 4, CN: 3, CH: 2, LC: 2, RD: 1 }, MAX_PESO = 8;
  const MIN = 20; // minutos que valem uma vez; sessões curtas da mesma área se somam até chegar aqui
  /* questões do ENEM por matéria nas provas do app (fonte/dados/questoes-conteudo.json; conferido em teste) */
  const QUESTOES = { "Biologia": 273, "Física": 260, "Química": 220, "História": 287, "Geografia": 251, "Filosofia": 105, "Sociologia": 121, "Português": 329, "Literatura": 240, "Geral": 114, "Inglês": 78 };
  const num = x => typeof x === "number" && isFinite(x), obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

  function limparPesos(p) {
    const o = {}; AREAS.forEach(a => { const v = obj(p)[a]; o[a] = num(v) ? Math.max(0, Math.min(MAX_PESO, Math.round(v))) : PESOS[a]; });
    return AREAS.some(a => o[a] > 0) ? o : Object.assign({}, PESOS);
  }
  const limparMarcas = l => { const v = new Map(); (Array.isArray(l) ? l : []).forEach(m => { if (!m || !num(m.ts) || m.ts <= 0 || !AREAS.includes(m.a) || !["ok", "pulo"].includes(m.t)) return; const k = m.ts + m.a, de = v.get(k) || {}, x = Object.assign({}, de, m); if (m.ap === true || de.ap) x.ap = true; else delete x.ap; v.set(k, x); }); return [...v.values()].sort((a, b) => a.ts - b.ts); };
  /* u = quando os pesos mudaram; uo = quando ligou ou desligou. Campo que esta versão não conhece fica como veio, para uma versão nova em outro aparelho não perder nada */
  function limpar(c) {
    c = obj(c); const o = Object.assign({}, c, { ini: num(c.ini) && c.ini > 0 ? c.ini : 0, u: num(c.u) && c.u > 0 ? c.u : 0, off: c.off === true, pesos: limparPesos(c.pesos), marcas: limparMarcas(c.marcas) });
    if (!(num(c.uo) && c.uo > 0)) delete o.uo; return o;
  }
  /* dois aparelhos: valem os pesos mais recentes e o último ligar/desligar, cada um com a sua data; sem mudança nos dois, vale o começo mais antigo; as marcas se somam e o que foi desfeito continua desfeito */
  function mesclar(a, b) {
    const x = limpar(a), y = limpar(b), n = y.u > x.u ? y : x, v = n === x ? y : x, d = (y.uo || 0) > (x.uo || 0) ? y : x;
    const ini = x.u === y.u ? Math.min(x.ini || Infinity, y.ini || Infinity) : n.ini || v.ini;
    return limpar(Object.assign({}, v, n, { ini: isFinite(ini) ? ini : 0, off: x.uo || y.uo ? d.off : n.off, uo: d.uo, marcas: x.marcas.concat(y.marcas) }));
  }

  /* a volta: espalha as áreas de forma equilibrada, sem repetir a mesma em seguida quando dá */
  function roda(pesos) {
    const p = limparPesos(pesos), as = AREAS.filter(a => p[a] > 0), n = as.reduce((s, a) => s + p[a], 0), c = {}, r = {}, o = [];
    as.forEach(a => { c[a] = 0; r[a] = p[a]; });
    for (let i = 0; i < n; i++) {
      as.forEach(a => { c[a] += p[a]; });
      const ult = o[o.length - 1], fim = i === n - 1 ? o[0] : "";
      const cand = as.filter(a => r[a] > 0).sort((a, b) => c[b] - c[a] || AREAS.indexOf(a) - AREAS.indexOf(b));
      /* se uma área já ocupa mais da metade do que falta, ela entra agora para não sobrar grudada no fim */
      const aperta = cand.find(a => a !== ult && r[a] * 2 > n - i), a = aperta || cand.find(x => x !== ult && x !== fim) || cand.find(x => x !== ult) || cand[0];
      o.push(a); r[a]--; c[a] -= n;
    }
    /* a volta é um círculo: se sobrou a mesma área lado a lado (ou no fim e no começo), troca de lugar o que resolver */
    const grudes = l => l.filter((a, i) => n > 1 && a === l[(i + 1) % n]).length;
    for (let g = grudes(o), mudou = true; g && mudou;) {
      mudou = false;
      for (let i = 1; i < n && !mudou; i++) for (let j = i + 1; j < n; j++) { const t = o.slice(); t[i] = o[j]; t[j] = o[i]; if (grudes(t) < g) { o.splice(0, n, ...t); g = grudes(o); mudou = true; break; } }
    }
    /* se a troca de dois em dois não chegou ao mínimo possível, monta de novo: a área maior nas casas pares, as outras no que sobra */
    const mx = Math.max(...as.map(a => p[a]));
    if (grudes(o) > (mx === n ? n : Math.max(0, 2 * mx - n))) {
      const l = as.slice().sort((a, b) => p[b] - p[a] || AREAS.indexOf(a) - AREAS.indexOf(b)).flatMap(a => Array(p[a]).fill(a)); let k = 0;
      for (const ini of [0, 1]) for (let i = ini; i < n; i += 2) o[i] = l[k++];
    }
    return o;
  }

  /* o que faz a roda andar, em ordem. areaDe(sessão) devolve a área; "Finalizado" sem sessão por perto também vale uma vez */
  function eventos(estudo, areaDe, ci) {
    /* o que foi anotado depois (reg) vale pela hora em que foi anotado: quem registra hoje o estudo de antes de a roda começar vê a roda andar */
    const S = (estudo || []).filter(e => e && num(e.ts) && Math.max(e.ts, num(e.reg) ? e.reg : 0) >= ci.ini).map(e => ({ ts: e.ts, a: areaDe(e), min: +e.min || 0, crono: num(e.ini), ini: num(e.ini) ? e.ini : e.ts - (+e.min || 0) * 60000, fin: /^Finalizado: /.test(e.titulo || "") })).filter(e => AREAS.includes(e.a));
    const T = S.filter(e => e.min > 0), o = [], gasto = new Set();
    /* "Finalizado" garante uma vez: se as sessões por perto já chegam lá, vale a delas; se foram curtas, vale ele no lugar delas */
    S.filter(e => e.fin && !e.min).forEach(e => { const perto = T.filter(x => x.a === e.a && e.ts >= x.ini && e.ts <= x.ts + 3 * 36e5); if (perto.reduce((s, x) => s + x.min, 0) >= MIN) return; perto.forEach(x => gasto.add(x)); o.push({ ts: e.ts, a: e.a, t: "ok" }); });
    /* treino feito com o cronômetro ligado é o mesmo tempo: uma sessão vale uma vez. Se os treinos de dentro já fecharam a vez, o resto não soma de novo; se foram curtos, vale o cronômetro inteiro */
    T.filter(e => e.crono && !gasto.has(e)).forEach(e => {
      const dentro = T.filter(x => x !== e && !x.crono && !gasto.has(x) && x.a === e.a && x.ts > e.ini && x.ts <= e.ts).sort((x, y) => x.ts - y.ts); if (!dentro.length) return;
      let s = 0; const k = dentro.findIndex(x => (s += x.min) >= MIN);
      if (k < 0) dentro.forEach(x => gasto.add(x)); else { gasto.add(e); dentro.slice(k + 1).forEach(x => gasto.add(x)); }
    });
    T.filter(e => !gasto.has(e)).forEach(e => o.push({ ts: e.ts, a: e.a, min: e.min }));
    ci.marcas.forEach(m => { if (!m.ap && m.ts >= ci.ini) o.push({ ts: m.ts, a: m.a, t: m.t }); });
    return o.sort((x, y) => x.ts - y.ts);
  }
  /* matérias já estudadas em cada área, em ordem. Só entra quando a vez fecha: parar Física no meio não troca para Química */
  function historico(estudo, areaDe, discDe) {
    const h = {}, soma = {}, d = new Map(); (estudo || []).forEach(e => { if (e && num(e.ts)) d.set(e.ts + areaDe(e), discDe(e) || ""); });
    eventos(estudo, areaDe, { ini: 0, marcas: [] }).forEach(e => {
      if (e.t !== "ok") { soma[e.a] = (soma[e.a] || 0) + e.min; if (soma[e.a] < MIN) return; soma[e.a] = 0; }
      const q = d.get(e.ts + e.a); if (q) (h[e.a] = h[e.a] || []).push(q);
    });
    return h;
  }
  /* percorre os eventos e devolve onde a roda está: volta, fila do que falta (a primeira é a vez) e o que já foi feito nesta volta */
  function andar(ci, evs) {
    const seq = roda(ci.pesos), nova = () => seq.map((a, i) => ({ i, a })); let fila = nova(), feitas = [], volta = 1; const soma = {};
    const ok = a => { const k = fila.findIndex(x => x.a === a); if (k < 0) return; feitas.push(fila[k].i); fila.splice(k, 1); if (!fila.length) { volta++; fila = nova(); feitas = []; } };
    (evs || []).forEach(e => {
      if (e.t === "ok") ok(e.a);
      else if (e.t === "pulo") { const k = fila.findIndex(x => x.a === e.a); if (k >= 0) { if (fila.length === 1) ok(e.a); else fila.push(fila.splice(k, 1)[0]); } }
      else if ((soma[e.a] = (soma[e.a] || 0) + e.min) >= MIN) { soma[e.a] = 0; ok(e.a); }
    });
    return { seq, volta, fila, feitas, n: seq.length, soma };
  }

  /* tudo o que vem antes de um conteúdo já finalizado conta como visto: quem fechou Frações não volta para a tabuada */
  function vistos(fin, antes) {
    const v = new Set(fin), pilha = [...v]; while (pilha.length) (obj(antes)[pilha.pop()] || []).forEach(c => { if (!v.has(c)) { v.add(c); pilha.push(c); } });
    return v;
  }
  /* o conteúdo da matéria, nesta ordem: 1. o que está em andamento de verdade (o mais recente); 2. o que já foi aberto e tem a base pronta;
     3. o próximo da trilha com a base pronta; 4. o que falta, na ordem. d = {fin, vis: Set, est: Set, and: {c: ts}, antes} */
  function conteudo(lista, d) {
    const l = lista.filter(c => !d.vis.has(c)), base = c => (obj(d.antes)[c] || []).every(x => d.vis.has(x));
    const and = l.filter(c => d.and[c] > 0).sort((a, b) => d.and[b] - d.and[a])[0];
    const c = and || l.find(x => d.est.has(x) && base(x)) || l.find(base) || l[0] || "";
    return { c, pronto: !!c && (!!and || base(c)) };
  }
  /* a matéria dentro da área: quem mais cai no ENEM e está há mais tempo sem aparecer; errar mais aumenta a vez (até 1,5) e acertar muito diminui.
     hist = matérias já estudadas na área, em ordem; matéria cuja base ainda falta espera, se houver outra */
  function materia(discs, hist, acerto, d) {
    const L = discs.map(x => ({ d: x.d, r: conteudo(x.l, d) })).filter(x => x.r.c); if (!L.length) return null;
    const pr = L.some(x => x.r.pronto) ? L.filter(x => x.r.pronto) : L;
    const nota = x => { const k = hist.lastIndexOf(x.d), idade = k < 0 ? hist.length + 1 : hist.length - k, ac = obj(acerto)[x.d]; return (QUESTOES[x.d] || 60) * (ac && ac.n >= 10 ? 1.5 - ac.ok / ac.n : 1) * Math.min(idade, 12); };
    const m = pr.map(x => [x, nota(x)]).sort((a, b) => b[1] - a[1])[0][0];
    return { d: m.d, c: m.r.c };
  }
  /* as próximas n vezes. arv = {área: [{d, l: [conteúdos]}]}; em Matemática, a básica e o resto são uma fila só */
  function proximos(est, n, o) {
    const fila = est.fila.slice(), hist = {}, out = []; AREAS.forEach(a => { hist[a] = (obj(o.hist)[a] || []).slice(); });
    while (fila.length < n) est.seq.forEach((a, i) => fila.push({ i, a }));
    for (const f of fila.slice(0, n)) {
      const m = f.a === "RD" ? null : materia(o.arv[f.a] || [], hist[f.a], o.acerto, o); if (m) hist[f.a].push(m.d);
      out.push({ i: f.i, a: f.a, n: NOMES[f.a], d: m ? m.d : "", c: m ? m.c : "" });
    }
    return out;
  }

  /* ---------- esqueci o botão (31/12/2026): o estudo que já aconteceu vale igual ao cronometrado ---------- */
  const pad = n => (n < 10 ? "0" : "") + n, dia = ts => { const d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  /* x = {titulo, disciplina, area, min, fim: quando terminou (ms)}. Nunca no futuro; sem hora, vale agora. reg = quando foi anotado */
  function depois(x, agora) {
    const min = Math.max(1, Math.min(600, Math.round(+x.min || 0))), fim = num(x.fim) && x.fim > 0 && x.fim < agora ? Math.min(agora, Math.floor(x.fim / 60000) * 60000 + agora % 60000) : agora;
    return { ts: fim, data: dia(fim), titulo: x.titulo || NOMES[x.area] || "Estudo", disciplina: x.disciplina || "", area: x.area || "", min, metodo: "Registro", ini: fim - min * 60000, fim, resultado: "", reg: agora };
  }
  /* sessão já registrada no mesmo horário, para avisar antes de contar em dobro */
  function choque(estudo, ini, fim) {
    /* cronômetro que ficou esquecido (muito mais tempo ligado do que estudado): o estudo foi no começo, o resto está livre */
    const ate = e => (e.fim - e.ini > 3 * e.min * 60000 ? e.ini + e.min * 60000 : e.fim);
    return (estudo || []).find(e => e && num(e.ini) && num(e.fim) && e.min > 0 && Math.min(fim, ate(e)) - Math.max(ini, e.ini) > 60000) || null;
  }
  /* cronômetro ligado tarde ou esquecido ligado: soma ou tira minutos. Somar puxa o começo para trás; tirar conta como pausa. aj = quanto já foi acertado, para dar para desfazer */
  function acerta(foco, delta, agora) {
    const f = Object.assign({ pz: 0 }, foco), ms = x => (x.pausa || agora) - x.ini - (x.pz || 0), P = 5 * 60000, s = delta < 0 ? -1 : 1; let aj = num(f.aj) ? f.aj : 0;
    for (let k = Math.round(Math.abs(delta) / 5); k > 0; k--) {
      if (s > 0) { if (ms(f) + P > 600 * 60000) break; if (aj < 0) f.pz -= P; else f.ini -= P; } else { if (ms(f) - P < 60000) break; if (aj > 0) f.ini += P; else f.pz += P; }
      aj += s * 5;
    }
    f.aj = aj; return f;
  }

  /* ---------- corrigir ou apagar uma sessão: fora = {"ts|título": quando} (negativo = voltou), para ela não ressurgir de outro aparelho.
     A sessão corrigida guarda de qual veio (org = a chave da primeira) e quando (cor). De uma mesma sessão fica uma só: vale a última coisa que a pessoa fez com ela, em qualquer aparelho ---------- */
  const chaveSes = e => e.ts + "|" + e.titulo;
  /* no empate de datas (dois aparelhos sem internet) vale a restauração, que não perde nada: assim todos chegam ao mesmo resultado */
  function juntaFora(a, b) { const o = {}; [a, b].forEach(x => { if (x && typeof x === "object" && !Array.isArray(x)) for (const k of Object.keys(x)) if (num(x[k])) { const d = Math.abs(x[k]) - Math.abs(o[k] || 0); if (d > 0 || (d === 0 && x[k] < 0)) o[k] = x[k]; } }); return o; }
  const peso = (e, f) => Math.max(num(e.cor) ? e.cor : 0, -(f[chaveSes(e)] || 0)), saiu = (e, f) => f[chaveSes(e)] > 0 && f[chaveSes(e)] >= (e.cor || 0), passou = (e, f) => !!e.org && Math.abs(f[e.org] || 0) > peso(e, f);
  /* a primeira versão não tem org: entra no grupo quando a corrigida dela está na lista (arquivo de versão antiga traz as duas) */
  function semFora(estudo, fora) {
    const f = fora || {}, l = (estudo || []).filter(e => !(e && (saiu(e, f) || passou(e, f)))), tem = new Set(l.filter(e => e && e.org).map(e => e.org)), m = new Map();
    const grupo = e => (e ? e.org || (tem.has(chaveSes(e)) ? chaveSes(e) : "") : ""), volta = e => (f[chaveSes(e)] < 0 && -f[chaveSes(e)] === peso(e, f) ? 1 : 0);
    l.forEach(e => { const g = grupo(e); if (!g) return; const v = m.get(g), d = v ? peso(e, f) - peso(v, f) || volta(e) - volta(v) : 1; if (d > 0 || (d === 0 && chaveSes(e) > chaveSes(v))) m.set(g, e); });
    return l.filter(e => !grupo(e) || m.get(grupo(e)) === e);
  }
  /* quando vale o que a pessoa faz agora com a sessão: sempre depois de tudo que já se sabe dela, mesmo que o relógio de um aparelho esteja (ou tenha estado) adiantado */
  const depoisDeTudo = (fora, e, agora) => Math.max(agora, ...[e.cor, (fora || {})[chaveSes(e)], e.org && (fora || {})[e.org]].map(x => (num(x) ? Math.abs(x) + 1 : 0)));
  /* tira uma sessão (apagada ou trocada pela corrigida), com as outras versões dela que possam vir de outro aparelho */
  function tira(fora, e, agora) { const t = depoisDeTudo(fora, e, agora), o = Object.assign({}, fora, { [chaveSes(e)]: t }); if (e.org) o[e.org] = t; return o; }
  /* junta as sessões de dois aparelhos; a mesma chave nos dois: fica a corrigida por último */
  function juntaSes(a, b) { const m = new Map(); [...(b || []), ...(a || [])].forEach(e => { if (!e) return; const k = chaveSes(e), v = m.get(k); if (!v || !((v.cor || 0) > (e.cor || 0))) m.set(k, e); }); return [...m.values()].sort((x, y) => x.ts - y.ts); }
  /* restaurar uma cópia traz de volta as sessões que estavam nela, mesmo as apagadas depois. Arquivo de versão antiga pode trazer a primeira e a corrigida juntas: volta só a última.
     atuais = as sessões que havia aqui: a versão que fica para trás também sai, e a chave dela não é usada de novo */
  function voltaFora(fora, estudo, agora, atuais) {
    const o = juntaFora(fora), g = new Map(), grupo = e => e.org || chaveSes(e); (estudo || []).forEach(e => { if (e) g.set(grupo(e), (g.get(grupo(e)) || []).concat(e)); });
    g.forEach((l, k) => {
      if (l.some(e => !saiu(e, o) && !passou(e, o))) return; const e = l.reduce((x, y) => ((y.cor || 0) > (x.cor || 0) ? y : x)), aqui = (atuais || []).filter(x => x && grupo(x) === k && chaveSes(x) !== chaveSes(e)), t = Math.max(...[e, ...aqui].map(x => depoisDeTudo(o, x, agora)));
      aqui.forEach(x => { o[chaveSes(x)] = t; }); if (e.org) o[e.org] = t; o[chaveSes(e)] = -t;
    });
    return o;
  }
  /* a sessão corrigida é uma nova no lugar da antiga: guarda o que já tinha (resultado, método) e muda o que a pessoa disse.
     Com cronômetro, o começo de verdade continua: o que sobra entre começo e fim é pausa, e o treino feito ali dentro não conta duas vezes. Treino (sem começo) continua sem */
  function corrige(e, x, agora, fora) {
    const era = num(e.fim) ? e.fim : e.ts, n = depois(x, agora), o = Object.assign({}, e, n, { metodo: e.metodo || n.metodo, resultado: e.resultado || "", reg: num(e.reg) ? e.reg : e.ts, org: e.org || chaveSes(e), cor: depoisDeTudo(fora, e, agora) });
    if (Math.floor(n.fim / 60000) === Math.floor(era / 60000)) o.ts = o.fim = era + 1 + agora % 1000;
    while (chaveSes(o) === chaveSes(e) || (fora && fora[chaveSes(o)] > 0)) o.ts = ++o.fim;
    if (!num(e.ini)) { delete o.ini; delete o.fim; }
    else o.ini = n.fim > e.ini && n.fim <= era + 60000 ? Math.min(e.ini, o.fim - o.min * 60000) : o.min === e.min ? e.ini + o.fim - era : o.fim - o.min * 60000;
    return o;
  }

  const C = { AREAS, NOMES, PESOS, MAX_PESO, MIN, QUESTOES, limpar, mesclar, roda, eventos, historico, andar, vistos, conteudo, materia, proximos, depois, choque, acerta, chaveSes, juntaFora, semFora, tira, juntaSes, voltaFora, corrige };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.Ciclo = C;
})(typeof self !== "undefined" ? self : this);
