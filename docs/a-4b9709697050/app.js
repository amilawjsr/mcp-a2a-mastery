import {DATA} from './data.js';import {build,present} from './gen.js';import {draw,caption,esc} from './diagrams.js';import {place,scene} from './places.js';import {PROPS} from './props.js';import {makeStore,pick} from './store.js';import {ic} from './icons.js';import {makeAtlas} from './atlas.js';
const VERSION='4b9709697050';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const view=$('#view'),root=document.documentElement;
let mem={};const box=(()=>{try{localStorage.setItem('mcp-a2a-mastery.test','1');localStorage.removeItem('mcp-a2a-mastery.test');return localStorage}catch{return{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}}}})();
const S=makeStore(box),I=DATA.ideas,ST=DATA.stages,BY=Object.fromEntries(I.map(i=>[i.id,i])),SB=Object.fromEntries(ST.map((s,n)=>[s.id,{...s,n}]));
const Q=build(DATA),QB=Object.fromEntries(Q.map(q=>[q.id,q])),QI={};for(const q of Q)(QI[q.idea]=QI[q.idea]||[]).push(q);
const pc=(a,b)=>b?Math.round(100*a/b):0,go=h=>{location.hash=h};
const plural=(n,w)=>`${n.toLocaleString('en')} ${w}${n===1?'':'s'}`;
const STAT={new:'Not seen',explored:'Explored',learning:'Learning',mastered:'Mastered'};
const mark=s=>`<span class="mk mk-${s}" role="img" aria-label="${STAT[s]}"></span>`;
const reduce=()=>S.s.set.motion==='off'||(S.s.set.motion==='auto'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function theme(){const t=S.s.set.theme,d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);root.dataset.theme=d?'dark':'light';root.dataset.motion=reduce()?'off':'on';$('meta[name=theme-color]').content=d?'#071A24':'#E9F1F0'}
const btn=(act,label,cls='',arg='',icon='')=>`<button type="button" class="btn ${cls}" data-act="${act}"${arg!==''?` data-arg="${esc(arg)}"`:''}>${icon?ic(icon,20):''}<span>${label}</span></button>`;
const link=(h,label,cls='btn',icon='')=>`<a class="${cls}${icon==='next'?' rev':''}" href="#/${h}">${icon?ic(icon,20):''}<span>${label}</span></a>`;
const bar=(v,l)=>`<div class="bar" role="img" aria-label="${l}: ${v}%"><i style="width:${v}%"></i></div>`;
const proto=p=>`<span class="pro pro-${p}">${p==='both'?'MCP + A2A':p.toUpperCase()}</span>`;
const stats=ids=>{const c={new:0,explored:0,learning:0,mastered:0};ids.forEach(i=>c[S.status(i)]++);return{...c,n:ids.length,seen:ids.length-c.new}};
const acc=ids=>{let a=0,b=0;ids.forEach(i=>{const x=S.s.ideas[i];if(x){a+=x.ok;b+=x.ok+x.bad}});return b?pc(a,b):null};
const when=t=>{const m=Math.max(0,Math.round((t-Date.now())/6e4));return m<1?'now':m<60?`in ${plural(m,'minute')}`:m<1440?`in ${plural(Math.round(m/60),'hour')}`:`in ${plural(Math.round(m/1440),'day')}`};
const src=k=>{const s=DATA.sources[k];return`<a class="src" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ic('link',18)}<span>${esc(s.title)}</span></a>`};

/* ---------- diagram player ---------- */
const players=new Set();
const player=(id,n=0,o={})=>`<div class="player" data-id="${id}" data-n="${n}"${o.mask?' data-mask="1"':''}${o.upto!=null?` data-upto="${o.upto}"`:''}></div>`;
function mount(el){const g=BY[el.dataset.id].dia[+el.dataset.n],still=el.dataset.mask||el.dataset.upto;let k=-1,t=0,on=false,W=0,mine=false;
  const total=g.steps.length;
  el.innerHTML=`<div class="canvas"></div>`+(still?'':`<div class="pb"><div class="cap" aria-live="polite"></div><div class="ctl"><button type="button" class="rb" data-p="-1" aria-label="Previous step">${ic('back')}</button><button type="button" class="rb play" data-p="play" aria-label="Play the steps">${ic('play')}</button><button type="button" class="rb" data-p="1" aria-label="Next step">${ic('next')}</button><span class="cnt"></span><button type="button" class="tb-all" data-p="all">Show all</button></div></div>`);
  const cv=$('.canvas',el);
  const paint=()=>{const w=Math.min(560,Math.floor(el.clientWidth));if(w<120)return;if(w!==W){W=w;cv.innerHTML=draw(g,w,{mask:el.dataset.mask,upto:el.dataset.upto!=null?+el.dataset.upto:undefined})}if(still)return;
    const sv=$('svg',cv);sv.classList.toggle('play',k>=0);$$('.st',sv).forEach(s=>{const n=+s.dataset.n;s.classList.toggle('on',n<=k);s.classList.toggle('now',n===k)});
    if(g.type==='state'){const s=k>=0?g.steps[k][0].split('>')[1]:'';$$('.sn',sv).forEach(x=>x.classList.toggle('hot',x.dataset.s===s))}
    $('.cap',el).textContent=k<0?'Press play to watch it step by step.':caption(g,k);$('.cnt',el).textContent=k<0?`${total} steps`:`${k+1} of ${total}`;
    const b=$('[data-p=play]',el);b.innerHTML=ic(on?'pause':'play');b.setAttribute('aria-label',on?'Pause':'Play the steps')};
  // once the reader has pressed a button, keep the active step above the controls
  const follow=()=>{if(!mine||k<0)return;const a=$$('.now .box,.now .lane,.now .ln,.now .note',cv).map(x=>x.getBoundingClientRect());if(!a.length)return;const lo=Math.max(...a.map(x=>x.bottom)),hi=Math.min(...a.map(x=>x.top)),bar=$('.pb',el).getBoundingClientRect().top-14,d=lo>bar?lo-bar:hi<100?hi-120:0;if(d)scrollBy({top:d,behavior:reduce()?'auto':'smooth'})};
  const stop=()=>{clearTimeout(t);on=false};
  const tick=()=>{if(!el.isConnected)return stop();if(k>=total-1){t=setTimeout(()=>{stop();k=-1;paint()},3200);return}k++;paint();follow();t=setTimeout(tick,1500+caption(g,k).length*38)};
  const play=()=>{stop();on=true;if(k>=total-1)k=-1;tick()};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=b.dataset.p;mine=true;if(p==='play'){if(on){stop();paint()}else play();return}stop();k=p==='all'?-1:Math.max(0,Math.min(total-1,k+ +p));paint();follow()});
  paint();const ob=new ResizeObserver(paint);ob.observe(el);let io;
  if(!still&&!reduce()){io=new IntersectionObserver(x=>{if(x[0].isIntersecting){io.disconnect();setTimeout(()=>{if(el.isConnected&&!on&&k<0)play()},700)}},{rootMargin:'0px 0px -240px 0px',threshold:Math.min(.75,300/(cv.clientHeight||300))});io.observe(cv)}
  players.add({kill(){stop();ob.disconnect();io&&io.disconnect()}})}
function show(html,{full=false,title='',wide=false}={}){players.forEach(p=>p.kill());players.clear();document.body.classList.toggle('full',full);document.body.classList.toggle('wide',wide);view.innerHTML=html;$$('.player').forEach(mount);document.title=(title?title+' · ':'')+'MCP & A2A Atlas'}
const top=(t,back,extra='')=>`<header class="top">${back!=null?`<a class="rb" href="#/${back}" aria-label="Back">${ic('back')}</a>`:''}<h1>${t}</h1>${extra}</header>`;
const headLinks=`<nav class="hl" aria-label="More"><a class="rb" href="#/search" aria-label="Search">${ic('search')}</a><a class="rb" href="#/scores" aria-label="Scores">${ic('scores')}</a></nav>`;

const AT=makeAtlas({S,show,go,reduce,players,ideas:Object.fromEntries(I.map(i=>[i.id,i.name])),headLinks,nq:Q.length});

