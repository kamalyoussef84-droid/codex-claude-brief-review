import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {review} from '../lib/review.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(join(root,path),'utf8');
const entry=JSON.parse(read('.agents/plugins/marketplace.json')).plugins[0];
const plugin=entry.source.path;
const manifest=JSON.parse(read(join(plugin,'.codex-plugin/plugin.json')));

test('both marketplaces install one council and its supporting files',()=>{
  const claude=JSON.parse(read('.claude-plugin/marketplace.json'));
  assert.equal(claude.plugins.length,1);
  const source=claude.plugins[0];
  assert.equal(source.source,plugin);
  const config=JSON.parse(read(join(plugin,'.claude-plugin/plugin.json')));
  assert.equal(config.version,manifest.version);
  assert.equal(config.name,source.name);
  assert.equal(entry.name,manifest.name);
  assert.equal(manifest.version,JSON.parse(read('package.json')).version);
  const skills=join(plugin,manifest.skills);
  assert.deepEqual(readdirSync(join(root,skills)), ['joint-review']);
  const files=readdirSync(join(root,plugin),{recursive:true}).map(path=>path.replaceAll('\\','/'));
  assert.deepEqual(files.filter(p=>p.endsWith('SKILL.md') || /^commands\//.test(p)), ['skills/joint-review/SKILL.md']);
  assert.equal(read(join(skills,'joint-review/SKILL.md')).split(/\r?\n/)[1],'name: joint-review');
  assert.ok(read(join(skills,'joint-review/agents/openai.yaml')).includes('$joint-review'));
  assert.ok(read(join(plugin,'GUIDE.md')).includes('--live'));
  const cmd='/'+config.name+':joint-review';
  for(const page of ['README.md','docs/choose.html'])assert.ok(read(page).includes(cmd));
  for(const key of ['logo','composerIcon'])assert.ok(read(join(plugin,manifest.interface[key])).includes('<svg'));
  const icon=readFileSync(join(root,plugin,'.claude-plugin/icon.png'));
  assert.equal(icon.readUInt32BE(16),icon.readUInt32BE(20));
  assert.ok(icon.readUInt32BE(16)>=512 && icon.length<2e6);
});

test('the plugin ships the same portable engine as the standalone skill',()=>{
  const base=join(root,'skills',entry.name,'scripts');
  for(const f of readdirSync(base,{recursive:true,withFileTypes:true})){
    if(!f.isFile()||/\.pyc$|runtime\.local\.json/.test(f.name))continue;
    const path=join(f.parentPath,f.name);
    assert.deepEqual(readFileSync(path),readFileSync(join(root,plugin,'scripts',path.slice(base.length+1))));
  }
});

test('new styles stay in preview by default and never expand a single-peer request',()=>{
  const run=(...args)=>spawnSync(process.execPath,[join(root,plugin,'scripts/run.mjs'),...args],{cwd:root,encoding:'utf8',timeout:12000});
  for(const style of ['debate','brainstorm']){
    const r=run('discuss','examples/badges.md','--style',style);
    assert.equal(r.status,0,r.stderr);
    assert.match(r.stdout,/4 call\(s\)/);
    assert.match(r.stdout,/Preview only/);
    assert.notEqual(run('ask','claude','examples/badges.md','--style',style).status,0);
  }
  assert.notEqual(run('discuss','examples/badges.md','--style','unknown').status,0);
});

test('debate and brainstorming have distinct goals and exchange the first pair',async()=>{
  const goals=new Set();
  for(const style of ['debate','brainstorm']){
    const state={style,mode:'discuss',rounds:1,brief:'Plan a meetup',entries:[]};
    await review(state, async(name,prompt,pass)=>{
      const [task,data]=prompt.split('DATA (JSON)\n');
      const evidence=JSON.parse(data);
      if(!pass){goals.add(task);assert.equal(evidence.otherReview,undefined);}
      else assert.equal(evidence.otherReview.text,name==='claude'?'codex':'claude');
      return '[OPEN]\n'+name;
    });
    assert.equal(state.entries.length,4);
  }
  assert.equal(goals.size,2);
});

test('the former picker copies one council question without calling a provider',async()=>{
  const html=read('docs/choose.html');
  const question=html.match(/<p id="question">([^<]+)<\/p>/)[1];
  const controls={'#question':{textContent:question},'#copy':{},'#status':{}};
  let copied;
  runInNewContext(html.split('<script>')[1].split('</script>')[0],{
    document:{querySelector:key=>controls[key]},
    navigator:{clipboard:{writeText:async value=>{copied=value;}}}
  });
  assert.equal(copied,undefined);
  await controls['#copy'].onclick();
  assert.equal(copied,question);
  assert.match(copied,/Claude and Codex/);
});
