// Turns the plain-text knowledge in content/ into one data object.
import fs from 'node:fs'; import path from 'node:path';
const split=(s,sep)=>s.split(sep).map(x=>x.trim());
export function parseAll(dir){
  const sources={};
  for(const l of fs.readFileSync(path.join(dir,'sources.txt'),'utf8').split('\n')){
    if(!l.trim()||l.startsWith('#')||l.startsWith('//'))continue;
    const [key,title,url,kind]=split(l,'|'); sources[key]={title,url,kind};
  }
  const stages=[],ideas=[];
  const files=fs.readdirSync(dir).filter(f=>/^\d\d-.*\.txt$/.test(f)).sort();
  for(const f of files){
    let st=null,it=null,dia=null;
    fs.readFileSync(path.join(dir,f),'utf8').split('\n').forEach((raw,n)=>{
      const l=raw.trim(); if(!l)return;
      const bad=m=>{throw new Error(`${f}:${n+1} ${m}: ${l}`)};
      if(l.startsWith('@ ')){const [id,day,place,q,proto,draw]=split(l.slice(2),'|');
        st={id,day:+day,place,q,proto,draw,ideas:[]};stages.push(st);return}
      if(l.startsWith('# ')){const [id,name,al]=split(l.slice(2),'|');
        it={id,stage:st.id,name,aliases:al?split(al,',').filter(Boolean):[],ex:[],dia:[],t:[],f:[],sc:[],mc:[],link:[],not:[],src:[],pic:[]};
        ideas.push(it);st.ideas.push(id);dia=null;return}
      if(l.startsWith('> ')){if(!dia)bad('step without diagram');dia.steps.push(split(l.slice(2),'|'));return}
      const m=l.match(/^(\w+):\s*(.*)$/); if(!m)bad('unreadable line');
      const [,k,v]=m;
      if(!it){if(k!=='story'&&k!=='sum')bad('unknown stage key');st[k]=v;return}
      dia=null;
      if(['spot','def','why','mem','cmp','org'].includes(k))it[k]=v;
      else if(k==='ex'||k==='t'||k==='sc')it[k].push(v);
      else if(k==='f'){const p=split(v,'>>');if(p.length!==2)bad('false fact needs a correction');it.f.push(p)}
      else if(k==='mc'){const p=split(v,'>>');if(p.length!==4)bad('mc needs 4 parts');it.mc.push({q:p[0],a:p[1],w:split(p[2],';;'),why:p[3]})}
      else if(k==='dia'){const p=split(v,'|');dia={type:p[0],args:p.slice(1),steps:[]};it.dia.push(dia)}
      else if(['link','not','src','pic'].includes(k))it[k]=split(v,',').filter(Boolean);
      else bad('unknown key');
    });
  }
  return {sources,stages,ideas};
}
