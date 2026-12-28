// Is every part of both specifications shown somewhere in the atlas? Names come from the official schemas.
import {parseAtlas} from '../tools/atlas.mjs';import {parseAll} from '../tools/parse.mjs';import {root} from './lib.mjs';
const a=parseAtlas(root+'content/atlas'),T=JSON.stringify([a.sc,a.tl]).replace(/\\"/g,'"').toLowerCase(),miss=[],m=a.schema.mcp.types,p=a.schema.a2a.types;let n=0;
const need=(w,k)=>{n++;if(!T.includes(w.toLowerCase()))miss.push(k+': '+w)};
for(const t of m){for(const[f,ty]of t.f||[])if(f==='method'){const x=ty.match(/"([^"]+)"/);x&&need(x[1],'MCP method')}
  if(/^-32\d+/.test(t.a||'')&&t.k)need(t.a,'MCP error '+t.n)}
for(const t of['Tool','ToolAnnotations','Resource','ResourceTemplate','Prompt','PromptArgument','ServerCapabilities','ClientCapabilities','CacheableResult','Annotations'])for(const[f]of m.find(x=>x.n===t)?.f||[])need(f,'MCP '+t);
for(const o of['SendMessage','SendStreamingMessage','GetTask','ListTasks','CancelTask','SubscribeToTask','CreateTaskPushNotificationConfig','GetTaskPushNotificationConfig','ListTaskPushNotificationConfigs','DeleteTaskPushNotificationConfig','GetExtendedAgentCard'])need(o,'A2A operation');
for(const c of['-32001','-32002','-32003','-32004','-32005','-32006','-32007','-32008','-32009'])need(c,'A2A error');
for(const t of p)if(/^(AgentCard|AgentInterface|AgentCapabilities|AgentSkill|AgentExtension|Task|TaskStatus|Message|Part|Artifact|TaskPushNotificationConfig|AuthenticationInfo|SendMessageConfiguration|ListTasksRequest)$/.test(t.n))for(const[f]of t.f)need(f,'A2A '+t.n);
for(const w of['submitted','working','completed','failed','canceled','rejected','input required','auth required','OAuth','API key','OpenID','mutual TLS','stdio','Streamable HTTP','gRPC','HTTP+JSON','JSON-RPC','Origin','Mcp-Method','Mcp-Name','MCP-Protocol-Version','A2A-Version','A2A-Extensions','PKCE','iss','resource indicator','confused deputy','token passthrough','SSRF','traceparent','ETag','DPoP','registry','AI Catalog','elicitation','sampling','roots','structured'])need(w,'Idea');
// every picture can be reached by a tap from another one
const to=new Set(a.sc.flatMap(s=>[...s.go,...(s.r||[]).map(r=>r.to),...(s.v||[]).flatMap(v=>v.n.map(x=>x.to))]));a.tl.forEach(e=>{to.add(e.id);to.add(e.to);e.items.forEach(i=>to.add(i.to))});const lone=a.sc.filter(s=>!to.has(s.id)).map(s=>s.id);
const I=new Set(parseAll(root+'content').ideas.map(i=>i.id));for(const s of a.sc)for(const i of s.ideas)if(!I.has(i))miss.push(s.id+' names no lesson '+i);
console.log(`${n} names checked, ${miss.length} missing; ${a.sc.length} pictures, ${lone.length} never linked from another: ${lone.join(' ')}`);miss.forEach(x=>console.log('  '+x));if(miss.length)process.exitCode=1;