/* ---------- journey ---------- */
const gate=id=>S.s.stages[id]||{best:0,tries:0,passed:0};
function next(){const due=S.due().length;const w=ST.find(s=>S.s.runs['walk-'+s.id]);
  if(due>=12)return{t:`Review ${plural(due,'idea')}`,d:'Short reviews now stop you forgetting. It takes a few minutes.',a:['review','']};
  if(w)return{t:`Carry on: ${w.place}`,d:'You are part of the way through this walk.',a:['walk',w.id]};
  for(const s of ST){const g=gate(s.id);if(g.passed)continue;if(g.walked)return{t:`Gate test: ${s.place}`,d:'Ten questions. Get eight right to pass.',a:['gate',s.id]};
    if(due>=5)return{t:`Review ${plural(due,'idea')}`,d:'Clear these first, then walk on.',a:['review','']};
    return{t:`Walk: ${s.place}`,d:s.q,a:['walk',s.id]}}
  if(due)return{t:`Review ${plural(due,'idea')}`,d:'Keep it all fresh.',a:['review','']};
  if(I.some(i=>S.status(i.id)!=='mastered'))return{t:'Mixed exam',d:`All gates passed. Test everything together. Next review ${when(S.nextDue())}.`,a:['exam','30']};
  return{t:'Fresh questions',d:'You have mastered every idea. Try questions you have never seen.',a:['fresh','']}}
function dayPlan(){const dn=S.dayNo();return`<div class="days">${[1,2,3].map(d=>{const s=ST.filter(x=>x.day===d),done=s.filter(x=>gate(x.id).passed).length,n=s.reduce((a,x)=>a+x.ideas.length,0);
  return`<section class="day${S.s.start&&dn===d?' today':''}"><h3>Day ${d}${S.s.start&&dn===d?' <em>today</em>':''}</h3><p>${plural(s.length,'place')}, ${plural(n,'idea')}</p>${bar(pc(done,s.length),'Gates passed')}<p class="sm">${done} of ${s.length} gates passed</p><p class="sm">${d===3?'Then a mixed exam':'Then an evening review'}</p></section>`}).join('')}</div>`}
function journey(){const n=next(),st=stats(I.map(i=>i.id)),here=ST.find(s=>!gate(s.id).passed);
  let d=0;const rows=ST.map((s,k)=>{const x=stats(s.ideas),L=k%2===0,g=gate(s.id),nd=s.day!==d;d=s.day;
    return(nd?`<h2 class="dayh"><span>Day ${s.day}</span></h2>`:'')+`<a class="stop ${L?'l':'r'}${here===s?' here':''}" href="#/stage/${s.id}"><svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${k<ST.length-1&&ST[k+1].day===s.day?`<path d="M${L?20:80} 50C${L?20:80} 120 ${L?80:20} 80 ${L?80:20} 150" vector-effect="non-scaling-stroke"/>`:''}</svg><span class="vig">${place(s.draw)}${here===s?`<svg class="you" viewBox="0 0 64 64">${PROPS.boat}</svg>`:''}${g.passed?`<b class="tick" aria-label="Gate passed">${ic('check',18)}</b>`:''}</span><span class="lab"><b>${esc(s.place)}</b><span>${esc(s.q)}</span>${bar(pc(x.seen,x.n),'Explored')}<small>${x.seen} of ${x.n} explored, ${x.mastered} mastered</small></span></a>`}).join('');
  show(`<header class="hero">${place('harbour')}<div class="ht"><p>Signal Harbour</p><h1>Three-day study</h1></div>${headLinks}</header><nav class="row pad" aria-label="Study tools">${link('recall','Recall','btn','recall')}${link('ideas','Idea map','btn','map')}${link('progress','Progress','btn','progress')}</nav>
  <section class="next"><p class="kick">Your next step</p><h2>${esc(n.t)}</h2><p>${esc(n.d)}</p>${btn(n.a[0],'Start','pri big',n.a[1],'play')}</section>
  ${!S.s.start?`<p class="intro">Imagine a harbour. Blue cranes lift cargo straight up and down: that is <b>MCP</b>, linking an AI app to tools. Red ships signal side to side: that is <b>A2A</b>, linking one agent to another. Walk through 14 places in three days. Each idea waits at one fixed spot, with a picture you will not forget. Nothing is locked, so wander as you like.</p>`:''}
  <h2 class="sec">Three-day plan</h2>${dayPlan()}<p class="sm pad">Allow about four minutes for each idea, so roughly three hours a day in short sittings.</p>
  <h2 class="sec">The harbour path</h2><div class="path">${rows}</div>
  <p class="pad">${st.seen} of ${st.n} ideas explored, ${st.mastered} mastered. ${link('library','Sources and talks','tl')}</p>`,{title:'Study'})}

function stage(id){const s=SB[id];if(!s)return journey();const x=stats(s.ideas),g=gate(id),run=S.s.runs['walk-'+id];
  show(`${top(esc(s.place),'study',headLinks)}<div class="banner">${place(s.draw)}</div><article class="wrap"><p>${proto(s.proto)} <span class="sm">Day ${s.day}, place ${s.n+1} of ${ST.length}</span></p><h2 class="bigq">${esc(s.q)}</h2>
  <p class="story">${esc(s.story)}</p><div class="card fact"><h3>In short</h3><p>${esc(s.sum)}</p></div>
  <div class="row">${btn('walk',run?'Carry on the walk':g.walked?'Walk it again':'Start the walk','pri big',id,'play')}</div><div class="row">${btn('gate',g.passed?'Gate passed: retake':'Gate test','',id,'scores')}${link('recall/'+id,'Recall','btn','recall')}</div>
  ${g.tries?`<p class="sm">Best gate score ${Math.round(g.best*100)}%. You need 80% to pass.</p>`:''}
  <h3 class="sec0">${plural(x.n,'stop')} here</h3><ol class="stops">${s.ideas.map((i,n)=>{const o=BY[i];return`<li><a href="#/idea/${i}"><svg viewBox="0 0 64 64" class="pi" aria-hidden="true">${PROPS[o.pic[0]]}</svg><span><b>${esc(o.name)}</b><small>${esc(o.spot)}</small></span>${mark(S.status(i))}</a></li>`}).join('')}</ol>
  <div class="row between">${s.n?link('stage/'+ST[s.n-1].id,esc(ST[s.n-1].place),'btn','back'):'<span></span>'}${s.n<ST.length-1?link('stage/'+ST[s.n+1].id,esc(ST[s.n+1].place),'btn','next'):''}</div></article>`,{title:s.place})}

