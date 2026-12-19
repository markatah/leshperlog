// Day log service worker: offline app shell, updates in the background (open the app twice after an update)
const V='daylog-v1',FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const ok=u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(!ok)return; // Dropbox and other APIs go straight to the network
  const nav=r.mode==='navigate';
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:nav});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(nav?new Request(u.origin+u.pathname):r,res.clone());return res}).catch(()=>null);
    return hit||(await net)||(nav?await c.match('./index.html'):Response.error());
  }));
});
