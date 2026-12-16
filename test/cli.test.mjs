import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../relay.mjs',import.meta.url));
function setup(t) {
  const dir=mkdtempSync(join(tmpdir(),'relay tests '));
  t.after(()=>{
    assert.ok(dir.startsWith(join(tmpdir(),'relay tests ')));
    rmSync(dir,{recursive:true,force:true});
  });
  const exec = (...args)=>spawnSync(process.execPath,[cli,...args,'--out',join(dir,'results')],{
    cwd:dir, encoding:'utf8', timeout:10000, env:{...process.env, PATH:'', RELAY_CLAUDE_BIN:'invalid', RELAY_CODEX_BIN:'invalid'}
  });
  return {dir, exec};
}

test('demo runs offline from another directory with no CLI installed', t=>{
  const {dir,exec}=setup(t);
  for(let i=0;i<2;i++) {
    const r=exec('demo');
    assert.equal(r.status,0,r.stderr);
  }
  const folders=readdirSync(join(dir,'results'));
  assert.equal(folders.length,2);
  const folder=join(dir,'results',folders[0]);
  const data=JSON.parse(readFileSync(join(folder,'review.json'),'utf8'));
  assert.equal(data.status,'complete');
  assert.equal(data.entries.length,4);
  assert.match(readFileSync(join(folder,'review.html'),'utf8'),/scripted replies/);
  assert.match(readFileSync(join(folder,'review.md'),'utf8'),/175 badges/);
});

test('default preview creates no reports and does not echo the brief', t=>{
  const {dir,exec}=setup(t);
  writeFileSync(join(dir,'a b.md'),'sample private content');
  const r=exec('discuss','a b.md','--rounds','3');
  assert.equal(r.status,0);
  assert.match(r.stdout,/8 call/);
  assert.doesNotMatch(r.stdout,/sample private/);
  assert.deepEqual(readdirSync(dir),['a b.md']);
});

test('invalid input, unsupported options and excessive rounds are rejected',t=>{
  const {dir,exec}=setup(t);
  writeFileSync(join(dir,'huge.txt'),'a'.repeat(32769));
  writeFileSync(join(dir,'empty.txt'),' ');
  writeFileSync(join(dir,'binary.txt'),Buffer.from([255]));
  for(const args of [['demo','--live'],['ask','other','a.md'],['discuss','.env'],['discuss','huge.txt'],
    ['discuss','empty.txt'],['discuss','binary.txt'],['discuss','huge.txt','--rounds','4'],['discuss','huge.txt','--bogus']]) {
    assert.equal(exec(...args).status,1);
  }
  assert.match(exec('discuss','huge.txt','--rounds','4').stderr,/Rounds/);
});