/* ---------- idea ---------- */
const layer=(t,b,open)=>`<details class="lay"${open?' open':''}><summary>${t}${ic('down',20)}</summary><div>${b}</div></details>`;
const memory=o=>`<section class="mem"><div class="msc">${scene(o,SB[o.stage].draw)}</div><p class="tag">Memory picture, not a fact</p><p class="spot">${ic('journey',18)} At ${esc(o.spot)}, in ${esc(SB[o.stage].place)}</p><p>${esc(o.mem)}</p></section>`;
const defn=o=>`<div class="card fact"><h3>What it is</h3><p class="def">${esc(o.def)}</p></div>`;
function idea(id){const o=BY[id];if(!o)return journey();S.see(id);const s=SB[o.stage],n=I.indexOf(o),back=I.filter(x=>x.link.includes(id)&&!o.link.includes(x.id));
  const chip=x=>`<a class="chip" href="#/idea/${x}">${mark(S.status(x))}${esc(BY[x].name)}</a>`;
  show(`${top(esc(s.place),'stage/'+s.id,headLinks)}<article class="wrap"><h2 class="iname">${esc(o.name)}</h2><p class="sm">${proto(s.proto)} Stop ${s.ideas.indexOf(id)+1} of ${s.ideas.length} ${mark(S.status(id))} ${STAT[S.status(id)]}</p>
  ${defn(o)}<h3 class="sec0">How it works</h3>${o.dia.map((_,k)=>player(id,k)).join('')}${memory(o)}
  <div class="lays">${layer('Why it exists',`<p>${esc(o.why)}</p>`,true)}${layer('Everyday comparison',`<p>${esc(o.cmp)}</p>`)}${layer('Real examples',`<ul>${o.ex.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`)}${layer('Common mistakes',`<dl class="mis">${o.f.map(([f,c],k)=>`<div><dt>${ic('cross',18)}<span>${esc(f)}</span></dt><dd>${ic('check',18)}<span>${esc(c)}</span></dd></div>`).join('')}</dl>`)}${layer('Deeper facts',`<ul>${o.t.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`)}${layer('Where it came from',`<p>${esc(o.org)}</p>`)}${layer('Sources',`<p class="sm">Links open outside the app and need the internet.</p>${o.src.map(src).join('')}`)}</div>
  <h3 class="sec0">Linked ideas</h3><div class="chips">${[...o.link,...back.map(x=>x.id)].map(chip).join('')}</div>
  <div class="row">${btn('drill','Quiz me on this','pri',id,'quiz')}${link('ideas/'+id,'See on idea map','btn','map')}</div>
  <div class="row between">${n?link('idea/'+I[n-1].id,'Previous','btn','back'):'<span></span>'}${n<I.length-1?link('idea/'+I[n+1].id,'Next idea','btn','next'):''}</div></article>`,{title:o.name})}

/* ---------- runs: walks, gates, reviews, exams ---------- */
const all=f=>Q.filter(f);
const start=(key,r)=>{S.run(key,{i:0,marks:[],seed:Math.random().toString(36).slice(2),cur:null,...r});if(location.hash==='#/run/'+key)run(key);else go('/run/'+key)};
const ids=qs=>qs.map(q=>['q',q.id]);
const M={
  walk(id){if(S.s.runs['walk-'+id])return go('/run/walk-'+id);const s=SB[id],used=new Set(),steps=[];const earlier=ST.slice(0,s.n).flatMap(x=>x.ideas);let mix=pick(all(q=>earlier.includes(q.idea)),Math.ceil(s.ideas.length/2),S.s);
    s.ideas.forEach((i,n)=>{const g=pick(QI[i].filter(q=>q.type==='mc'&&(q.kind==='why'||(q.kind==='which'&&q.q.includes(BY[i].name)))),1,S.s,Math.random,used)[0]||QI[i].find(q=>q.type==='mc');used.add(g.id);
      const c=pick(QI[i].filter(q=>q.kind!=='memory'&&!q.q.startsWith('Which sentence')),1,S.s,Math.random,used)[0];used.add(c.id);steps.push(['guess',g.id],['teach',i],['q',c.id]);if(n%2===1&&mix.length)steps.push(['mix',mix.pop().id])});
    start('walk-'+id,{kind:'walk',title:s.place,steps,fb:true,stage:id})},
  gate(id){const s=SB[id],e=ST.slice(0,s.n).flatMap(x=>x.ideas),own=e.length?7:10;start('gate-'+id,{kind:'gate',title:'Gate: '+s.place,steps:ids([...pick(all(q=>q.stage===id&&q.kind!=='memory'),own,S.s),...pick(all(q=>e.includes(q.idea)&&q.kind!=='memory'),10-own,S.s)].sort(()=>Math.random()-.5)),fb:false,stage:id})},
  review(){const d=S.due().slice(0,20);if(!d.length)return go('/quiz');start('review',{kind:'review',title:'Review',steps:ids(pick(all(q=>d.includes(q.idea)),d.length,S.s)),fb:true})},
  exam(n){const seen=I.filter(i=>S.status(i.id)!=='new').map(i=>i.id),p=seen.length>=10?seen:I.map(i=>i.id);start('exam',{kind:'exam',title:'Mixed exam',steps:ids(pick(all(q=>p.includes(q.idea)),+n||30,S.s)),fb:false})},
  drill(id){start('drill',{kind:'drill',title:BY[id].name,steps:ids(pick(QI[id],6,S.s)),fb:true})},
  endless(){start('endless',{kind:'endless',title:'Endless',steps:ids(pick(endPool(),10,S.s)),fb:true})},
  fresh(){const m=I.filter(i=>S.status(i.id)==='mastered').map(i=>i.id),p=all(q=>m.includes(q.idea)&&!S.s.q[q.id]);if(!p.length)return go('/quiz');start('fresh',{kind:'fresh',title:'Fresh questions',steps:ids(pick(p,Math.min(15,p.length),S.s)),fb:true})}
};
const endPool=()=>{const p=I.filter(i=>S.status(i.id)!=='new').map(i=>i.id);return p.length>=5?all(q=>p.includes(q.idea)):Q};
const KIND={which:'Name the idea',why:'Why it exists',memory:'Memory palace',scenario:'Scenarios',tf:'True or false',fact:'Facts',fix:'Fix the mistake',order:'Put in order',diagram:'Diagrams',match:'Match pairs',part:'Parts',date:'Dates'};
let local=null; // the answer being built, before it is checked
function run(key){const r=S.s.runs[key];if(!r)return go('/quiz');if(r.i>=r.steps.length)return finish(key,r);
  const[mode,ref]=r.steps[r.i],pcx=pc(r.i,r.steps.length),hd=`<header class="rt"><button type="button" class="rb" data-act="leave" data-arg="${key}" aria-label="Close and save my place">${ic('close')}</button><div class="rp">${bar(r.kind==='endless'?100:pcx,'Progress')}</div><span class="sm">${r.kind==='endless'?r.i+1:`${r.i+1}/${r.steps.length}`}</span></header>`;
  if(mode==='teach'){const o=BY[ref];S.see(ref);show(`${hd}<article class="wrap run"><p class="kick">${esc(r.title)}</p><h2 class="iname">${esc(o.name)}</h2>${defn(o)}<h3 class="sec0">Watch how it works</h3>${player(ref)}${memory(o)}<div class="lays">${layer('Why it exists',`<p>${esc(o.why)}</p>`,true)}${layer('Everyday comparison',`<p>${esc(o.cmp)}</p>`,true)}${layer('Real examples',`<ul>${o.ex.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`,true)}${layer('Common mistake',`<dl class="mis"><div><dt>${ic('cross',18)}<span>${esc(o.f[0][0])}</span></dt><dd>${ic('check',18)}<span>${esc(o.f[0][1])}</span></dd></div></dl>`,true)}</div></article><footer class="ft">${btn('step','I have got it: check me','pri big',key)}</footer>`,{full:true,title:r.title});scrollTo(0,0);return}
  const q0=QB[ref];if(!q0){r.steps.splice(r.i,1);S.run(key,r);return run(key)}
  const q=present(q0,r.seed+r.i),done=r.cur&&r.fb,o=BY[q.idea];local=local&&local.id===q.id+r.i?local:{id:q.id+r.i,v:null};
  const kick={guess:'Guess first. This one does not count.',mix:'From an earlier place',q:r.kind==='walk'?'Quick check':KIND[q.kind]}[mode];
  let body='';const sel=done?r.cur.v:local.v;
  const cls=(k,good)=>done?(good?' good':(Array.isArray(sel)?sel.includes(k):sel===k)?' bad':' dim'):((Array.isArray(sel)?sel.includes(k):sel===k)?' sel':'');
  if(q.view&&q.type!=='multi'&&q.type!=='order')body=`<div class="opts" role="group" aria-label="Answers">${q.view.map((v,k)=>`<button type="button" class="opt${cls(k,k===q.a)}" data-act="opt" data-arg="${k}"${done?' disabled':''} aria-pressed="${sel===k}"><i>${q.type==='tf'?(k?ic('cross',18):ic('check',18)):'ABCD'[k]}</i><span>${esc(v)}</span></button>`).join('')}</div>`;
  if(q.type==='multi'){const a=sel||[];body=`<div class="opts">${q.view.map((v,k)=>`<button type="button" class="opt${cls(k,q.good[k])}" data-act="multi" data-arg="${k}"${done?' disabled':''} aria-pressed="${a.includes(k)}"><i class="sq">${a.includes(k)?ic('check',18):''}</i><span>${esc(v)}</span></button>`).join('')}</div>`}
  if(q.type==='order'){const a=sel||[];body=`<p class="sm">Tap them in order. Tap again to undo.</p><div class="opts">${(done?q.items:q.view).map((v,k)=>{const at=done?k:a.indexOf(v),w=done&&a[k]!==v;return`<button type="button" class="opt${done?(w?' bad':' good'):at>=0?' sel':''}" data-act="order" data-arg="${k}"${done?' disabled':''}><i>${at>=0?at+1:''}</i><span>${esc(v)}</span></button>`}).join('')}</div>`}
  if(q.type==='match'){const a=sel||{},rg=Object.fromEntries(q.pairs),cur=local.pickL;const nL=l=>q.left.indexOf(l);body=`<p class="sm">Tap one on the left, then its partner on the right.</p><div class="mt"><div>${q.left.map((l,k)=>`<button type="button" class="opt c${k}${done?(a[l]===rg[l]?' good':' bad'):cur===l?' sel':a[l]?' set':''}" data-act="ml" data-arg="${k}"${done?' disabled':''}><i>${k+1}</i><span>${esc(l)}</span></button>`).join('')}</div><div>${q.right.map((t,k)=>{const l=Object.keys(a).find(x=>a[x]===t),good=q.left.find(x=>rg[x]===t);return`<button type="button" class="opt${done?' good':l?' set c'+nL(l):''}" data-act="mr" data-arg="${k}"${done?' disabled':''}><i>${done?nL(good)+1:l?nL(l)+1:''}</i><span>${esc(t)}</span></button>`}).join('')}</div></div>`}
  const ready=q.type==='mc'||q.type==='tf'||q.type==='side'?local.v!=null:q.type==='multi'?(local.v||[]).length>0:q.type==='order'?(local.v||[]).length===q.items.length:Object.keys(local.v||{}).length===q.pairs.length;
  const needs=!done&&(!r.fb||['multi','order','match'].includes(q.type));
  const fbk=done?`<section class="fb ${r.cur.ok?'ok':'no'}" role="status"><h3>${ic(r.cur.ok?'check':'cross')} ${mode==='guess'?(r.cur.ok?'Good guess':'Not this time. Now see why'):r.cur.ok?'Right':'Not quite'}</h3><p>${esc(q.why)}</p>${mode==='guess'?'':`<a class="tl" href="#/idea/${q.idea}">Open: ${esc(o.name)}</a>`}</section>`:'';
  show(`${hd}<article class="wrap run"><p class="kick">${kick}</p><h2 class="qq">${esc(q.q)}</h2>${q.s?`<blockquote>${esc(q.s)}</blockquote>`:''}${q.dia?player(q.dia.idea,q.dia.n,q.dia):''}${body}${fbk}</article>${done||needs?`<footer class="ft">${done?btn('step','Continue','pri big',key):`<button type="button" class="btn pri big" data-act="check" data-arg="${key}"${ready?'':' disabled'}><span>${r.fb?'Check':'Next'}</span></button>`}</footer>`:''}`,{full:true,title:r.title});
  if(done){const f=$('.fb');f&&f.scrollIntoView({block:'nearest',behavior:reduce()?'auto':'smooth'})}}
function judge(q,v){if(q.type==='multi')return q.good.every((g,k)=>g===v.includes(k));if(q.type==='order')return v.every((x,k)=>x===q.items[k]);if(q.type==='match')return q.pairs.every(([a,b])=>v[a]===b);return v===q.a}
function settle(key){const r=S.s.runs[key],[mode,ref]=r.steps[r.i],q=present(QB[ref],r.seed+r.i),ok=judge(q,local.v);
  if(mode!=='guess'){S.answer(QB[ref],ok);r.marks.push([ref,ok?1:0]);
    if(!ok&&r.kind==='walk'){const u=new Set(r.steps.map(x=>x[1])),again=pick(QI[q.idea].filter(x=>x.kind!=='memory'),1,S.s,Math.random,u)[0];if(again)r.steps.splice(Math.min(r.steps.length,r.i+4),0,['q',again.id])}}
  if(r.fb){r.cur={v:local.v,ok};S.run(key,r);run(key)}else{local=null;r.i++;S.run(key,r);run(key);scrollTo(0,0)}}
function advance(key){const r=S.s.runs[key];r.cur=null;local=null;r.i++;if(r.kind==='endless'&&r.i>=r.steps.length-2){const u=new Set(r.steps.slice(-60).map(x=>x[1]));r.steps.push(...ids(pick(endPool(),10,S.s,Math.random,u)))}S.run(key,r);run(key);scrollTo(0,0)}
function finish(key,r){const n=r.marks.length,ok=r.marks.filter(m=>m[1]).length,p=pc(ok,n);S.run(key,null);if(!n&&r.kind==='endless')return go('/quiz');
  let pass=null;if(r.kind==='gate')pass=S.gate(r.stage,ok,n);if(r.kind==='walk')S.walked(r.stage);S.record({k:r.kind,title:r.title,ok,n});
  const wrong=[...new Set(r.marks.filter(m=>!m[1]).map(m=>m[0]))];const nx=next();
  show(`<article class="wrap run res"><div class="medal ${pass===false?'no':''}">${`<svg viewBox="0 0 64 64" aria-hidden="true">${PROPS[pass===false?'umbrella':r.kind==='gate'?'flag':r.kind==='walk'?'lighthouse':'bell']}</svg>`}</div><h1>${r.kind==='walk'?'Walk finished':pass===true?'Gate passed':pass===false?'Not yet':'Done'}</h1><p class="big">${ok} of ${n} right, ${p}%</p>
  <p>${r.kind==='walk'?'Now take the gate test while it is fresh. You need 80%.':pass===true?'The ideas will come back for short reviews, first in minutes, then in hours and days.':pass===false?'You need 80%. Look over the ideas below, then try again with different questions.':`Next review ${when(S.nextDue())}.`}</p>
  <div class="row col">${r.kind==='walk'?btn('gate','Take the gate test','pri big',r.stage):pass===false?btn('gate','Try again','pri big',r.stage):nx.a[0]===r.kind&&r.kind!=='review'?'':btn(nx.a[0],esc('Next: '+nx.t),'pri big',nx.a[1])}${link('study','Back to the harbour')}</div>
  ${wrong.length?`<h2 class="sec0">Look at these again</h2><ul class="wr">${wrong.map(id=>{const q=QB[id];return`<li><p>${esc(q.q)} ${q.s?`<q>${esc(q.s)}</q>`:''}</p><p class="ra">${ic('check',18)}<span>${esc(q.type==='multi'?q.items.slice(0,q.good).join(' '):q.type==='order'?q.items.join('; '):q.type==='match'?q.pairs.map(x=>x.join(': ')).join('; '):q.opts[0])}</span></p><p class="sm">${esc(q.why)}</p><a class="tl" href="#/idea/${q.idea}">${esc(BY[q.idea].name)}</a></li>`}).join('')}</ul>`:''}</article>`,{full:true,title:'Result'});scrollTo(0,0)}

/* ---------- quiz centre ---------- */
let bld={st:[],k:[],n:15};
function quiz(){const due=S.due().length,m=I.filter(i=>S.status(i.id)==='mastered').map(i=>i.id),fr=all(q=>m.includes(q.idea)&&!S.s.q[q.id]).length,seen=Object.keys(S.s.q).length,open=['review','exam','endless','fresh','drill','custom'].filter(k=>S.s.runs[k]);
  const pool=bldPool();
  show(`${top('Quiz centre',null,headLinks)}<div class="wrap">${open.length?`<div class="card"><h3>Unfinished</h3>${open.map(k=>link('run/'+k,`Carry on: ${esc(S.s.runs[k].title)}`,'btn','play')).join('')}</div>`:''}
  <div class="qz"><section class="card"><h3>Review due</h3><p>${due?`${plural(due,'idea')} ready now.`:S.nextDue()<Infinity?`Nothing due. Next one ${when(S.nextDue())}.`:'Reviews start after your first answers.'}</p>${due?btn('review','Start review','pri'):''}</section>
  <section class="card"><h3>Mixed exam</h3><p>Thirty questions across what you have seen. Answers at the end.</p>${btn('exam','Start exam','pri','30')}</section>
  <section class="card"><h3>Endless</h3><p>Keep going for as long as you like. Unseen questions come first.</p>${btn('endless','Start','pri')}</section>
  <section class="card"><h3>Fresh questions</h3><p>${m.length?`${plural(fr,'unseen question')} on the ${plural(m.length,'idea')} you have mastered.`:'Once you master an idea, you can test it here with questions you have never seen.'}</p>${fr?btn('fresh','Start','pri'):''}</section></div>
  <section class="card"><h3>Build your own</h3><fieldset><legend>Places</legend><div class="chips">${ST.map(s=>`<button type="button" class="chip tg" data-act="bst" data-arg="${s.id}" aria-pressed="${bld.st.includes(s.id)}">${esc(s.place)}</button>`).join('')}</div></fieldset><fieldset><legend>Kinds of question</legend><div class="chips">${Object.entries(KIND).map(([k,v])=>`<button type="button" class="chip tg" data-act="bk" data-arg="${k}" aria-pressed="${bld.k.includes(k)}">${v}</button>`).join('')}</div></fieldset><fieldset><legend>How many</legend><div class="chips">${[5,10,15,30,50].map(n=>`<button type="button" class="chip tg" data-act="bn" data-arg="${n}" aria-pressed="${bld.n===n}">${n}</button>`).join('')}</div></fieldset><p class="sm">${plural(pool.length,'question')} match. Choose nothing to include everything.</p>${pool.length?btn('custom','Start my quiz','pri'):''}</section>
  <p class="sm">${Q.length.toLocaleString('en')} questions in the app. You have seen ${seen.toLocaleString('en')}.</p></div>`,{title:'Quiz'})}
const bldPool=()=>all(q=>(!bld.st.length||bld.st.includes(q.stage))&&(!bld.k.length||bld.k.includes(q.kind)));

/* ---------- recall ---------- */
let rec=null;const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').replace(/\b(the|a|an|of|and|in)\b/g,' ').replace(/\s+/g,' ').trim();
const near=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>2||a.length<5)return false;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return d[b.length]<=(a.length>8?2:1)};
function recallHome(){show(`${top('Recall',null,headLinks)}<div class="wrap"><p>Pick a place. Rebuild it from memory, then compare. Pulling ideas out of your head fixes them better than reading again.</p><ul class="stops">${ST.map(s=>{const h=S.s.hist.find(x=>x.k==='recall'&&x.st===s.id);return`<li><a href="#/recall/${s.id}"><span class="mini">${place(s.draw)}</span><span><b>${esc(s.place)}</b><small>${h?`Last time: ${h.ok} of ${h.n}`:`${s.ideas.length} ideas to rebuild`}</small></span>${ic('next')}</a></li>`}).join('')}</ul></div>`,{title:'Recall'})}
function recall(id){const s=SB[id];if(!s)return recallHome();if(!rec||rec.id!==id)rec={id,got:[],hint:[],msg:'',rate:{},done:false};const r=rec;
  if(!r.done){show(`${top(esc(s.place),'recall')}<div class="banner sm-b">${place(s.draw)}</div><article class="wrap"><h2 class="bigq">${esc(s.q)}</h2><p>Walk through the place in your mind. Type each idea you find. Small spelling slips are fine.</p>
    <form data-form="rec" class="inp"><label class="vh-l" for="ri">Idea name</label><input id="ri" autocomplete="off" autocapitalize="off" enterkeyhint="done" placeholder="Type one idea"><button class="btn pri" type="submit"><span>Add</span></button></form><p class="sm" role="status">${esc(r.msg)||`${r.got.length} of ${s.ideas.length} found`}</p>
    <ol class="slots">${s.ideas.map((i,n)=>r.got.includes(i)?`<li class="got">${ic('check',18)}<span><b>${esc(BY[i].name)}</b><small>${esc(BY[i].spot)}</small></span></li>`:`<li><i>${n+1}</i>${r.hint.includes(i)?`<span class="hin">${esc(BY[i].spot)}</span>`:`<button type="button" class="tl" data-act="hint" data-arg="${i}">Show its spot as a hint</button>`}</li>`).join('')}</ol><div class="row">${btn('compare','Compare with the real place','pri big')}</div></article>`,{title:'Recall'});return}
  const left=s.ideas.filter(i=>r.rate[i]==null).length;
  show(`${top('Compare','recall')}<article class="wrap"><p class="big">You found ${r.got.length} of ${s.ideas.length}.</p><p>For each idea, say it out loud first. Then open it and mark yourself honestly. Weak ones come back sooner.</p><ol class="cmp">${s.ideas.map(i=>{const o=BY[i];return`<li class="card"><p class="sm">${r.got.includes(i)?ic('check',18)+' You found it':ic('cross',18)+' Missed'}</p><details><summary><b>${esc(o.name)}</b>${ic('down',20)}</summary><p>${esc(o.def)}</p><p class="sm">Spot: ${esc(o.spot)}</p>${player(i)}</details><div class="seg" role="group" aria-label="Could you explain it?">${['No','Partly','Yes'].map((l,k)=>`<button type="button" data-act="rate" data-arg="${i}:${k}" aria-pressed="${r.rate[i]===k}">${l}</button>`).join('')}</div></li>`}).join('')}</ol><p class="sm">${left?`${left} still to mark.`:'All marked.'}</p><div class="row">${btn('recdone','Finish','pri big')}</div></article>`,{title:'Compare'})}

/* ---------- map ---------- */
const CW=122,CH=104;const MAP=(()=>{const P={},C=[];let y=0;for(let k=0;k<ST.length;k+=2){let h=0;for(const m of[0,1]){const s=ST[k+m];if(!s)continue;const n=s.ideas.length,cols=n>9?4:3,rows=Math.ceil(n/cols),x0=(k/2%2?1-m:m)*560+(560-cols*CW)/2;
      s.ideas.forEach((i,j)=>{const rw=Math.floor(j/cols),inR=Math.min(cols,n-rw*cols);P[i]=[x0+(j%cols+.5)*CW+(cols-inR)*CW/2,y+100+rw*CH]});C.push({s,x:x0-14,y:y+8,w:cols*CW+28,h:rows*CH+82});h=Math.max(h,rows*CH+130)}y+=h}return{P,C,w:1120,h:y}})();
let cam=null,selI=null;
const two=(t)=>{const w=t.split(' '),o=[''];for(const x of w){if((o[o.length-1]+' '+x).trim().length>15&&o[o.length-1])o.push(x);else o[o.length-1]=(o[o.length-1]+' '+x).trim()}return o.length>3?[...o.slice(0,2),o.slice(2).join(' ')]:o};
function map(focus){const E=[],sn=new Set();for(const a of I)for(const b of a.link){const k=[a.id,b].sort().join();if(sn.has(k))continue;sn.add(k);const[x,y]=MAP.P[a.id],[u,v]=MAP.P[b],q=(v-y)*.12,w=(x-u)*.12;E.push(`<path data-a="${a.id}" data-b="${b}" class="${a.stage===BY[b].stage?'in':''}" d="M${x} ${y}Q${(x+u)/2+q} ${(y+v)/2+w} ${u} ${v}"/>`)}
  show(`<div class="mapv"><svg id="map" role="application" aria-label="Map of all ideas. Drag to move, pinch to zoom. Use Search for a list."><g id="cam"><g>${MAP.C.map(c=>`<g><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="28" class="isl isl-${c.s.proto}"/><text x="${c.x+c.w/2}" y="${c.y+48}" text-anchor="middle" class="ist">${esc(c.s.place)}</text></g>`).join('')}</g><g class="eds">${E.join('')}</g><g>${I.map(i=>{const[x,y]=MAP.P[i.id],s=S.status(i.id);return`<g class="nd nd-${s}" data-id="${i.id}" tabindex="0" role="button" aria-label="${esc(i.name)}, ${STAT[s]}"><circle cx="${x}" cy="${y}" r="26" class="hit"/><circle cx="${x}" cy="${y}" r="15" class="dot"/>${s==='mastered'?`<path d="M${x-6} ${y}l4.500 4.500 8-8.500" class="tk"/>`:s==='learning'?`<path d="M${x} ${y-15}a15 15 0 0 1 0 30z" class="hf"/>`:s==='explored'?`<circle cx="${x}" cy="${y}" r="5" class="ct"/>`:''}<text x="${x}" y="${y+31}" text-anchor="middle">${two(i.name).map((l,n)=>`<tspan x="${x}" dy="${n?15:0}">${esc(l)}</tspan>`).join('')}</text></g>`}).join('')}</g></g></svg>
  <div class="mtop"><a class="rb" href="#/study" aria-label="Back to study">${ic('back')}</a><h1>Idea map</h1>${headLinks}</div><div class="mz"><button type="button" class="rb" data-act="zoom" data-arg="1.4" aria-label="Zoom in">${ic('plus')}</button><button type="button" class="rb" data-act="zoom" data-arg="0.714" aria-label="Zoom out">${ic('minus')}</button><button type="button" class="rb" data-act="fit" aria-label="Show the whole map">${ic('fit')}</button></div>
  <div class="mleg">${Object.entries(STAT).map(([k,v])=>`<span>${mark(k)} ${v}</span>`).join('')}</div><div id="sheet" class="sheet" hidden></div></div>`,{title:'Idea map'});
  const sv=$('#map'),g=$('#cam');const box=()=>sv.getBoundingClientRect();
  const put=()=>{const b=box(),mn=Math.min(b.width/MAP.w,b.height/MAP.h)*.8;cam.k=Math.max(mn,Math.min(2.5,cam.k));cam.x=Math.min(b.width*.7,Math.max(b.width*.3-MAP.w*cam.k,cam.x));cam.y=Math.min(b.height*.7,Math.max(b.height*.3-MAP.h*cam.k,cam.y));g.setAttribute('transform',`translate(${cam.x} ${cam.y}) scale(${cam.k})`);sv.classList.toggle('far',cam.k<.62)};
  const at=(x,y,k)=>{const b=box();cam={k,x:b.width/2-x*k,y:b.height*.42-y*k};put()};
  sv.fit=()=>{const b=box(),k=Math.min(b.width/MAP.w,(b.height-150)/MAP.h);cam={k,x:(b.width-MAP.w*k)/2,y:62};put()};
  sv.zoom=(f,cx,cy)=>{const b=box();cx=cx??b.width/2;cy=cy??b.height/2;const o=cam.k;cam.k*=f;const mn=Math.min(b.width/MAP.w,b.height/MAP.h)*.8;cam.k=Math.max(mn,Math.min(2.5,cam.k));cam.x=cx-(cx-cam.x)*cam.k/o;cam.y=cy-(cy-cam.y)*cam.k/o;put()};
  const choose=id=>{selI=id;$$('.nd.pick').forEach(n=>n.classList.remove('pick'));$$('.eds .hot').forEach(n=>n.classList.remove('hot'));const sh=$('#sheet');if(!id){sh.hidden=true;return}const o=BY[id];$(`.nd[data-id="${id}"]`).classList.add('pick');$$(`.eds [data-a="${id}"],.eds [data-b="${id}"]`).forEach(n=>n.classList.add('hot'));
    sh.hidden=false;sh.innerHTML=`<button type="button" class="rb x" data-act="unsel" aria-label="Close">${ic('close')}</button><h2>${esc(o.name)}</h2><p class="sm">${mark(S.status(id))} ${STAT[S.status(id)]}, ${esc(SB[o.stage].place)}</p><p>${esc(o.def)}</p><div class="row">${link('idea/'+id,'Open idea','btn pri')}</div>`};sv.choose=choose;
  if(focus&&BY[focus]){at(...MAP.P[focus],1);choose(focus)}else if(cam)put();else{const s=ST.find(x=>!gate(x.id).passed)||ST[0],c=MAP.C.find(c=>c.s.id===s.id);at(c.x+c.w/2,c.y+c.h/2,Math.min(.9,box().width/(c.w+10)))}
  const pt=new Map();let moved=0,ld=0;
  sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)moved=0;ld=0};
  sv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);if(pt.size===1){cam.x+=dx;cam.y+=dy;put()}else if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=box();if(ld)sv.zoom(d/ld,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);cam.x+=dx/2;cam.y+=dy/2;ld=d;put()}};
  const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);ld=0;if(!pt.size&&moved<8&&e.type==='pointerup'){const n=document.elementFromPoint(e.clientX,e.clientY)?.closest('.nd');choose(n?n.dataset.id:null)}};sv.onpointerup=up;sv.onpointercancel=up;
  sv.onwheel=e=>{e.preventDefault();const r=box();sv.zoom(Math.exp(-e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top)};sv.onkeydown=e=>{const n=e.target.closest('.nd');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(n.dataset.id)}}}

