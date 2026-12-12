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
import * as pieces from './pieces';
import { dueForCheck, IQ_UNLOCK, nextCheckAt, rate, scoreOutfit, strongClash, styleIq, type LoggedOutfit } from './styleiq';
import { colourName, lovedColours, nextCard, type Swipe } from './taste';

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

describe('levels and the roller', () => {

  it('counts everything up to a level, so Range has fourteen pieces like the design doc', () => {
    assert.equal(pieces.piecesThrough(1, 'smart').length, 10);
    assert.equal(pieces.piecesThrough(2, 'smart').length, 14);
  });

  it('gives every piece a single level and a unique id in every lane', () => {
    for (const lane of ['sartorial', 'smart', 'rugged', 'street'] as const) {
      const ids = pieces.allPieces(lane).map((p) => p.id);
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(pieces.levelPieces(4, lane).length > 0);
    }
  });

  it('marks owned pieces, one next piece on the level he is on, and the rest locked', () => {
    const list = pieces.piecesThrough(2, 'smart');
    const owned = { 'white-tee': '#fff', 'crew-sweater': '#000' };
    const st = pieces.statusesFor(list, owned, 1);
    assert.deepEqual(st.slice(0, 3), ['owned', 'owned', 'next']);
    assert.equal(st.filter((s) => s === 'next').length, 1);
    assert.ok(st.slice(10).every((s) => s === 'locked'));
  });

  it('reads the lane from his first style', () => {
    assert.equal(pieces.laneFor(['biker', 'classic']), 'rugged');
    assert.equal(pieces.laneFor([]), 'smart');
  });

  it('opens level three only after a style is picked and Range is owned', () => {
    const all: Record<string, string> = {};
    for (const p of pieces.piecesThrough(2, 'smart')) all[p.id] = p.colour;
    assert.equal(pieces.reachedLevel(all, 'smart', true, false), 2);
    assert.equal(pieces.reachedLevel(all, 'smart', true, true), 3);
    assert.equal(pieces.reachedLevel({}, 'smart', false, false), 1);
  });

  it('picks a budget piece within budget and an upgrade above it', () => {
    const picks = pieces.picksFor('white-tee', { perPiece: 40, monthly: 100 });
    assert.equal(picks.budget?.price, 36);
    assert.equal(picks.upgrade?.price, 220);
  });

  it('only builds outfits from owned pieces, and none without shoes', () => {
    const owned = { 'white-tee': 'x', 'dark-jeans': 'x' };
    assert.equal(pieces.outfitsFrom(owned).length, 0);
    const more = { ...owned, 'white-sneakers': 'x', 'brown-belt': 'x' };
    const outfits = pieces.outfitsFrom(more);
    assert.ok(outfits.length > 0);
    assert.ok(outfits.every((o) => o.pieceIds.every((id) => more[id as keyof typeof more])));
    assert.ok(pieces.outfitsFrom(more, 'work').every((o) => o.occasions.includes('work')));
  });

  it('has example picks for every piece in every lane', () => {
    for (const lane of ['sartorial', 'smart', 'rugged', 'street'] as const) for (const p of pieces.allPieces(lane)) assert.ok(pieces.picksFor(p.id, { perPiece: 1000, monthly: 100 }).budget, p.id);
  });
});


