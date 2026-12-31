/* ATLAS dentro do aplicativo Android (pasta android/): manda ao widget a figura do cérebro e a bateria das próximas horas.
   No navegador comum este arquivo não é carregado. Só lê os dados; nada aqui grava no estado. */
(function () {
  "use strict";
  const LADO = 480, FIG = [40, -10, 620, 890]; // lado da figura em pixels e a janela do desenho do Atlas (a mesma de iniFigura)
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  /* Atlas sem o anel (o anel é do widget, que anda sozinho) e com o vão do globo aberto para o cérebro */
  function atlasSvg(cor, w, h) {
    const f = document.querySelector("#iniAt .fig").cloneNode(true), s = document.getElementById("atlasG"); f.querySelectorAll(":scope > path").forEach(p => p.remove());
    const g = document.createElementNS("http://www.w3.org/2000/svg", "svg"); g.setAttribute("viewBox", s.getAttribute("viewBox")); g.setAttribute("width", 700); g.setAttribute("height", 922); g.innerHTML = s.innerHTML; g.querySelectorAll("[fill]").forEach(p => p.setAttribute("fill", cor));
    f.querySelector("use").replaceWith(g); f.setAttribute("xmlns", "http://www.w3.org/2000/svg"); f.setAttribute("width", w); f.setAttribute("height", h); return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(f));
  }
  /* {atlas-claro, atlas-escuro, sombra-claro, sombra-escuro}: PNG transparentes; null se o cérebro ainda não apareceu */
  async function figuras() {
    const at = document.querySelector("#iniAt .fig"), cv = document.querySelector("#iniPalco .cer-cv"); if (!at || !cv || !window.CerebroTela || !CerebroTela.estado().pronto) return null;
    const A = at.getBoundingClientRect(), B = cv.getBoundingClientRect(), k = LADO / A.width, o = {}; if (!A.width || !B.width) return null;
    for (const [n, esc] of [["claro", false], ["escuro", true]]) {
      const c = CerebroTela.traco(Math.round(B.width * k), esc); if (!c) return null; o["sombra-" + n] = apara(c).toDataURL("image/png");
      const t = document.createElement("canvas"); t.width = LADO; t.height = Math.round(A.height * k); const g = t.getContext("2d"); g.drawImage(await img(atlasSvg(esc ? "#1A1917" : "#E9DFC4", t.width, t.height)), 0, 0, t.width, t.height); g.drawImage(c, (B.left - A.left) * k, (B.top - A.top) * k); o["atlas-" + n] = apara(t).toDataURL("image/png");
    }
    return o;
  }
  /* corta a margem vazia, para a figura ocupar o widget inteiro */
  function apara(c) {
    const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return c; const r = document.createElement("canvas"); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext("2d").drawImage(c, -x0, -y0); return r;
  }
  const iniFeitos = () => AtlasAvisos.feitos(Object.assign({}, AtlasAvisos.dados(), { hub: window.__atlas.S() }), Date.now());
  /* 48 horas da bateria, de 30 em 30 minutos, supondo que nada novo seja anotado */
  function curva(agora) {
    const passo = 1800000, t0 = Math.floor(agora / passo) * passo, v = [], Q = window.CerebroLogica, A = window.AtlasAvisos, cer = window.__atlas.S().cerebro, dia = A.iso(new Date(agora)), R = A.dados().trilha || {}, b = R.hoje && R.hoje.d === dia && Array.isArray(R.hoje.b) ? R.hoje.b : [];
    /* o que já foi feito hoje pesa só no dia de hoje */
    const ex = { estudo: b.reduce((s, x) => s + Math.max(0, (x[1] - x[0]) / 60000) || s, 0), treino: iniFeitos().includes("treino") }, hoje = Q.bateria(cer, new Date(agora), ex).d;
    for (let i = 0; i <= 96; i++) { const q = new Date(t0 + i * passo), n = Q.bateria(cer, q, {}); v.push(+(n.d === hoje ? Q.bateria(cer, q, ex) : n).v.toFixed(3)); }
    return { t0, passo, v };
  }
  let ult = "", indo = false;
  async function manda() {
    if (indo || document.hidden || !window.AtlasApp || !document.querySelector("#iniAt .fig")) return; indo = true;
    try {
      const c = curva(Date.now()), D = iniDados(), sig = JSON.stringify([D.ss.map(x => x.lv.toFixed(2)), c]); if (sig === ult) return;
      const f = await figuras(); if (!f) return; await AtlasApp.pede("widget", Object.assign({ curva: c }, f)); ult = sig;
    } catch (e) { console.warn("Widget:", e && e.message); } finally { indo = false; }
  }
  window.HubNativo = { figuras, curva, manda };
  if (window.AtlasApp) setInterval(manda, 4000);
})();
