const CACHE='fittrack-app-v0.15.11-52aef7f0';
const ASSETS=[
  './','./index.html','./styles.css?v=0.15.11','./exercise-mapping.js?v=0.15.11',
  './analytics.js?v=0.15.11','./backup.js?v=0.15.11','./template-updates.js?v=0.15.11','./app.js?v=0.15.11','./manifest.webmanifest',
  './icons/icon-192.png','./icons/icon-512.png'
];
const assetUrls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith('fittrack-app-v')&&key!==CACHE)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request,{cache:'no-cache'});
        if(response.ok)return response;
      }catch{
        // The last installed shell and its versioned assets work together offline.
      }
      return (await caches.match('./',{cacheName:CACHE}))||Response.error();
    })());
  }else if(assetUrls.has(request.url)){
    event.respondWith(caches.match(request,{cacheName:CACHE}).then(hit=>hit||fetch(request)));
  }
});
