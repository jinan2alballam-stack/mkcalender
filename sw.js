/* keeps the app opening without signal: page first from the network, maps from cache */
const C='yc-v11';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','maps/kw.webp','maps/mid.webp','maps/mk.webp','maps/khr.webp','maps/shu.webp','maps/ofc.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'||r.url.endsWith('.html')){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put(r,y));return x}).catch(()=>caches.match(r).then(x=>x||caches.match('index.html'))));return}
e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
