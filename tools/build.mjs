// Builds docs/ from content/ and src/. Usage: node tools/build.mjs
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {parseAll} from './parse.mjs';import {parseAtlas} from './atlas.mjs';
const root=decodeURIComponent(new URL('..',import.meta.url).pathname),P=(...a)=>path.join(root,...a),rd=(...a)=>fs.readFileSync(P(...a));
const F={};F['atlas-data.js']='export const ATLAS='+JSON.stringify(parseAtlas(P('content/atlas')))+';\n';F['data.js']='export const DATA='+JSON.stringify(parseAll(P('content')))+';\n';
for(const f of['app.js','gen.js','diagrams.js','props.js','places.js','store.js','icons.js','art.js','atlas.js','style.css'])F[f]=rd('src',f).toString();F['style.css']+=rd('src/atlas.css').toString();
for(const f of fs.readdirSync(P('src/fonts')))if(f.endsWith('.woff2'))F['fonts/'+f]=rd('src/fonts',f);
for(const n of[180,192,512])F[`icon-${n}.png`]=rd('src/icons',`icon-${n}.png`);F['icon-maskable-512.png']=rd('src/icons/icon-512.png');
for(const f of['OFL-big-shoulders.txt','OFL-atkinson-hyperlegible.txt'])F['fonts/'+f]=rd('src/fonts',f);F['manifest.webmanifest']=JSON.stringify({name:'MCP & A2A Atlas',short_name:'MCP+A2A',description:'Both protocols, top to bottom, in moving pictures. Works offline.',lang:'en',start_url:'../',scope:'../',display:'standalone',orientation:'any',background_color:'#071A24',theme_color:'#0F3A6B',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1);
const h=crypto.createHash('sha256');for(const k of Object.keys(F).sort())h.update(k).update(F[k]);h.update(rd('src/index.html')).update(rd('src/sw.js'));
const V=h.digest('hex').slice(0,12),DIR='a-'+V,list=Object.keys(F).map(f=>`./${DIR}/${f}`);
fs.rmSync(P('docs'),{recursive:true,force:true});fs.mkdirSync(P('docs',DIR,'fonts'),{recursive:true});
F['app.js']=F['app.js'].replace('__VERSION__',V);for(const k in F)fs.writeFileSync(P('docs',DIR,k),F[k]);
const sub=s=>s.toString().replaceAll('__DIR__',DIR).replaceAll('__VERSION__',V).replaceAll('__COUNT__',list.length+1).replace('__LIST__',JSON.stringify(list));
fs.writeFileSync(P('docs/index.html'),sub(rd('src/index.html')));fs.writeFileSync(P('docs/sw.js'),sub(rd('src/sw.js')));fs.writeFileSync(P('docs/.nojekyll'),'');
console.log(`built ${V}: ${list.length+1} files, ${(Object.values(F).reduce((a,b)=>a+Buffer.byteLength(b),0)/1024).toFixed(0)} KB`);
