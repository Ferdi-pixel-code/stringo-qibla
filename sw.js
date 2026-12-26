// Alle Dateien liegen im Speicher; eine neue Version wird als Ganzes geladen.
const CACHE="stringo-4c19e8a2",FILES=["./", "index.html", "style.css", "icon.png", "data.js", "chess.js", "icons.js", "fx.js", "app.js", "shell.js", "planner.js", "timer.js", "learn.js", "namaz.js", "level.js", "extra.js", "wissen.js", "mehr.js", "mut.js", "custom.js", "islam.js", "sur.js", "stats.js", "feel.js", "web.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true,cacheName:CACHE}).then(hit=>hit||fetch(e.request)))});
