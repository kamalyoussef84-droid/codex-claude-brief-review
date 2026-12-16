// A small independent check of the sample brief. No model or network needed.
import assert from 'node:assert/strict';

const people = 86 + 64 - 12 + 6;
const required = count => count + Math.ceil(count / 20);
const packs = Math.ceil(required(people) / 25);
const purchase = packs * 25;
const result = {
  people,
  requiredSpares: required(people) - people,
  requiredBadges: required(people),
  packs,
  purchase,
  unusedAfterIssue: purchase - people,
  extraBeyondSpares: purchase - required(people)
};
assert.deepEqual(Object.values(result), [144, 8, 152, 7, 175, 31, 23]);
assert.equal(required(142), 150);
assert.equal(required(143), 151);
console.table(result);
