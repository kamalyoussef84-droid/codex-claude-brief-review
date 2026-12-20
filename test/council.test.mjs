import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {consult,tool,createCouncil} from '../plugins/claude-codex-review/council/consult.mjs';

const root=fileURLToPath(new URL('../plugins/claude-codex-review/',import.meta.url));
const brief='عندنا ٥٢ ضيف و٦ كراسي احتياطية. هل تكفي ٧ ترابيزات في ٨ كراسي؟';
const find=()=>['test-only'];

test('a preview and invalid requests never contact a reviewer',async()=>{
  let calls=0;
  const deps={find,send:()=>calls++};
  assert.match(await consult({brief},deps),/No calls/);
  for (const args of [{brief,stage:'initial'},{brief,stage:'exchange',authorized:true},
    {brief,stage:'initial',authorized:'true'}, {brief,stage:'other',authorized:true},
    {brief,stage:'initial',claude_answer:'Answer',authorized:true},
    {brief,stage:'initial',codex_answer:'Answer',authorized:true},
    {brief,stage:'initial',file:'private.pdf',authorized:true},
    {brief:'س'.repeat(16385),stage:'initial',authorized:true},
    {brief:'  ',stage:'initial',authorized:true}]) {
    await assert.rejects(consult(args,deps));
  }
  assert.equal(calls,0);
});

test('initial binds one exact brief and the actual reply to a single exchange',async()=>{
  const sent=[];
  const deps={find,send:async(prompt,{command})=>{
    assert.deepEqual(command,find());
    sent.push(JSON.parse(prompt.split('DATA (JSON)\n')[1]));
    return sent.length===1?'56 seats\n':'58 required';
  }};
  const args={brief,authorized:true};
  const exchange={...args,stage:'exchange',claude_answer:'We need 58.'};
  await assert.rejects(consult(exchange,deps),/active session/);
  const first=JSON.parse(await consult({...args,stage:'initial'},deps));
  assert.equal(first.codex_answer,'56 seats\n');
  assert.match(first.session_id,/^[\da-f-]{36}$/);
  const request={...exchange,session_id:first.session_id};
  for(const bad of [
    {...request,authorized:false},{...request,session_id:'unknown'},
    {...request,brief:brief+' '},{...request,codex_answer:first.codex_answer},
    {...request,codex_answer:'fabricated'}, {...request,stage:'initial'},
    {...request,claude_answer:''}, {...request,claude_answer:'س'.repeat(16385)}
  ]) await assert.rejects(consult(bad,deps));
  assert.equal(sent.length,1);
  const second=consult(request,deps);
  await assert.rejects(consult(request,deps),/active session/);
  assert.equal(await second,'58 required');
  await assert.rejects(consult(request,deps),/active session/);
  assert.deepEqual(sent,[{brief},{brief,claude_answer:'We need 58.',codex_answer:'56 seats\n'}]);
});

test('independent sessions cannot be swapped, revived after restart, expired or retried on failure',async()=>{
  let time=0,calls=0;
  const review=createCouncil({now:()=>time});
  const deps={find,send:async()=>{calls++;return 'first '+calls;}};
  const initial={stage:'initial',authorized:true,brief};
  const a=JSON.parse(await review(initial,deps));
  const b=JSON.parse(await review({...initial,brief:'Other'},deps));
  assert.notEqual(a.session_id,b.session_id);
  const exchange={stage:'exchange',authorized:true,brief,claude_answer:'A',session_id:a.session_id};
  await assert.rejects(createCouncil()(exchange,deps),/active session/);
  await assert.rejects(review({...exchange,session_id:b.session_id},deps),/active session/);
  assert.equal(calls,2);
  await assert.rejects(review(exchange,{find,send:async()=>{throw new Error('Cancelled');}}),/Cancelled/);
  await assert.rejects(review(exchange,deps),/active session/);
  time=600000;
  await assert.rejects(review({...exchange,session_id:b.session_id,brief:'Other'},deps),/active session/);
  assert.equal(calls,2);
});

test('byte limits agree with the schema for Arabic, ASCII and mixed UTF-8 text',async()=>{
  for(const text of ['س'.repeat(16383)+'1','🌱'.repeat(8191)+'ا1']){
    assert.equal(Buffer.byteLength(text),32767);
    assert.match(await consult({brief:text},{find}),/No calls/);
  }
  for(const text of ['س'.repeat(16384),'a'.repeat(32768),'🌱'.repeat(8191)+'اب']) {
    assert.equal(Buffer.byteLength(text),32768);
    assert.match(await consult({brief:text},{find}),/No calls/);
    await assert.rejects(consult({brief:text+'a'},{find}),/32,768 bytes/);
  }
  for(const key of ['brief','claude_answer']){
    const prop=tool.inputSchema.properties[key];
    assert.match(prop.description,/32 KiB/);
    assert.equal(prop.maxLength,undefined);
  }
  assert.equal(tool.inputSchema.properties.codex_answer,undefined);
  await assert.rejects(consult({brief:'\ud800'},{find}),/UTF-8/);
});

