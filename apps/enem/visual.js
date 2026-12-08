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
    /* de/ate: trecho da função (gráficos por partes, como s × t com parada) */
    const amostras = fns.map(f => { const g = FUN[f.tipo](f), l = []; for (let i = 0; i <= 120; i++) { const x = xmin + (xmax - xmin) * i / 120; l.push([x, (f.de != null && x < f.de - 1e-9) || (f.ate != null && x > f.ate + 1e-9) ? NaN : g(x)]); } return l; });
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
    /* nomes dos eixos (t, s, v…) para gráficos de Física */
    const y0 = Math.min(H - m, Math.max(m, Y(0))), x0 = Math.min(W - m, Math.max(m, X(0)));
    if (s.ex) o += txt(W - m, y0 - 6, s.ex, { a: "end", c: "v-rot", s: 12 });
    if (s.ey) o += txt(x0 + 6, m + 10, s.ey, { a: "start", c: "v-rot", s: 12 });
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
  /* ângulos: complementares, suplementares, opostos pelo vértice, paralelas cortadas por transversal e polígono regular */
  function desenhaAngulo(s) {
    const P = (cx, cy, r, g) => [cx + r * Math.cos(g * Math.PI / 180), cy - r * Math.sin(g * Math.PI / 180)];
    const raio = (cx, cy, r, g, c) => { const [x, y] = P(cx, cy, r, g); return `<line x1="${cx}" y1="${cy}" x2="${r1(x)}" y2="${r1(y)}" class="${c || "v-fig"}"/>`; };
    const arco = (cx, cy, r, g1, g2, cor, rot, rr) => { const [x1, y1] = P(cx, cy, r, g1), [x2, y2] = P(cx, cy, r, g2), [tx, ty] = P(cx, cy, rr || r + 16, (g1 + g2) / 2);
      return `<path d="M${r1(x1)} ${r1(y1)} A${r} ${r} 0 ${g2 - g1 > 180 ? 1 : 0} 0 ${r1(x2)} ${r1(y2)}" class="v-salto ${cls(cor)}"/>` + (rot ? txt(tx, ty + 5, rot, { c: "v-rot " + cls(cor), s: 13 }) : ""); };
    const a = s.a || 50; let o = "", H = 160;
    if (s.tipo === "comp") { const cx = 110, cy = 140; o = raio(cx, cy, 120, 0) + raio(cx, cy, 120, 90) + raio(cx, cy, 120, a) + `<path d="M${cx} ${cy - 12} h12 v12" class="v-eixo"/>` + arco(cx, cy, 44, 0, a, "a", s.ra, 64) + arco(cx, cy, 58, a, 90, "b", s.rb, 80); }
    else if (s.tipo === "sup") { const cx = 160, cy = 120; H = 140; o = raio(cx, cy, 140, 0) + raio(cx, cy, 140, 180) + raio(cx, cy, 110, a) + arco(cx, cy, 36, 0, a, "a", s.ra, 58) + arco(cx, cy, 48, a, 180, "b", s.rb, 70); }
    else if (s.tipo === "opv") { const cx = 160, cy = 80; o = raio(cx, cy, 140, 0) + raio(cx, cy, 140, 180) + raio(cx, cy, 100, a) + raio(cx, cy, 100, a + 180) + arco(cx, cy, 34, 0, a, "a", s.ra, 56) + arco(cx, cy, 34, 180, 180 + a, "a", s.rb, 56) + arco(cx, cy, 26, a, 180, "c", s.rc, 48); }
    else if (s.tipo === "paralelas") { const t = a, yA = 50, yB = 120, cx = 160, cy = 85, xA = cx + (cy - yA) / Math.tan(t * Math.PI / 180), xB = cx - (yB - cy) / Math.tan(t * Math.PI / 180), [ux, uy] = P(0, 0, 1, t);
      o = `<line x1="16" y1="${yA}" x2="304" y2="${yA}" class="v-fig"/><line x1="16" y1="${yB}" x2="304" y2="${yB}" class="v-fig"/><line x1="${r1(xA + ux * 40)}" y1="${r1(yA + uy * 40)}" x2="${r1(xB - ux * 40)}" y2="${r1(yB - uy * 40)}" class="v-fig"/>`;
      const faixa = [[0, t], [t, 180], [180, 180 + t], [180 + t, 360]];
      for (const m of s.marcas || []) { const [cx2, cy2] = m.pos <= 4 ? [xA, yA] : [xB, yB], [g1, g2] = faixa[(m.pos - 1) % 4]; o += arco(r1(cx2), cy2, 16, g1, g2, m.cor || "a", m.rot, 32); }
      H = 170; }
    else if (s.tipo === "poligono") { const n = s.n || 6, cx = 160, cy = 88, R = 66, vs = Array.from({ length: n }, (_, i) => P(cx, cy, R, 90 + 360 * i / n - 180 / n));
      o = `<path d="M${vs.map(v => r1(v[0]) + " " + r1(v[1])).join(" L")} Z" class="v-fig"/>`;
      const v0 = vs[0], g1 = Math.atan2(-(vs[n - 1][1] - v0[1]), vs[n - 1][0] - v0[0]) * 180 / Math.PI, g2 = Math.atan2(-(vs[1][1] - v0[1]), vs[1][0] - v0[0]) * 180 / Math.PI;
      let A1 = Math.min(g1, g2), A2 = Math.max(g1, g2); if (A2 - A1 > 180) [A1, A2] = [A2, A1 + 360];
      o += arco(r1(v0[0]), r1(v0[1]), 16, A1, A2, "a", s.ra, 34) + (s.dentro ? txt(cx, cy + 5, s.dentro, { c: "v-rot v-c", s: 12 }) : ""); H = 176; }
    return svg(320, H, o, "ângulos");
  }
  /* triângulo qualquer: ângulos da base A (esquerda) e B (direita) em graus; rótulos dos vértices (ra, rb, rc = topo), dos lados (la = base, lb = esquerdo, lc = direito);
     par: segmento paralelo à base (fração da altura a partir do topo, com rótulo rp); alt: mostra a altura */
  function desenhaTriG(s) {
    const A = s.A || 60, B = s.B || 60, W = 230, x0 = 45, tA = Math.tan(A * Math.PI / 180), tB = Math.tan(B * Math.PI / 180);
    let xT = W * tB / (tA + tB), hT = xT * tA; const k = Math.min(1, 140 / hT); const w = W * k; xT *= k; hT *= k;
    const y0 = 28 + hT, P0 = [x0, y0], P1 = [x0 + w, y0], PT = [x0 + xT, y0 - hT];
    let o = `<path d="M${r1(P0[0])} ${r1(P0[1])} L${r1(P1[0])} ${r1(P1[1])} L${r1(PT[0])} ${r1(PT[1])} Z" class="v-fig"/>`;
    const arco = (c, g1, g2, rot, cor) => { const R = 20, Q = g => [c[0] + R * Math.cos(g * Math.PI / 180), c[1] - R * Math.sin(g * Math.PI / 180)], [a1, b1] = Q(g1), [a2, b2] = Q(g2), m = (g1 + g2) / 2, T = [c[0] + 36 * Math.cos(m * Math.PI / 180), c[1] - 36 * Math.sin(m * Math.PI / 180)];
      return `<path d="M${r1(a1)} ${r1(b1)} A${R} ${R} 0 0 0 ${r1(a2)} ${r1(b2)}" class="v-salto ${cls(cor)}"/>` + (rot ? txt(T[0], T[1] + 5, rot, { c: "v-rot " + cls(cor), s: 13 }) : ""); };
    if (s.ra) o += arco(P0, 0, A, s.ra, "a");
    if (s.rb) o += arco(P1, 180 - B, 180, s.rb, "b");
    if (s.rc) o += arco(PT, 180 + A, 360 - B, s.rc, "c");
    if (s.ext) o += `<line x1="${r1(P1[0])}" y1="${r1(y0)}" x2="${r1(P1[0] + 46)}" y2="${r1(y0)}" class="v-eixo"/>` + arco(P1, 0, 180 - B, s.ext, "bad");
    if (s.alt) o += `<line x1="${r1(PT[0])}" y1="${r1(PT[1])}" x2="${r1(PT[0])}" y2="${r1(y0)}" class="v-eixo"/>`;
    if (s.par) { const f = s.par, L = [PT[0] + (P0[0] - PT[0]) * f, PT[1] + (P0[1] - PT[1]) * f], R2 = [PT[0] + (P1[0] - PT[0]) * f, PT[1] + (P1[1] - PT[1]) * f];
      o += `<line x1="${r1(L[0])}" y1="${r1(L[1])}" x2="${r1(R2[0])}" y2="${r1(R2[1])}" class="v-salto v-b"/>` + (s.rp ? txt((L[0] + R2[0]) / 2, L[1] - 6, s.rp, { c: "v-rot v-b", s: 13 }) : "");
      if (s.lb1) o += txt((PT[0] + L[0]) / 2 - 8, (PT[1] + L[1]) / 2 + 4, s.lb1, { a: "end", c: "v-rot", s: 13 });
      if (s.lb2) o += txt((L[0] + P0[0]) / 2 - 8, (L[1] + P0[1]) / 2 + 4, s.lb2, { a: "end", c: "v-rot", s: 13 });
      if (s.lc1) o += txt((PT[0] + R2[0]) / 2 + 8, (PT[1] + R2[1]) / 2 + 4, s.lc1, { a: "start", c: "v-rot", s: 13 });
      if (s.lc2) o += txt((R2[0] + P1[0]) / 2 + 8, (R2[1] + P1[1]) / 2 + 4, s.lc2, { a: "start", c: "v-rot", s: 13 }); }
    if (s.la) o += txt((P0[0] + P1[0]) / 2, y0 + 20, s.la, { c: "v-rot v-a" });
    if (s.lb) o += txt((P0[0] + PT[0]) / 2 - 8, (P0[1] + PT[1]) / 2 + 4, s.lb, { a: "end", c: "v-rot" });
    if (s.lc) o += txt((P1[0] + PT[0]) / 2 + 8, (P1[1] + PT[1]) / 2 + 4, s.lc, { a: "start", c: "v-rot" });
    if (s.dentro) o += txt(PT[0], y0 - hT / 3 + 5, s.dentro, { c: "v-rot v-c", s: 12 });
    return svg(320, y0 + 30, o, "triângulo");
  }
  /* Teorema de Tales: retas paralelas (horizontais) cortadas por duas transversais; s1 = medidas na 1ª (definem o espaçamento), r1/r2 = rótulos em cada transversal */
  function desenhaTales(s) {
    const m = s.s1 || [2, 3], tot = m.reduce((a, b) => a + b, 0), H = 130, ys = [24]; m.forEach(v => ys.push(ys[ys.length - 1] + H * v / tot));
    const L = y => 70 + (y - 24) * 0.25, R = y => 230 + (y - 24) * 0.6;
    let o = ys.map(y => `<line x1="20" y1="${r1(y)}" x2="300" y2="${r1(y)}" class="v-fig"/>`).join("");
    o += `<line x1="${r1(L(14))}" y1="14" x2="${r1(L(ys.at(-1) + 12))}" y2="${r1(ys.at(-1) + 12)}" class="v-salto v-a"/><line x1="${r1(R(14))}" y1="14" x2="${r1(R(ys.at(-1) + 12))}" y2="${r1(ys.at(-1) + 12)}" class="v-salto v-b"/>`;
    for (let i = 0; i < m.length; i++) { const ym = (ys[i] + ys[i + 1]) / 2 + 5;
      o += txt(L(ym) - 8, ym, (s.r1 || m.map(String))[i], { a: "end", c: "v-rot v-a", s: 13 }) + txt(R(ym) + 8, ym, (s.r2 || [])[i] || "", { a: "start", c: "v-rot v-b", s: 13 }); }
    return svg(320, ys.at(-1) + 26, o, "retas paralelas cortadas por duas transversais");
  }
  /* figuras planas para área: forma = paral | trap | los | triang | L | casa | coroa; w, h (e b, c, d) dão a proporção; lw, lh, lb, lc, ld são rótulos */
  function desenhaFig(s) {
    const f = s.forma, W = 320; let o = "", H = 170;
    const caixa = (w, h, mw, mh) => { const k = Math.min(mw / w, mh / h); return [w * k, h * k, k]; };
    const pont = (x1, y1, x2, y2) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="v-eixo" stroke-dasharray="5 4"/>`;
    const poly = pts => `<path d="M${pts.map(p => r1(p[0]) + " " + r1(p[1])).join(" L")} Z" class="v-fig"/>`;
    if (f === "paral" || f === "triang" || f === "trap") {
      const top = f === "trap" ? (s.b || s.w * 0.6) : 0, [w, h, k] = caixa(s.w, s.h, 220, 120), x = (W - w) / 2 - (f === "paral" ? 20 : 0), y = 16, y2 = y + h, desl = f === "paral" ? 40 : 0;
      let pts; if (f === "paral") pts = [[x, y2], [x + w, y2], [x + w + desl, y], [x + desl, y]];
      else if (f === "triang") pts = [[x, y2], [x + w, y2], [x + w * 0.35, y]];
      else { const t = top * k, ox = (w - t) / 2; pts = [[x, y2], [x + w, y2], [x + ox + t, y], [x + ox, y]]; }
      const hx = f === "triang" ? x + w * 0.35 : f === "paral" ? x + desl + 6 : pts[3][0];
      o = poly(pts) + pont(hx, y, hx, y2) + `<path d="M${r1(hx)} ${r1(y2 - 10)} h10 v10" class="v-eixo"/>` + txt(x + w / 2, y2 + 20, s.lw || "", { c: "v-rot v-a" }) + txt(hx + 6, (y + y2) / 2 + 5, s.lh || "", { a: "start", c: "v-rot v-b" });
      if (f === "trap") o += txt((pts[2][0] + pts[3][0]) / 2, y - 4, s.lb || "", { c: "v-rot v-a" });
      H = y2 + 30; }
    else if (f === "los") { const [w, h] = caixa(s.w, s.h, 220, 130), cx = 160, cy = 16 + h / 2;
      o = poly([[cx - w / 2, cy], [cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2]]) + pont(cx - w / 2, cy, cx + w / 2, cy) + pont(cx, cy - h / 2, cx, cy + h / 2) + txt(cx + w / 4, cy - 6, s.lw || "", { c: "v-rot v-a" }) + txt(cx + 6, cy + h / 4 + 5, s.lh || "", { a: "start", c: "v-rot v-b" }); H = h + 32; }
    else if (f === "L") { const [w, h, k] = caixa(s.w, s.h, 220, 130), x = (W - w) / 2, y = 16, c = s.c * k, d = s.d * k;
      o = poly([[x, y], [x + w - c, y], [x + w - c, y + d], [x + w, y + d], [x + w, y + h], [x, y + h]]) + `<path d="M${r1(x + w - c)} ${y} h${r1(c)} v${r1(d)}" class="v-eixo" stroke-dasharray="5 4"/>` +
        txt(x + w / 2, y + h + 20, s.lw || "", { c: "v-rot v-a" }) + txt(x - 8, y + h / 2 + 5, s.lh || "", { a: "end", c: "v-rot v-b" }) + txt(x + w - c / 2, y - 4, s.lc || "", { c: "v-rot v-c", s: 12 }) + txt(x + w + 6, y + d / 2 + 5, s.ld || "", { a: "start", c: "v-rot v-c", s: 12 }); H = h + 44; }
    else if (f === "casa") { const [w, hh, k] = caixa(s.w, s.w + s.h, 200, 140), q = w, t = s.h * k, x = (W - q) / 2, y = 14;
      o = poly([[x, y + t], [x + q / 2, y], [x + q, y + t]]) + poly([[x, y + t], [x + q, y + t], [x + q, y + t + q], [x, y + t + q]]) + pont(x + q / 2, y, x + q / 2, y + t) +
        txt(x + q / 2, y + t + q + 20, s.lw || "", { c: "v-rot v-a" }) + txt(x + q / 2 + 6, y + t / 2 + 9, s.lh || "", { a: "start", c: "v-rot v-b", s: 13 }); H = t + q + 44; }
    else if (f === "coroa") { const R = 66, ri = R * (s.c || 1) / (s.w || 2), cx = 160, cy = 80;
      o = `<circle cx="${cx}" cy="${cy}" r="${R}" class="v-fig"/><circle cx="${cx}" cy="${cy}" r="${r1(ri)}" class="v-fig"/><line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" class="v-salto v-a"/><line x1="${cx}" y1="${cy}" x2="${r1(cx - ri * 0.7)}" y2="${r1(cy - ri * 0.7)}" class="v-salto v-b"/>` +
        txt(cx + R / 2 + 10, cy + 18, s.lw || "R", { c: "v-rot v-a" }) + txt(cx - ri * 0.35 + 8, cy - ri * 0.35 - 8, s.lc || "r", { a: "start", c: "v-rot v-b" }); H = 160; }
    return svg(W, H, o, "figura plana");
  }
  /* sólidos: tipo = cil | cone | piram | esfera | prisma (n lados da base); rr = rótulo do raio (ou da base), rh = rótulo da altura; nivel = fração cheia de água (cil/prisma) */
  function desenhaSolido(s) {
    const t = s.tipo, cx = 160; let o = "", H = 190;
    const pont = (x1, y1, x2, y2, c) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${c || "v-eixo"}" stroke-dasharray="5 4"/>`;
    const elip = (y, rx, ry, meia) => meia ? `<path d="M${cx - rx} ${y} A${rx} ${ry} 0 0 0 ${cx + rx} ${y}" class="v-fig"/><path d="M${cx - rx} ${y} A${rx} ${ry} 0 0 1 ${cx + rx} ${y}" class="v-eixo" stroke-dasharray="5 4" fill="none"/>` : `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}" class="v-fig"/>`;
    if (t === "cil") { const rx = 70, ry = 16, y1 = 40, y2 = 160; o = (s.nivel ? `<path d="M${cx - rx} ${r1(y2 - (y2 - y1) * s.nivel)} V${y2} A${rx} ${ry} 0 0 0 ${cx + rx} ${y2} V${r1(y2 - (y2 - y1) * s.nivel)} A${rx} ${ry} 0 0 1 ${cx - rx} ${r1(y2 - (y2 - y1) * s.nivel)}Z" class="v-cheio v-b" opacity="0.45"/>` : "") + elip(y1, rx, ry) + elip(y2, rx, ry, true) + `<line x1="${cx - rx}" y1="${y1}" x2="${cx - rx}" y2="${y2}" class="v-fig"/><line x1="${cx + rx}" y1="${y1}" x2="${cx + rx}" y2="${y2}" class="v-fig"/>` +
        `<line x1="${cx}" y1="${y1}" x2="${cx + rx}" y2="${y1}" class="v-salto v-a"/>` + txt(cx + rx / 2, y1 - 22, s.rr || "r", { c: "v-rot v-a" }) + pont(cx + rx + 14, y1, cx + rx + 14, y2) + txt(cx + rx + 20, (y1 + y2) / 2 + 5, s.rh || "h", { a: "start", c: "v-rot v-b" }); }
    else if (t === "cone") { const rx = 70, ry = 16, yt = 18, yb = 156; o = elip(yb, rx, ry, true) + `<path d="M${cx - rx} ${yb} L${cx} ${yt} L${cx + rx} ${yb}" class="v-fig"/>` + pont(cx, yt, cx, yb) + `<line x1="${cx}" y1="${yb}" x2="${cx + rx}" y2="${yb}" class="v-salto v-a"/>` +
        txt(cx + rx / 2, yb + 26, s.rr || "r", { c: "v-rot v-a" }) + txt(cx + 6, (yt + yb) / 2 + 5, s.rh || "h", { a: "start", c: "v-rot v-b" }) + (s.rg ? txt(cx + rx / 2 + 14, (yt + yb) / 2, s.rg, { a: "start", c: "v-rot" }) : ""); H = 192; }
    else if (t === "piram") { const A = [90, 150], B = [200, 150], C = [240, 112], D = [130, 112], T = [165, 20], M = [165, 131];
      o = `<path d="M${A} L${B} L${C} M${A} L${T} L${B} M${T} L${C}" class="v-fig"/>` + pont(A[0], A[1], D[0], D[1]) + pont(D[0], D[1], C[0], C[1]) + pont(D[0], D[1], T[0], T[1]) + pont(T[0], T[1], M[0], M[1]) +
        txt((A[0] + B[0]) / 2, 172, s.rr || "ℓ", { c: "v-rot v-a" }) + txt(M[0] + 6, 80, s.rh || "h", { a: "start", c: "v-rot v-b" }); H = 184; }
    else if (t === "esfera") { const R = 70, cy = 90; o = `<circle cx="${cx}" cy="${cy}" r="${R}" class="v-fig"/>` + `<path d="M${cx - R} ${cy} A${R} 18 0 0 0 ${cx + R} ${cy}" class="v-fig"/><path d="M${cx - R} ${cy} A${R} 18 0 0 1 ${cx + R} ${cy}" class="v-eixo" stroke-dasharray="5 4" fill="none"/>` +
        `<line x1="${cx}" y1="${cy}" x2="${cx + R}" y2="${cy}" class="v-salto v-a"/>` + txt(cx + R / 2, cy - 8, s.rr || "r", { c: "v-rot v-a" }); H = 176; }
    else { const n = s.n || 6, R = 72, ry = 0.28, y1 = 40, y2 = 150, P = (i, y) => [cx + R * Math.cos(2 * Math.PI * i / n + 0.3), y + R * ry * Math.sin(2 * Math.PI * i / n + 0.3)];
      o = `<path d="M${Array.from({ length: n }, (_, i) => P(i, y1).map(r1).join(" ")).join(" L")} Z" class="v-fig"/>` + Array.from({ length: n }, (_, i) => { const [x, y] = P(i, y2), [xa, ya] = P(i, y1), [xb, yb] = P((i + 1) % n, y2), vis = Math.sin(2 * Math.PI * i / n + 0.3) > -0.05 || Math.sin(2 * Math.PI * (i + 1) / n + 0.3) > -0.05;
        return `<line x1="${r1(xa)}" y1="${r1(ya)}" x2="${r1(x)}" y2="${r1(y)}" class="${Math.sin(2 * Math.PI * i / n + 0.3) > -0.05 ? "v-fig" : "v-eixo"}"${Math.sin(2 * Math.PI * i / n + 0.3) > -0.05 ? "" : ' stroke-dasharray="5 4"'}/><line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(xb)}" y2="${r1(yb)}" class="${vis ? "v-fig" : "v-eixo"}"${vis ? "" : ' stroke-dasharray="5 4"'}/>`; }).join("") +
        txt(cx, y1 + 5, s.rr || "", { c: "v-rot v-a", s: 13 }) + pont(cx + R + 14, y1, cx + R + 14, y2) + txt(cx + R + 20, (y1 + y2) / 2 + 5, s.rh || "h", { a: "start", c: "v-rot v-b" }); H = 186; }
    return svg(320, H, o, "sólido geométrico");
  }
  /* relógio de ponteiros: h, m (o ponteiro das horas anda com os minutos); arco = mostra o ângulo entre os ponteiros */
  function desenhaRelogio(s) {
    const cx = 160, cy = 88, R = 72, gm = (s.m || 0) * 6, gh = ((s.h || 0) % 12) * 30 + (s.m || 0) * 0.5, P = (g, rr) => [cx + rr * Math.sin(g * Math.PI / 180), cy - rr * Math.cos(g * Math.PI / 180)];
    let o = `<circle cx="${cx}" cy="${cy}" r="${R}" class="v-fig"/>`;
    for (let i = 1; i <= 12; i++) { const [x, y] = P(i * 30, R - 13); o += txt(x, y + 4, String(i), { c: "v-num", s: 11 }); }
    if (s.arco) { const a1 = Math.min(gh, gm), a2 = Math.max(gh, gm), big = a2 - a1 > 180, [x1, y1] = P(big ? a2 : a1, 26), [x2, y2] = P(big ? a1 + 360 : a2, 26); o += `<path d="M${r1(x1)} ${r1(y1)} A26 26 0 ${0} 1 ${r1(x2)} ${r1(y2)}" class="v-salto v-b"/>`; }
    const [hx, hy] = P(gh, 40), [mx, my] = P(gm, 58);
    o += `<line x1="${cx}" y1="${cy}" x2="${r1(hx)}" y2="${r1(hy)}" class="v-salto v-a" stroke-width="4"/><line x1="${cx}" y1="${cy}" x2="${r1(mx)}" y2="${r1(my)}" class="v-salto v-a"/><circle cx="${cx}" cy="${cy}" r="3" class="v-pt v-a"/>`;
    return svg(320, 176, o, "relógio");
  }
  /* ciclo trigonométrico: ângulo g (graus) a partir do eixo x, com rótulo */
  function desenhaCiclo(s) {
    const cx = 160, cy = 90, R = 70, g = s.g || 60, P = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy - rr * Math.sin(a * Math.PI / 180)], [px, py] = P(g, R), [ax, ay] = P(g, 22), [tx, ty] = P(Math.max(g / 2, 28), g < 50 ? 50 : 40);
    let o = `<line x1="${cx - R - 14}" y1="${cy}" x2="${cx + R + 14}" y2="${cy}" class="v-eixo"/><line x1="${cx}" y1="${cy - R - 10}" x2="${cx}" y2="${cy + R + 10}" class="v-eixo"/><circle cx="${cx}" cy="${cy}" r="${R}" class="v-fig" style="fill:none"/>`;
    o += `<line x1="${cx}" y1="${cy}" x2="${r1(px)}" y2="${r1(py)}" class="v-salto v-a"/><circle cx="${r1(px)}" cy="${r1(py)}" r="4" class="v-pt v-a"/>`;
    o += `<path d="M${cx + 22} ${cy} A22 22 0 ${g > 180 ? 1 : 0} 0 ${r1(ax)} ${r1(ay)}" class="v-salto v-b"/>` + txt(tx, ty + 5, s.rot || g + "°", { c: "v-rot v-b", s: 13 });
    return svg(320, 180, o, "ciclo trigonométrico");
  }
  /* princípio multiplicativo: casinhas com o número de opções de cada etapa; rot = nome de cada etapa; div = divide no fim (ex.: "÷ 3!") */
  function desenhaSlots(s) {
    const v = s.v || [3, 2], n = v.length, w = Math.min(64, 260 / n - 14), gap = 14, tot = n * w + (n - 1) * gap + (s.div ? 60 : 0), x0 = (320 - tot) / 2;
    let o = "";
    v.forEach((q, i) => { const x = x0 + i * (w + gap); o += `<rect x="${r1(x)}" y="22" width="${r1(w)}" height="44" rx="8" class="v-fig"/>` + txt(x + w / 2, 51, String(q), { c: "v-rot v-a", s: 17 }) + txt(x + w / 2, 84, (s.rot || [])[i] || "", { c: "v-num", s: 11 }) + (i < n - 1 ? txt(x + w + gap / 2, 50, "×", { c: "v-rot" }) : ""); });
    if (s.div) o += txt(x0 + n * (w + gap) + 18, 50, s.div, { a: "start", c: "v-rot v-b", s: 15 });
    if (s.tot != null) o += txt(160, 112, "= " + num(s.tot), { c: "v-rot v-b", s: 16 });
    return svg(320, s.tot != null ? 124 : 96, o, "princípio multiplicativo");
  }
  /* urna: bolas por cor [{n, cor (a|b|c|bad), rot}] */
  function desenhaUrna(s) {
    const g = s.bolas || [{ n: 3, cor: "a", rot: "azul" }], bolas = [].concat(...g.map(x => Array(x.n).fill(x.cor))), cols = 8, R = 9;
    let o = `<path d="M90 20 V150 Q90 160 100 160 H220 Q230 160 230 150 V20" class="v-eixo"/>`;
    bolas.forEach((c, i) => { const cx = 104 + (i % cols) * 16 + (Math.floor(i / cols) % 2) * 6, cy = 148 - Math.floor(i / cols) * 17; o += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${R - 1}" class="v-pt ${cls(c)}"${c === "c" ? ' style="fill:var(--mut2)"' : ""}/>`; });
    g.forEach((x, i) => { o += `<circle cx="246" cy="${34 + i * 22}" r="6" class="v-pt ${cls(x.cor)}"${x.cor === "c" ? ' style="fill:var(--mut2)"' : ""}/>` + txt(258, 39 + i * 22, `${x.n} ${x.rot || ""}`, { a: "start", c: "v-rot", s: 12 }); });
    return svg(320, 172, o, "urna com bolas");
  }
  /* dois dados: grade 6×6 com as casas favoráveis (marca: lista de [d1, d2]) */
  function desenhaDados(s) {
    const m = new Set((s.marca || []).map(([a, b]) => a + "," + b)), x0 = 76, y0 = 24, c = 30;
    let o = txt(x0 + 3 * c, 14, "2º dado", { c: "v-num", s: 11 }) + txt(x0 - 26, y0 + 3 * c + 4, "1º", { c: "v-num", s: 11 });
    for (let i = 1; i <= 6; i++) { o += txt(x0 + (i - 0.5) * c, y0 + 6 * c + 16, String(i), { c: "v-num", s: 11 }) + txt(x0 - 8, y0 + (i - 0.5) * c + 4, String(i), { a: "end", c: "v-num", s: 11 });
      for (let j = 1; j <= 6; j++) { const on = m.has(i + "," + j); o += `<rect x="${x0 + (j - 1) * c + 1}" y="${y0 + (i - 1) * c + 1}" width="${c - 2}" height="${c - 2}" rx="5" class="${on ? "v-cheio v-a" : "v-vazio"}"${on ? ' opacity="0.7"' : ""}/>` + (s.soma ? txt(x0 + (j - 0.5) * c, y0 + (i - 0.5) * c + 4, String(i + j), { c: on ? "v-rot" : "v-num", s: 11 }) : ""); } }
    return svg(320, y0 + 6 * c + 26, o, "resultados de dois dados");
  }
  function desenhaCaixa(s) {
    const a = 120, b = 70, c = 50, x = 80, y = 60, dx = 40, dy = -30;
    const o = `<path d="M${x} ${y} h${a} v${b} h${-a}Z" class="v-fig"/><path d="M${x} ${y} l${dx} ${dy} h${a} l${-dx} ${-dy}" class="v-fig"/><path d="M${x + a} ${y} l${dx} ${dy} v${b} l${-dx} ${-dy}" class="v-fig"/>` +
      txt(x + a / 2, y + b + 18, s.ra || "a", { c: "v-rot v-a" }) + txt(x - 8, y + b / 2 + 5, s.rb || "b", { a: "end", c: "v-rot v-b" }) + txt(x + a + dx / 2 + 14, y + b + dy / 2 + 10, s.rc || "c", { a: "start", c: "v-rot" });
    return svg(320, y + b + 30, o, "bloco retangular");
  }


  /* ================= Natureza (08/12/2026) ================= */
  /* quadro de Punnett: p1 × p2 (monoibridismo "Aa" ou diibridismo "AaBb"); dom = letras dominantes em maiúscula */
  const gametas = g => g.length === 2 ? [...new Set([g[0], g[1]])] : (() => { const a = [...new Set([g[0], g[1]])], b = [...new Set([g[2], g[3]])], o = []; a.forEach(x => b.forEach(y => o.push(x + y))); return o; })();
  const junta = (x, y) => { const l = (x + y).split(""), o = []; const pares = {}; l.forEach(c => (pares[c.toLowerCase()] ??= []).push(c)); Object.keys(pares).sort().forEach(k => o.push(pares[k].sort().join(""))); return o.join(""); };
  /* p1/p2 com letras (Aa, AaBb) ou gametas prontos ga/gb (IA, i, Xᴰ, Y); marca: lista de células a destacar
     (sem marca, destaca o recessivo); com gametas prontos a célula é a junção na ordem do gameta */
  const minus = a => a[0] === a[0].toLowerCase() ? 1 : 0;
  const celula = (s, g, h) => (s.ga ? [g, h].sort((a, b) => (a === "Y") - (b === "Y") || minus(a) - minus(b) || (a < b ? -1 : a > b ? 1 : 0)).join("") : junta(g, h));
  function desenhaPunnett(s) {
    const ga = s.ga || gametas(s.p1), gb = s.gb || gametas(s.p2), n = Math.max(ga.length, gb.length), cel = n > 2 ? 58 : 72, x0 = 160 - (cel * gb.length) / 2 + 20, y0 = 34;
    let o = txt(x0 + cel * gb.length / 2, 16, s.p2 + " (gametas)", { c: "v-rot v-b", s: 12 }) + txt(x0 - 30, y0 + cel * ga.length / 2, s.p1, { c: "v-rot v-a", s: 12 });
    gb.forEach((g, j) => (o += txt(x0 + j * cel + cel / 2, y0 - 4, g, { c: "v-rot v-b" })));
    ga.forEach((g, i) => {
      o += txt(x0 - 10, y0 + i * cel + cel / 2 + 5, g, { a: "end", c: "v-rot v-a" });
      gb.forEach((h, j) => { const f = celula(s, g, h), rec = s.marca ? s.marca.includes(f) : f === f.toLowerCase();
        o += `<rect x="${x0 + j * cel}" y="${y0 + i * cel}" width="${cel}" height="${cel}" class="${rec ? "v-cheio v-b" : "v-vazio"}" />` + txt(x0 + j * cel + cel / 2, y0 + i * cel + cel / 2 + 5, f, { s: n > 2 ? 12 : 16, c: rec ? "v-selo-t" : "" }); });
    });
    return svg(320, y0 + cel * ga.length + 8, o, "quadro de Punnett");
  }
  /* pirâmide de energia: níveis de baixo para cima */
  function desenhaPiramide(s) {
    const n = s.niveis.length, hh = 34, W = 300, o = [];
    /* trapézios com largura mínima, para o rótulo do topo caber dentro */
    const larg = i => i >= n ? 150 : W - i * (W - 190) / Math.max(1, n - 1);
    s.niveis.forEach((nv, i) => { const w = larg(i), w2 = larg(i + 1), y = 8 + (n - 1 - i) * hh, x = 160 - w / 2, x2 = 160 - w2 / 2;
      o.push(`<path d="M${r1(x)} ${y + hh} L${r1(x + w)} ${y + hh} L${r1(x2 + w2)} ${y} L${r1(x2)} ${y}Z" class="${s.foco === i ? "v-cheio v-b" : "v-fig"}"/>` + txt(160, y + hh / 2 + 5, nv.rot + (nv.v != null ? ": " + num(nv.v) + " " + (s.un || "") : ""), { s: 12, c: s.foco === i ? "v-selo-t" : "" })); });
    return svg(320, 16 + n * hh, o.join(""), "pirâmide de energia");
  }
  /* escala de pH com marcador */
  function desenhaPH(s) {
    const x = v => 16 + v / 14 * 288; let o = "";
    for (let i = 0; i < 14; i++) o += `<rect x="${r1(x(i))}" y="20" width="${r1(288 / 14)}" height="22" fill="hsl(${i * 19},62%,${i === 7 ? 62 : 52}%)"/>`;
    for (let i = 0; i <= 14; i += 1) o += txt(x(i), 58, String(i), { c: "v-num", s: 10 });
    o += txt(x(3.5), 74, "ácido", { c: "v-c", s: 11 }) + txt(x(7), 74, "neutro", { c: "v-c", s: 11 }) + txt(x(10.5), 74, "básico", { c: "v-c", s: 11 });
    for (const m of [].concat(s.marcas || (s.v != null ? [{ v: s.v, rot: s.rot }] : []))) o += `<path d="M${r1(x(m.v))} 44 l-6 -10 h12z" class="v-pt v-a" transform="rotate(180 ${r1(x(m.v))} 39)"/>` + txt(x(m.v), 14, (m.rot ? m.rot + " · " : "") + "pH " + num(m.v), { c: "v-rot v-a", s: 11 });
    return svg(320, 82, o, "escala de pH");
  }
  /* três termômetros alinhados: Celsius, Kelvin, Fahrenheit */
  function desenhaTermo(s) {
    const c = s.c, ys = v => 150 - (v + 40) / 160 * 120; let o = "";
    [["°C", c, -40, 120, x => x], ["K", c + 273, 233, 393, x => x - 273], ["°F", c * 1.8 + 32, -40, 248, x => (x - 32) / 1.8]].forEach(([u, v], i) => {
      const x = 60 + i * 100;
      o += `<rect x="${x - 7}" y="24" width="14" height="128" rx="7" class="v-vazio"/><circle cx="${x}" cy="160" r="12" class="v-cheio v-r" fill="var(--bad)"/><rect x="${x - 4}" y="${r1(ys(c))}" width="8" height="${r1(160 - ys(c))}" fill="var(--bad)"/>`;
      o += txt(x, 16, u, { c: "v-rot" }) + txt(x + 14, ys(c) + 4, num(v, 1), { a: "start", c: "v-rot v-a" });
      [[0, 273, 32], [100, 373, 212]].forEach(ref => o += txt(x - 12, ys(ref[0]) + 4, String(ref[i]), { a: "end", c: "v-c", s: 10 }) + `<line x1="${x - 9}" x2="${x + 9}" y1="${r1(ys(ref[0]))}" y2="${r1(ys(ref[0]))}" class="v-eixo"/>`);
    });
    return svg(320, 180, o, "termômetros");
  }
  /* átomo de Bohr simplificado (até Z = 20 desenha as camadas) */
  function desenhaAtomo(s) {
    const z = s.p, e = s.e != null ? s.e : z, cam = []; let resto = e; for (const cap of [2, 8, 8, 18]) { if (resto <= 0) break; cam.push(Math.min(cap, resto)); resto -= cap; }
    let o = `<circle cx="160" cy="95" r="22" class="v-cheio v-a"/>` + txt(160, 91, (s.sim || "") , { c: "v-selo-t", s: 13 }) + txt(160, 106, `${z}p ${s.n}n`, { c: "v-selo-t", s: 10 });
    cam.forEach((k, i) => { const R = 38 + i * 20; o += `<circle cx="160" cy="95" r="${R}" class="v-vazio"/>`; for (let j = 0; j < k; j++) { const a = -Math.PI / 2 + j * 2 * Math.PI / k; o += `<circle cx="${r1(160 + R * Math.cos(a))}" cy="${r1(95 + R * Math.sin(a))}" r="4" class="v-pt v-b"/>`; } });
    o += txt(300, 24, `prótons: ${z}`, { a: "end", c: "v-rot v-a", s: 11 }) + txt(300, 40, `nêutrons: ${s.n}`, { a: "end", c: "v-rot", s: 11 }) + txt(300, 56, `elétrons: ${e}`, { a: "end", c: "v-rot v-b", s: 11 }) + txt(20, 24, "A = p + n = " + (z + s.n), { a: "start", c: "v-rot", s: 11 });
    return svg(320, 190, o, "átomo");
  }
  /* circuito simples: bateria e resistores em série ou paralelo */
  function desenhaCircuito(s) {
    const rs = s.rs, res = (x, y, rot, vert) => vert ? `<rect x="${x - 8}" y="${y - 18}" width="16" height="36" rx="3" class="v-fig"/>` + txt(x + 14, y + 4, rot, { a: "start", c: "v-rot", s: 12 }) : `<rect x="${x - 20}" y="${y - 8}" width="40" height="16" rx="3" class="v-fig"/>` + txt(x, y - 14, rot, { c: "v-rot", s: 12 });
    let o = `<path d="M40 40 H280 V140 H40 Z" class="v-eixo"/><line x1="30" y1="84" x2="50" y2="84" class="v-salto v-a"/><line x1="34" y1="96" x2="46" y2="96" class="v-salto v-a"/><rect x="36" y="86" width="8" height="8" fill="var(--paper)"/>` + txt(58, 94, s.u ? s.u + " V" : "", { a: "start", c: "v-rot v-a", s: 12 });
    if (s.tipo === "paralelo") { const xs = rs.map((r, i) => 130 + i * (130 / Math.max(1, rs.length - 1 || 1))); rs.forEach((r, i) => { o += `<line x1="${xs[i]}" y1="40" x2="${xs[i]}" y2="140" class="v-eixo"/>` + res(xs[i], 90, num(r) + " Ω", true); }); }
    else rs.forEach((r, i) => (o += `<rect x="${r1(110 + i * (150 / rs.length)) - 22}" y="34" width="44" height="12" fill="var(--paper)"/>` + res(110 + i * (150 / rs.length), 40, num(r) + " Ω")));
    return svg(320, 160, o, "circuito");
  }
  /* olho: onde a imagem se forma e a lente que corrige */
  function desenhaOlho(s) {
    const foco = s.defeito === "miopia" ? 200 : s.defeito === "hipermetropia" ? 268 : 240;
    let o = `<ellipse cx="200" cy="80" rx="${s.defeito === "miopia" ? 52 : s.defeito === "hipermetropia" ? 34 : 42}" ry="44" class="v-fig"/><path d="M${s.defeito === "miopia" ? 252 : s.defeito === "hipermetropia" ? 234 : 242} 46 v68" class="v-salto v-b"/>` + txt(250, 136, "retina", { c: "v-b", s: 11 });
    for (const y of [56, 104]) o += `<path d="M20 ${y} H158 L${foco} 80" class="v-salto v-a" fill="none"/>`;
    o += `<circle cx="${foco}" cy="80" r="5" class="v-pt v-r"/>` + txt(foco, 70, "imagem", { c: "v-rot v-r", s: 11 });
    if (s.defeito && s.defeito !== "normal") o += `<path d="M110 40 q${s.defeito === "miopia" ? "10 40 0 80" : "-10 40 0 80"} M118 40 q${s.defeito === "miopia" ? "-10 40 0 80" : "10 40 0 80"}" class="v-salto v-b"/>` + txt(114, 30, s.defeito === "miopia" ? "lente divergente" : "lente convergente", { c: "v-rot v-b", s: 11 });
    return svg(320, 150, o, "olho");
  }
  /* onda: comprimento de onda e amplitude marcados */
  function desenhaOnda(s) {
    const n = s.n || 2, W = 280, A = 34, cy = 70; let d = "";
    for (let i = 0; i <= 200; i++) { const x = 20 + W * i / 200; d += (i ? "L" : "M") + r1(x) + " " + r1(cy - A * Math.sin(2 * Math.PI * n * i / 200)); }
    const lam = W / n;
    const o = `<line x1="20" y1="${cy}" x2="300" y2="${cy}" class="v-grade"/><path d="${d}" class="v-curva v-a"/>` +
      `<path d="M${r1(20 + lam / 4)} ${cy - A - 12} H${r1(20 + lam * 1.25)}" class="v-salto v-b"/>` + txt(20 + lam * 0.75, cy - A - 18, "λ" + (s.lam ? " = " + s.lam : ""), { c: "v-rot v-b", s: 12 }) +
      `<path d="M${r1(20 + lam / 4)} ${cy} V${cy - A}" class="v-salto v-r"/>` + txt(24 + lam / 4, cy - A / 2, "A" + (s.amp ? " = " + s.amp : ""), { a: "start", c: "v-rot v-r", s: 12 });
    return svg(320, 120, o, "onda");
  }
  /* forças num bloco: setas proporcionais e resultante */
  function desenhaForcas(s) {
    const max = Math.max(...s.fs.map(f => Math.abs(f.v))), k = 100 / max; let o = `<rect x="135" y="55" width="50" height="40" rx="4" class="v-fig"/>` + txt(160, 80, s.m || "", { c: "v-rot", s: 12 });
    s.fs.forEach((f, i) => { const dir = f.ang === 180 ? -1 : 1, x0 = dir > 0 ? 185 : 135, x1 = x0 + dir * f.v * k, y = 75 + (i - (s.fs.length - 1) / 2) * 10;
      o += `<line x1="${x0}" y1="${y}" x2="${r1(x1)}" y2="${y}" class="v-salto ${cls(f.cor || (dir > 0 ? "a" : "b"))}"/><path d="M${r1(x1)} ${y} l${-dir * 9} -5 v10z" class="v-ponta ${cls(f.cor || (dir > 0 ? "a" : "b"))}"/>` + txt(x1 + dir * 4, y - 8, f.rot || num(f.v) + " N", { a: dir > 0 ? "end" : "start", c: "v-rot " + cls(f.cor || (dir > 0 ? "a" : "b")), s: 12 }); });
    const R = s.fs.reduce((a, f) => a + (f.ang === 180 ? -f.v : f.v), 0);
    o += txt(160, 130, "resultante: " + num(Math.abs(R)) + " N" + (R ? (R > 0 ? " →" : " ←") : ""), { c: "v-rot v-a" });
    return svg(320, 145, o, "forças");
  }
  /* doação de sangue: setas de quem doa para quem */
  function desenhaDoacao(s) {
    const P = { O: [60, 70], A: [160, 24], B: [160, 116], AB: [260, 70] }, L = [["O", "A"], ["O", "B"], ["O", "AB"], ["A", "AB"], ["B", "AB"]];
    let o = "";
    L.forEach(([a, b]) => { const foco = s.foco && (s.foco === a || s.foco === b); const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      o += `<line x1="${r1(x1 + ux * 22)}" y1="${r1(y1 + uy * 22)}" x2="${r1(x2 - ux * 24)}" y2="${r1(y2 - uy * 24)}" class="v-salto ${foco ? "v-a" : "v-c"}" stroke="${foco ? "" : "var(--line)"}"/><circle cx="${r1(x2 - ux * 26)}" cy="${r1(y2 - uy * 26)}" r="3.5" class="v-pt ${foco ? "v-a" : "v-c"}"/>`; });
    for (const [k, [x, y]] of Object.entries(P)) o += `<circle cx="${x}" cy="${y}" r="20" class="${s.foco === k ? "v-selo" : "v-fig"}"/>` + txt(x, y + 5, k, { c: s.foco === k ? "v-selo-t" : "v-rot", s: 15 });
    o += txt(60, 108, "doa para todos", { c: "v-c", s: 10 }) + txt(260, 108, "recebe de todos", { c: "v-c", s: 10 });
    return svg(320, 145, o, "doação de sangue");
  }
  /* béquer: mistura homogênea (uma fase) ou heterogênea (camadas / grãos) */
  function desenhaFases(s) {
    let o = `<path d="M110 20 V140 Q110 150 120 150 H200 Q210 150 210 140 V20" class="v-eixo"/>`;
    const camadas = s.camadas || [{ rot: s.rot || "", h: 1 }];
    let y = 150; const tot = camadas.reduce((a, c) => a + c.h, 0);
    camadas.slice().reverse().forEach((c, i) => { const h = 110 * c.h / tot; y -= h; o += `<rect x="112" y="${r1(y)}" width="96" height="${r1(h)}" class="v-cheio ${i % 2 ? "v-b" : "v-a"}" opacity="${c.graos ? 0.35 : 0.55}"/>`; if (c.graos) for (let k = 0; k < 18; k++) o += `<circle cx="${118 + (k * 37) % 86}" cy="${r1(y + 6 + (k * 23) % Math.max(8, h - 10))}" r="3" class="v-pt v-c"/>`; o += txt(222, y + h / 2 + 4, c.rot, { a: "start", c: "v-rot", s: 12 }); });
    o += txt(160, 14, camadas.length > 1 ? camadas.length + " fases: heterogênea" : "1 fase: homogênea", { c: "v-rot v-a", s: 12 });
    return svg(320, 160, o, "mistura");
  }
  /* linha do tempo (História e afins) */
  function desenhaLinha(s) {
    const ev = s.ev, a0 = Math.min(...ev.map(e => e.a)), a1 = Math.max(...ev.map(e => e.a)), X = a => 30 + (a - a0) / ((a1 - a0) || 1) * 260; let o = `<line x1="20" y1="60" x2="300" y2="60" class="v-eixo"/>`;
    ev.forEach((e, i) => { const x = X(e.a), cima = i % 2 === 0; o += `<circle cx="${r1(x)}" cy="60" r="5" class="v-pt ${e.foco ? "v-b" : "v-a"}"/>` + txt(x, cima ? 44 : 82, String(e.a), { c: "v-rot " + (e.foco ? "v-b" : "v-a"), s: 12 }) + txt(x, cima ? 28 : 98, e.rot, { c: "", s: 11 }); });
    return svg(320, 110, o, "linha do tempo");
  }
  /* ---------- montagem ---------- */
  const DESENHO = {
    reta: s => svg(320, altReta(s), reta(s), "reta numérica"), mmc: desenhaMmc, barras: desenhaBarras, pizza: desenhaPizza, conjuntos: desenhaConjuntos,
    tabela: desenhaTabela, fatoracao: desenhaFatoracao, conta: desenhaConta, venn: desenhaVenn, grafico: desenhaGrafico, colunas: desenhaColunas,
    porcento: desenhaPorcento, ret: desenhaRet, tri: desenhaTri, circ: desenhaCirc, caixa: desenhaCaixa, angulo: desenhaAngulo, trig: desenhaTriG, tales: desenhaTales, fig: desenhaFig, solido: desenhaSolido, relogio: desenhaRelogio, ciclo: desenhaCiclo, slots: desenhaSlots, urna: desenhaUrna, dados: desenhaDados,
    punnett: desenhaPunnett, piramide: desenhaPiramide, ph: desenhaPH, termo: desenhaTermo, atomo: desenhaAtomo, circuito: desenhaCircuito,
    olho: desenhaOlho, onda: desenhaOnda, forcas: desenhaForcas, doacao: desenhaDoacao, fases: desenhaFases, linha: desenhaLinha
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
    if (s.t === "punnett") { const ga = s.ga || gametas(s.p1), gb = s.gb || gametas(s.p2), l = []; ga.forEach(g => gb.forEach(h => l.push(celula(s, g, h)))); const c = {}; l.forEach(x => (c[x] = (c[x] || 0) + 1)); return `${s.p1} × ${s.p2}: ` + Object.entries(c).map(([k, v]) => `${k} ${v}/${l.length}`).join(" · ") + "."; }
    if (s.t === "termo") return `${num(s.c, 1)} °C = ${num(s.c + 273, 1)} K = ${num(s.c * 1.8 + 32, 1)} °F.`;
    if (s.t === "ph" && s.v != null) return `pH ${num(s.v)}: ${s.v < 7 ? "ácido" : s.v > 7 ? "básico" : "neutro"}${s.v !== 7 ? `; [H⁺] ${Math.abs(7 - s.v) >= 1 ? num(Math.pow(10, Math.abs(7 - s.v)), 0) + " vezes " + (s.v < 7 ? "maior" : "menor") + " que na água pura" : ""}` : ""}.`;
    if (s.t === "onda" && s.f) return `v = λ · f.`;
    if (s.t === "circuito") { if (!s.rs.every(x => typeof x === "number")) return s.tipo === "paralelo" ? "Paralelo: a tensão é a mesma em cada ramo." : "Série: a corrente é a mesma em todos."; const req = s.tipo === "paralelo" ? 1 / s.rs.reduce((a, r) => a + 1 / r, 0) : s.rs.reduce((a, r) => a + r, 0); return `${s.tipo === "paralelo" ? "Paralelo: 1/Req = soma de 1/R; Req fica menor que o menor" : "Série: Req = soma"}. Req = ${num(req)} Ω${s.u ? `; i = U/Req = ${num(s.u / req)} A` : ""}.`; }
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
    if (s.t === "atomo") return Object.assign({}, s, { p: Math.round(s.p), n: Math.round(s.n) });
    if (s.t === "circuito" && s.r1 != null) return Object.assign({}, s, { rs: [s.r1, s.r2] });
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
    biMendel: { t: "punnett", tit: "Quadro de Punnett", p1: "Aa", p2: "Aa" },
    biSangue: { t: "doacao", foco: "O", leg: "As setas vão de quem doa para quem recebe. O doa para todos; AB recebe de todos." },
    biEnergia: { t: "piramide", tit: "Só 10% passa para o nível de cima", un: "kcal", niveis: [{ rot: "Produtores", v: 10000 }, { rot: "Consumidor 1º", v: 1000 }, { rot: "Consumidor 2º", v: 100 }, { rot: "Consumidor 3º", v: 10 }] },
    fiTemp: { t: "termo", tit: "As três escalas lado a lado", c: 25, ctl: [{ k: "c", min: -40, max: 120, rot: "temperatura em °C" }] },
    quPH: { t: "ph", marcas: [{ v: 2, rot: "limão" }, { v: 7, rot: "água" }, { v: 12, rot: "sabão" }], leg: "Abaixo de 7 é ácido; acima, básico. Cada unidade é 10 vezes: pH 3 é 10 vezes mais ácido que pH 4." },
    quAtomo: { t: "atomo", tit: "Prótons, nêutrons e elétrons", sim: "Na", p: 11, n: 12, ctl: [{ k: "p", min: 1, max: 20, rot: "prótons (Z)" }, { k: "n", min: 0, max: 22, rot: "nêutrons" }] },
    fiCircuito: { t: "circuito", tit: "Série ou paralelo?", tipo: "paralelo", r1: 6, r2: 3, u: 12, ctl: [{ k: "r1", min: 1, max: 20, rot: "R1 (Ω)" }, { k: "r2", min: 1, max: 20, rot: "R2 (Ω)" }] },
    fiVisao: { t: "olho", defeito: "miopia", leg: "Miopia: a imagem se forma antes da retina; a lente divergente empurra o foco para trás." },
    fiOnda: { t: "onda", tit: "Comprimento de onda (λ) e amplitude (A)", n: 2, leg: "λ é a distância entre duas cristas. v = λ · f: frequência maior, λ menor." },
    fiFma: { t: "forcas", tit: "Força resultante", m: "2 kg", fs: [{ v: 30, ang: 0 }, { v: 10, ang: 180 }], leg: "Forças opostas se subtraem: a resultante empurra o bloco (F = m · a)." },
    quMistura: { t: "fases", tit: "Quantas fases você vê?", camadas: [{ rot: "óleo", h: 1 }, { rot: "água", h: 1.4 }] },
    trPitag: { t: "tri", tit: "Teorema de Pitágoras", pit: true, a: 3, b: 4, ctl: [{ k: "a", min: 1, max: 12, rot: "cateto a" }, { k: "b", min: 1, max: 12, rot: "cateto b" }] }
  };

  const api = { esc, num, texto, desenho, html, legenda, atualizar, prepara, EXPLORA, DESENHO, mmc, fatores };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Visual = api;
})(typeof window !== "undefined" ? window : this);
