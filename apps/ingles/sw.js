// Modo offline do Inglês: busca na rede primeiro e guarda uma cópia; sem internet, usa a cópia.
const V='atlas-ingles-v14',ARQ=['./','index.html','logica.js','curso.js','curso-tela.js','../../shared/sync.js','../../shared/avisos.js','../../shared/seguranca.js','../../shared/movimento.js','../../shared/cartao.js','../../shared/atlas-emblema.js','../../shared/movimento.css','../../shared/fontes.css','../../shared/gravura.css','../../shared/fontes/fraunces.woff2','../../shared/fontes/fraunces-italico.woff2','../../shared/fontes/figtree.woff2','../../shared/fontes/figtree-italico.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atlas-ingles-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const pag=r.mode==='navigate';
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-store'}):new Request(r.url,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(pag?'index.html':r,c))}return res}).catch(()=>caches.match(pag?'index.html':r).then(m=>m||caches.match('index.html'))));
});
