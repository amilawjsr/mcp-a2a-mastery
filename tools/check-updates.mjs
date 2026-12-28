// Compares the versions this atlas describes with the newest ones on GitHub. Run it by hand: npm run check:updates
import fs from 'node:fs';
const F=JSON.parse(fs.readFileSync(new URL('../content/atlas/facts.json',import.meta.url)));const get=async u=>{const r=await fetch('https://api.github.com/repos/'+u,{headers:{accept:'application/vnd.github+json','user-agent':'atlas-update-check'}});if(!r.ok)throw new Error(u+' answered '+r.status);return r.json()};
let n=0;console.log('Facts in the atlas were checked on '+F.asof+'.');
for(const[r,v]of Object.entries(F.watch)){const L=await get(r+'/releases/latest'),ok=L.tag_name===v;n+=!ok;console.log(`${ok?'same':'NEW '}  ${r}: atlas ${v}, newest ${L.tag_name} (${L.published_at.slice(0,10)})`)}
for(const[r,v]of Object.entries(F.tags)){const L=(await get(r+'/tags?per_page=30')).map(t=>t.name),fresh=L.filter(t=>t.localeCompare(v,'en',{numeric:true})>0);n+=fresh.length;console.log(`${fresh.length?'NEW ':'same'}  ${r} tags: atlas ${v}${fresh.length?', newer: '+fresh.join(' '):''}`)}
console.log(n?'\nNext: clone the changed repository, run "node tools/schema.mjs <mcp clone> <a2a clone>", read its changelog, edit content/atlas/, update facts.json, then npm run build && npm test.':'\nNothing new. The atlas is up to date.');process.exitCode=n?1:0;
