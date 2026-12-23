/* Resumo do estudo para o cartão de compartilhar (story), separado da interface da Trilha.
   Lê só o estado (S.tent, S.estudo, S.mapa); não grava nada. Funciona no navegador (window.ResumoTrilha) e no Node (testes). */
(function (raiz) {
  "use strict";
  const pad = n => (n < 10 ? "0" : "") + n;
  const isoDe = s => { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const somaDia = (s, n) => { const d = isoDe(s); d.setDate(d.getDate() + n); return iso(d); };
  const DIA_CURTO = ["D", "S", "T", "Q", "Q", "S", "S"];
  const FIN = ["Estudado", "Em revisão", "Consolidado"];
  const longa = d => { const t = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const dm = d => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });

  /* números de um conjunto de dias: minutos estudados, questões, acertos, conteúdos finalizados */
  function numeros(S, dias) {
    const set = new Set(dias), tent = (S.tent || []).filter(t => set.has(t.d));
    const min = (S.estudo || []).filter(e => set.has(e.data)).reduce((a, e) => a + (e.min || 0), 0);
    const mapa = S.mapa || {}, fin = Object.keys(mapa).filter(c => FIN.includes(mapa[c].status) && set.has(mapa[c].fim)).length;
    const ok = tent.filter(t => t.ok).length;
    return { min, q: tent.length, ok, pct: tent.length ? Math.round(100 * ok / tent.length) : null, fin };
  }
  function diasSeguidos(S, hoje) {
    const ativos = new Set((S.tent || []).map(t => t.d).concat((S.estudo || []).filter(e => e.min > 0).map(e => e.data)));
    let k = ativos.has(hoje) ? hoje : somaDia(hoje, -1), n = 0;
    while (ativos.has(k) && n < 400) { n++; k = somaDia(k, -1); }
    return n;
  }
  /* extra: {focoMin: minutos da sessão em andamento, minimoOk: mínimo do dia cumprido} */
  function resumoCartao(S, hoje, periodo, extra) {
    extra = extra || {}; const dt = isoDe(hoje), seg = somaDia(hoje, -((dt.getDay() + 6) % 7));
    const semana = [0, 1, 2, 3, 4, 5, 6].map(i => somaDia(seg, i)), porDia = semana.map(k => numeros(S, [k]));
    porDia[semana.indexOf(hoje)].min += extra.focoMin || 0;
    const usaMin = porDia.some(x => x.min > 0), seq = diasSeguidos(S, hoje);
    const barras = { r: semana.map(k => DIA_CURTO[isoDe(k).getDay()]), v: porDia.map(x => (usaMin ? x.min : x.q)), marca: semana.indexOf(hoje), titulo: usaMin ? "Minutos de estudo na semana" : "Questões na semana" };
    if (periodo === "semana") {
      const n = numeros(S, semana); n.min += extra.focoMin || 0;
      const ativos = porDia.filter(x => x.min > 0 || x.q > 0).length, a = isoDe(semana[0]), b = isoDe(semana[6]);
      return { kicker: "ATLAS · Estudo ENEM", titulo: "Minha semana", sub: a.getMonth() === b.getMonth() ? a.getDate() + " a " + dm(b) : dm(a) + " a " + dm(b),
        destaque: n.min ? { v: String(n.min), u: "min de estudo" } : { v: String(n.q), u: "questões" },
        stats: [{ k: "Questões", v: String(n.q) }, { k: "Acerto", v: n.pct == null ? "–" : n.pct + "%" }, { k: "Conteúdos", v: String(n.fin) }, { k: "Dias de estudo", v: ativos + "/7" }],
        selos: [ativos === 7 ? "Todos os dias da semana" : "", seq > 1 ? seq + " dias seguidos" : ""], barras };
    }
    const n = porDia[semana.indexOf(hoje)];
    return { kicker: "ATLAS · Estudo ENEM", titulo: "Estudo de hoje", sub: longa(dt),
      destaque: n.min ? { v: String(n.min), u: "min de estudo" } : { v: String(n.q), u: n.q === 1 ? "questão" : "questões" },
      stats: [{ k: "Questões", v: String(n.q) }, { k: "Acerto", v: n.pct == null ? "–" : n.pct + "%" }, { k: "Conteúdos", v: String(n.fin) }, { k: "Sequência", v: seq + (seq === 1 ? " dia" : " dias") }],
      selos: [extra.minimoOk ? "Mínimo cumprido" : "", n.pct != null && n.q >= 5 && n.pct >= 70 ? "Acerto de " + n.pct + "%" : ""], barras };
  }

  /* Blocos de estudo de um dia, [[início, fim]] em ms: sessões e questões com menos de 1 hora entre elas são o mesmo bloco.
     O ATLAS usa para saber se o estudo e o complementar já foram feitos (avisos). */
  function blocosDia(S, dia) {
    const v = (S.estudo || []).filter(e => e.data === dia && e.ts > 0 && (e.min || 0) > 0).map(e => [e.ini > 0 ? e.ini : e.ts - e.min * 60000, e.fim > 0 ? e.fim : e.ts])
      .concat((S.tent || []).filter(t => t.d === dia && t.ts > 0).map(t => [t.ts, t.ts])).sort((a, b) => a[0] - b[0]);
    const out = [];
    v.forEach(x => { const u = out[out.length - 1]; if (u && x[0] - u[1] < 3600000) u[1] = Math.max(u[1], x[1]); else out.push([x[0], x[1]]); });
    return out;
  }

  const R = { blocosDia, numeros, diasSeguidos, resumoCartao };
  if (typeof module !== "undefined" && module.exports) module.exports = R; else raiz.ResumoTrilha = R;
})(typeof window !== "undefined" ? window : this);