test('a cancelled first pass never mints a session',async()=>{
  const control=new AbortController();
  const send=async()=>{control.abort();return 'too late';};
  await assert.rejects(consult({brief,stage:'initial',authorized:true},{find,send,signal:control.signal}),/Interrupted/);
});

test('a failed consultation surfaces the error without retry or simulated advice',async()=>{
  let calls=0;
  const send=async()=>{calls++;throw new Error('Offline');};
  await assert.rejects(consult({brief,stage:'initial',authorized:true},{find,send}),/Offline/);
  assert.equal(calls,1);
});

test('Claude connector starts over stdio and exposes exactly one text tool',()=>{
  const config=JSON.parse(readFileSync(join(root,'.mcp.json'))).mcpServers;
  assert.deepEqual(Object.keys(config),['advisory-council']);
  const {command,args}=config['advisory-council'];
  assert.equal(command,'node');
  const requests=[
    {method:'initialize',id:1,params:{protocolVersion:'2025-06-18'}},
    {method:'notifications/initialized'},
    {method:'tools/list',id:2},
    {method:'tools/call',id:3,params:{name:'consult_codex',arguments:{brief}}},
    {method:'tools/call',id:4,params:{name:'foo',arguments:{brief}}}
  ];
  const child=spawnSync(process.execPath,args.map(a=>a.replace('${CLAUDE_PLUGIN_ROOT}',root)),{
    input:requests.map(x=>JSON.stringify({jsonrpc:'2.0',...x})+'\n').join(''),
    encoding:'utf8',timeout:10000,env:{...process.env,RELAY_CODEX_BIN:process.execPath,BRIEF_REVIEW_ACTIVE:''}
  });
  assert.equal(child.status,0,child.stderr);
  const answers=child.stdout.trim().split(/\r?\n/).map(s=>JSON.parse(s));
  assert.equal(answers.length,4);
  const response=id=>answers.find(o=>o.id===id);
  assert.equal(response(1).result.protocolVersion,'2025-06-18');
  assert.deepEqual(response(2).result.tools,[tool]);
  assert.match(response(3).result.content[0].text,/No calls/);
  assert.equal(response(4).error.code,-32602);
});


test('the upload ZIP contains one skill and its optional connector has no skills',()=>{
  const check=String.raw`
from io import BytesIO
from pathlib import Path
import json
import runpy
from tempfile import TemporaryDirectory
from zipfile import ZipFile

build = runpy.run_path('scripts/build-council.py')['build']
with TemporaryDirectory() as tmp:
    build(Path(tmp))
    with ZipFile(Path(tmp) / 'Claude-Codex-Council.zip') as outer:
        assert [p for p in outer.namelist() if p.endswith('SKILL.md')] == ['skills/joint-review/SKILL.md']
        assert [p for p in outer.namelist() if p.startswith('scripts/')] == ['scripts/engine/lib/cli.mjs']
        assert b'session_id' in outer.read('skills/joint-review/SKILL.md')
        assert all(p in outer.namelist() for p in ('Start-AR.html', '.mcp.json', 'README.md'))
        plugin = json.loads(outer.read('.claude-plugin/plugin.json'))
        assert plugin['version'] == json.loads(Path('package.json').read_text(encoding='utf-8'))['version']
        with ZipFile(BytesIO(outer.read('desktop/Codex-Connector.mcpb'))) as inner:
            extension = json.loads(inner.read('manifest.json'))
            assert extension['version'] == plugin['version']
            assert [t['name'] for t in extension['tools']] == ['consult_codex']
            assert not any(p.endswith('SKILL.md') for p in inner.namelist())
            assert extension['server']['entry_point'] in inner.namelist()
            for path in inner.namelist():
                if path != 'manifest.json':
                    assert outer.read(path) == inner.read(path)
`;
  const result=spawnSync(process.env.RELAY_PYTHON||'python',['-c',check],{
    cwd:fileURLToPath(new URL('../',import.meta.url)),encoding:'utf8',timeout:15000
  });
  assert.equal(result.status,0,result.stderr||String(result.error));
});

test('pending answers have bounded storage and exact, non-normalized brief matching',async()=>{
  const review=createCouncil();
  const deps={find,send:async()=> 'answer'};
  const first={stage:'initial',authorized:true,brief:'café'};
  const ids=[];
  for(let i=0;i<33;i++) ids.push(JSON.parse(await review(first,deps)).session_id);
  const request={...first,stage:'exchange',claude_answer:'opinion',session_id:ids[0]};
  await assert.rejects(review(request,deps),/active session/);
  request.session_id=ids[1];
  await assert.rejects(review({...request,brief:first.brief.normalize('NFD')},deps),/active session/);
  assert.equal(await review(request,deps),'answer');
});
