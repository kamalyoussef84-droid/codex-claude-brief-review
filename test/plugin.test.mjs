import test from 'node:test';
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
const choices=JSON.parse(read(join(plugin,'menu.json')));

test('marketplace, picker and bundled skills describe the same eight actions',()=>{
  assert.equal(entry.name,manifest.name);
  assert.equal(manifest.version,JSON.parse(read('package.json')).version);
  const skills=join(plugin,manifest.skills);
  assert.equal(choices.length,8);
  assert.deepEqual(readdirSync(join(root,skills)).sort(), choices.map(c=>c.name).sort());
  const html=read('docs/choose.html');
  assert.deepEqual(JSON.parse(html.split('const choices=')[1].split('const icons=')[0]),choices);
  for(const {name,title} of choices){
    const dir=join(skills,name);
    assert.equal(read(join(dir,'SKILL.md')).split(/\r?\n/)[1],'name: '+name);
    const ui=read(join(dir,'agents/openai.yaml'));
    assert.ok(ui.includes('"'+title+'"') && ui.includes('$'+name));
    assert.ok(read(join(dir,'../../GUIDE.md')).includes('--live'));
  }
  for(const key of ['logo','composerIcon'])assert.ok(read(join(plugin,manifest.interface[key])).includes('<svg'));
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

test('Claude Code discovers all eight skills from the same marketplace source as Codex',()=>{
  const market=JSON.parse(read('.claude-plugin/marketplace.json'));
  assert.equal(market.plugins.length,1);
  const source=market.plugins[0];
  assert.equal(source.source,plugin);
  const config=JSON.parse(read(join(plugin,'.claude-plugin/plugin.json')));
  assert.equal(config.version,manifest.version);
  assert.equal(config.name,source.name);
  const icon=readFileSync(join(root,plugin,'.claude-plugin/icon.png'));
  assert.equal(icon.readUInt32BE(16),icon.readUInt32BE(20));
  assert.ok(icon.readUInt32BE(16)>=512 && icon.length<2e6);
  const picker=read('docs/choose.html');
  assert.ok(picker.includes('/'+config.name+':'));
  for(const choice of choices){
    assert.ok(read('README.md').includes('/'+config.name+':'+choice.name));
    assert.ok(read(join(plugin,'skills',choice.name,'SKILL.md')).includes('${CLAUDE_PLUGIN_ROOT}/GUIDE.md'));
  }
});
