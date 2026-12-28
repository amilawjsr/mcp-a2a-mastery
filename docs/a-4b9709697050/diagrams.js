// Draws every diagram as SVG at the real width of the screen, so text is never shrunk or clipped.
import {PROPS} from './props.js';
export const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let ctx;const FF='"Atkinson Hyperlegible Next",system-ui,sans-serif',MF='"Atkinson Hyperlegible Mono",ui-monospace,monospace';
const width=(t,size,w,mono)=>{ctx=ctx||document.createElement('canvas').getContext('2d');ctx.font=`${w} ${size}px ${mono?MF:FF}`;return ctx.measureText(t).width*1.02};
function wrap(t,max,size=13,w=400,mono){const out=[];let line='';
  for(let word of String(t).split(' ')){
    while(width(word,size,w,mono)>max){let k=word.length-1;while(k>1&&width(word.slice(0,k),size,w,mono)>max)k--;
      const br=Math.max(...['/','.','_','-','(',','].map(c=>word.lastIndexOf(c,k-1)))+1;if(br>2)k=br;
      if(line){out.push(line);line=''}out.push(word.slice(0,k));word=word.slice(k)}
    const n=line?line+' '+word:word;if(width(n,size,w,mono)>max){out.push(line);line=word}else line=n}
  if(line)out.push(line);return out}