/* ---------- scores, progress, search, library ---------- */
const HK={walk:'Walk',gate:'Gate test',review:'Review',exam:'Mixed exam',drill:'Idea quiz',endless:'Endless',fresh:'Fresh questions',custom:'My quiz',recall:'Recall'};
function scores(){const a=I.map(i=>i.id),x=stats(a),ac=acc(a),n=S.s.hist.filter(h=>h.k!=='recall'&&h.k!=='walk').length;
  show(`${top('Scores','study')}<div class="wrap"><div class="tiles"><div><b>${pc(x.seen,x.n)}%</b><span>explored</span></div><div><b>${pc(x.mastered,x.n)}%</b><span>mastered</span></div><div><b>${n}</b><span>quizzes done</span></div><div><b>${ac==null?'–':ac+'%'}</b><span>accuracy</span></div></div>
  <p class="sm">An idea is mastered after at least four right answers on separate reviews, spread over twelve hours or more, with the last one right. A wrong answer takes mastery away until you earn it again.</p><h2 class="sec0">By place</h2><ul class="sc">${ST.map(s=>{const y=stats(s.ideas),c=acc(s.ideas),g=gate(s.id);return`<li><a href="#/stage/${s.id}"><b>${esc(s.place)}</b><span class="sm">Explored ${y.seen}/${y.n}</span>${bar(pc(y.seen,y.n),'Explored')}<span class="sm">Mastered ${y.mastered}/${y.n}</span>${bar(pc(y.mastered,y.n),'Mastered')}<span class="sm">Accuracy ${c==null?'none yet':c+'%'}. Gate ${g.tries?`best ${Math.round(g.best*100)}%${g.passed?', passed':''}`:'not tried'}.</span></a></li>`}).join('')}</ul>
  <h2 class="sec0">History</h2>${S.s.hist.length?`<ul class="hs">${S.s.hist.slice(0,60).map(h=>`<li><span><b>${HK[h.k]||h.k}</b> ${h.k!=='exam'&&h.k!=='endless'&&h.k!=='review'&&h.k!=='fresh'?esc(h.title.replace('Gate: ','')):''}<small>${new Date(h.t).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></span><b>${h.ok}/${h.n}</b></li>`).join('')}</ul>`:'<p>Your finished quizzes will be listed here.</p>'}</div>`,{title:'Scores'})}
