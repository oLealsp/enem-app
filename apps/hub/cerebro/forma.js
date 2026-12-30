/* Forma do cérebro (x = esquerda/direita, y = cima, z = frente). Só matemática: vale na página e no Node. */
(function (raiz) {
  "use strict";
  const N = 44; /* divisões de cada face do icosaedro: 19.362 pontos por hemisfério */
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const elip = (x, y, z, rx, ry, rz) => { const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 ? k0 * (k0 - 1) / k1 : -Math.min(rx, ry, rz); };
  function corpo(x, y, z) { /* frente, topo e trás */
    const w = 1 - .20 * Math.max(0, z + .1) - .16 * Math.max(0, -z - .35);
    let d = elip((x - .30) / w, y - .06 + .08 * z * z, z, .39, .545, .84);
    d = smax(d, -.27 - .10 * Math.max(0, z) - y, .16);
    return smax(d, .014 - x, .07);
  }
  function temporal(x, y, z) { const a = .20, c = Math.cos(a), s = Math.sin(a), Y = y + .275, Z = z - .10; return elip(x - .44, c * Y + s * Z, -s * Y + c * Z, .215, .185, .47); }
  const hemi = (x, y, z) => smin(corpo(x, y, z), temporal(x, y, z), .05);
  const C0 = [.36, -.06, .02];
  function ico(n) {
    const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]],
      F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const vs = [], mapa = new Map(), tri = [];
    const pega = (x, y, z) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const k = Math.round(x * 1e4) + "," + Math.round(y * 1e4) + "," + Math.round(z * 1e4); let i = mapa.get(k); if (i === undefined) { i = vs.length; vs.push([x, y, z]); mapa.set(k, i); } return i; };
    for (const [a, b, c] of F) {
      const A = V[a], B = V[b], D = V[c], id = [];
      for (let i = 0; i <= n; i++) { id.push([]); for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; id[i].push(pega(A[0] * w + B[0] * u + D[0] * v, A[1] * w + B[1] * u + D[1] * v, A[2] * w + B[2] * u + D[2] * v)); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { tri.push(id[i][j], id[i + 1][j], id[i][j + 1]); if (j < n - i - 1) tri.push(id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]); }
    }
    return { vs, tri };
  }
  /* pontos do hemisfério direito, lisos (sem dobras) */
  function malha(n) {
    const g = ico(n || N), P = new Float32Array(g.vs.length * 3);
    g.vs.forEach((d, i) => {
      let a = 0, b = .05; while (b < 1.5 && hemi(C0[0] + d[0] * b, C0[1] + d[1] * b, C0[2] + d[2] * b) < 0) { a = b; b += .04; }
      for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (hemi(C0[0] + d[0] * m, C0[1] + d[1] * m, C0[2] + d[2] * m) < 0) a = m; else b = m; }
      P[i * 3] = C0[0] + d[0] * a; P[i * 3 + 1] = C0[1] + d[1] * a; P[i * 3 + 2] = C0[2] + d[2] * a;
    });
    return { P, tri: Uint32Array.from(g.tri) };
  }
  function normais(P, tri) {
    const Q = new Float32Array(P.length);
    for (let i = 0; i < tri.length; i += 3) {
      const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { Q[k] += x; Q[k + 1] += y; Q[k + 2] += z; }
    }
    for (let i = 0; i < Q.length; i += 3) { const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]) || 1; Q[i] /= l; Q[i + 1] /= l; Q[i + 2] /= l; }
    return Q;
  }
  /* setores: 0 Matemática, 1 Linguagens, 2 Humanas, 3 Natureza, 4 Inglês, 5 Leitura e redação, 6 Corpo */
  function setor(x, y, z, esq) {
    if (temporal(x, y, z) < corpo(x, y, z)) return esq ? 1 : 4;
    const zz = z + .22 * y; /* sulcos inclinados, como no cérebro */
    return zz > .42 ? 5 : zz > .06 ? 3 : zz > -.44 ? 0 : 2;
  }
  /* mapa novo: os sete setores aparecem de qualquer lado. 0 Matemática, 1 Linguagens, 2 Humanas, 3 Natureza, 4 Inglês, 5 Redação, 6 Corpo (cerebelo) */
  function setor2(x, y, z) {
    if (temporal(x, y, z) < corpo(x, y, z)) return 1;
    const zz = z + .22 * y;
    if (zz > .47) return 5;
    if (zz > .04) return y < .07 + .10 * z ? 4 : 3;
    return zz > -.42 ? 0 : 2;
  }
  function esfera(n) { const g = ico(n), P = new Float32Array(g.vs.length * 3); g.vs.forEach((v, i) => P.set(v, i * 3)); return { P, tri: Uint32Array.from(g.tri) }; }
  const A = { N, esfera, malha, normais, hemi, corpo, temporal, setor, setor2, borda: (x, y, z) => temporal(x, y, z) - corpo(x, y, z), elip };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else raiz.Forma = A;
})(typeof window !== "undefined" ? window : this);
