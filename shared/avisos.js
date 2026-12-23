/* Avisos do ATLAS: conta ao servidor de avisos o que já foi feito hoje, para ele só lembrar do que falta.
   Só LÊ os dados dos apps (localStorage); a única coisa que sai do aparelho é a lista de nomes, como "almoco" ou "treino".
   Sem os avisos ligados (Ajustes › Avisos, no ATLAS), não faz nada.
   Funciona no navegador (window.AtlasAvisos) e no Node (require), para os testes. */
(function (raiz) {
  "use strict";
  const K = "atlas:avisos", K_ULT = "atlas:avisos:ult";
  const pad = n => (n < 10 ? "0" : "") + n;
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const REFEICOES = ["cafe", "lanche-m", "almoco", "lanche", "jantar", "ceia"];
  /* sem hábito escolhido na tela Avisos, procura pelo nome */
  const NOMES = { cama: /\bcama\b|quarto/i, leitura: /leitura|\bler\b|livro/i, estudo: /enem|estud/i, ingles: /ingl[eê]s/i, treino: /boxe|treino|muscula/i };

  const obj = x => (x && typeof x === "object" ? x : {});
  function habitoDe(hub, id) {
    const hs = (Array.isArray(obj(hub).habits) ? hub.habits : []).filter(h => h && !h.arch), av = (obj(obj(hub).avisos).l || []).find(a => a && a.id === id);
    return (av && av.hab && hs.find(h => h.id === av.hab)) || (NOMES[id] && hs.find(h => NOMES[id].test(h.n || ""))) || null;
  }
  /* registrado ou pulado de propósito (-1) */
  const marcado = (h, d) => !!(h && h.log && h.log[d]);
  const refeicaoDesligada = (dieta, id) => { const r = (obj(obj(dieta).cfg).refeicoes || []).find(x => x && x.id === id); return !!r && r.on === false; };

  /* dados: {hub, dieta, treino, ingles, trilha} (o que houver); devolve os ids dos avisos já resolvidos no dia de "agora" (ms) */
  function feitos(dados, agora) {
    const D = obj(dados), dt = new Date(agora), d = iso(dt), o = new Set();
    ["cama", "leitura", "estudo", "ingles", "treino"].forEach(id => { if (marcado(habitoDe(D.hub, id), d)) o.add(id); });
    const itens = obj(obj(obj(D.dieta).dias)[d]).itens || [];
    REFEICOES.forEach(r => { if (itens.some(i => i && i.r === r) || refeicaoDesligada(D.dieta, r)) o.add(r); });
    const ses = obj(obj(D.treino).sessions);
    if (Object.keys(ses).some(k => { const s = obj(ses[k]); return (s.status === "completa" || s.status === "parcial") && s.u > 0 && iso(new Date(s.u)) === d; })) o.add("treino");
    const ing = obj(obj(obj(D.ingles).days)[d]);
    if (ing.done || (ing.app || 0) / 60 + (ing.duo || 0) + (ing.gem || 0) >= 10) o.add("ingles");
    /* blocos de estudo da Trilha: [[início, fim]]; o complementar é o segundo do dia ou um que terminou depois das 18h */
    const h = obj(obj(D.trilha).hoje), b = h.d === d && Array.isArray(h.b) ? h.b : [];
    if (b.length) o.add("estudo");
    if (b.length > 1 || b.some(x => new Date(x[1]).getHours() >= 18)) o.add("complementar");
    return [...o].sort();
  }

  const A = { feitos, habitoDe, refeicaoDesligada, REFEICOES, iso };
  if (typeof module !== "undefined" && module.exports) { module.exports = A; return; }

  /* ---------- navegador ---------- */
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const por = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  A.ligacao = () => { const c = ler(K); return c && c.url && c.senha && c.id ? c : null; };
  A.guardar = c => por(K, c);
  A.ligado = () => { const c = A.ligacao(); return !!(c && c.on); };
  A.dados = () => ({ hub: ler("atlas:hub"), dieta: ler("atlas:dieta"), treino: ler("atlas:treino"), ingles: ler("atlas:ingles"), trilha: ler("atlas:trilha:resumo") });
  /* texto simples: assim o navegador não precisa de um pedido extra (preflight) e o envio sai mesmo com o app fechando */
  A.pedir = async function (acao, extra, c) {
    c = c || A.ligacao(); if (!c) throw new Error("Os avisos não estão ligados.");
    let r; try { r = await fetch(c.url, { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(Object.assign({ acao, senha: c.senha, id: c.id }, extra)) }); }
    catch (e) { throw new Error("Não consegui falar com o servidor. Confira o endereço e a internet."); }
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok || !j.ok) throw new Error(j.erro || "O servidor respondeu com erro " + r.status + ".");
    return j;
  };
  let indo = "";
  A.contar = async function () {
    if (!A.ligado()) return;
    const agora = Date.now(), f = feitos(A.dados(), agora), d = iso(new Date(agora)), sig = d + "|" + f.join(",");
    if (sig === indo || ler(K_ULT) === sig) return;
    indo = sig;
    try { await A.pedir("feito", { d, feitos: f }); por(K_ULT, sig); } catch (e) { /* tenta de novo na próxima volta */ }
    finally { if (indo === sig) indo = ""; }
  };
  raiz.AtlasAvisos = A;
  /* depois do "load", para rodar depois que cada app já salvou o que estava pendente */
  addEventListener("load", () => {
    const vai = () => { A.contar().catch(() => { }); };
    setTimeout(vai, 1500); setInterval(vai, 15000);
    document.addEventListener("visibilitychange", () => { vai(); setTimeout(vai, 400); });
    addEventListener("pagehide", vai);
  });
})(typeof window !== "undefined" ? window : this);
