/* Cérebro em xilogravura: tinta marfim, sulcos escuros. Cada pedaço de dobra enche quando o setor avança.
   Estado: { bat 0..1, lv[7], novo[7], par[7], sel, giro, inclina, t, dpr, zoom, cx, cy } */
(function (raiz) {
  "use strict";
  const F = raiz.Forma, bytes = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
  const COMUM = `
    uniform float u_giro,u_incl; uniform vec2 u_esc,u_cen;
    vec3 vira(vec3 p){float c=cos(u_giro),s=sin(u_giro);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(u_incl);s=sin(u_incl);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
    vec4 tela(vec3 v){float k=1./(1.-v.z*.16);return vec4((v.xy+vec2(0.,.075))*k*u_esc+u_cen,-v.z*.4,1.);}`;
  const VM = `#version 300 es
    precision highp float; in vec3 a_p,a_n; in float a_h; in vec4 a_t; out vec3 v_p,v_n; out float v_h; out vec4 v_t; uniform float u_hull;` + COMUM + `
    void main(){v_h=a_h;v_p=a_p;v_n=vira(a_n);v_t=a_t;vec4 q=tela(vira(a_p));if(u_hull>0.){q.xy+=normalize(v_n.xy+1e-5)*u_hull*vec2(u_esc.x/u_esc.y,1.);q.z+=.004;}gl_Position=q;}`;
  /* v_t: cheio, novo, parado, escolhido (0 a 1; a tinta termina onde passa de meio). u_modo: 0 cheio, 1 riscado, 2 pontilhado */
  const FM = `#version 300 es
    precision highp float; in vec3 v_p,v_n; in float v_h; in vec4 v_t; out vec4 o; uniform float u_bat,u_sel,u_hull,u_dens,u_papel,u_modo,u_vao; uniform vec3 u_fundo,u_tinta,u_realce;
    float corte(float v,float a){float f=max(fwidth(v),1e-4);return clamp((v-a)/f+.5,0.,1.);}
    float linha(float c,float w){float f=fwidth(c),d=abs(fract(c)-.5);return clamp((w*.5-d)/max(f,1e-4)+.5,0.,1.)*step(.02,w);}
    vec2 acaso(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}
    float ponto(vec2 q,float r){float m=0.;vec2 c=floor(q);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=c+vec2(i,j),p=k+.5+(acaso(k)-.5)*.72;float d=length(q-p),f=max(length(fwidth(q))*.7,1e-4);m=max(m,clamp((r*(.75+.5*acaso(k+7.).x)-d)/f+.5,0.,1.));}return m*step(.04,r);}
    void main(){float viva=.45+.55*smoothstep(0.,.75,u_bat);vec3 T=u_papel>.5?mix(u_fundo,u_tinta,.45+.55*viva):u_tinta*viva;
      vec3 n=normalize(v_n),L=normalize(vec3(-.42,.70,.62));float esc=u_sel>-.5?corte(v_t.w,.5):1.,apaga=u_sel>-.5?mix(.34,1.,esc):1.;
      if(u_hull>0.){o=vec4(mix(u_fundo,T,u_sel>-.5?.6:.92),1.);return;}
      float tom=clamp(max(dot(n,L),0.)*1.12+.05,0.,1.)*smoothstep(.10,.52,v_h);tom*=mix(.55,1.,smoothstep(0.,.55,n.z))*(.88+.12*u_bat);
      float fil=dot(v_p,vec3(.25,.80,.42))*u_dens+v_h*1.1,cheio=corte(v_t.x,.5),cr=corte(v_h,.22);vec2 q=vec2(v_p.z,v_p.y+v_p.x*.45)*u_dens*1.75;float a,b;
      if(u_papel>.5){a=u_modo<.5?1.-(1.-linha(fil,clamp(1.0-tom*1.62,0.,1.)))*cr:u_modo<1.5?linha(fil*1.35,clamp(.92-tom*1.05,.05,.95)):max(ponto(q,clamp(.86-tom*.98,0.,.8)),1.-cr);b=u_modo<1.5?linha(fil,clamp((.52-tom)*.30,0.,.13)):ponto(q,clamp((.55-tom)*.5,0.,.2));}
      else{a=u_modo<.5?(1.-linha(fil,clamp(1.05-tom*1.75,0.,1.)))*cr:u_modo<1.5?linha(fil*1.35,clamp(tom*.92-.06,0.,.80))*cr:ponto(q,clamp(tom*.78-.04,0.,.72))*cr;b=u_modo<1.5?linha(fil,clamp((tom-.30)*.26,0.,.13))*corte(v_h,.32):ponto(q,clamp((tom-.30)*.32,0.,.17));}
      vec3 c=u_sel>-.5?mix(T,u_realce*(u_papel>.5?1.:.45+.55*viva),esc):T;
      float m=mix(b*.75,a,cheio)*apaga;o=vec4(mix(u_fundo*u_vao,c,m),mix(u_vao,1.,m));}`;

  function monta() {
    const D = raiz.CEREBRO, q = bytes(D.p), dv = new DataView(q.buffer), n = q.length / 9, tq = bytes(D.t), T = new Uint16Array(tq.buffer), V = [], I = [], soma = Array.from({ length: 7 }, () => [0, 0, 0, 0]);
    let P = new Float32Array(n * 3), H = new Float32Array(n), S = new Uint8Array(n), R = new Float32Array(n), tri = Uint32Array.from(T); const tri0 = tri, pais = []; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = dv.getInt16(i * 9 + k * 2, true) / 30000; H[i] = q[i * 9 + 6] / 255; S[i] = q[i * 9 + 7]; R[i] = q[i * 9 + 8] / 254; }
    if (n < 15000) { const Nn = F.normais(P, tri), m = new Map(), p = Array.from(P), h = Array.from(H), s = Array.from(S), r = Array.from(R), t = []; /* mais pontos, com curva suave entre eles */
      const meio = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let i = m.get(k); if (i !== undefined) return i; i = h.length; const e = [0, 1, 2].map(j => P[b * 3 + j] - P[a * 3 + j]), da = e[0] * Nn[a * 3] + e[1] * Nn[a * 3 + 1] + e[2] * Nn[a * 3 + 2], db = e[0] * Nn[b * 3] + e[1] * Nn[b * 3 + 1] + e[2] * Nn[b * 3 + 2]; for (let j = 0; j < 3; j++) p.push((P[a * 3 + j] + P[b * 3 + j]) / 2 - (da * Nn[a * 3 + j] - db * Nn[b * 3 + j]) / 8); h.push((H[a] + H[b]) / 2); const c = H[a] > H[b] ? a : b; s.push(S[c]); r.push(R[c]); m.set(k, i); pais.push(a, b); return i; };
      for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]], x = meio(a, b), y = meio(b, c), z = meio(c, a); t.push(a, x, z, x, b, y, z, y, c, x, y, z); } P = Float32Array.from(p); H = Float32Array.from(h); S = Uint8Array.from(s); R = Float32Array.from(r); tri = Uint32Array.from(t); }
    const partes = [], junta = (P, tri, H, inv, tipo) => { const N = F.normais(P, tri), g = inv ? -1 : 1, base = V.length / 7; for (let i = 0; i < H.length; i++) V.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], g * N[i * 3], g * N[i * 3 + 1], g * N[i * 3 + 2], H[i]); for (let i = 0; i < tri.length; i += 3) inv ? I.push(tri[i] + base, tri[i + 2] + base, tri[i + 1] + base) : I.push(tri[i] + base, tri[i + 1] + base, tri[i + 2] + base); partes.push({ tipo, base, n: H.length }); };
    for (let i = 0; i < n; i++) if (P[i * 3] > .30) { const s = soma[S[i]]; s[0] += P[i * 3]; s[1] += P[i * 3 + 1]; s[2] += P[i * 3 + 2]; s[3]++; }
    junta(P, tri, H, false, "hemi"); junta(Float32Array.from(P.subarray(0, n * 3), (v, i) => i % 3 ? v : -v), tri0, H.subarray(0, n), true, "hemi");
    const viz = Array.from({ length: n }, () => []); for (let i = 0; i < tri0.length; i += 3) { viz[tri0[i]].push(tri0[i + 1], tri0[i + 2]); viz[tri0[i + 1]].push(tri0[i], tri0[i + 2]); viz[tri0[i + 2]].push(tri0[i], tri0[i + 1]); }
    const e = F.esfera(18), nc = e.P.length / 3, rc = []; for (const l of [1, -1]) { const Q = new Float32Array(nc * 3), h = []; for (let i = 0; i < nc; i++) { const x = e.P[i * 3], y = e.P[i * 3 + 1], z = e.P[i * 3 + 2], f = .5 + .5 * Math.sin((y * .21 + .07 * z * z - .10 * z) * 96), d = 1 - .05 * (1 - f); Q[i * 3] = l * .20 + x * .30 * d; Q[i * 3 + 1] = -.565 + y * .225 * d + .05 * z; Q[i * 3 + 2] = -.53 + z * .31 * d; h.push(.16 + .84 * f); rc[i] = .5 - .5 * z; } junta(Q, e.tri, Float32Array.from(h), false, "cereb"); soma[6][0] += .42 * l; soma[6][1] -= .60; soma[6][2] -= .60; soma[6][3]++; } soma[6][0] = .84;
    { const a = 22, b = 26, Q = new Float32Array((a + 1) * b * 3), t = [], h = []; for (let i = 0; i <= a; i++) for (let j = 0; j < b; j++) { const u = i / a, w = j / b * 2 * Math.PI, d = .125 * (1 - .42 * u) * (1 + .25 * Math.exp(-(((u - .34) / .15) ** 2))) * (i === a ? .3 : 1), k = (i * b + j) * 3; Q[k] = Math.cos(w) * d; Q[k + 1] = -.32 - .55 * u; Q[k + 2] = -.13 - .15 * u + Math.sin(w) * d; h.push(.75); if (i < a) { const c = i * b + j, g = i * b + (j + 1) % b; t.push(c, g, c + b, g, g + b, c + b); } } junta(Q, Uint32Array.from(t), Float32Array.from(h), false, "tronco"); }
    /* tinta de cada ponto: alvo suavizado, para a borda sair em curva, e o valor de agora indo até ele */
    const tot = V.length / 7, alvo = new Float32Array(tot * 4), cor = new Float32Array(tot * 4), nh = H.length; let chave = "";
    function tinta(e, k) {
      const lv = e.lv, nv = e.novo || [], pa = e.par || [], ch = [...lv].map(v => v.toFixed(3)).join() + [...nv].map(v => v.toFixed(3)).join() + [...pa].map(v => +(v > .5)).join() + e.sel, novo = ch !== chave;
      if (novo) { chave = ch; let a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const s = S[i], c = R[i] < lv[s]; a[i * 4] = +c; a[i * 4 + 1] = +(c && nv[s] > .001 && R[i] >= lv[s] - nv[s]); a[i * 4 + 2] = +(pa[s] > .5); a[i * 4 + 3] = +(s === e.sel); }
        for (let v = 0; v < 3; v++) { for (let i = 0; i < n; i++) { const l = viz[i]; for (let j = 0; j < 4; j++) { let m = 0; for (const x of l) m += a[x * 4 + j]; b[i * 4 + j] = a[i * 4 + j] * .4 + m / l.length * .6; } } [a, b] = [b, a]; }
        const f = new Float32Array(nh * 4); f.set(a); for (let i = n; i < nh; i++) { const x = pais[(i - n) * 2], y = pais[(i - n) * 2 + 1]; for (let j = 0; j < 4; j++) f[i * 4 + j] = (f[x * 4 + j] + f[y * 4 + j]) / 2; }
        partes.forEach(p => { if (p.tipo === "hemi") alvo.set(f.subarray(0, p.n * 4), p.base * 4); else for (let i = 0; i < p.n; i++) { const o = (p.base + i) * 4, c = p.tipo === "cereb"; alvo[o] = c ? Math.max(0, Math.min(1, (lv[6] - rc[i]) * 5 + .5)) : 1; alvo[o + 1] = c && nv[6] > .001 ? Math.max(0, Math.min(1, (rc[i] - lv[6] + nv[6]) * 5 + .5)) : 0; alvo[o + 2] = c ? +(pa[6] > .5) : 0; alvo[o + 3] = +(c && e.sel === 6); } }); }
      let mexe = novo; if (novo || tinta.anda) { let m = 0; for (let i = 0; i < cor.length; i++) { const d = alvo[i] - cor[i]; if (d) { cor[i] = Math.abs(d) < .01 ? alvo[i] : cor[i] + d * k; m = Math.max(m, Math.abs(d)); } } tinta.anda = m > .01; mexe = true; } return mexe;
    }
    return { cor, tinta, V: new Float32Array(V), I: new Uint32Array(I), meio: soma.map(s => s.slice(0, 3).map(v => v / (s[3] || 1))) };
  }

  function Cena(cv) {
    const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null; const G = monta();
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VM], [gl.FRAGMENT_SHADER, FM]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const cache = {}, u = n => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))), f = (n, v) => gl.uniform1f(u(n), v);
    const va = gl.createVertexArray(); gl.bindVertexArray(va); const lig = (nome, q, passo, o) => { const k = gl.getAttribLocation(p, nome); gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, q, gl.FLOAT, false, passo * 4, o * 4); };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, G.V, gl.STATIC_DRAW); lig("a_p", 3, 7, 0); lig("a_n", 3, 7, 3); lig("a_h", 1, 7, 6);
    const bt = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bt); gl.bufferData(gl.ARRAY_BUFFER, G.cor, gl.DYNAMIC_DRAW); lig("a_t", 4, 4, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, G.I, gl.STATIC_DRAW); gl.bindVertexArray(null);
    let esc = [1, 1], cen = [0, 0];
    function desenha(e) {
      const W = cv.width, H = cv.height, d = e.dpr || 1, k = Math.min(W / 1.98, H / 1.64) * (e.zoom || 1) * (1 + .004 * (e.folego === undefined ? 1 : e.folego) * Math.sin(e.t * (.8 + e.bat))); esc = [2 * k / W, 2 * k / H]; cen = [e.cx || 0, e.cy || 0];
      if (G.tinta(e, e.passo || 1)) { gl.bindBuffer(gl.ARRAY_BUFFER, bt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, G.cor); }
      gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.useProgram(p); f("u_giro", e.giro); f("u_incl", e.inclina); f("u_bat", e.bat); f("u_sel", e.sel); f("u_dens", Math.max(16, k / d / 5.2)); gl.uniform3fv(u("u_fundo"), e.fundo || [.085, .080, .072]); gl.uniform3fv(u("u_tinta"), e.tinta || [.93, .875, .745]); gl.uniform3fv(u("u_realce"), e.realce || [.93, .72, .34]); f("u_papel", e.papel ? 1 : 0); f("u_modo", e.modo || 0); f("u_vao", e.vao === undefined ? 1 : e.vao); gl.uniform2f(u("u_esc"), esc[0], esc[1]); gl.uniform2f(u("u_cen"), cen[0], cen[1]);
      gl.bindVertexArray(va); f("u_hull", 0); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, G.I.length, gl.UNSIGNED_INT, 0); f("u_hull", 2.4 * d / H); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, G.I.length, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
    }
    function onde(i, e) { let [x, y, z] = G.meio[i], c = Math.cos(e.giro), s = Math.sin(e.giro); if (-s < 0) x = -x; const X = c * x + s * z; let Z = -s * x + c * z; c = Math.cos(e.inclina); s = Math.sin(e.inclina); const Y = c * y - s * Z; Z = s * y + c * Z; const k = 1 / (1 - Z * .16); return { x: .5 + (X * k * esc[0] + cen[0]) / 2, y: .5 - ((Y + .075) * k * esc[1] + cen[1]) / 2, z: Z }; }
    return { desenha, onde, info: { tri: G.I.length / 3 } };
  }
  raiz.Cena = Cena;
})(window);
