/* Servidor dos avisos do ATLAS (Cloudflare Workers, plano grátis). Colado inteiro no editor da Cloudflare; não usa pacotes.
   Precisa de: um KV ligado com o nome DADOS, um segredo SENHA (a tela Avisos do ATLAS cria) e o cron "* * * * *".
   Guarda só: horários e textos dos avisos, o endereço de entrega de cada aparelho e quais avisos já foram feitos hoje.
   Passo a passo: LEIAME.md, nesta pasta. */
const te = new TextEncoder();
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" };
const resp = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: Object.assign({ "Content-Type": "application/json" }, CORS) });

const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64u = s => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const junta = (...p) => { const o = new Uint8Array(p.reduce((a, x) => a + x.length, 0)); let i = 0; p.forEach(x => { o.set(x, i); i += x.length; }); return o; };

/* ---------- senha ---------- */
async function igual(a, b) {
  const [x, y] = await Promise.all([a, b].map(async s => new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(String(s))))));
  let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
}

/* ---------- Web Push: assinatura VAPID (RFC 8292) e cifra aes128gcm (RFC 8291) ---------- */
async function chaves(env) {
  let k = await env.DADOS.get("vapid", "json");
  if (!k) {
    const par = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    k = { priv: await crypto.subtle.exportKey("jwk", par.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", par.publicKey)) };
    await env.DADOS.put("vapid", JSON.stringify(k));
  }
  return k;
}
async function hkdf(sal, ikm, info, n) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, k, n * 8));
}
async function cifrar(sub, txt) {
  const ua = deB64u(sub.keys.p256dh), auth = deB64u(sub.keys.auth), sal = crypto.getRandomValues(new Uint8Array(16));
  const par = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const as = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const uaK = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const seg = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaK }, par.privateKey, 256));
  const ikm = await hkdf(auth, seg, junta(te.encode("WebPush: info\0"), ua, as), 32);
  const cek = await hkdf(sal, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), iv = await hkdf(sal, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const k = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, junta(te.encode(txt), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, as.length]), as, c);
}
async function enviar(env, sub, msg) {
  const kv = await chaves(env), p = o => b64u(te.encode(JSON.stringify(o)));
  const corpo = p({ typ: "JWT", alg: "ES256" }) + "." + p({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:avisos@example.com" });
  const priv = await crypto.subtle.importKey("jwk", kv.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const ass = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, te.encode(corpo)));
  const r = await fetch(sub.endpoint, {
    method: "POST", body: await cifrar(sub, JSON.stringify(msg)),
    headers: { Authorization: "vapid t=" + corpo + "." + ass + ", k=" + kv.pub, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "1800", Urgency: "high" }
  });
  return r.status;
}

/* ---------- validação ---------- */
const txt = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const okId = v => typeof v === "string" && /^[a-z0-9-]{1,40}$/i.test(v);
const okDia = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v);
const okSub = s => !!(s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 && s.keys && txt(s.keys.p256dh, 200) && txt(s.keys.auth, 100));
const okFuso = f => { try { new Intl.DateTimeFormat("en", { timeZone: f }); return typeof f === "string" && !!f; } catch (e) { return false; } };
const limparAviso = a => (a && okId(a.id) && Number.isInteger(a.m) && a.m >= 0 && a.m < 1440 && Array.isArray(a.dias) && Array.isArray(a.txts) ? {
  id: a.id, m: a.m, dias: a.dias.filter(d => Number.isInteger(d) && d >= 0 && d < 7), tit: txt(a.tit, 80), txts: a.txts.slice(0, 10).map(t => txt(t, 200)), url: txt(a.url, 300),
  itens: Array.isArray(a.itens) ? a.itens.slice(0, 6).filter(i => Array.isArray(i) && okId(i[0])).map(i => [i[0], txt(i[1], 40)]) : []
} : null);

/* dia, dia da semana e minuto do dia no fuso do dono */
function relogio(ms, fuso) {
  const p = {}; new Intl.DateTimeFormat("en-CA", { timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms)).forEach(x => { p[x.type] = x.value; });
  const d = p.year + "-" + p.month + "-" + p.day;
  return { d, w: new Date(d + "T12:00:00Z").getUTCDay(), m: +p.hour * 60 + +p.minute, n: Math.floor(Date.parse(d + "T12:00:00Z") / 864e5) };
}
async function lista(env, pre) { const l = await env.DADOS.list({ prefix: pre }); return Promise.all(l.keys.map(async k => ({ k: k.name, v: await env.DADOS.get(k.name, "json") }))); }

