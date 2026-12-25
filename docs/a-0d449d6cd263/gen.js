// Builds the question bank from the written knowledge. Pure code: used by the app and by the tests.
export const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
export const rng=seed=>{let a=typeof seed==='string'?hash(seed):seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const shuffle=(arr,r)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COMMON=new Set('mcp a2a the and for with from into what who how why where does this that their your agent agents server servers client clients tool tools message messages three does work way ways one two their own same many much more over only like when reply made'.split(' '));
const stem=w=>w.replace(/(ings?|ed|es|s|ion|ions)$/,'');
export const words=s=>new Set((s.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).filter(w=>!COMMON.has(w)).map(stem));
// true when the text shares a telling word with the right answer that no wrong answer shares
export const leaks=(text,right,wrongs)=>{const t=words(text),o=wrongs.map(words);for(const w of words(right))if(t.has(w)&&!o.some(s=>s.has(w)))return true;return false};
export const reveals=(text,idea)=>[idea.name,...idea.aliases].some(n=>{const x=n.toLowerCase().replace(/^(the|an?) /,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^a-z0-9])'+x+'s?($|[^a-z0-9])','i').test(text)});
const ORD={seq:1,flow:1,line:1,loop:1},LAB={parts:1,hub:1,grid:1,stack:1};
export const stepText=(g,s)=>g.type==='seq'?s[0].replace('>',' → ')+': '+s[1]:g.type==='line'?s[1]:s[0];
export function build(data){
  const I=data.ideas,by=Object.fromEntries(I.map(i=>[i.id,i])),stOf=Object.fromEntries(data.stages.map((s,n)=>[s.id,n]));
  const near=(a,b)=>a.not.includes(b.id)||b.not.includes(a.id), linked=(a,b)=>a.link.includes(b.id)||b.link.includes(a.id);
  const out=[],keys=new Set();
  const add=(i,type,kind,o)=>{const body=[o.q,o.s||'',o.dia?JSON.stringify(o.dia):'',(o.opts||[]).slice(0,1).join(),(o.items||[]).join('|')].join('¦');
    const key=i.id+'¦'+body;if(keys.has(key))return;keys.add(key);
    out.push({id:`${i.id}.${type}.${hash(body).toString(36)}`,idea:i.id,stage:i.stage,type,kind,...o})};
  for(const i of I){
    const r=rng('q'+i.id);
    const pool=(strict)=>{const c=I.filter(x=>x.id!==i.id&&!near(i,x)&&!(strict&&linked(i,x)));
      const same=shuffle(c.filter(x=>x.stage===i.stage),r),rel=shuffle(c.filter(x=>x.stage!==i.stage&&(linked(i,x)||Math.abs(stOf[x.stage]-stOf[i.stage])<=1)),r),rest=shuffle(c.filter(x=>x.stage!==i.stage),r);
      return [...new Set([...same.slice(0,2),...rel.slice(0,2),...same.slice(2),...rest])]};
    const isX=`${i.name}. ${i.def}`;
    // name the idea from a clue
    const naming=(q,s,strict,kind)=>{if(!s||reveals(s,i))return;const p=pool(strict);
      for(let k=0;k<4;k++){const w=p.slice(k,k+3);if(w.length===3&&!leaks(s,i.name,w.map(x=>x.name))){add(i,'mc',kind,{q,s,opts:[i.name,...w.map(x=>x.name)],why:isX});return}}};
    naming('Which idea is described here?',i.def,false,'which');
    naming('Which idea exists for this reason?',i.why,true,'which');
    naming('Which idea does this everyday comparison fit best?',i.cmp,false,'which');
    naming('Memory check: which idea lives in this picture?',i.mem,false,'memory');
    naming('Memory check: which idea is kept at this spot?',i.spot,false,'memory');
    i.sc.forEach(s=>naming('What is this an example of?',s,false,'scenario'));
    i.ex.forEach(s=>naming('Which idea does this example show?',s,true,'scenario'));
    // choose the right text for a name
    const texting=(q,k,kind)=>{const good=[].concat(i[k]),p=pool(false);good.forEach((g,n)=>{if(reveals(g,i))return;
      const c=p.slice(n*3).map(x=>({t:[].concat(x[k])[n%[].concat(x[k]).length],x})).filter(o=>o.t&&!reveals(o.t,o.x)).sort((a,b)=>Math.abs(a.t.length-g.length)-Math.abs(b.t.length-g.length)).slice(0,8);
      const w=shuffle(c,r).slice(0,3).map(o=>o.t);if(w.length===3&&!leaks(i.name,g,w))add(i,'mc',kind,{q,opts:[g,...w],why:isX})})};
    texting(`Which sentence defines this: ${i.name}?`,'def','which');
    texting(`Why does this exist: ${i.name}?`,'why','why');
    texting(`Which comparison fits this best: ${i.name}?`,'cmp','which');
    texting(`Memory check: where in the harbour is this kept: ${i.name}?`,'spot','memory');
    texting(`Which situation shows this: ${i.name}?`,'sc','scenario');
    // true facts and common mistakes
    i.t.forEach(t=>add(i,'tf','tf',{q:'True or false?',s:t,opts:['True','False'],why:isX}));
    i.f.forEach(([f,c])=>add(i,'tf','tf',{q:'True or false?',s:f,opts:['False','True'],why:c}));
    const close=(list,t,get)=>list.map(x=>({x,d:Math.abs(get(x).length-t.length)+r()*12})).sort((a,b)=>a.d-b.d).map(o=>o.x);
    i.t.forEach(t=>add(i,'mc','fact',{q:`About this idea: ${i.name}. Which statement is true?`,opts:[t,...close(i.f,t,x=>x[0]).slice(0,3).map(x=>x[0])],why:'The other three are common mistakes. '+close(i.f,t,x=>x[0])[0][1]}));
    i.f.forEach(([f,c])=>add(i,'mc','fact',{q:`About this idea: ${i.name}. Which statement is NOT true?`,opts:[f,...close(i.t,f,x=>x).slice(0,3)],why:c}));
    i.f.forEach(([f,c],n)=>{const w=i.f.filter((_,m)=>m!==n).map(x=>x[1]);if(!leaks(f,c,w)||true)add(i,'mc','fix',{q:'A friend says this. Which reply puts exactly this mistake right?',s:f,opts:[c,...shuffle(w,r).slice(0,3)],why:c})});
    for(const nT of[2,1,3]){const T=shuffle(i.t,r).slice(0,nT),F=shuffle(i.f,r).slice(0,4-nT);
      add(i,'multi','fact',{q:'Tap every true statement. There may be one, two or three.',items:[...T,...F.map(x=>x[0])],good:nT,why:F.map(x=>x[1]).join(' ')})}
    i.mc.forEach(m=>add(i,'mc','scenario',{q:m.q,opts:[m.a,...m.w],why:m.why}));
    // memory palace matching
    {const w=pool(false).filter(x=>!reveals(x.spot,x)&&!leaks(x.spot,x.name,[])).slice(0,3);if(w.length===3&&!reveals(i.spot,i)&&!leaks(i.spot,i.name,[]))
      add(i,'match','memory',{q:'Match each idea to its spot in the harbour.',pairs:[i,...w].map(x=>[x.name,x.spot]),items:[i,...w].map(x=>x.id),why:'Each spot holds one idea. Walk past the spots in your mind to recall them.'})}
    // diagrams
    i.dia.forEach((g,gi)=>{
      const S=g.steps,txt=S.map(s=>stepText(g,s)),uniq=new Set(txt).size===txt.length,cap=n=>S[n][g.type==='seq'?2:1]||'';
      if(ORD[g.type]&&uniq){
        const of=`Put these in the right order: ${i.name}.`;
        const sets=S.length<=5?[S.map((_,n)=>n)]:[S.map((_,n)=>n).slice(0,5),S.map((_,n)=>n).slice(-5)];
        sets.forEach(ix=>add(i,'order','order',{q:of,items:ix.map(n=>txt[n]),why:'Step by step: '+ix.map(n=>txt[n].replace(/[.]$/,'')).join('; ')+'.'}));
        for(let n=1;n<=S.length-4;n++)add(i,'mc','diagram',{q:'Look at the diagram. What happens next?',dia:{idea:i.id,n:gi,upto:n},opts:[txt[n],...shuffle(txt.slice(n+1),r).slice(0,3)],why:cap(n)||txt[n]});
      }
      if(g.type==='line'){S.forEach((s,n)=>{const o=shuffle(S.filter((_,m)=>m!==n),r).slice(0,3);if(o.length<3)return;
        add(i,'mc','date',{q:'When did this happen?',s:s[1],opts:[s[0],...o.map(x=>x[0])],why:`${s[0]}: ${s[1]}`});
        add(i,'mc','date',{q:`What happened then: ${s[0]}?`,opts:[s[1],...o.map(x=>x[1])],why:`${s[0]}: ${s[1]}`})})}
      if((LAB[g.type]||(g.type==='flow'&&S.every(s=>s[1])))&&S.length>=3){S.forEach((s,n)=>{const o=shuffle(S.filter((_,m)=>m!==n),r).slice(0,3);if(o.length<3)return;
          if(!leaks(s[1],s[0],o.map(x=>x[0])))add(i,'mc','diagram',{q:`Look at the diagram. Which label belongs at ${'ABCDEFGH'[n]}?`,dia:{idea:i.id,n:gi,mask:1},opts:[s[0],...o.map(x=>x[0])],why:`${s[0]}: ${s[1]}`});
          if(!leaks(s[0],s[1],o.map(x=>x[1])))add(i,'mc','part',{q:`In this idea: ${i.name}, what goes with “${s[0]}”?`,opts:[s[1],...o.map(x=>x[1])],why:`${s[0]}: ${s[1]}`})});
        if(S.length>=4&&!S.some(s=>leaks(s[1],s[0],[])))add(i,'match','match',{q:`Match the pairs: ${i.name}.`,pairs:S.slice(0,4).map(s=>[s[0],s[1]]),items:S.slice(0,4).map(s=>s[0]),why:S.slice(0,4).map(s=>s[0]+': '+s[1]).join(' ')})}
      if(g.type==='vs'){const [L,R]=g.args;S.forEach(s=>{if(s[1]===s[2])return;
          for(const k of[1,2])if(!leaks(s[k],g.args[k-1],[g.args[2-k]]))add(i,'side','diagram',{q:`Which side is this true of?`,s:`${s[0]}: ${s[k]}`,opts:[g.args[k-1],g.args[2-k]],why:`${s[0]}. ${L}: ${s[1]}. ${R}: ${s[2]}.`})})}
      if(g.type==='gate'&&new Set(S.map(s=>s[1])).size===S.length&&S.length>=4)S.forEach((s,n)=>{const o=shuffle(S.filter((_,m)=>m!==n),r).slice(0,3);
          add(i,'mc','diagram',{q:`Follow the arrows. Which result belongs at ${'ABCDEFGH'[n]}?`,dia:{idea:i.id,n:gi,mask:1},opts:[s[1],...o.map(x=>x[1])],why:(s[0]==='else'?'If every answer is no':s[0]+' Yes')+': '+s[1]})});
      if(g.type==='state')S.forEach((s,n)=>{const o=shuffle(S.filter((x,m)=>m!==n&&x[1]!==s[1]),r).slice(0,3);
          add(i,'mc','diagram',{q:'What does this change of state mean?',s:s[0].replace('>',' → ').replaceAll('_ ','_'),opts:[s[1],...o.map(x=>x[1])],why:s[1]})});
    });
  }
  return out;
}
// Show order: a seeded shuffle, so the right answer is not always first.
export function present(q,seed){const r=rng(q.id+seed);
  if(q.type==='tf')return{...q,view:['True','False'],a:q.opts[0]==='True'?0:1};
  if(q.type==='mc'||q.type==='side'){const v=shuffle(q.opts,r);return{...q,view:v,a:v.indexOf(q.opts[0])}}
  if(q.type==='multi'){const v=shuffle(q.items,r);return{...q,view:v,good:v.map(x=>q.items.indexOf(x)<q.good)}}
  if(q.type==='order'){let v=shuffle(q.items,r);if(v.every((x,k)=>x===q.items[k]))v=v.slice(1).concat(v[0]);return{...q,view:v}}
  if(q.type==='match')return{...q,left:shuffle(q.pairs.map(p=>p[0]),r),right:shuffle(q.pairs.map(p=>p[1]),r)};
  return q}
