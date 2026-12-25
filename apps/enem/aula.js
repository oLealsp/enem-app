/* Aula completa (23/12/2026): blocos de fonte/dados/aulas.json viram página. Regra da casa: papel claro com aspas é
   palavra de quem viveu (com autor, data e fonte); todo o resto é explicação da aula. Só monta HTML, não toca em dados.
   Funciona no navegador (window.Aula) e no node --test. */
(function (raiz) {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* negrito, itálico, [[c:Conteúdo|palavra]] (outro tema do app) e [[l:https://…|palavra]] (site) */
  const inline = s => esc(s)
    .replace(/\[\[c:([^|\]]+)\|([^\]]+)\]\]/g, '<a class="lg" href="#conteudo" data-act="lg" data-v="$1">$2</a>')
    .replace(/\[\[l:(https:\/\/[^|\]\s]+)\|([^\]]+)\]\]/g, '<a href="$1" target="_blank" rel="noopener">$2</a>')
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*([^*\n]+?)\*/g, "<i>$1</i>");
  /* est: {ab: {chave: aberto}, esc: opção escolhida, alt: letra marcada}; k identifica o bloco dentro da aula */
  const B = {
    p: b => `<p>${inline(b[1])}</p>`,
    h: b => `<h3>${inline(b[1])}</h3>`,
    chave: b => `<p class="au-chave">${inline(b[1])}</p>`,
    capa: b => `<div class="au-capa" style="background:${b[1]}">${b[2]}<div><h2>${esc(b[3])}</h2><p>${inline(b[4])}</p></div></div>`,
    fala: b => `<figure class="au-fala"><p>Palavras de ${esc(b[1])}</p><blockquote>“${esc(b[2])}”</blockquote><figcaption>${inline(b[3])}</figcaption></figure>`,
    legenda: () => `<div class="au-cx"><h4>Quem está falando?</h4><p class="au-papel">Papel claro com aspas: palavras de quem viveu, com autor, data e fonte.</p><p>Todo o resto é explicação da aula. Quando a conclusão for nossa, e não do autor, o texto avisa.</p></div>`,
    depoimento: b => `<div class="au-fala">${b[1].map(([q, a]) => `<p class="au-dep"><span>${esc(q)}</span><b>${esc(a)}</b></p>`).join("")}<p class="au-fonte">${esc(b[2])}</p></div>`,
    barras: b => `<div class="au-cx"><h4>${esc(b[1])}</h4>${b[2].map(([t, a, z, tot, cor]) => `<div class="au-bar"><p><span>${esc(t)}</span><b>${esc(tot)}</b></p><div><i style="left:${(a / 24 * 100).toFixed(2)}%;width:${((z - a) / 24 * 100).toFixed(2)}%;background:${cor}"></i></div></div>`).join("")}<p class="mut">${esc(b[3])}</p></div>`,
    fluxo: b => `<ol class="au-fluxo">${b[1].map(t => `<li>${esc(t)}</li>`).join("")}</ol>`,
    cartoes: b => b[1].map(([t, x, cor]) => `<div class="au-cx" style="background:${cor}"><h4>${esc(t)}</h4><p>${inline(x)}</p></div>`).join(""),
    lista: b => `<ol class="au-lista">${b[1].map(x => `<li>${inline(x)}</li>`).join("")}</ol>`,
    /* pausa: responde de cabeça, compara e diz se lembrou; o que faltou vira card na Revisão (Estudo.pausaVira) */
    pausa: (b, k, e) => {
      const on = !!(e.ab || {})[k], nt = +(e.nt || {})[k] || 0;
      const n = [[3, "Lembrei"], [2, "Quase"], [1, "Não lembrei"]].map(([v, t]) => `<button data-act="au-nota" data-v="${k}|${v}" aria-pressed="${nt === v}">${t}</button>`).join("");
      return `<div class="au-pausa"><h4>Pare e responda</h4><p>${inline(b[1])}</p>${on ? "" : `<p class="au-como">De cabeça, em voz baixa ou no caderno.</p>`}<button data-act="au-abre" data-v="${k}" aria-expanded="${on}">${on ? "Esconder" : "Comparar com a resposta"}</button>${on ? `<div class="au-resp"><p>${inline(b[2])}</p><p class="au-como">E aí, lembrou?</p><div class="au-notas" role="group" aria-label="Você lembrou?">${n}</div>${nt && nt < 3 ? `<p class="au-como" role="status">${!raiz.Estudo || raiz.Estudo.podeCard(b[1], b[2]) ? "Anotado. Volta amanhã na Revisão." : "Anotado. Refaça esta parte antes das questões."}</p>` : ""}</div>` : ""}</div>`;
    },
    escolha: (b, k, e) => { const n = Math.min(+e.esc || 0, b[2].length - 1), o = b[2][n]; return `<div class="au-cx"><div class="au-abas">${b[2].map((x, i) => `<button data-act="au-esc" data-v="${i}" aria-pressed="${i === n}">${esc(x[0])}</button>`).join("")}</div><p class="mut">${esc(b[1])} ${esc(o[1])}</p><p class="au-chave">${esc(o[2])}</p><p>${esc(o[3])}</p></div>`; },
    questao: (b, k, e) => `<div class="ex-alts">${b[1].map(([l, t]) => `<button class="ex-alt ${e.alt ? (l === b[2] ? "ok" : l === e.alt ? "bad" : "") : ""}" data-act="au-alt" data-v="${l}" ${e.alt ? "disabled" : ""}><b>${l}</b><span>${esc(t)}</span></button>`).join("")}</div>${e.alt ? `<div class="fb ${e.alt === b[2] ? "ok" : "bad"}"><h3>${e.alt === b[2] ? "Isso, letra " + b[2] + "." : "A resposta é a letra " + b[2] + "."}</h3>${b[3].map(p => `<p>${inline(p)}</p>`).join("")}</div>` : ""}`
  };
  const parte = (a, p, e) => a.partes[p].b.map((b, i) => (B[b[0]] || (() => ""))(b, p + "-" + i, e || {})).join("");
  const tipos = a => [...new Set(a.partes.flatMap(p => p.b.map(b => b[0])))];
  const api = { inline, parte, tipos, TIPOS: Object.keys(B) };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Aula = api;
})(typeof self !== "undefined" ? self : this);
