/* Sincronização dos apps do ATLAS por um repositório privado do GitHub.
   Cada app guarda um arquivo JSON (ex.: atlas/hub.json). A chave do GitHub fica só no aparelho (localStorage).
   Funciona no navegador (window.AtlasSync) e no Node (require), para os testes. */
(function (raiz) {
  "use strict";
  const REPO_PADRAO = "oLealsp/enem-dados";
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { } }
  };

  /* texto UTF-8 <-> base64 (a API do GitHub usa base64) */
  function paraBase64(txt) {
    const b = new TextEncoder().encode(txt); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function deBase64(b64) {
    const s = atob(String(b64).replace(/\s/g, ""));
    return new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)));
  }
  const tokenValido = t => /^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(String(t || "").trim());

  const S = {
    REPO_PADRAO, paraBase64, deBase64, tokenValido,
    /* a chave colada no ATLAS; se não houver, usa a que já foi colada na Trilha (mesmo endereço) */
    token: () => ls.get("atlas:sync-token") || ls.get("sync-token") || "",
    origemToken: () => (ls.get("atlas:sync-token") ? "atlas" : (ls.get("sync-token") ? "trilha" : "")),
    definirToken: t => ls.set("atlas:sync-token", String(t || "").trim()),
    repo: () => ls.get("atlas:sync-repo") || REPO_PADRAO,
    fetch: (u, o) => fetch(u, o),

    async pedir(caminho, opt) {
      opt = opt || {};
      const r = await S.fetch("https://api.github.com/repos/" + S.repo() + "/contents/" + caminho, {
        method: opt.m || "GET", cache: "no-store",
        headers: Object.assign({ Authorization: "Bearer " + S.token(), Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, opt.body ? { "Content-Type": "application/json" } : {}),
        body: opt.body ? JSON.stringify(opt.body) : undefined
      });
      return r;
    },
    erro(r) {
      if (r.status === 401) return "A chave do GitHub não vale mais. Cole uma nova nos Ajustes.";
      if (r.status === 403 || r.status === 404) return "A chave não tem acesso ao repositório " + S.repo() + ".";
      return "O GitHub respondeu com erro " + r.status + ".";
    },
    /* lê o arquivo: {sha, dados} ou null se ainda não existe */
    async ler(caminho) {
      const r = await S.pedir(caminho);
      if (r.status === 404) {
        const repo = await S.fetch("https://api.github.com/repos/" + S.repo(), { headers: { Authorization: "Bearer " + S.token() }, cache: "no-store" });
        if (repo.ok) return null;
        throw new Error(S.erro(repo));
      }
      if (!r.ok) throw new Error(S.erro(r));
      const j = await r.json();
      return { sha: j.sha, dados: JSON.parse(deBase64(j.content)) };
    },
    /* grava o arquivo e devolve o sha novo; sha é a versão que estamos substituindo (null para criar) */
    async gravar(caminho, dados, sha, msg) {
      const body = { message: msg || ("atualiza " + caminho), content: paraBase64(JSON.stringify(dados)) };
      if (sha) body.sha = sha;
      const r = await S.pedir(caminho, { m: "PUT", body });
      if (r.status === 409 || r.status === 422) throw Object.assign(new Error("O arquivo mudou em outro aparelho."), { conflito: true });
      if (!r.ok) throw new Error(S.erro(r));
      const j = await r.json();
      return j.content.sha;
    },

    /* O que fazer na sincronização, comparando com a última vez (mesma regra do ATLAS).
       shaRemoto: versão no GitHub (null se não existe); shaVisto: a da última sincronização;
       localAtualizado: quando o estado mudou aqui; base: o "atualizado" da última sincronização. */
    decidir(o) {
      if (o.shaRemoto == null) return "enviar";
      const mudouAqui = (o.localAtualizado || 0) > (o.base || 0);
      const mudouLa = o.shaRemoto !== o.shaVisto;
      if (mudouAqui && mudouLa) return "mesclar";
      if (mudouLa) return "baixar";
      if (mudouAqui) return "enviar";
      return "nada";
    },

    /* Sincroniza um app inteiro com um arquivo. cfg:
       arquivo ("atlas/treino.json"), chaveMeta (localStorage da última sincronização),
       estado() devolve o estado atual (com .atualizado), limpar(x) valida o que veio de fora,
       mesclar(local, remoto) junta os dois, aplicar(novo, comoMudou) grava e redesenha.
       Devolve "nada", "baixou", "enviou" ou "mesclou". Se o arquivo mudou no meio, tenta mais uma vez. */
    async sincronizarArquivo(cfg) {
      const lerMeta = () => { try { return JSON.parse(ls.get(cfg.chaveMeta)) || {}; } catch (e) { return {}; } };
      const gravarMeta = m => ls.set(cfg.chaveMeta, JSON.stringify(m));
      /* Se a pessoa mudar algo enquanto o envio está no ar, nada se perde (bug de 05/12/2026): o envio usa uma cópia,
         a mudança nova é juntada ao que foi enviado (nunca substituída) e vai na volta seguinte. */
      let res = "nada", conflitos = 0;
      for (let volta = 0; volta < 5; volta++) {
        const meta = lerMeta(), rem = await S.ler(cfg.arquivo), atual = cfg.estado();
        const acao = S.decidir({ shaRemoto: rem ? rem.sha : null, shaVisto: meta.sha, localAtualizado: atual.atualizado, base: meta.base });
        if (acao === "nada") return res;
        if (acao === "baixar") { const novo = cfg.limpar(rem.dados); cfg.aplicar(novo, "baixou"); gravarMeta({ sha: rem.sha, base: novo.atualizado }); return res === "nada" ? "baixou" : res; }
        const ini = atual.atualizado;
        const env = acao === "mesclar" ? cfg.limpar(cfg.mesclar(atual, rem.dados)) : cfg.limpar(JSON.parse(JSON.stringify(atual)));
        let sha;
        try { sha = await S.gravar(cfg.arquivo, env, rem ? rem.sha : null, (cfg.msg || cfg.arquivo) + " " + new Date().toISOString()); }
        catch (e) { if (!e.conflito || conflitos++) throw e; continue; }
        gravarMeta({ sha, base: env.atualizado });
        res = acao === "mesclar" || res === "mesclou" ? "mesclou" : "enviou";
        const agora = cfg.estado();
        if (agora.atualizado === ini) { if (acao === "mesclar") cfg.aplicar(env, "mesclou"); return res; }
        if (acao === "mesclar") cfg.aplicar(cfg.limpar(cfg.mesclar(env, agora)), "mesclou");
      }
      return res;
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S; else raiz.AtlasSync = S;
})(typeof window !== "undefined" ? window : this);
