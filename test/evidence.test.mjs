import test from 'node:test';
import assert from 'node:assert/strict';
import { checkList, checkEvidence, deliberate, discover, parseFindings, matrix, responseSchema } from '../lib/evidence.mjs';
import { imageRequest, argumentsFor } from '../lib/providers.mjs';
import { options } from '../lib/documents.mjs';
import { csvCell } from '../lib/matrix-report.mjs';

const pack={
  sources:[{id:'D1',name:'one.md',total:2}],
  pages:[{id:'D1P1',text:'Required edge gap:\r\n16 mm.',views:[]},{id:'D1P2',text:'',views:['D1P2F1']}],
  views:[{id:'D1P2F1',parent:'D1P2',rect:[10,20,80,30]}]
};
const quote={kind:'quote',view:'D1P1',quote:'Required edge gap: 16 mm.'};
const visual={kind:'visual',view:'D1P2F1',box:[0,0,100,100],description:'Marked dimension'};
const checks=checkList(['Gap is 16 mm.']);
const reply=(verdict,why='Source note',evidence=[quote])=>JSON.stringify({
  findings:[{id:'Q1',verdict,finding:why,evidence}]
});
const state=()=>({checks,pack,rounds:1,reviews:[],replies:[],rows:[],status:'running'});
const checkpoint=async()=>{};

test('quote matching is sensitive to page, case, punctuation, digits and units',()=>{
  const status=c=>checkEvidence({...quote,...c},pack).status;
  assert.equal(status({}),'MATCHED');
  for(const value of ['16 mm','16 MM.','16 cm.','14 mm.','REQUIRED edge gap: 16 mm.'])
    assert.equal(status({quote:value}),'UNMATCHED');
  for(const view of ['D1P2','D1P2F1','D1P1F9','D2P1'])assert.equal(status({view}),'UNMATCHED');
});

test('boxes are view-relative, bound to a real page and always need inspection',()=>{
  const result=checkEvidence(visual,pack);
  assert.equal(result.status,'VISUAL');
  assert.equal(result.page,'D1P2');
  for(const box of [[0,0,0,1],[-1,0,1,1],[0,1,100,100],[0,0,0.1,1],[1,1,1],null])
    assert.equal(checkEvidence({...visual,box},pack).status,'UNMATCHED');
  assert.equal(checkEvidence({...visual,view:'D1P1'},pack).status,'UNMATCHED');
});

test('fail closed on malformed, invented, duplicate or absent rows',()=>{
  for(const raw of ['[]','{}','{"findings":[]}',reply('PASS'),reply('SUPPORT').slice(0,-1),
    reply('SUPPORT').replace('Q1','Q9'),reply('SUPPORT','reason',[{...quote,kind:'url'}])])
    assert.throws(()=>parseFindings(raw,pack,checks));
  const row=JSON.parse(reply('SUPPORT')).findings[0];
  assert.throws(()=>parseFindings(JSON.stringify({findings:[row,row]}),pack,checkList(['A','B'])));
  assert.throws(()=>checkList(['same   words','same words']));
  assert.throws(()=>discover('{"claims":[]}'));
  assert.deepEqual(responseSchema([]).required,['claims']);
  assert.deepEqual(responseSchema(checks).properties.findings.items.properties.id.enum,['Q1']);
});

test('agreement and evidence quality are independent, including incomplete pairs',()=>{
  const s=state();
  const review=(reviewer,v,evidence)=>({reviewer,pass:0,findings:parseFindings(reply(v,'Check',evidence),pack,checks)});
  s.reviews.push(review('claude','SUPPORT',[quote]));
  assert.equal(matrix(s,0)[0].position,'Incomplete');
  for(const [verdict,evidence,position,trace] of [
    ['SUPPORT',[],'Agree for','Missing or unmatched'],
    ['SUPPORT',[{...quote,quote:'Wrong quote'}],'Agree for','Missing or unmatched'],
    ['UNCLEAR',[quote],'Open','Matched text'],
    ['CONTRADICT',[visual],'Disagree','Inspect image']
  ]){
    s.reviews[1]=review('codex',verdict,evidence);
    const row=matrix(s,0)[0];
    assert.equal(row.position,position);
    assert.equal(row.trace,trace);
  }
});

