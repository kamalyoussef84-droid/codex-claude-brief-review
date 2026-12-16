import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const name='claude-codex-review';
const source=join(root,'skills',name);
const engine=join(source,'scripts','engine');
const text=path=>readFile(path,'utf8');

async function isolated(t){
  const temp=await mkdtemp(join(tmpdir(),'review skill '));
  t.after(()=>rm(temp,{recursive:true,force:true}));
  const installed=join(temp,'local copy',name);
  await cp(source,installed,{recursive:true});
  const run=(...args)=>spawnSync(process.execPath,[join(installed,'scripts','run.mjs'),...args],{
    cwd:temp, timeout:30000, encoding:'utf8',
    env:{...process.env,RELAY_CLAUDE_BIN:'disabled',RELAY_CODEX_BIN:'disabled',BRIEF_REVIEW_ACTIVE:''}
  });
  return {temp,run};
}

test('the installable skill matches the application and contains portable files only',async()=>{
  const files=['relay.mjs','requirements.txt','examples/badges.md',
    ...['brief.pdf','scan.pdf','checks.txt','responses.json'].map(x=>'examples/stand/'+x),
    ...(await readdir(join(root,'lib'))).filter(f=>/\.(css|mjs|py)$/.test(f)).map(x=>'lib/'+x)];
  for(const path of files)assert.deepEqual(await readFile(join(engine,path)),await readFile(join(root,path)),path);
  assert.equal((await text(join(source,'SKILL.md'))).split(/\r?\n/)[1],'name: '+name);
  assert.ok((await text(join(source,'agents','openai.yaml'))).includes('$'+name));
  const paths=(await readdir(source,{recursive:true,withFileTypes:true})).filter(e=>e.isFile())
    .map(e=>e.name).filter(n=>!n.endsWith('.pyc'));
  assert.deepEqual(paths.sort(),['SKILL.md','openai.yaml','run.mjs',...files.map(f=>f.split('/').at(-1))].sort());
});

test('isolated skill previews either peer and writes scripted results in the caller project',async t=>{
  const {temp,run}=await isolated(t);
  const brief=join(root,'examples','badges.md');
  for(const peer of ['codex','claude']){
    const preview=run('ask',peer,brief);
    assert.equal(preview.status,0,preview.stderr);
    assert.match(preview.stdout,/Preview only/);
    assert.match(preview.stdout,/1 call/);
  }
  assert.deepEqual(await readdir(temp),['local copy']);
  const demo=run('demo');
  assert.equal(demo.status,0,demo.stderr);
  const folder=join(temp,'.brief-review');
  assert.equal((await text(join(folder,'.gitignore'))).trim(),'*');
  const records=(await readdir(folder)).filter(p=>p.startsWith('demo-'));
  assert.equal(records.length,1);
  const data=JSON.parse(await text(join(folder,records[0],'review.json')));
  assert.equal(data.status,'complete');
  assert.equal(data.entries.length,4);
});

const python=process.env.RELAY_PYTHON||(process.platform==='win32'?'python':'python3');
const available=spawnSync(python,['-I','-c','import PIL,pypdfium2']).status===0;
test('drawing demo works from a copied skill without a checkout or live providers',{
  skip:!available&&!process.env.CI?'Install the renderer to test the drawing demo':false
},async t=>{
  const {temp,run}=await isolated(t);
  const demo=run('showcase','--out','custom folder');
  assert.equal(demo.status,0,demo.stderr);
  const folder=join(temp,'custom folder');
  const [entry]=await readdir(folder);
  const report=JSON.parse(await text(join(folder,entry,'review.json')));
  assert.equal(report.status,'complete');
  assert.equal(report.pack.pages[1].visualOnly,true);
  assert.equal(report.rows[1].position,'Agree against');
  assert.equal(report.rows[1].trace,'Inspect image');
  assert.equal(report.rows[3].position,'Open');
  assert.ok((await text(join(folder,entry,'review.csv'))).includes('Inspect image'));
});
