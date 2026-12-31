/* Mudança de aparelho (31/12/2026): um arquivo só com TUDO o que os apps guardam neste navegador (localStorage e IndexedDB, com fotos e áudios),
   comprimido e trancado com um código. Serve para levar os dados do Chrome para o aplicativo Android e como cópia completa.
   Contas separadas da tela; vale no navegador (window.Mudanca) e no Node (testes). */
(function (raiz) {
  "use strict";
  const MARCA = "ATLASMUD1", VOLTAS = 600000, LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", cr = () => raiz.crypto || globalThis.crypto; // sem 0/O e 1/I
  /* só deste aparelho: a ligação dos avisos do Chrome não serve no aplicativo */
  const FICA = k => /^atlas:avisos(:|$)/.test(k);
  /* provas do ENEM que vêm do site: são grandes (115 MB) e a Trilha baixa de novo sozinha. Pacote importado à mão vai junto */
  const BAIXA_DE_NOVO = (b, s, k) => b === "enem-questoes" && s === "kv" && /^pack:enem-\d{4}$/.test(String(k));
  const ehBin = x => x instanceof ArrayBuffer || ArrayBuffer.isView(x), b64 = u => { let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* valor do IndexedDB em JSON sem perder tipo: data, bytes, Blob, Map, Set, NaN e "undefined" ganham uma etiqueta */
  async function guarda(x) {
    if (x === undefined) return { $t: "u" }; if (typeof x === "number" && !isFinite(x)) return { $t: "n", v: String(x) }; if (typeof x === "bigint") return { $t: "i", v: String(x) };
    if (x === null || typeof x !== "object") return x;
    if (x instanceof Date) return { $t: "d", v: isNaN(x) ? null : x.getTime() };
    if (typeof Blob !== "undefined" && x instanceof Blob) return { $t: "b", m: x.type, n: x.name, v: b64(new Uint8Array(await x.arrayBuffer())) };
    if (ehBin(x)) return { $t: "a", c: x.constructor.name, v: b64(x instanceof ArrayBuffer ? new Uint8Array(x) : new Uint8Array(x.buffer, x.byteOffset, x.byteLength)) };
    if (x instanceof Map) return { $t: "m", v: await guarda([...x]) }; if (x instanceof Set) return { $t: "s", v: await guarda([...x]) };
    if (Array.isArray(x)) { const o = []; for (let i = 0; i < x.length; i++) o.push(await guarda(x[i])); return o; }
    const o = {}; for (const k of Object.keys(x)) Object.defineProperty(o, k, { value: await guarda(x[k]), enumerable: true, configurable: true, writable: true }); return "$t" in x ? { $t: "o", v: o } : o;
  }
  function abreValor(x) {
    if (x === null || typeof x !== "object") return x; if (Array.isArray(x)) return x.map(abreValor);
    const plano = y => { const o = {}; for (const k of Object.keys(y)) Object.defineProperty(o, k, { value: abreValor(y[k]), enumerable: true, configurable: true, writable: true }); return o; };
    switch (x.$t) {
      case undefined: return plano(x); case "u": return undefined; case "n": return Number(x.v); case "i": return BigInt(x.v); case "d": return new Date(x.v === null ? NaN : x.v); case "o": return plano(x.v);
      case "b": { const u = deB64(x.v); return x.n ? new File([u], x.n, { type: x.m }) : new Blob([u], { type: x.m }); }
      case "a": { const u = deB64(x.v); return x.c === "ArrayBuffer" ? u.buffer : new (({ Uint8Array, Int8Array, Uint8ClampedArray, Uint16Array, Int16Array, Uint32Array, Int32Array, Float32Array, Float64Array, DataView })[x.c] || Uint8Array)(u.buffer); }
      case "m": return new Map(abreValor(x.v)); case "s": return new Set(abreValor(x.v)); default: throw new Error("tipo desconhecido no arquivo");
    }
  }

  const pr = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  async function lerBanco(idb, nome) {
    const b = await pr(idb.open(nome)), o = { nome, versao: b.version, lojas: [], pulados: 0 };
    try {
      for (const s of [...b.objectStoreNames]) {
        const t = b.transaction(s, "readonly").objectStore(s), l = { nome: s, chave: t.keyPath, auto: t.autoIncrement, idx: [...t.indexNames].map(i => { const x = t.index(i); return { n: i, k: x.keyPath, u: x.unique, m: x.multiEntry }; }), itens: [] };
        /* as chaves primeiro e os valores um a um: a memória do celular não aguenta tudo de uma vez */
        for (const k of await pr(t.getAllKeys())) { if (BAIXA_DE_NOVO(nome, s, k)) { o.pulados++; continue; } l.itens.push([await guarda(k), await guarda(await pr(b.transaction(s, "readonly").objectStore(s).get(k)))]); }
        o.lojas.push(l);
      }
    } finally { b.close(); }
    return o;
  }
  /* tudo o que há neste endereço */
  async function juntar(ls, idb, agora) {
    const o = { tipo: "atlas-mudanca", v: 1, gerado: new Date(agora).toISOString(), ls: {}, bancos: [] };
    for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (!FICA(k)) o.ls[k] = ls.getItem(k); }
    for (const d of await idb.databases()) if (d.name !== "atlas-mudanca") o.bancos.push(await lerBanco(idb, d.name));
    return o;
  }

  /* arquivo: marca, sal, vetor e o conteúdo comprimido e cifrado (AES-GCM; a chave sai do código por PBKDF2) */
  const passa = async (u, f) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(f)).arrayBuffer()), limpaCodigo = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/0/g, "O").replace(/1/g, "I");
  function codigo() { let s = ""; while (s.length < 12) { const x = cr().getRandomValues(new Uint8Array(1))[0]; if (x < 256 - 256 % LETRAS.length) s += LETRAS[x % LETRAS.length]; } return s.replace(/(.{4})(?=.)/g, "$1-"); }
  const chave = async (c, sal) => cr().subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: VOLTAS }, await cr().subtle.importKey("raw", new TextEncoder().encode(limpaCodigo(c)), "PBKDF2", false, ["deriveKey"]), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  async function trancar(dados, cod) {
    const sal = cr().getRandomValues(new Uint8Array(16)), iv = cr().getRandomValues(new Uint8Array(12)), z = await passa(new TextEncoder().encode(JSON.stringify(dados)), new CompressionStream("gzip"));
    return new Blob([MARCA, sal, iv, await cr().subtle.encrypt({ name: "AES-GCM", iv }, await chave(cod, sal), z)], { type: "application/octet-stream" });
  }
  async function destrancar(blob, cod) {
    const u = new Uint8Array(await blob.arrayBuffer()), n = MARCA.length; if (u.length < n + 44 || new TextDecoder().decode(u.subarray(0, n)) !== MARCA) throw new Error("Este não é um arquivo de mudança do ATLAS.");
    let z; try { z = await cr().subtle.decrypt({ name: "AES-GCM", iv: u.subarray(n + 16, n + 28) }, await chave(cod, u.subarray(n, n + 16)), u.subarray(n + 28)); } catch (e) { throw new Error("O código não confere, ou o arquivo chegou incompleto."); }
    const d = JSON.parse(new TextDecoder().decode(await passa(new Uint8Array(z), new DecompressionStream("gzip")))); if (d && d.tipo === "atlas-mudanca" && d.v > 1) throw new Error("Este arquivo é de uma versão mais nova. Atualize o ATLAS e tente de novo."); if (!d || d.tipo !== "atlas-mudanca" || !d.ls || !Array.isArray(d.bancos)) throw new Error("O arquivo não tem os dados do ATLAS."); return d;
  }

  /* põe no aparelho. O que o arquivo não traz fica como está; o que ele traz substitui (a tela guarda antes uma cópia do que havia) */
  async function gravarBanco(idb, d) {
    let b = await pr(idb.open(d.nome)).catch(() => null); const falta = !b || d.lojas.some(l => !b.objectStoreNames.contains(l.nome)), v = b ? Math.max(b.version, d.versao) : d.versao, sobe = b && b.version === v ? v + 1 : v; if (b) b.close();
    if (falta) {
      /* banco recém-criado pelo open de cima, vazio: apaga para nascer com a versão certa. Com conteúdo, só acrescenta as lojas que faltam */
      if (b && !b.objectStoreNames.length) await pr(idb.deleteDatabase(d.nome));
      const r = idb.open(d.nome, b && b.objectStoreNames.length ? sobe : d.versao);
      r.onupgradeneeded = () => d.lojas.forEach(l => { if (r.result.objectStoreNames.contains(l.nome)) return; const s = r.result.createObjectStore(l.nome, Object.assign({ autoIncrement: !!l.auto }, l.chave == null ? {} : { keyPath: l.chave })); l.idx.forEach(i => s.createIndex(i.n, i.k, { unique: i.u, multiEntry: i.m })); });
      b = await new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error("Feche as outras abas do ATLAS e tente de novo.")); });
    } else b = await pr(idb.open(d.nome));
    try { for (const l of d.lojas) for (const [k, x] of l.itens) { const t = b.transaction(l.nome, "readwrite"), s = t.objectStore(l.nome), v2 = abreValor(x); if (l.chave == null) s.put(v2, abreValor(k)); else s.put(v2); await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error || new Error("Falta espaço no aparelho.")); }); } } finally { b.close(); }
  }
  /* textos: tira o que sai e grava primeiro o que diminui, para caber mesmo com o armazenamento quase cheio */
  function gravarLs(ls, novo, sai) { (sai || []).forEach(k => ls.removeItem(k)); const c = Object.keys(novo).filter(k => !FICA(k)).map(k => [k, novo[k].length - (ls.getItem(k) || "").length]); c.sort((a, b) => a[1] - b[1]).forEach(([k]) => { if (ls.getItem(k) !== novo[k]) ls.setItem(k, novo[k]); }); }
  /* os textos primeiro, porque têm o limite menor (5 MB): se não couberem, volta tudo como estava e os bancos nem são tocados */
  async function aplicar(d, ls, idb, sai) {
    const era = {}, novos = []; for (const k of Object.keys(d.ls).concat(sai || [])) if (!FICA(k)) { const v = ls.getItem(k); if (v === null) novos.push(k); else era[k] = v; }
    try { gravarLs(ls, d.ls, sai); } catch (e) { gravarLs(ls, era, novos); throw new Error("Falta espaço no aparelho. Nada mudou aqui: libere espaço e tente de novo."); }
    for (const b of d.bancos) await gravarBanco(idb, b);
  }
  /* voltar a uma cópia: fica exatamente o que havia nela. O que chegou depois sai, menos a ligação dos avisos e as provas baixadas do site */
  async function restaurar(d, ls, idb) {
    const sai = []; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (!FICA(k) && !(k in d.ls)) sai.push(k); }
    await aplicar(d, ls, idb, sai);
    for (const x of await idb.databases()) {
      if (x.name === "atlas-mudanca") continue; const c = d.bancos.find(b => b.nome === x.name), b = await pr(idb.open(x.name));
      try {
        for (const s of [...b.objectStoreNames]) {
          const tem = new Set((((c && c.lojas.find(l => l.nome === s)) || {}).itens || []).map(i => JSON.stringify(i[0]))), t = b.transaction(s, "readonly"), fora = []; for (const k of await pr(t.objectStore(s).getAllKeys())) if (!BAIXA_DE_NOVO(x.name, s, k)) fora.push(k);
          for (const k of fora) if (!tem.has(JSON.stringify(await guarda(k)))) await pr(b.transaction(s, "readwrite").objectStore(s).delete(k));
        }
      } finally { b.close(); }
    }
  }
  /* confere item por item o que ficou gravado com o que veio no arquivo; devolve o que não bateu */
  async function conferir(d, ls, idb) {
    const ruim = []; let n = 0; for (const k of Object.keys(d.ls)) if (!FICA(k)) { n++; if (ls.getItem(k) !== d.ls[k]) ruim.push(k); }
    for (const b of d.bancos) { const a = await lerBanco(idb, b.nome); for (const l of b.lojas) { const m = new Map(((a.lojas.find(x => x.nome === l.nome) || {}).itens || []).map(([k, v]) => [JSON.stringify(k), JSON.stringify(v)])); for (const [k, v] of l.itens) { n++; if (m.get(JSON.stringify(k)) !== JSON.stringify(v)) ruim.push(b.nome + "/" + l.nome + "/" + JSON.stringify(k)); } } }
    return { n, ruim };
  }

  /* o que há, em palavras, sem mostrar conteúdo nenhum (o Destino e o Diário não aparecem pelo nome dos registros) */
  function resumo(d) {
    const j = k => { try { return JSON.parse(d.ls[k]) || {}; } catch (e) { return {}; } }, tam = x => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0), hub = j("atlas:hub"), o = [], p = (n, um, varios) => { if (n) o.push(n + " " + (n === 1 ? um : varios)); };
    const kv = (d.bancos.find(b => b.nome === "enem-questoes") || { lojas: [] }).lojas.find(l => l.nome === "kv"), item = k => ((kv && kv.itens.find(i => i[0] === k)) || [])[1], tr = item("estado") || item("S") || {};
    p(tam(tr.estudo), "sessão de estudo", "sessões de estudo"); p(tam(tr.tent), "questão respondida", "questões respondidas"); p(tam(hub.tasks), "tarefa", "tarefas"); p(tam(hub.habits), "hábito", "hábitos"); p(tam(hub.goals), "meta", "metas"); p(tam(hub.events), "compromisso", "compromissos"); p(tam(j("atlas:treino").sessions), "treino", "treinos"); p(tam(j("atlas:dieta").dias), "dia de dieta", "dias de dieta"); p(tam(j("atlas:ingles").days), "dia de inglês", "dias de inglês");
    const midia = d.bancos.reduce((s, b) => s + b.lojas.reduce((t, l) => t + (l.nome === "fotos" || l.nome === "gravacoes" ? l.itens.length : l.itens.filter(i => /^foto:/.test(String(i[0]))).length), 0), 0); p(midia, "foto ou áudio", "fotos e áudios");
    return o;
  }
  /* há dados da pessoa aqui? Aplicativo recém-aberto só tem o esqueleto: isso não conta. Só olha se existe; não lê o que é */
  function temDados(d) {
    let h = {}; try { h = JSON.parse(d.ls["atlas:hub"]) || {}; } catch (e) { /* sem hub */ } const n = x => (x && typeof x === "object" ? Object.keys(x).length : 0);
    return resumo(d).length > 0 || "atlas:financeiro" in d.ls || "atlas:diario" in d.ls || n(h.destino) > 0 || n(h.contagens) > 0 || n(h.semanas) > 0 || n(h.cerebro && h.cerebro.dias) > 0;
  }
  const M = { juntar, trancar, destrancar, aplicar, restaurar, conferir, resumo, temDados, codigo, limpaCodigo, guarda, abreValor, FICA };
  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.Mudanca = M;
})(typeof window !== "undefined" ? window : globalThis);
