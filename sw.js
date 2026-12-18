const C='echo-pop-v48';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','fluid.js','icons.js','kaleido.js','scratch-worklet.js','boot.js','opentype.min.js','fonts/league-spartan-900.woff','crt-data.js','crt-faces.js','crt.js','crt-edit.js','crt-lib.js','crt-guide-data.js','crt-guide.js','fonts/league-spartan-900.woff2','fonts/press-start-2p-400.woff2','sounds/startup.mp3','manifest.json','icon-512.png','icon-192.png','apple-touch-icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // pages and code always check for a fresh copy (GitHub lets browsers reuse an old page for 10 minutes otherwise)
  const u=new URL(e.request.url),fresh=e.request.mode==='navigate'||/\.(html|js|json)$/.test(u.pathname)||u.pathname.endsWith('/');
  e.respondWith(fetch(fresh?e.request.url:e.request,fresh?{cache:'no-cache'}:undefined).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