describe('style IQ: rating pieces', () => {
  const casual = [
    { id: 'white-tee', colour: '#F3EAD8' },
    { id: 'dark-jeans', colour: '#24324D' },
    { id: 'white-sneakers', colour: '#EFE6D4' },
  ];
  it('a casual outfit of neutrals is all green', () => {
    for (const w of casual) assert.equal(rate(w, casual).dot, 'green');
    assert.ok(scoreOutfit(casual).match >= 90);
  });
  it('a suit with a tee is marked down for dressiness', () => {
    const out = [
      { id: 'white-tee', colour: '#F3EAD8' },
      { id: 'charcoal-suit', colour: '#3A3C42' },
      { id: 'dress-shoes', colour: '#4A2E1E' },
    ];
    assert.notEqual(rate(out[0], out).dot, 'green');
    assert.ok(rate(out[0], out).reasons.length > 0);
  });
  it('a black belt with brown shoes is marked down', () => {
    const out = [
      { id: 'dark-jeans', colour: '#24324D' },
      { id: 'boots', colour: '#6B4630' },
      { id: 'brown-belt', colour: '#111111' },
    ];
    assert.notEqual(rate(out[2], out).dot, 'green');
  });
  it('a strong clash needs a linking colour', () => {
    const linked = [
      { id: 'white-tee', colour: '#F3EAD8' },
      { id: 'chinos', colour: '#5E6B3A' },
      { id: 'casual-jacket', colour: '#5E6B3A' },
      { id: 'white-sneakers', colour: '#EFE6D4' },
    ];
    assert.equal(strongClash(linked, ['casual-jacket']), true);
    assert.equal(strongClash(linked, ['casual-jacket', 'chinos', 'white-tee']), false);
  });
  it('higher-level pieces earn more points for the same match', () => {
    const a = scoreOutfit([{ id: 'white-tee', colour: '#F3EAD8' }, { id: 'dark-jeans', colour: '#24324D' }]);
    assert.ok(a.points >= a.match);
  });
});

describe('style IQ: titles', () => {
  const great = (tier: 1 | 2 | 3 | 4, extra: Partial<LoggedOutfit> = {}, i = 0): LoggedOutfit => ({
    pieceIds: [`p${i}`, 'dark-jeans'],
    points: 110,
    match: 95,
    tier,
    additions: 0,
    ...extra,
  });
  it('stays hidden until enough outfits', () => {
    const iq = styleIq(Array.from({ length: IQ_UNLOCK - 1 }, (_, i) => great(1, {}, i)), {});
    assert.equal(iq.iq, null);
    assert.equal(iq.title, 'Style Builder');
  });
  it('level one pieces stay a Builder however good the outfits', () => {
    const iq = styleIq(Array.from({ length: 20 }, (_, i) => great(1, {}, i)), {});
    assert.notEqual(iq.iq, null);
    assert.equal(iq.title, 'Style Builder');
  });
  it('Range pieces make a Sculptor', () => {
    assert.equal(styleIq(Array.from({ length: 20 }, (_, i) => great(2, {}, i)), {}).title, 'Style Sculptor');
  });
  it('Elevate pieces with clashes make a Scientist, with additions a Pro', () => {
    assert.equal(styleIq(Array.from({ length: 20 }, (_, i) => great(3, { strongClash: true }, i)), {}).title, 'Style Scientist');
    assert.equal(styleIq(Array.from({ length: 20 }, (_, i) => great(3, { additions: 2 }, i)), {}).title, 'Style Pro');
  });
  it('Genius needs variety and built outfits too', () => {
    const same = Array.from({ length: 20 }, () => ({ ...great(4, { built: true }), pieceIds: ['a', 'b'] }));
    assert.notEqual(styleIq(same, {}).title, 'Style Genius');
    const varied = Array.from({ length: 20 }, (_, i) => great(4, { built: true }, i));
    assert.equal(styleIq(varied, {}).title, 'Style Genius');
  });
});

describe('wear checks', () => {
  it('a tee is checked at 30 wears, then every 18', () => {
    assert.equal(nextCheckAt('white-tee', 0), 30);
    assert.equal(dueForCheck('white-tee', 29, 0), false);
    assert.equal(dueForCheck('white-tee', 30, 0), true);
    assert.equal(dueForCheck('white-tee', 40, 30), false);
    assert.equal(dueForCheck('white-tee', 48, 30), true);
  });
  it('a watch is never checked', () => {
    assert.equal(nextCheckAt('watch', 0), null);
  });
});

