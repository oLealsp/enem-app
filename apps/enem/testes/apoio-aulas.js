// Apoio aos testes das aulas em arquivos separados (não é um teste: o node --test só roda *.test.js).
// Refaz, sem usar o build.py, o que ele deveria ter publicado: o nome do arquivo de cada aula e o índice do index.html.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const RAIZ = path.join(__dirname, "..");
const nome = c => c.normalize("NFD").replace(/[^\x00-\x7f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".js";
const sha8 = b => crypto.createHash("sha256").update(b).digest("hex").slice(0, 8);
// índice esperado: textos de aulas.json, e o ?v= calculado do arquivo que está publicado
const indice = (aulas, raiz = RAIZ) => Object.fromEntries(Object.entries(aulas).map(([c, a]) => [c, { t: a.t, min: a.min, n: a.partes.length, arq: `aulas/${nome(c)}?v=${sha8(fs.readFileSync(path.join(raiz, "aulas", nome(c))))}` }]));
const linhaDe = (txt, ini) => { const i = txt.indexOf(ini); return i < 0 ? "" : txt.slice(i, txt.indexOf("\n", i)); };
const doIndex = (raiz = RAIZ) => { const m = linhaDe(fs.readFileSync(path.join(raiz, "index.html"), "utf8"), "const LIGA=").match(/^const LIGA=(\{.*\}),AULAS=(\{.*\});$/); return m && { liga: JSON.parse(m[1]), aulas: JSON.parse(m[2]) }; };
const doSw = (raiz = RAIZ) => JSON.parse(linhaDe(fs.readFileSync(path.join(raiz, "sw.js"), "utf8"), "const AULAS=").replace(/^const AULAS=|;$/g, ""));
module.exports = { RAIZ, nome, sha8, indice, doIndex, doSw };
