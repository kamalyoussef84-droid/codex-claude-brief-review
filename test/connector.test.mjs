import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
import {dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';

const root=process.env.COUNCIL_TEST_ROOT || fileURLToPath(new URL('../plugins/claude-codex-review/',import.meta.url));
const server=join(root,'council','server.mjs');

// An isolated Node launcher emulates an npm installation. No real CLI or
// provider credentials are available on the test server's PATH or in its home.
async function harness(t,{nested=false}={}) {
  const dir=await mkdtemp(join(tmpdir(),'mock-council-'));
  const win=process.platform==='win32';
  const helper=win ? join(dir,'node_modules','@openai','codex','bin','codex.js') : join(dir,'codex');
  await mkdir(dirname(helper),{recursive:true});
  const log=join(dir,'calls.jsonl'), ready=join(dir,'worker-started'), late=join(dir,'worker-finished');
  const probe=join(dir,'after-cancellation');
  const worker=[
    'const fs=require("node:fs");',
    'fs.writeFileSync('+JSON.stringify(ready)+',String(process.pid));',
    'setInterval(()=>{if(fs.existsSync('+JSON.stringify(probe)+')){',
    '  fs.writeFileSync('+JSON.stringify(late)+',"survived");process.exit(0);',
    '}},20);',
    'setTimeout(()=>process.exit(0),12000);'
  ].join('\n');
  const nestedRequest=JSON.stringify({jsonrpc:'2.0',id:8,method:'tools/call',
    params:{name:'consult_codex',arguments:{stage:'initial',brief:'nested',authorized:true}}})+'\n';
  const script=[
    '#!/usr/bin/env node',
    'const fs=require("node:fs");',
    'const args=process.argv.slice(2);',
    'const data=JSON.parse(fs.readFileSync(0,"utf8").split("DATA (JSON)\\n")[1]);',
    'fs.appendFileSync('+JSON.stringify(log)+',JSON.stringify({data,guard:process.env.BRIEF_REVIEW_ACTIVE,args})+"\\n");',
    'if(data.brief==="unsupported"){console.error("unknown flag secret-placeholder");process.exit(1);}',
    'if(data.brief==="cancel"){',
    '  const marker='+JSON.stringify(worker)+';',
    '  require("node:child_process").spawn(process.execPath,["-e",marker],{stdio:"ignore"});',
    '  setTimeout(()=>process.exit(1),6000);',
    '} else if(data.brief==="recurse"){',
    '  const check=require("node:child_process").spawnSync(process.execPath,['+JSON.stringify(server)+'],{input:'+JSON.stringify(nestedRequest)+',encoding:"utf8",timeout:5000,windowsHide:true});',
    '  fs.writeFileSync(args[args.indexOf("-o")+1],JSON.parse(check.stdout).result.content[0].text);',
    '} else {',
    '  fs.writeFileSync(args[args.indexOf("-o")+1],data.codex_answer?"exchange completed":"first response");',
    '}'
  ].join('\n');
  await writeFile(helper,script,{mode:0o700});
  const env={HOME:dir,USERPROFILE:dir,TMPDIR:dir,TMP:dir,TEMP:dir,BRIEF_REVIEW_ACTIVE:nested?'1':'',
    ...(win?{SystemRoot:process.env.SystemRoot,PATH:dir}:{PATH:dirname(process.execPath),RELAY_CODEX_BIN:helper})};
  const proc=spawn(process.execPath,[server],{cwd:dir,env,windowsHide:true,stdio:['pipe','pipe','pipe']});
  const lines=createInterface({input:proc.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]();
  const closed=once(proc,'close');
  let errors='';
  proc.stderr.on('data',chunk=>{errors+=chunk;});
  t.after(async()=>{
    proc.stdin.end();
    await closed;
    await rm(dir,{recursive:true,force:true,maxRetries:3});
    assert.equal(errors,'');
  });
  let seq=0;
  const write=req=>proc.stdin.write(JSON.stringify({jsonrpc:'2.0',...req})+'\n');
  const request=async(method,params)=>{
    const id=++seq;
    write({id,method,params});
    const entry=await lines.next();
    assert.equal(entry.done,false,errors);
    const response=JSON.parse(entry.value);
    assert.equal(response.id,id);
    assert.equal(response.error,undefined);
    return response.result;
  };
  const hello=await request('initialize',{protocolVersion:'2025-06-18'});
  assert.equal(hello.serverInfo.version,'0.6.1');
  const call=async args=>{
    const r=await request('tools/call',{name:'consult_codex',arguments:args});
    return {text:r.content[0].text,failed:r.isError};
  };
  return {call,write,ready,late,probe,calls:async()=>existsSync(log)?(await readFile(log,'utf8')).trim().split('\n').map(s=>JSON.parse(s)):[]};
}

const brief='كم يساوي ٧ في ٨؟';
const initial={brief,stage:'initial',authorized:true};
test('offline MCP connector freezes the real child reply, blocks replay and passes the recursion marker',{timeout:20000},async t=>{
  const {call,calls}=await harness(t);
  assert.match((await call({brief})).text,/session_id/);
  const exchange={...initial,stage:'exchange',claude_answer:'56'};
  assert.ok((await call({...exchange,codex_answer:'invented'})).failed);
  assert.ok((await call(exchange)).failed);
  assert.deepEqual(await calls(),[]);
  const result=await call(initial);
  assert.equal(result.failed,false,result.text);
  const first=JSON.parse(result.text);
  assert.equal(first.codex_answer,'first response');
  exchange.session_id=first.session_id;
  assert.ok((await call({...exchange,brief:'different'})).failed);
  assert.ok((await call({...exchange,codex_answer:'invented'})).failed);
  assert.deepEqual(await call(exchange),{text:'exchange completed',failed:false});
  assert.ok((await call(exchange)).failed);
  const log=await calls();
  assert.deepEqual(log.map(x=>x.data),[{brief},{brief,claude_answer:'56',codex_answer:'first response'}]);
  for(const {guard,args} of log){
    assert.equal(guard,'1');
    assert.ok(args.includes('read-only') && args.includes('--ignore-user-config') && args.includes('--ephemeral'));
    assert.ok(args.includes('web_search="disabled"') && args.includes('shell_tool'));
  }
  const failed=await call({...initial,brief:'unsupported'});
  assert.ok(failed.failed);
  assert.match(failed.text,/codex --version.*0\.173\.0/);
  assert.doesNotMatch(failed.text,/doctor|secret-placeholder/);
  assert.equal((await calls()).length,3);
});

test('a nested connector refuses the initial call before spawning the fake CLI',{timeout:12000},async t=>{
  const {call,calls}=await harness(t,{nested:true});
  const result=await call(initial);
  assert.ok(result.failed);
  assert.match(result.text,/Nested review blocked/);
  assert.deepEqual(await calls(),[]);
});

test('MCP cancellation stops the mock launcher and its ordinary child and frees the server',{timeout:20000},async t=>{
  const {call,write,ready,late,probe,calls}=await harness(t);
  write({id:101,method:'tools/call',params:{name:'consult_codex',arguments:{...initial,brief:'cancel'}}});
  for(let i=0;i<200&&!existsSync(ready);i++) await delay(25);
  assert.ok(existsSync(ready),'mock worker did not start');
  assert.match((await call(initial)).text,/already running/);
  write({method:'notifications/cancelled',params:{requestId:101}});
  // Wait for the server to release this call before probing the worker.
  // Host load can make Windows process-tree termination take over a second.
  let preview;
  for(let i=0;i<100;i++) {
    preview=await call({brief});
    if(!preview.failed) break;
    assert.match(preview.text,/already running/);
    await delay(50);
  }
  assert.match(preview.text,/No calls/);
  await writeFile(probe,'confirm');
  await delay(450);
  assert.equal(existsSync(late),false,'worker answered a probe sent after cancellation');
  if(process.platform==='win32') {
    const pid=Number(await readFile(ready,'utf8'));
    assert.ok(pid>0);
    assert.throws(()=>process.kill(pid,0),{code:'ESRCH'});
  }
  assert.equal((await calls()).length,1);
});

test('the fake reviewer inherits the guard and cannot start a second review',{timeout:20000},async t=>{
  const {call,calls}=await harness(t);
  const reply=await call({...initial,brief:'recurse'});
  assert.equal(reply.failed,false,reply.text);
  assert.match(JSON.parse(reply.text).codex_answer,/Nested review blocked/);
  assert.equal((await calls()).length,1);
});
