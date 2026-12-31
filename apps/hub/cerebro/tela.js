/* Cérebro no Início do ATLAS: um desenho só, que muda de lugar quando a tela é refeita. Só anima quando algo muda
   (abrir, tocar, girar) e depois para, para não gastar bateria do celular. Sem WebGL, fica a figura do Atlas com o anel.
   Uso: CerebroTela.poe({ alvo, palco, lv: [7], bat, setores, sel, aoTocar(i) }) e CerebroTela.marca(i, realce). */
(function (raiz) {
  "use strict";
  const aqui = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, ""), NS = "http://www.w3.org/2000/svg";
  const calmo = () => matchMedia("(prefers-reduced-motion:reduce)").matches, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  /* rótulos: setor, posição em % da figura e o lado; só aparece o do setor tocado */
  const LUG = [[3, 5, 6.5, "e"], [5, 5, 13.5, "e"], [0, 95, 6.5, "d"], [2, 95, 13.5, "d"], [4, 28, 53.5, "c"], [1, 48.5, 54.5, "c"], [6, 73, 53.5, "c"]];
  const COR = { fundo: [.102, .098, .09], tinta: [.93, .875, .745], realce: [.89, .725, .357], papel: 0, modo: 0, vao: 1 };
  const E = Object.assign({ bat: .6, lv: [0, 0, 0, 0, 0, 0, 0], novo: null, par: null, sel: -1, giro: -1.4, inclina: .13, t: 0, dpr: 1, zoom: 1, cx: 0, cy: 0, folego: 0 }, COR);
  let cv = null, cena = null, P = null, rots = [], pedido = null, carregando = null, quadro = 0, antes = 0, vivo = 0, extra = 0, px = null, visto = false, falhou = false, tentou = 0;

  const script = n => new Promise((ok, no) => { const s = document.createElement("script"); s.async = false; s.src = aqui + n; s.onload = ok; s.onerror = no; document.head.append(s); });
  /* 290 KB de malha: só carrega depois que a tela já apareceu. async = false: rodam na ordem (a cena usa a forma e a malha); sem isso, às vezes o cérebro não aparecia.
     Se um arquivo não chegar (internet ruim), tenta de novo até 3 vezes. */
  function carrega() {
    return carregando || (carregando = Promise.all([script("forma.js"), script("malha.js"), script("cena.js")]).then(() => {
      cv = document.createElement("canvas"); cv.className = "cer-cv"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Desenho do seu cérebro. Toque numa parte para ver a matéria."); cena = raiz.Cena(cv);
      if (!cena) { cv = null; falhou = true; return; }
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); cena = null; });
      cv.addEventListener("webglcontextrestored", () => { try { cena = raiz.Cena(cv); visto = false; acorda(1500); } catch (e) { cena = null; } });
      ouve();
    }).catch(e => { console.warn("Cérebro:", e && e.message || "arquivo não carregou"); cv = null; cena = null; carregando = null; if (++tentou >= 3) falhou = true; else setTimeout(() => { if (P) poe(P); }, 2500 * tentou); }));
  }
  function monta() {
    rots = []; P.alvo.querySelectorAll(".cer-rot,.cer-fios").forEach(e => e.remove()); P.palco.append(cv);
    const sv = document.createElementNS(NS, "svg"); sv.setAttribute("class", "cer-fios"); sv.setAttribute("aria-hidden", "true"); P.alvo.append(sv);
    LUG.forEach(([i, x, y, lado]) => {
      const s = P.setores[i]; if (!s) return; const b = document.createElement("button"); b.type = "button"; b.className = "cer-rot " + lado;
      b.style.cssText = "top:" + y + "%;" + (lado === "d" ? "right:" + (100 - x) + "%" : "left:" + x + "%" + (lado === "c" ? ";transform:translateX(-50%)" : ""));
      b.append(s.n); const n = document.createElement("b"); n.textContent = Math.round(s.lv * 100) + "%"; b.append(n); b.onclick = () => P.aoTocar(i); P.alvo.append(b);
      const g = ["line", "line", "circle"].map(k => document.createElementNS(NS, k)); g[0].setAttribute("class", "fundo"); g[2].setAttribute("r", 4.5); sv.append(...g); rots.push({ i, b, g, lado });
    });
    pinta();
  }
  function pinta() { rots.forEach(r => { const v = r.i === E.sel ? "" : "hidden"; r.b.style.visibility = v; r.g.forEach(e => { e.style.visibility = v; }); }); }
  function fios() {
    const r = rots.find(x => x.i === E.sel); if (!r) return;
    const A = P.alvo.getBoundingClientRect(), C = cv.getBoundingClientRect(), B = r.b.getBoundingClientRect(), q = cena.onde(r.i, E), x = C.left - A.left + q.x * C.width, y = C.top - A.top + q.y * C.height;
    const bx = (r.lado === "c" ? B.left + B.width / 2 : r.lado === "e" ? B.right + 5 : B.left - 5) - A.left, by = (r.lado === "c" ? B.top + 3 : B.top + 25) - A.top, poe = (e, o) => { for (const k in o) e.setAttribute(k, o[k].toFixed(1)); };
    poe(r.g[0], { x1: bx, y1: by, x2: x, y2: y }); poe(r.g[1], { x1: bx, y1: by, x2: x, y2: y }); poe(r.g[2], { cx: x, cy: y });
  }
  function acorda(ms) { vivo = Math.max(vivo, performance.now() + ms); if (!quadro && cena && P) { antes = performance.now() - 33; quadro = requestAnimationFrame(passo); } }
  function passo(agora) {
    quadro = 0; if (!cena || !P || !cv.isConnected || !P.palco.isConnected) return;
    if (document.hidden) return;
    if (agora - antes < 30) { quadro = requestAnimationFrame(passo); return; }
    const dt = Math.min(.1, (agora - antes) / 1000), q = calmo(), k = q ? 1 : 1 - Math.exp(-dt * 5); antes = agora;
    if (!q) E.t += dt; E.folego = q ? 0 : lim((vivo - agora) / 1500, 0, 1); E.passo = q ? 1 : 1 - Math.exp(-dt * 3.2);
    E.bat += (P.bat - E.bat) * k; E.lv = P.lv; if (!px) extra *= q ? 0 : 1 - k * .6; E.giro = -1.4 + extra + .04 * Math.sin(E.t * .35) * E.folego;
    const d = Math.min(2, raiz.devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } E.dpr = d; cena.desenha(E); fios(); if (!visto) { visto = true; cv.classList.add("on"); }
    if (px || agora < vivo || Math.abs(extra) > .003 || Math.abs(P.bat - E.bat) > .003) quadro = requestAnimationFrame(passo);
  }
  /* girar com o dedo (ele volta) e tocar para escolher a parte mais perto */
  function ouve() {
    cv.addEventListener("pointerdown", e => { px = [e.clientX, extra, 0]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener("pointermove", e => { if (!px) return; extra = lim(px[1] + (e.clientX - px[0]) * .008, -.9, .9); px[2] = Math.max(px[2], Math.abs(e.clientX - px[0])); acorda(1500); });
    cv.addEventListener("pointercancel", () => { px = null; acorda(1500); });
    cv.addEventListener("pointerup", e => {
      const t = px && px[2] < 8; px = null; acorda(1500); if (!t || !cena || !P) return;
      const C = cv.getBoundingClientRect(), x = (e.clientX - C.left) / C.width, y = (e.clientY - C.top) / C.height; let m = -1, md = .2;
      P.setores.forEach((s, i) => { const q = cena.onde(i, E), d = Math.hypot(q.x - x, (q.y - y) * .8); if (d < md) { md = d; m = i; } });
      if (m >= 0) P.aoTocar(m); else if (E.sel >= 0) P.aoTocar(E.sel); /* tocar fora volta para a sugestão */
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) acorda(1500); });
    raiz.addEventListener("resize", () => acorda(300));
  }
  function poe(o) {
    P = o; pedido = o; if (falhou) return;
    const vai = () => { if (pedido !== o || !cena || !o.palco.isConnected) return; const primeira = !visto; E.sel = o.sel == null ? -1 : o.sel; monta(); if (o.realce) E.realce = o.realce; acorda(primeira ? 5000 : 1200); };
    if (cena) vai(); else setTimeout(() => carrega().then(vai), 60);
  }
  function marca(i, realce) { E.sel = i; if (realce) E.realce = realce; if (!cena) return; pinta(); acorda(1500); }
  /* cópia do cérebro só com o traço, sem fundo (widget do aplicativo). escuro = tinta escura, para papel de parede claro. Desenha, copia e volta ao normal no mesmo instante */
  function traco(lado, escuro) {
    if (!cena || !visto) return null; const w = cv.width, h = cv.height, c = document.createElement("canvas"); c.width = lado; c.height = Math.round(lado * h / w);
    try { cv.width = c.width; cv.height = c.height; cena.desenha(Object.assign({}, E, { bat: P.bat, vao: 0, sel: -1, giro: -1.4, folego: 0, dpr: lado / 340, passo: 1 }, escuro ? { papel: 1, fundo: [.93, .875, .745], tinta: [.102, .098, .09] } : {})); c.getContext("2d").drawImage(cv, 0, 0); }
    finally { cv.width = w; cv.height = h; cena.desenha(E); acorda(100); }
    return c;
  }
  raiz.CerebroTela = { poe, marca, traco, estado: () => ({ pronto: !!cena && visto, parado: !quadro, falhou, sel: E.sel }) };
})(window);
