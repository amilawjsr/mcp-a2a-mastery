// Saves the whole app on the first visit. Every version has its own cache and its own file addresses.
const V='0d449d6cd263',PRE='mcp-a2a-mastery-',NAME=PRE+V,DIR='a-0d449d6cd263/',FILES=["./a-0d449d6cd263/data.js","./a-0d449d6cd263/app.js","./a-0d449d6cd263/gen.js","./a-0d449d6cd263/diagrams.js","./a-0d449d6cd263/props.js","./a-0d449d6cd263/places.js","./a-0d449d6cd263/store.js","./a-0d449d6cd263/icons.js","./a-0d449d6cd263/style.css","./a-0d449d6cd263/fonts/atkinson-hyperlegible-mono-latin-700-normal.woff2","./a-0d449d6cd263/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2","./a-0d449d6cd263/fonts/atkinson-hyperlegible-next-latin-700-normal.woff2","./a-0d449d6cd263/fonts/big-shoulders-display-latin-800-normal.woff2","./a-0d449d6cd263/icon-180.png","./a-0d449d6cd263/icon-192.png","./a-0d449d6cd263/icon-512.png","./a-0d449d6cd263/icon-maskable-512.png","./a-0d449d6cd263/fonts/OFL-big-shoulders.txt","./a-0d449d6cd263/fonts/OFL-atkinson-hyperlegible.txt","./a-0d449d6cd263/manifest.webmanifest"];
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
