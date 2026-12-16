import test from 'node:test';
import assert from 'node:assert/strict';
import { argumentsFor, invoke, locate } from '../lib/providers.mjs';

const stub = source => [process.execPath, '--input-type=module', '-e', source, '--'];

test('both adapters use input pipes, distinct final response channels and restricted options', async () => {
  const prompt = 'One "quoted" message & another\nwith spaces and $variables';
  const command = stub(`
    import fs from 'node:fs';
    const input=fs.readFileSync(0,'utf8');
    const args=process.argv.slice(1);
    if (args.includes(input)) process.exit(7);
    if (args.includes('exec')) {
      fs.writeFileSync(args[args.indexOf('-o')+1],input);
      console.log('Unrelated event');
    } else {
      if (args[args.indexOf('--tools')+1]!=='') process.exit(8);
      console.log(JSON.stringify({subtype:'success',result:input}));
    }`);
  for(const provider of ['codex','claude'])
    assert.equal(await invoke(provider, prompt, {command}), prompt);
  const cx = argumentsFor('codex','out');
  assert.equal(cx[cx.indexOf('--sandbox') + 1], 'read-only');
  assert.ok(cx.includes('--ephemeral') && cx.includes('--ignore-user-config'));
  assert.ok(cx.includes('web_search="disabled"'));
  assert.equal(cx.at(-1), '-');
  const cc = argumentsFor('claude');
  assert.ok(cc.includes('--strict-mcp-config') && cc.includes('--no-session-persistence'));
  assert.equal(cc[cc.indexOf('--tools') + 1], '');
});

test('failures do not include raw service output', async () => {
  const cases = [
    ['claude', 'console.log("invalid json")', /invalid JSON/],
    ['claude', 'console.log(JSON.stringify({is_error:true,result:"quota private-token"}))', /Usage limit/],
    ['codex', 'console.log("unrelated message")', /no final message/],
    ['codex', 'console.error("not logged in private-token");process.exitCode=1', /Authentication/],
    ['claude', 'console.log(JSON.stringify({subtype:"success",result:"x".repeat(25000)}))', /24 KiB/]
  ];
  for(const [provider, script, pattern] of cases) {
    await assert.rejects(invoke(provider, 'input', {command:stub(script)}), err => {
      assert.doesNotMatch(err.message, /private-token/);
      return pattern.test(err.message);
    });
  }
});

test('timeouts and cancellation stop a call', async () => {
  const command = stub('setTimeout(()=>{},10000)');
  await assert.rejects(invoke('claude','a',{command,timeoutMs:120}), /timed out/);
  await assert.rejects(invoke('codex','a',{command,signal:AbortSignal.abort()}), /Interrupted/);
});

test('explicit CLI locations must be absolute and unknown reviewers fail closed', () => {
  assert.throws(() => locate('codex',{RELAY_CODEX_BIN:'./maybe'}), /absolute/);
  assert.throws(() => locate('bash'), /Unknown/);
  assert.throws(() => locate('claude', {PATH:''}), /not found/);
  assert.deepEqual(locate('codex',{RELAY_CODEX_BIN:process.execPath}), [process.execPath]);
});