const APP=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let off={s:'check',t:'Checking whether the app is saved for offline use…'};
function progress(){const days=[...Array(14)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-13+k);return[S.day(d),d]}),mx=Math.max(10,...days.map(([k])=>(S.s.act[k]||{q:0}).q)),seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,l])=>`<button type="button" data-act="set" data-arg="${k}:${v}" aria-pressed="${S.s.set[k]===v}">${l}</button>`).join('')}</div>`,t=S.s.act[S.day()]||{q:0,ok:0,ideas:0};
  show(`${top('Progress',null,headLinks)}<div class="wrap"><section class="card"><h3>Offline</h3><p class="off off-${off.s}" id="off" role="status">${esc(off.t)}</p><div id="upd"></div></section>
  <section class="card"><h3>Activity</h3><p>Today: ${plural(t.q,'question')}, ${t.ok} right, ${plural(t.ideas,'new idea')}.</p><svg class="act" viewBox="0 0 280 92" role="img" aria-label="Questions answered on each of the last 14 days">${days.map(([k,d],n)=>{const v=(S.s.act[k]||{q:0}).q,h=v?Math.max(4,v/mx*62):2;return`<rect x="${n*20+2}" y="${70-h}" width="16" height="${h}" rx="3" class="${v?'v':''}"/>${n%2?`<text x="${n*20+10}" y="87" text-anchor="middle">${d.getDate()}</text>`:''}`}).join('')}</svg><p class="sm">Questions each day, last 14 days. Highest: ${Math.max(0,...days.map(([k])=>(S.s.act[k]||{q:0}).q))}.</p></section>
  <h2 class="sec0">Day plan</h2>${dayPlan()}
  <section class="card"><h3>Look</h3><p class="lb">Theme</p>${seg('theme',[['auto','Auto'],['light','Light'],['dark','Dark']])}<p class="lb">Motion</p>${seg('motion',[['auto','Auto'],['on','On'],['off','Off']])}<p class="sm">Auto follows your phone, including Reduce Motion.</p></section>
  ${APP()?'':`<section class="card"><h3>Put it on your iPhone</h3><ol class="ins"><li>Open this page in Safari.</li><li>Tap the Share button. On newer versions of iOS, first tap the page menu button beside the web address, or the three dots, and choose Share there.</li><li>Choose “Add to Home Screen”. If you do not see it, tap View More or scroll down.</li><li>If you see “Open as Web App”, leave it on. Then tap Add.</li><li>Open it once from the new icon and wait for “Ready offline” here.</li></ol></section>`}
  <section class="card"><h3>Backup</h3><p>The installed app and Safari keep separate progress. To move yours, back up in one and restore in the other. Your progress stays on this device: there is no account and no tracking.</p><div class="row">${btn('backup','Save a backup')}${btn('copy','Copy as text')}</div><p class="lb">Restore</p><div class="row"><label class="btn"><span>Choose a file</span><input type="file" id="rf" accept=".json,application/json,text/plain" class="vh-l"></label></div><form data-form="restore"><label class="lb" for="rt">Or paste backup text</label><textarea id="rt" rows="3"></textarea><button class="btn" type="submit"><span>Restore this text</span></button></form><p id="bm" class="sm" role="status"></p>${S.failed?'<p class="sm">Your browser refused to save progress. Private browsing can cause this.</p>':''}</section>
  <section class="card"><h3>Start again</h3><p>This removes all progress on this device. Save a backup first if you may want it.</p><div id="rs">${btn('reset','Reset progress','dan')}</div></section>
  <p class="sm">Unofficial study app, version ${VERSION.slice(0,8)}. Not made or endorsed by the MCP or A2A projects. ${link('library','Sources and credits','tl')}</p></div>`,{title:'Progress'});offline()}
const hay=I.map(i=>({i,n:[i.name,...i.aliases].join(' ').toLowerCase(),d:[i.def,i.why,i.spot].join(' ').toLowerCase(),b:[...i.ex,...i.t,...i.f.flat(),i.org,i.cmp,i.mem,...i.dia.flatMap(g=>g.steps.flat())].join(' ').toLowerCase()}));let term='';
const atl=()=>{const q=term.trim().toLowerCase();if(q.length<2)return'';const L=AT.find(q).slice(0,8),T=AT.types(q).slice(0,10);return(L.length?`<h2 class="sec0">Pictures</h2><div class="jumps">${L.map(s=>AT.chip(s.id)).join('')}</div>`:'')+(T.length?`<h2 class="sec0">Types</h2><div class="chips">${T.map(([p,n])=>`<a class="chip" href="#/x/ref-${p}/${n}">${n}</a>`).join('')}</div>`:'')+(L.length||T.length?'<h2 class="sec0">Lessons</h2>':'')};
function results(){const w=term.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return`<p class="sm">Try “token”, “SSE”, “why agents” or “-32001”.</p>`;
  const r=hay.map(h=>{let s=0;for(const x of w){const v=h.n.includes(x)?10:h.d.includes(x)?4:h.b.includes(x)?1:0;if(!v)return null;s+=v}return[s,h.i]}).filter(Boolean).sort((a,b)=>b[0]-a[0]).slice(0,40);
  const st=ST.filter(s=>w.every(x=>(s.place+' '+s.q+' '+s.sum+' '+s.story).toLowerCase().includes(x))),so=Object.entries(DATA.sources).filter(([,s])=>w.every(x=>s.title.toLowerCase().includes(x))).slice(0,8);
  const hl=t=>{let e=esc(t);for(const x of w)if(x.length>1)e=e.replace(new RegExp('('+esc(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![^<]*>)(?![^&]*;)','gi'),'<mark>$1</mark>');return e};
  const hit=i=>{const all=[i.def,...i.t,...i.ex,...i.f.map(f=>'Mistake: '+f[0]+' '+f[1]),i.org,i.why,i.cmp,...i.dia.flatMap(g=>g.steps.map(s=>s.join(': ')))];return all.find(t=>w.some(x=>t.toLowerCase().includes(x)))||i.def};
  return`${atl()}<p class="sm" role="status">${plural(r.length+st.length+so.length,'lesson result')}</p><ul class="stops">${st.map(s=>`<li><a href="#/stage/${s.id}"><span class="mini">${place(s.draw)}</span><span><b>${hl(s.place)}</b><small>${hl(s.q)}</small></span></a></li>`).join('')}${r.map(([,i])=>`<li><a href="#/idea/${i.id}"><svg viewBox="0 0 64 64" class="pi" aria-hidden="true">${PROPS[i.pic[0]]}</svg><span><b>${hl(i.name)}</b><small>${hl(hit(i))}</small></span>${mark(S.status(i.id))}</a></li>`).join('')}</ul>${so.map(([k])=>src(k)).join('')}`}
function search(){show(`${top('Search','')}<div class="wrap"><div class="inp"><label class="vh-l" for="sq">Search everything</label><input id="sq" type="search" autocomplete="off" autocapitalize="off" placeholder="Search everything" value="${esc(term)}"></div><div id="sr">${results()}</div></div>`,{title:'Search'});const i=$('#sq');i.oninput=()=>{term=i.value;$('#sr').innerHTML=results()};if(!term)i.focus()}
function library(){const G={spec:'Specifications and official guides',gov:'How the projects are run',blog:'Announcements',research:'Research and analysis',talk:'Talks and event programmes',near:'Neighbouring protocols'};
  show(`${top('Sources','')}<div class="wrap"><p>Facts were written in fresh words from these pages, as read in December 2026. MCP facts follow the 2026-07-28 revision, and A2A facts follow version 1.0. Links open outside the app.</p>${Object.entries(G).map(([k,t])=>{const L=Object.entries(DATA.sources).filter(([,s])=>s.kind===k);return L.length?`<h2 class="sec0">${t}</h2>${k==='talk'?'<p class="sm">For further watching. These were found and listed from their event pages. The videos were not watched, and no fact in the app rests on them alone.</p>':''}${L.map(([x])=>src(x)).join('')}`:''}).join('')}
  <h2 class="sec0">Where sources disagree</h2><p>${link('idea/disagree','See the list of mismatches','tl')}</p><h2 class="sec0">Credits</h2><p>Fonts: Big Shoulders Display and Atkinson Hyperlegible Next and Mono, under the SIL Open Font License. All drawings were made for this app. MCP and A2A are open projects hosted by the Agentic AI Foundation. This app is unofficial.</p></div>`,{title:'Sources'})}

/* ---------- actions ---------- */
const say=t=>{const m=$('#bm');if(m)m.textContent=t};
const A={...Object.fromEntries(Object.entries(M).map(([k,f])=>[k,f])),
  custom(){const p=bldPool();start('custom',{kind:'custom',title:'My quiz',steps:ids(pick(p,Math.min(bld.n,p.length),S.s)),fb:true})},
  leave(k){const r=S.s.runs[k];local=null;if(r.kind==='endless'&&r.marks.length){r.steps.length=r.i;S.run(k,r);return finish(k,r)}go(r.kind==='walk'||r.kind==='gate'?'/stage/'+r.stage:'/quiz')},
  step:advance,check:settle,
  opt(k){const key=cur(),r=S.s.runs[key];local.v=+k;if(r.fb)settle(key);else keep(()=>run(key))},
  multi(k){k=+k;const a=local.v||[];local.v=a.includes(k)?a.filter(x=>x!==k):[...a,k];keep(()=>run(cur()))},
  order(k){const r=S.s.runs[cur()],q=present(QB[r.steps[r.i][1]],r.seed+r.i),v=q.view[+k],a=local.v||[];local.v=a.includes(v)?a.filter(x=>x!==v):[...a,v];keep(()=>run(cur()))},
  ml(k){const r=S.s.runs[cur()],q=present(QB[r.steps[r.i][1]],r.seed+r.i),l=q.left[+k];local.v={...(local.v||{})};delete local.v[l];local.pickL=l;keep(()=>run(cur()))},
  mr(k){const r=S.s.runs[cur()],q=present(QB[r.steps[r.i][1]],r.seed+r.i),t=q.right[+k];local.v={...(local.v||{})};const l=local.pickL||q.left.find(x=>!local.v[x]);for(const x in local.v)if(local.v[x]===t)delete local.v[x];if(l)local.v[l]=t;local.pickL=null;keep(()=>run(cur()))},
  bst(k){bld.st=bld.st.includes(k)?bld.st.filter(x=>x!==k):[...bld.st,k];keep(quiz)},bk(k){bld.k=bld.k.includes(k)?bld.k.filter(x=>x!==k):[...bld.k,k];keep(quiz)},bn(n){bld.n=+n;keep(quiz)},
  hint(i){rec.hint.push(i);keep(()=>recall(rec.id))},compare(){rec.done=true;recall(rec.id);scrollTo(0,0)},rate(a){const[i,k]=a.split(':');rec.rate[i]=+k;$$(`[data-act=rate][data-arg^="${i}:"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.arg===a))},
  recdone(){const r=rec,s=SB[r.id];s.ideas.forEach(i=>S.rate(i,r.rate[i]??(r.got.includes(i)?1:0)));S.record({k:'recall',st:r.id,title:s.place,ok:r.got.length,n:s.ideas.length});rec=null;go('/recall')},
  zoom(f){$('#map').zoom(+f)},fit(){$('#map').fit()},unsel(){$('#map').choose(null)},
  set(a){const[k,v]=a.split(':');S.setting(k,v);theme();keep(progress)},
  async backup(){const t=S.backup(),n=`mcp-a2a-mastery-${S.day()}.json`,f=new File([t],n,{type:'application/json'});try{if(APP()&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return say('Backup shared.')}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);say('Backup saved to your downloads.')},
  async copy(){try{await navigator.clipboard.writeText(S.backup());say('Backup text copied.')}catch{const r=$('#rt');r.value=S.backup();r.select();say('Copy the selected text by hand.')}},
  reset(){$('#rs').innerHTML=`<p><b>Remove all progress?</b> This cannot be undone.</p><div class="row">${btn('reset2','Yes, remove it','dan')}${btn('reset0','Keep it')}</div>`},reset0(){keep(progress)},reset2(){S.reset();cam=null;AT.resetCam();rec=null;local=null;theme();keep(progress);say('Progress removed.')},
  update(){wantReload=true;waiting&&waiting.postMessage('activate')}
};
const cur=()=>location.hash.slice(6),keep=f=>{const y=scrollY,a=document.activeElement?.closest?.('[data-act]'),s=a&&`[data-act="${a.dataset.act}"][data-arg="${CSS.escape(a.dataset.arg||'')}"]`;f();scrollTo(0,y);if(s){const n=$(s);n&&n.focus({preventScroll:true})}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;A[b.dataset.act](b.dataset.arg||'')});
document.addEventListener('submit',e=>{const f=e.target.dataset.form;if(!f)return;e.preventDefault();
  if(f==='rec'){const v=norm($('#ri').value),s=SB[rec.id];if(!v)return;const hit=s.ideas.find(i=>[BY[i].name,...BY[i].aliases].some(n=>near(norm(n),v)||(v.length>4&&norm(n).split(' ').length>1&&norm(n).includes(v)))&&!rec.got.includes(i)),old=s.ideas.find(i=>rec.got.includes(i)&&[BY[i].name,...BY[i].aliases].some(n=>near(norm(n),v)));
    if(hit){rec.got.push(hit);rec.msg=`Yes: ${BY[hit].name}. ${rec.got.length} of ${s.ideas.length} found.`}else rec.msg=old?'You already found that one.':'No match here. Try another name, or use a hint.';recall(rec.id);$('#ri').focus()}
  if(f==='restore')restore($('#rt').value)});
