/* Cartão para compartilhar no story do Instagram (1080 × 1920), no visual Gravura do ATLAS.
   Usado pelo Treino, pelo Inglês e pela Trilha. Só desenha e compartilha: não lê nem grava dados do app.
   Cada app monta o conteúdo (titulo, número em destaque, até 4 números, barras da semana) com a própria lógica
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
      cor: /^#[0-9a-f]{6}$/i.test(sp.cor) ? sp.cor : "#D9B45A",
      kicker: corta(sp.kicker, 40), titulo: corta(sp.titulo, 30), sub: corta(sp.sub, 52),
      destaque: { v: corta(d.v, 6), u: corta(d.u, 26) }, stats, barras,
      selos: (Array.isArray(sp.selos) ? sp.selos : []).filter(Boolean).slice(0, 2).map(x => corta(x, 30))
    };
  }
  /* Nome do arquivo da imagem: atlas-treino-dia-2026-12-05.png */
  const nomeArquivo = (app, periodo, data) => ("atlas-" + app + "-" + periodo + "-" + data).replace(/[^a-z0-9-]/gi, "").toLowerCase() + ".png";

  /* ---------- desenho ---------- */
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function caber(ctx, txt, peso, tam, fam, max) { let t = tam; ctx.font = peso + " " + t + "px " + fam; while (t > 30 && ctx.measureText(txt).width > max) { t -= 4; ctx.font = peso + " " + t + "px " + fam; } return t; }
  function espaco(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px"; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fundoGravura(ctx, cor) {
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W * 0.75, 380, 40, W * 0.75, 380, 1100); g.addColorStop(0, rgba(cor, 0.16)); g.addColorStop(1, "rgba(26,25,23,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = "rgba(233,223,196,0.035)"; ctx.lineWidth = 2;
    for (let x = -H; x < W; x += 26) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke(); }
    ctx.restore();
    /* emblema gravado: anéis e meridianos, como o globo do Atlas */
    ctx.save(); ctx.strokeStyle = rgba(cor, 0.16); ctx.lineWidth = 3; const cx = W - 140, cy = 360;
    for (let r = 90; r <= 560; r += 42) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(cx, cy, 560 * Math.cos(k * Math.PI / 12), 560, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = "rgba(233,223,196,0.28)"; ctx.lineWidth = 3; rr(ctx, 44, 44, W - 88, H - 88, 46); ctx.stroke();
    ctx.strokeStyle = "rgba(233,223,196,0.10)"; ctx.lineWidth = 2; rr(ctx, 62, 62, W - 124, H - 124, 34); ctx.stroke();
  }
  function desenhar(canvas, sp, fundo) {
    const n = normalizar(sp), ctx = canvas.getContext("2d"), trans = fundo === "transparente";
    canvas.width = W; canvas.height = H; ctx.clearRect(0, 0, W, H);
    if (!trans) fundoGravura(ctx, n.cor);
    const sombra = on => { ctx.shadowColor = on && trans ? "rgba(0,0,0,0.6)" : "transparent"; ctx.shadowBlur = on && trans ? 22 : 0; ctx.shadowOffsetY = on && trans ? 3 : 0; };
    sombra(true); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const X = 110, LARG = W - 220;
    /* topo */
    ctx.fillStyle = n.cor; ctx.font = "700 34px Figtree, system-ui, sans-serif"; espaco(ctx, 7); ctx.fillText(n.kicker.toUpperCase(), X, 190); espaco(ctx, 0);
    ctx.fillStyle = INK; caber(ctx, n.titulo, "600", 108, "Fraunces, Georgia, serif", LARG); ctx.fillText(n.titulo, X, 320);
    ctx.fillStyle = trans ? INK : MUTED; ctx.font = "500 40px Figtree, system-ui, sans-serif"; ctx.fillText(n.sub, X, 390);
    /* número em destaque */
    let y = 720;
    if (n.destaque.v) {
      ctx.fillStyle = n.cor; const t = caber(ctx, n.destaque.v, "600", 320, "Fraunces, Georgia, serif", LARG * 0.62); ctx.fillText(n.destaque.v, X - 6, y);
      const w = ctx.measureText(n.destaque.v).width; ctx.fillStyle = INK; ctx.font = "600 54px Figtree, system-ui, sans-serif";
      const uw = ctx.measureText(n.destaque.u).width;
      if (X + w + 28 + uw <= W - X) ctx.fillText(n.destaque.u, X + w + 28, y - 20); else { ctx.fillText(n.destaque.u, X, y + 70); y += 70; }
      void t;
    }
    /* selos */
    y += 70; let sx = X;
    n.selos.forEach(s => {
      ctx.font = "600 36px Figtree, system-ui, sans-serif"; const w = ctx.measureText(s).width + 56;
      if (sx + w > W - X) { sx = X; y += 82; }
      sombra(false); ctx.fillStyle = rgba(n.cor, trans ? 0.85 : 0.14); rr(ctx, sx, y, w, 66, 33); ctx.fill(); ctx.strokeStyle = n.cor; ctx.lineWidth = 2.5; rr(ctx, sx, y, w, 66, 33); ctx.stroke(); sombra(true);
      ctx.fillStyle = trans ? BG : IV; ctx.fillText(s, sx + 28, y + 45); sx += w + 18;
    });
    if (n.selos.length) y += 66;
    /* números (2 colunas) */
    y += 70; const col = LARG / 2;
    n.stats.forEach((s, i) => {
      const cx = X + (i % 2) * col, cy = y + Math.floor(i / 2) * 210;
      if (!trans) { ctx.strokeStyle = "rgba(233,223,196,0.14)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + col - 40, cy); ctx.stroke(); }
      ctx.fillStyle = trans ? INK : MUTED; ctx.font = "600 31px Figtree, system-ui, sans-serif"; espaco(ctx, 4); ctx.fillText(s.k.toUpperCase(), cx, cy + 54); espaco(ctx, 0);
      ctx.fillStyle = INK; caber(ctx, s.v, "600", 100, "Fraunces, Georgia, serif", col - 50); ctx.fillText(s.v, cx, cy + 160);
    });
    y += Math.ceil(n.stats.length / 2) * 210;
    /* barras da semana */
    const b = n.barras;
    if (b) {
      const topo = Math.max(y + 40, 1340), base = 1660, alt = base - topo - 60;
      ctx.fillStyle = trans ? INK : MUTED; ctx.font = "600 31px Figtree, system-ui, sans-serif"; espaco(ctx, 4); ctx.fillText(b.titulo.toUpperCase(), X, topo); espaco(ctx, 0);
      const k = b.v.length, passo = LARG / k, bw = Math.min(96, passo * 0.58);
      if (b.meta > 0) { const my = base - b.meta * alt; ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = rgba(n.cor, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X, my); ctx.lineTo(X + LARG, my); ctx.stroke(); ctx.restore(); }
      b.h.forEach((h, i) => {
        const bx = X + i * passo + (passo - bw) / 2, bh = h > 0 ? Math.max(18, h * alt) : 8;
        sombra(false); ctx.fillStyle = i === b.marca ? n.cor : (trans ? "rgba(237,230,214,0.85)" : "rgba(233,223,196,0.32)"); rr(ctx, bx, base - bh, bw, bh, Math.min(18, bw / 2, bh / 2)); ctx.fill(); sombra(true);
        ctx.fillStyle = i === b.marca ? n.cor : (trans ? INK : MUTED); ctx.font = (i === b.marca ? "700" : "600") + " 32px Figtree, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(b.r[i], bx + bw / 2, base + 52); ctx.textAlign = "left";
      });
    }
    /* rodapé */
    ctx.textAlign = "center";
    ctx.fillStyle = trans ? INK : MUTED; ctx.font = "italic 400 34px Fraunces, Georgia, serif"; ctx.fillText(LEMA, W / 2, 1790);
    ctx.fillStyle = trans ? INK : "rgba(233,223,196,0.75)"; ctx.font = "700 30px Figtree, system-ui, sans-serif"; espaco(ctx, 12); ctx.fillText("ATLAS", W / 2, 1850); espaco(ctx, 0);
    ctx.textAlign = "left"; sombra(false);
    return n;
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
    pinta(); await fontes(); if (aberto === ov) pinta();
    const pri = ov.querySelector("[data-cv=share]"); if (pri) pri.focus();
    return ov;
  }

  const C = { W, H, normalizar, nomeArquivo, desenhar, abrir, fechar };
  if (typeof module !== "undefined" && module.exports) module.exports = C; else raiz.AtlasCartao = C;
})(typeof window !== "undefined" ? window : this);
