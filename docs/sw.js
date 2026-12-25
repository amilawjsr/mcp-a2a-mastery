// Saves the whole app on the first visit. Every version has its own cache and its own file addresses.
const V='d730c9f611d3',PRE='mcp-a2a-mastery-',NAME=PRE+V,DIR='a-d730c9f611d3/',FILES=["./a-d730c9f611d3/data.js","./a-d730c9f611d3/app.js","./a-d730c9f611d3/gen.js","./a-d730c9f611d3/diagrams.js","./a-d730c9f611d3/props.js","./a-d730c9f611d3/places.js","./a-d730c9f611d3/store.js","./a-d730c9f611d3/icons.js","./a-d730c9f611d3/style.css","./a-d730c9f611d3/fonts/atkinson-hyperlegible-mono-latin-700-normal.woff2","./a-d730c9f611d3/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2","./a-d730c9f611d3/fonts/atkinson-hyperlegible-next-latin-700-normal.woff2","./a-d730c9f611d3/fonts/big-shoulders-display-latin-800-normal.woff2","./a-d730c9f611d3/icon-180.png","./a-d730c9f611d3/icon-192.png","./a-d730c9f611d3/icon-512.png","./a-d730c9f611d3/icon-maskable-512.png","./a-d730c9f611d3/fonts/OFL-big-shoulders.txt","./a-d730c9f611d3/fonts/OFL-atkinson-hyperlegible.txt","./a-d730c9f611d3/manifest.webmanifest"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const page=await fetch('./index.html?v='+V,{cache:'reload'}),html=await page.clone().text();
  if(!page.ok||!html.includes(DIR))throw new Error('page and files are from different versions');
  const c=await caches.open(NAME);
  await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f);await c.put(f,r)}));
  await c.put('./index.html',new Response(html,{headers:{'content-type':'text/html; charset=utf-8'}}));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PRE)&&k!==NAME)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
  e.respondWith((async()=>{
    const hit=r.mode==='navigate'?await caches.match('./index.html',{cacheName:NAME}):await caches.match(r,{cacheName:NAME,ignoreSearch:true});return hit||fetch(r)})())});
