/* Tela do Plano de 6 meses: cartão do Hoje, lista na Trilha, testes no Progresso e a aula em tela cheia (#run).
   A lógica está em logica.js (abrirAula, responderAula, concluirAula...) e o conteúdo em curso.js.
   O estado é lido sempre por X.S(), porque a sincronização pode trocar o objeto no meio de uma aula.
   As gravações dos testes ficam só neste aparelho, no IndexedDB "atlas-ingles-audio"; as das aulas não são guardadas. */
window.InglesCursoTela = function (X) {
  "use strict";
  const { esc, dk, MV, aviso } = X, L = window.InglesLogica, C = window.InglesCurso, el = document.getElementById("run");
  const cur = () => X.S().curso, reg = id => cur().aulas[id] || null, NUM = C.AULAS.filter(a => a.id !== "t0").map(a => a.id);
  const rot = a => (a.id === "t0" ? "Teste inicial" : "Aula " + (NUM.indexOf(a.id) + 1)), AREA = { frases: "Frases", ouvir: "Ouvir", ler: "Ler" };
  const md = l => { let h = "", ul = false; l.forEach(x => { const li = x.startsWith("- "), t = esc(x.replace(/^(- |## )/, "")).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); if (li !== ul) { h += li ? "<ul>" : "</ul>"; ul = li; } h += li ? "<li>" + t + "</li>" : x.startsWith("## ") ? "<h4>" + t + "</h4>" : "<p>" + t + "</p>"; }); return h + (ul ? "</ul>" : ""); };
  const bot = (a, t, c, d) => `<button class="btn ${c || ""}" data-c="${a}" ${d || ""}>${t}</button>`;
  const embaralha = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const frase = s => s.charAt(0).toUpperCase() + s.slice(1) + (/^(what|do|does|are|is|can|who|did)\b/i.test(s) ? "?" : ".");

  /* ---------- voz do celular ---------- */
  const SS = window.speechSynthesis; let guardaVoz = [];
  function vozes() { try { const v = SS.getVoices().filter(x => /^en/i.test(x.lang)); const us = v.filter(x => /US/i.test(x.lang)); return us.concat(v.filter(x => !us.includes(x))); } catch (e) { return []; } }
  if (SS) try { SS.getVoices(); } catch (e) { }
  function calar() { try { if (SS) SS.cancel(); } catch (e) { } }
  function falar(linhas, vel) {
    if (!SS || typeof SpeechSynthesisUtterance === "undefined") { aviso("Este navegador não tem voz. Abra pelo Chrome."); return; }
    calar(); const v = vozes(), quem = []; guardaVoz = linhas.map(([q, t]) => {
      if (!quem.includes(q)) quem.push(q); const n = quem.indexOf(q), u = new SpeechSynthesisUtterance(t);
      u.lang = "en-US"; if (v.length) { u.voice = v[n % v.length]; u.lang = u.voice.lang; } u.rate = vel || .95; u.pitch = n ? .8 : 1.1;
      u.onerror = e => { if (!["canceled", "interrupted"].includes(e.error)) aviso("A voz em inglês não funcionou neste aparelho."); }; return u;
    }); guardaVoz.forEach(u => SS.speak(u));
  }

  /* ---------- gravações dos testes (IndexedDB, só neste aparelho) ---------- */
  const banco = () => new Promise((ok, no) => { const r = indexedDB.open("atlas-ingles-audio", 1); r.onupgradeneeded = () => r.result.createObjectStore("gravacoes", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const pedido = async (modo, fn) => { const b = await banco(); try { return await new Promise((ok, no) => { const t = b.transaction("gravacoes", modo), r = fn(t.objectStore("gravacoes")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { b.close(); } };
  const guardarAudio = g => pedido("readwrite", s => s.put(g)), listarAudio = () => pedido("readonly", s => s.getAll());

  /* ---------- aula ---------- */
  let A = null, T = null, G = null;   // A: aula aberta { id, confirma, fim } · T: passo na tela · G: gravação em curso
  const passos = () => L.passosAula(C, A.id, reg(A.id)), teste = () => C.aula(A.id).tipo === "teste";
  const conta = p => ["q", "f", "dit"].includes(p.k);
  function tempo() { if (!A || A.fim || !T) return; const s = Math.max(0, Math.min(600, Math.round((Date.now() - T.t0) / 1000))); T.t0 = Date.now(); const r = reg(A.id); if (r) r.seg += s; X.day().app += s; }
  function abrir(id) {
    X.addUnitTime(); const r = L.abrirAula(C, cur(), id, dk(), Date.now()); if (!r) return;
    A = { id }; const ps = passos(); while (r.i < ps.length - 1 && conta(ps[r.i].p) && r.r[ps[r.i].ch]) r.i++;
    X.save(); el.classList.add("open"); document.body.style.overflow = "hidden"; entrar();
  }
  function fechar() { tempo(); if (G && G.tst) reg(A.id).r[T.it.ch] = Object.assign({}, reg(A.id).r[T.it.ch], { seg: Math.max(1, Math.round((Date.now() - G.ini) / 1000)) }); if (A && !A.fim) X.save(); pararGrav(true); calar(); A = T = null; el.classList.remove("open"); el.innerHTML = ""; document.body.style.overflow = ""; X.render(); }
  function entrar() {
    const ps = passos(), r = reg(A.id); if (r.i >= ps.length) return acabar();
    const it = ps[r.i], p = it.p; T = { it, t0: Date.now(), feito: false, built: [], pick: null };
    if (p.k === "q") T.ordem = embaralha(p.o.map((_, i) => i));
    if (p.k === "f" || p.k === "dit") T.toks = embaralha(p.en[0].split(" ").concat(p.x).map((t, i) => ({ t, i })));
    if (p.k === "fala" && r.r[it.ch]) T.fala = r.r[it.ch];
    desenhar(); el.scrollTop = 0; if (p.k === "dit") falar([["", frase(p.en[0])]]); if (T.fala) recuperarAudio();
  }
  function avancar(n) { calar(); pararGrav(true); tempo(); reg(A.id).i += n || 1; reg(A.id).em = Date.now(); X.save(); entrar(); }
  function acabar() {
    const id = A.id, r = L.concluirAula(C, cur(), id, dk(), Date.now()), d = X.day(); if (!d.done) { d.done = true; d.kind = "curso"; }
    A.fim = r; A.erros = passos().filter(x => conta(x.p) && reg(id).r[x.ch] && !reg(id).r[x.ch].ok && !reg(id).r[x.ch].pulou); X.save(); desenhar(); el.scrollTop = 0; MV.celebrar(X.cores, C.aula(id).tipo !== "teste");
  }
  function responder(resp) { L.responderAula(cur(), A.id, T.it, resp, dk(), Date.now()); X.save(); }
  /* o texto ou o áudio de onde a pergunta saiu: o mais próximo para trás */
  function origem(k) { const ps = C.aula(A.id).passos; for (let i = +T.it.ch; i >= 0; i--) if (ps[i].k === k) return ps[i]; return null; }
  const montada = () => T.built.map(i => T.toks.find(x => x.i === i).t).join(" ");

  /* ---------- desenho ---------- */
  const palavras = t => esc(t).replace(/&(?:quot|#39|amp);|[A-Za-zÀ-ÿ]+(?:&#39;[A-Za-z]+|-[A-Za-z]+)*/g, m => (m[0] === "&" ? m : `<span class="pl" data-c="pal" data-p="${m}">${m}</span>`));
  const somBts = ch => `<div class="foot som">${bot("som", "▶ Ouvir", "ghost", `data-o="${ch}"`)}${bot("som", "Devagar", "ghost", `data-o="${ch}" data-v="1"`)}</div>`;
  const textoH = p => `<div class="passage">${p.p.map(x => `<p>${palavras(x)}</p>`).join("")}</div>`;
  function desenhar() {
    const a = C.aula(A.id), ps = passos(), r = reg(A.id), pct = A.fim ? 100 : Math.round(r.i / ps.length * 100);
    el.innerHTML = `<div class="rtop"><div class="wrap"><div class="rbar"><span class="t">${rot(a)} · ${esc(a.foco)}</span><span class="k">${A.fim ? "" : r.i + 1 + " de " + ps.length}</span><button class="x" data-c="sair" aria-label="Sair">×</button></div></div><div class="prog"><i style="width:${pct}%"></i></div></div><div class="rbody curso">${A.fim ? fimH() : passoH()}</div><div id="palb" hidden></div>`;
  }
  function passoH() {
    const p = T.it.p, seg = bot("prox", "Continuar"); let h = T.it.rev ? `<p class="k">Revisão rápida · você errou antes</p>` : "";
    if (p.k === "nota") return h + `<h2>${esc(p.t)}</h2><div class="expl">${md(p.l)}</div><div class="foot">${seg}</div>`;
    if (p.k === "ler") return h + `<p class="k">Leia uma vez inteiro. Depois, toque numa palavra para ver a tradução.</p><h2>${esc(p.t)}</h2>${textoH(p)}${teste() ? "" : somBts("ler")}<div class="foot">${bot("prox", "Ir às perguntas")}</div>`;
    if (p.k === "ouvir") return h + `<p class="k">Só áudio, sem texto</p><h2>${esc(p.t)}</h2><p class="expl">${teste() ? "Ouça até duas vezes antes de responder." : "Ouça uma vez para pegar a ideia e outra para os detalhes. O texto aparece depois das perguntas."}</p>${somBts("ouvir")}<div class="foot">${bot("prox", "Responder")}</div><p><button class="lnk" data-c="semsom">Estou sem som: pular a parte de ouvir</button></p>`;
    if (p.k === "q") return h + qH(p);
    if (p.k === "f" || p.k === "dit") return h + fraseH(p);
    if (p.k === "trans") { const o = origem("ouvir"), v = (reg(A.id).r[T.it.ch] || {}).perd || []; return h + `<p class="k">Agora com o texto</p><h2>Onde você se perdeu?</h2><p class="expl">Marque as frases que não pegou e ouça só elas de novo, lendo junto.</p>${o.f.map((x, i) => `<div class="fr ${v.includes(i) ? "on" : ""}">${x[0] ? `<span class="k">${esc(x[0])}</span>` : ""}<p>${palavras(x[1])}</p><div class="tools"><button class="lnk" data-c="linha" data-i="${i}">▶ Ouvir</button><button class="lnk" data-c="perdi" data-i="${i}" aria-pressed="${v.includes(i)}">${v.includes(i) ? "✓ Me perdi aqui" : "Me perdi aqui"}</button></div></div>`).join("")}<div class="foot">${seg}</div>`; }
    if (p.k === "video") { const v = (reg(A.id).r[T.it.ch] || {}).a || [], ant = (reg(A.id).res.slice().reverse().map(x => ((x.r || {})[T.it.ch] || {}).a).find(x => x && x.some(Boolean)) || []); return h + `<p class="k">Vídeo de verdade · ${esc(p.canal)}</p><h2>${esc(p.t)}</h2><p class="expl">${esc(p.ate)} A fala é em velocidade normal: entender metade já é bom.</p><div class="vthumb"><a href="https://www.youtube.com/watch?v=${p.id}" target="_blank" rel="noopener"><span>▶</span>Abrir no YouTube</a></div>${p.tar.map((t, i) => `<label class="k" for="vt${i}">${esc(t)}</label><textarea id="vt${i}" data-vt="${i}" rows="2">${esc(v[i] || "")}</textarea>${ant[i] ? `<p class="note">Da outra vez: ${esc(ant[i])}</p>` : ""}`).join("")}<div class="foot">${seg}</div><p class="note">Sem tempo ou sem internet? Pode continuar e ver depois.</p>`; }
    if (p.k === "papo") return h + `<p class="k">Conversa${p.cena ? " · " + esc(p.cena) : ""}</p><div class="fala-ele"><p>${palavras(p.ele)}</p><button class="lnk" data-c="ele">▶ Ouvir</button><details><summary>Tradução</summary><p>${esc(p.pt)}</p></details></div>${T.feito ? `<p class="k">Duas respostas possíveis</p>${p.r.map((x, i) => `<div class="fr"><p>${palavras(x)}</p><button class="lnk" data-c="resp" data-i="${i}">▶ Ouvir e repetir</button></div>`).join("")}${notaH()}` : `<p class="expl"><b>Responda em voz alta, com uma frase inteira.</b> Vale errar e vale ganhar tempo.</p><div class="foot">${bot("feito", "Já respondi")}</div>`}`;
    if (p.k === "ia") return h + `<p class="k">Opcional</p><h2>${esc(p.t)}</h2><p class="expl">Copie o pedido e cole no Gemini. No modo de voz fica melhor ainda. Se não quiser, é só continuar.</p><pre class="prompt">${esc(p.txt)}</pre><div class="foot">${bot("copiar", "Copiar pedido", "ghost")}${seg}</div>`;
    if (p.k === "fala") return h + falaH(p);
    return h + `<div class="foot">${seg}</div>`;
  }
  const notaH = () => `<p class="k" style="margin-top:18px">Como saiu?</p><div class="conf">${[["bem", "Saiu bem"], ["esforco", "Com esforço"], ["travei", "Travei"]].map(x => `<button data-c="nota" data-n="${x[0]}">${x[1]}</button>`).join("")}</div>`;
  function qH(p) {
    let h = "";
    if (p.tx) h += `<details><summary>Reler o texto</summary>${textoH(origem("ler"))}</details>`;
    if (p.ou) h += somBts("ouvir");
    if (p.c) h += `<p class="passage ctxq">${esc(p.c).replace(/\[\[(.+?)\]\]/g, '<b class="hlt">$1</b>')}</p>`;
    h += `<p class="qp">${esc(p.p)}</p><div class="opts">${T.ordem.map(i => `<button class="opt ${T.feito ? (i === p.a ? "right" : i === T.pick ? "wrong" : "") : ""}" data-c="op" data-i="${i}" ${T.feito ? "disabled" : ""}>${esc(p.o[i])}</button>`).join("")}</div>`;
    if (T.feito) h += `<div class="why"><b class="${T.ok ? "ok" : "no"}">${T.ok ? "Certo." : "Ainda não."}</b> ${esc(p.w)}</div><div class="foot">${bot("prox", "Continuar")}</div>`;
    return h;
  }
  function fraseH(p) {
    const dit = p.k === "dit"; let h = dit ? `<p class="k">Ditado · monte o que ouviu</p>${somBts("dit")}` : `<p class="k">Monte em inglês · sobram palavras</p><p class="qp">${esc(p.pt)}</p>`;
    h += `<div class="tokens ans ${T.feito ? (T.ok ? "right" : "wrong") : ""}">${T.built.length ? T.built.map((i, n) => `<button class="tok" data-c="tira" data-i="${n}" ${T.feito ? "disabled" : ""}>${esc(T.toks.find(x => x.i === i).t)}</button>`).join("") : `<span class="k">Toque nas palavras, na ordem</span>`}</div>`;
    if (!T.feito) return h + `<div class="tokens bankw">${T.toks.map(t => `<button class="tok ${T.built.includes(t.i) ? "used" : ""}" data-c="poe" data-i="${t.i}" ${T.built.includes(t.i) ? "disabled" : ""}>${esc(t.t)}</button>`).join("")}</div><div class="foot">${bot("conf", "Conferir", "", T.built.length ? "" : "disabled")}</div>${dit ? `<p><button class="lnk" data-c="semsom1">Estou sem som: pular</button></p>` : ""}`;
    return h + `<div class="why"><b class="${T.ok ? "ok" : "no"}">${T.ok ? "Certo." : "Ainda não."}</b> ${T.ok ? "" : `O certo é: <b>${esc(frase(p.en[0]))}</b> `}${esc(dit ? p.pt : p.w)}</div><p class="expl">Agora diga a frase em voz alta.</p><div class="foot">${bot("dizer", "▶ Ouvir e repetir", "ghost")}${bot("prox", "Continuar")}</div>`;
  }
  function falaH(p) {
    const tst = teste(); let h = `<p class="k">Sua vez de falar · até ${p.seg} segundos</p><h2>${esc(p.p)}</h2><p class="expl">${esc(p.pt)}</p>${p.com.length ? `<p class="k">Para começar</p><div class="chips">${p.com.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : ""}`;
    if (G) return h + `<div class="big" id="crono" role="timer">0 s</div><p class="note">${G.mr ? "Gravando." : "Sem gravação, só o tempo."} Travou? Diga "Let me think" e siga.</p><div class="foot">${bot("parar", "Parar")}</div>`;
    if (!T.fala) return h + `<div class="foot">${bot("gravar", "Gravar minha fala")}${bot("semgravar", "Falar sem gravar", "ghost")}</div><p class="note">${tst ? "Nos testes, a gravação fica guardada só neste aparelho." : "Nas aulas, a gravação serve para você se ouvir agora e não fica guardada."}</p><p><button class="lnk" data-c="pulafala">Não posso falar agora</button></p>`;
    h += `<p class="expl">Você falou por <b>${T.fala.seg} s</b>.</p>${T.url ? `<audio controls src="${T.url}"></audio>` : ""}<p><button class="lnk" data-c="denovo">Falar de novo</button></p>`;
    if (!tst) return h + notaH();
    return h + `<div class="step"><span>Quantas vezes travou?</span><span class="ctl"><button data-c="trav" data-i="-1" aria-label="Menos uma">−</button><output>${T.fala.trav || 0}</output><button data-c="trav" data-i="1" aria-label="Mais uma">+</button></span></div><label class="k" for="ftxt">Escreva o que você disse, com os erros mesmo (dá para ditar pelo teclado)</label><textarea id="ftxt" rows="5" lang="en">${esc(T.fala.txt || "")}</textarea><p class="note" id="fpal">${L.contarPalavras(T.fala.txt)} palavras</p><div class="foot">${bot("prox", "Terminar o teste")}</div>`;
  }
  const certa = p => (p.k === "q" ? p.o[p.a] : frase(p.en[0]));
  function fimH() {
    const a = C.aula(A.id), f = A.fim, px = L.proximaAula(C, cur()), nx = px && px.id !== "t0" ? px : null;
    let h = `<p class="k">${rot(a)} · ${Math.max(1, Math.round(f.seg / 60))} min</p><h2>${a.tipo === "teste" ? "Teste guardado" : "Aula concluída"}</h2><div class="score">${f.ok}<span style="font-size:.4em;color:var(--mute)"> de ${f.n}</span></div>`;
    if (a.tipo === "teste") h += areasH(f) + `<p class="expl">${esc(decide(a, f))}</p><div class="foot">${bot("copres", "Copiar resultado", "ghost")}</div>`;
    else h += `<p class="expl">${A.erros.some(x => !x.p.tx && !x.p.ou) ? "As frases e formas que você errou voltam na revisão das próximas aulas." : "Nada para rever desta vez."}</p>`;
    if (A.erros.length) h += `<h3 class="sub">Para olhar de novo</h3>${A.erros.map(x => `<div class="err"><div>${esc(x.p.p || x.p.pt)}</div><div class="a">${esc(certa(x.p))}</div><div class="k">${esc(x.p.w || "")}</div></div>`).join("")}`;
    return h + `<div class="foot">${bot("sair", "Voltar ao início")}${nx && a.id === "t0" ? bot("abrir", "Começar a " + rot(nx), "ghost", `data-id="${nx.id}"`) : ""}</div>`;
  }
  const areasH = f => Object.keys(AREA).map(k => { const x = (f.ar || {})[k] || [0, 0], p = x[1] ? Math.round(x[0] / x[1] * 100) : null; return `<div class="hb"><div><div class="t">${AREA[k]}</div><div class="track"><i style="width:${p || 0}%"></i></div></div><div class="v">${p === null ? "–" : p + "%"}</div></div>`; }).join("") + (f.fala ? `<p class="note">Fala: ${f.fala.seg} s${f.fala.pal ? " · " + f.fala.pal + " palavras" : ""}${f.fala.trav != null ? " · travou " + f.fala.trav + "x" : ""}</p>` : "");
  function decide(a, f) {
    const d = L.decisaoTeste(f), fr = AREA[d.fraca]; if (d.pct === null) return "Sem respostas suficientes para calcular.";
    if (a.id === "t0") return `Seu ponto de partida é ${d.pct}%. Daqui a 4 semanas você compara.` + (d.pct >= 90 ? " Foi alto: se as primeiras aulas parecerem fáceis demais, peça ao Claude para ajustar o nível." : "");
    return d.tipo === "avanca" ? `${d.pct}%: pode seguir para o Bloco 2.` : d.tipo === "avanca-revendo" ? `${d.pct}%: siga, revendo os erros. O ponto mais fraco foi ${fr}.` : `${d.pct}%: repita uma semana só do que falhou, começando por ${fr}. As aulas ficam na aba Trilha.`;
  }
  const ultimo = id => { const r = reg(id); return r && r.res.length ? r.res[r.res.length - 1] : null; };
  function textoRes() { return C.AULAS.filter(a => a.tipo === "teste" && ultimo(a.id)).map(a => { const f = ultimo(a.id); return `${a.t} (${f.d.split("-").reverse().join("/")}): ` + Object.keys(AREA).map(k => `${AREA[k]} ${f.ar[k][0]}/${f.ar[k][1]}`).join(", ") + (f.fala ? `. Fala: ${f.fala.seg} s, ${f.fala.pal} palavras, travou ${f.fala.trav == null ? "?" : f.fala.trav}x.${f.fala.txt ? ' Disse: "' + f.fala.txt + '"' : ""}` : ""); }).join("\n"); }
  async function copiar(t) { try { await navigator.clipboard.writeText(t); aviso("Copiado."); } catch (e) { aviso("Não deu para copiar. Selecione o texto."); } }

  /* ---------- gravação ---------- */
  function pararGrav(descarta) { if (!G) return; const g = G; G = null; clearInterval(g.t); g.descarta = descarta; if (g.mr && g.mr.state !== "inactive") g.mr.stop(); else if (!descarta) falou(g, null); }
  function falou(g, blob) {
    if (!A || !T || T !== g.T) return; const s = Math.max(1, Math.round((g.fim - g.ini) / 1000)), r = reg(A.id);
    T.fala = Object.assign({}, r.r[T.it.ch] || {}, { seg: s }); if (T.url) URL.revokeObjectURL(T.url); T.url = blob ? URL.createObjectURL(blob) : null;
    if (teste()) { r.r[T.it.ch] = T.fala; X.save(); }
    desenhar();
  }
  async function iniciarGrav(grava) {
    if (G || !T) return; const meu = T, g = { T: meu, mr: null, ini: 0, tst: teste(), aula: A.id, volta: reg(A.id).res.length }; calar();
    if (grava) {
      let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); const mr = new MediaRecorder(st), pd = []; mr.ondataavailable = e => { if (e.data && e.data.size) pd.push(e.data); };
        mr.onstop = () => { st.getTracks().forEach(t => t.stop()); const blob = new Blob(pd, { type: mr.mimeType || "audio/webm" });
          if (g.tst && blob.size) guardarAudio({ id: g.aula + "|" + g.ini, aula: g.aula, volta: g.volta, em: g.ini, seg: Math.max(1, Math.round((g.fim - g.ini) / 1000)), blob }).catch(() => aviso("Não deu para guardar a gravação neste aparelho."));   // vale também se a pessoa sair no meio
          if (!g.descarta) falou(g, blob); }; g.mr = mr; }
      catch (e) { if (st) st.getTracks().forEach(t => t.stop()); aviso("Sem acesso ao microfone. Use Falar sem gravar."); return; }
      if (T !== meu || G) { st.getTracks().forEach(t => t.stop()); return; } g.mr.start();
    }
    g.ini = g.fim = Date.now(); G = g; desenhar();
    g.t = setInterval(() => { g.fim = Date.now(); const s = Math.floor((g.fim - g.ini) / 1000), c = document.getElementById("crono"); if (c) c.textContent = s + " s"; if (s >= meu.it.p.seg) pararGrav(false); }, 250);
  }
  async function recuperarAudio() { const meu = T, id = A.id, v = reg(id).res.length; try { const l = (await listarAudio()).filter(g => g.aula === id && g.volta === v).sort((a, b) => b.em - a.em); if (l[0] && T === meu && !T.url && !G) { T.url = URL.createObjectURL(l[0].blob); desenhar(); } } catch (e) { } }

  /* ---------- toques na aula ---------- */
  function conferir(ok, resp) { T.ok = ok; T.feito = true; responder(Object.assign({ ok }, resp)); if (teste()) { MV.vibrar(10); avancar(); return; } desenhar(); MV.vibrar(ok ? 15 : [30, 40, 30]); MV.depois(T.it.p.k === "q" ? "#run .opt.right" : "#run .tokens.ans", ok ? "mv-pop mv-anel" : "mv-entra"); }
  el.addEventListener("click", e => {
    if (!A) return; const b = e.target.closest("[data-c]"), pb = document.getElementById("palb"); if (!b) { if (pb) pb.hidden = true; return; }
    const a = b.dataset.c, i = +b.dataset.i, p = T && T.it.p;
    if (a === "pal") { const w = b.dataset.p, t = C.G[w.toLowerCase()]; pb.innerHTML = `<b>${esc(w)}</b> ${t ? esc(t) : "nome próprio"}`; pb.hidden = false; if (!teste()) falar([["", w]]); return; }
    if (pb) pb.hidden = true;
    if (a === "sair") return fechar();
    if (a === "abrir") { const id = b.dataset.id; A = T = null; return abrir(id); }
    if (a === "copres") return copiar(textoRes());
    if (A.fim) return;
    if (a === "prox") return avancar();
    if (a === "op" && !T.feito) { T.pick = i; return conferir(i === p.a, { p: i }); }
    if (a === "poe" && !T.feito) { T.built.push(i); desenhar(); return MV.depois("#run .tokens.ans .tok:last-child", "mv-pop"); }
    if (a === "tira" && !T.feito) { T.built.splice(i, 1); return desenhar(); }
    if (a === "conf" && !T.feito && T.built.length) { const m = montada(); return conferir(L.fraseCerta(p, m), { t: m }); }
    if (a === "som") { const v = b.dataset.v ? .7 : .95; return falar(b.dataset.o === "dit" ? [["", frase(p.en[0])]] : b.dataset.o === "ler" ? origem("ler").p.map(x => ["", x]) : origem("ouvir").f, v); }
    if (a === "dizer") return falar([["", frase(p.en[0])]], .85);
    if (a === "linha") return falar([origem("ouvir").f[i]], .8);
    if (a === "ele") return falar([["", p.ele]]);
    if (a === "resp") return falar([["", p.r[i]]], .85);
    if (a === "perdi") { const r = reg(A.id).r, v = ((r[T.it.ch] || {}).perd || []).slice(), j = v.indexOf(i); if (j < 0) v.push(i); else v.splice(j, 1); responder({ perd: v }); const y = el.scrollTop; desenhar(); el.scrollTop = y; return; }
    if (a === "semsom") { const ps = passos(), r = reg(A.id); let n = 1; while (ps[r.i + n] && ps[r.i + n].p.ou) { L.responderAula(cur(), A.id, ps[r.i + n], { ok: true, pulou: true }, dk(), Date.now()); n++; } return avancar(n); }
    if (a === "semsom1") { reg(A.id).r[T.it.ch] = { ok: false, pulou: true }; return avancar(); }
    if (a === "feito") { T.feito = true; return desenhar(); }
    if (a === "nota") { responder(Object.assign({}, T.fala || {}, { n: b.dataset.n })); return avancar(); }
    if (a === "copiar") return copiar(p.txt);
    if (a === "gravar") return iniciarGrav(true);
    if (a === "semgravar") return iniciarGrav(false);
    if (a === "parar") { G.fim = Date.now(); return pararGrav(false); }
    if (a === "denovo") { T.fala = null; return desenhar(); }
    if (a === "pulafala") return avancar();
    if (a === "trav") { T.fala = Object.assign({}, reg(A.id).r[T.it.ch] || T.fala); T.fala.trav = Math.max(0, (T.fala.trav || 0) + i); responder(T.fala); const y = el.scrollTop; desenhar(); el.scrollTop = y; }
  });
  el.addEventListener("input", e => {
    if (!A || !T || A.fim) return; const r = reg(A.id).r;
    if (e.target.id === "ftxt") { T.fala = Object.assign({}, r[T.it.ch] || T.fala, { txt: e.target.value.slice(0, 3000) }); responder(T.fala); document.getElementById("fpal").textContent = L.contarPalavras(T.fala.txt) + " palavras"; }
    else if (e.target.dataset.vt) { const v = ((r[T.it.ch] || {}).a || []).slice(); v[+e.target.dataset.vt] = e.target.value.slice(0, 1000); responder({ a: Array.from(v, x => x || "") }); }
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && A && !A.fim) { calar(); tempo(); X.save(); } });

  /* ---------- cartões das abas ---------- */
  const feitaHoje = () => C.AULAS.find(a => a.tipo !== "teste" && ((reg(a.id) || {}).res || []).some(r => r.d === dk()));
  function cardHoje() {
    const px = L.proximaAula(C, cur()), hj = feitaHoje();
    if (!px) return `<section class="card session"><p class="k">Plano de 6 meses</p><h2>Bloco 1 concluído</h2><p>Copie o resultado do teste e mande para o Claude: o Bloco 2 é feito em cima dele.</p>${bot("copres", "Copiar resultado", "red")}</section>`;
    const aulaSeg = px.id === "t0" ? C.AULAS.find(a => a.id !== "t0" && !(reg(a.id) || {}).fim) : px, r = reg(px.id), and = r && r.aberta;
    if (hj && (px.id === "t0" || !and)) return `<section class="card session"><p class="k">Aula de hoje</p><h2>Feita. ${esc(hj.t)}</h2><p>Faltam só os 10 minutos do Duolingo. A próxima é <b>${esc(px.id === "t0" ? "o teste inicial" : rot(px) + ": " + px.t)}</b>.</p><button class="lnk" data-c="abrir" data-id="${px.id}">Fazer agora mesmo assim</button></section>`;
    if (px.id === "t0") return `<section class="card session"><p class="k">Plano de 6 meses · primeiro passo</p><h2>Teste inicial</h2><p>A foto de hoje, para você comparar a cada 4 semanas.</p><ul class="parts"><li><span>10 frases, um áudio, um texto</span><span>~10 min</span></li><li><span>1 minuto falando</span><span>~2 min</span></li></ul>${bot("abrir", and ? "Continuar o teste" : "Fazer o teste", "red", 'data-id="t0"')}${aulaSeg ? `<p class="swap">Quer estudar já? <button class="lnk" data-c="abrir" data-id="${aulaSeg.id}">Ir direto para a ${rot(aulaSeg)}</button></p>` : ""}</section>`;
    const s = C.BLOCOS.find(b => b.id === px.bloco).semanas[px.sem - 1], n = and ? L.passosAula(C, px.id, r).length : px.passos.length;
    return `<section class="card session"><p class="k">Bloco 1 · Semana ${px.sem} de 4 · ${esc(s.t)}</p><h2>${esc(px.t)}</h2><ul class="parts"><li><span>${rot(px)} · ${esc(px.foco)}</span><span>~${px.min} min</span></li><li><span>${esc(s.regra)}</span><span>${esc(s.con)}</span></li></ul>${and ? `<p class="note">Você parou no passo ${Math.min(r.i + 1, n)} de ${n}.</p>` : ""}${bot("abrir", and ? "Continuar a aula" : "Começar a aula", "red", `data-id="${px.id}"`)}</section>`;
  }
  function trilha() {
    const px = L.proximaAula(C, cur()), linha = a => { const r = reg(a.id), u = ultimo(a.id); return `<button class="row" data-c="abrir" data-id="${a.id}"><span class="n">${a.id === "t0" ? "•" : NUM.indexOf(a.id) + 1}</span><span>${esc(a.t)}<small>${esc(a.foco)} · ${a.min} min</small></span>${r && r.aberta ? `<span class="pill try">Em andamento</span>` : u ? `<span class="pill done">${u.ok}/${u.n}</span>` : a === px ? `<span class="pill next">Próxima</span>` : ""}</button>`; };
    return `<h2 style="font-size:36px">Plano de 6 meses</h2><p class="note">6 blocos de 4 semanas, 5 aulas de 20 min por semana. Faltou um dia? Continue de onde parou.</p><div class="list">${linha(C.AULAS[0])}</div>` + C.BLOCOS.map((b, i) => `<h3 class="lv">Bloco ${i + 1} <span class="k">${esc(b.t)} · ${esc(b.d)}</span></h3>` + (b.semanas ? b.semanas.map((s, j) => `<details class="card sem" ${(px && px.bloco === b.id ? px.sem === j + 1 : false) || (px && px.id === "t0" && !i && !j) ? "open" : ""}><summary>Semana ${j + 1}: ${esc(s.t)}</summary><div class="list">${s.dias.map(linha).join("")}</div></details>`).join("") : `<p class="note">${esc(b.ctx)}. Entra depois do teste do bloco anterior.</p>`)).join("");
  }
  function progresso() {
    const ts = C.AULAS.filter(a => a.tipo === "teste" && ultimo(a.id)), n = NUM.filter(id => (reg(id) || {}).fim).length, rv = L.revCurso(C, cur(), "9999-12-30").length;
    return `<section class="card"><p class="k">Plano de 6 meses</p><div class="big">${n}<span style="font-size:.5em;color:var(--mute)"> de ${NUM.length} aulas do Bloco 1</span></div><p class="note">${rv ? rv + (rv === 1 ? " item volta" : " itens voltam") + " na revisão das próximas aulas." : "Nenhum erro esperando revisão."}</p>${ts.length ? ts.map(a => `<h3 class="sub">${esc(a.t)} <span class="k">${ultimo(a.id).d.split("-").reverse().join("/")}</span></h3>${areasH(ultimo(a.id))}<p class="note">${esc(decide(a, ultimo(a.id)))}</p>`).join("") + bot("copres", "Copiar resultado", "ghost") : `<p class="note">O teste inicial aparece aqui, para comparar com o do fim do bloco.</p>`}<div id="gravs"></div></section>`;
  }
  let urls = [];
  async function gravacoes() {
    const alvo = document.getElementById("gravs"); if (!alvo) return; let l = []; try { l = await listarAudio(); } catch (e) { }
    if (!l.length || !document.body.contains(alvo)) return; urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    alvo.innerHTML = `<h3 class="sub">Suas gravações</h3><p class="note">Ficam só neste aparelho e não entram no Exportar nem na sincronização. Baixe para ter uma cópia.</p>` + l.sort((a, b) => a.em - b.em).map(g => { const u = URL.createObjectURL(g.blob), a = C.aula(g.aula), ext = /mp4/.test(g.blob.type) ? "m4a" : /ogg/.test(g.blob.type) ? "ogg" : "webm"; urls.push(u); return `<div class="err"><div class="k">${esc(a ? a.t : g.aula)} · ${new Date(g.em).toLocaleDateString("pt-BR")} · ${g.seg} s</div><audio controls src="${u}"></audio><p><a href="${u}" download="ingles-${esc(g.aula)}-${dk(new Date(g.em))}.${ext}">Baixar</a></p></div>`; }).join("");
  }
  document.getElementById("view").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; if (b.dataset.c === "abrir") abrir(b.dataset.id); else if (b.dataset.c === "copres") copiar(textoRes()); });
  return { cardHoje, trilha, progresso, gravacoes, aberta: () => !!A };
};
