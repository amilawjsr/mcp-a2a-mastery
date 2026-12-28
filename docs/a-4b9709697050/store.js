// Progress, spaced reviews and mastery. Everything stays on this device.
export const KEY='mcp-a2a-mastery.progress.v1';
const M=6e4,H=60*M,D=24*H;
export const GAPS=[0,5*M,30*M,4*H,16*H,2*D,4*D,8*D]; // wait after reaching each level
const blank=()=>({v:1,start:0,ideas:{},q:{},stages:{},hist:[],act:{},runs:{},set:{theme:'auto',motion:'auto'}});
const ok=o=>o&&typeof o==='object'&&!Array.isArray(o);
export function clean(x){const b=blank();if(!ok(x)||x.v!==1)return null;
  for(const k of['ideas','q','stages','act'])if(!ok(x[k]))return null;if(!Array.isArray(x.hist)||!ok(x.set))return null;
  if(x.runs&&!ok(x.runs))return null;
  return{...b,...x,set:{...b.set,...x.set}}}
export function makeStore(box,clock=()=>Date.now()){
  let s=blank(),fail=false;
  try{s=clean(JSON.parse(box.getItem(KEY)))||blank()}catch{}
  const save=()=>{try{box.setItem(KEY,JSON.stringify(s));fail=false}catch{fail=true}};
  const day=(t=clock())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
  const act=()=>s.act[day()]=s.act[day()]||{q:0,ok:0,ideas:0};
  const idea=id=>s.ideas[id]=s.ideas[id]||{seen:0,box:0,due:0,ok:0,bad:0,sp:[],m:0};
  const A={
    get s(){return s},get failed(){return fail},save,day,now:clock,
    begin(){if(!s.start){s.start=clock();save()}},
    dayNo(){if(!s.start)return 1;const a=new Date(s.start),b=new Date(clock());a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.round((b-a)/D)+1},
    see(id){const i=idea(id);if(!i.seen){i.seen=clock();act().ideas++;A.begin()}save()},
    // one answer: right answers that were due move the idea up; wrong ones bring it back in two minutes
    answer(q,right,{review=true}={}){const t=clock(),i=idea(q.idea),r=s.q[q.id]=s.q[q.id]||[0,0,0];if(!i.seen)i.seen=t;
      r[0]++;if(right)r[1]++;r[2]=t;const a=act();a.q++;if(right)a.ok++;A.begin();
      if(review){if(right){i.ok++;if(t>=i.due){i.box=Math.min(GAPS.length-1,i.box+1);i.due=t+GAPS[i.box];i.sp.push(t);if(i.sp.length>12)i.sp.shift()}
          if(!i.m&&i.sp.length>=4&&t-i.sp[0]>=12*H&&i.box>=3)i.m=t}
        else{i.bad++;i.box=Math.max(0,i.box-2);i.due=t+2*M;i.sp=i.sp.slice(-2);i.m=0}}
      save()},
    rate(id,level){const t=clock(),i=idea(id);if(!i.seen)i.seen=t;if(level===0){i.due=t+2*M;i.box=Math.max(0,i.box-1);i.m=0}else if(level===1)i.due=Math.min(i.due||Infinity,t+30*M);save()},
    status(id){const i=s.ideas[id];if(!i||!i.seen)return'new';if(i.m)return'mastered';return i.ok+i.bad>0?'learning':'explored'},
    due(){const t=clock();return Object.keys(s.ideas).filter(k=>{const i=s.ideas[k];return i.ok+i.bad>0&&i.due<=t}).sort((a,b)=>s.ideas[a].due-s.ideas[b].due)},
    nextDue(){return Math.min(...Object.values(s.ideas).filter(i=>i.ok+i.bad>0).map(i=>i.due),Infinity)},
    record(h){s.hist.unshift({t:clock(),...h});s.hist.length=Math.min(s.hist.length,200);save()},
    gate(stage,score,total){const g=s.stages[stage]=s.stages[stage]||{best:0,tries:0,passed:0};g.tries++;const p=score/total;g.best=Math.max(g.best,p);if(p>=.8&&!g.passed)g.passed=clock();save();return p>=.8},
    run(k,r){if(r)s.runs[k]=r;else delete s.runs[k];save()},
    walked(st){const g=s.stages[st]=s.stages[st]||{best:0,tries:0,passed:0};g.walked=clock();save()},
    setting(k,v){s.set[k]=v;save()},
    backup(){return JSON.stringify({app:'MCP & A2A Mastery',saved:new Date(clock()).toISOString(),data:s})},
    restore(txt){let j;try{j=JSON.parse(txt)}catch{return'That text is not a backup file.'}const c=clean(j&&j.data);if(!c||j.app!=='MCP & A2A Mastery')return'That file is not a backup from this app.';s=c;save();return''},
    reset(){const set=s.set;s=blank();s.set=set;save()}
  };
  return A}
// Choose questions: unseen first, then those answered wrong or longest ago; mix ideas and types.
export function pick(pool,n,s,rand=Math.random,avoid=new Set()){
  const by={};for(const q of pool){if(avoid.has(q.id))continue;(by[q.idea]=by[q.idea]||[]).push(q)}
  const rank=q=>{const r=s.q[q.id];return(r?1e3+(r[1]/r[0])*500+r[2]/1e13*100:0)+rand()*(r?20:900)};
  for(const k in by)by[k]=by[k].map(q=>[rank(q),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const ids=Object.keys(by).map(k=>[rand(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),out=[],cnt={};
  while(out.length<n){let got=false;for(const k of ids){if(out.length>=n)break;const L=by[k];if(!L.length)continue;let j=0,b=Infinity;
      for(let x=0;x<Math.min(L.length,12);x++){const v=(cnt[L[x].kind]||0)*1.6+x+(s.q[L[x].id]?30:0);if(v<b){b=v;j=x}}
      const q=L.splice(j,1)[0];cnt[q.kind]=(cnt[q.kind]||0)+1;out.push(q);got=true}
    if(!got)break}
  return out}