document.addEventListener('change',e=>{if(e.target.id==='rf'&&e.target.files[0])e.target.files[0].text().then(restore)});
function restore(t){const r=S.restore(t);if(r)return say(r);theme();keep(progress);say('Progress restored.')}

/* ---------- offline ---------- */
let waiting=null,wantReload=false;
async function offline(){const put=(s,t)=>{off={s,t};const e=$('#off');if(e){e.className='off off-'+s;e.textContent=t}const u=$('#upd');if(u)u.innerHTML=waiting?`<p>A new version is ready.</p>${btn('update','Use the new version')}`:''};
  if(!('serviceWorker'in navigator)||!('caches'in window))return put('no','This browser cannot save the app for offline use.');
  try{const nm='mcp-a2a-mastery-'+VERSION,n=await caches.has(nm)?(await(await caches.open(nm)).keys()).length:0,need=window.__FILES__||0;const reg=await navigator.serviceWorker.getRegistration();
    if(n>=need&&need&&reg&&reg.active)put('ok',`Ready offline. All ${need} files are saved on this device.`);else put('check',`Saving for offline use: ${n} of ${need} files. Keep the app open and online for a moment.`)}catch{put('no','Could not check offline storage.')}
  if(off.s==='check'&&location.hash==='#/progress')setTimeout(()=>location.hash==='#/progress'&&offline(),1200)}
