/* Cérebro do ATLAS: contas da bateria, dos sete setores, da sugestão do momento e das próximas linhas do dia.
   Sem interface: vale no navegador (window.CerebroLogica) e no Node (require), para os testes. Só lê; quem guarda é o logica.js.

   Bateria: modelo de dois processos do sono (carrega dormindo, constante de 4,2 h; gasta acordado, 18,2 h), mais o que cansa no dia.
   É estimativa, não medida: o que o dono diz ("como está a cabeça") puxa o número para perto do relato.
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
  const SONO = 7, ACORDA = 6.5, CARGA = 4.2, GASTO = 18.2;
  const CUSTO = { estudo: .035, tela: .045, treino: .02 };            // por hora (o treino, por sessão)
  const CABECA = [["Leve", .9], ["Normal", .65], ["Cansada", .4], ["Acabada", .18]];
  const carga = (antes, sono) => 1 - (1 - antes) * Math.exp(-sono / CARGA) - Math.max(0, SONO - sono) * .04;
  /* média do que foi anotado nos 7 dias antes de d; sem nada anotado, o valor comum */
  function costume(dias, d, campo, comum) {
    const v = []; for (let k = 1; k <= 7; k++) { const x = obj(dias[soma(d, -k)]), n = campo === "a" ? hDe(x.a) : x[campo]; if (num(n)) v.push(n); }
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : comum;
  }
  function nivel(dias, d, h, antes, ex) {
    const x = obj(dias[d]), sono = num(x.s) ? x.s : costume(dias, d, "s", SONO), ac = hDe(x.a), acorda = ac == null ? costume(dias, d, "a", ACORDA) : ac;
    const topo = carga(antes, sono), gasto = (num(x.t) ? x.t / 60 : 0) * CUSTO.tela + (ex ? (ex.estudo || 0) / 60 * CUSTO.estudo + (ex.treino ? CUSTO.treino : 0) : 0);
    const em = q => topo * Math.exp(-Math.max(0, q - acorda) / GASTO) - gasto;
    let v = em(h);
    /* o relato vale 70% na hora em que foi dito e perde força aos poucos (6 h) */
    if (x.c && CABECA[x.c.v] && h >= x.c.h) v += .7 * (CABECA[x.c.v][1] - em(x.c.h)) * Math.exp(-(h - x.c.h) / 6);
    return { v: lim(v, .04, 1), sono, acorda, dito: num(x.s), tela: num(x.t) ? x.t : 0 };
  }
  /* agora: Date. ex: { estudo (min de hoje), treino (feito hoje) }. Antes das 4h30, sem nada anotado, ainda é o dia de ontem. */
  function bateria(cer, agora, ex) {
    const dias = obj(obj(cer).dias); let d = iso(agora), h = agora.getHours() + agora.getMinutes() / 60;
    if (h < 4.5 && !dias[d]) { d = soma(d, -1); h += 24; }
    const on = soma(d, -1), antes = dias[on] ? lim(nivel(dias, on, 23, .3, null).v, .08, .6) : .3;
    return Object.assign({ d, h }, nivel(dias, d, h, antes, ex));
  }
  const horas = x => { const m = Math.round(x * 60), h = Math.floor(m / 60); return (h ? h + "h" : "") + (m % 60 ? (h ? pad(m % 60) : m % 60 + " min") : h ? "" : "0 min"); };
  const hm = x => { const m = Math.round(x * 60) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  function porque(b) {
    const o = [b.dito ? "Dormiu " + horas(b.sono) : "Sono estimado em " + horas(b.sono)];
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
  const quando = d => (d == null ? "ainda não começou" : d === 0 ? "hoje" : d === 1 ? "ontem" : "há " + d + " dias");

  /* ---------- o que fazer agora ----------
     x: { bat (0 a 1), h, dow, ciclo (resumo da roda da Trilha), feitos (ids dos avisos já feitos hoje), diasTreino [dow], evento ({t, e} em andamento) }
     devolve { t (título), s (frase), b (botão), k (emblema), u (endereço) ou ac (ação do ATLAS) } */
  const CHAMA = { MT: "Matemática", CN: "Natureza", CH: "Humanas", LC: "Linguagens", RD: "Redação" };
  /* a vez da roda em palavras: em Natureza, Humanas e Linguagens vale a disciplina (Química), com o conteúdo ao lado */
  function vez(c) {
    if (!c) return null; const m = CHAMA[c.a] || c.a, cont = c.c || (c.n && c.n !== m ? c.n : "");
    return { nome: c.n && c.c && c.n !== c.c ? c.n : m, cont };
  }
  function sugere(x) {
    const f = new Set(x.feitos || []), c = x.ciclo && x.ciclo.a ? x.ciclo : null, h = x.h, b = x.bat;
    if (h < 4 || h >= 22.5 || (h >= 20.5 && b < .36)) return { t: "Cama", s: "Amanhã rende mais do que agora.", b: "Refoco da noite", k: "lua", ac: "refoco" };
    if (b < .26) return { t: "Melhor descansar", s: "Vinte minutos longe da tela antes de qualquer coisa.", b: "Reset de 2 minutos", k: "lua", ac: "sos" };
    const m = vez(c), est = { b: m ? "Estudar " + m.nome : "Abrir a Trilha", k: "owl", u: "../enem/#hoje" }, materia = m ? m.nome + (m.cont ? ": " + m.cont : "") : "O ENEM vem primeiro";
    if (!f.has("estudo")) {
      if (x.evento) return Object.assign({ t: x.evento.t, s: (x.evento.e ? "Até " + x.evento.e + ". Depois, " : "Depois, ") + (c ? "a vez é de " + materia + "." : "a Trilha.") }, est);
      if (b >= .6) return Object.assign({ t: "Hora de foco total", s: materia }, est);
      if (b >= .42) return Object.assign({ t: "Dá para um bloco", s: materia }, est);
      return Object.assign({ t: "Um bloco curto", s: m ? "25 min de " + materia : "25 min e pausa." }, est);
    }
    if (!f.has("treino") && h >= 15 && h < 21.5 && (x.diasTreino || []).includes(x.dow)) return { t: "Hora do treino", s: b < .4 ? "O estudo de hoje já foi. O parcial também conta." : "O estudo de hoje já foi. Agora o corpo.", b: "Abrir o Treino", k: "glove", u: "../treino/" };
    if (!f.has("ingles")) return { t: "Agora o inglês", s: "O estudo de hoje já foi. Continua de onde parou.", b: "Abrir o Inglês", k: "scroll", u: "../ingles/" };
    if (h >= 20) return { t: "Dia fechado", s: f.has("leitura") ? "Estudo, inglês e leitura feitos." : "Agora é livro e cama, sem tela.", b: "Refoco da noite", k: "lua", ac: "refoco" };
    return Object.assign({ t: b >= .5 ? "Mais um bloco, se quiser" : "O principal já foi", s: c ? "A próxima da roda é " + materia + "." : "Revisão e questões, sem conteúdo novo." }, est);
  }

  const A = { SETORES, CABECA, AULAS_INGLES, TREINOS_MES, bateria, carga, porque, horas, hm, setores, total, tinta, resta, quando, vez, sugere, CHAMA, soma, iso };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else raiz.CerebroLogica = A;
})(typeof window !== "undefined" ? window : this);
