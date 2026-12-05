/* Cartão para compartilhar no story do Instagram (1080 × 1920), no visual Gravura do ATLAS.
   Usado pelo Treino, pelo Inglês e pela Trilha. Só desenha e compartilha: não lê nem grava dados do app.
   Cada app monta o conteúdo (cor e cor profunda do app, titulo, número em destaque, até 4 números, barras da semana) com a própria lógica
   e chama AtlasCartao.abrir({gerar: periodo => conteudo}). Funciona no navegador (window.AtlasCartao) e no Node (testes). */
(function (raiz) {
  "use strict";
  const W = 1080, H = 1920;
  const INK = "#EDE6D6", MUTED = "#A39D92", IV = "#E9DFC4", BG = "#1A1917";
  const corta = (s, n) => String(s == null ? "" : s).slice(0, n);
  const LEMA = "O sonho é impossível até se tornar inevitável.";

  /* Confere e limita o conteúdo (lógica pura, testada no Node). */
  function normalizar(sp) {
    sp = sp && typeof sp === "object" ? sp : {};
    const stats = (Array.isArray(sp.stats) ? sp.stats : []).filter(x => x && x.k).slice(0, 4).map(x => ({ k: corta(x.k, 18), v: corta(x.v, 10) }));
    let barras = null;
    const b = sp.barras;
    if (b && Array.isArray(b.v) && b.v.length) {
      const v = b.v.slice(0, 7).map(x => Math.max(0, +x || 0)), meta = Math.max(0, +b.meta || 0), mx = Math.max(1, meta, ...v);
      barras = { r: v.map((_, i) => corta((b.r || [])[i], 3)), v, h: v.map(x => x / mx), meta: meta / mx, marca: Number.isInteger(b.marca) && b.marca < v.length ? b.marca : -1, titulo: corta(b.titulo, 32) };
    }
    const d = sp.destaque && typeof sp.destaque === "object" ? sp.destaque : {};
    return {
      cor: /^#[0-9a-f]{6}$/i.test(sp.cor) ? sp.cor : "#D9B45A", profunda: /^#[0-9a-f]{6}$/i.test(sp.profunda) ? sp.profunda : "#3A342A",
      kicker: corta(sp.kicker, 40), titulo: corta(sp.titulo, 30), sub: corta(sp.sub, 52),
      destaque: { v: corta(d.v, 6), u: corta(d.u, 26) }, stats, barras,
      selos: (Array.isArray(sp.selos) ? sp.selos : []).filter(Boolean).slice(0, 2).map(x => corta(x, 30))
    };
  }
  /* Nome do arquivo da imagem: atlas-treino-dia-2026-12-05.png */
  const nomeArquivo = (app, periodo, data) => ("atlas-" + app + "-" + periodo + "-" + data).replace(/[^a-z0-9-]/gi, "").toLowerCase() + ".png";

  /* ---------- desenho (estilo "capa": cor do app no topo, símbolo do ATLAS, números num painel) ---------- */
  const FRA = "Fraunces, Georgia, serif", FIG = "Figtree, system-ui, sans-serif";
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function caber(ctx, txt, peso, tam, fam, max, min) { let t = tam; ctx.font = peso + " " + t + "px " + fam; while (t > (min || 30) && ctx.measureText(txt).width > max) { t -= 4; ctx.font = peso + " " + t + "px " + fam; } return t; }
  function espaco(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  /* símbolo do ATLAS (shared/atlas-emblema.js, carregado ao abrir); sem ele o cartão sai só com o nome */
  let caminho = null;
  function simbolo() { if (!caminho && raiz.ATLAS_EMBLEMA && typeof Path2D !== "undefined") { try { caminho = new Path2D(raiz.ATLAS_EMBLEMA); } catch (e) { } } return caminho; }
  function emblema(ctx, x, y, h, cor) { const p = simbolo(); if (!p) return false; const k = h / 922; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = cor; ctx.fill(p, "evenodd"); ctx.restore(); return true; }
  function desenhar(canvas, sp, fundo) {
    const n = normalizar(sp), ctx = canvas.getContext("2d"), trans = fundo === "transparente";
    canvas.width = W; canvas.height = H; ctx.clearRect(0, 0, W, H);
    const sombra = on => { ctx.shadowColor = on && trans ? "rgba(0,0,0,0.6)" : "transparent"; ctx.shadowBlur = on && trans ? 22 : 0; ctx.shadowOffsetY = on && trans ? 3 : 0; };
    if (!trans) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, n.profunda); g.addColorStop(0.55, rgba(n.profunda, 0.35)); g.addColorStop(1, BG);
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.strokeStyle = "rgba(233,223,196,0.04)"; ctx.lineWidth = 2;
      for (let x = -H; x < W; x += 26) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); }
      ctx.restore();
    }
    ctx.textBaseline = "alphabetic";
    /* símbolo grande com brilho na cor do app */
    ctx.save(); ctx.shadowColor = rgba(n.cor, trans ? 0.8 : 0.55); ctx.shadowBlur = 80; emblema(ctx, W / 2 - 150, 90, 395, IV); ctx.restore();
    /* topo centralizado */
    sombra(true); ctx.textAlign = "center";
    const kicker = (/^ATLAS\b/i.test(n.kicker) ? n.kicker : "ATLAS · " + n.kicker).toUpperCase();
    ctx.fillStyle = n.cor; espaco(ctx, 8); caber(ctx, kicker, "700", 34, FIG, W - 140, 22); ctx.fillText(kicker, W / 2, 580); espaco(ctx, 0);
    ctx.fillStyle = INK; caber(ctx, n.titulo, "600", 104, FRA, W - 140); ctx.fillText(n.titulo, W / 2, 700);
    ctx.fillStyle = IV; caber(ctx, n.sub, "500", 38, FIG, W - 140, 26); ctx.fillText(n.sub, W / 2, 762);
    /* painel */
    sombra(false); const PT = 820, PB = 1700;
    ctx.fillStyle = trans ? "rgba(20,19,17,0.62)" : "rgba(20,19,17,0.72)"; rr(ctx, 70, PT, W - 140, PB - PT, 40); ctx.fill();
    ctx.strokeStyle = "rgba(233,223,196,0.16)"; ctx.lineWidth = 2; rr(ctx, 70, PT, W - 140, PB - PT, 40); ctx.stroke();
    ctx.textAlign = "left"; const X = 130, L = W - 260;
    /* selos numa linha no alto do painel */
    let y = PT;
    if (n.selos.length) {
      let sx = X; ctx.font = "600 32px " + FIG;
      n.selos.forEach(s => {
        const w = ctx.measureText(s).width + 52; if (sx + w > X + L) return;
        ctx.fillStyle = rgba(n.cor, 0.18); rr(ctx, sx, PT + 40, w, 58, 29); ctx.fill(); ctx.strokeStyle = rgba(n.cor, 0.55); ctx.lineWidth = 2; rr(ctx, sx, PT + 40, w, 58, 29); ctx.stroke();
        ctx.fillStyle = IV; ctx.fillText(s, sx + 26, PT + 80); sx += w + 14;
      });
      y += 60;
    }
    /* número em destaque e unidade ao lado */
    const nb = y + 220;
    if (n.destaque.v) {
      ctx.fillStyle = n.cor; caber(ctx, n.destaque.v, "600", 220, FRA, L * 0.56); ctx.fillText(n.destaque.v, X - 4, nb);
      const w = ctx.measureText(n.destaque.v).width; ctx.fillStyle = INK; caber(ctx, n.destaque.u, "600", 50, FIG, L - w - 28, 28); ctx.fillText(n.destaque.u, X + w + 24, nb - 20);
    }
    /* números em colunas */
    const sy = nb + 80, k = n.stats.length || 1, col = L / k;
    n.stats.forEach((s, i) => {
      const cx = X + i * col;
      const rot = s.k.toUpperCase(); ctx.fillStyle = MUTED; ctx.font = "600 24px " + FIG; espaco(ctx, 3); if (ctx.measureText(rot).width > col - 16) espaco(ctx, 0.5);
      caber(ctx, rot, "600", 24, FIG, col - 16, 16); ctx.fillText(rot, cx, sy); espaco(ctx, 0);
      ctx.fillStyle = INK; caber(ctx, s.v, "600", 72, FRA, col - 20); ctx.fillText(s.v, cx, sy + 80);
    });
    /* barras da semana, com a meta tracejada */
    const b = n.barras;
    if (b) {
      const tt = sy + 150, topo = tt + 30, base = 1615, alt = base - topo - 30;
      ctx.fillStyle = MUTED; ctx.font = "600 26px " + FIG; espaco(ctx, 4); ctx.fillText(b.titulo.toUpperCase(), X, tt); espaco(ctx, 0);
      const q = b.v.length, passo = L / q, bw = Math.min(96, passo * 0.55);
      if (b.meta > 0) { const my = base - b.meta * alt; ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = rgba(n.cor, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X, my); ctx.lineTo(X + L, my); ctx.stroke(); ctx.restore(); }
      b.h.forEach((h, i) => {
        const bx = X + i * passo + (passo - bw) / 2, bh = h > 0 ? Math.max(18, h * alt) : 8;
        ctx.fillStyle = i === b.marca ? n.cor : "rgba(233,223,196,0.3)"; rr(ctx, bx, base - bh, bw, bh, Math.min(18, bw / 2, bh / 2)); ctx.fill();
        ctx.fillStyle = i === b.marca ? n.cor : MUTED; ctx.font = (i === b.marca ? "700" : "600") + " 30px " + FIG; ctx.textAlign = "center"; ctx.fillText(b.r[i], bx + bw / 2, base + 48); ctx.textAlign = "left";
      });
    }
    /* assinatura: lema e símbolo + ATLAS */
    sombra(true); ctx.textAlign = "center";
    ctx.fillStyle = trans ? INK : MUTED; ctx.font = "italic 400 32px " + FRA; ctx.fillText(LEMA, W / 2, 1758);
    ctx.font = "600 46px " + FRA; espaco(ctx, 10); const tw = ctx.measureText("ATLAS").width, eh = 74, ew = simbolo() ? eh * 700 / 922 : 0, gap = ew ? 22 : 0, x0 = W / 2 - (ew + gap + tw) / 2;
    if (ew) { sombra(false); emblema(ctx, x0, 1850 - eh + 12, eh, n.cor); sombra(true); }
    ctx.textAlign = "left"; ctx.fillStyle = IV; ctx.fillText("ATLAS", x0 + ew + gap, 1850); espaco(ctx, 0);
    sombra(false);
    return n;
  }
  /* carrega o símbolo uma vez (arquivo ao lado deste, guardado pelo modo offline de cada app) */
  const BASE = (typeof document !== "undefined" && document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, "") : "";
  let carregando = null;
  function carregarSimbolo() {
    if (raiz.ATLAS_EMBLEMA || typeof document === "undefined") return Promise.resolve();
    if (!carregando) carregando = new Promise(res => { const s = document.createElement("script"); s.src = BASE + "atlas-emblema.js"; s.onload = s.onerror = () => res(); document.head.appendChild(s); setTimeout(res, 4000); });
    return carregando;
  }

  /* ---------- tela de compartilhar ---------- */
  const CSS = "#cartao-ov{position:fixed;inset:0;z-index:95;background:rgba(14,13,12,.94);display:flex;flex-direction:column;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top,0px)) 16px calc(16px + env(safe-area-inset-bottom,0px));overflow-y:auto;font-family:Figtree,system-ui,sans-serif;color:#EDE6D6}" +
    "#cartao-ov .cv-top{width:100%;max-width:520px;display:flex;align-items:center;justify-content:space-between}#cartao-ov h2{margin:0;font:600 22px Fraunces,Georgia,serif}" +
    "#cartao-ov .cv-x{width:44px;height:44px;border:0;border-radius:99px;background:#2C2A27;color:#EDE6D6;font-size:24px;cursor:pointer}" +
    "#cartao-ov .cv-ch{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}#cartao-ov .cv-ch button{min-height:40px;padding:0 14px;border-radius:99px;border:1.5px solid #36332F;background:none;color:#EDE6D6;font:600 14px Figtree,system-ui,sans-serif;cursor:pointer}" +
    "#cartao-ov .cv-ch button[aria-pressed=true]{background:#D9D3C7;border-color:#D9D3C7;color:#1A1917}" +
    "#cartao-ov canvas{height:min(58vh,760px);width:auto;max-width:100%;aspect-ratio:9/16;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5)}" +
    "#cartao-ov canvas.trans{background:repeating-conic-gradient(#3a3733 0 25%,#2a2825 0 50%) 0 0/28px 28px}" +
    "#cartao-ov .cv-b{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#cartao-ov .cv-b button{min-height:48px;padding:0 22px;border-radius:99px;border:1.5px solid #36332F;background:#23211F;color:#EDE6D6;font:600 15px Figtree,system-ui,sans-serif;cursor:pointer}" +
    "#cartao-ov .cv-b .pri{background:#D9D3C7;border-color:#D9D3C7;color:#1A1917}#cartao-ov .cv-d{margin:0;max-width:520px;text-align:center;color:#A39D92;font-size:13px}";
  let aberto = null;
  function fechar() { if (aberto) { aberto.remove(); aberto = null; document.removeEventListener("keydown", tecla); } }
  function tecla(e) { if (e.key === "Escape") fechar(); }
  async function fontes() { try { if (document.fonts) await Promise.all(["600 100px Fraunces", "italic 400 34px Fraunces", "600 40px Figtree", "700 34px Figtree"].map(f => document.fonts.load(f))); } catch (e) { } }
  /* cfg: {app:"treino", gerar: periodo => conteudo, periodos:[["dia","Hoje"],["semana","Semana"]], periodo:"dia", data:"2026-12-05"} */
  async function abrir(cfg) {
    fechar();
    if (!document.getElementById("cartao-css")) { const st = document.createElement("style"); st.id = "cartao-css"; st.textContent = CSS; document.head.appendChild(st); }
    const periodos = cfg.periodos || [["dia", "Hoje"], ["semana", "Semana"]];
    let periodo = cfg.periodo || periodos[0][0], fundo = "gravura";
    const ov = document.createElement("div"); ov.id = "cartao-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Compartilhar resumo");
    ov.innerHTML = '<div class="cv-top"><h2>Compartilhar</h2><button type="button" class="cv-x" data-cv="x" aria-label="Fechar">×</button></div>' +
      '<div class="cv-ch" role="group" aria-label="Período">' + periodos.map(p => '<button type="button" data-cv-p="' + p[0] + '">' + p[1] + "</button>").join("") + "</div>" +
      '<canvas width="1080" height="1920" role="img" aria-label="Prévia do cartão"></canvas>' +
      '<div class="cv-ch" role="group" aria-label="Fundo"><button type="button" data-cv-f="gravura">Fundo Gravura</button><button type="button" data-cv-f="transparente">Sem fundo (sobre foto)</button></div>' +
      '<div class="cv-b"><button type="button" class="pri" data-cv="share">Compartilhar</button><button type="button" data-cv="baixar">Salvar imagem</button></div>' +
      '<p class="cv-d">No Instagram: Compartilhar › Instagram › Stories. "Sem fundo" vira um adesivo para pôr sobre a sua foto.</p>';
    document.body.appendChild(ov); aberto = ov; document.addEventListener("keydown", tecla);
    const cv = ov.querySelector("canvas");
    const pinta = () => {
      ov.querySelectorAll("[data-cv-p]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cvP === periodo)));
      ov.querySelectorAll("[data-cv-f]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cvF === fundo)));
      cv.classList.toggle("trans", fundo === "transparente");
      const sp = cfg.gerar(periodo); desenhar(cv, sp, fundo); cv.setAttribute("aria-label", "Prévia: " + [sp.titulo, sp.destaque && sp.destaque.v, sp.destaque && sp.destaque.u].filter(Boolean).join(" "));
    };
    const arquivo = () => new Promise(res => cv.toBlob(b => res(new File([b], nomeArquivo(cfg.app || "atlas", periodo, cfg.data || new Date().toISOString().slice(0, 10)), { type: "image/png" })), "image/png"));
    const baixar = f => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); };
    ov.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) { if (e.target === ov) fechar(); return; }
      if (b.dataset.cvP) { periodo = b.dataset.cvP; pinta(); return; }
      if (b.dataset.cvF) { fundo = b.dataset.cvF; pinta(); return; }
      if (b.dataset.cv === "x") { fechar(); return; }
      const f = await arquivo();
      if (b.dataset.cv === "share" && navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: "ATLAS" }); } catch (err) { if (err && err.name !== "AbortError") baixar(f); }
      } else baixar(f);
    });
    pinta(); await Promise.all([fontes(), carregarSimbolo()]); if (aberto === ov) pinta();
    const pri = ov.querySelector("[data-cv=share]"); if (pri) pri.focus();
    return ov;
  }

  const C = { W, H, normalizar, nomeArquivo, desenhar, abrir, fechar };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.AtlasCartao = C;
})(typeof window !== "undefined" ? window : this);
