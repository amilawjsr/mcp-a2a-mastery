// Saves the whole app on the first visit. Every version has its own cache and its own file addresses.
const V='4b9709697050',PRE='mcp-a2a-mastery-',NAME=PRE+V,DIR='a-4b9709697050/',FILES=["./a-4b9709697050/atlas-data.js","./a-4b9709697050/data.js","./a-4b9709697050/app.js","./a-4b9709697050/gen.js","./a-4b9709697050/diagrams.js","./a-4b9709697050/props.js","./a-4b9709697050/places.js","./a-4b9709697050/store.js","./a-4b9709697050/icons.js","./a-4b9709697050/art.js","./a-4b9709697050/atlas.js","./a-4b9709697050/style.css","./a-4b9709697050/fonts/atkinson-hyperlegible-mono-latin-700-normal.woff2","./a-4b9709697050/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2","./a-4b9709697050/fonts/atkinson-hyperlegible-next-latin-700-normal.woff2","./a-4b9709697050/fonts/big-shoulders-display-latin-800-normal.woff2","./a-4b9709697050/icon-180.png","./a-4b9709697050/icon-192.png","./a-4b9709697050/icon-512.png","./a-4b9709697050/icon-maskable-512.png","./a-4b9709697050/fonts/OFL-big-shoulders.txt","./a-4b9709697050/fonts/OFL-atkinson-hyperlegible.txt","./a-4b9709697050/manifest.webmanifest"];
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
