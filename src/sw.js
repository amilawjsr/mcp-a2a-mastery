// Saves the whole app on the first visit. Every version has its own cache and its own file addresses.
const V='__VERSION__',PRE='mcp-a2a-mastery-',NAME=PRE+V,DIR='__DIR__/',FILES=__LIST__;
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
