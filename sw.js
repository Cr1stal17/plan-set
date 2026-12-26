const V='plan-set-003d11ecb5';
const F=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('plan-set-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// страница: сначала сеть (чтобы приходили обновления), без сети или при медленной сети из памяти
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const mem=()=>caches.open(V).then(c=>e.request.mode==='navigate'?c.match('./'):c.match(e.request));
  if(e.request.mode==='navigate'){
    e.respondWith((async()=>{const m=await mem();try{return await Promise.race([fetch(e.request).then(r=>r.ok?r:m||r),...(m?[new Promise(r=>setTimeout(()=>r(m),3500))]:[])])}catch{return m||Response.error()}})());
  }else e.respondWith(mem().then(m=>m||fetch(e.request)));
});
