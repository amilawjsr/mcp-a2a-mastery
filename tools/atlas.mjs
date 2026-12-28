// Parses content/atlas/*.txt into one object. Format: see README, "The atlas".
import fs from 'node:fs';import path from 'node:path';
const cut=s=>s.split('|').map(x=>x.trim());
export function parseAtlas(dir){const ch=[],sc=[],err=[];
  for(const f of fs.readdirSync(dir).filter(f=>/^\d-.*\.txt$/.test(f)).sort()){let c,s,v,step;const bad=(n,m)=>err.push(`${f}:${n+1} ${m}`);
    fs.readFileSync(path.join(dir,f),'utf8').split('\n').forEach((l,n)=>{if(!l.trim())return;
      if(l.startsWith('== ')){const[id,g,name,icon]=cut(l.slice(3));c={id,g,name,icon,s:[]};ch.push(c);return}
      if(l.startsWith('@ ')){const[id,t,kind,ideas='']=cut(l.slice(2));s={id,t,kind,ch:c.id,g:c.g,ideas:ideas.split(/\s+/).filter(Boolean),go:[]};v=null;step=null;if(kind==='flow'||kind==='state')s.v=[v={n:[],s:[]}];else if(kind==='versus'||kind==='duel')s.v=[];else s.r=[];if(kind==='duel')s.tb=[];sc.push(s);c.s.push(id);return}
      let m;if((m=l.match(/^(say|why): (.*)$/))){s[m[1]]=m[2];return}
      if(l.startsWith('go: ')){s.go=l.slice(4).trim().split(/\s+/);return}
      if((m=l.match(/^([A-C]): (.*)$/))){s.v.push(v={t:m[2],n:[],s:[]});step=null;return}
      if(l.startsWith('n: ')){for(const x of l.slice(3).split(';')){const k=x.trim().match(/^(\S+) (\S+) ([\d.]+),([\d.]+) (.+?)(?: >(\S+))?$/);if(!k)return bad(n,'node: '+x);v.n.push({id:k[1],i:k[2],x:+k[3],y:+k[4],l:k[5],...(k[6]?{to:k[6]}:{})})}return}
      if(l.startsWith('w: ')){v.w=l.slice(3).split(',').map(x=>x.trim().split('>'));return}
      if(l.startsWith('box: ')){const[a,b]=cut(l.slice(5));v.box={n:a.split(/\s+/),l:b};return}
      if(l.startsWith('> ')){const p=cut(l.slice(2)),a=p[0].split('>');if(p.length<3)return bad(n,'step');for(const q of a)if(!v.n.some(x=>x.id===q))bad(n,'no node '+q);v.s.push(step={a:a[0],b:a[1],p:p[1],c:p[2],...(p[3]?{k:p[3]}:{})});return}
      if(l.startsWith('~ ')){const o=step||s;o.j=(o.j?o.j+'\n':'')+l.slice(2);return}
      if(l.startsWith('- ')){if(s.kind==='code'){const r=l.slice(2),d=r.length-r.trimStart().length,p=cut(r);s.r.push({c:p[0],d:p[1]||'',i:d,...(p[2]?.startsWith('>')?{to:p[2].slice(1)}:{})})}else{const p=cut(l.slice(2));s.r.push({i:p[0],n:p[1],d:p[2],...(p[3]?.startsWith('>')?{to:p[3].slice(1)}:{}),...(p[4]?{k:p[4]}:{})})}return}
      if(l.startsWith('| ')&&s.tb){s.tb.push(cut(l.slice(2)));return}
      bad(n,'not understood: '+l.slice(0,50))})}
  // timeline and releases
  const tl=[],SEC={'+':'add','~':'chg','!':'dep','-':'rem'};let e;
  fs.readFileSync(path.join(dir,'timeline.txt'),'utf8').split('\n').forEach((l,n)=>{if(!l.trim()||l[0]==='#')return;if(/^\d{4}/.test(l)){const[d,lane,id,name,h,st,to]=cut(l);e={d,lane,name,h,st,items:[],...(id!=='-'?{id:'r-'+id}:{}),...(to?{to:to.slice(1)}:{})};tl.push(e);return}
    const[t,to]=cut(l.slice(2));if(!SEC[l[0]])err.push('timeline:'+(n+1));e.items.push({k:SEC[l[0]],t,...(to?{to:to.slice(1)}:{})})});
  const RC={id:'now-rel',g:'now',name:'Every edition',icon:'calendar',s:[]};for(const x of tl.filter(x=>x.id)){RC.s.push(x.id);sc.push({id:x.id,t:x.name,kind:'release',ch:RC.id,g:'now',ideas:[x.lane==='mcp'?'mcphistory':'a2ahistory'],go:[],say:x.h,tl:tl.indexOf(x)})}
  const R=tl.filter(x=>x.id);R.forEach(x=>{const same=R.filter(y=>y.lane===x.lane),k=same.indexOf(x),s=sc.find(s=>s.id===x.id);s.go=['now-timeline','now-lines',same[k-1]?.id,same[k+1]?.id].filter(Boolean)});
  const now={id:'now-time',g:'now',name:'The timeline',icon:'clock',s:['now-timeline','now-lines']};
  sc.push({id:'now-timeline',t:'Fly through time',kind:'time',ch:'now-time',g:'now',ideas:['mcphistory','a2ahistory'],go:['now-lines','r-mcp-2026-07-28','r-a2a-1-0','f-release'],say:'Every edition of both protocols, from the first idea to 2028.'},{id:'now-lines',t:'The life of each feature',kind:'lines',ch:'now-time',g:'now',ideas:['depr'],go:['now-timeline','f-clock'],say:'When each feature was born, when it was marked to retire, and when it went.'});
  const i=ch.findIndex(c=>c.g==='now');ch.splice(i,0,now,RC);
  const ref={id:'ref',g:'spec',name:'Every type and field',icon:'code',s:['ref-mcp','ref-a2a']};ch.push(ref);
  sc.push({id:'ref-mcp',t:'Every MCP type',kind:'schema',p:'mcp',ch:'ref',g:'spec',ideas:[],go:['m-methods','m-notifs','m-request','r-mcp-2026-07-28'],say:'The whole MCP schema. Tap a type to open it, then tap any field to go deeper.'},{id:'ref-a2a',t:'Every A2A object',kind:'schema',p:'a2a',ch:'ref',g:'spec',ideas:[],go:['a-ops','a-nouns','a-schema-tour','r-a2a-1-0'],say:'The whole A2A data model. Tap an object to open it, then tap any field to go deeper.'});
  const lines=fs.readFileSync(path.join(dir,'lines.txt'),'utf8').split('\n').filter(l=>l.trim()&&l[0]!=='#').map(cut).map(([n,lane,a,dep,rem,to])=>({n,lane,a,dep,rem,to}));
  const ids=new Set(sc.map(s=>s.id));if(ids.size!==sc.length)err.push('double id');
  const chk=(t,w)=>{if(t&&!ids.has(t))err.push(`${w}: no scene ${t}`)};
  for(const s of sc){s.go.forEach(g=>chk(g,s.id));(s.r||[]).forEach(r=>chk(r.to,s.id));(s.v||[]).forEach(v=>v.n.forEach(x=>chk(x.to,s.id)))}
  tl.forEach(x=>{chk(x.to,x.name);x.items.forEach(i=>chk(i.to,x.name))});lines.forEach(l=>chk(l.to,l.n));
  if(err.length)throw new Error('Atlas content:\n'+err.join('\n'));
  // the guided order follows the chapters
  const order=ch.flatMap(c=>c.s),by=Object.fromEntries(sc.map(s=>[s.id,s]));
  return{asof:JSON.parse(fs.readFileSync(path.join(dir,'facts.json'),'utf8')).asof,ch,sc:order.map(i=>by[i]),tl,lines,schema:JSON.parse(fs.readFileSync(path.join(dir,'schema.json'),'utf8'))}}
if(process.argv[1]?.endsWith('atlas.mjs')){const a=parseAtlas(path.join(decodeURIComponent(new URL('..',import.meta.url).pathname),'content/atlas'));const ic={};a.ch.forEach(c=>ic[c.icon]=1);a.sc.forEach(s=>{(s.r||[]).forEach(r=>r.i&&typeof r.i==='string'&&(ic[r.i]=1));(s.v||[]).forEach(v=>v.n.forEach(n=>ic[n.i]=1))});
  const K={};a.sc.forEach(s=>K[s.kind]=(K[s.kind]||0)+1);console.log(a.sc.length+' scenes',a.ch.length+' chapters',K,'\nicons',Object.keys(ic).sort().join(' '))}
