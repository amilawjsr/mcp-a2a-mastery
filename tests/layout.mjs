// Every diagram at 320 and 375 px, plus every screen for sideways overflow and small text or buttons.
import {serve,chrome,open,goto} from './lib.mjs';
const s=await serve(),b=await chrome();const err=[];
const probe=()=>{const out=[];const W=innerWidth;if(document.documentElement.scrollWidth>W)out.push('page wider than screen '+document.documentElement.scrollWidth);
  for(const sv of document.querySelectorAll('.canvas svg.dia')){const r=sv.getBoundingClientRect();if(r.right>W+.5||r.left<-.5)out.push('diagram off screen');
    const t=[...sv.querySelectorAll('text')].filter(x=>x.textContent.trim()).map(x=>{const q=x.getBoundingClientRect();return{x,l:q.left,r:q.right,t:q.top+3,b:q.bottom-3,s:x.textContent}});
    for(const a of t){if(+a.x.getAttribute('font-size')<12)out.push('small text '+a.s);if(a.l<r.left-.5||a.r>r.right+.5||a.b>r.bottom+1||a.t<r.top-1)out.push('clipped: '+a.s)}
    for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){const a=t[i],c=t[j];if(Math.min(a.r,c.r)-Math.max(a.l,c.l)>1&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>1)out.push(`overlap: "${a.s}" / "${c.s}"`)}
    if(!sv.matches('.d-seq,.d-mesh'))for(const g of sv.querySelectorAll('.st,.core,.sn')){const bx=[...g.querySelectorAll('.box,.hubc')].map(x=>x.getBoundingClientRect());if(!bx.length)continue;for(const x of g.querySelectorAll('.tb,.tx')){const q=x.getBoundingClientRect();if(!bx.some(k=>q.left>=k.left-1&&q.right<=k.right+1&&q.top>=k.top-3&&q.bottom<=k.bottom+3))out.push('text leaves its box: '+x.textContent)}}}
  for(const x of document.querySelectorAll('button,a.btn,a.rb,a.chip,.tabs a,summary')){const q=x.getBoundingClientRect();if(q.width&&(q.height<43.5||q.width<40))out.push('small target '+q.width.toFixed()+'x'+q.height.toFixed()+' '+(x.textContent.trim()||x.getAttribute('aria-label')));if(!x.textContent.trim()&&!x.getAttribute('aria-label'))out.push('button without a name')}
  for(const x of document.querySelectorAll('#view *')){if(x.closest('svg')||!x.childNodes.length||![...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const f=parseFloat(getComputedStyle(x).fontSize);if(f<12)out.push('tiny text '+f+' '+x.textContent.slice(0,30));const q=x.getBoundingClientRect();if(q.width&&(q.right>W+1||q.left<-1)&&!x.closest('.vh-l'))out.push('text off screen: '+x.textContent.slice(0,40))}
  return[...new Set(out)]};
let n=0;
const PARTS=4;await Promise.all([320,375].flatMap(w=>[...Array(PARTS).keys()].map(async part=>{let turn=0;const p=await open(b,s.url,{w,h:700,still:true});const T=await p.evaluate(()=>({i:__T.I.map(i=>i.id),s:__T.ST.map(s=>s.id)}));
  const chk=async h=>{if(turn++%PARTS!==part)return;await goto(p,h);(await p.evaluate(probe)).forEach(e=>err.push(`${w} ${h}: ${e}`));n++};
  for(const i of T.i)await chk('idea/'+i);for(const x of T.s){await chk('stage/'+x);await chk('recall/'+x)}for(const x of['study','ideas','quiz','recall','progress','search','scores','library'])await chk(x);
  // masked and cut-off diagrams used in questions, and long questions of every type
  const qs=await p.evaluate(()=>{const o=[],k={};for(const q of __T.Q)if(q.dia){const id=q.idea+(q.dia.mask?'m':'u'+q.dia.upto);if(!k[id]){k[id]=1;o.push(q.id)}}const L=q=>(q.q+(q.s||'')+(q.opts||q.items).join('')+(q.pairs||[]).join('')).length;for(const t of['mc','tf','multi','match','order','side'])o.push(...__T.Q.filter(q=>q.type===t).sort((a,b)=>L(b)-L(a)).slice(0,12).map(q=>q.id));return o});
  for(let k=part;k<qs.length;k+=PARTS){await p.evaluate((id,k)=>{__T.S.run('t'+k,{i:0,marks:[],seed:'a',cur:null,kind:'drill',title:'Test',steps:[['q',id]],fb:true})},qs[k],k);await goto(p,'run/t'+k);(await p.evaluate(probe)).forEach(e=>err.push(`${w} ${qs[k]}: ${e}`));n++}
  p.errs.forEach(e=>err.push(e))})));
await b.close();await s.close();console.log(`${n} screens checked`);const u=[...new Set(err)];u.slice(0,60).forEach(e=>console.log('ERR',e));console.log(u.length?u.length+' errors':'layout OK');process.exit(u.length?1:0);
