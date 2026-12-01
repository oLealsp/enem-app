// Service worker antigo da raiz (o app do ENEM ficava aqui). Ele apaga o próprio cache e se desregistra,
// para que o endereço antigo passe a cair no redirecionamento para apps/enem/.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const k=await caches.keys();await Promise.all(k.filter(x=>x.startsWith('enem-hub-')).map(x=>caches.delete(x)));
  await self.registration.unregister();
  const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.navigate(c.url).catch(()=>{}));
})())});
