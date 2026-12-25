/* Movimento: efeitos dos apps do ATLAS (veja movimento.css). Só visual: nada aqui toca em dados.
   Vibração curta no Android (o iPhone não permite pela web), com ajuste em cada app: "Vibração ao tocar".
   Funciona no navegador (window.AtlasMovimento) e no Node (as funções puras têm testes). */
(function (raiz) {
  "use strict";
  const CHAVE_VIB = "atlas:vibrar";
  const temDoc = typeof document !== "undefined";
  const parado = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

  /* ---------- funções puras (testadas) ---------- */
  const suave = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);          // desacelera no fim
  const passoContagem = (de, ate, k) => Math.round(de + (ate - de) * suave(k));
  const fmtInteiro = n => Math.round(n).toLocaleString("pt-BR");
  /* vibração ligada? padrão: sim; "0" desliga */
  const vibracaoLigada = valor => valor !== "0";
  /* peças de confete: posição e direção pseudoaleatórias, determinísticas pela semente (para testar) */
  function pecasConfete(n, cores, semente) {
    let s = semente || 1; const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    return Array.from({ length: n }, (_, i) => ({ cor: cores[i % cores.length], dx: Math.round((rnd() - 0.5) * 360), dy: Math.round(120 + rnd() * 320), r: Math.round((rnd() - 0.5) * 720), x: Math.round((rnd() - 0.5) * 80) }));
  }

  /* lado de onde a tela nova entra: 1 = da direita, -1 = da esquerda, 0 = sem lado (primeira abertura ou mesma aba) */
  const ladoDaAba = (antes, agora) => antes == null || antes < 0 || agora < 0 || antes === agora ? 0 : agora > antes ? 1 : -1;
  /* arrastar um card: decide pelo caminho ou pela velocidade (px por ms); perto do meio, volta */
  function arrasto(dx, ms, largura) {
    const v = dx / Math.max(1, ms), longe = Math.abs(dx) > Math.min(130, largura * 0.32), rapido = Math.abs(v) > 0.55 && Math.abs(dx) > 40;
    return longe || rapido ? (dx > 0 ? "dir" : "esq") : "";
  }
  /* puxar a folha para baixo: fecha se passou de um quarto da altura ou foi rápido */
  const fechaFolha = (dy, ms, altura) => dy > 0 && (dy > altura * 0.25 || (dy > 48 && dy / Math.max(1, ms) > 0.6));

  const M = {
    suave, passoContagem, fmtInteiro, vibracaoLigada, pecasConfete, ladoDaAba, arrasto, fechaFolha, parado, CHAVE_VIB,
    vibrar(p) {
      try { if (vibracaoLigada(localStorage.getItem(CHAVE_VIB)) && navigator.vibrate) navigator.vibrate(p); } catch (e) { }
    },
    ligarVibracao(sim) { try { localStorage.setItem(CHAVE_VIB, sim ? "1" : "0"); } catch (e) { } },
    vibracaoAtiva() { try { return vibracaoLigada(localStorage.getItem(CHAVE_VIB)); } catch (e) { return true; } },
    /* reinicia uma animação de classe num elemento */
    classe(el, nome, ms) {
      if (!el) return; String(nome).split(" ").forEach(c => el.classList.remove(c)); void el.offsetWidth;
      String(nome).split(" ").forEach(c => el.classList.add(c));
      setTimeout(() => String(nome).split(" ").forEach(c => el.classList.remove(c)), ms || 650);
    },
    pop(el) { M.classe(el, "mv-pop mv-anel", 650); },
    entrar(el) { if (el && !parado()) M.classe(el, "mv-entra", 320); },
    sequencia(el) { if (el && !parado()) M.classe(el, "mv-seq", 700); },
    /* depois que a tela for redesenhada, aplica a classe no elemento novo que casar com o seletor */
    depois(seletor, nome) {
      if (!temDoc) return; let n = 0;
      const tenta = () => { const el = document.querySelector(seletor); if (el) M.classe(el, nome || "mv-pop mv-anel", 650); else if (n++ < 8) requestAnimationFrame(tenta); };
      requestAnimationFrame(tenta);
    },
    confete(cores, n) {
      if (!temDoc || parado()) return;
      pecasConfete(n || 34, cores || ["#E8804A", "#E9DFC4", "#7CC49A", "#8FA9E0"], Date.now() % 100000 + 1).forEach(p => {
        const c = document.createElement("i"); c.className = "mv-confete f" + Math.abs(p.r) % 3;
        c.style.cssText = `left:${innerWidth / 2 + p.x}px;top:${innerHeight * 0.42}px;background:${p.cor};--dx:${p.dx}px;--dy:${p.dy}px;--r:${p.r}deg`;
        document.body.appendChild(c); setTimeout(() => c.remove(), 1400);
      });
    },
    /* discreto: metade do confete e uma vibração só (fim de lição ou de sessão) */
    celebrar(cores, discreto) { M.halo(); M.confete(cores, discreto ? 16 : 34); M.vibrar(discreto ? 40 : [40, 40, 90]); },
    /* anel de luz que se abre do último toque (ou do meio da tela) */
    _toque: null,
    halo(el) {
      if (!temDoc || parado()) return;
      const r = el && el.getBoundingClientRect(), p = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : M._toque && Date.now() - M._toque.em < 1200 ? M._toque : { x: innerWidth / 2, y: innerHeight * 0.4 };
      const h = document.createElement("i"); h.className = "mv-halo"; h.style.left = p.x + "px"; h.style.top = p.y + "px"; document.body.appendChild(h); setTimeout(() => h.remove(), 800);
    },
    virar(el) { if (el && !parado()) M.classe(el, "mv-vira", 480); },
    /* barra de abas: a luz escorrega até a aba da vez e a tela entra pelo lado dela */
    barra(nav) {
      if (!nav || nav._mv) return; nav._mv = true; nav.classList.add("mv-nav");
      const ind = document.createElement("i"); ind.className = "mv-ind mv-ja"; ind.setAttribute("aria-hidden", "true"); let ult = null, pos = "";
      const acha = () => nav.querySelector(":scope > :is([aria-current=page],[aria-current=true],[aria-selected=true])") || nav.querySelector(":scope > .on");
      const por = () => {
        if (ind.parentNode !== nav) nav.appendChild(ind);
        const a = acha(); if (!a || !a.offsetWidth) { ind.style.opacity = "0"; pos = ""; return; }
        const n = [...nav.children].indexOf(a), k = a.offsetLeft + "|" + a.offsetTop + "|" + a.offsetWidth + "|" + a.offsetHeight;
        if (n !== ult) { document.documentElement.style.setProperty("--mv-dir", ladoDaAba(ult, n)); ult = n; }
        if (k === pos) return;
        ind.classList.toggle("mv-ja", !pos); pos = k;
        ind.style.opacity = "1"; ind.style.width = a.offsetWidth + "px"; ind.style.height = a.offsetHeight + "px"; ind.style.translate = a.offsetLeft + "px " + a.offsetTop + "px";
      };
      por(); new MutationObserver(por).observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-current", "aria-selected", "hidden"] });
      if (window.ResizeObserver) new ResizeObserver(por).observe(nav); else addEventListener("resize", por);
    },
    /* gestos: <div data-mv-carta data-mv-dir="seletor do botão" data-mv-esq="seletor">: arrastar o card toca o botão daquele lado.
       O botão continua na tela: o gesto é um atalho, nunca o único caminho. */
    gestos() {
      let g = null;
      const solta = e => {
        if (!g) return; const x = g; g = null; if (!x.vivo) return;
        const dx = (e.clientX || x.x) - x.x, para = e.type === "pointercancel" ? "" : arrasto(dx, Date.now() - x.em, x.el.offsetWidth), b = para && document.querySelector(x.el.dataset[para === "dir" ? "mvDir" : "mvEsq"]);
        const limpa = () => { x.el.classList.remove("mv-volta", "mv-voa"); x.el.style.translate = x.el.style.rotate = x.el.style.opacity = ""; x.el.style.removeProperty("--mv-lado"); };
        if (b && !b.disabled) { M.vibrar(12); x.el.classList.add("mv-voa"); x.el.style.translate = (para === "dir" ? 1 : -1) * innerWidth * 1.1 + "px 0"; x.el.style.rotate = (para === "dir" ? 10 : -10) + "deg"; x.el.style.opacity = "0"; setTimeout(() => { limpa(); if (b.isConnected) b.click(); }, parado() ? 0 : 200); }
        else { x.el.classList.add("mv-volta"); x.el.style.translate = "0 0"; x.el.style.rotate = "0deg"; x.el.style.setProperty("--mv-lado", 0); setTimeout(limpa, 340); }
      };
      document.addEventListener("pointerdown", e => {
        if (!e.isPrimary || !e.target.closest || e.target.closest("button,a,input,textarea,select,summary")) return;
        const el = e.target.closest("[data-mv-carta]"); if (!el) return;
        g = { el, x: e.clientX, y: e.clientY, em: Date.now(), vivo: false };
      }, { passive: true });
      document.addEventListener("pointermove", e => {
        if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!g.vivo) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 10) return; g.vivo = true; }
        const p = dx > 0 ? "dir" : "esq"; g.el.dataset.mvPara = p; g.el.dataset.mvLado = g.el.dataset[p === "dir" ? "mvTdir" : "mvTesq"] || "";
        g.el.style.translate = dx + "px 0"; g.el.style.rotate = dx / 32 + "deg"; g.el.style.setProperty("--mv-lado", Math.min(1, Math.abs(dx) / 90));
      }, { passive: true });
      ["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, solta, { passive: true }));
    },
    /* folha de baixo com alça: folha(elemento, fechar). A alça só aparece onde houver folha aberta. */
    folha(el, fechar) {
      if (!el || el._mvFolha) return; el._mvFolha = true; el.setAttribute("data-mv-folha", "");
      const alca = () => { if (el.firstElementChild && el.firstElementChild.classList.contains("mv-alca")) return; const a = document.createElement("div"); a.className = "mv-alca"; a.setAttribute("aria-hidden", "true"); el.prepend(a); };
      alca(); new MutationObserver(alca).observe(el, { childList: true });
      let y = null, em = 0;
      el.addEventListener("pointerdown", e => { if (!e.target.closest(".mv-alca")) return; y = e.clientY; em = Date.now(); try { e.target.setPointerCapture(e.pointerId); } catch (x) { } el.classList.add("mv-puxando"); });
      el.addEventListener("pointermove", e => { if (y == null) return; el.style.setProperty("--mv-puxa", Math.max(0, e.clientY - y) + "px"); });
      const fim = e => {
        if (y == null) return; const dy = e.clientY - y, ok = e.type === "pointerup" && fechaFolha(dy, Date.now() - em, el.offsetHeight); y = null;
        el.classList.remove("mv-puxando"); el.style.removeProperty("--mv-puxa");
        if (ok) { M.vibrar(8); fechar(); } else { el.classList.add("mv-solta"); setTimeout(() => el.classList.remove("mv-solta"), 320); }
      };
      el.addEventListener("pointerup", fim); el.addEventListener("pointercancel", fim);
    },
    /* número que conta até o valor novo; mostra o ganho subindo */
    contar(el, de, ate, fmt) {
      if (!el) return; fmt = fmt || fmtInteiro;
      if (parado() || de === ate || !isFinite(de)) { el.textContent = fmt(ate); return; }
      const t0 = performance.now(), dur = 700;
      (function passo(t) { const k = (t - t0) / dur; el.textContent = fmt(passoContagem(de, ate, k)); if (k < 1) requestAnimationFrame(passo); })(t0);
      if (ate > de) {
        const g = document.createElement("span"); g.className = "mv-ganho"; g.textContent = "+" + fmt(ate - de);
        const r = el.getBoundingClientRect(); g.style.left = (r.left + r.width / 2 + scrollX) + "px"; g.style.top = (r.top + scrollY - 6) + "px"; g.style.translate = "-50% 0";
        document.body.appendChild(g); setTimeout(() => g.remove(), 950);
      }
    },
    /* elementos com data-contar="chave" contam quando o valor muda entre um desenho e outro */
    _vistos: {},
    contarMarcados(raizEl) {
      if (!temDoc) return;
      (raizEl || document).querySelectorAll("[data-contar]").forEach(el => {
        const k = el.dataset.contar, v = +el.dataset.valor;
        if (!isFinite(v)) return;
        const antes = M._vistos[k]; M._vistos[k] = v;
        if (antes !== undefined && antes !== v) M.contar(el, antes, v);
      });
    },
    /* onda no toque e vibração leve; seletor = onde a onda aparece.
       A onda é desenhada numa camada por cima da tela (não dentro do botão): os apps redesenham a tela no toque,
       e uma onda dentro do botão sumiria junto com ele antes de aparecer. O "afundar" usa a classe mv-aperta,
       porque o :active do CSS não liga sozinho no Safari do iPhone. */
    iniciar(opcoes) {
      if (!temDoc || M._iniciado) return; M._iniciado = true;
      const sel = (opcoes && opcoes.onda) || ".btn,.g-btn,button.pri,.bt";
      document.addEventListener("touchstart", () => { }, { passive: true });   // liga o :active no iPhone
      M.barra(document.querySelector("nav#nav,nav#tabs")); M.gestos();
      let apertado = null;
      const solta = () => { const el = apertado; apertado = null; if (el) setTimeout(() => el.classList.remove("mv-aperta"), 90); };
      document.addEventListener("pointerdown", e => {
        M._toque = { x: e.clientX, y: e.clientY, em: Date.now() };
        const b = e.target.closest && e.target.closest(sel); if (!b || b.disabled) return;
        M.vibrar(8);
        if (parado()) return;
        apertado = b; b.classList.add("mv-aperta");
        const cs = getComputedStyle(b), r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
        const cx = document.createElement("span"); cx.className = "mv-onda-caixa";
        cx.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius}`;
        const o = document.createElement("span"); o.className = "mv-onda";
        o.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px;background:${cs.color}`;
        cx.appendChild(o); document.body.appendChild(cx);
        setTimeout(() => cx.remove(), 650);
      }, { passive: true });
      ["pointerup", "pointercancel", "pointerleave"].forEach(t => document.addEventListener(t, solta, { passive: true }));
      const avisos = (opcoes && opcoes.avisos) || [];
      avisos.forEach(id => { const el = document.getElementById(id); if (el) el.classList.add("mv-aviso"); });
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.AtlasMovimento = M;
})(typeof window !== "undefined" ? window : this);
