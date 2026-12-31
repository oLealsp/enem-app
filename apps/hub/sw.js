// Modo offline do ATLAS: busca na rede primeiro e guarda uma cópia; sem internet, usa a cópia.
// Arquivos são sempre conferidos com o servidor (no-cache), para a página nova nunca rodar com um logica.js velho.
const V='atlas-hub-v32',ARQ=['./','index.html','logica.js','cerebro-logica.js','cerebro/tela.js','cerebro/forma.js','cerebro/malha.js','cerebro/cena.js','nativo.js','mudanca.html','mudanca-logica.js','../../shared/sync.js','../../shared/avisos.js','../../shared/seguranca.js','../../shared/movimento.js','../../shared/movimento.css','../../shared/fontes.css','../../shared/fontes/fraunces.woff2','../../shared/fontes/fraunces-italico.woff2','../../shared/fontes/figtree.woff2','../../shared/fontes/figtree-italico.woff2','manifest.webmanifest','icone.svg','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('atlas-hub-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const pag=r.mode==='navigate',mud=pag&&u.pathname.endsWith('/mudanca.html'),cx=mud?'mudanca.html':pag?'index.html':r;
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-store'}):new Request(r.url,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(cx,c))}return res}).catch(()=>caches.match(cx).then(m=>m||caches.match('index.html'))));
});
// Avisos: o servidor manda, o celular mostra. Um aviso novo toma o lugar do anterior (mesma tag), para não empilhar.
const RAIZ=new URL('../../',self.registration.scope).href;
// Cada aviso tem a cara do app para onde leva (30/12/2026): símbolo na barra, emblema, faixa gravada e um botão.
const CARA={enem:['owl','Abrir a Trilha'],ingles:['scroll','Abrir o Inglês'],treino:['glove','Abrir o Treino'],dieta:['pom','Anotar agora'],noite:['lua','Marcar feito']};
function cara(u,hora){const m=/\/apps\/([a-z]+)\//.exec(u||''),c=CARA[m&&m[1]==='hub'&&hora>=18?'noite':m&&m[1]];
  return Object.assign({badge:'avisos/barra.png',icon:c?'avisos/'+c[0]+'.png':'icone-192.png'},c?{image:'avisos/faixa-'+c[0]+'.png',actions:[{action:'abrir',title:c[1]}]}:{})}
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'ATLAS',Object.assign({body:d.b||'',tag:'atlas-aviso',renotify:true,lang:'pt-BR',timestamp:Date.now(),data:{u:d.u||''}},cara(d.u,new Date().getHours()))));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  let u=self.registration.scope;try{const x=new URL(e.notification.data.u,self.registration.scope).href;if(x.startsWith(RAIZ))u=x}catch(x){}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(w=>new URL(w.url).pathname===new URL(u).pathname);return c?c.focus():self.clients.openWindow(u)}));
});
