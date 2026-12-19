const C='planner-ios-v612';
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./sync.js?v=612'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(C);
 await cache.addAll(A.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('planner-ios-')&&k!==C).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname.endsWith('/version.json')||url.searchParams.has('_update')){
  e.respondWith(fetch(req,{cache:'no-store'}));return;
 }
 e.respondWith((async()=>{
  try{
   const res=await fetch(req,{cache:'no-store'});
   if(res.ok){try{const cache=await caches.open(C);await cache.put(req,res.clone())}catch{}}
   return res;
  }catch{
   const cache=await caches.open(C);
   return await cache.match(req)||(req.mode==='navigate'?await cache.match('./index.html'):null)||Response.error();
  }
 })());
});
