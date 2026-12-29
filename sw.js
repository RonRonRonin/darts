// Offline-Speicher: erst das Netz (max. 3 Sekunden), sonst die gespeicherte Version
const C='dartzaehler';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.json','icon.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  const old=()=>caches.match(e.request,{ignoreSearch:true});
  const slow=new Promise(r=>setTimeout(r,3000)).then(old);
  e.respondWith(Promise.race([net,slow.then(r=>r||net)]).catch(async()=>(await old())||Response.error()));
});
