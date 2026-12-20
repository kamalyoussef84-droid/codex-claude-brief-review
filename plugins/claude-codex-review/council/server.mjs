import { createInterface } from 'node:readline';
import { consult, tool } from './consult.mjs';

const versions = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
const input = createInterface({input:process.stdin, crlfDelay:Infinity});
let active;
function respond(id, payload) {
  process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,...payload})+'\n');
}
const error = (id, code, message) => respond(id, {error:{code,message}});
const result = (id, body) => respond(id, {result:body});
const finish = (id, text, isError=false) => result(id, {content:[{type:'text',text}],isError});

async function handle(line) {
  let req;
  if (Buffer.byteLength(line)>640000) return error(null,-32600,'Message too large.');
  try { req=JSON.parse(line); } catch { return error(null,-32700,'Invalid JSON.'); }
  if (req?.jsonrpc!=='2.0' || typeof req.method!=='string') return error(null,-32600,'Invalid request.');
  const {method,params,id} = req;
  if (id===undefined) {
    if (method==='notifications/cancelled' && active && params?.requestId===active.id) active.control.abort();
    return;
  }
  if (!['string','number'].includes(typeof id)) return error(null,-32600,'Invalid id.');
  if (method==='initialize') return result(id,{
    protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
    capabilities:{tools:{}},serverInfo:{name:'advisory-council',version:'0.6.0'}
  });
  if (method==='ping') return result(id,{});
  if (method==='tools/list') return result(id,{tools:[tool]});
  if (method!=='tools/call') return error(id,-32601,'Unknown method.');
  if (params?.name!==tool.name) return error(id,-32602,'Unknown tool.');
  if (active) return finish(id,'A consultation is already running.',true);
  const control = new AbortController();
  active = {id,control};
  try {
    const reply = await consult(params.arguments, {signal:control.signal});
    if (!control.signal.aborted) finish(id,reply);
  } catch (e) {
    if (!control.signal.aborted) finish(id,e.message,true);
  } finally { active=undefined; }
}
input.on('line',line=>{void handle(line);});
input.on('close',()=>active?.control.abort());
