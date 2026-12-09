/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ABOUT_QUESTIONS, FOUR_OUTFITS, LEVEL_ONE, PRODUCTS, SOURCES, STYLES, SWIPE_OUTFITS, TEMPLATES } from './catalog';
import {
  affirmationFor,
  levelGroups,
  levelProgress,
  outfitStatus,
  pickStoreAlert,
  productsFor,
  FEED_MAX,
  FEED_MIN,
  rankTemplates,
  suggestedStyles,
  swipeFeed,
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
    const top = rankTemplates(['classic', 'formal'])[0];
    assert.ok(['image-is-power', 'parisian-tailored'].includes(top.id), top.id);
  });

  it('ranks a casual style first for smart casual and minimalist picks', () => {
    const top = rankTemplates(['smart-casual', 'minimalist'])[0];
    assert.ok(['grown-casual', 'modern-fit'].includes(top.id), top.id);
  });

  it('always offers three distinct cards', () => {
    for (const q of ABOUT_QUESTIONS) assert.ok(q.options.length >= 2);
    const cards = templateChoices([]);
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map((c) => c.id)).size, 3);
    assert.equal(rankTemplates([]).length, TEMPLATES.length);
  });
});

describe('affirmations', () => {
  it('keeps one affirmation all day and changes it the next day', () => {
    const a = affirmationFor(new Date(2026, 11, 9, 7));
    assert.equal(affirmationFor(new Date(2026, 11, 9, 22)), a);
    assert.notEqual(affirmationFor(new Date(2026, 11, 10, 7)), a);
  });
});

describe('level two questionnaire and swipe game', () => {
  it('only uses real style and context ids', () => {
    const styleIds = new Set(STYLES.map((s) => s.id));
    assert.equal(styleIds.size, STYLES.length);
    for (const q of ABOUT_QUESTIONS) for (const o of q.options) for (const id of o.suggests) assert.ok(styleIds.has(id), id);
    for (const o of SWIPE_OUTFITS) {
      assert.ok(o.styles.length > 0 && o.styles.every((id) => styleIds.has(id)), o.id);
      assert.ok(o.outfit.tee && o.outfit.bottom && o.outfit.shoes, `${o.id} is a whole outfit`);
    }
    assert.equal(new Set(SWIPE_OUTFITS.map((o) => o.id)).size, SWIPE_OUTFITS.length);
  });

  it('has at least two outfits for every style', () => {
    for (const s of STYLES) assert.ok(SWIPE_OUTFITS.filter((o) => o.styles.includes(s.id)).length >= 2, s.id);
  });

  it('suggests styles from the answers first', () => {
    const list = suggestedStyles({ work: ['suit'] });
    assert.equal(list.length, STYLES.length);
    assert.ok(list[0].suggested);
    assert.ok(['classic', 'formal', 'old-money'].includes(list[0].style.id));
  });

  it('keeps the feed short and in the picked styles first', () => {
    for (const s of STYLES) {
      const feed = swipeFeed({}, [s.id]);
      assert.ok(feed.length >= 2 && feed.length <= FEED_MAX, `${s.id}: ${feed.length}`);
      assert.ok(feed[0].styles.includes(s.id));
    }
    const three = swipeFeed({ nights: ['dates'] }, ['smart-casual', 'streetwear', 'rugged']);
    assert.ok(three.length >= FEED_MIN && three.length <= FEED_MAX);
    assert.equal(new Set(three.map((o) => o.id)).size, three.length);
  });

  it('lets swipes move the template ranking', () => {
    const street = rankTemplates([], ['hoodie', 'night-out', 'tech-shell', 'biker'])[0];
    assert.ok(['modern-fit', 'sartorialist-mix'].includes(street.id), street.id);
  });
});
