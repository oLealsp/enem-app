/* Visuais da Trilha: desenhos que acompanham a resolução e os exploradores interativos do "Aprender".
   Funções puras: recebem uma descrição ({t: 'reta' | 'mmc' | 'barras' | ...}) e devolvem HTML/SVG em texto.
   Funciona no navegador (window.Visual) e no Node (testes em testes/visual.test.js). Nada é salvo.
   Cores pelas classes v-a (azul da coruja), v-b (verde), v-c (apagado), definidas no CSS do app. */
(function (raiz) {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (x, c) => {
    if (!Number.isFinite(x)) return String(x);
    let v = Math.round(x * Math.pow(10, c == null ? 2 : c)) / Math.pow(10, c == null ? 2 : c);
    if (Object.is(v, -0)) v = 0;
    let [i, d] = String(Math.abs(v)).split(".");
    if (i.length >= 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (v < 0 ? "−" : "") + i + (d ? "," + d : "");
  };
  const mdc = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const mmc = (a, b) => Math.abs(a * b) / mdc(a, b);
  const fatores = n => { const o = []; for (let p = 2; n > 1 && p <= n; p++) while (n % p === 0) { o.push(p); n /= p; } return o; };
  const cls = c => (c === "b" ? "v-b" : c === "c" ? "v-c" : c === "bad" ? "v-r" : "v-a");
  const svg = (w, h, corpo, rot) => `<svg class="vis-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(rot || "figura")}" xmlns="http://www.w3.org/2000/svg">${corpo}</svg>`;
  const txt = (x, y, t, o) => `<text x="${r1(x)}" y="${r1(y)}"${o && o.a ? ` text-anchor="${o.a}"` : ` text-anchor="middle"`}${o && o.c ? ` class="${o.c}"` : ""}${o && o.s ? ` font-size="${o.s}"` : ""}>${esc(t)}</text>`;
  const r1 = x => Math.round(x * 10) / 10;
  const passoBom = span => { const b = Math.pow(10, Math.floor(Math.log10(span))); for (const m of [1, 2, 5, 10]) if (span / (b * m) <= 1) return b * m; return b * 10; };

  /* texto com fração empilhada: ⟦3∕4⟧ vira <span class="fr">…</span>. Escapa o resto. */
  function texto(t) {
    return esc(t).replace(/⟦([^⟦⟧∕]*)∕([^⟦⟧]*)⟧/g, (m, n, d) => `<span class="fr"><span class="fr-n">${n}</span><span class="fr-d">${d}</span></span>`).replace(/\n/g, "<br>");
  }

  /* ---------- reta numérica: pontos e saltos ---------- */
  function reta(s, oy) {
    const W = 320, m = 22, min = s.min, max = s.max, y = oy || (s.saltos && s.saltos.length ? 52 : 30);
    const X = v => m + (v - min) / (max - min || 1) * (W - 2 * m);
    let o = `<line x1="${m - 12}" y1="${y}" x2="${W - m + 12}" y2="${y}" class="v-eixo"/><path d="M${W - m + 12} ${y} l-6 -4 v8z" class="v-eixo-p"/><path d="M${m - 12} ${y} l6 -4 v8z" class="v-eixo-p"/>`;
    const passo = s.passo || passoBom((max - min) / 8);
    const marcas = s.marcas || (() => { const l = []; for (let v = Math.ceil(min / passo) * passo; v <= max + 1e-9; v += passo) l.push(Math.round(v * 1e6) / 1e6); return l; })();
    for (const v of marcas) o += `<line x1="${r1(X(v))}" y1="${y - 4}" x2="${r1(X(v))}" y2="${y + 4}" class="v-eixo"/>` + (s.semNum ? "" : txt(X(v), y + 18, num(v), { c: "v-num" }));
    for (const z of s.saltos || []) {
      for (let i = 0; i < z.n; i++) {
        const a = X(z.de + i * z.passo), b = X(z.de + (i + 1) * z.passo), h = Math.min(30, Math.abs(b - a) * 0.45 + 6);
        o += `<path d="M${r1(a)} ${y - 3} Q${r1((a + b) / 2)} ${r1(y - 3 - h * 2)} ${r1(b)} ${y - 3}" class="v-salto ${cls(z.cor)}"/>`;
        if (i === z.n - 1) o += `<path d="M${r1(b)} ${y - 3} l${b > a ? -7 : 7} -5 l${b > a ? 1 : -1} 7z" class="v-ponta ${cls(z.cor)}"/>`;
        if (z.rot && (i === 0 || z.todos)) o += txt((a + b) / 2, y - 8 - h, z.rot, { c: "v-rot " + cls(z.cor), s: 12 });
      }
    }
    for (const p of s.pts || []) {
      o += `<circle cx="${r1(X(p.x))}" cy="${y}" r="${p.oco ? 5 : 5.5}" class="${p.oco ? "v-oco" : "v-pt"} ${cls(p.cor)}"/>`;
      if (p.rot != null) o += txt(X(p.x), p.cima ? y - 12 : y + (s.semNum ? 20 : 34), p.rot, { c: "v-rot " + cls(p.cor) });
    }
    return o;
  }
  const altReta = s => (s.saltos && s.saltos.length ? 62 : 36) + 22 + (s.pts || []).some(p => p.rot != null && !p.cima) * 16;

  /* ---------- MMC: duas retas com saltos que se encontram ---------- */
  function desenhaMmc(s) {
    const a = s.a, b = s.b, M = mmc(a, b), W = 320, m = 22;
    const X = v => m + v / M * (W - 2 * m);
    const linha = (k, cor, y) => {
      const mult = []; for (let v = k; v <= M; v += k) mult.push(v);
      return reta({ min: 0, max: M, marcas: [0].concat(mult.length <= 12 ? mult : [M]), saltos: [{ de: 0, passo: k, n: M / k, cor }],
        pts: mult.map(v => ({ x: v, oco: v !== M, cor: v === M ? "a" : cor })) }, y);
    };
    let o = linha(a, "a", 56) + linha(b, "b", 150);
    o += `<line x1="${r1(X(M))}" y1="62" x2="${r1(X(M))}" y2="144" class="v-trac"/>`;
    o += `<rect x="${r1(Math.min(X(M) - 96, W - 104))}" y="88" width="88" height="26" rx="13" class="v-selo"/>` + txt(Math.min(X(M) - 52, W - 60), 106, "MMC = " + M, { c: "v-selo-t" });
    return svg(W, 182, o, "MMC de " + a + " e " + b);
  }

  /* ---------- barras de fração ---------- */
  function desenhaBarras(s) {
    const lin = s.fr || [], W = 320, L = 52, bw = W - L - 6, hh = 26, gap = 12;
    let o = "";
    lin.forEach((f, k) => {
      const [n, d] = f, y = 6 + k * (hh + gap), uni = Math.max(1, Math.ceil(n / d)), g = 6, uw = (bw - g * (uni - 1)) / uni, cw = uw / d;
      o += txt(L - 10, y + hh / 2 + 5, f[2] || n + "/" + d, { a: "end", c: "v-rot " + cls(f[3] || (k % 2 ? "b" : "a")) });
      for (let u = 0; u < uni; u++) for (let i = 0; i < d; i++) {
        const cheio = u * d + i < n;
        o += `<rect x="${r1(L + u * (uw + g) + i * cw)}" y="${y}" width="${r1(cw)}" height="${hh}" class="${cheio ? "v-cheio " + cls(f[3] || (k % 2 ? "b" : "a")) : "v-vazio"}"/>`;
      }
    });
    return svg(W, 6 + lin.length * (hh + gap), o, "barras de fração");
  }

  /* ---------- pizza ---------- */
  function desenhaPizza(s) {
    const n = Math.min(s.n, s.d), d = s.d, R = 60, cx = 160, cy = 70;
    let o = "";
    for (let i = 0; i < d; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = a0 + 2 * Math.PI / d;
      const p = d === 1 ? `<circle cx="${cx}" cy="${cy}" r="${R}"` : `<path d="M${cx} ${cy} L${r1(cx + R * Math.cos(a0))} ${r1(cy + R * Math.sin(a0))} A${R} ${R} 0 0 1 ${r1(cx + R * Math.cos(a1))} ${r1(cy + R * Math.sin(a1))}Z"`;
      o += p + ` class="${i < n ? "v-cheio v-a" : "v-vazio"}"/>`;
    }
    return svg(320, 140, o + txt(cx + R + 40, cy + 6, n + "/" + d, { c: "v-rot v-a", s: 18 }), "pizza " + n + "/" + d);
  }

  /* ---------- conjuntos numéricos ---------- */
  const LUGAR = { N: [68, 122], Z: [136, 122], Q: [188, 112], I: [266, 112] };
  function desenhaConjuntos(s) {
    const em = s.em, cx = c => (em === c ? " v-foco" : "");
    let o = `<rect x="4" y="4" width="312" height="172" rx="16" class="v-cj${cx("R")}"/>` + txt(14, 20, "ℝ reais", { a: "start", c: "v-cj-t" });
    o += `<rect x="12" y="28" width="202" height="142" rx="14" class="v-cj${cx("Q")}"/>` + txt(22, 44, "ℚ racionais", { a: "start", c: "v-cj-t" });
    o += `<rect x="20" y="52" width="142" height="112" rx="12" class="v-cj${cx("Z")}"/>` + txt(30, 68, "ℤ inteiros", { a: "start", c: "v-cj-t" });
    o += `<rect x="28" y="76" width="82" height="82" rx="10" class="v-cj${cx("N")}"/>` + txt(36, 92, "ℕ naturais", { a: "start", c: "v-cj-t", s: 11 });
    o += `<rect x="222" y="28" width="88" height="142" rx="14" class="v-cj${cx("I")}"/>` + txt(266, 44, "irracionais", { c: "v-cj-t", s: 11 });
    const ex = { N: "0, 1, 2…", Z: "−1, −2…", Q: "½  0,3…", I: "π  √2" };
    for (const k of Object.keys(LUGAR)) if (k !== em) o += txt(LUGAR[k][0], LUGAR[k][1] + 22, ex[k], { c: "v-c", s: 11 });
    if (em && LUGAR[em]) {
      const [x, y] = LUGAR[em], w = Math.max(34, String(s.x).length * 9 + 16);
      o += `<rect x="${r1(x - w / 2)}" y="${y - 16}" width="${r1(w)}" height="24" rx="12" class="v-selo"/>` + txt(x, y + 1, s.x, { c: "v-selo-t" });
    }
    return svg(320, 180, o, "conjuntos numéricos");
  }

  /* ---------- tabela (HTML) ---------- */
  const desenhaTabela = s => `<table class="vis-tab">${s.cab ? `<thead><tr>${s.cab.map(c => `<th>${texto(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${(s.lin || []).map((l, i) => `<tr${s.foco === i ? ' class="foco"' : ""}>${l.map(c => `<td>${texto(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  /* ---------- fatoração em coluna (um ou vários números, como no caderno) ---------- */
  function desenhaFatoracao(s) {
    let ns = (s.ns || [s.n]).slice();
    const lin = [];
    for (let guarda = 0; ns.some(x => x > 1) && guarda < 40; guarda++) {
      let p = 2; while (!ns.some(x => x > 1 && x % p === 0)) p++;
      const todos = ns.every(x => x % p === 0);
      lin.push({ ns: ns.slice(), p, todos });
      ns = ns.map(x => (x % p === 0 ? x / p : x));
    }
    lin.push({ ns, p: "" });
    const marca = s.mdc && (s.ns || []).length > 1;
    return `<table class="vis-fat">${lin.map(l => `<tr><td>${l.ns.map(x => num(x)).join(", ")}</td><td class="${marca && l.todos ? "v-dest" : ""}">${l.p}</td></tr>`).join("")}</table>` +
      ((s.ns || []).length > 1 ? `<p class="vis-leg">${marca ? "Os primos marcados dividiram todos ao mesmo tempo: o produto deles é o MDC. " : ""}O produto de todos os primos da direita é o MMC.</p>` : "");
  }

  /* ---------- conta armada (soma, subtração, multiplicação) ---------- */
  function desenhaConta(s) {
    const a = String(s.a), b = String(s.b), r = String(s.r), w = Math.max(a.length, b.length + 1, r.length);
    const cel = (t, c) => { const l = t.padStart(w, " ").split(""); return `<tr${c ? ` class="${c}"` : ""}>${l.map(x => `<td>${x === " " ? "" : esc(x)}</td>`).join("")}</tr>`; };
    let vai = "";
    if (s.op === "+" && /^\d+$/.test(a) && /^\d+$/.test(b)) {
      const v = new Array(w).fill(" "); let c = 0;
      for (let i = 0; i < w; i++) { const da = +(a[a.length - 1 - i] || 0), db = +(b[b.length - 1 - i] || 0), t = da + db + c; c = t >= 10 ? 1 : 0; if (c && i + 1 < w) v[w - 2 - i] = "1"; }
      vai = cel(v.join(""), "vai");
    }
    return `<table class="vis-conta">${vai}${cel(a)}${cel(s.op + b.padStart(w - 1, " "), "op")}${cel(r, "res")}</table>`;
  }

  /* ---------- diagrama de Venn ---------- */
  function desenhaVenn(s) {
    let o = `<rect x="4" y="4" width="312" height="152" rx="12" class="v-cj"/>`;
    o += `<circle cx="120" cy="82" r="62" class="v-venn v-a"/><circle cx="200" cy="82" r="62" class="v-venn v-b"/>`;
    o += txt(80, 20 + 6, s.na || "A", { c: "v-rot v-a" }) + txt(240, 26, s.nb || "B", { c: "v-rot v-b" });
    const v = (x, y, t) => (t == null ? "" : txt(x, y, t, { c: "v-venn-n", s: 18 }));
    o += v(88, 88, s.a) + v(160, 88, s.ab) + v(232, 88, s.b) + (s.fora != null ? txt(292, 146, s.fora, { c: "v-venn-n", s: 14 }) : "");
    return svg(320, 160, o, "diagrama de Venn");
  }

  /* ---------- gráfico de função ---------- */
  const FUN = {
    afim: s => x => s.a * x + s.b,
    quad: s => x => s.a * x * x + s.b * x + s.c,
    exp: s => x => s.a * Math.pow(s.b, x),
    log: s => x => (x > 0 ? Math.log(x) / Math.log(s.b) : NaN)
  };
  function desenhaGrafico(s) {
    const W = 320, H = 220, m = 26, xmin = s.xmin != null ? s.xmin : -5, xmax = s.xmax != null ? s.xmax : 5;
    const fns = s.fns || (s.tipo ? [{ tipo: s.tipo, a: s.a, b: s.b, c: s.c }] : []);
    const amostras = fns.map(f => { const g = FUN[f.tipo](f), l = []; for (let i = 0; i <= 120; i++) { const x = xmin + (xmax - xmin) * i / 120; l.push([x, g(x)]); } return l; });
    let ymin = s.ymin, ymax = s.ymax;
    if (ymin == null || ymax == null) {
      const ys = amostras.flat().map(p => p[1]).concat((s.pts || []).map(p => p.y)).filter(Number.isFinite);
      ymin = Math.min(-1, ...ys); ymax = Math.max(1, ...ys); const f = (ymax - ymin) * 0.08; ymin -= f; ymax += f;
      if (ymax - ymin > 60) { ymin = Math.max(ymin, -30); ymax = Math.min(ymax, 30); }
    }
    const X = x => m + (x - xmin) / (xmax - xmin) * (W - 2 * m), Y = y => H - m - (y - ymin) / (ymax - ymin) * (H - 2 * m);
    let o = "";
    const px = passoBom((xmax - xmin) / 8), py = passoBom((ymax - ymin) / 6);
    for (let x = Math.ceil(xmin / px) * px; x <= xmax + 1e-9; x += px) o += `<line x1="${r1(X(x))}" y1="${m}" x2="${r1(X(x))}" y2="${H - m}" class="v-grade"/>` + (Math.abs(x) > 1e-9 ? txt(X(x), Math.min(H - m, Math.max(m, Y(0))) + 14, num(x), { c: "v-num", s: 10 }) : "");
    for (let y = Math.ceil(ymin / py) * py; y <= ymax + 1e-9; y += py) o += `<line x1="${m}" y1="${r1(Y(y))}" x2="${W - m}" y2="${r1(Y(y))}" class="v-grade"/>` + (Math.abs(y) > 1e-9 ? txt(Math.min(W - m, Math.max(m, X(0))) - 4, Y(y) + 4, num(y), { a: "end", c: "v-num", s: 10 }) : "");
    if (ymin <= 0 && ymax >= 0) o += `<line x1="${m}" y1="${r1(Y(0))}" x2="${W - m}" y2="${r1(Y(0))}" class="v-eixo"/>`;
    if (xmin <= 0 && xmax >= 0) o += `<line x1="${r1(X(0))}" y1="${m}" x2="${r1(X(0))}" y2="${H - m}" class="v-eixo"/>`;
    amostras.forEach((l, k) => {
      let d = "", novo = true;
      for (const [x, y] of l) { if (!Number.isFinite(y) || y < ymin - (ymax - ymin) || y > ymax + (ymax - ymin)) { novo = true; continue; } d += (novo ? "M" : "L") + r1(X(x)) + " " + r1(Y(Math.max(ymin - 5, Math.min(ymax + 5, y)))); novo = false; }
      o += `<path d="${d}" class="v-curva ${cls(fns[k].cor || (k ? "b" : "a"))}" clip-path="url(#vclip)"/>`;
    });
    for (const p of s.pts || []) o += `<circle cx="${r1(X(p.x))}" cy="${r1(Y(p.y))}" r="5" class="v-pt ${cls(p.cor)}"/>` + (p.rot ? txt(X(p.x) + 8, Y(p.y) - 8, p.rot, { a: "start", c: "v-rot " + cls(p.cor), s: 12 }) : "");
    return svg(W, H, `<defs><clipPath id="vclip"><rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}"/></clipPath></defs>` + o, "gráfico");
  }

  /* ---------- gráfico de colunas (dados) ---------- */
  function desenhaColunas(s) {
    const W = 320, H = 190, m = 24, n = s.val.length, max = Math.max(...s.val, 0) || 1, bw = (W - 2 * m) / n;
    let o = `<line x1="${m}" y1="${H - m}" x2="${W - m}" y2="${H - m}" class="v-eixo"/>`;
    s.val.forEach((v, i) => {
      const h = v / max * (H - 2 * m - 14), x = m + i * bw + bw * 0.18;
      o += `<rect x="${r1(x)}" y="${r1(H - m - h)}" width="${r1(bw * 0.64)}" height="${r1(h)}" rx="3" class="v-cheio ${cls(s.foco === i ? "b" : "a")}"/>`;
      o += txt(x + bw * 0.32, H - m - h - 5, num(v), { c: "v-num", s: 11 }) + txt(x + bw * 0.32, H - m + 15, s.rot[i], { c: "v-num", s: 11 });
    });
    if (s.linha != null) { const y = H - m - s.linha / max * (H - 2 * m - 14); o += `<line x1="${m}" y1="${r1(y)}" x2="${W - m}" y2="${r1(y)}" class="v-trac"/>` + txt(W - m, y - 5, (s.linhaRot || "média") + " " + num(s.linha), { a: "end", c: "v-rot v-b", s: 11 }); }
    return svg(W, H, o, "gráfico de colunas");
  }

  /* ---------- grade de 100 (porcentagem) ---------- */
  function desenhaPorcento(s) {
    const p = Math.max(0, Math.min(100, Math.round(s.p))), c = 15, g = 2, x0 = 160 - (10 * (c + g)) / 2;
    let o = "";
    for (let i = 0; i < 100; i++) o += `<rect x="${r1(x0 + (i % 10) * (c + g))}" y="${4 + Math.floor(i / 10) * (c + g)}" width="${c}" height="${c}" rx="2" class="${i < p ? "v-cheio v-a" : "v-vazio"}"/>`;
    return svg(320, 176, o, p + " por cento");
  }

  /* ---------- figuras de geometria ---------- */
  function desenhaRet(s) {
    const W = 320, k = Math.min(220 / s.w, 120 / s.h), w = s.w * k, h = s.h * k, x = (W - w) / 2, y = 14;
    return svg(W, h + 44, `<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="${r1(h)}" class="v-fig"/>` + txt(x + w / 2, y + h + 20, s.rw || num(s.w), { c: "v-rot v-a" }) + txt(x - 8, y + h / 2 + 5, s.rh || num(s.h), { a: "end", c: "v-rot v-b" }) + (s.dentro ? txt(x + w / 2, y + h / 2 + 5, s.dentro, { c: "v-rot" }) : ""), "retângulo");
  }
  function desenhaTri(s) {
    const a = s.a || 3, b = s.b || 4, k = Math.min(200 / b, 130 / a), x0 = 70, y0 = 20 + a * k, X1 = x0 + b * k, Y1 = 20;
    let o = `<path d="M${x0} ${r1(y0)} L${r1(X1)} ${r1(y0)} L${x0} ${Y1} Z" class="v-fig"/><path d="M${x0} ${r1(y0 - 12)} h12 v12" class="v-eixo"/>`;
    o += txt(x0 - 8, (y0 + Y1) / 2 + 5, s.ra || num(a), { a: "end", c: "v-rot v-a" }) + txt((x0 + X1) / 2, y0 + 20, s.rb || num(b), { c: "v-rot v-b" }) + txt((x0 + X1) / 2 + 12, (y0 + Y1) / 2 - 4, s.rc || "?", { a: "start", c: "v-rot" });
    if (s.ang) o += txt(X1 - 34, y0 - 6, s.ang, { c: "v-rot v-c", s: 12 });
    return svg(320, y0 + 30, o, "triângulo retângulo");
  }
  function desenhaCirc(s) {
    const o = `<circle cx="160" cy="80" r="62" class="v-fig"/><line x1="160" y1="80" x2="222" y2="80" class="v-salto v-a"/><circle cx="160" cy="80" r="3" class="v-pt v-a"/>` + txt(191, 72, s.rr || "r", { c: "v-rot v-a" }) + (s.dentro ? txt(160, 112, s.dentro, { c: "v-rot" }) : "");
    return svg(320, 160, o, "círculo");
  }
  function desenhaCaixa(s) {
    const a = 120, b = 70, c = 50, x = 80, y = 60, dx = 40, dy = -30;
    const o = `<path d="M${x} ${y} h${a} v${b} h${-a}Z" class="v-fig"/><path d="M${x} ${y} l${dx} ${dy} h${a} l${-dx} ${-dy}" class="v-fig"/><path d="M${x + a} ${y} l${dx} ${dy} v${b} l${-dx} ${-dy}" class="v-fig"/>` +
      txt(x + a / 2, y + b + 18, s.ra || "a", { c: "v-rot v-a" }) + txt(x - 8, y + b / 2 + 5, s.rb || "b", { a: "end", c: "v-rot v-b" }) + txt(x + a + dx / 2 + 14, y + b + dy / 2 + 10, s.rc || "c", { a: "start", c: "v-rot" });
    return svg(320, y + b + 30, o, "bloco retangular");
  }

  /* ---------- montagem ---------- */
  const DESENHO = {
    reta: s => svg(320, altReta(s), reta(s), "reta numérica"), mmc: desenhaMmc, barras: desenhaBarras, pizza: desenhaPizza, conjuntos: desenhaConjuntos,
    tabela: desenhaTabela, fatoracao: desenhaFatoracao, conta: desenhaConta, venn: desenhaVenn, grafico: desenhaGrafico, colunas: desenhaColunas,
    porcento: desenhaPorcento, ret: desenhaRet, tri: desenhaTri, circ: desenhaCirc, caixa: desenhaCaixa
  };
  /* frase que acompanha o desenho (muda junto com os controles) */
  function legenda(s) {
    if (s.leg) return s.leg;
    if (s.t === "mmc") { const M = mmc(s.a, s.b); return `${M / s.a} saltos de ${s.a} e ${M / s.b} saltos de ${s.b} se encontram em ${M}: MMC(${s.a}, ${s.b}) = ${M}.`; }
    if (s.t === "pizza") return `${s.n} de ${s.d} partes pintadas: ${s.n}/${s.d} = ${num(s.n / s.d, 3)} = ${num(100 * s.n / s.d, 1)}%.`;
    if (s.t === "porcento") return `${Math.round(s.p)} quadradinhos de 100: ${Math.round(s.p)}% = ${Math.round(s.p)}/100 = ${num(s.p / 100)}.`;
    if (s.t === "grafico" && s.tipo === "afim") return `f(x) = ${num(s.a)}x ${s.b < 0 ? "−" : "+"} ${num(Math.abs(s.b))}. ${s.a > 0 ? "a > 0: cresce" : s.a < 0 ? "a < 0: decresce" : "a = 0: constante"}; corta o eixo y em ${num(s.b)}${s.a ? " e o eixo x em " + num(-s.b / s.a) : ""}.`;
    if (s.t === "grafico" && s.tipo === "quad") { const d = s.b * s.b - 4 * s.a * s.c, xv = -s.b / (2 * s.a); return `f(x) = ${num(s.a)}x² ${s.b < 0 ? "−" : "+"} ${num(Math.abs(s.b))}x ${s.c < 0 ? "−" : "+"} ${num(Math.abs(s.c))}. ${s.a > 0 ? "a > 0: boca para cima" : "a < 0: boca para baixo"}. Δ = ${num(d)}: ${d > 0 ? "duas raízes" : d === 0 ? "uma raiz" : "nenhuma raiz real"}. Vértice em x = ${num(xv)}.`; }
    if (s.t === "grafico" && s.tipo === "exp") return `f(x) = ${num(s.a)} · ${num(s.b)}ˣ. ${s.b > 1 ? "Base maior que 1: cresce cada vez mais rápido" : "Base entre 0 e 1: decresce"}.`;
    if (s.t === "barras" && s.fr && s.fr.length === 2 && s.cmp) { const [a, b] = s.fr, x = a[0] / a[1], y = b[0] / b[1]; return Math.abs(x - y) < 1e-9 ? `${a[0]}/${a[1]} e ${b[0]}/${b[1]} pintam o mesmo tamanho: são frações equivalentes.` : `${x > y ? a[0] + "/" + a[1] : b[0] + "/" + b[1]} pinta mais: é a maior.`; }
    if (s.t === "tri" && s.pit) return `a² + b² = c²: ${s.a}² + ${s.b}² = ${s.a * s.a + s.b * s.b}, então c = √${s.a * s.a + s.b * s.b} = ${num(Math.sqrt(s.a * s.a + s.b * s.b))}.`;
    if (s.t === "reta" && s.soma) return `Começa em ${num(s.soma[0])} e anda ${num(Math.abs(s.soma[1]))} para a ${s.soma[1] < 0 ? "esquerda" : "direita"}: ${num(s.soma[0])} ${s.soma[1] < 0 ? "−" : "+"} ${num(Math.abs(s.soma[1]))} = ${num(s.soma[0] + s.soma[1])}.`;
    return "";
  }
  /* explorador "soma na reta": recalcula pontos e salto a partir de soma: [início, quanto anda] */
  function prepara(s) {
    if (s.t === "reta" && s.soma) {
      const [a, b] = s.soma, f = a + b, lo = Math.min(a, f, 0) - 1, hi = Math.max(a, f, 0) + 1;
      return Object.assign({}, s, { min: lo, max: hi, passo: hi - lo > 16 ? 2 : 1, saltos: [{ de: a, passo: b, n: 1, cor: b < 0 ? "bad" : "b", rot: (b < 0 ? "−" : "+") + num(Math.abs(b)) }], pts: [{ x: a, cor: "a", rot: "início" }, { x: f, cor: b < 0 ? "bad" : "b", rot: num(f), cima: false }] });
    }
    if (s.t === "tri" && s.pit) return Object.assign({}, s, { ra: String(s.a), rb: String(s.b), rc: "c = " + num(Math.sqrt(s.a * s.a + s.b * s.b)) });
    if (s.t === "barras" && s.cmp && s.n1 != null) return Object.assign({}, s, { fr: [[s.n1, s.d1], [s.n2, s.d2]] });
    if (s.t === "pizza" && s.n > s.d) return Object.assign({}, s, { n: s.d });
    return s;
  }
  /* só o desenho */
  function desenho(s) { const p = prepara(s), f = DESENHO[p.t]; return f ? f(p) : ""; }
  /* desenho + legenda + controles deslizantes (ctl: [{k, min, max, passo, rot}]); o app liga os controles a atualizar() */
  function html(s) {
    if (!s || !DESENHO[s.t]) return "";
    const p = prepara(s), leg = legenda(p);
    const ctl = (s.ctl || []).map(c => { const v = c.k.split(".").reduce((o, k) => o[k], s); return `<label class="vis-ctl"><span>${esc(c.rot || c.k)}</span><b>${esc(num(v))}</b><input type="range" min="${c.min}" max="${c.max}" step="${c.passo || 1}" value="${v}" data-k="${esc(c.k)}"></label>`; }).join("");
    return `<div class="vis${s.ctl ? " vis-int" : ""}" data-vis="${esc(JSON.stringify(s))}">${s.tit ? `<p class="vis-tit">${texto(s.tit)}</p>` : ""}<div class="vis-d">${desenho(s)}</div>${leg ? `<p class="vis-leg">${texto(leg)}</p>` : ""}${ctl}</div>`;
  }
  /* aplica o valor de um controle à descrição (mantém regras: MMC até 12, pizza com n ≤ d) */
  function atualizar(s, k, v) {
    const o = JSON.parse(JSON.stringify(s)), ks = k.split("."), ult = ks.pop();
    ks.reduce((x, y) => x[y], o)[ult] = +v;
    if (o.t === "grafico" && o.tipo === "quad" && o.a === 0) o.a = ult === "a" && +v === 0 ? 0.5 : o.a;
    if (o.t === "grafico" && (o.tipo === "exp" || o.tipo === "log") && o.b === 1) o.b = 1.5;
    return o;
  }

  /* ---------- exploradores do "Aprender", por gerador ---------- */
  const EXPLORA = {
    nClassif: { t: "conjuntos", x: "−3", em: "Z", leg: "Cada conjunto mora dentro do maior: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ. Os irracionais ficam dentro de ℝ, mas fora de ℚ." },
    nRacIrr: { t: "conjuntos", x: "√2", em: "I", leg: "√2 = 1,41421356… nunca repete um bloco: mora nos irracionais, fora de ℚ." },
    nReta: { t: "reta", tit: "Mexa e veja onde cai", soma: [-3, 5], ctl: [{ k: "soma.0", min: -8, max: 8, rot: "começa em" }, { k: "soma.1", min: -8, max: 8, rot: "anda" }] },
    nSinais: { t: "reta", tit: "Somar negativo é andar para a esquerda", soma: [2, -5], ctl: [{ k: "soma.0", min: -9, max: 9, rot: "começa em" }, { k: "soma.1", min: -9, max: 9, rot: "soma" }] },
    nFracDec: { t: "pizza", tit: "Fração é divisão", n: 3, d: 8, ctl: [{ k: "n", min: 0, max: 12, rot: "partes pintadas" }, { k: "d", min: 1, max: 12, rot: "partes no total" }] },
    mmc: { t: "mmc", tit: "Saltos que se encontram", a: 4, b: 6, ctl: [{ k: "a", min: 2, max: 12, rot: "A" }, { k: "b", min: 2, max: 12, rot: "B" }] },
    probMmcMdc: { t: "mmc", tit: "Dois ônibus, quando passam juntos?", a: 10, b: 15, ctl: [{ k: "a", min: 2, max: 20, rot: "ônibus A (min)" }, { k: "b", min: 2, max: 20, rot: "ônibus B (min)" }] },
    fatorar: { t: "fatoracao", n: 360 },
    mdc: { t: "fatoracao", ns: [24, 36], mdc: true },
    fSoma: { t: "barras", tit: "Compare as duas frações", cmp: true, n1: 2, d1: 3, n2: 3, d2: 4, ctl: [{ k: "n1", min: 0, max: 12, rot: "1ª: numerador" }, { k: "d1", min: 1, max: 12, rot: "1ª: denominador" }, { k: "n2", min: 0, max: 12, rot: "2ª: numerador" }, { k: "d2", min: 1, max: 12, rot: "2ª: denominador" }] },
    fSimplif: { t: "barras", tit: "Frações equivalentes pintam o mesmo tamanho", cmp: true, n1: 6, d1: 8, n2: 3, d2: 4, ctl: [{ k: "n1", min: 0, max: 12, rot: "1ª: numerador" }, { k: "d1", min: 1, max: 12, rot: "1ª: denominador" }, { k: "n2", min: 0, max: 12, rot: "2ª: numerador" }, { k: "d2", min: 1, max: 12, rot: "2ª: denominador" }] },
    fDeQtd: { t: "pizza", tit: "Parte de um todo", n: 3, d: 4, ctl: [{ k: "n", min: 0, max: 12, rot: "partes" }, { k: "d", min: 1, max: 12, rot: "total" }] },
    pcValor: { t: "porcento", tit: "Porcentagem é “de cada 100”", p: 35, ctl: [{ k: "p", min: 0, max: 100, rot: "%" }] },
    fnAfimLei: { t: "grafico", tit: "Mexa em a e b", tipo: "afim", a: 2, b: -1, ctl: [{ k: "a", min: -4, max: 4, passo: 0.5, rot: "a (inclinação)" }, { k: "b", min: -5, max: 5, passo: 0.5, rot: "b (onde corta o y)" }] },
    fnVertice: { t: "grafico", tit: "Mexa em a, b e c", tipo: "quad", a: 1, b: -2, c: -3, ctl: [{ k: "a", min: -3, max: 3, passo: 0.5, rot: "a" }, { k: "b", min: -6, max: 6, passo: 0.5, rot: "b" }, { k: "c", min: -6, max: 6, passo: 0.5, rot: "c" }] },
    fnExpo: { t: "grafico", tit: "Crescimento exponencial", tipo: "exp", a: 1, b: 2, xmin: -3, xmax: 4, ctl: [{ k: "a", min: 0.5, max: 4, passo: 0.5, rot: "valor inicial" }, { k: "b", min: 0.25, max: 3, passo: 0.25, rot: "base" }] },
    fnCoef: { t: "grafico", tit: "Mexa em a e b", tipo: "afim", a: -1, b: 3, ctl: [{ k: "a", min: -4, max: 4, passo: 0.5, rot: "a (inclinação)" }, { k: "b", min: -5, max: 5, passo: 0.5, rot: "b (onde corta o y)" }] },
    q2Delta: { t: "grafico", tit: "Δ decide quantas vezes a parábola toca o eixo x", tipo: "quad", a: 1, b: 0, c: -4, ctl: [{ k: "a", min: -3, max: 3, passo: 0.5, rot: "a" }, { k: "b", min: -6, max: 6, passo: 0.5, rot: "b" }, { k: "c", min: -6, max: 6, passo: 0.5, rot: "c" }] },
    trPitag: { t: "tri", tit: "Teorema de Pitágoras", pit: true, a: 3, b: 4, ctl: [{ k: "a", min: 1, max: 12, rot: "cateto a" }, { k: "b", min: 1, max: 12, rot: "cateto b" }] }
  };

  const api = { esc, num, texto, desenho, html, legenda, atualizar, prepara, EXPLORA, DESENHO, mmc, fatores };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Visual = api;
})(typeof window !== "undefined" ? window : this);