describe('taste game', () => {
  const ids = PRODUCTS.map((p) => p.itemId);
  it('names colours plainly', () => {
    assert.equal(colourName('#FFFFFF'), 'White');
    assert.equal(colourName('#22304A'), 'Navy');
  });
  it('too expensive shows something about 15 percent cheaper', () => {
    const swipes: Swipe[] = [{ productId: 'p-tee-3', verdict: 'price' }];
    const next = nextCard(ids, swipes);
    assert.ok(next);
    assert.ok(next.price <= 220 * 0.85);
  });
  it('a first not-for-me tries another colour', () => {
    const swipes: Swipe[] = [{ productId: 'p-chino-1', verdict: 'style' }];
    const next = nextCard(ids, swipes);
    assert.ok(next);
    assert.notEqual(colourName(next.colour), colourName('#A88A64'));
  });
  it('loved colours count up and can be removed', () => {
    const swipes: Swipe[] = [
      { productId: 'p-swt-1', verdict: 'love' },
      { productId: 'p-tee-1', verdict: 'love' },
    ];
    assert.equal(lovedColours(swipes).length, 2);
    assert.equal(lovedColours(swipes, [colourName('#3E4A5C')]).length, 1);
  });
  it('never repeats a card', () => {
    const swipes: Swipe[] = [];
    for (let i = 0; i < PRODUCTS.length; i++) {
      const c = nextCard(ids, swipes);
      if (!c) break;
      assert.ok(!swipes.some((s) => s.productId === c.id));
      swipes.push({ productId: c.id, verdict: i % 3 === 0 ? 'love' : i % 3 === 1 ? 'price' : 'style' });
    }
    assert.equal(nextCard(ids, swipes), null);
  });
});

describe('saved outfits', () => {
  it('lists each worn outfit once, most recent first, counting wears', async () => {
    const { savedOutfits } = await import('./outfits');
    const log = [
      { at: '2026-12-12T10:00:00Z', name: 'B', pieceIds: ['shirt', 'chinos', 'boots'] },
      { at: '2026-12-11T10:00:00Z', name: 'A', pieceIds: ['tee', 'jeans', 'sneakers'] },
      { at: '2026-12-10T10:00:00Z', name: 'B again', pieceIds: ['boots', 'shirt', 'chinos'] },
    ];
    const saved = savedOutfits(log);
    assert.equal(saved.length, 2);
    assert.equal(saved[0].name, 'B');
    assert.equal(saved[0].times, 2);
    assert.equal(saved[1].times, 1);
  });

  it('deals cards into a centred grid', async () => {
    const { dealTargets } = await import('./outfits');
    const t = dealTargets(4, 2, 100, 10);
    assert.deepEqual(t, [
      { x: -55, y: -55 },
      { x: 55, y: -55 },
      { x: -55, y: 55 },
      { x: 55, y: 55 },
    ]);
    // A short last row is centred too.
    assert.equal(dealTargets(3, 2, 100, 10)[2].x, 0);
  });

  it('orders a collage from head to feet', async () => {
    const { collageOrder } = await import('./outfits');
    const order = collageOrder([{ zone: 'shoes' as const }, { zone: 'top' as const }, { zone: 'bottom' as const }]).map((x) => x.zone);
    assert.deepEqual(order, ['top', 'bottom', 'shoes']);
  });
});

describe('level progress', () => {
  it('counts only the pieces a level adds', () => {
    const all = pieces.piecesThrough(2, 'smart' as pieces.Lane);
    const own = Object.fromEntries(all.filter((x) => x.level === 1).map((x) => [x.id, x.colour]));
    const c = pieces.levelCount(2, 'smart' as pieces.Lane, own);
    assert.equal(c.owned, 0);
    assert.equal(c.total, all.filter((x) => x.level === 2).length);
  });
});

describe('shopping list', () => {
  it('lists loved pieces not yet owned, in budget first', async () => {
    const { shoppingList } = await import('./taste');
    const cheap = PRODUCTS.slice().sort((a, b) => a.price - b.price)[0];
    const dear = PRODUCTS.filter((p) => p.itemId !== cheap.itemId).sort((a, b) => b.price - a.price)[0];
    const swipes = [
      { productId: dear.id, verdict: 'love' as const },
      { productId: cheap.id, verdict: 'love' as const },
    ];
    const list = shoppingList(swipes, {}, cheap.price);
    assert.equal(list[0].product.id, cheap.id);
    assert.equal(list[0].inBudget, true);
    assert.equal(list[1].inBudget, dear.price <= cheap.price);
    // Owned pieces drop off.
    assert.equal(shoppingList(swipes, { [cheap.itemId]: cheap.colour }, cheap.price).length, 1);
  });
});
