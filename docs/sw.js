// Saves the whole app on the first visit. Every version has its own cache and its own file addresses.
const V='8f49a3b076c7',PRE='mcp-a2a-mastery-',NAME=PRE+V,DIR='a-8f49a3b076c7/',FILES=["./a-8f49a3b076c7/data.js","./a-8f49a3b076c7/app.js","./a-8f49a3b076c7/gen.js","./a-8f49a3b076c7/diagrams.js","./a-8f49a3b076c7/props.js","./a-8f49a3b076c7/places.js","./a-8f49a3b076c7/store.js","./a-8f49a3b076c7/icons.js","./a-8f49a3b076c7/style.css","./a-8f49a3b076c7/fonts/atkinson-hyperlegible-mono-latin-700-normal.woff2","./a-8f49a3b076c7/fonts/atkinson-hyperlegible-next-latin-400-normal.woff2","./a-8f49a3b076c7/fonts/atkinson-hyperlegible-next-latin-700-normal.woff2","./a-8f49a3b076c7/fonts/big-shoulders-display-latin-800-normal.woff2","./a-8f49a3b076c7/icon-180.png","./a-8f49a3b076c7/icon-192.png","./a-8f49a3b076c7/icon-512.png","./a-8f49a3b076c7/icon-maskable-512.png","./a-8f49a3b076c7/fonts/OFL-big-shoulders.txt","./a-8f49a3b076c7/fonts/OFL-atkinson-hyperlegible.txt","./a-8f49a3b076c7/manifest.webmanifest"];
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
