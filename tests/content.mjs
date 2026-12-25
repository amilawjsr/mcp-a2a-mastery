// Checks that every idea is complete, unique, linked and sourced.
import {parseAll} from '../tools/parse.mjs';
const root=new URL('..',import.meta.url).pathname;
const d=parseAll(decodeURIComponent(root)+'content'); const err=[],warn=[];
const ids=new Set(d.ideas.map(i=>i.id)); const seen={};
const u=(k,v,id)=>{const x=k+':'+v.toLowerCase();if(seen[x])err.push(`${id}: repeats ${seen[x]} (${k}) ${v}`);seen[x]=id};
for(const s of d.stages){for(const k of['story','sum','q','place','draw'])if(!s[k])err.push(`stage ${s.id} lacks ${k}`)}
const types=new Set('seq flow loop line hub vs parts grid stack gate mesh state'.split(' '));
for(const i of d.ideas){
  u('id',i.id,i.id);u('name',i.name,i.id);u('spot',i.spot||'',i.id);u('def',i.def||'',i.id);u('mem',i.mem||'',i.id);
  for(const k of['spot','def','why','mem','cmp','org'])if(!i[k])err.push(`${i.id} lacks ${k}`);
  if(i.ex.length<3)err.push(`${i.id} ex<3`); if(!i.dia.length)err.push(`${i.id} no dia`);
  if(i.t.length<4)err.push(`${i.id} t<4`); if(i.f.length<4)err.push(`${i.id} f<4`); if(i.sc.length<2)err.push(`${i.id} sc<2`);
  if(!i.src.length)err.push(`${i.id} no src`);
  for(const s of i.src)if(!d.sources[s])err.push(`${i.id} unknown source ${s}`);
  for(const k of['link','not'])for(const x of i[k]){if(!ids.has(x))err.push(`${i.id} ${k} -> missing ${x}`);if(x===i.id)err.push(`${i.id} links itself`)}
  for(const a of[...i.t,...i.f.map(x=>x[0]),...i.sc])u('fact',a,i.id);
  for(const m of i.mc)if(m.w.length!==3)err.push(`${i.id} mc wrongs ${m.w.length}`);
  for(const g of i.dia){if(!types.has(g.type))err.push(`${i.id} dia ${g.type}`);if(g.steps.length<2)err.push(`${i.id} dia steps`);
    for(const s of g.steps)for(const [n,c] of s.entries())if(n&&c.length>100)warn.push(`${i.id} long caption ${c.length}: ${c}`)
    if(g.type==='seq'){const A=g.args[0].split(',').map(x=>x.trim()).concat();for(const s of g.steps){const [a,b]=s[0].split('>');if(!A.includes(a)||!A.includes(b))err.push(`${i.id} seq actor ${s[0]}`)}}}
  // the definition must not give the name away
  const names=[i.name,...i.aliases].map(x=>x.toLowerCase().replace(/^(the|an?) /,''));
  for(const nm of names){const re=new RegExp('\\b'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
    for(const [k,v]of[['def',i.def],['cmp',i.cmp],...i.sc.map(x=>['sc',x])])if(re.test(v||''))err.push(`${i.id} ${k} reveals "${nm}": ${v}`)}
}
console.log(`stages ${d.stages.length}, ideas ${d.ideas.length}, sources ${Object.keys(d.sources).length}`);
if(process.argv.includes('-v')){const c={};d.ideas.forEach(i=>i.pic.forEach(p=>c[p]=(c[p]||0)+1));console.log('props',JSON.stringify(c));console.log('places',d.stages.map(s=>s.id+':'+s.draw).join(' '));
 const t={};d.ideas.forEach(i=>i.dia.forEach(g=>t[g.type]=(t[g.type]||0)+1));console.log(t); const used=new Set(d.ideas.flatMap(i=>i.src));console.log('unused src',Object.keys(d.sources).filter(k=>!used.has(k)).join(' '))}
warn.forEach(w=>console.log('warn',w)); err.forEach(e=>console.log('ERR',e)); console.log(err.length?`${err.length} errors`:'content OK'); process.exit(err.length?1:0);
