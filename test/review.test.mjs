import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReply, review } from '../lib/review.mjs';
import { html, markdown } from '../lib/report.mjs';

const base = () => ({ version: 1, mode: 'discuss', brief: 'One short brief', rounds: 2, expected: 6, entries: [], status: 'paused' });

test('opening reviews are blind and each later pass sees the frozen previous pair', async () => {
  const state = base();
  const calls = [];
  await review(state, async (name, prompt, pass) => {
    const data = JSON.parse(prompt.split('DATA (JSON)\n')[1]);
    calls.push([pass, name]);
    assert.equal(data.brief, state.brief);
    if (!pass) assert.deepEqual(Object.keys(data), ['brief']);
    else {
      const peer = name === 'codex' ? 'claude' : 'codex';
      assert.equal(data.yourPreviousAnswer.text, name + (pass - 1));
      assert.equal(data.otherReview.text, peer + (pass - 1));
      assert.equal(data.otherReview.verdict, 'REVISE');
    }
    return '[REVISE]\n' + name + pass;
  });
  assert.equal(calls.length, 6);
  assert.equal(state.entries.length, 6);
  assert.equal(state.status, 'complete');
});

test('ask is exactly one call to the specified reviewer', async () => {
  for (const target of ['claude', 'codex']) {
    const state = { ...base(), mode: 'ask', target, rounds: 0, expected: 1 };
    await review(state, async name => {
      assert.equal(name, target);
      return '[OPEN]\nNeed a measurement.';
    });
    assert.equal(state.entries.length, 1);
    assert.equal(state.entries[0].verdict, 'OPEN');
  }
});

test('losing a provider cannot silently create agreement', async () => {
  const state = base();
  let saved;
  await assert.rejects(review(state, async name => {
    if (name === 'claude') throw new Error('Offline');
    return '[ACCEPT]\nCorrect.';
  }, async snapshot => { saved = structuredClone(snapshot); }), /Offline/);
  assert.equal(saved.entries.length, 1);
  assert.notEqual(saved.status, 'complete');
});

test('unknown and missing verdicts are never interpreted as approval', () => {
  for (const raw of ['Agreed', '[ACCEPT]', '[ACCEPT] yes', '[MAYBE]\nI disagree'])
    assert.deepEqual(parseReply(raw), { verdict: 'UNPARSED', text: raw });
  assert.equal(parseReply('[OPEN]\r\nQuestion').verdict, 'OPEN');
  assert.throws(() => parseReply('  '), /no answer/);
});

test('reports render attacker-controlled text as inert text', async () => {
  const payload = '<script>alert(1)</script>\n' + String.fromCharCode(96).repeat(6) + '\n![img](https://example.invalid)';
  const state = { ...base(), brief: payload, rounds: 0, expected: 2 };
  await review(state, async () => '[OPEN]\n' + payload);
  const page = html(state);
  assert.doesNotMatch(page, /<script|<img|<iframe/i);
  assert.match(page, /&lt;script&gt;/);
  assert.match(page, /default-src 'none'/);
  assert.ok(markdown(state).includes(String.fromCharCode(96).repeat(7) + 'text'));
});
