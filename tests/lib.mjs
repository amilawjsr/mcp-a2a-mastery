import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import puppeteer from 'puppeteer-core';
export const root=decodeURIComponent(new URL('..',import.meta.url).pathname);
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
// serves docs/ under a subfolder, as GitHub Pages does
export const serve=(dir=path.join(root,'docs'),port=0)=>new Promise(ok=>{const socks=new Set();const s=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!u.startsWith('/repo/')){r.writeHead(404);return r.end()}u=u.slice(6)||'index.html';const f=path.join(dir,u);if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('no')}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain','cache-control':'max-age=600'});r.end(fs.readFileSync(f))});
  s.on('connection',c=>{socks.add(c);c.on('close',()=>socks.delete(c))});s.listen(port,'127.0.0.1',()=>ok({url:`http://127.0.0.1:${s.address().port}/repo/`,port:s.address().port,close:()=>new Promise(d=>{s.close(d);socks.forEach(c=>c.destroy())})}))});
export const chrome=()=>puppeteer.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
export async function open(b,url,{w=375,h=812,dark=false,still=false}={}){const c=await b.createBrowserContext(),p=await c.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:2,isMobile:w<700,hasTouch:w<700});
  await p.emulateMediaFeatures([{name:'prefers-color-scheme',value:dark?'dark':'light'},{name:'prefers-reduced-motion',value:still?'reduce':'no-preference'}]);
  p.errs=[];p.on('pageerror',e=>p.errs.push('page: '+e.message));p.on('console',m=>m.type()==='error'&&p.errs.push('console: '+m.text()));p.on('requestfailed',r=>p.errs.push('failed: '+r.url()));p.on('request',r=>{if(!r.url().startsWith(url)&&!/^(data|blob):/.test(r.url()))p.errs.push('outside request: '+r.url())});
  await p.goto(url);await p.waitForFunction('window.__READY__',{timeout:8000}).catch(()=>{throw new Error('The app did not start. '+p.errs.join(' | '))});return p}
export const goto=(p,h)=>p.evaluate(h=>new Promise(r=>{if(location.hash===h)return r();addEventListener('hashchange',()=>setTimeout(r,30),{once:true});location.hash=h}),'#/'+h);
// ends a finished test; a browser that is slow to close must not hold it up
export const done=async(b,s)=>{await Promise.race([(async()=>{await b.close();await s.close()})(),new Promise(r=>setTimeout(r,4000))]);process.exit(0)};
