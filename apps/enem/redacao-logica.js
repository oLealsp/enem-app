/* Redação (23/12/2026): temas oficiais, sorteio sem repetir e o que fica guardado (estado S.red). Não toca em tela.
   Os 47 temas foram conferidos um a um nos cadernos do Inep; o link abre a prova na página da proposta (pg = página do PDF).
   Fora da lista: 2008, que não tem frase-tema (a prova pedia para escolher uma de três ações para a Amazônia).
   As redações nota 1.000 e a matriz ficam em redacao/dossie.js (gerado de fonte/dados/redacao.json).
   Funciona no navegador (window.Redacao) e no node --test. */
(function (raiz) {
  "use strict";
  const I = "https://download.inep.gov.br/", V = I + "educacao_basica/enem/provas/", N = I + "enem/provas_e_gabaritos/";
  /* eixo: serve para escolher o repertório que vem da Trilha */
  const EIXOS = {
    dir: { n: "Direitos e cidadania", c: ["Cidadania e direitos humanos", "Cidadania e democracia", "Estratificação social e desigualdade", "Movimentos sociais"] },
    div: { n: "Diversidade e identidade", c: ["Cultura e identidade", "Cultura afro-brasileira e indígena", "Processo de Socialização", "Brasil Colônia, Império e República"] },
    cul: { n: "Educação e cultura", c: ["Processo de Socialização", "Arte e Literatura: conceitos iniciais", "Literatura contemporânea", "Estratificação social e desigualdade"] },
    tec: { n: "Tecnologia e mídia", c: ["Geopolítica e globalização", "Publicidade e propaganda", "Ética e moral", "Processo de Socialização"] },
    tra: { n: "Trabalho e economia", c: ["Trabalho e produção", "Industrialização e revoluções industriais", "Agropecuária e indústria no Brasil", "Teorias sociológicas (Durkheim, Weber, Marx)"] },
    sau: { n: "Saúde e bem-estar", c: ["Cidadania e direitos humanos", "Imunologia", "Demografia", "Biotecnologia e bioética"] },
    amb: { n: "Meio ambiente", c: ["Recursos naturais e impactos ambientais", "Ecologia (cadeias, ciclos, impactos)", "Clima, vegetação e relevo do Brasil", "Agropecuária e indústria no Brasil"] }
  };
  const R = "Aplicação regular", P = "Reaplicação e unidades prisionais";
  const TEMAS = [
    ["r2026", 2026, R, "dir", "A valorização do Sistema Único de Saúde (SUS) como direito universal", N + "2026_PV_impresso_D1_CD1.pdf", 18],
    ["r2025", 2025, R, "dir", "Perspectivas acerca do envelhecimento na sociedade brasileira", N + "2025_PV_impresso_D1_CD1.pdf", 20],
    ["r2024", 2024, R, "div", "Desafios para a valorização da herança africana no Brasil", N + "2024_PV_impresso_D1_CD1.pdf", 19],
    ["r2023", 2023, R, "tra", "Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil", N + "2023_PV_impresso_D1_CD1.pdf", 19],
    ["r2022", 2022, R, "div", "Desafios para a valorização de comunidades e povos tradicionais no Brasil", N + "2022_PV_impresso_D1_CD1.pdf", 20],
    ["r2021", 2021, R, "dir", "Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil", N + "2021_PV_impresso_D1_CD1.pdf", 21],
    ["r2020", 2020, R, "sau", "O estigma associado às doenças mentais na sociedade brasileira", N + "2020_PV_impresso_D1_CD1.pdf", 19],
    ["r2019", 2019, R, "cul", "Democratização do acesso ao cinema no Brasil", V + "2019/caderno_de_questoes_1_dia_caderno_1_azul_aplicacao_regular.pdf", 20],
    ["r2018", 2018, R, "tec", "Manipulação do comportamento do usuário pelo controle de dados na internet", V + "2018/1DIA_01_AZUL_BAIXA.pdf", 19],
    ["r2017", 2017, R, "cul", "Desafios para a formação educacional de surdos no Brasil", V + "2017/cad_1_prova_azul_5112017.pdf", 19],
    ["r2016", 2016, R, "div", "Caminhos para combater a intolerância religiosa no Brasil", V + "2016/CAD_ENEM_2016_DIA_2_05_AMARELO.pdf", 2],
    ["r2015", 2015, R, "dir", "A persistência da violência contra a mulher na sociedade brasileira", V + "2015/CAD_ENEM%202015_DIA%202_05_AMARELO.pdf", 2],
    ["r2014", 2014, R, "tec", "Publicidade infantil em questão no Brasil", V + "2014/CAD_ENEM_2014_DIA_2_05_AMARELO.pdf", 2],
    ["r2013", 2013, R, "dir", "Efeitos da implantação da Lei Seca no Brasil", V + "2013/caderno_enem2013_dom_amarelo.pdf", 2],
    ["r2012", 2012, R, "div", "O movimento imigratório para o Brasil no século XXI", V + "2012/caderno_enem2012_dom_amarelo.pdf", 2],
    ["r2011", 2011, R, "tec", "Viver em rede no século XXI: os limites entre o público e o privado", V + "2011/05_AMARELO_GAB.pdf", 2],
    ["r2010", 2010, R, "tra", "O trabalho na construção da dignidade humana", V + "2010/AMARELO_Domingo_GAB.pdf", 2],
    ["r2009", 2009, R, "dir", "O indivíduo frente à ética nacional", V + "2009/dia2_caderno5_amarelo.pdf", 2],
    ["r2007", 2007, R, "div", "O desafio de se conviver com a diferença", V + "2007/2007_amarela.pdf", 2],
    ["r2006", 2006, R, "cul", "O poder de transformação da leitura", V + "2006/2006_amarela.pdf", 2],
    ["r2005", 2005, R, "tra", "O trabalho infantil na realidade brasileira", V + "2005/2005_amarela.pdf", 2],
    ["r2004", 2004, R, "tec", "Como garantir a liberdade de informação e evitar abusos nos meios de comunicação?", V + "2004/2004_amarela.pdf", 2],
    ["r2003", 2003, R, "dir", "A violência na sociedade brasileira: como mudar as regras desse jogo?", V + "2003/2003_amarela.pdf", 2],
    ["r2002", 2002, R, "dir", "O direito de votar: como fazer dessa conquista um meio para promover as transformações sociais de que o Brasil necessita?", V + "2002/2002_amarela.pdf", 2],
    ["r2001", 2001, R, "amb", "Desenvolvimento e preservação ambiental: como conciliar os interesses em conflito?", V + "2001/2001_amarela.pdf", 2],
    ["r2000", 2000, R, "dir", "Direitos da criança e do adolescente: como enfrentar esse desafio nacional?", V + "2000/2000_amarela.pdf", 2],
    ["r1999", 1999, R, "dir", "Cidadania e participação social", V + "1999/1999_amarela.pdf", 1],
    ["r1998", 1998, R, "cul", "Viver e aprender", V + "1998/1998_amarela.pdf", 1],
    ["x2025", 2025, P, "tra", "A idade mínima para o trabalho como forma de proteção à infância", N + "2025_PV_impresso_D5_CD1.pdf", 20],
    ["b2025", 2025, "Aplicação no Pará", "tra", "A valorização dos trabalhadores rurais no Brasil", N + "2025_PV_impresso_D3_CD1.pdf", 20],
    ["p2024", 2024, P, "cul", "Desafios para a valorização da arte de periferia no cenário cultural brasileiro", N + "2024_PV_reaplicacao_PPL_D1_CD1.pdf", 19],
    ["p2023", 2023, P, "dir", "Desafios para a (re)inserção socioeconômica da população em situação de rua no Brasil", N + "2023_PV_reaplicacao_PPL_D1_CD1.pdf", 19],
    ["p2022", 2022, P, "sau", "Medidas para o enfrentamento da recorrência da insegurança alimentar no Brasil", N + "2022_PV_reaplicacao_PPL_D1_CD1.pdf", 20],
    ["p2021", 2021, P, "sau", "Reconhecimento da contribuição das mulheres nas ciências da saúde no Brasil", N + "2021_PV_reaplicacao_PPL_D1_CD1.pdf", 20],
    ["p2020", 2020, P, "dir", "A falta de empatia nas relações sociais no Brasil", N + "2020_PV_reaplicacao_PPL_D1_CD1.pdf", 19],
    ["d2020", 2020, "Enem Digital", "tra", "O desafio de reduzir as desigualdades entre as regiões do Brasil", N + "2020_PV_digital_D1_CD1_ingles.pdf", 53],
    ["p2019", 2019, P, "tec", "Combate ao uso indiscriminado das tecnologias digitais de informação por crianças", V + "2019/2019_PV_reaplicacao_PPL_D1_CD1.pdf", 20],
    ["p2018", 2018, P, "tra", "Formas de organização da sociedade para o enfrentamento de problemas econômicos no Brasil", V + "2018/2018_PV_reaplicacao_PPL_D1_CD13.pdf", 19],
    ["p2017", 2017, P, "sau", "Consequências da busca por padrões de beleza idealizados", V + "2017/2017_PV_reaplicacao_PPL_D1_CD13.pdf", 19],
    ["q2016", 2016, "Segunda aplicação", "div", "Caminhos para combater o racismo no Brasil", V + "2016/P2_05_AMARELO_LC_MT_2016_REG.pdf", 18],
    ["p2016", 2016, P, "amb", "Alternativas para a diminuição do desperdício de alimentos no Brasil", V + "2016/2016_PV_reaplicacao_PPL_D2_CD13.pdf", 18],
    ["p2015", 2015, P, "cul", "O histórico desafio de se valorizar o professor", V + "2015/2015_PV_reaplicacao_PPL_D2_CD13.pdf", 2],
    ["p2014", 2014, P, "div", "O que o fenômeno social dos “rolezinhos” representa?", V + "2014/2014_PPL_PV_D2_CD6.pdf", 2],
    ["p2013", 2013, P, "tra", "Cooperativismo como alternativa social", V + "2013/2013_PV_reaplicacao_PPL_D1_CD6.pdf", 2],
    ["p2012", 2012, P, "div", "O grupo fortalece o indivíduo?", V + "2012/2012_PV_reaplicacao_PPL_D2_CD6.pdf", 2],
    ["p2011", 2011, P, "cul", "Cultura e mudança social", I + "educacao_basica/enem/ppl/2011/PPL_ENEM_2011_06_CINZA.pdf", 2],
    ["p2010", 2010, P, "dir", "Ajuda humanitária", V + "2010/2010_PV_reaplicacao_PPL_D2_CD5.pdf", 2]
  ].map(([id, ano, ap, eixo, t, url, pg]) => ({ id, ano, ap, eixo, t, url: url + "#page=" + pg, pg }));
  const POR = new Map(TEMAS.map(t => [t.id, t]));
  const tema = id => POR.get(id) || null;

  /* S.red = {sort:{tema:{n: vezes, ts}}, atual:{t, ts}, feitas:[{t, ts, ap?}], lidas:{redação:{p, mx, ts, fim?}}}
     Validação: nada válido se perde. Campo ou tema desconhecido (de versão mais nova) continua guardado. */
  const obj = x => !!x && typeof x === "object" && !Array.isArray(x), num = x => (Number.isFinite(+x) && +x > 0 ? +x : 0);
  function limpar(x) {
    const o = obj(x) ? Object.assign({}, x) : {}, mapa = (m, f) => { const z = {}; for (const k of Object.keys(obj(m) ? m : {})) if (obj(m[k])) z[k] = Object.assign({}, m[k], f(m[k])); return z; };
    o.sort = mapa(o.sort, v => ({ n: num(v.n), ts: num(v.ts) }));
    o.atual = obj(o.atual) && typeof o.atual.t === "string" ? Object.assign({}, o.atual, { ts: num(o.atual.ts) }) : { t: "", ts: 0 };
    o.feitas = (Array.isArray(o.feitas) ? o.feitas : []).filter(f => obj(f) && typeof f.t === "string" && num(f.ts)).map(f => Object.assign({}, f));
    o.lidas = mapa(o.lidas, v => ({ p: num(v.p), mx: Math.max(num(v.mx), num(v.p)), ts: num(v.ts) }));
    return o;
  }
  /* junta dois aparelhos: sorteados e feitas se somam, apagada continua apagada, leitura fica no ponto mais recente */
  function mesclar(a, b) {
    a = limpar(a); b = limpar(b); const o = Object.assign({}, b, a);
    o.sort = Object.assign({}, b.sort); for (const k in a.sort) { const x = a.sort[k], y = b.sort[k]; o.sort[k] = y ? Object.assign({}, y, x, { n: Math.max(x.n, y.n), ts: Math.max(x.ts, y.ts) }) : x; }
    o.atual = b.atual.ts > a.atual.ts ? b.atual : a.atual;
    const m = new Map(); for (const f of [...b.feitas, ...a.feitas]) { const k = f.t + "|" + f.ts, v = m.get(k), z = Object.assign({}, v, f); if (v && v.ap || f.ap) z.ap = 1; m.set(k, z); }
    o.feitas = [...m.values()].sort((x, y) => x.ts - y.ts);
    o.lidas = Object.assign({}, b.lidas); for (const k in a.lidas) { const x = a.lidas[k], y = b.lidas[k]; if (!y) { o.lidas[k] = x; continue; } const [n, v] = y.ts > x.ts ? [y, x] : [x, y], z = Object.assign({}, v, n, { mx: Math.max(x.mx, y.mx) }); if (x.fim || y.fim) z.fim = Math.max(num(x.fim), num(y.fim)); o.lidas[k] = z; }
    return o;
  }
  /* sorteio: só entre os temas que saíram menos vezes, então nenhum repete antes de todos saírem; o atual nunca sai de novo em seguida */
  function sortear(red, agora, acaso) {
    const r = limpar(red), v = id => (r.sort[id] || {}).n || 0, l = TEMAS.filter(t => t.id !== r.atual.t), min = Math.min(...l.map(t => v(t.id))), c = l.filter(t => v(t.id) === min);
    const t = c[Math.min(c.length - 1, Math.floor((acaso || Math.random)() * c.length))];
    r.sort[t.id] = Object.assign({}, r.sort[t.id], { n: v(t.id) + 1, ts: agora }); r.atual = { t: t.id, ts: agora }; return r;
  }
  /* escolher um tema da lista: conta como sorteado */
  function escolher(red, id, agora) { const r = limpar(red); if (!POR.has(id)) return r; r.sort[id] = Object.assign({}, r.sort[id], { n: ((r.sort[id] || {}).n || 0) + 1, ts: agora }); r.atual = { t: id, ts: agora }; return r; }
  function escreveu(red, agora) { const r = limpar(red); if (r.atual.t && !feitaAtual(r)) r.feitas.push({ t: r.atual.t, ts: agora }); return r; }
  function desfazer(red, t, ts) { const r = limpar(red); for (const f of r.feitas) if (f.t === t && f.ts === +ts) f.ap = 1; return r; }
  const feitas = red => limpar(red).feitas.filter(f => !f.ap).sort((x, y) => y.ts - x.ts);
  /* a redação do tema atual, escrita depois do sorteio dele */
  const feitaAtual = red => { const r = limpar(red); return feitas(r).find(f => f.t === r.atual.t && f.ts >= r.atual.ts) || null; };
  const restam = red => { const r = limpar(red), v = t => (r.sort[t.id] || {}).n || 0, min = Math.min(...TEMAS.map(v)); return TEMAS.filter(t => v(t) === min).length; };
  /* o que as redações do dossiê têm em comum, contado nos próprios textos */
  function comum(l) {
    const q = f => l.filter(f).length, pal = l.map(e => e.n);
    return { total: l.length, par4: q(e => e.txt.length === 4), min: Math.min(...pal), max: Math.max(...pal), media: Math.round(pal.reduce((a, b) => a + b, 0) / l.length / 10) * 10,
      duas: q(e => e.d.duas), abre: q(e => e.d.abre), prop2: q(e => e.d.agentes === 2), prop1: q(e => e.d.agentes === 1), volta: q(e => e.d.volta), desvios: q(e => e.d.desvios),
      ademais: q(e => /^Ademais\b/.test(e.txt[2])), portanto: q(e => /^Portanto\b/.test(e.txt[3])) };
  }
  const api = { TEMAS, EIXOS, tema, limpar, mesclar, sortear, escolher, escreveu, desfazer, feitas, feitaAtual, restam, comum, MIN: 60 };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.Redacao = api;
})(typeof self !== "undefined" ? self : this);
