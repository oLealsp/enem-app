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

  /* ---------- Plano de 3 dias (25/12/2026) ----------
     Corpo todo em cada treino, 3 vezes por semana, e a fila anda por treino FEITO, não pelo calendário: faltou, o próximo espera.
     S.p3 = { n0: último treino do plano antigo (o que já foi feito fica como está), em: dia em que o plano começou, dias: [1, 3, 5], eq: equipamento de puxada }.
     Os treinos novos continuam a numeração (n0 + 1, n0 + 2…). Cada sessão feita guarda o dia (d) e o tipo (tp). */
  const DIAS3 = [1, 3, 5], EQS = ["mochila", "elastico", "barra"], POR_FASE = 12;
  const temRegistro = d => !!d && !!(d.status || d.secs || d.rpe || d.notes || ["sets", "done", "chk", "rounds", "prova", "extras"].some(k => d[k] && Object.keys(d[k]).length));
  const feito = d => !!d && (d.status === "completa" || d.status === "parcial");
  function novoP3(S, hojeIso) {
    const ns = Object.keys(S.sessions || {}).map(Number).filter(n => temRegistro(S.sessions[n]));
    return { n0: ns.length ? Math.max(...ns) : 0, em: hojeIso, dias: DIAS3.slice(), eq: "mochila" };
  }
  /* próximo dia de treino a partir de "de" (inclusive) */
  function proximoDia(de, dias) { let d = de; for (let i = 0; i < 8; i++, d = addDays(d, 1)) if (dias.includes(d.getDay())) return d; return de; }
  function montarPlano(S, hojeIso) {
    if (!S.p3) return montarSlots(S.start);
    const p = S.p3, ses = S.sessions || {}, out = montarSlots(S.start).filter(s => s.n <= p.n0).map(s => Object.assign(s, { velho: true }));
    for (let n = out.length + 1; n <= p.n0; n++) out.push({ n, date: parse(p.em), iso: p.em, wd: parse(p.em).getDay(), week: 1, phase: 1, type: "SUP", wip: 0, velho: true }); // início mudado depois: nenhum registro fica sem lugar
    const temProva = out.some(s => s.type === "PROVA" && (ses[s.n] || {}).status === "completa");
    let k = 1; while (feito(ses[p.n0 + k])) k++;
    const tot = Math.max(3 * POR_FASE, Math.ceil(k / POR_FASE) * POR_FASE, Math.max(0, ...Object.keys(ses).map(Number)) - p.n0);
    const datas = Object.keys(ses).filter(n => feito(ses[n]) && ses[n].d).map(n => ses[n].d).sort(), ult = datas[datas.length - 1];
    const hoje = parse(hojeIso), folga = p.dias.some(x => p.dias.includes((x + 1) % 7)) ? 1 : 2; // um dia de descanso entre treinos, a não ser que o dono tenha escolhido dias seguidos
    let cur = hoje; if (ult) { const min = addDays(parse(ult), folga); if (min > hoje) cur = min; }
    for (let i = 1; i <= tot; i++) {
      const n = p.n0 + i, d = ses[n] || {}, week = Math.ceil(i / 3), phase = Math.min(3, Math.ceil(week / 4));
      let dt; if (d.d) dt = parse(d.d); else { dt = proximoDia(cur, p.dias); cur = addDays(dt, 1); }
      const type = TIPOS3.includes(d.tp) ? d.tp : i % POR_FASE === 0 || (i === 1 && !temProva) ? "PROVA" : ["A", "B", "C"][(i - 1) % 3];
      out.push({ n, k: i, date: dt, iso: iso(dt), wd: dt.getDay(), week, phase, type, wip: (week - 1) % 4 });
    }
    return out;
  }
  const TIPOS3 = ["A", "B", "C", "PROVA"];
  /* treinos seguidos: conta para trás enquanto o intervalo for de até 4 dias (seg, qua e sex cabem com folga de um dia) */
  function seguidos(slots, sessoes, hojeIso) {
    const ds = slots.filter(s => (sessoes[s.n] || {}).status === "completa" && s.iso <= hojeIso).map(s => (sessoes[s.n].d || s.iso)).sort().reverse();
    let n = 0, ref = hojeIso; for (const d of ds) { if (Math.round((parse(ref) - parse(d)) / 864e5) > 4) break; n++; ref = d; } return n;
  }

  /* ---------- dor ----------
     A dor pode ser marcada no fim do treino (d.dor) ou estar só na anotação. Vale até o dono tocar em "Já passou" (S.dorOk[região] = dia). */
  const REGIOES = { abdomen: "abdômen", lombar: "lombar", ombro: "ombro", joelho: "joelho", punho: "punho" };
  const PALAVRA = { abdomen: /abd[oô]m|barriga|virilha/i, lombar: /lombar|coluna/i, ombro: /ombro/i, joelho: /joelho/i, punho: /punho|pulso/i };
  function dorDe(d) {
    if (!d) return ""; if (d.dor === "nada") return ""; if (REGIOES[d.dor]) return d.dor;
    const t = String(d.notes || ""); if (/\b(sem|nenhuma?|zero) dor/i.test(t) || !/\bdor(es)?\b|doeu|doendo|fisgad|pontada|distens|lesion|machuq|estir/i.test(t)) return "";
    return Object.keys(PALAVRA).find(k => PALAVRA[k].test(t)) || "";
  }
  /* regiões com dor em aberto: [{r, d (dia), n}], da mais recente para a mais antiga */
  function doresAtivas(slots, sessoes, ok) {
    const o = {}; slots.forEach(s => { const d = sessoes[s.n], r = dorDe(d); if (r) { const dia = d.d || s.iso; if (!((ok || {})[r] >= dia)) o[r] = { r, d: dia, n: s.n }; } });
    return Object.values(o).sort((a, b) => (a.d < b.d ? 1 : -1));
  }
  /* o que sai do treino enquanto dói, e o que entra no lugar ("" = só sai) */
  const TROCA = {
    abdomen: { prancha: "panturrilha", dead_bug: "panturrilha", canoinha: "panturrilha", elev_pernas: "panturrilha", abdominal: "panturrilha", prancha_lateral: "panturrilha", mountain: "", burpee: "", barra_fixa: "remada_uni", agach_salto: "agachamento", flexao_explosiva: "flexao_inclinada", flexao_declinada: "flexao_inclinada", flexao: "flexao_inclinada", flexao_diamante: "flexao_inclinada" },
    lombar: { terra_uni: "ponte", remada_mochila: "remada_uni", elev_pernas: "dead_bug", canoinha: "dead_bug", superman: "ytw", agach_salto: "agachamento" },
    ombro: { flexao_pike: "flexao_inclinada", mergulho: "flexao_inclinada", flexao_declinada: "flexao_inclinada", flexao_diamante: "flexao_inclinada", flexao_explosiva: "flexao_inclinada", barra_fixa: "remada_uni" },
    joelho: { agachamento: "ponte", agach_pausa: "ponte", agach_salto: "ponte", bulgaro: "terra_uni", afundo_reverso: "ponte", afundo_salto: "ponte", cadeira_iso: "ponte" },
    punho: { flexao: "ytw", flexao_inclinada: "ytw", flexao_pike: "ytw", flexao_diamante: "ytw", flexao_declinada: "ytw", flexao_explosiva: "ytw", mergulho: "ytw", mountain: "", burpee: "" }
  };
  /* aplica as trocas; devolve o exercício que fica, ou "" se sai. Troca em cadeia (ombro e punho juntos) sem dar volta. */
  function semDor(ex, regioes) { let e = ex; for (let i = 0; i < 4; i++) { const r = (regioes || []).find(x => TROCA[x] && e in TROCA[x]); if (!r) return e; e = TROCA[r][e]; if (!e) return ""; } return ""; }

  /* ---------- carga que se ajusta ----------
     Regra: a série boa termina com 1 a 3 repetições de sobra (esforço 7 a 9). Olha a última vez do exercício: folgou, sobe; pesou, mantém; estourou, desce.
     Passou do teto de repetições, sobe a dificuldade (variação ou peso) e volta para a faixa de baixo. */
  const SOBRA = { 1: .6, 2: .68, 3: .72 };
  function ultimaVez(ex, sessoes, antesDe) {
    const ns = Object.keys(sessoes || {}).map(Number).filter(n => n < antesDe).sort((a, b) => b - a);
    for (const n of ns) { const d = sessoes[n], v = Object.keys(d.sets || {}).filter(k => k.split("#")[0] === ex && !chaveExtra(k) && +d.sets[k] > 0).map(k => +d.sets[k]);
      if (v.length) return { n, v, rpe: +d.rpe || 0, kg: +(d.kg || {})[ex] || 0, dor: dorDe(d) }; }
    return null;
  }
  /* o: {seg: conta em segundos, base: número da prova, m: fração, fase, ult, teto, min} → {alvo, sobe: passou do teto, porque} */
  function alvoSerie(o) {
    const min = o.min || (o.seg ? 15 : 5), teto = o.teto || (o.seg ? 60 : 20), passo = o.seg ? 5 : 1; let a, porque = "";
    if (o.ult && o.ult.v.length) {
      const med = o.ult.v.reduce((x, y) => x + y, 0) / o.ult.v.length, r = o.ult.rpe;
      if (r >= 10) { a = med * .85; porque = "Na última foi no limite: hoje, um pouco menos."; }
      else if (r === 9) { a = med; porque = "Na última pesou: repete e capricha."; }
      else { a = med + passo * (r && r <= 6 ? 2 : 1); porque = r ? "Na última sobrou: um pouco mais." : ""; }
    } else a = (o.base || 0) * (o.m || 1) * SOBRA[o.fase || 1];
    a = o.seg ? Math.round(a / 5) * 5 : Math.floor(a + 1e-9);
    const sobe = a > teto; return { alvo: Math.max(min, Math.min(teto, a)), sobe, porque };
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
  /* ---------- exercícios extras (antes ou depois do treino do dia) ----------
     Cada extra: { id, q ("antes" | "depois"), k, ... }
       k "serie": exercício com séries — ex, s (séries), v (alvo: repetições ou segundos)
       k "guia":  movimentos guiados pelo cronômetro (alongamento, aquecimento) — t (nome), it: [[ex, segundos], ...]
       k "round": rounds de sombra — r (rounds), len (segundos por round), rest (descanso)
     Onde ficam os registros (chaves que não colidem com as do plano):
       séries: sets/done["<ex>#x<id>.<série>"]; guiados: chk["x<id>#<i>"]; rounds: rounds["x<id>#<r>"]. */
  const okEx = x => typeof x === "string" && /^[a-z0-9_]{1,30}$/.test(x);
  const inteiro = (v, a, b, pad) => (num(v) ? Math.min(b, Math.max(a, Math.round(v))) : pad);
  function limparExtra(x) {
    if (!x || typeof x !== "object" || typeof x.id !== "string" || !/^[a-z0-9]{1,10}$/.test(x.id)) return null;
    const base = { id: x.id, q: x.q === "antes" ? "antes" : "depois" };
    if (x.k === "serie") return okEx(x.ex) ? Object.assign(base, { k: "serie", ex: x.ex, s: inteiro(x.s, 1, 10, 3), v: inteiro(x.v, 1, 600, 10) }) : null;
    if (x.k === "guia") {
      const it = (Array.isArray(x.it) ? x.it : []).filter(p => Array.isArray(p) && okEx(p[0])).slice(0, 12).map(p => [p[0], inteiro(p[1], 5, 600, 30)]);
      return it.length ? Object.assign(base, { k: "guia", t: str(x.t, 40), it }) : null;
    }
    if (x.k === "round") return Object.assign(base, { k: "round", r: inteiro(x.r, 1, 12, 1), len: inteiro(x.len, 30, 600, 120), rest: inteiro(x.rest, 0, 300, 60) });
    return null;
  }
  const chaveSerieExtra = (x, j) => x.ex + "#x" + x.id + "." + j;
  /* tira um extra da sessão junto com o que foi anotado nele (o resto do treino fica como está) */
  function tirarExtra(d, id) {
    const x = (d.extras || []).find(e => e.id === id); if (!x) return d;
    d.extras = d.extras.filter(e => e !== x);
    const pre = x.k === "serie" ? x.ex + "#x" + x.id + "." : "x" + x.id + "#";
    ["sets", "done", "chk", "rounds"].forEach(c => { if (d[c]) Object.keys(d[c]).forEach(k => { if (k.indexOf(pre) === 0) delete d[c][k]; }); });
    return d;
  }
  /* série que está nos registros de uma chave: "flexao#2" → 2; "abdominal#xab12.1" → 1 (extra) */
  const serieDaChave = k => { const p = String(k).split("#")[1] || ""; const m = p.match(/^x[a-z0-9]+\.(\d+)$/); return m ? +m[1] : +p; };
  const chaveExtra = k => /^x[a-z0-9]+[.#]?/.test(String(k).split("#")[1] || "");

  function limparSessao(d) {
    if (!d || typeof d !== "object") return null;
    const extras = (Array.isArray(d.extras) ? d.extras : []).slice(0, 30).map(limparExtra).filter(Boolean);
    const o = {
      sets: mapa(d.sets, valorSerie), done: mapa(d.done, v => (v ? true : undefined)), chk: mapa(d.chk, v => (v ? true : undefined)),
      rounds: mapa(d.rounds, v => (v ? true : undefined)), prova: mapa(d.prova, v => (v === "" || v == null ? undefined : String(v).slice(0, 20)), 20),
      status: ["completa", "parcial", "nao"].includes(d.status) ? d.status : "",
      secs: num(d.secs) ? Math.max(0, Math.min(6 * 3600, Math.round(d.secs))) : 0,
      rpe: str(String(d.rpe == null ? "" : d.rpe), 3), energy: str(String(d.energy == null ? (d.energia == null ? "" : d.energia) : d.energy), 3),
      quality: str(String(d.quality == null ? (d.execucao == null ? "" : d.execucao) : d.quality), 3), notes: str(d.notes != null ? d.notes : d.notas, 1000),
      u: num(d.u) ? d.u : 0
    };
    if (extras.length) o.extras = extras;
    /* plano de 3 dias: dia em que foi feito, tipo do treino, dor e peso usado (só quando existem: sessão antiga fica igual) */
    if (okData(d.d)) o.d = d.d; if (TIPOS3.includes(d.tp)) o.tp = d.tp; if (d.dor === "nada" || REGIOES[d.dor]) o.dor = d.dor;
    const kg = mapa(d.kg, v => (num(+v) && +v > 0 && +v <= 200 ? String(v).slice(0, 6) : undefined), 20); if (Object.keys(kg).length) o.kg = kg;
    return o;
  }
  const MAX_N = 400;
  const padrao = () => ({ v: 1, start: "", sessions: {}, rest: 60, unlocked: {}, badges: {}, pu: 0, tab: "trilha", atualizado: 0, cron: null });
  /* Valida um estado (do aparelho, de um arquivo importado ou da sincronização).
     Aceita também a exportação do artefato antigo: {inicio, sessoes}. */
  function limpar(src) {
    const o = padrao(); if (!src || typeof src !== "object") return o;
    if (src.tipo === "atlas-treino" && src.dados) src = src.dados;
    const inicio = src.start || src.inicio, ses = src.sessions || src.sessoes;
    o.start = okData(inicio) ? inicio : "";
    Object.keys(ses && typeof ses === "object" ? ses : {}).slice(0, 400).forEach(k => { const n = +k; if (Number.isInteger(n) && n >= 1 && n <= MAX_N) { const d = limparSessao(ses[k]); if (d) o.sessions[n] = d; } });
    o.rest = num(src.rest) ? Math.min(300, Math.max(15, Math.round(src.rest))) : 60;
    o.unlocked = mapa(src.unlocked, v => (v ? true : undefined), 5);
    o.badges = mapa(src.badges, v => (okData(v) ? v : undefined), 30);
    o.pu = num(src.pu) ? src.pu : 0;
    o.tab = ["trilha", "treino", "lib", "dados"].includes(src.tab) ? src.tab : "trilha";
    o.sel = Number.isInteger(src.sel) ? src.sel : undefined;
    /* cronômetro em andamento (treino aberto): sobrevive a fechar o app; é deste aparelho */
    const c = src.cron;
    o.cron = c && Number.isInteger(c.day) && c.day >= 1 && c.day <= MAX_N && num(c.t0) && num(c.base) ? { day: c.day, t0: c.t0, base: Math.max(0, Math.round(c.base)) } : null;
    o.atualizado = num(src.atualizado) ? src.atualizado : 0;
    const p = src.p3;
    if (p && Number.isInteger(p.n0) && p.n0 >= 0 && p.n0 < MAX_N && okData(p.em)) { const ds = [...new Set((Array.isArray(p.dias) ? p.dias : []).filter(x => Number.isInteger(x) && x >= 0 && x <= 6))].sort(); o.p3 = { n0: p.n0, em: p.em, dias: ds.length ? ds : DIAS3.slice(), eq: EQS.includes(p.eq) ? p.eq : "mochila" }; }
    const ok = mapa(src.dorOk, v => (okData(v) ? v : undefined), 10); if (Object.keys(ok).length) o.dorOk = ok;
    return o;
  }
  /* Junta dois aparelhos: cada treino pelo horário da última mudança (u); perfil (início, descanso, fases, conquistas) pelo pu. */
  /* sessão que passou por um aparelho com a versão antiga volta sem os campos do plano de 3 dias: completa com o que o outro lado sabe */
  const DO_P3 = ["d", "tp", "dor", "kg"];
  const completa = (x, y) => { if (y) DO_P3.forEach(k => { if (x[k] === undefined && y[k] !== undefined) x[k] = JSON.parse(JSON.stringify(y[k])); }); return x; };
  const juntaP3 = (o, pa, pb, da, db) => {
    if (pa || pb) o.p3 = JSON.parse(JSON.stringify(pa && pb ? (pb.n0 > pa.n0 ? Object.assign({}, pa, { n0: pb.n0, em: pb.em }) : pa) : pa || pb));
    if (da || db) { o.dorOk = Object.assign({}, da); Object.keys(db || {}).forEach(k => { if (!(o.dorOk[k] >= db[k])) o.dorOk[k] = db[k]; }); }
  };
  /* o que chega do GitHub: vale o arquivo, mas o plano e os campos novos que só este aparelho conhece continuam */
  function daNuvem(local, src) {
    const o = limpar(src), l = local || {};
    juntaP3(o, o.p3, l.p3, o.dorOk, l.dorOk);
    Object.keys(o.sessions).forEach(n => completa(o.sessions[n], (l.sessions || {})[n]));
    return o;
  }
  function mesclar(a, b) {
    const novo = (b.pu || 0) > (a.pu || 0) ? b : a, velho = novo === a ? b : a;
    const o = JSON.parse(JSON.stringify(novo));
    o.sessions = {};
    new Set([...Object.keys(a.sessions || {}), ...Object.keys(b.sessions || {})]).forEach(n => {
      const x = (a.sessions || {})[n], y = (b.sessions || {})[n];
      const yv = !x || (y && (y.u || 0) > (x.u || 0));
      o.sessions[n] = completa(JSON.parse(JSON.stringify(yv ? y : x)), yv ? x : y);
    });
    o.badges = Object.assign({}, velho.badges, novo.badges);
    /* plano de 3 dias: um aparelho com a versão antiga não o conhece, então ele nunca some na junção; se os dois começaram o plano, vale o que tem mais treinos antigos */
    juntaP3(o, novo.p3, velho.p3, a.dorOk, b.dorOk);
    o.cron = a.cron || null;   // o cronômetro é do aparelho onde está correndo (a = este aparelho)
    o.atualizado = Math.max(a.atualizado || 0, b.atualizado || 0);
    return o;
  }

  /* ---------- cartão para compartilhar (dia e semana) ----------
     Monta o conteúdo do cartão do story a partir das sessões. tipos: nomes dos treinos; unid: unidade de cada
     exercício ("s" = segundos, não entra nas repetições); seq: treinos seguidos. */
  const DIA_CURTO = ["D", "S", "T", "Q", "Q", "S", "S"];
  const diaMes = dt => dt.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  const faixaDatas = (a, b) => (a.getMonth() === b.getMonth() ? a.getDate() + " a " + diaMes(b) : diaMes(a) + " a " + diaMes(b));
  const dataLonga = dt => { const t = dt.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }); return t.charAt(0).toUpperCase() + t.slice(1); };
  function numerosSessao(d, unid) {
    d = d || {}; const sets = d.sets || {}, done = d.done || {}, chaves = new Set(Object.keys(sets).filter(k => +sets[k] > 0).concat(Object.keys(done).filter(k => done[k])));
    let reps = 0, seg = 0; chaves.forEach(k => { const v = +sets[k] || 0, ex = k.split("#")[0]; if (unid && unid[ex] === "s") seg += v; else reps += v; });
    return { series: chaves.size, reps, seg, rounds: Object.keys(d.rounds || {}).filter(k => d.rounds[k]).length, min: Math.round((d.secs || 0) / 60), rpe: +d.rpe || 0, status: d.status || "" };
  }
  function resumoCartao(slots, sessoes, n, periodo, extra) {
    extra = extra || {}; const s = slots.find(x => x.n === n) || slots[0]; if (!s) return { titulo: "Treino" };
    const tipos = extra.tipos || {}, unid = extra.unid || {}, seq = extra.seq || 0;
    const sem = slots.filter(x => x.week === s.week && !x.velho === !s.velho), ns = sem.map(x => numerosSessao(sessoes[x.n], unid));
    const usaMin = ns.some(x => x.min > 0);
    const barras = { r: sem.map(x => DIA_CURTO[x.wd]), v: ns.map(x => (usaMin ? x.min : x.series)), marca: sem.indexOf(s), titulo: usaMin ? "Minutos na semana" : "Séries na semana" };
    if (periodo === "semana") {
      const tot = k => ns.reduce((a, x) => a + x[k], 0), feitos = ns.filter(x => x.status === "completa").length, rp = ns.filter(x => x.rpe);
      return { kicker: "ATLAS · Treino", titulo: "Semana " + s.week, sub: "Fase " + s.phase + " · " + faixaDatas(sem[0].date, sem[sem.length - 1].date),
        destaque: { v: String(feitos), u: "de " + sem.length + " treinos" },
        stats: [{ k: "Minutos", v: String(tot("min")) }, { k: "Repetições", v: String(tot("reps")) }, { k: "Rounds", v: String(tot("rounds")) }, { k: "Esforço médio", v: rp.length ? (rp.reduce((a, x) => a + x.rpe, 0) / rp.length).toFixed(1).replace(".", ",") : "–" }],
        selos: [feitos >= sem.length ? "Semana completa" : "", seq > 1 ? seq + " treinos seguidos" : ""], barras };
    }
    const x = numerosSessao(sessoes[s.n], unid);
    if (s.type === "PROVA") {
      const c = provaCats((sessoes[s.n] || {}).prova || {}), nm = v => (v == null ? "–" : CATS[v]);
      return { kicker: "ATLAS · Treino · Prova de nível", titulo: c.geral == null ? "Prova de nível" : "Categoria " + nm(c.geral), sub: dataLonga(s.date) + " · Semana " + s.week,
        destaque: x.min ? { v: String(x.min), u: "min de prova" } : { v: "", u: "" },
        stats: [{ k: "Geral", v: nm(c.geral) }, { k: "Força", v: nm(c.forca) }, { k: "Flexibilidade", v: nm(c.flex) }, { k: "Cardio", v: nm(c.cardio) }],
        selos: [x.status === "completa" ? "Prova concluída" : "", seq > 1 ? seq + " treinos seguidos" : ""], barras };
    }
    return { kicker: "ATLAS · Treino · Dia " + s.n, titulo: tipos[s.type] || "Treino", sub: dataLonga(s.date) + " · Semana " + s.week,
      destaque: x.min ? { v: String(x.min), u: "min de treino" } : { v: String(x.series), u: x.series === 1 ? "série" : "séries" },
      stats: [{ k: "Séries", v: String(x.series) }, { k: "Repetições", v: String(x.reps) }, { k: "Rounds", v: String(x.rounds) }, { k: "Esforço", v: x.rpe ? x.rpe + "/10" : "–" }],
      selos: [x.status === "completa" ? "Treino completo" : x.status === "parcial" ? "Treino parcial" : "", seq > 1 ? seq + " treinos seguidos" : ""], barras };
  }

  const T = { daNuvem, DIAS3, EQS, MAX_N, REGIOES, TROCA, temRegistro, feito, novoP3, montarPlano, proximoDia, seguidos, dorDe, doresAtivas, semDor, ultimaVez, alvoSerie, pad, pad3, iso, parse, addDays, okData, WTYPE, CATS, TESTS, montarSlots, lvl, provaCats, sequencia, padrao, limpar, limparSessao, mesclar, limparExtra, chaveSerieExtra, tirarExtra, serieDaChave, chaveExtra, numerosSessao, resumoCartao, faixaDatas };
  if (typeof module !== "undefined" && module.exports) module.exports = T; else raiz.TreinoLogica = T;
})(typeof window !== "undefined" ? window : this);
