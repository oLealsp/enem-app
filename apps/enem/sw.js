const V='enem-app-v28',ARQ=['./','index.html','fatima-logica.js','exercicios-logica.js','geradores-mt.js','geradores-cn.js','../../shared/sync.js','../../shared/movimento.js','../../shared/cartao.js','../../shared/atlas-emblema.js','resumo-logica.js','../../shared/movimento.css','manifest.webmanifest','icon.svg','../../shared/fontes.css','../../shared/fontes/fraunces.woff2','../../shared/fontes/fraunces-italico.woff2','../../shared/fontes/figtree.woff2','../../shared/fontes/figtree-italico.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('enem-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.url.includes('/packs/enem-'))return;
  const pag=r.mode==='navigate'||/\/(index\.html)?(\?.*)?$/.test(new URL(r.url).pathname);
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-store'}):new Request(r.url,{cache:'no-cache'})).then(res=>{const c=res.clone();caches.open(V).then(ch=>ch.put(pag?'index.html':r,c));return res}).catch(()=>caches.match(pag?'index.html':r).then(m=>m||caches.match('index.html'))));
});
