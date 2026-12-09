/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FOUR_OUTFITS, LEVEL_ONE, PRODUCTS, QUESTIONS, SOURCES, TEMPLATES } from './catalog';
import {
  affirmationFor,
  levelGroups,
  levelProgress,
  outfitStatus,
  pickStoreAlert,
  productsFor,
  rankTemplates,
  templateChoices,
} from './logic';

describe('budget filter', () => {
  it('never shows a product above the per-piece budget', () => {
    for (const perPiece of [40, 75, 150, 300]) {
      for (const item of LEVEL_ONE) {
        const { shown, hidden } = productsFor(item.id, { perPiece, monthly: 100 });
        assert.ok(shown.every((p) => p.price <= perPiece));
        assert.ok(hidden.every((p) => p.price > perPiece));
        assert.equal(shown.length + hidden.length, PRODUCTS.filter((p) => p.itemId === item.id).length);
      }
    }
  });

  it('lists better pieces first among those in budget', () => {
    const { shown } = productsFor('dark-jeans', { perPiece: 150, monthly: 100 });
    assert.deepEqual(shown.map((p) => p.price), [128, 59, 34]);
  });

  it('hides the suit, overcoat and dress shoes at $75 but has an option for every piece at $300', () => {
    const empty = LEVEL_ONE.filter((i) => productsFor(i.id, { perPiece: 75, monthly: 100 }).shown.length === 0).map((i) => i.id);
    assert.deepEqual(empty.sort(), ['charcoal-suit', 'dress-shoes', 'overcoat']);
    for (const item of LEVEL_ONE) {
      assert.ok(productsFor(item.id, { perPiece: 300, monthly: 400 }).shown.length > 0, item.id);
    }
  });
});

describe('level progress', () => {
  it('counts owned pieces and completes when all fifteen are owned', () => {
    assert.equal(LEVEL_ONE.length, 15);
    assert.equal(levelProgress({}).owned, 0);
    const all = Object.fromEntries(LEVEL_ONE.map((i) => [i.id, i.colour]));
    assert.equal(levelProgress(all).complete, true);
    assert.equal(levelProgress({ 'white-tee': '#fff' }).missing.length, LEVEL_ONE.length - 1);
  });
});

describe('level one data', () => {
  it('has unique ids, a group for every piece and at least one source each', () => {
    assert.equal(new Set(LEVEL_ONE.map((i) => i.id)).size, LEVEL_ONE.length);
    assert.equal(levelGroups().reduce((n, g) => n + g.items.length, 0), LEVEL_ONE.length);
    for (const i of LEVEL_ONE) {
      assert.ok(i.sources.length > 0, i.id);
      for (const s of i.sources) assert.ok(SOURCES[s], s);
    }
  });

  it('builds the four outfits only from level one pieces', () => {
    const ids = new Set(LEVEL_ONE.map((i) => i.id));
    for (const o of FOUR_OUTFITS) for (const id of o.itemIds) assert.ok(ids.has(id), `${o.id}: ${id}`);
    const all = Object.fromEntries(LEVEL_ONE.map((i) => [i.id, i.colour]));
    assert.ok(outfitStatus(all).every((s) => s.complete));
    const casual = outfitStatus({ 'white-tee': '#fff', 'dark-jeans': '#000' }).find((s) => s.outfit.id === 'casual');
    assert.equal(casual?.have, 2);
  });

  it('gives every template a credited source and principles', () => {
    for (const t of TEMPLATES) {
      assert.ok(SOURCES[t.source], t.id);
      assert.ok(t.principles.length >= 2, t.id);
    }
  });
});

describe('store alert', () => {
  it('picks a missing piece with an in-budget product', () => {
    const alert = pickStoreAlert({ 'white-tee': '#fff' }, { perPiece: 75, monthly: 100 });
    assert.ok(alert);
    assert.notEqual(alert.itemId, 'white-tee');
    assert.ok(alert.product.price <= 75);
  });

  it('has nothing to alert once level one is complete', () => {
    const all = Object.fromEntries(LEVEL_ONE.map((i) => [i.id, i.colour]));
    assert.equal(pickStoreAlert(all, { perPiece: 300, monthly: 400 }), null);
  });
});

describe('style templates', () => {
  it('ranks a tailored style first for suit, long tie and slacks', () => {
    const top = rankTemplates({ tie: 'long', hold: 'belt', trousers: 'slacks', dress: 'suit' })[0];
    assert.ok(['image-is-power', 'parisian-tailored'].includes(top.id), top.id);
  });

  it('ranks a casual style first for jeans and no tie', () => {
    const top = rankTemplates({ tie: 'none', hold: 'belt', trousers: 'jeans', dress: 'bizcas' })[0];
    assert.ok(['grown-casual', 'modern-fit'].includes(top.id), top.id);
  });

  it('always offers three distinct cards', () => {
    for (const q of QUESTIONS) assert.ok(q.options.length >= 2);
    const cards = templateChoices({});
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map((c) => c.id)).size, 3);
    assert.equal(rankTemplates({}).length, TEMPLATES.length);
  });
});

describe('affirmations', () => {
  it('keeps one affirmation all day and changes it the next day', () => {
    const a = affirmationFor(new Date(2026, 11, 9, 7));
    assert.equal(affirmationFor(new Date(2026, 11, 9, 22)), a);
    assert.notEqual(affirmationFor(new Date(2026, 11, 10, 7)), a);
  });
});
