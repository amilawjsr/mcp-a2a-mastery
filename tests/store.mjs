// Checks spaced reviews, mastery, backup and question choice with a fake clock.
import assert from 'node:assert/strict'; import {makeStore,pick,KEY} from '../src/store.js'; import {parseAll} from '../tools/parse.mjs'; import {build} from '../src/gen.js';
const mem={};const box={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}};let t=Date.UTC(2026,0,5,8);const M=6e4,H=60*M;
const S=makeStore(box,()=>t),q={id:'a.1',idea:'a'};
S.see('a');assert.equal(S.status('a'),'explored');S.answer(q,true);assert.equal(S.status('a'),'learning');assert.equal(S.due().length,0);
for(let i=0;i<9;i++)S.answer(q,true);assert.equal(S.status('a'),'learning','cramming must not master');
t+=5*M;assert.deepEqual(S.due(),['a']);S.answer(q,true);t+=30*M;S.answer(q,true);t+=4*H;S.answer(q,true);assert.equal(S.status('a'),'learning','needs 12 hours');
t+=16*H;S.answer(q,true);assert.equal(S.status('a'),'mastered');S.answer(q,false);assert.equal(S.status('a'),'learning');t+=2*M;assert.deepEqual(S.due(),['a'],'wrong answers return in two minutes');
assert.equal(S.gate('fog',8,10),true);assert.equal(S.gate('ship',7,10),false);
const b=S.backup();S.reset();assert.equal(S.status('a'),'new');assert.equal(S.restore(b),'');assert.equal(S.status('a'),'learning');assert.ok(S.restore('nope'));assert.ok(S.restore('{"app":"x"}'));assert.ok(S.restore('{"app":"MCP & A2A Mastery","data":{"v":1}}'));
assert.equal(makeStore(box,()=>t).status('a'),'learning','survives reload');assert.ok(KEY.startsWith('mcp-a2a-mastery'));
const Q=build(parseAll(decodeURIComponent(new URL('../content',import.meta.url).pathname)));const st={q:{}};const got=new Set();
for(let i=0;i<20;i++){const p=pick(Q,30,st);assert.equal(new Set(p.map(x=>x.idea)).size,30);assert.ok(new Set(p.map(x=>x.kind)).size>=5);p.forEach(x=>{assert.ok(!got.has(x.id),'unseen first');got.add(x.id);st.q[x.id]=[1,1,1]})}
console.log('store OK');
