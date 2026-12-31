/* Dá às páginas do ATLAS o que o Chrome tem e a tela do aplicativo não: guardar arquivo, compartilhar, ditar, ler em voz alta e manter a tela acesa.
   Entra antes de cada página do ATLAS (só na principal). O resto dos apps não muda. */
(function () {
  "use strict";
  const N = window.AtlasNativo; if (window.top !== window || !N || window.AtlasApp) return;
  let n = 0, ids = Date.now() % 1e8; const esp = new Map(), ouve = new Set();
  N.onmessage = e => { let j; try { j = JSON.parse(e.data); } catch (x) { return; } if (j.ev) { ouve.forEach(f => f(j)); return; } const p = esp.get(j.n); if (!p) return; esp.delete(j.n); if (j.ok) p[0](j); else p[1](Object.assign(new Error(j.erro || "não deu"), { nativo: j })); };
  const pede = (op, x) => new Promise((ok, no) => { const k = ++n; esp.set(k, [ok, no]); N.postMessage(JSON.stringify(Object.assign({}, x, { n: k, op }))); });
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(",") + 1)); r.onerror = () => no(r.error); r.readAsDataURL(b); });
  async function manda(blob, nome) { const id = ++ids; await pede("arq", { id, nome, tipo: (blob.type || "application/octet-stream").split(";")[0] }); for (let i = 0; i < blob.size; i += 786432) await pede("parte", { id, b: await b64(blob.slice(i, i + 786432)) }); return id; }
  const avisa = t => { const d = document.createElement("div"); d.textContent = t; d.setAttribute("role", "status"); d.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:9999;background:#EDE4D0;color:#1A1917;padding:10px 16px;border-radius:14px;font:600 15px Figtree,sans-serif;max-width:86vw;text-align:center"; document.body.append(d); setTimeout(() => d.remove(), 2600); };
  window.AtlasApp = { pede, ouve, manda };

  /* links de baixar (exportar, cartão do story): vão para a pasta Downloads */
  function baixa(a) {
    if (!a || !a.hasAttribute("download") || !/^(blob|data):/.test(a.href)) return false;
    const nome = a.download || "atlas.json"; fetch(a.href).then(r => r.blob()).then(b => manda(b, nome)).then(id => pede("guardar", { id })).then(r => { if (r.onde) avisa("Guardado em Downloads: " + nome); }).catch(e => avisa("Não consegui guardar o arquivo: " + e.message)); return true;
  }
  const clica = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!baixa(this)) clica.call(this); };
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[download]"); if (a && e.isTrusted && baixa(a)) e.preventDefault(); }, true);

  const define = (o, k, v) => { try { Object.defineProperty(o, k, { value: v, configurable: true, writable: true }); } catch (e) { } };
  define(navigator, "canShare", d => !!d && (!d.files || d.files.length > 0));
  define(navigator, "share", async d => { const l = []; for (const f of d.files || []) l.push(await manda(f, f.name)); await pede("partilhar", { ids: l, texto: [d.title, d.text, d.url].filter(Boolean).join("\n") }); });
  if (navigator.clipboard) define(navigator.clipboard, "writeText", t => pede("copiar", { texto: String(t) }).then(() => { }));
  define(navigator, "wakeLock", { request: async () => { await pede("acesa", { on: true }); const s = new EventTarget(); s.released = false; s.release = async () => { if (s.released) return; s.released = true; await pede("acesa", { on: false }); s.dispatchEvent(new Event("release")); }; return s; } });
  addEventListener("pagehide", () => { pede("acesa", { on: false }).catch(() => { }); });
  /* o que está guardado no aplicativo só sai se o dono desinstalar ou limpar os dados dele */
  if (navigator.storage) { define(navigator.storage, "persist", async () => true); define(navigator.storage, "persisted", async () => true); }

  class Ditado extends EventTarget {
    constructor() { super(); this.lang = "pt-BR"; }
    start() { const ev = (t, x) => { const e = Object.assign(new Event(t), x), f = this["on" + t]; if (f) f.call(this, e); this.dispatchEvent(e); }; setTimeout(() => ev("start"), 0);
      pede("ditado", { lang: this.lang }).then(r => { const a = [{ transcript: r.texto, confidence: 1 }]; a.isFinal = true; ev("result", { resultIndex: 0, results: [a] }); }).catch(e => ev("error", { error: e.nativo && e.nativo.erro ? "service-not-allowed" : "no-speech" })).finally(() => ev("end")); }
    stop() { } abort() { }
  }
  define(window, "SpeechRecognition", Ditado); define(window, "webkitSpeechRecognition", Ditado);

  if (!("speechSynthesis" in window)) {
    const fila = new Map(), vz = (lang, name, d) => ({ lang, name, voiceURI: name, localService: true, default: !!d }), V = [vz("pt-BR", "Português do Brasil", true), vz("en-US", "Inglês (EUA)")];
    class Fala extends EventTarget { constructor(t) { super(); this.text = t || ""; this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; } }
    const dispara = (u, t, x) => { const e = Object.assign(new Event(t), { utterance: u }, x), f = u["on" + t]; if (f) f.call(u, e); u.dispatchEvent(e); }, S = new EventTarget();
    ouve.add(j => { const u = j.ev === "voz" && fila.get(j.id); if (!u) return; if (j.t === "end" || j.t === "erro") fila.delete(j.id); if (j.t === "erro") dispara(u, "error", { error: "synthesis-failed" }); else dispara(u, j.t, { charIndex: j.de, charLength: j.tam, name: "word" }); });
    Object.assign(S, { getVoices: () => V.slice(), pause() { }, resume() { }, speak(u) { const id = ++ids; fila.set(id, u); pede("falar", { id, texto: u.text, lang: u.lang || (u.voice && u.voice.lang) || document.documentElement.lang || "pt-BR", rate: u.rate, pitch: u.pitch }).catch(() => { fila.delete(id); dispara(u, "error", { error: "synthesis-failed" }); }); },
      cancel() { const l = [...fila.values()]; fila.clear(); pede("calar").catch(() => { }); l.forEach(u => dispara(u, "error", { error: "canceled" })); } });
    Object.defineProperty(S, "speaking", { get: () => fila.size > 0 }); Object.defineProperty(S, "pending", { get: () => fila.size > 1 }); S.paused = false;
    define(window, "speechSynthesis", S); define(window, "SpeechSynthesisUtterance", Fala);
  }

  /* cronômetro da Trilha na tela bloqueada: acompanha S.foco e some quando a sessão termina */
  if (/\/apps\/enem\//.test(location.pathname)) {
    let ult = null; const olha = () => { let f; try { if (!window.__t) return; f = window.__t.S().foco; } catch (e) { return; }
      const c = f ? { t: f.rot || "Estudando", de: f.ini + (f.pz || 0), parado: !!f.pausa, feito: f.pausa ? Math.floor((f.pausa - f.ini - (f.pz || 0)) / 60000) : 0, min: f.livre ? 0 : f.min || 0 } : null, s = JSON.stringify(c);
      if (s !== ult) { ult = s; pede("crono", { c }).catch(() => { }); } };
    addEventListener("load", () => { setInterval(olha, 1500); document.addEventListener("visibilitychange", olha); addEventListener("pagehide", olha); });
  }
})();
