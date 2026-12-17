import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { generalScore, sortPlans, filterPlans, validateDataset, specialistCriteria } from '../marketplace/js/assessment.js';

const data = JSON.parse(await readFile(new URL('../marketplace/data/marketplace.v1.json', import.meta.url), 'utf8'));
const csv = await readFile(new URL('../marketplace/data/design-reference-2026-12-17.csv', import.meta.url), 'utf8');

test('reference data validates and retains every CSV row', () => {
  assert.deepEqual(validateDataset(data), []);
  const rows = csv.trim().split(/\r?\n/).slice(1);
  assert.equal(data.plans.length, rows.length);
  for (const row of rows) {
    const [name, price, capacity, breadth, completion] = row.split(',');
    const plan = data.plans.find(p => p.name === name);
    assert.ok(plan, name);
    assert.equal(plan.price.amount, Number(price));
    assert.deepEqual(plan.scores, { capacity: Number(capacity), breadth: Number(breadth), completion: Number(completion) });
  }
});
test('weighted contributions are summed deterministically', () => {
  assert.equal(generalScore(data.plans.find(p => p.id === 'chatgpt-plus')), 8.5);
  assert.equal(generalScore({ scores: { capacity: 4, breadth: 3, completion: 3 } }), 10);
  assert.equal(generalScore({ scores: { capacity: null, breadth: 1, completion: 1 } }), null);
});
test('chart order is price then ascending score', () => {
  const sorted = sortPlans(data.plans);
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i-1], b = sorted[i];
    const order = { free: 0, trial: 1, legacy: 1, subscription: 2 };
    assert.ok(a.price.amount < b.price.amount || (a.price.amount === b.price.amount &&
      (order[a.accessType] < order[b.accessType] ||
      (order[a.accessType] === order[b.accessType] && generalScore(a) <= generalScore(b)))));
  }
});
test('filters distinguish free, trial, categories, budget and empty results', () => {
  const free = filterPlans(data.plans, data.providers, { budget: 0, access: 'free' });
  assert.ok(free.length > 0 && free.every(p => p.accessType === 'free' && p.price.amount === 0));
  assert.ok(!free.some(p => p.id === 'runway-free-trial'));
  assert.equal(filterPlans(data.plans, data.providers, { query: 'no-such-plan' }).length, 0);
  const music = filterPlans(data.plans, data.providers, { category: 'music', budget: 10 });
  assert.equal(music.length, 2);
  assert.ok(specialistCriteria.music.length);
});
test('invalid scores and duplicate identifiers are rejected', () => {
  const copy = structuredClone(data);
  copy.plans[0].scores.capacity = 5;
  copy.plans.push(copy.plans[0]);
  assert.ok(validateDataset(copy).length >= 2);
});
