import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {consult,tool} from '../plugins/claude-codex-review/council/consult.mjs';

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

test('live stages send the same brief, then only the two initial opinions alongside it',async()=>{
  const sent=[];
  const deps={find,send:async(name,prompt,{command})=>{
    assert.equal(name,'codex');
    assert.deepEqual(command,find());
    sent.push(JSON.parse(prompt.split('DATA (JSON)\n')[1]));
    return sent.length===1?'56 seats':'58 required';
  }};
  const args={brief,authorized:true};
  const first=await consult({...args,stage:'initial'},deps);
  const pair={claude_answer:'We need 58.',codex_answer:first};
  const second=await consult({...args,...pair,stage:'exchange'},deps);
  assert.deepEqual(sent,[{brief},{brief,...pair}]);
  assert.equal(second,'58 required');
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