const T=(lines,x,y,size,cls='',an='start')=>lines.map((l,i)=>`<text x="${x}" y="${(y+i*(size+3)).toFixed(1)}" font-size="${size}" text-anchor="${an}" class="${cls}">${esc(l)}</text>`).join('');
const R=(x,y,w,h,r,cls)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${r}" class="${cls}"/>`;
const L=(x1,y1,x2,y2,cls='')=>`<path d="M${x1} ${y1}L${x2} ${y2}" pathLength="1" class="ln ${cls}"/>`;
const head=(x,y,dir,cls)=>{const p={r:[-8,-5,-8,5],l:[8,-5,8,5],d:[-5,-8,5,-8]}[dir];return `<path d="M${x} ${y}l${p[0]} ${p[1]}L${x+p[2]} ${y+p[3]}z" class="hd ${cls}"/>`};
const ST=(n,body,cls='')=>`<g class="st ${cls}" data-n="${n}">${body}</g>`;
const num=(n,x,y,c)=>`<circle cx="${x}" cy="${y}" r="10" class="num ${c}"/><text x="${x}" y="${y+4.2}" font-size="12" text-anchor="middle" class="nt">${n}</text>`;
const icon=(name,x,y,s)=>PROPS[name]?`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${PROPS[name]}</svg>`:'';
const ICON=[[/attack|thief|bad|evil|pirate/i,'mask'],[/^you$|user|customer|human/i,'captain'],[/sign-in|authoriz/i,'stamp'],[/browser/i,'map'],[/web page/i,'scroll'],[/web address/i,'house'],[/network|outside/i,'warehouse'],[/tool/i,'gear'],[/middle/i,'clerk'],[/screen/i,'lantern'],[/server|service/i,'crane'],[/remote|mechanic/i,'ship'],[/client agent|manager/i,'parrot'],[/model/i,'octopus'],[/app|client|host/i,'robot']];
const iconFor=n=>(ICON.find(([r])=>r.test(n))||[0,'boat'])[1];
const AB='ABCDEFGH';
const kinds={
seq(g,W,o){const A=g.args[0].split(',').map(s=>s.trim()),n=A.length,lw=W/n,cx=A.map((_,i)=>lw*(i+.5));
  const names=A.map(a=>wrap(a,lw-10,12.5,700)),hh=Math.max(...names.map(l=>l.length))*15.5+46;let out='',y=hh+16;
  const S=g.steps.slice(0,o.upto??99);
  S.forEach(([who,label,cap],k)=>{const[a,b]=who.split('>').map(x=>A.indexOf(x)),x1=cx[a],x2=cx[b];
    if(a===b){const mw=Math.min(W-40,170),ls=wrap(label,mw-22,13,600),bw=Math.max(...ls.map(l=>width(l,13,600)))+34,bh=ls.length*16+12,bx=Math.min(W-bw-2,Math.max(2,x1-bw/2));
      out+=ST(k,R(bx,y,bw,bh,9,'note b'+a)+num(k+1,bx+1<11?11:bx+1,y+bh/2,'f'+a)+T(ls,bx+bw/2+6,y+18,13,'tb','middle'));y+=bh+16;return}
    const span=Math.abs(x2-x1),mw=Math.max(span-24,Math.min(190,W-12)),ls=wrap(label,mw,13,600),tw=Math.max(...ls.map(l=>width(l,13,600))),mid=Math.min(W-tw/2-5,Math.max(tw/2+5,(x1+x2)/2)),d=x2>x1?1:-1;
    const ay=y+ls.length*16+10;
    out+=ST(k,`<rect x="${mid-tw/2-4}" y="${y-2}" width="${tw+8}" height="${ls.length*16+3}" rx="4" class="mask"/>`+T(ls,mid,y+11,13,'tb','middle')+L(x1+d*10,ay,x2-d*7,ay,'k'+a)+head(x2-d*1,ay,d>0?'r':'l','f'+a)+num(k+1,x1,ay,'f'+a)+`<g class="mv" style="--dx:${(x2-x1-d*16).toFixed(0)}px;--dy:0px"><rect x="${x1-8}" y="${ay-6}" width="16" height="12" rx="2" class="pk"/><path d="M${x1-8} ${ay-6}l8 6l8-6" class="pl"/></g>`);
    y=ay+20});
  if(o.upto!=null){out+=`<text x="${W/2}" y="${y+12}" font-size="22" text-anchor="middle" class="tq">?</text>`;y+=26}
  const base=A.map((a,i)=>`<path d="M${cx[i]} ${hh}V${y-2}" class="life"/>`+R(cx[i]-lw/2+3,1,lw-6,hh-2,10,'lane s'+i+' b'+i)+icon(iconFor(a),cx[i]-16,5,32)+T(names[i],cx[i],51,12.5,'tb','middle')).join('');
  return[base+out,y]},
flow(g,W,o){let y=2,out='';const S=g.steps.slice(0,o.upto??99);
  S.forEach(([t,c],k)=>{const tl=o.mask?[AB[k]]:wrap(t,W-62,14,700),cl=c&&!(o.upto!=null)?wrap(c,W-62,13):[],h=tl.length*17+cl.length*16+18;
    if(k)out+=ST(k,L(26,y-20,26,y-7,'k'+(k%4))+head(26,y-1,'d','f'+(k%4)));
    out+=ST(k,R(2,y,W-4,h,12,'box s'+(k%4)+' b'+(k%4))+num(o.mask?AB[k]:k+1,26,y+h/2,'f'+(k%4))+(o.mask?T(['?'],48,y+21,16,'tq'):T(tl,48,y+20,14,'tb'))+T(cl,48,y+20+tl.length*17,13,'tx')+`<g class="mv" style="--dx:0px;--dy:22px"><circle cx="26" cy="${y-20}" r="${k?5:0}" class="pk"/></g>`);y+=h+21});
  if(o.upto!=null){out+=`<text x="26" y="${y+8}" font-size="24" text-anchor="middle" class="tq">?</text>`;y+=16}else y-=19;return[out,y]},
loop(g,W,o){const[b,h]=kinds.flow({...g},W-34,o);if(o.upto!=null)return[b,h];const x=W-36,n=g.steps.length;
  return[b+ST(n-1,`<path d="M${x} ${h-26}H${W-12}V26H${x+8}" pathLength="1" class="ln k1"/>`+`<path d="M${x-1} 26l9-5v10z" class="hd f1"/>`),h]},
line(g,W,o){let y=4,out='';const S=g.steps.slice(0,o.upto??99),dw=Math.min(96,Math.max(...g.steps.map(s=>width(s[0],13,700)))+4),x=dw+16;
  S.forEach(([d,c],k)=>{const dl=wrap(d,dw,13,700),cl=wrap(c,W-x-22,13.5),h=Math.max(dl.length*16,cl.length*16.5)+18;
    out+=ST(k,(k<S.length-1?L(x,y+10,x,y+h+8,'k'+(g.c??0)):'')+num('',x,y+9,'f'+(k%4))+T(dl,dw,y+14,13,'tb','end')+T(cl,x+18,y+14,13.5,'tx'));y+=h});
  if(o.upto!=null){out+=`<text x="${x}" y="${y+14}" font-size="22" text-anchor="middle" class="tq">?</text>`;y+=20}return[out,y]},
hub(g,W,o){const cw=Math.min(96,W*.28),bx=cw+34,bw=W-bx-2;let y=2,sp='',ys=[];
  g.steps.forEach(([t,c],k)=>{const tl=o.mask?['?']:wrap(t.replace(' > ',' → '),bw-20-(o.mask?24:0),13.5,700),cl=wrap(c,bw-20,13),h=tl.length*16.5+cl.length*16+15;ys.push([y,h]);
    sp+=ST(k,`<path d="M${cw} @${k}@C${cw+22} @${k}@ ${bx-22} ${y+h/2} ${bx} ${y+h/2}" pathLength="1" class="ln k${k%4}"/>`+R(bx,y,bw,h,10,'box s'+(k%4)+' b'+(k%4))+(o.mask?num(AB[k],bx+18,y+17,'f'+(k%4))+T(['?'],bx+34,y+22,15,'tq'):T(tl,bx+10,y+18,13.5,'tb'))+T(cl,bx+10,y+20+tl.length*16.5,13,'tx'));y+=h+10});
  y-=8;const cy=y/2,cl=wrap(g.args[0],cw-14,14,700),ch=Math.max(56,cl.length*17+22);
  g.steps.forEach((_,k)=>{const yy=(cy-ch*.35+ch*.7*(g.steps.length>1?k/(g.steps.length-1):.5)).toFixed(1);sp=sp.replaceAll(`@${k}@`,yy)});
  return[sp+`<g class="core">`+R(2,cy-ch/2,cw-2,ch,14,'hubc')+T(cl,cw/2+1,cy-(cl.length-1)*8.5+5,14,'ti','middle')+'</g>',y]},
vs(g,W){const c0=8,cw=(W-6)/2,x=[1,W/2+2];let out='',y=2;const hl=g.args.map(a=>wrap(a,cw-16,14,700)),hh=Math.max(...hl.map(l=>l.length))*17+14;
  hl.forEach((l,k)=>out+=R(x[k],y,cw,hh,10,'vh f'+(k?1:0))+T(l,x[k]+cw/2,y+hh/2-(l.length-1)*8.5+5,14,'ti','middle'));y+=hh+6;
  g.steps.forEach(([row,a,b],k)=>{const rl=wrap(row,W-24,12.5,700),A=wrap(a,cw-18,13.5),B=wrap(b,cw-18,13.5),h=Math.max(A.length,B.length)*16.5+14;let s=T(rl,W/2,y+13,12.5,'tm','middle');const yy=y+rl.length*15.5+4;
    s+=R(x[0],yy,cw,h,9,'box s0 b0')+R(x[1],yy,cw,h,9,'box s1 b1')+T(A,x[0]+9,yy+19,13.5,'tx')+T(B,x[1]+9,yy+19,13.5,'tx');out+=ST(k,s);y=yy+h+9});return[out,y-6]},
parts(g,W,o){const tl=wrap(g.args[0],W-60,14,700);let y=tl.length*17+22,out='';
  g.steps.forEach(([t,c],k)=>{const a=o.mask?['?']:wrap(t,W-52,13.5,700,1),b=wrap(c,W-52,13.5),h=a.length*17+b.length*16.5+15;
    out+=ST(k,R(12,y,W-24,h,8,'box s'+(k%4)+' b'+(k%4))+R(12,y,7,h,3,'f'+(k%4))+(o.mask?num(AB[k],36,y+17,'f'+(k%4))+T(['?'],54,y+22,15,'tq'):T(a,28,y+19,13.5,'tb mono'))+T(b,28,y+20+a.length*17,13.5,'tx'));y+=h+7});y+=6;
  return[`<path d="M8 1H${W-28}L${W-2} 27V${y-8}a7 7 0 0 1-7 7H8a7 7 0 0 1-7-7V8a7 7 0 0 1 7-7z" class="paper"/><path d="M${W-28} 1V27H${W-2}z" class="fold"/>`+T(tl,16,21,14,'tb')+out,y]},
grid(g,W,o){const n=W>480&&g.steps.length>4?3:2,gp=8,cw=(W-2-gp*(n-1))/n;let y=2,out='';
  for(let r=0;r<g.steps.length;r+=n){const row=g.steps.slice(r,r+n),last=row.length<n,w=last&&row.length===1?W-2:cw,m=row.map(([t,c])=>[o.mask?['?']:wrap(t,w-20,14,700),wrap(c,w-20,13)]),h=Math.max(...m.map(a=>a[0].length*17+a[1].length*16))+20;
    row.forEach((_,j)=>{const k=r+j,x=1+j*(cw+gp);out+=ST(k,R(x,y,w,h,12,'box s'+(k%4)+' b'+(k%4))+(o.mask?num(AB[k],x+20,y+18,'f'+(k%4))+T(['?'],x+38,y+23,15,'tq'):T(m[j][0],x+10,y+20,14,'tb'))+T(m[j][1],x+10,y+22+m[j][0].length*17,13,'tx'))});y+=h+gp}
  return[out,y-6]},
stack(g,W,o){let y=8,out='';g.steps.forEach(([t,c],k)=>{const a=o.mask?['?']:wrap(t,W-48,14.5,700),b=wrap(c,W-48,13.5),h=a.length*17.5+b.length*16.5+20;
    out=ST(k,`<path d="M10 ${y}H${W-10}L${W-1} ${y+9}V${y+h+3}H1V${y+9}z" class="slab f${k%4}"/>`+R(1,y+8,W-2,h,8,'box s'+(k%4)+' b'+(k%4))+(o.mask?num(AB[k],26,y+27,'f'+(k%4))+T(['?'],44,y+32,15,'tq'):T(a,20,y+29,14.5,'tb'))+T(b,20,y+31+a.length*17.5,13.5,'tx'))+out;y+=h+16});return[out,y-4]},
gate(g,W,o){const qw=W*.5,ox=qw+36,ow=W-ox-1;let y=2,out='';
  g.steps.forEach(([q,r],k)=>{const el=q==='else',ql=wrap(el?'All answers were no':q,qw-22,13.5,700),rl=o.mask?['?']:wrap(r,ow-16,13.5),h=Math.max(ql.length*16.5+20,rl.length*16.5+18,46),m=y+h/2;
    if(k)out+=ST(k,L(qw/2,y-24,qw/2,y-7,'kx')+head(qw/2,y-1,'d','fx')+T(['no'],qw/2+9,y-9,12.5,'tm'));
    out+=ST(k,`<path d="M${el?12:14} ${y}H${qw-(el?12:14)}L${qw} ${m}L${qw-(el?12:14)} ${y+h}H14L1 ${m}z" class="box ${el?'s2 b2':'s0 b0'}"/>`+T(ql,qw/2,m-(ql.length-1)*8.25+4.5,13.5,'tb','middle')+L(qw+1,m,ox-8,m,el?'k2':'k1')+head(ox-1,m,'r',el?'f2':'f1')+(el?'':T(['yes'],qw+17,m-7,12.5,'tm','middle'))+R(ox,m-Math.max(20,rl.length*8.25+9),ow,Math.max(40,rl.length*16.5+18),10,'box '+(el?'s2 b2':'s1 b1'))+(o.mask?num(AB[k],ox+18,m,'f'+(el?2:1))+T(['?'],ox+34,m+5,15,'tq'):T(rl,ox+8,m-(rl.length-1)*8.25+4.5,13.5,'tx'))+`<g class="mv" style="--dx:34px;--dy:0px"><circle cx="${qw}" cy="${m}" r="5" class="pk"/></g>`);y+=h+27});return[out,y-25]},
mesh(g,W){const a=5,b=6;let out='',y=0;g.steps.forEach(([t,c],k)=>{const tl=wrap(t,W-10,14.5,700),cl=wrap(c,W-10,13.5);let s=T(tl,4,y+16,14.5,'tb')+T(cl,4,y+18+tl.length*17.5,13.5,'tx');const y0=y+tl.length*17.5+cl.length*16.5+18,h=176,xa=34,xb=W-34,ya=i=>y0+16+i*(h-32)/(a-1),yb=i=>y0+10+i*(h-20)/(b-1),mx=W/2,my=y0+h/2;
    if(!k){for(let i=0;i<a;i++)for(let j=0;j<b;j++)s+=`<path d="M${xa+13} ${ya(i)}L${xb-13} ${yb(j)}" pathLength="1" class="ln k1 thin" style="--d:${(i*b+j)*50}ms"/>`}
    else{for(let i=0;i<a;i++)s+=L(xa+13,ya(i),mx-30,my,'k0');for(let j=0;j<b;j++)s+=L(mx+30,my,xb-13,yb(j),'k0');s+=R(mx-34,my-26,68,52,14,'hubc')+T(['MCP'],mx,my+6,17,'ti','middle')}
    for(let i=0;i<a;i++)s+=icon('robot',xa-15,ya(i)-15,30);for(let j=0;j<b;j++)s+=icon('warehouse',xb-13,yb(j)-13,26);
    out+=ST(k,s);y=y0+h+22});return[out,y-12]},
state(g,W){const rows=g.args[0].split('/').map(r=>r.split(',').map(s=>s.trim())),pos={},bw=Math.min(150,(W-26)/2),bh=44;let base='',y=2;
  const final=rows[3];const place=(n,x,yy,c)=>{pos[n]=[x,yy];const l=wrap(n.replace('_ ','_'),bw-8,13,700);base+=`<g data-s="${esc(n)}" class="sn">`+R(x-bw/2,yy,bw,bh,10,'box s'+c+' b'+c)+T(l,x,yy+bh/2-(l.length-1)*8+5,13,'tb','middle')+'</g>'};
  place(rows[0][0],W/2,y,0);place(rows[1][0],W/2,y+80,0);place(rows[2][0],bw/2+3,y+176,3);place(rows[2][1],W-bw/2-3,y+176,3);
  const fy=y+262;base+=R(1,fy,W-2,132,14,'frame')+T(['Final: sealed for ever'],W/2,fy+19,13,'tm','middle');final.forEach((n,i)=>place(n,i%2?W-bw/2-9:bw/2+9,fy+28+(i>>1)*50,1));
  const c=W/2;const seg=[[c,y+bh,c,y+72,'d'],[c-26,y+124,bw/2+8,y+168,'d'],[bw/2+34,y+176,c-6,y+132,'u'],[c+26,y+124,W-bw/2-8,y+168,'d'],[W-bw/2-34,y+176,c+6,y+132,'u'],[c,y+124,c,fy-8,'d']];
  let out='';g.steps.forEach((s,k)=>{const[x1,y1,x2,y2]=seg[k],an=Math.atan2(y2-y1,x2-x1)*180/Math.PI,q=(k===1||k===2)?-1:1;
    out+=ST(k,L(x1,y1,x2,y2,'k'+(k%4))+`<path d="M0 0l-9-5v10z" transform="translate(${x2} ${y2}) rotate(${an})" class="hd f${k%4}"/>`+`<g class="mv" style="--dx:${x2-x1}px;--dy:${y2-y1}px"><circle cx="${x1}" cy="${y1}" r="6" class="pk"/></g>`)});
  return[base+out,fy+134]}
};
export function draw(g,W,o={}){W=Math.round(W);const[b,h]=kinds[g.type](g,W,o),t=g.type==='vs'?g.args.join(' and '):g.args[0];
  return`<svg class="dia d-${g.type}" width="${W}" height="${Math.ceil(h+3)}" viewBox="0 0 ${W} ${Math.ceil(h+3)}" role="img" aria-label="Diagram: ${esc(o.mask||o.upto!=null?'complete it':t+'. '+g.steps.map(s=>s.join(': ').replace('>',' to ')).join('. '))}">${b}</svg>`}
export const caption=(g,k)=>{const s=g.steps[k];switch(g.type){case'seq':return s[2]||s[1];case'vs':return`${s[0]}. ${g.args[0]}: ${s[1]}. ${g.args[1]}: ${s[2]}.`;case'gate':return s[0]==='else'?`If every answer is no: ${s[1]}`:`${s[0]} If yes: ${s[1]}`;case'state':return`${s[0].replace('>',' → ').replaceAll('_ ','_')}. ${s[1]}`;case'line':return`${s[0]}: ${s[1]}`;default:return s[1]?`${s[0].replace(' > ',' → ')}: ${s[1]}`:s[0]}};
