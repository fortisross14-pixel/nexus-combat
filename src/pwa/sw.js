/* NEXUS offline support.
   Pages (index.html) come from the network first, so a new version is picked up as soon as it is online;
   the cached copy is used when offline. Built assets have hashed names and never change, so they are served
   from the cache first. Fonts are cached after the first visit. Saves live in IndexedDB and are not touched. */
/* The build fills in its version and every file it produced (see vite.config.ts), so the whole game is saved at install. */
const CACHE='nexus-__VERSION__';
const SHELL=['./',...__FILES__];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 const same=url.origin===self.location.origin;
 if(!same&&!FONT_HOSTS.includes(url.hostname))return;
 if(req.mode==='navigate'){
  e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));return res;})
   .catch(()=>caches.match('./index.html',{ignoreVary:true}).then(r=>r||caches.match('./',{ignoreVary:true}))));
  return;
 }
 e.respondWith(caches.match(req,{ignoreVary:true}).then(hit=>hit||fetch(req).then(res=>{
  if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
  return res;
 })));
});
