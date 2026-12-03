// Apoio aos testes de navegador dos apps (não é um teste: o node --test só roda *.test.js).
// Servidor local que imita o GitHub Pages em /atlas/, GitHub simulado e verificações comuns.
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../..");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".css": "text/css", ".woff2": "font/woff2" };

function servidor() {
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (!u.startsWith("/atlas/")) { r.writeHead(404); return r.end(); }
    let f = path.join(RAIZ, u.slice("/atlas/".length));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => srv.listen(0, () => ok({ srv, base: "http://localhost:" + srv.address().port + "/atlas/" })));
}

/* GitHub falso: guarda arquivos em memória, com sha e conflito como a API de verdade */
function github() {
  const gh = { arquivos: {}, puts: 0 };
  gh.rota = async ctx => ctx.route("https://api.github.com/**", async rt => {
    const q = rt.request(), u = q.url(), m = u.match(/\/contents\/(.+)$/);
    if (m) {
      const k = decodeURIComponent(m[1]), a = gh.arquivos[k];
      if (q.method() === "GET") return a ? rt.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ sha: "s" + a.sha, content: Buffer.from(a.txt).toString("base64") }) }) : rt.fulfill({ status: 404, body: "{}" });
      if (q.method() === "PUT") {
        const b = JSON.parse(q.postData());
        if ((b.sha || null) !== (a ? "s" + a.sha : null)) return rt.fulfill({ status: 409, body: "{}" });
        gh.arquivos[k] = { txt: Buffer.from(b.content, "base64").toString("utf8"), sha: (a ? a.sha : 0) + 1 }; gh.puts++;
        return rt.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ content: { sha: "s" + gh.arquivos[k].sha } }) });
      }
    }
    if (/\/repos\/[^/]+\/[^/]+$/.test(u)) return rt.fulfill({ status: 200, body: "{}" });
    return rt.fulfill({ status: 404, body: "{}" });
  });
  gh.ler = k => (gh.arquivos[k] ? JSON.parse(gh.arquivos[k].txt) : null);
  return gh;
}

function relatorio() {
  const falhas = [], erros = [];
  return {
    falhas, erros,
    ok(c, m) { console.log((c ? "OK    " : "FALHA ") + m); if (!c) falhas.push(m); },
    async semRolagem(pg, nome) { const w = await pg.evaluate("[document.documentElement.scrollWidth,innerWidth]"); this.ok(w[0] <= w[1], nome + " sem rolagem horizontal (" + w[0] + "/" + w[1] + ")"); },
    async fontes(pg) { return pg.evaluate(async () => { await Promise.all(["16px Fraunces", "16px Figtree"].map(f => document.fonts.load(f).catch(() => []))); return [...document.fonts].filter(f => f.status === "loaded").map(f => f.family); }); },
    fim() { this.ok(erros.length === 0, "sem erros de página " + JSON.stringify(erros)); console.log(falhas.length ? "\nFALHAS: " + falhas.length : "\nTudo certo."); return falhas.length ? 1 : 0; }
  };
}

const TK = "github_pat_" + "t".repeat(40);
module.exports = { servidor, github, relatorio, TK, RAIZ };
