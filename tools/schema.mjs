// Reads the official schemas and writes content/atlas/schema.json (names, types and required flags only).
// Usage: node tools/schema.mjs <modelcontextprotocol clone> <A2A clone>
import fs from 'node:fs';import path from 'node:path';
const [M,A]=process.argv.slice(2),root=decodeURIComponent(new URL('..',import.meta.url).pathname);
const close=(t,i,a='{',b='}')=>{let d=1;while(d&&i<t.length){if(t[i]===a)d++;else if(t[i]===b)d--;i++}return i};
const split=(s,sep)=>{const o=[];let d=0,c='';for(const ch of s){if('{[(<'.includes(ch))d++;if('}])>'.includes(ch))d--;if(ch===sep&&!d){o.push(c);c=''}else c+=ch}if(c.trim())o.push(c);return o.map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean)};
function ts(file){const raw=fs.readFileSync(file,'utf8'),cat={};for(const m of raw.matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*?)\*\/\s*export (?:interface|type|const) (\w+)/g)){const c=m[1].match(/@category\s+`?([^`\n*]+)`?/);if(c)cat[m[2]]=c[1].trim()}
  const t=raw.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,''),out=[];
  for(const m of t.matchAll(/export (interface|type|const) (\w+)/g)){const n=m[2],i=m.index+m[0].length;
    if(m[1]==='interface'){const b=t.indexOf('{',i);let head=t.slice(i,b);let s=b;if(/Omit<\s*$|Omit<[^>]*$/.test(head)){const e=t.indexOf('>',i);s=t.indexOf('{',e);head=t.slice(i,s)}
      const e=close(t,s+1),f=split(t.slice(s+1,e-1),';').map(x=>{const k=x.match(/^("[^"]+"|[\w$]+|\[[^\]]+\])(\?)?:\s*([\s\S]*)$/);return k?[k[1].replace(/"/g,''),k[3].replace(/^\| /,''),k[2]?0:1]:null}).filter(Boolean);
      const ext=(head.match(/extends([\s\S]*)/)||['',''])[1].replace(/\s+/g,' ').trim();out.push({n,c:cat[n]||'',x:ext?split(ext,','):[],f})}
    else{const e=t.indexOf(';',t.indexOf('=',i));let eq=t.indexOf('=',i)+1,en=e;if(m[1]==='type'){let d=0,j=eq;while(j<t.length&&(t[j]!==';'||d)){if('{[('.includes(t[j]))d++;if('}])'.includes(t[j]))d--;j++}en=j}out.push({n,c:cat[n]||'',a:t.slice(eq,en).replace(/\s+/g,' ').trim().replace(/^\| /,''),k:m[1]==='const'?1:0})}}
  return out}
const vs=fs.readdirSync(path.join(M,'schema')).filter(v=>/^\d/.test(v)).sort(),all=vs.map(v=>[v,ts(path.join(M,'schema',v,'schema.ts')).filter(t=>!t.k)]);
const diff=all.map(([v,t],i)=>{const n=new Set(t.map(x=>x.n)),p=i?new Set(all[i-1][1].map(x=>x.n)):new Set();return{v,n:n.size,add:i?[...n].filter(x=>!p.has(x)):[],del:[...p].filter(x=>!n.has(x))}});
const L=vs.at(-1),mcp=ts(path.join(M,'schema',L,'schema.ts'));
const p=fs.readFileSync(path.join(A,'specification/a2a.proto'),'utf8').replace(/\/\/.*$/gm,''),a2a=[];
const jn=s=>s.replace(/_(\w)/g,(_,c)=>c.toUpperCase()),ty=s=>({'google.protobuf.Struct':'object','google.protobuf.Value':'any JSON value','google.protobuf.Timestamp':'timestamp',bytes:'bytes (base64)',int32:'integer',bool:'boolean'}[s]||s);
for(const m of p.matchAll(/^(message|enum)\s+(\w+)\s*\{/gm)){const e=close(p,m.index+m[0].length),b=p.slice(m.index+m[0].length,e-1).replace(/reserved[^;]*;|option [^;]*;/g,'');
  if(m[1]==='enum'){a2a.push({n:m[2],e:[...b.matchAll(/(\w+)\s*=\s*\d+/g)].map(x=>x[1]).filter(x=>!/UNSPECIFIED/.test(x))});continue}
  const one=[...b.matchAll(/oneof\s+\w+\s*\{([^}]*)\}/g)].flatMap(x=>[...x[1].matchAll(/([\w.]+)\s+(\w+)\s*=/g)].map(y=>y[2]));
  const f=[...b.matchAll(/(repeated |optional )?(map<[^>]+>|[\w.]+)\s+(\w+)\s*=\s*\d+\s*(\[[^\]]*\])?/g)].filter(x=>x[2]!=='oneof').map(x=>[jn(x[3]),(x[1]==='repeated '?'list of ':'')+(x[2].startsWith('map')?'map of '+ty(x[2].match(/,\s*([\w.]+)/)[1]):ty(x[2])),one.includes(x[3])?2:/REQUIRED/.test(x[4]||'')?1:0]);a2a.push({n:m[2],f})}
fs.writeFileSync(path.join(root,'content/atlas/schema.json'),JSON.stringify({mcp:{v:L,types:mcp,diff},a2a:{v:'1.0.1',types:a2a}}));
console.log(`MCP ${L}: ${mcp.length} names; A2A: ${a2a.length} objects;`,diff.map(d=>`${d.v} ${d.n} +${d.add.length} -${d.del.length}`).join(' | '));
