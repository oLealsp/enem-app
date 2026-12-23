/* Ligações entre conteúdos (23/12/2026): quando um texto cita um tema que tem página própria, a palavra vira um toque.
   O toque não sai da página: abre um lembrete curto, e só "Abrir a página" leva até lá (com volta para o mesmo ponto).
   O glossário fica em fonte/dados/ligacoes.json. Lógica separada da interface: navegador (window.Ligacoes) e node --test. */
(function (raiz) {
  "use strict";
  const LETRA = "A-Za-zÀ-ÖØ-öø-ÿ", MAX = 8;
  const cacheRe = {};
  const reDe = t => cacheRe[t] || (cacheRe[t] = new RegExp(`(^|[^${LETRA}])(${t})(?![${LETRA}])`, "i"));
  /* linha que não recebe ligação: título, figura, linha que já tem ligação escrita à mão */
  const fora = l => /^(## |\[\[fig:)/.test(l);
  /* devolve o texto com [[c:Conteúdo|palavra]] na primeira vez que cada tema aparece (no máximo MAX por texto) */
  function marcar(texto, c, disc, glos, max) {
    const linhas = String(texto || "").split("\n"), usados = new Set([c]);
    String(texto || "").replace(/\[\[c:([^|\]]+)\|/g, (m, d) => usados.add(d));
    const achados = [];
    for (const g of glos || []) {
      if (usados.has(g.c) || (g.em && !g.em.includes(disc)) || (g.nao && g.nao.includes(c))) continue;
      for (let i = 0; i < linhas.length; i++) {
        if (fora(linhas[i])) continue;
        const m = reDe(g.t).exec(linhas[i]); if (!m) continue;
        achados.push({ i, p: m.index + m[1].length, w: m[2], c: g.c }); usados.add(g.c); break;
      }
    }
    achados.sort((a, b) => a.i - b.i || a.p - b.p);
    /* sem sobrepor: duas ligações no mesmo pedaço ficam com a primeira */
    const vale = []; for (const a of achados) { const u = vale[vale.length - 1]; if (u && u.i === a.i && a.p < u.p + u.w.length) continue; if (vale.length < (max || MAX)) vale.push(a); }
    for (const a of vale.reverse()) { const l = linhas[a.i], antes = l.slice(0, a.p); if (antes.lastIndexOf("[[") > antes.lastIndexOf("]]")) continue; linhas[a.i] = antes + `[[c:${a.c}|${a.w}]]` + l.slice(a.p + a.w.length); }
    return linhas.join("\n");
  }
  const lista = t => { const o = []; String(t || "").replace(/\[\[c:([^|\]]+)\|([^\]]+)\]\]/g, (m, c, w) => o.push([c, w])); return o; };
  /* lembrete: a ideia central do texto do outro conteúdo; sem ela, o começo do texto; sem texto, a explicação do primeiro item do treino */
  function lembrete(cont, hab) {
    const t = cont && cont.texto;
    if (t) { const ls = t.split("\n"), c = ls.findIndex(l => /^## Ideia central/.test(l)), i = c >= 0 ? c : ls.findIndex(l => l.startsWith("## ")); const o = []; for (const l of ls.slice(i + 1)) { if (l.startsWith("## ")) break; if (l.trim() && !/^\[\[fig:/.test(l)) o.push(l); if (o.length >= 5) break; } return o.join("\n"); }
    const h = (hab || []).find(x => x.e); return h ? h.e : "";
  }
  const api = { marcar, lista, lembrete, MAX };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Ligacoes = api;
})(typeof self !== "undefined" ? self : this);
