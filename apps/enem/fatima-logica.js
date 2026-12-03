/* Progresso da Fátima: validação e junção para o envio automático (03/12/2026).
   O estado dela (F) fica no IndexedDB do aparelho dela e vai, completo, para atlas/fatima.json no repositório privado.
   Se ela estudar em dois aparelhos, ou trocar de celular, a junção não perde nada.
   Funciona no navegador (window.FatimaLogica) e no Node (testes com node --test). */
(function (raiz) {
  "use strict";
  const obj = x => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
  const str = x => (typeof x === "string" ? x : "");
  const ARQUIVO = "atlas/fatima.json";

  /* valida um estado vindo de fora (arquivo do repositório); nunca descarta o que é válido */
  function limparF(x) {
    x = obj(x);
    const o = { v: 2, criado: str(x.criado), itens: {}, lic: {}, sess: [], voz: x.voz !== false, letra: num(x.letra) || 21, ultEnvio: x.ultEnvio || null };
    Object.keys(obj(x.itens)).forEach(k => { const it = obj(x.itens[k]); o.itens[k] = Object.assign({}, it, { b: num(it.b), ok: num(it.ok), er: num(it.er) }); });
    Object.keys(obj(x.lic)).forEach(k => { const r = obj(x.lic[k]); o.lic[k] = Object.assign({}, r, { n: num(r.n) }); });
    o.sess = (Array.isArray(x.sess) ? x.sess : []).filter(s => s && typeof s === "object" && str(s.d)).map(s => Object.assign({}, s));
    return o;
  }
  const chaveSess = s => [s.ini || "", s.d || "", s.mat || "", s.lic || "", s.tot || 0].join("|");

  /* junta o estado deste aparelho (a) com o do repositório (b) */
  function mesclarF(a, b) {
    a = limparF(a); b = limparF(b);
    const o = JSON.parse(JSON.stringify(a));                 // preferências (voz, letra) ficam as deste aparelho
    const ss = new Map(); a.sess.concat(b.sess).forEach(s => { const k = chaveSess(s); if (!ss.has(k)) ss.set(k, s); });
    o.sess = [...ss.values()].sort((x, y) => (num(x.ini) - num(y.ini)) || (x.d < y.d ? -1 : x.d > y.d ? 1 : 0));
    Object.keys(b.lic).forEach(k => {
      const x = a.lic[k], y = b.lic[k];
      if (!x) { o.lic[k] = y; return; }
      const maisNovo = str(y.ult) > str(x.ult) ? y : x;
      o.lic[k] = Object.assign({}, maisNovo, { n: Math.max(x.n, y.n), ult: str(x.ult) > str(y.ult) ? x.ult : y.ult });
    });
    Object.keys(b.itens).forEach(k => {
      const x = a.itens[k], y = b.itens[k];
      if (!x) { o.itens[k] = y; return; }
      const tx = x.ok + x.er, ty = y.ok + y.er;
      o.itens[k] = str(y.ult) > str(x.ult) || (str(y.ult) === str(x.ult) && ty > tx) ? y : x;
    });
    o.criado = [a.criado, b.criado].filter(Boolean).sort()[0] || a.criado;
    o.ultEnvio = [a.ultEnvio, b.ultEnvio].filter(Boolean).sort().pop() || null;
    return o;
  }
  /* o arquivo enviado: o estado completo (para restaurar) e o resumo que o painel do Everton lê */
  const pacote = (F, resumo, agora) => ({ tipo: "fatima", v: 1, em: new Date(agora || Date.now()).toISOString(), resumo, estado: F });
  const vazio = F => !F || (!F.sess.length && !Object.keys(F.lic).length && !Object.keys(F.itens).length);

  const L = { ARQUIVO, limparF, mesclarF, pacote, vazio };
  if (typeof module !== "undefined" && module.exports) module.exports = L; else raiz.FatimaLogica = L;
})(typeof window !== "undefined" ? window : this);
