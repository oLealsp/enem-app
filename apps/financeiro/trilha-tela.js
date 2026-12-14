/* Tela da Trilha do dinheiro (desde 14/12/2026): mapa, aquecimento, lição, perguntas e fim da etapa, em tela cheia (#trilha).
   Só interface. O progresso fica em S.trilha (regras em logica.js) e é salvo pelo app a cada passo, inclusive a rolagem da
   leitura e cada resposta: se o app fechar, a etapa volta de onde parou. O conteúdo vem de trilha-conteudo.js.
   Valores do dono passam por F.fmt do app (olhinho); as calculadoras usam números de exemplo e mostram sempre. */
(function () {
  "use strict";
  const L = window.FinLogica, C = window.FinTrilhaConteudo;
  let A = null;          // {estado, salvar, F, MV, aviso, cores}
  let el = {};           // elementos da tela
  let aberta = false, entrouPeloApp = false, ultPasso = "";
  let vendo = "";        // pergunta recém-respondida: fica na tela com o porquê até tocar em Próxima
  const NOMES_BOX = { fato: "Fato", evid: "Evidência", deb: "Debate", autor: "Visão de autor" };
  const LETRAS = "ABCDEFGHIJ";

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hoje = () => L.isoHoje();
  const ddmm = d => d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "";
  const T = () => A.estado().trilha;
  const fmtEx = c => L.fmt0(c);             // números de exemplo das calculadoras (não são do dono)
  /* **negrito**, [[termo|glossário]] e x^{12} */
  function texto(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (m, t, g) => '<button type="button" class="tri-t" data-g="' + g + '">' + t + "</button>")
      .replace(/\^\{([^}]+)\}/g, "<sup>$1</sup>");
  }
  const etapa = id => L.etapasDe(C).find(x => x.id === id) || null;
  const numEtapa = x => L.etapasDe(C).findIndex(y => y.id === x.id) + 1;
  const perguntas = () => L.perguntasDe(C);
  function passos(a) {
    if (a.e === "rev") return ["aq", "fim"];
    const x = etapa(a.e); return x ? L.passosEtapa(x.et, a.aq.length > 0) : ["fim"];
  }

  /* ---------- montar a tela (uma vez) ---------- */
  function iniciar(opcoes) {
    A = opcoes;
    const d = document.createElement("div");
    d.id = "trilha"; d.className = "tri"; d.hidden = true;
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "triTit");
    d.innerHTML = '<div class="tri-top"><button type="button" class="tri-x" id="triX" aria-label="Fechar">✕</button><b id="triTit"></b><small id="triInfo"></small></div>' +
      '<div class="tri-prog" aria-hidden="true"><i id="triBar"></i></div>' +
      '<div class="tri-corpo" id="triCorpo"></div>' +
      '<div class="tri-rod" id="triRod"></div>' +
      '<div class="tri-g" id="triG" hidden><div class="tri-g-fundo" data-gfecha></div><div class="tri-g-c" role="dialog" aria-modal="true" aria-labelledby="triGT">' +
      '<div class="tri-alca" aria-hidden="true"></div><div class="tri-g-h"><b id="triGT"></b><button type="button" class="tri-x" data-gfecha aria-label="Fechar">✕</button></div><p id="triGP"></p></div></div>';
    document.body.appendChild(d);
    el = { raiz: d, tit: $("triTit"), info: $("triInfo"), bar: $("triBar"), corpo: $("triCorpo"), rod: $("triRod"), g: $("triG") };
    $("triX").addEventListener("click", fecharOuSair);
    el.corpo.addEventListener("click", cliqueCorpo);
    el.rod.addEventListener("click", cliqueCorpo);
    el.g.addEventListener("click", e => { if (e.target.closest("[data-gfecha]")) fecharGlossario(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && aberta) { if (!el.g.hidden) fecharGlossario(); else fecharOuSair(); } });
    /* a posição da leitura fica salva enquanto você lê */
    let tRol = null;
    el.corpo.addEventListener("scroll", () => {
      const a = T().atual; if (!a || !/^l\d/.test(a.passo)) return;
      clearTimeout(tRol); tRol = setTimeout(() => { const at = T().atual; if (at && at.passo === a.passo) { at.y = Math.round(el.corpo.scrollTop); A.salvar(true); } }, 400);
    }, { passive: true });
  }

  /* ---------- abrir e fechar (o app chama pela rota #trilha) ---------- */
  function mostrar(sim) {
    if (sim === aberta) { if (sim) desenhar(); return; }
    aberta = sim; el.raiz.hidden = !sim; document.documentElement.classList.toggle("tri-on", sim);
    if (sim) { ultPasso = ""; desenhar(true); el.raiz.querySelector(".tri-x").focus({ preventScroll: true }); }
    else { fecharGlossario(); entrouPeloApp = false; }
  }
  function abrir() { entrouPeloApp = true; location.hash = "trilha"; }
  function fechar() { if (entrouPeloApp && history.length > 1) history.back(); else location.replace("#inicio"); }
  /* ✕: no mapa fecha; numa etapa volta ao mapa (fica salva); no fim conclui */
  function fecharOuSair() {
    const a = T().atual;
    if (!a) { fechar(); return; }
    if (a.passo === "fim") { T().atual = null; A.salvar(); fechar(); return; }
    vistaMapa = true; desenhar(); A.aviso("Etapa salva. Continue quando quiser.");
  }
  let vistaMapa = false;

  /* ---------- desenhar ---------- */
  function desenhar(entrando) {
    if (!aberta) return;
    const a = T().atual;
    if (!a || vistaMapa) { mapa(entrando); return; }
    const ps = passos(a); if (!ps.includes(a.passo)) a.passo = ps[0];
    const i = ps.indexOf(a.passo), novo = a.passo !== ultPasso;
    el.bar.style.width = (ps.length > 1 ? i / (ps.length - 1) * 100 : 0) + "%";
    if (a.passo === "aq") passoPerguntas(a, a.aq, "Aquecimento");
    else if (a.passo[0] === "q") passoPerguntas(a, licao(a, +a.passo.slice(1)).perguntas.map(q => q.id), "Perguntas");
    else if (a.passo[0] === "l") passoLicao(a, +a.passo.slice(1), novo);
    else passoFim(a);
    if (novo || entrando) { A.MV.entrar(el.corpo); if (!/^l\d/.test(a.passo) || !a.y) el.corpo.scrollTop = 0; }
    ultPasso = a.passo;
  }
  const licao = (a, n) => etapa(a.e).et.licoes[n];

  function mapa(entrando) {
    const t = T(), p = L.progressoTrilha(t, C), cur = L.etapaAtual(t, C), venc = L.vencendo(t, C, hoje()), a = t.atual;
    el.tit.textContent = "Trilha do dinheiro"; el.info.textContent = p.feitas + " de " + p.total;
    el.bar.style.width = (p.total ? p.feitas / p.total * 100 : 0) + "%";
    let h = '<div class="tri-pad"><p class="tri-sub">Uma etapa por semana, de 20 a 30 minutos · ' + p.total + " etapas, uns 10 meses. Leitura com fontes, perguntas e uma missão para a semana.</p>";
    if (a) {
      const x = a.e === "rev" ? null : etapa(a.e);
      h += '<div class="tri-card tri-hero"><small>Em andamento</small><b>' + esc(x ? x.et.n : "Revisão") + "</b><span>" + esc(descPasso(a)) + '</span><div class="tri-bts"><button type="button" class="btn pri" data-a="continuar">Continuar</button>' +
        '<button type="button" class="btn" data-a="largar">Recomeçar depois</button></div></div>';
    } else if (cur) {
      h += '<div class="tri-card tri-hero"><small>Etapa da semana · ' + (numEtapa(cur)) + " de " + p.total + "</small><b>" + esc(cur.et.n) + "</b><span>" + esc(cur.et.sub) + '</span><button type="button" class="btn pri" data-a="comecar" data-e="' + cur.id + '">Começar · ' + cur.et.min + " min</button></div>";
    } else h += '<div class="tri-card"><b>As próximas etapas estão sendo escritas.</b><p class="tri-sub">Você fez todas as prontas. Enquanto isso, a revisão mantém o que aprendeu.</p></div>';
    if (!a && venc > 0) h += '<div class="tri-card tri-linha2"><span><b>' + venc + (venc > 1 ? " perguntas" : " pergunta") + " para revisar</b><small>As que você errou e as que chegaram na data de voltar.</small></span><button type=\"button\" class=\"btn\" data-a=\"revisar\">Revisar</button></div>";
    const mp = missaoPendente(t);
    if (mp) h += missaoHTML(mp, t);
    C.modulos.forEach((m, mi) => {
      h += '<section class="tri-mod"><div class="tri-mod-h"><b>' + (mi + 1) + ". " + esc(m.n) + "</b><small>" + (m.etapas.length ? m.etapas.length + " etapas" : "em breve") + "</small></div>";
      if (!m.etapas.length) { h += '<p class="tri-sub">' + esc(m.sub || "") + "</p></section>"; return; }
      h += '<ol class="tri-ets">' + m.etapas.map((e, ei) => {
        const feita = t.feitas[e.id], atual = cur && cur.id === e.id, emAnd = a && a.e === e.id;
        const cls = feita ? "ok" : atual ? "at" : "";
        const pode = feita || atual;
        return '<li class="' + cls + '"><button type="button" ' + (pode ? 'data-a="' + (emAnd ? "continuar" : feita ? "rever" : "comecar") + '" data-e="' + e.id + '"' : "disabled") + ">" +
          '<i aria-hidden="true">' + (feita ? "✓" : ei + 1) + "</i><span>" + esc(e.n) + "<small>" + esc(e.sub) + (feita ? " · feita em " + ddmm(feita) + (t.missoes[e.id] ? " · missão ✓" : "") : " · " + e.min + " min") + "</small></span></button></li>";
      }).join("") + "</ol></section>";
    });
    h += '<p class="tri-nota">Educação financeira, não recomendação de investimento. Cada lição mostra de onde vem cada informação e a data da última revisão.</p></div>';
    el.corpo.innerHTML = h; el.rod.innerHTML = ""; el.rod.hidden = true;
    if (entrando || ultPasso !== "mapa") { A.MV.sequencia(el.corpo.firstElementChild); el.corpo.scrollTop = 0; }
    ultPasso = "mapa";
  }
  function descPasso(a) {
    if (a.passo === "aq") return "Aquecimento";
    if (a.passo === "fim") return "Resumo e missão";
    const n = +a.passo.slice(1), x = etapa(a.e), tot = x ? x.et.licoes.length : 0;
    return (a.passo[0] === "l" ? "Lição " : "Perguntas da lição ") + (n + 1) + " de " + tot;
  }
  /* a missão da última etapa feita, enquanto não estiver marcada */
  function missaoPendente(t) {
    const fs = L.etapasDe(C).filter(x => t.feitas[x.id]).sort((a, b) => (t.feitas[a.id] < t.feitas[b.id] ? -1 : 1));
    const u = fs[fs.length - 1]; return u && !t.missoes[u.id] && u.et.missao ? u : null;
  }
  function missaoHTML(x, t) {
    const feita = t.missoes[x.id];
    return '<div class="tri-missao"><span class="k">Missão da semana · ' + esc(x.et.n) + "</span><p>" + texto(x.et.missao) + "</p>" +
      (feita ? '<p class="tri-ok">✓ Feita em ' + ddmm(feita) + "</p>" : '<button type="button" class="btn" data-a="missao" data-e="' + x.id + '">Feita</button>') + "</div>";
  }

  /* ---------- perguntas (aquecimento e fixação): uma por vez, com o porquê ---------- */
  function passoPerguntas(a, ids, rotulo) {
    const qs = perguntas(), lista = ids.filter(id => qs[id]);
    if (!lista.length) { avancar(); return; }
    let i = lista.indexOf(vendo); if (i < 0 || a.r[vendo] === undefined) i = lista.findIndex(id => a.r[id] === undefined); if (i < 0) i = lista.length - 1;
    const id = lista[i], info = qs[id], q = info.q, resp = a.r[id], respondida = resp !== undefined;
    el.tit.textContent = rotulo; el.info.textContent = (i + 1) + " de " + lista.length;
    let orig = "";
    if (a.passo === "aq") { const x = etapa(info.e), ult = (T().resp[id] || {}).ult; orig = "Da etapa “" + (x ? x.et.n : "") + "”" + (ult ? " · última vez em " + ddmm(ult) : ""); }
    else orig = "Lição " + (+a.passo.slice(1) + 1) + ": " + licao(a, +a.passo.slice(1)).t;
    let h = '<div class="tri-pad"><p class="tri-passo">' + esc(orig) + '</p><p class="tri-q">' + texto(q.q) + '</p><div class="tri-ops" role="group" aria-label="Opções">';
    q.ops.forEach((o, k) => {
      const cls = respondida ? (k === q.ok ? " certa" : k === resp ? " errada" : " apagada") : "";
      h += '<button type="button" class="tri-op' + cls + '" data-a="resp" data-q="' + id + '" data-k="' + k + '"' + (respondida ? " disabled" : "") + "><b>" + LETRAS[k] + "</b><span>" + texto(o) + "</span></button>";
    });
    h += "</div>";
    if (respondida) h += '<div class="tri-expl ' + (resp === q.ok ? "ok" : "nao") + '" id="triExpl"><span class="k">' + (resp === q.ok ? "Certo · por quê" : "Não foi dessa vez · por quê") + "</span>" + texto(q.ex) + "</div>";
    if (a.passo === "aq" && i === 0 && !respondida) h += '<p class="tri-sub">Perguntas que você errou e algumas antigas, que voltam em 1, 3 e 8 semanas. É o que faz a matéria ficar.</p>';
    el.corpo.innerHTML = h + "</div>";
    const ultima = lista.slice(i + 1).every(x => a.r[x] !== undefined);
    el.rod.hidden = !respondida;
    el.rod.innerHTML = respondida ? '<button type="button" class="btn pri tri-w" data-a="' + (ultima ? "avancar" : "proxima") + '">' + (ultima ? rotuloAvancar(a) : "Próxima") + "</button>" : "";
  }
  function rotuloAvancar(a) {
    const ps = passos(a), nx = ps[ps.indexOf(a.passo) + 1];
    if (!nx || nx === "fim") return a.e === "rev" ? "Ver resultado" : "Terminar a etapa";
    if (nx[0] === "l") return "Ler a lição " + (+nx.slice(1) + 1);
    return "Continuar";
  }
  function responder(qid, k) {
    const t = T(), a = t.atual, info = perguntas()[qid]; if (!a || !info || a.r[qid] !== undefined) return;
    const certo = k === info.q.ok;
    a.r[qid] = k; a.tot++; if (certo) a.ok++; vendo = qid;
    L.responder(t, qid, certo, hoje());
    A.salvar(); desenhar();
    const b = el.corpo.querySelector('.tri-op[data-k="' + (certo ? k : info.q.ok) + '"]');
    if (certo) { A.MV.pop(b); A.MV.vibrar(12); } else { A.MV.classe(el.corpo.querySelector(".tri-op.errada"), "tri-treme", 420); A.MV.vibrar([18, 40, 18]); }
    A.MV.entrar($("triExpl"));
    const ex = $("triExpl"); if (ex && ex.scrollIntoView) ex.scrollIntoView({ block: "nearest", behavior: A.MV.parado() ? "auto" : "smooth" });
  }

  /* ---------- lição ---------- */
  function passoLicao(a, n, novo) {
    const x = etapa(a.e), l = x.et.licoes[n], S = A.estado();
    el.tit.textContent = "Lição " + (n + 1) + " de " + x.et.licoes.length; el.info.textContent = l.min + " min";
    let h = '<article class="tri-ler"><p class="tri-meta">Módulo ' + (x.m + 1) + " · " + esc(x.mod.n) + " · Etapa " + (x.i + 1) + ": " + esc(x.et.n) + "</p><h2>" + texto(l.t) + "</h2>";
    l.b.forEach(b => {
      const k = b[0];
      if (k === "p") h += "<p>" + texto(b[1]) + "</p>";
      else if (k === "h") h += "<h3>" + texto(b[1]) + "</h3>";
      else if (NOMES_BOX[k]) h += '<div class="tri-box ' + k + '"><span class="k">' + NOMES_BOX[k] + "</span>" + texto(b[1]) + "</div>";
      else if (k === "lista") h += '<ul class="tri-lista">' + b[1].map(i => "<li>" + texto(i) + "</li>").join("") + "</ul>";
      else if (k === "seu") h += seuHTML(S, b[1]);
      else if (k === "calc") h += '<div class="tri-calc" data-calc="' + b[1] + '"></div>';
    });
    h += '<details class="tri-fontes"><summary>De onde vem isso (' + l.fontes.length + ")</summary><ol>" + l.fontes.map(f => "<li>" + texto(f) + "</li>").join("") +
      '</ol><p class="tri-rev">Revisada em ' + ddmm(l.rev) + "/" + l.rev.slice(0, 4) + " · educação, não recomendação.</p></details></article>";
    el.corpo.innerHTML = h;
    el.corpo.querySelectorAll("[data-calc]").forEach(montarCalc);
    const nq = (l.perguntas || []).length;
    el.rod.hidden = false;
    el.rod.innerHTML = (passos(a).indexOf(a.passo) > 0 ? '<button type="button" class="btn" data-a="voltar">Voltar</button>' : "") +
      '<button type="button" class="btn pri tri-w" data-a="avancar">' + (nq ? "Responder (" + nq + (nq > 1 ? " perguntas)" : " pergunta)") : "Continuar") + "</button>";
    /* volta à posição em que parou de ler */
    if (!novo || (a.y && ultPasso === "")) requestAnimationFrame(() => { el.corpo.scrollTop = a.y || 0; });
  }
  function seuHTML(S, chave) {
    const r = L.seuDinheiro(S, chave, hoje());
    if (!r) return '<div class="tri-seu vazio"><span class="k">Com o seu dinheiro</span>Cadastre a renda e as contas em Planejar para ver esta conta com os seus números.</div>';
    const txt = esc(r.txt).replace(/\{(\d+)\}/g, (m, i) => "<b>" + esc(A.F.fmt(r.vals[+i] || 0)).replace(/ /g, "&nbsp;") + "</b>");
    return '<div class="tri-seu"><span class="k">Com o seu dinheiro</span>' + txt + "</div>";
  }

  /* ---------- calculadoras (números de exemplo; mexer não grava nada) ---------- */
  function faixa(rot, id, min, max, passo, v) {
    return '<label class="tri-faixa"><span>' + rot + ' <b data-v="' + id + '"></b></span><input type="range" data-c="' + id + '" min="' + min + '" max="' + max + '" step="' + passo + '" value="' + v + '"></label>';
  }
  function campo(rot, id, v, dica) {
    return '<label class="tri-campo"><span>' + rot + (dica ? "<small>" + dica + "</small>" : "") + '</span><span class="inp"><input data-c="' + id + '" inputmode="decimal" autocomplete="off" value="' + esc(v) + '"></span></label>';
  }
  function montarCalc(box) {
    const tipo = box.dataset.calc, S = A.estado();
    if (tipo === "juros") {
      box.innerHTML = '<p class="tri-ct">Calculadora · juros compostos x simples</p><div class="tri-leg"><span><i class="c1"></i>compostos</span><span><i class="c2"></i>simples</span></div>' +
        '<svg viewBox="0 0 320 150" role="img" aria-label="Dívida com juros compostos e com juros simples ao longo dos meses"></svg>' +
        faixa("Valor no vermelho", "v", 100, 2000, 50, 300) + faixa("Meses sem pagar", "m", 1, 24, 1, 12) + faixa("Taxa ao mês", "t", 1, 8, .5, Math.min(8, Math.max(1, Math.round((S.juros || 7) * 2) / 2))) +
        '<div class="tri-res"><div><small>Vira (compostos)</small><b data-r="c"></b></div><div><small>Se fosse simples</small><b data-r="s"></b></div></div>';
    } else if (tipo === "horas") {
      const renda = (S.renda || []).reduce((s, r) => s + r.v, 0) || 200000;
      box.innerHTML = '<p class="tri-ct">Calculadora · quanto custa em horas</p>' +
        campo("Renda por mês", "r", L.simples(renda)) + campo("Horas de trabalho por mês", "h", "220", "44 por semana ≈ 220") +
        campo("Horas de ida e volta por mês", "d", "40") + campo("Gasto para trabalhar por mês", "g", "200", "passagem, comida fora") + campo("Preço da compra", "p", "70") +
        '<div class="tri-res"><div><small>Hora no papel</small><b data-r="hp"></b></div><div><small>Hora real</small><b data-r="hr"></b></div></div><p class="tri-rtxt" data-r="txt"></p>';
    } else if (tipo === "parcelado") {
      box.innerHTML = '<p class="tri-ct">Calculadora · o parcelado tem juros?</p>' +
        campo("Preço à vista", "v", "600") + campo("Número de parcelas", "n", "10") + campo("Valor de cada parcela", "p", "66") +
        '<div class="tri-res"><div><small>Juros embutidos</small><b data-r="tm"></b></div><div><small>A prazo, no total</small><b data-r="tot"></b></div></div><p class="tri-rtxt" data-r="txt"></p>';
    } else return;
    const ler = id => box.querySelector('[data-c="' + id + '"]');
    const por = (id, t) => { const e = box.querySelector('[data-r="' + id + '"]'); if (e) e.textContent = t; };
    const conta = () => {
      if (tipo === "juros") {
        const v = +ler("v").value * 100, m = +ler("m").value, t = +ler("t").value / 100;
        box.querySelector('[data-v="v"]').textContent = fmtEx(v); box.querySelector('[data-v="m"]').textContent = m; box.querySelector('[data-v="t"]').textContent = String(+ler("t").value).replace(".", ",") + "%";
        const c = v * Math.pow(1 + t, m), s = v * (1 + t * m); por("c", fmtEx(c)); por("s", fmtEx(s));
        const W = 320, H = 150, p = 10, topo = v * Math.pow(1 + t, 24), X = i => p + i / 24 * (W - 2 * p), Y = x => H - 18 - x / topo * (H - 30);
        let pc = "", ps = ""; for (let i = 0; i <= 24; i++) { pc += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v * Math.pow(1 + t, i)).toFixed(1); ps += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v * (1 + t * i)).toFixed(1); }
        box.querySelector("svg").innerHTML = '<line x1="' + X(m) + '" x2="' + X(m) + '" y1="8" y2="' + (H - 18) + '" class="tri-gl"/><path d="' + ps + '" class="tri-g2"/><path d="' + pc + '" class="tri-g1"/>' +
          '<circle cx="' + X(m) + '" cy="' + Y(c).toFixed(1) + '" r="4" class="tri-gp"/><text x="' + p + '" y="' + (H - 4) + '" class="tri-gt">0</text><text x="' + (W - p) + '" y="' + (H - 4) + '" class="tri-gt" text-anchor="end">24 meses</text>';
      } else if (tipo === "horas") {
        const r = L.parseValor(ler("r").value), h = Math.max(1, parseFloat(ler("h").value.replace(",", ".")) || 0), d = Math.max(0, parseFloat(ler("d").value.replace(",", ".")) || 0),
          g = L.parseValor(ler("g").value), pr = L.parseValor(ler("p").value);
        const hp = r / h, hr = Math.max(0, r - g) / (h + d);
        por("hp", A.F.fmt(Math.round(hp))); por("hr", A.F.fmt(Math.round(hr)));
        por("txt", hr > 0 ? "Esta compra custa " + String(Math.round(pr / hr * 10) / 10).replace(".", ",") + " horas reais da sua vida (no papel, " + String(Math.round(pr / Math.max(1, hp) * 10) / 10).replace(".", ",") + ")." : "Com esses números, a hora real fica zerada: o gasto para trabalhar come a renda.");
      } else {
        const v = L.parseValor(ler("v").value), n = Math.max(0, Math.round(parseFloat(ler("n").value.replace(",", ".")) || 0)), p = L.parseValor(ler("p").value);
        const i = L.taxaParcelado(v, n, p), tot = p * n;
        por("tm", i > 0 ? String(Math.round(i * 1000) / 10).replace(".", ",") + "% ao mês" : "Nenhum");
        por("tot", L.fmt(tot));
        por("txt", !(v > 0 && n > 0 && p > 0) ? "Preencha os três valores." : i > 0 ? "São " + String(Math.round((Math.pow(1 + i, 12) - 1) * 1000) / 10).replace(".", ",") + "% ao ano: você paga " + L.fmt(tot - v) + " a mais para ter agora. Se o dinheiro guardado renderia menos que isso, à vista sai melhor." : "As parcelas somam o preço à vista ou menos: de fato sem juros. Aí, parcelar e deixar o dinheiro rendendo até cada parcela sai um pouco melhor.");
      }
    };
    box.addEventListener("input", conta); conta();
  }

  /* ---------- fim da etapa ---------- */
  function passoFim(a) {
    const t = T(), errou = a.tot - a.ok;
    const acertos = a.tot ? "Você acertou " + a.ok + " de " + a.tot + "." + (errou ? " " + (errou > 1 ? "As " + errou + " que errou voltam" : "A que errou volta") + " no próximo aquecimento." : "") : "";
    if (a.e === "rev") {
      el.tit.textContent = "Revisão feita"; el.info.textContent = "";
      el.corpo.innerHTML = '<div class="tri-pad"><div class="tri-card"><b>' + esc(acertos || "Nada para revisar agora.") + '</b><p class="tri-sub">Cada acerto empurra a pergunta para mais longe (1, 3 e 8 semanas). Depois disso ela não volta mais.</p></div></div>';
    } else {
      const x = etapa(a.e);
      el.tit.textContent = "Etapa feita ✓"; el.info.textContent = x.et.min + " min";
      el.corpo.innerHTML = '<div class="tri-pad"><div class="tri-card"><p class="tri-meta">Resumo · ' + esc(x.et.n) + '</p><ul class="tri-resumo">' + x.et.resumo.map(r => "<li>" + texto(r) + "</li>").join("") +
        (acertos ? "<li>" + esc(acertos) + "</li>" : "") + "</ul></div>" + missaoHTML(x, t) + "</div>";
    }
    el.rod.hidden = false; el.rod.innerHTML = '<button type="button" class="btn pri tri-w" data-a="concluir">Voltar ao mapa</button>';
  }

  /* ---------- ações ---------- */
  function comecar(eId, rever) {
    const t = T();
    if (t.atual && t.atual.e !== eId && t.atual.passo !== "fim" && !confirm("Deixar a etapa em andamento para começar esta? O que você já respondeu fica guardado na revisão.")) return;
    const aq = eId === "rev" ? L.paraRevisar(t, C, hoje(), 10) : rever ? [] : L.aquecimento(t, C, eId, hoje(), 5);
    t.atual = { e: eId, passo: "", y: 0, aq, r: {}, ok: 0, tot: 0, ini: hoje() };
    t.atual.passo = passos(t.atual)[0];
    vistaMapa = false; ultPasso = ""; A.salvar(); desenhar();
  }
  function avancar() {
    const t = T(), a = t.atual; if (!a) return; vendo = "";
    const ps = passos(a), nx = ps[ps.indexOf(a.passo) + 1] || "fim";
    a.passo = nx; a.y = 0;
    if (nx === "fim" && a.e !== "rev" && !t.feitas[a.e]) {
      t.feitas[a.e] = hoje(); A.salvar(); desenhar();
      A.MV.vibrar(20); A.MV.celebrar(A.cores, true);
      return;
    }
    A.salvar(); desenhar();
  }
  function voltar() {
    const a = T().atual; if (!a) return; const ps = passos(a), i = ps.indexOf(a.passo);
    if (i > 0) { a.passo = ps[i - 1]; a.y = 0; A.salvar(); desenhar(); }
  }
  function cliqueCorpo(e) {
    const g = e.target.closest(".tri-t");
    if (g) { abrirGlossario(g.dataset.g); return; }
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const ac = b.dataset.a, t = T();
    if (ac === "comecar") comecar(b.dataset.e, false);
    else if (ac === "rever") comecar(b.dataset.e, true);
    else if (ac === "revisar") comecar("rev", false);
    else if (ac === "continuar") { vistaMapa = false; ultPasso = ""; desenhar(); }
    else if (ac === "largar") { if (confirm("Deixar esta etapa para recomeçar depois? As respostas já dadas continuam valendo na revisão.")) { t.atual = null; A.salvar(); desenhar(); } }
    else if (ac === "resp") responder(b.dataset.q, +b.dataset.k);
    else if (ac === "proxima") { vendo = ""; desenhar(); A.MV.entrar(el.corpo); el.corpo.scrollTop = 0; }
    else if (ac === "avancar") avancar();
    else if (ac === "voltar") voltar();
    else if (ac === "missao") { t.missoes[b.dataset.e] = hoje(); A.salvar(); A.MV.vibrar(15); desenhar(); A.MV.pop(el.corpo.querySelector(".tri-ok")); A.aviso("Missão feita. No domingo, conte como foi."); }
    else if (ac === "concluir") { t.atual = null; vistaMapa = false; A.salvar(); desenhar(); }
  }
  function abrirGlossario(id) {
    const g = C.glossario[id]; if (!g) return;
    $("triGT").textContent = g[0]; $("triGP").innerHTML = texto(g[1]); el.g.hidden = false;
    el.g.querySelector(".tri-x").focus({ preventScroll: true });
  }
  function fecharGlossario() { if (el.g) el.g.hidden = true; }

  /* ---------- a linha do Início ---------- */
  function linha(box) {
    if (!box || !A) return;
    const t = T(), p = L.progressoTrilha(t, C), cur = L.etapaAtual(t, C), a = t.atual, venc = L.vencendo(t, C, hoje()), mp = missaoPendente(t);
    let rot, nome, acao, pct = p.total ? p.feitas / p.total * 100 : 0;
    if (a && a.passo !== "fim") { const x = a.e === "rev" ? null : etapa(a.e); rot = "Trilha do dinheiro · " + descPasso(a); nome = x ? x.et.n : "Revisão"; acao = "Continuar"; }
    else if (cur) {
      const ult = Object.keys(t.feitas).map(k => t.feitas[k]).sort().pop();
      const semana = ult && ult >= L.somaDia(hoje(), -6);
      rot = semana ? "Etapa da semana feita ✓ · a próxima quando quiser" : "Trilha do dinheiro · Etapa " + (numEtapa(cur)) + " de " + p.total;
      nome = cur.et.n; acao = semana ? "Abrir" : cur.et.min + " min";
    } else { rot = "Trilha do dinheiro · " + p.feitas + " de " + p.total; nome = venc ? "Revisão da semana" : "Próximas etapas em breve"; acao = venc ? "Revisar" : "Abrir"; }
    const extra = [venc && !(a && a.passo !== "fim") ? venc + " para revisar" : "", mp ? "missão da semana aberta" : ""].filter(Boolean).join(" · ");
    box.hidden = false;
    box.innerHTML = '<span class="ic" aria-hidden="true">◆</span><span class="tx"><small>' + esc(rot) + "</small><b>" + esc(nome) + "</b>" + (extra ? '<small class="ex">' + esc(extra) + "</small>" : "") +
      '<span class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></span></span><span class="go">' + esc(acao) + "</span>";
  }

  window.FinTrilhaTela = { iniciar, mostrar, abrir, linha, aberta: () => aberta };
})();
