import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEVEL_ONE, SHOP } from './catalog';
import { foundationTotal, learn, monthsToGoal, nextItem, outfitUnlocked, swipeKind } from './logic';

test('foundation total uses his top prices for pieces he does not own', () => {
  const tops = Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 10]));
  assert.equal(foundationTotal(tops, {}), 90);
  assert.equal(foundationTotal(tops, { 'white-tee': 'photo' }), 80);
});

test('months to goal counts what he has saved', () => {
  assert.equal(monthsToGoal(600, 100, 0), 6);
  assert.equal(monthsToGoal(600, 100, 150), 5);
  assert.equal(monthsToGoal(600, 0, 0), null);
  assert.equal(monthsToGoal(600, 50, 600), 0);
});

test('outfit builder unlocks at a top, a bottom and shoes', () => {
  assert.equal(outfitUnlocked({ 'white-tee': 1, chinos: 1 }), false);
  assert.equal(outfitUnlocked({ 'white-tee': 1, chinos: 1, 'white-sneakers': 1 }), true);
});

test('four swipes', () => {
  assert.equal(swipeKind(100, true), 'wish');
  assert.equal(swipeKind(100, false), 'saved');
  assert.equal(swipeKind(-100, true), 'pricey');
  assert.equal(swipeKind(-100, false), 'nope');
});

test('too pricey brings the same piece about 15% cheaper', () => {
  const tops = Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 1000]));
  const first = SHOP.find((s) => s.name === 'Raw selvedge jeans')!;
  const next = nextItem({ seen: new Set([first.id]), owned: {}, topPrices: tops, taste: { colour: {}, style: {} }, last: { item: first, kind: 'pricey' } });
  assert.equal(next?.pieceId, 'dark-jeans');
  assert.ok(next!.price <= first.price * 0.85);
});

test('nothing over his top price unless out of budget is on', () => {
  const tops = Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 1]));
  assert.equal(nextItem({ seen: new Set(), owned: {}, topPrices: tops, taste: { colour: {}, style: {} } }), null);
});

test('taste moves toward liked colours', () => {
  const item = SHOP[0];
  const t = learn({ colour: {}, style: {} }, item, 'wish');
  assert.equal(t.colour[item.colour], 2);
});