if('serviceWorker'in navigator){const fresh=r=>{const w=r.waiting;if(w&&navigator.serviceWorker.controller){waiting=w;offline()}};
  navigator.serviceWorker.register('./sw.js').then(r=>{fresh(r);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})});r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed')fresh(r);if(w.state==='activated')offline()})})}).catch(()=>{off={s:'no',t:'Offline saving is not available here.'}});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(wantReload&&!location.hash.startsWith('#/run/'))location.reload()})}

/* ---------- router ---------- */
let lastH=null;const pos={};
function route(){const h=location.hash.slice(2),[a,b,c]=h.split('/');if(lastH!==null)pos[lastH]=scrollY;
  const R={'':AT.home,explore:AT.home,guide:AT.guide,x:AT.scene,map:AT.map,study:journey,ideas:map,stage,idea,run,quiz,scores,progress,search,library,recall:b?recall:recallHome};if(a!=='run')local=null;(R[a]||AT.home)(b,c);if(!a&&waiting)offline();
  const tab=h==='x/now-timeline'||['guide/vs','guide/now','guide/spec'].includes(h)?h:{x:'',guide:'',stage:'study',idea:'study',ideas:'study',scores:'study',library:''}[a]??a;$$('.tabs a').forEach(t=>{const on=t.getAttribute('href')==='#/'+tab;t.classList.toggle('on',on);on?t.setAttribute('aria-current','page'):t.removeAttribute('aria-current')});
  scrollTo(0,['','study','quiz','recall','scores','search','guide'].includes(a)?pos[h]||0:0);lastH=h}
$('.tabs').innerHTML=[['','Explore','explore'],['map','Map','map'],['x/now-timeline','Timeline','time'],['guide/vs','Compare','scale',1],['guide/now','People, future','flag',1],['guide/spec','Every type','code',1],['study','Study','journey'],['quiz','Quiz','quiz'],['recall','Recall','recall',1],['progress','Progress','progress',1],['search','Search','search',1]].map(([h,l,i,d])=>`<a href="#/${h}"${d?' class="dk"':''}>${ic(i)}<span>${l}</span></a>`).join('');
addEventListener('hashchange',()=>route());addEventListener('scroll',()=>{if(lastH!=null)pos[lastH]=scrollY},{passive:true});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',theme);
theme();
const fonts=Promise.all(['400 14px "Atkinson Hyperlegible Next"','700 14px "Atkinson Hyperlegible Next"','700 14px "Atkinson Hyperlegible Mono"','800 20px "Big Shoulders Display"'].map(f=>document.fonts.load(f))).catch(()=>{});
Promise.race([fonts,new Promise(r=>setTimeout(r,2500))]).then(()=>{if(!location.hash)history.replaceState(null,'','#/');route();offline();window.__READY__=true});
window.__T={AT,S,Q,QB,BY,I,ST,present,next};