async function rodar(env, ms) {
  const cfg = await env.DADOS.get("config", "json"); if (!cfg) return;
  const h = relogio(ms, cfg.fuso), hora = cfg.avisos.filter(a => a.m === h.m && a.dias.includes(h.w));
  if (!hora.length) return;
  const feitos = new Set(); (await lista(env, "feito:" + h.d + ":")).forEach(x => (x.v || []).forEach(i => feitos.add(i)));
  const msgs = [];
  hora.forEach(a => {
    if (feitos.has(a.id)) return;
    let t = a.txts.length ? a.txts[h.n % a.txts.length] : "";
    if (a.itens.length) { const f = a.itens.filter(i => !feitos.has(i[0])); if (!f.length) return; t = "Ainda falta: " + f.map(i => i[1]).join(" e ") + ". " + t; }
    msgs.push({ t: a.tit, b: t.trim(), u: a.url });
  });
  if (!msgs.length) return;
  /* dois avisos no mesmo minuto chegam como um só, para não apitar em dobro */
  const msg = msgs.length === 1 ? msgs[0] : { t: msgs.map(x => x.t).join(" · "), b: msgs.map(x => x.b).join("\n"), u: msgs[0].u };
  for (const x of await lista(env, "sub:")) {
    if (!x.v) continue;
    try { const s = await enviar(env, x.v, msg); if (s === 404 || s === 410) await env.DADOS.delete(x.k); else if (s >= 400) console.log("entrega recusada: " + s); } catch (e) { console.log("falha na entrega: " + e.message); }
  }
}

async function atender(req, env) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return resp({ ok: true, app: "ATLAS avisos", pronto: !!(env.DADOS && env.SENHA) });
  if (!env.DADOS) return resp({ erro: "Falta ligar o KV com o nome DADOS." }, 503);
  if (!env.SENHA) return resp({ erro: "Falta criar o segredo SENHA." }, 503);
  let j; try { const t = await req.text(); if (t.length > 40000) throw 0; j = JSON.parse(t); } catch (e) { return resp({ erro: "Pedido inválido." }, 400); }
  if (!j || !(await igual(j.senha, env.SENHA))) return resp({ erro: "A senha não confere com a do servidor." }, 401);
  if (j.acao === "chave") return resp({ ok: true, chave: (await chaves(env)).pub });
  if (!okId(j.id)) return resp({ erro: "Aparelho inválido." }, 400);
  if (j.acao === "ligar") { if (!okSub(j.sub)) return resp({ erro: "Inscrição inválida." }, 400); await env.DADOS.put("sub:" + j.id, JSON.stringify({ endpoint: j.sub.endpoint, keys: { p256dh: j.sub.keys.p256dh, auth: j.sub.keys.auth } })); return resp({ ok: true }); }
  if (j.acao === "desligar") { await env.DADOS.delete("sub:" + j.id); return resp({ ok: true }); }
  if (j.acao === "config") {
    if (!Array.isArray(j.avisos) || !okFuso(j.fuso)) return resp({ erro: "Horários inválidos." }, 400);
    const u = Number(j.u) || 0, velho = await env.DADOS.get("config", "json");
    if (!velho || u >= velho.u) await env.DADOS.put("config", JSON.stringify({ u, fuso: j.fuso, avisos: j.avisos.slice(0, 40).map(limparAviso).filter(Boolean) }));
    return resp({ ok: true });
  }
  if (j.acao === "feito") {
    if (!okDia(j.d) || !Array.isArray(j.feitos)) return resp({ erro: "Registro inválido." }, 400);
    await env.DADOS.put("feito:" + j.d + ":" + j.id, JSON.stringify(j.feitos.filter(okId).slice(0, 40)), { expirationTtl: 172800 });
    return resp({ ok: true });
  }
  if (j.acao === "teste") {
    const s = await env.DADOS.get("sub:" + j.id, "json"); if (!s) return resp({ erro: "Este aparelho não está ligado. Desligue e ligue de novo." }, 404);
    const st = await enviar(env, s, { t: "ATLAS", b: "Os avisos estão funcionando neste aparelho.", u: txt(j.url, 300) });
    return st < 300 ? resp({ ok: true }) : resp({ erro: "A entrega foi recusada (" + st + "). Desligue e ligue de novo." }, 502);
  }
  return resp({ erro: "Ação desconhecida." }, 400);
}

export default {
  async fetch(req, env) { try { return await atender(req, env); } catch (e) { console.log(e && e.message); return resp({ erro: "Erro no servidor." }, 500); } },
  async scheduled(ev, env, ctx) { ctx.waitUntil(rodar(env, ev.scheduledTime)); }
};
