/* Opens offline. Pages: network first, cache as fallback. Everything else: cache first. */
const C='rz27-v1';
const FILES=['./','index.html','app.js','manifest.webmanifest','icons/icon-192.png','fonts/alexandria-arabic-wght-normal.woff2','fonts/alexandria-latin-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rz27-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'||r.url.endsWith('.js')){
    e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(x=>x||fetch(r)));
});
