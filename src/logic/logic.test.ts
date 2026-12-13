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

test('tint fills colour variables and turns classes into attributes', async () => {
  const { tint } = await import('./tint');
  const xml = '<svg><style>.ink{fill:var(--ink,#1A1A1A)} .line{stroke:var(--line,#000);stroke-width:4}</style><!-- c --><circle class="ink" r="2"/><path class="line" d="M0 0"/><circle fill="var(--accent,#C9A86A)"/></svg>';
  const out = tint(xml, { ink: '#7a4b3a' });
  assert.ok(out.includes('<circle fill="#7a4b3a" r="2"/>'));
  assert.ok(out.includes('stroke="#000" stroke-width="4"'));
  assert.ok(out.includes('fill="#C9A86A"'));
  assert.ok(!out.includes('<style>') && !out.includes('class=') && !out.includes('var(') && !out.includes('<!--'));
});

test('tint gives traced files a viewBox and drops the header', async () => {
  const { tint, svgVars } = await import('./tint');
  const xml = '<?xml version="1.0"?>\n<!-- traced --><svg xmlns="http://www.w3.org/2000/svg" width="700" height="1129"><desc>x</desc><style>.c-s{fill:var(--palette-silhouette,#000000)}</style><path class="c-s" d="M0 0H1Z"/></svg>';
  const out = tint(xml, svgVars(['#7a4b3a', '#a8744f', '#c9a77c', '#5f6f52', '#3e4c5e']).front);
  assert.ok(out.startsWith('<svg'));
  assert.ok(out.includes('viewBox="0 0 700 1129"'));
  assert.ok(!out.includes('width="700"') && !out.includes('<desc') && !out.includes('<?xml'));
  assert.ok(out.includes('fill-rule="evenodd"'));
  assert.ok(!out.includes('fill="#000000"'));
  // with no palette, the file's own default stays
  assert.ok(tint(xml, {}).includes('fill="#000000"'));
});
