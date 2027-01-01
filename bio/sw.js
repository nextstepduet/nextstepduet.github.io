// Works offline: the whole site except 3D is stored on the first visit; 3D files are stored when first used.
const V='bio-5acf20bb9802',FILES=["./","app.js","beside/beside.css","beside/beside.js","beside/ch01.js","beside/ch02.js","beside/ch03.js","beside/ch04.js","beside/ch05.js","beside/ch06.js","beside/ch07.js","beside/ch08.js","beside/ch09.js","beside/ch10.js","beside/ch11.js","beside/ch12.js","beside/ch13.js","beside/ch14.js","beside/ch15.js","beside/index.html","beside/list.js","book/book.css","book/book.js","book/ch01.js","book/ch02.js","book/ch03.js","book/ch04.js","book/ch05.js","book/ch06.js","book/ch07.js","book/ch08.js","book/ch09.js","book/ch10.js","book/ch11.js","book/ch12.js","book/ch13.js","book/ch14.js","book/ch15.js","book/index.html","book/map.js","data/ch01.js","data/ch02.js","data/ch03.js","data/ch04.js","data/ch05.js","data/ch06.js","data/ch07.js","data/ch08.js","data/ch09.js","data/ch10.js","data/ch11.js","data/ch12.js","data/ch13.js","data/ch14.js","data/ch15.js","data/ch16.js","data/ch17.js","data/extra.js","data/index.js","icon.svg","index.html","look.css","manifest.json","nav.js","quick.html","quick/core.js","quick/packs.js","quick/pics.js","quick/quick.css","quick/store.js","quick/ui.js","recap/recap.data.js","recap/recap.html","recap/recap.js","see.js","style.css","subjects.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bio-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
});
