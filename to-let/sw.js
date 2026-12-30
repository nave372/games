// Written by build.mjs. Plays offline, and picks up a new version the next time it's opened
const V='tolet-c7c4306c08',F=["./","audio.js","banners.js","data.js","draw.js","engine.js","fonts.css","fonts/fredoka-latin-500-normal.woff2","fonts/fredoka-latin-600-normal.woff2","fonts/fredoka-latin-700-normal.woff2","game.js","icons/180.png","icons/192.png","icons/512.png","index.html","install.js","manifest.webmanifest","scene.js","style.css","ui.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tolet-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
