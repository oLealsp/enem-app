// Modo offline do ATLAS: busca na rede primeiro e guarda uma cópia; sem internet, usa a cópia.
// Arquivos são sempre conferidos com o servidor (no-cache), para a página nova nunca rodar com um logica.js velho.
const V='atlas-hub-v28',ARQ=['./','index.html','logica.js','../../shared/sync.js','../../shared/avisos.js','../../shared/seguranca.js','../../shared/movimento.js','../../shared/movimento.css','../../shared/fontes.css','../../shared/fontes/fraunces.woff2','../../shared/fontes/fraunces-italico.woff2','../../shared/fontes/figtree.woff2','../../shared/fontes/figtree-italico.woff2','manifest.webmanifest','icone.svg','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atlas-hub-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const pag=r.mode==='navigate';
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-store'}):new Request(r.url,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(pag?'index.html':r,c))}return res}).catch(()=>caches.match(pag?'index.html':r).then(m=>m||caches.match('index.html'))));
});
// Avisos: o servidor manda, o celular mostra. Um aviso novo toma o lugar do anterior (mesma tag), para não empilhar.
const RAIZ=new URL('../../',self.registration.scope).href;
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'ATLAS',{body:d.b||'',tag:'atlas-aviso',renotify:true,icon:'icone-192.png',lang:'pt-BR',data:{u:d.u||''}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  let u=self.registration.scope;try{const x=new URL(e.notification.data.u,self.registration.scope).href;if(x.startsWith(RAIZ))u=x}catch(x){}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(w=>new URL(w.url).pathname===new URL(u).pathname);return c?c.focus():self.clients.openWindow(u)}));
});
