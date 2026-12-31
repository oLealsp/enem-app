/* Cérebro do ATLAS: contas da bateria, dos sete setores, da sugestão do momento e das próximas linhas do dia.
   Sem interface: vale no navegador (window.CerebroLogica) e no Node (require), para os testes. Só lê; quem guarda é o logica.js.

   Bateria: modelo de dois processos do sono (carrega dormindo, constante de 4,2 h; gasta acordado, 18,2 h), mais o que cansa no dia.
   É estimativa, não medida: o que o dono diz ("como está a cabeça") puxa o número para perto do relato.
   Nada da rotina é fixo (31/12/2026): cochilos quantos houver (dia.n), horários de costume, tela à toa opcional e itens próprios (cfg). Sem ajuste, vale o comum.
   Setores: as matérias em cada região são escolha nossa, não anatomia. */
(function (raiz) {
  "use strict";
  const pad = n => (n < 10 ? "0" : "") + n;
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const diaDe = s => { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const soma = (s, n) => { const d = diaDe(s); d.setDate(d.getDate() + n); return iso(d); };
  const entre = (a, b) => Math.round((diaDe(b) - diaDe(a)) / 864e5);
  const num = v => typeof v === "number" && isFinite(v);
  const obj = x => (x && typeof x === "object" ? x : {});
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const okD = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s);
  const hDe = s => { const m = /^(\d\d):(\d\d)$/.exec(s || ""); return m ? +m[1] + m[2] / 60 : null; };
  const pl = (n, a, b) => n + " " + (n === 1 ? a : b);

  /* ---------- bateria ---------- */
  const SONO = 7, ACORDA = 6.5, DORME = 23, CARGA = 4.2, GASTO = 18.2;
  /* sono fora da noite: os primeiros 45 min são leves (30 min sobem uns 5% com a bateria em 40%); daí em diante aprofunda e carrega como o da noite */
  const LEVE = .75, COCHILO = 7, fundo = q => Math.min(q, LEVE) / COCHILO + Math.max(0, q - LEVE) / CARGA;
  const nomeSono = m => (m > 90 ? "sono extra" : "cochilo");
  const CUSTO = { estudo: .035, tela: .045, treino: .02 };            // por hora (o treino, por sessão)
  const CABECA = [["Leve", .9], ["Normal", .65], ["Cansada", .4], ["Acabada", .18]];
  /* itens que o dono criou: gastam (t = 1) ou recarregam (t = -1); força leve, média e forte, por hora */
  const FORCA = [["Pouco", .025], ["Médio", .05], ["Muito", .09]];
  const mod = x => ((x % 24) + 24) % 24;
  /* quem diz só um dos dois horários: o outro sai dele, com uma noite comum de sono no meio */
  const horarios = cfg => { cfg = obj(cfg); const a = hDe(cfg.ac), d = hDe(cfg.dm); return { ac: a == null && d != null ? mod(d + SONO) : a, dm: d == null && a != null ? mod(a - SONO) : d }; };
  /* a hora em que o dia vira para quem ainda não anotou nada: 4h30, ou o mais perto disso dentro do sono da pessoa (1h30 depois de dormir a 2 h antes de acordar) */
  const virada = cfg => { const { ac, dm } = horarios(cfg); if (ac == null) return 4.5; const de = ac - mod(ac - dm) + 1.5, ate = ac - 2; return Math.max(0, de > ate ? (de + ate) / 2 : lim(4.5, de, ate)); };
  const itens = cfg => (Array.isArray(obj(cfg).it) ? cfg.it : []).filter(x => x && x.id && !x.x);
  const cochilos = x => (Array.isArray(obj(x).n) ? x.n : []).filter(n => n && !n.x && num(n.f) && num(n.m) && n.m > 0).sort((a, b) => a.f - b.f);
  const carga = (antes, sono) => 1 - (1 - antes) * Math.exp(-sono / CARGA) - Math.max(0, SONO - sono) * .04;
  /* média do que foi anotado nos 7 dias antes de d; sem nada anotado, o valor comum */
  function costume(dias, d, campo, comum) {
    const v = []; for (let k = 1; k <= 7; k++) { const x = obj(dias[soma(d, -k)]), n = campo === "a" ? hDe(x.a) : x[campo]; if (num(n)) v.push(n); }
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : comum;
  }
  /* sono e hora de acordar quando nada foi anotado: o que a pessoa disse que costuma, senão a média dos 7 dias, senão o comum */
  function palpite(dias, d, cfg) {
    const { ac, dm } = horarios(cfg), dito = hDe(obj(cfg).ac), janela = ac != null ? lim(mod(ac - dm), 3, 10) : SONO;
    return { s: costume(dias, d, "s", janela), a: dito != null ? dito : costume(dias, d, "a", ac == null ? ACORDA : ac) };
  }
  /* períodos de sono fora da noite, juntando os que se sobrepõem: a mesma hora dormida conta uma vez só */
  function blocos(l, de) {
    const o = []; l.map(n => [Math.max(de, n.f - n.m / 60), n.f]).sort((a, b) => a[0] - b[0]).forEach(b => { const u = o[o.length - 1]; if (u && b[0] <= u[1]) u[1] = Math.max(u[1], b[1]); else o.push(b); });
    return o;
  }
  function nivel(dias, d, h, antes, ex, cfg) {
    const x = obj(dias[d]), p = palpite(dias, d, cfg), ac = hDe(x.a), acorda = ac == null ? p.a : ac, cs = cochilos(x).filter(n => n.f <= h);
    /* sono em partes: o que terminou antes de acordar de vez soma no sono da noite */
    const partes = cs.filter(n => n.f <= acorda), sono = (num(x.s) ? x.s : p.s) + blocos(partes, -24).reduce((s, b) => s + b[1] - b[0], 0), dia = cs.filter(n => n.f > acorda);
    const conta = obj(cfg).tela !== false, tela = conta && num(x.t) ? x.t : 0, i = obj(x.i);
    const meus = itens(cfg).reduce((s, k) => s + (num(i[k.id]) ? i[k.id] / 60 : 0) * (FORCA[k.f] || FORCA[1])[1] * (k.t === -1 ? -1 : 1), 0);
    const topo = carga(antes, sono), gasto = tela / 60 * CUSTO.tela + meus + (ex ? (ex.estudo || 0) / 60 * CUSTO.estudo + (ex.treino ? CUSTO.treino : 0) : 0);
    /* o dia sem o relato, com os cochilos de l: gasta acordado e recarrega em cada um, a partir do nível em que a pessoa estava */
    const em = (q, l) => {
      let v = topo, de = acorda;
      blocos(l.filter(n => n.f <= q), acorda).forEach(([ini, fim]) => { v *= Math.exp(-(ini - de) / GASTO); v += Math.max(0, 1 - (v - gasto)) * (1 - Math.exp(-fundo(fim - ini))); de = fim; });
      return v * Math.exp(-Math.max(0, q - de) / GASTO) - gasto;
    };
    /* o relato vale 70% na hora em que foi dito e perde força aos poucos (6 h); um cochilo depois dele também o alivia */
    const dito = x.c && CABECA[x.c.v] && num(x.c.h) ? x.c : null;
    const v = (q, l) => {
      let r = em(q, l); if (!dito || q < dito.h) return r; const k = blocos(l.filter(n => n.f <= q), acorda).reduce((s, b) => s + fundo(Math.max(0, b[1] - Math.max(dito.h, b[0]))), 0);
      return r + .7 * (CABECA[dito.v][1] - em(dito.h, l)) * Math.exp(-(q - dito.h) / 6 - k);
    };
    /* quanto cada cochilo devolveu: a bateria ao acordar dele, comparada com a de quem ficou acordado */
    const nv = (q, l) => lim(v(q, l), .04, 1), coch = cs.map(n => { const k = dia.indexOf(n); return { id: n.id, m: n.m, g: k < 0 ? null : Math.max(0, nv(n.f, dia.slice(0, k + 1)) - nv(n.f, dia.slice(0, k))) }; });
    return { v: nv(h, dia), sono, acorda, dito: num(x.s), tela, coch };
  }
  /* agora: Date. ex: { estudo (min de hoje), treino (feito hoje) }. Antes da virada, sem nada anotado, ainda é o dia de ontem. */
  function bateria(cer, agora, ex) {
    const dias = obj(obj(cer).dias), cfg = obj(obj(cer).cfg), vir = virada(cfg), dm = horarios(cfg).dm; let d = iso(agora), h = agora.getHours() + agora.getMinutes() / 60;
    if (h < vir && !dias[d]) { d = soma(d, -1); h += 24; }
    const on = soma(d, -1), noite = dm == null ? DORME : dm < vir ? dm + 24 : dm, antes = dias[on] ? lim(nivel(dias, on, noite, .3, null, cfg).v, .08, .6) : .3;
    return Object.assign({ d, h }, nivel(dias, d, h, antes, ex, cfg));
  }
  const horas = x => { const m = Math.round(x * 60), h = Math.floor(m / 60); return (h ? h + "h" : "") + (m % 60 ? (h ? pad(m % 60) : m % 60 + " min") : h ? "" : "0 min"); };
  const hm = x => { const m = Math.round(x * 60) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  function porque(b) {
    const o = [b.dito ? "Dormiu " + horas(b.sono) : "Sono estimado em " + horas(b.sono)], c = (b.coch || []).filter(n => n.g != null);
    if (c.length) o.push((c.length === 1 ? nomeSono(c[0].m) + " de " : c.some(n => n.m > 90) ? "sono extra, " : c.length + " cochilos, ") + horas(c.reduce((s, n) => s + n.m, 0) / 60));
    if (b.tela) o.push(horas(b.tela / 60) + " de tela");
    return o.join(" · ");
  }

  /* ---------- setores ---------- */
  const AULAS_INGLES = 20, TREINOS_MES = 16, FOLGA = 4;
  const SETORES = [["Matemática", "MT"], ["Linguagens", "LC"], ["Humanas", "CH"], ["Natureza", "CN"], ["Inglês", ""], ["Redação", "RD"], ["Corpo", ""]];
  /* sem tocar no setor por mais de 4 dias, ele enfraquece devagar, até 55% do que era; o que foi aprendido não some, reacende com revisão */
  const resta = d => (d == null || d <= FOLGA ? 1 : .55 + .45 * Math.exp(-(d - FOLGA) / 30));
  const desde = (ult, hoje) => (okD(ult) ? Math.max(0, entre(ult, hoje)) : null);
  function treinos(treino, hoje) {
    const o = {}; Object.values(obj(obj(treino).sessions)).forEach(s => { s = obj(s); if ((s.status === "completa" || s.status === "parcial") && s.u > 0) { const d = iso(new Date(s.u)); if (d <= hoje) o[d] = Math.max(o[d] || 0, s.status === "completa" ? 1 : .5); } });
    return o;
  }
  /* dados: { trilha (resumo da Trilha), ingles, treino, habTreino (registros do hábito de treino, se houver) } */
  function setores(dados, hoje) {
    const D = obj(dados), R = obj(D.trilha), A = obj(R.areas), I = obj(D.ingles);
    return SETORES.map(([n, a], i) => {
      let v = 0, ult = null, txt = "", app = "Trilha", k = "owl", u = "../enem/";
      if (a) {
        const x = obj(obj(R.set)[a] || A[a]), ct = num(x.ct) && x.ct > 0 ? x.ct : 0, cf = num(x.cf) ? x.cf : 0;
        v = num(x.pr) ? x.pr : ct ? cf / ct : 0; ult = x.ult || null;
        txt = a === "RD" ? (ct ? cf + " de " + pl(ct, "redação", "redações") : "Sem redação ainda") : ct ? cf + " de " + ct + " conteúdos fechados" + (x.an ? ", " + x.an + " em andamento" : "") : "Abra a Trilha uma vez para contar";
        if (a === "RD") u = "../enem/#redacao";
      } else if (n === "Inglês") {
        app = "Inglês"; k = "scroll"; u = "../ingles/";
        const f = Object.values(obj(obj(I.curso).aulas)).filter(x => obj(x).fim).length; v = Math.min(1, f / AULAS_INGLES);
        const ds = obj(I.days); ult = Object.keys(ds).filter(d => okD(d) && d <= hoje && (ds[d].done || (ds[d].app || 0) / 60 + (ds[d].duo || 0) + (ds[d].gem || 0) >= 5)).sort().pop() || null;
        txt = Math.min(f, AULAS_INGLES) + " de " + AULAS_INGLES + " aulas do bloco";
      } else {
        app = "Treino"; k = "glove"; u = "../treino/";
        const t = treinos(D.treino, hoje), h = obj(D.habTreino); Object.keys(h).forEach(d => { if (okD(d) && d <= hoje && h[d] > 0) t[d] = Math.max(t[d] || 0, 1); });
        const ini = soma(hoje, -27), ds = Object.keys(t).sort(), mes = ds.filter(d => d >= ini); v = Math.min(1, mes.reduce((s, d) => s + t[d], 0) / TREINOS_MES);
        ult = ds.pop() || null; txt = pl(mes.length, "treino", "treinos") + " em 4 semanas";
      }
      v = lim(v, 0, 1); const d = desde(ult, hoje), f = v ? resta(d) : 1;
      return { i, n, a, app, k, u, lv: v * f, cheio: v, dias: d, fraco: v > 0 && d != null && d > 10, txt };
    });
  }
  const total = ss => (ss.length ? ss.reduce((s, x) => s + x.lv, 0) / ss.length : 0);
  /* tinta no desenho: o começo aparece mais, para o primeiro avanço já ser visto; o número mostrado é sempre o de verdade */
  const tinta = lv => (lv > 0 ? Math.pow(lim(lv, 0, 1), .6) : 0);
  /* tem = já há avanço na parte: aí só falta a data (a Trilha ainda não foi aberta nesta versão), não é que não começou */
  const quando = (d, tem) => (d == null ? (tem ? "sem data ainda" : "ainda não começou") : d === 0 ? "hoje" : d === 1 ? "ontem" : "há " + d + " dias");

  /* ---------- o que fazer agora ----------
     x: { bat (0 a 1), h, dow, ciclo (resumo da roda da Trilha), feitos (ids dos avisos já feitos hoje), diasTreino [dow], evento ({t, e} em andamento),
          dorme e acorda (horas de costume, se a pessoa disse), hTreino e hEstudo (horas dos avisos) }: nada aqui depende de uma rotina fixa
     devolve { t (título), s (frase), b (botão), k (emblema), u (endereço) ou ac (ação do ATLAS) } */
  const CHAMA = { MT: "Matemática", CN: "Natureza", CH: "Humanas", LC: "Linguagens", RD: "Redação" };
  /* a vez da roda em palavras: em Natureza, Humanas e Linguagens vale a disciplina (Química), com o conteúdo ao lado */
  function vez(c) {
    if (!c) return null; const m = CHAMA[c.a] || c.a, cont = c.c || (c.n && c.n !== m ? c.n : "");
    return { nome: c.n && c.c && c.n !== c.c ? c.n : m, cont };
  }
  function sugere(x) {
    const f = new Set(x.feitos || []), c = x.ciclo && x.ciclo.a ? x.ciclo : null, h = x.h, b = x.bat;
    /* q: horas desde meia hora antes de dormir (22h30 no comum). A cama vale por 5h30, ou até a hora em que a pessoa costuma acordar */
    const deita = (num(x.dorme) ? x.dorme : DORME) - .5, q = mod(h - deita), fim = num(x.acorda) ? Math.min(5.5, mod(x.acorda - deita)) : 5.5;
    if (q < fim || (q >= 22 && b < .36)) return { t: "Cama", s: "Amanhã rende mais do que agora.", b: "Refoco da noite", k: "lua", ac: "refoco" };
    if (b < .26) return { t: "Melhor descansar", s: q < 17.5 ? "Um cochilo de 20 minutos, ou um tempo longe da tela, antes de qualquer coisa." : "Vinte minutos longe da tela antes de qualquer coisa.", b: "Reset de 2 minutos", k: "lua", ac: "sos" };
    const m = vez(c), est = { b: m ? "Estudar " + m.nome : "Abrir a Trilha", k: "owl", u: "../enem/#hoje" }, materia = m ? m.nome + (m.cont ? ": " + m.cont : "") : "O ENEM vem primeiro";
    /* treino: de 3 h antes a 3h30 depois da hora do aviso (18h no comum). Quem treina antes da hora de estudar vê o treino primeiro */
    const hT = num(x.hTreino) ? x.hTreino : 18, hE = num(x.hEstudo) ? x.hEstudo : 8, dT = mod(h - hT), diaT = !f.has("treino") && (x.diasTreino || []).includes(x.dow), bT = { t: "Hora do treino", b: "Abrir o Treino", k: "glove", u: "../treino/" };
    if (diaT && hT < hE && h >= hT - .5 && h < hE) return Object.assign({ s: "Primeiro o corpo. Depois, " + (c ? "a vez é de " + materia + "." : "a Trilha.") }, bT);
    if (!f.has("estudo")) {
      if (x.evento) return Object.assign({ t: x.evento.t, s: (x.evento.e ? "Até " + x.evento.e + ". Depois, " : "Depois, ") + (c ? "a vez é de " + materia + "." : "a Trilha.") }, est);
      if (b >= .6) return Object.assign({ t: "Hora de foco total", s: materia }, est);
      if (b >= .42) return Object.assign({ t: "Dá para um bloco", s: materia }, est);
      return Object.assign({ t: "Um bloco curto", s: m ? "25 min de " + materia : "25 min e pausa." }, est);
    }
    if (diaT && (dT >= 21 || dT < 3.5)) return Object.assign({ s: b < .4 ? "O estudo de hoje já foi. O parcial também conta." : "O estudo de hoje já foi. Agora o corpo." }, bT);
    if (!f.has("ingles")) return { t: "Agora o inglês", s: "O estudo de hoje já foi. Continua de onde parou.", b: "Abrir o Inglês", k: "scroll", u: "../ingles/" };
    if (q >= 21.5) return { t: "Dia fechado", s: f.has("leitura") ? "Estudo, inglês e leitura feitos." : "Agora é livro e cama, sem tela.", b: "Refoco da noite", k: "lua", ac: "refoco" };
    return Object.assign({ t: b >= .5 ? "Mais um bloco, se quiser" : "O principal já foi", s: c ? "A próxima da roda é " + materia + "." : "Revisão e questões, sem conteúdo novo." }, est);
  }

  const A = { SETORES, CABECA, FORCA, DORME, palpite, horarios, virada, itens, cochilos, nomeSono, hDe, AULAS_INGLES, TREINOS_MES, bateria, carga, porque, horas, hm, setores, total, tinta, resta, quando, vez, sugere, CHAMA, soma, iso };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else raiz.CerebroLogica = A;
})(typeof window !== "undefined" ? window : this);
