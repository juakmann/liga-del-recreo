// Guarda el juego para poder jugar sin conexión. Con conexión usa siempre la versión más nueva.
const CAJA='recreo-1';
const TODO=['./','estilo.css','app.webmanifest','icono-180.png','icono-192.png','icono-512.png',...['datos','partido','graficos','escena','sonido','mandos','torneos','principal'].map(n=>`js/${n}.js`),...['ninos.json','cosas.json','ninos0.webp','ninos1.webp','cosas.webp','f_ladrillo.webp','f_cal.webp','f_mar.webp','f_nieve.webp','f_ciudad.webp'].map(n=>`arte/${n}`)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CAJA).then(c=>c.addAll(TODO)));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('recreo-')&&n!==CAJA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const mio=e.request.url.startsWith(self.registration.scope),letra=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url);if(!mio&&!letra)return;
  e.respondWith((async()=>{const c=await caches.open(CAJA);if(letra){const g=await c.match(e.request);if(g)return g;}
    try{const r=await fetch(e.request,mio&&e.request.mode!=='navigate'?{cache:'no-cache'}:{});if(r.ok)c.put(e.request,r.clone());return r;}
    catch(x){const g=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('./'));if(g)return g;throw x;}})());});
