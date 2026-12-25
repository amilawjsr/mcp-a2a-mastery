// Checks every question: well formed, one right answer, nothing given away.
import {parseAll} from '../tools/parse.mjs'; import {build,present,reveals} from '../src/gen.js';
const d=parseAll(decodeURIComponent(new URL('../content',import.meta.url).pathname)); const Q=build(d),err=[];
const by=Object.fromEntries(d.ideas.map(i=>[i.id,i])); const ids=new Set(),per={},ty={};let longest=0,mc=0,yes=0,tf=0;const pos=[0,0,0,0];
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
for(const q of Q){const i=by[q.idea];per[q.idea]=(per[q.idea]||0)+1;ty[q.type]=(ty[q.type]||0)+1;
  if(ids.has(q.id))err.push('dup id '+q.id);ids.add(q.id); if(!q.q||!q.why)err.push('no text '+q.id);
  if(q.type==='mc'){mc++;if(q.opts.length!==4)err.push(q.id+' options '+q.opts.length);
    if(q.opts.slice(1).every(o=>o.length<q.opts[0].length*0.8))longest++;
    const p=present(q,'x');pos[p.a]++;if(p.view[p.a]!==q.opts[0])err.push('lost answer '+q.id)}
  if(q.opts&&new Set(q.opts.map(norm)).size!==q.opts.length)err.push('same options '+q.id+' '+JSON.stringify(q.opts));
  if(q.items&&new Set(q.items.map(norm)).size!==q.items.length)err.push('same items '+q.id);
  if(q.pairs&&(new Set(q.pairs.map(p=>norm(p[0]))).size!==q.pairs.length||new Set(q.pairs.map(p=>norm(p[1]))).size!==q.pairs.length))err.push('match not one-to-one '+q.id);
  if(q.s&&q.opts&&q.opts[0]===i.name&&reveals(q.s,i))err.push('reveals '+q.id);
  if(q.type==='mc'&&q.opts[0]===i.name)for(const o of q.opts.slice(1)){const x=d.ideas.find(z=>z.name===o);if(i.not.includes(x.id)||x.not.includes(i.id))err.push('second right answer '+q.id)}
  if(q.s&&q.opts&&q.type!=='tf'&&q.type!=='side'&&norm(q.s).includes(norm(q.opts[0])))err.push('option inside question '+q.id+' '+q.s);
  if(q.type==='tf'){tf++;if(q.opts[0]==='True')yes++}
  if(q.type==='order'&&(q.items.length<3))err.push('short order '+q.id)}
const n=Object.values(per);
console.log(`questions ${Q.length}; per idea min ${Math.min(...n)} max ${Math.max(...n)} avg ${(Q.length/n.length).toFixed(1)}`);console.log(ty);
console.log(`right answer clearly longest: ${(100*longest/mc).toFixed(1)}%; true share ${(100*yes/tf).toFixed(0)}%; positions ${pos}`);
if(longest/mc>.25)err.push('length gives answers away');
if(process.argv[2])Q.filter(q=>q.idea===process.argv[2]).forEach(q=>console.log(q.type,'|',q.q,'|',q.s||'','|',(q.opts||q.items).join(' // ')));
err.slice(0,40).forEach(e=>console.log('ERR',e));console.log(err.length?err.length+' errors':'questions OK');process.exit(err.length?1:0);
