import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { prepare, options } from '../lib/documents.mjs';
import { publish } from '../lib/matrix-report.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const sample=name=>join(root,'examples','stand',name);
const python=process.env.RELAY_PYTHON||(process.platform==='win32'?'python':'python3');
const ready=spawnSync(python,['-I','-c','import PIL, pypdfium2']).status===0;
const needsPython={skip:!ready&&!process.env.CI?'Install requirements.txt to run renderer tests':false};
async function setup(t){
  const dir=await mkdtemp(join(tmpdir(),'brief docs '));
  t.after(async()=>{
    assert.ok(dir.startsWith(join(tmpdir(),'brief docs ')));
    await rm(dir,{recursive:true,force:true});
  });
  return dir;
}
const read=(dir,file)=>readFile(join(dir,file),'utf8');
function run(dir,...args){
  return spawnSync(process.execPath,[join(root,'relay.mjs'),...args,'--out',dir],{
    cwd:dir,encoding:'utf8',timeout:30000,env:{...process.env,RELAY_CODEX_BIN:'invalid',RELAY_CLAUDE_BIN:'invalid'}
  });
}

test('reports escape HTML, hash the script, and keep reply logs out of the page',async t=>{
  const dir=await setup(t);
  const hostile='</script><img src="https://invalid.example" onerror=alert(1)>';
  const state={status:'preview',mode:'review',planned:4,replies:[{raw:'PRIVATE-REPLY'}],
    pack:{sources:[{id:'D1',name:hostile,total:1}],pages:[{id:'D1P1',page:1,file:'D1',text:hostile,views:[]}],views:[]},
    checks:[],reviews:[],rows:[]};
  await publish(dir,state,[]);
  const html=await read(dir,'review.html');
  assert.doesNotMatch(html,/<img src=|PRIVATE-REPLY/);
  assert.match(html,/default-src 'none'/);
  assert.equal(html.match(/<script>/g).length,1);
  const script=html.match(/<script>([\s\S]+?)<\/script>/)[1];
  assert.ok(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')));
  assert.doesNotMatch(await read(dir,'review.md'),/<img src=/);
  assert.match(await read(dir,'review.json'),/PRIVATE-REPLY/);
});

test('showcase runs without provider executables and shows both rounds with a scan',needsPython,async t=>{
  const dir=await setup(t);
  const result=run(dir,'showcase');
  assert.equal(result.status,0,result.stderr);
  const folder=join(dir,(await readdir(dir))[0]);
  const state=JSON.parse(await read(folder,'review.json'));
  assert.equal(state.status,'complete');
  assert.equal(state.pack.pages[1].visualOnly,true);
  assert.equal(state.pack.views.length,3);
  assert.deepEqual(state.rows.map(r=>r.position),['Agree for','Agree against','Agree for','Open']);
  assert.equal(state.rows[1].trace,'Inspect image');
  assert.deepEqual(state.rows[1].changed,['codex']);
  assert.equal(state.rows[2].trace,'Matched text');
  for(const v of state.pack.views){
    const bytes=await readFile(join(folder,v.id+'.png'));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),v.sha256);
    assert.ok((await read(folder,'review.html')).includes(bytes.toString('base64')));
  }
  assert.match(await read(folder,'review.md'),/Disagree/);
  assert.match(await read(folder,'review.csv'),/Agree against/);
  assert.ok(!JSON.stringify(state).includes(sample('brief.pdf')));
});

test('vector drawing, overlapping views and a raster image render in the same packet',needsPython,async t=>{
  const dir=await setup(t);
  const files=[sample('drawing.pdf'),sample('drawing.png')];
  const {pack,images}=await prepare(dir,options(files,{tiles:true,pages:['1:1'],focus:['D2P1:60,45,29,16']}));
  assert.match(pack.pages[0].text,/EDGE GAP/);
  assert.equal(pack.pages[1].visualOnly,true);
  assert.equal(images.length,11);
  assert.equal(images.at(-1).id,'D2P1F1');
  assert.deepEqual(images[4].rect,[46,46,54,54]);
  assert.deepEqual(images.at(-1).rect,[60,45,29,16]);
  assert.ok(images.at(-1).width>images.at(-1).height);
});

test('page ranges retain physical page IDs and exclude unselected content',needsPython,async t=>{
  const dir=await setup(t);
  const bundle=join(dir,'packet.pdf');
  const result=spawnSync(python,['-I','-c',[
    'import sys, pypdfium2 as pdf',
    'doc=pdf.PdfDocument.new()',
    'for path in sys.argv[2:]:',
    '    src=pdf.PdfDocument(path)',
    '    doc.import_pages(src)',
    '    src.close()',
    'doc.save(sys.argv[1])',
    'doc.close()'
  ].join('\n'),bundle,sample('brief.pdf'),sample('scan.pdf'),sample('drawing.pdf')],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const {pack}=await prepare(dir,options([bundle],{pages:['1:2-3'],focus:['D1P2:60,45,29,16']}));
  assert.deepEqual(pack.pages.map(p=>p.id),['D1P2','D1P3']);
  assert.equal(pack.sources[0].total,3);
  assert.deepEqual(pack.pages[0].views,['D1P2','D1P2F1']);
  assert.doesNotMatch(JSON.stringify(pack),/Production budget/);
});

test('dry runs send nothing, including when both CLIs are missing',needsPython,async t=>{
  const dir=await setup(t);
  const result=run(dir,'review',join(root,'examples','operations','terms.md'));
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/6 live calls planned/);
  const folder=join(dir,(await readdir(dir))[0]);
  const state=JSON.parse(await read(folder,'review.json'));
  assert.equal(state.status,'preview');
  assert.equal(state.replies.length,0);
  assert.equal(state.pack.views.length,0);
  assert.match(state.pack.pages[0].text,/Fulfilment/);
});

test('bad page selections, invalid focus, duplicates and bad inputs stop locally',needsPython,async t=>{
  const dir=await setup(t);
  const one=sample('brief.pdf');
  const check=(files,config,pattern)=>assert.rejects(prepare(dir,options(files,config)),pattern);
  await check([one],{pages:['1:2']},/out of range/);
  await check([one],{pages:['1:1,1']},/Repeated page/);
  await check([one],{focus:['D1P2:0,0,90,90']},/selected visual/);
  await check([one],{focus:['D1P1:45,0,90,90']},/Invalid focus/);
  await check([one,one],{},/Repeated file/);
  const file=join(dir,'bad.pdf');
  await writeFile(file,'invalid');
  await check([file],{},/Cannot decode/);
  const huge=join(dir,'long.txt');
  await writeFile(huge,'a'.repeat(60001));
  await check([huge],{},/60,000/);
});

test('a failed live launch retains the selected packet and marks the run incomplete',needsPython,async t=>{
  const dir=await setup(t);
  const result=run(dir,'review',sample('brief.pdf'),'--checks',sample('checks.txt'),'--live');
  assert.equal(result.status,1);
  assert.match(result.stderr,/Partial results/);
  const folder=join(dir,(await readdir(dir))[0]);
  const state=JSON.parse(await read(folder,'review.json'));
  assert.equal(state.status,'incomplete');
  assert.equal(state.rows.length,4);
  assert.equal(state.replies.length,0);
  assert.ok(state.rows.every(r=>r.position==='Incomplete'));
});
