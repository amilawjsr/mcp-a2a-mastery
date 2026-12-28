// First visit saves everything; then the server is switched off and the app must still open. Then an update.
import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {serve,chrome,open,goto,root} from './lib.mjs';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mcpa2a-'));fs.cpSync(path.join(root,'docs'),tmp,{recursive:true});
let s=await serve(tmp);const b=await chrome(),p=await open(b,s.url);
await p.evaluate(()=>caches.open('someone-elses-cache').then(c=>c.put('/x',new Response('x'))));
await goto(p,'progress');await p.waitForFunction(()=>/Ready offline/.test(document.querySelector('#off')?.textContent),{timeout:20000});console.log('ok  '+await p.evaluate(()=>document.querySelector('#off').textContent));
const port=s.port,url=s.url;await s.close();p.errs.length=0;
await p.goto(url+'#/idea/pkce');await p.reload();await p.waitForFunction('window.__READY__');assert.match(await p.evaluate(()=>document.body.innerText),/PKCE/);
for(const h of['','map','x/m-journey','x/now-timeline','x/ref-a2a/Task','study','ideas','quiz','stage/grand','run/none'])await goto(p,h);await p.goto(url+'index.html?x=1');await p.waitForFunction('window.__READY__');
assert.ok(await p.evaluate(()=>document.fonts.check('800 20px "Big Shoulders Display"')));console.log('ok  opens and works with the server switched off');
// a new version: new folder, new hash
const old=fs.readdirSync(tmp).find(f=>f.startsWith('a-')),nw='a-ffffffffffff';fs.renameSync(path.join(tmp,old),path.join(tmp,nw));for(const f of['index.html','sw.js',nw+'/app.js'])fs.writeFileSync(path.join(tmp,f),fs.readFileSync(path.join(tmp,f),'utf8').replaceAll(old.slice(2),nw.slice(2)));
s=await serve(tmp,port);await goto(p,'quiz');await p.evaluate(()=>document.querySelector('[data-act=exam]').click());await p.waitForFunction(()=>location.hash==='#/run/exam');
await p.evaluate(()=>{window.__same=1;return navigator.serviceWorker.getRegistration().then(r=>r.update())});await p.waitForFunction(()=>navigator.serviceWorker.getRegistration().then(r=>!!r.waiting),{timeout:15000});await new Promise(r=>setTimeout(r,500));assert.equal(await p.evaluate(()=>window.__same),1);console.log('ok  an update waits and never reloads during a quiz');
await goto(p,'');await p.waitForSelector('.hupd [data-act=update]');await goto(p,'progress');await p.waitForSelector('[data-act=update]');await Promise.all([p.waitForNavigation(),p.click('[data-act=update]')]);await p.waitForFunction('window.__READY__');
const c=await p.evaluate(()=>caches.keys());assert.deepEqual(c.sort(),['mcp-a2a-mastery-ffffffffffff','someone-elses-cache']);assert.ok(await p.evaluate(()=>document.querySelector('script[type=module]').src.includes('ffffffffffff')));console.log('ok  update applied; only this app\'s old cache was removed');
await b.close();await s.close();fs.rmSync(tmp,{recursive:true});
