/* Lógica da Trilha de Treino, separada da interface.
   Funciona no navegador (window.TreinoLogica) e no Node (require), para os testes com node --test.
   Nada aqui mexe na tela nem no localStorage. */
(function (raiz) {
  "use strict";

  /* ---------- datas ---------- */
  const pad = n => (n < 10 ? "0" : "") + n;
  const pad3 = n => ("00" + n).slice(-3);
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = s => { const p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const okData = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;

  /* ---------- programa ---------- */
  const WTYPE = { 1: "SUP", 2: "BOXE", 3: "INF", 4: "BXC", 5: "FULL" };
  const CATS = ["Mosca", "Pena", "Médio", "Meio-pesado", "Pesado"];
  const TESTS = [
    { id: "flexoes", n: "Flexões", ex: "flexao", u: "reps", th: [5, 15, 25, 40], how: "Máximo seguido com boa execução. Parou mais de 2 s ou perdeu a linha do corpo, acabou." },
    { id: "agach", n: "Agachamentos em 1 min", ex: "agachamento", u: "reps", th: [20, 30, 40, 50], timer: 60, how: "Quantos agachamentos completos (coxa paralela) em 1 minuto." },
    { id: "mergulho", n: "Mergulho na cadeira", ex: "mergulho", u: "reps", th: [5, 12, 20, 30], how: "Máximo seguido, descendo até uns 90° no cotovelo. Cadeira firme, encostada na parede." },
    { id: "prancha", n: "Prancha", ex: "prancha", u: "s", th: [30, 60, 90, 120], sw: 1, how: "Tempo máximo com o corpo reto. Quadril caiu, acabou." },
    { id: "alcance", n: "Sentar e alcançar", ex: "sentar_alcancar", opts: ["joelho", "canela", "tornozelo", "pés", "passa dos pés"], how: "Pernas estendidas e juntas. Até onde as pontas dos dedos chegam, sem dobrar o joelho?" },
    { id: "cansaco", n: "Sombra 3 × 2 min", ex: "guarda", u: "nota", boxe: 1, how: "3 rounds de 2 min com 1 min de descanso, ritmo firme o tempo todo. No fim, dê uma nota de cansaço: 1 = tranquilo, 10 = no limite." }
  ];

  /* 12 semanas, seg a sex, a partir do início. Fim de semana pula para segunda.
     O 1º treino e a sexta das semanas 4, 8 e 12 são provas de nível. */
  function montarSlots(inicio) {
    const out = []; let st = parse(inicio); const dow = st.getDay();
    if (dow === 0 || dow === 6) st = addDays(st, dow === 0 ? 1 : 2);
    const mon = addDays(st, -(st.getDay() - 1)); let n = 0;
    for (let d = 0; d < 84; d++) {
      const dt = addDays(mon, d), wd = dt.getDay(); if (wd === 0 || wd === 6 || dt < st) continue;
      const wk = Math.floor(d / 7) + 1; if (wk > 12) break;
      n++; let t = WTYPE[wd];
      if (n === 1 || ((wk === 4 || wk === 8 || wk === 12) && wd === 5)) t = "PROVA";
      out.push({ n, date: dt, iso: iso(dt), wd, week: wk, phase: Math.ceil(wk / 4), type: t, wip: (wk - 1) % 4 });
    }
    return out;
  }

  /* nível (0 = Mosca ... 4 = Pesado) de um resultado de teste */
  function lvl(t, v) {
    if (v === "" || v == null) return null;
    if (t.opts) { const i = t.opts.indexOf(v); return i < 0 ? null : i; }
    if (t.id === "cansaco") { v = +v; return v >= 9 ? 0 : v >= 8 ? 1 : v >= 6 ? 2 : v >= 4 ? 3 : 4; }
    let k = 0; t.th.forEach(x => { if (+v >= x) k++; }); return k;
  }
  /* categorias da prova: força (média dos 4 testes de força), flexibilidade, cardio e geral (com 4 testes ou mais) */
  function provaCats(p) {
    const r = {}, f = [], all = [];
    TESTS.forEach(t => { const l = lvl(t, p[t.id]); r[t.id] = l; if (l != null) { all.push(l); if (["flexoes", "agach", "mergulho", "prancha"].indexOf(t.id) >= 0) f.push(l); } });
    const av = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
    r.forca = av(f); r.flex = r.alcance; r.cardio = r.cansaco; r.geral = all.length >= 4 ? av(all) : null; return r;
  }
  /* treinos completos seguidos até hoje (hoje ainda sem treino não quebra a sequência) */
  function sequencia(slots, sessoes, hojeIso) {
    let streak = 0, started = false;
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i]; if (s.iso > hojeIso) continue; const st = (sessoes[s.n] || {}).status;
      if (st === "completa") { streak++; started = true; } else if (!started && s.iso === hojeIso) continue; else break;
    }
    return streak;
  }

  /* ---------- dados ---------- */
  const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");
  const num = x => typeof x === "number" && isFinite(x);
  const mapa = (o, f, max) => { const r = {}; if (o && typeof o === "object") Object.keys(o).slice(0, max || 400).forEach(k => { const v = f(o[k]); if (v !== undefined) r[String(k).slice(0, 40)] = v; }); return r; };
  const valorSerie = v => (v === "" || v == null ? undefined : (num(v) ? v : (/^\d{1,4}$/.test(String(v)) ? String(v) : undefined)));
  function limparSessao(d) {
    if (!d || typeof d !== "object") return null;
    return {
      sets: mapa(d.sets, valorSerie), done: mapa(d.done, v => (v ? true : undefined)), chk: mapa(d.chk, v => (v ? true : undefined)),
      rounds: mapa(d.rounds, v => (v ? true : undefined)), prova: mapa(d.prova, v => (v === "" || v == null ? undefined : String(v).slice(0, 20)), 20),
      status: ["completa", "parcial", "nao"].includes(d.status) ? d.status : "",
      secs: num(d.secs) ? Math.max(0, Math.min(6 * 3600, Math.round(d.secs))) : 0,
      rpe: str(String(d.rpe == null ? "" : d.rpe), 3), energy: str(String(d.energy == null ? (d.energia == null ? "" : d.energia) : d.energy), 3),
      quality: str(String(d.quality == null ? (d.execucao == null ? "" : d.execucao) : d.quality), 3), notes: str(d.notes != null ? d.notes : d.notas, 1000),
      u: num(d.u) ? d.u : 0
    };
  }
  const padrao = () => ({ v: 1, start: "", sessions: {}, rest: 60, unlocked: {}, badges: {}, pu: 0, tab: "trilha", atualizado: 0, cron: null });
  /* Valida um estado (do aparelho, de um arquivo importado ou da sincronização).
     Aceita também a exportação do artefato antigo: {inicio, sessoes}. */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-treino" && src.dados) src = src.dados;
    const inicio = src.start || src.inicio, ses = src.sessions || src.sessoes;
    o.start = okData(inicio) ? inicio : "";
    Object.keys(ses && typeof ses === "object" ? ses : {}).slice(0, 80).forEach(k => { const n = +k; if (Number.isInteger(n) && n >= 1 && n <= 60) { const d = limparSessao(ses[k]); if (d) o.sessions[n] = d; } });
    o.rest = num(src.rest) ? Math.min(300, Math.max(15, Math.round(src.rest))) : 60;
    o.unlocked = mapa(src.unlocked, v => (v ? true : undefined), 5);
    o.badges = mapa(src.badges, v => (okData(v) ? v : undefined), 30);
    o.pu = num(src.pu) ? src.pu : 0;
    o.tab = ["trilha", "treino", "lib", "dados"].includes(src.tab) ? src.tab : "trilha";
    o.sel = Number.isInteger(src.sel) ? src.sel : undefined;
    /* cronômetro em andamento (treino aberto): sobrevive a fechar o app; é deste aparelho */
    const c = src.cron;
    o.cron = c && Number.isInteger(c.day) && c.day >= 1 && c.day <= 60 && num(c.t0) && num(c.base) ? { day: c.day, t0: c.t0, base: Math.max(0, Math.round(c.base)) } : null;
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    return o;
  }
  /* Junta dois aparelhos: cada treino pelo horário da última mudança (u); perfil (início, descanso, fases, conquistas) pelo pu. */
  function mesclar(a, b) {
    const novo = (b.pu || 0) > (a.pu || 0) ? b : a, velho = novo === a ? b : a;
    const o = JSON.parse(JSON.stringify(novo));
    o.sessions = {};
    new Set([...Object.keys(a.sessions || {}), ...Object.keys(b.sessions || {})]).forEach(n => {
      const x = (a.sessions || {})[n], y = (b.sessions || {})[n];
      o.sessions[n] = JSON.parse(JSON.stringify(!x ? y : !y ? x : ((y.u || 0) > (x.u || 0) ? y : x)));
    });
    o.badges = Object.assign({}, velho.badges, novo.badges);
    o.cron = a.cron || null;   // o cronômetro é do aparelho onde está correndo (a = este aparelho)
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    return o;
  }

  const T = { pad, pad3, iso, parse, addDays, okData, WTYPE, CATS, TESTS, montarSlots, lvl, provaCats, sequencia, padrao, limpar, limparSessao, mesclar };
  if (typeof module !== "undefined" && module.exports) module.exports = T; else raiz.TreinoLogica = T;
})(typeof window !== "undefined" ? window : this);
