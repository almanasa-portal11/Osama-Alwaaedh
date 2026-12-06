const C='waaedh-v5',S=['./','index.html','style.css','app.js','tracks.json','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','osama.jpg','osama-sm.jpg'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  /* نخزّن كل ملف على حدة: غياب ملف واحد لا يعطّل التثبيت كله */
  e.waitUntil(caches.open(C).then(c=>Promise.all(S.map(u=>c.add(u).catch(()=>{})))));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.mp3')||r.headers.has('range'))return;
  e.respondWith(
    fetch(r).then(res=>{
      if(res.ok){const k=res.clone();caches.open(C).then(c=>c.put(r,k))}
      return res;
    }).catch(()=>caches.match(r).then(m=>m||caches.match('./')))
  );
});