test('peer review freezes both previous answers without leaking a current reply', async()=>{
  const s=state(), prompts=[];
  await deliberate(s,async(name,prompt,stage,pass)=>{
    prompts.push(prompt);
    return reply(pass===0 && name==='claude'?'SUPPORT':'CONTRADICT',name+'-answer-'+pass);
  },checkpoint);
  assert.equal(prompts[0],prompts[1]);
  assert.doesNotMatch(prompts[1],/codex-answer/);
  for(const prompt of prompts.slice(2)){
    assert.match(prompt,/claude-answer-0/);
    assert.match(prompt,/codex-answer-0/);
    assert.doesNotMatch(prompt,/answer-1/);
  }
  assert.equal(matrix(s,0)[0].position,'Disagree');
  assert.equal(s.rows[0].position,'Agree against');
  assert.deepEqual(s.rows[0].changed,['claude']);
});

test('automatic discovery freezes a shared deduplicated checklist before verdicts',async()=>{
  const s={...state(),checks:[],rounds:0};
  const calls=[];
  await deliberate(s,async(name,prompt,stage)=>{
    calls.push({stage,prompt});
    if(stage==='discover')return JSON.stringify({claims:['Shared',name+' specific']});
    const findings=s.checks.map(({id})=>({id,verdict:'UNCLEAR',finding:'Missing evidence',evidence:[]}));
    return JSON.stringify({findings});
  },checkpoint);
  assert.deepEqual(calls.map(x=>x.stage),['discover','discover','review','review']);
  assert.equal(calls[0].prompt,calls[1].prompt);
  assert.equal(calls[2].prompt,calls[3].prompt);
  assert.deepEqual(s.checks.map(c=>c.claim),['Shared','codex specific','claude specific']);
  assert.equal(s.rows.length,3);
});

test('malformed second reply retains raw text and the first review, with no extra calls', async()=>{
  const s=state();
  await assert.rejects(deliberate(s,async name=>name==='codex'?reply('SUPPORT'):'broken',checkpoint),/Invalid reviewer/);
  assert.equal(s.replies[1].raw,'broken');
  assert.equal(s.reviews.length,1);
  assert.equal(s.rows[0].position,'Incomplete');
});

test('image transport keeps view order and prompts out of shell arguments',()=>{
  const images=[{id:'D1P1',path:'a b.png',data:'YQ=='},{id:'D1P2F1',path:'c.png',data:'Yw=='}];
  const x=imageRequest('codex',argumentsFor('codex','out'),'secret',images);
  assert.deepEqual(x.args.slice(-5),['--image','a b.png','--image','c.png','-']);
  const y=imageRequest('claude',argumentsFor('claude'),'secret',images);
  assert.ok(y.args.includes('--input-format'));
  assert.ok(!y.args.includes('secret'));
  assert.deepEqual(JSON.parse(y.input).message.content.map(e=>e.text??e.source.data),
    ['secret','View D1P1','YQ==','View D1P2F1','Yw==']);
});

test('selection rejects invalid references and CSV guards formula prefixes',()=>{
  assert.throws(()=>options(['a.pdf'],{pages:['2:1']}));
  assert.throws(()=>options(['a.pdf'],{pages:['1:1','1:2']}));
  assert.throws(()=>options(['a.pdf'],{focus:['D1P1:-1,1,2,3']}));
  for(const value of ['=1+1',' +A2','@mistake','\tword','-24','＠cmd'])
    assert.equal(csvCell(value).slice(0,2),'"'+"'");
  assert.equal(csvCell('text "1"'),'\"text \"\"1\"\"\"');
});
