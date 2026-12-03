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

  const M = {
    suave, passoContagem, fmtInteiro, vibracaoLigada, pecasConfete, parado, CHAVE_VIB,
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
        const c = document.createElement("i"); c.className = "mv-confete";
        c.style.cssText = `left:${innerWidth / 2 + p.x}px;top:${innerHeight * 0.42}px;background:${p.cor};--dx:${p.dx}px;--dy:${p.dy}px;--r:${p.r}deg`;
        document.body.appendChild(c); setTimeout(() => c.remove(), 1400);
      });
    },
    /* discreto: metade do confete e uma vibração só (fim de lição ou de sessão) */
    celebrar(cores, discreto) { M.confete(cores, discreto ? 16 : 34); M.vibrar(discreto ? 40 : [40, 40, 90]); },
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
      let apertado = null;
      const solta = () => { const el = apertado; apertado = null; if (el) setTimeout(() => el.classList.remove("mv-aperta"), 90); };
      document.addEventListener("pointerdown", e => {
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
