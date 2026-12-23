const V='enem-app-v71',ARQ=['./','index.html','fatima-logica.js','exercicios-logica.js','visual.js','geradores-mt.js','geradores-cn.js','listas-mt.js','ligacoes.js','aula.js','../../shared/sync.js','../../shared/avisos.js','../../shared/movimento.js','../../shared/cartao.js','../../shared/atlas-emblema.js','resumo-logica.js','../../shared/movimento.css','manifest.webmanifest','icon.svg','../../shared/fontes.css','../../shared/fontes/fraunces.woff2','../../shared/fontes/fraunces-italico.woff2','../../shared/fontes/figtree.woff2','../../shared/fontes/figtree-italico.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('enem-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  // Só pedidos deste endereço. Os do GitHub (sincronização e fotos) passam direto: refazer o pedido aqui tirava a chave
  // e o GitHub respondia 404, então a Trilha não sincronizava com o modo offline ativo (bug de 07/12/2026).
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.url.includes('/packs/enem-'))return;
  const pag=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-store'}):new Request(r.url,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(pag?'index.html':r,c))}return res}).catch(()=>caches.match(pag?'index.html':r).then(m=>m||caches.match('index.html'))));
});
