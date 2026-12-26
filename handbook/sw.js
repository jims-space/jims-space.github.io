// Keeps the handbook working with no signal. Always tries for the newest copy first.
const N='jims-handbook-3',F=['./','handbook.js','/shared/kit.js','/shared/data.js','/shared/kit.css','/shared/saira.woff2','/shared/plex.woff2','/favicon.svg','../assets/shell.css','../assets/logo.js','../assets/lawn.js','/assets/crew-l.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('jims-handbook-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(N).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
