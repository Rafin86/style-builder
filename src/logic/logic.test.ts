import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEVEL_ONE, SHOP } from './catalog';
import { estimateBody, ellipseAround, headHeelOk, heightFrom, looksOff, toMeasurements, withTapeWaist, type FrontTaps, type SideTaps } from './body';
import { decodeDc, sampleAt } from './jpegDc';
import { contrast, themeColours } from './themeColours';
import { iqTitle } from './game';
import { PLAIN, PLAIN_444, PROGRESSIVE, ROTATED_6 } from './jpegFixtures';
import { correct, fromLab, paperGains, paperLooksOff, pickPalette, PALETTES, scores, seasonFromScores, toLab, type Lab, type Rgb } from './season';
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

const bytes = (b64: string) => new Uint8Array(Buffer.from(b64, 'base64'));
const near = (got: number[], want: number[], tol = 12) =>
  assert.ok(got.every((g, i) => Math.abs(g - want[i]) <= tol), `got ${got} want ${want}`);

test('photo reader gets the colour in each corner of a test JPEG', () => {
  for (const pic of [PLAIN, PLAIN_444]) {
    const img = decodeDc(bytes(pic));
    assert.equal(img.shownWidth, 64);
    assert.equal(img.shownHeight, 48);
    near(sampleAt(img, 0.2, 0.2), [200, 40, 40]);
    near(sampleAt(img, 0.8, 0.2), [40, 180, 60]);
    near(sampleAt(img, 0.2, 0.8), [40, 60, 200]);
    near(sampleAt(img, 0.8, 0.8), [230, 210, 120]);
  }
});

test('photo reader turns a sideways phone photo the right way up', () => {
  const img = decodeDc(bytes(ROTATED_6));
  assert.equal(img.orientation, 6);
  assert.equal(img.shownWidth, 64);
  assert.equal(img.shownHeight, 48);
  near(sampleAt(img, 0.2, 0.2), [200, 40, 40]);
  near(sampleAt(img, 0.8, 0.2), [40, 180, 60]);
  near(sampleAt(img, 0.2, 0.8), [40, 60, 200]);
});

test('photo reader says no to a progressive JPEG instead of guessing', () => {
  assert.throws(() => decodeDc(bytes(PROGRESSIVE)));
  assert.throws(() => decodeDc(new Uint8Array([1, 2, 3])));
});

test('colour maths: white is light and neutral', () => {
  const w = toLab([255, 255, 255]);
  assert.ok(Math.abs(w.L - 100) < 0.5 && Math.abs(w.a) < 0.5 && Math.abs(w.b) < 0.5);
});

// Lab colour from lightness, colourfulness and hue angle (degrees), to write test people simply.
const lch = (L: number, C: number, h: number): Lab => ({ L, a: C * Math.cos((h * Math.PI) / 180), b: C * Math.sin((h * Math.PI) / 180) });
const season = (skin: Lab, hair: Lab, eye: Lab) => seasonFromScores(scores(skin, hair, eye));

test('seasons: pale pinkish skin, light ash hair, light eyes is Light Summer', () => {
  assert.equal(season(lch(75, 18, 45), lch(65, 6, 75), lch(60, 12, 230)), 'Light Summer');
});

test('seasons: light golden skin, light golden hair, light eyes is Light Spring', () => {
  assert.equal(season(lch(76, 22, 66), lch(68, 25, 78), lch(58, 14, 200)), 'Light Spring');
});

test('seasons: fair cool skin, black hair, dark eyes is a Winter', () => {
  const s = season(lch(68, 18, 47), lch(15, 3, 60), lch(25, 8, 60));
  assert.ok(s.endsWith('Winter'), s);
});

test('seasons: golden skin with red hair is warm', () => {
  const s = season(lch(70, 26, 65), lch(40, 35, 50), lch(40, 15, 70));
  assert.ok(s === 'Warm Spring' || s === 'Warm Autumn', s);
});

test('seasons: deep skin, black hair, dark eyes with a golden lean is Deep Autumn', () => {
  assert.equal(season(lch(40, 22, 64), lch(12, 4, 60), lch(20, 8, 60)), 'Deep Autumn');
});

test('seasons: cool, greyed, low-contrast colouring is Soft Summer', () => {
  assert.equal(season(lch(65, 14, 50), lch(45, 6, 70), lch(50, 6, 200)), 'Soft Summer');
});

test('seasons: warm, greyed, low-contrast colouring is Soft Autumn', () => {
  assert.equal(season(lch(62, 16, 62), lch(42, 14, 65), lch(45, 8, 120)), 'Soft Autumn');
});

test('every season has five colours, a dark-enough button colour and things to avoid', () => {
  for (const [name, p] of Object.entries(PALETTES)) {
    assert.equal(p.colours.length, 5, name);
    assert.ok(p.avoid.length > 0 && p.why.length > 20, name);
    assert.ok(toLab(hexRgb(p.colours[3])).L < 65, `${name} button colour too light for white text`);
  }
  assert.equal(Object.keys(PALETTES).length, 12);
});

test('pickPalette keeps the colours he tapped', () => {
  const p = pickPalette([224, 180, 150], [60, 40, 30], [70, 50, 40]);
  assert.equal(p.from?.skin, '#e0b496');
  assert.equal(p.colours.length, 5);
});

function hexRgb(h: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

// A coloured light: scales the red, green and blue light the camera sees.
const lit = (c: Rgb, k: [number, number, number]): Rgb => {
  const lin = (x: number) => ((x / 255) <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4);
  const un = (x: number) => Math.max(0, Math.min(255, Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055))));
  return c.map((x, i) => un(Math.min(1, lin(x) * k[i]))) as Rgb;
};
const LAMP: [number, number, number] = [1.15, 0.95, 0.6]; // a warm indoor bulb
const PAPER: Rgb = [235, 235, 235];

test('paper tap: neutral white paper changes nothing', () => {
  const g = paperGains(PAPER);
  near(correct([200, 150, 120], g), [200, 150, 120], 1);
});

test('paper tap: under a yellow lamp the paper comes back to neutral', () => {
  const paper = lit(PAPER, LAMP);
  assert.ok(toLab(paper).b > 15, 'the lamp should make the paper look yellow');
  const back = toLab(correct(paper, paperGains(paper)));
  assert.ok(Math.abs(back.a) < 2 && Math.abs(back.b) < 2, `still tinted: ${back.a}, ${back.b}`);
});

test('paper tap: a cool Light Summer under a yellow lamp is still Light Summer once the paper corrects it', () => {
  const skin = fromLab(lch(75, 18, 45));
  const hair = fromLab(lch(65, 6, 75));
  const eye = fromLab(lch(60, 12, 230));
  assert.equal(pickPalette(skin, hair, eye).season, 'Light Summer');
  const [s2, h2, e2] = [skin, hair, eye].map((c) => lit(c, LAMP));
  const fooled = pickPalette(s2, h2, e2).season;
  assert.notEqual(fooled, 'Light Summer', 'the lamp should fool it without the paper');
  assert.equal(pickPalette(s2, h2, e2, lit(PAPER, LAMP)).season, 'Light Summer');
});

test('paper tap: a mis-tap on a dark or coloured spot is flagged and its correction is capped', () => {
  assert.equal(paperLooksOff([40, 30, 30]), true);
  assert.equal(paperLooksOff([220, 120, 60]), true);
  assert.equal(paperLooksOff(lit(PAPER, LAMP)), false);
  for (const gain of paperGains([250, 20, 20])) assert.ok(gain >= 0.5 && gain <= 2);
});

test('pickPalette records the paper when one was tapped', () => {
  const p = pickPalette([224, 180, 150], [60, 40, 30], [70, 50, 40], [230, 225, 210]);
  assert.equal(p.from?.paper, '#e6e1d2');
});

test('app colours: every palette gives readable buttons, links, tabs and card edges in dark and light mode', () => {
  for (const [name, p] of Object.entries(PALETTES)) {
    for (const dark of [true, false]) {
      const t = themeColours(p.colours, dark);
      const where = `${name} ${dark ? 'dark' : 'light'}`;
      assert.ok(contrast(t.a1, t.surface) >= 4.5 && contrast(t.a1, t.bg) >= 4.5, `${where}: links`);
      assert.ok(contrast(t.a1, t.a1ink) >= 4.5, `${where}: button text`);
      assert.ok(contrast(t.a3, t.surface) >= 4.5, `${where}: tab highlight`);
      assert.ok(contrast(t.a2, t.surface) >= 3, `${where}: card edge`);
      assert.ok(contrast('#f2f1ee', t.bg) >= 12 || !dark, `${where}: body text on the background`);
      assert.ok(contrast('#141414', t.bg) >= 12 || dark, `${where}: body text on the background`);
    }
  }
});

test('app colours: a new palette changes the buttons and background', () => {
  const winter = themeColours(PALETTES['Deep Winter'].colours, true);
  const autumn = themeColours(PALETTES['Soft Autumn'].colours, true);
  assert.notEqual(winter.a1, autumn.a1);
  assert.notEqual(winter.bg, autumn.bg);
});

// A made-up person, 70 inches tall. The front photo is 10 pixels to the inch; the side one was taken from further away, 5 to the inch.
const FRONT: FrontTaps = {
  head: { x: 200, y: 100 }, heel: { x: 200, y: 800 },
  neckA: { x: 300, y: 230 }, neckB: { x: 345, y: 230 },
  shoulderA: { x: 100, y: 250 }, shoulderB: { x: 265, y: 250 },
  chestA: { x: 100, y: 300 }, chestB: { x: 230, y: 300 },
  waistA: { x: 100, y: 400 }, waistB: { x: 220, y: 400 },
  hipsA: { x: 100, y: 450 }, hipsB: { x: 240, y: 450 },
  crotch: { x: 170, y: 480 }, wrist: { x: 265, y: 516.75 },
};
const SIDE: SideTaps = {
  head: { x: 300, y: 50 }, heel: { x: 300, y: 400 },
  neckFront: { x: 300, y: 115 }, neckBack: { x: 322.5, y: 115 },
  chestFront: { x: 200, y: 150 }, chestBack: { x: 250, y: 150 },
  waistFront: { x: 200, y: 200 }, waistBack: { x: 245, y: 200 },
  hipsFront: { x: 200, y: 225 }, hipsBack: { x: 255, y: 225 },
};
const close = (a: number, b: number, tol = 0.05) => assert.ok(Math.abs(a - b) < tol, `${a} is not close to ${b}`);

test('round of an ellipse: a circle gives pi times the width', () => {
  close(ellipseAround(10, 10), Math.PI * 10, 1e-9);
  close(ellipseAround(13, 10), 36.28);
});

test('measurements from front and side taps, each photo with its own scale', () => {
  const e = estimateBody(FRONT, SIDE, 70);
  close(e.chest, ellipseAround(13, 10));
  close(e.waist, ellipseAround(12, 9));
  close(e.hips, ellipseAround(14, 11));
  close(e.neck, Math.PI * 4.5);
  close(e.shoulders, 16.5 * 1.1);
  close(e.inseam, 31);
  close(e.sleeve, 33);
  assert.deepEqual(looksOff(e), []);
  assert.deepEqual(toMeasurements(e), { chest: '36.5', waist: '33', hips: '39.5', inseam: '31', neck: '14', sleeve: '33', shoulders: '18' });
});

test('the same taps on a taller person scale every number up', () => {
  const short = estimateBody(FRONT, SIDE, 70);
  const tall = estimateBody(FRONT, SIDE, 77);
  close(tall.chest / short.chest, 1.1, 1e-9);
  close(tall.shoulders / short.shoulders, 1.1, 1e-9);
});

test('tape check sets the waist and corrects the other rounds, not the lengths', () => {
  const e = estimateBody(FRONT, SIDE, 70);
  const k = 35 / e.waist;
  const t = withTapeWaist(e, 35);
  close(t.waist, 35, 1e-9);
  close(t.chest, e.chest * k, 1e-9);
  close(t.hips, e.hips * k, 1e-9);
  close(t.neck, e.neck * k, 1e-9);
  assert.equal(t.inseam, e.inseam);
  assert.equal(t.sleeve, e.sleeve);
  assert.equal(t.shoulders, e.shoulders);
  // A mistyped tape number can only move the rest by a quarter at most.
  close(withTapeWaist(e, 330).chest, e.chest * 1.25, 1e-9);
  assert.equal(withTapeWaist(e, 0), e);
});

test('a tap in the wrong place shows up as a number out of range', () => {
  const wrong = { ...FRONT, chestB: { x: 600, y: 300 } };
  assert.deepEqual(looksOff(estimateBody(wrong, SIDE, 70)), ['chest']);
});

test('height from feet and inches', () => {
  assert.equal(heightFrom('5', '10'), 70);
  assert.equal(heightFrom('6', ''), 72);
  assert.equal(heightFrom('5', '12'), null);
  assert.equal(heightFrom('', ''), null);
  assert.equal(heightFrom('9', '0'), null);
  assert.equal(headHeelOk({ x: 0, y: 100 }, { x: 0, y: 800 }, 1000), true);
  assert.equal(headHeelOk({ x: 0, y: 800 }, { x: 0, y: 100 }, 1000), false);
});

test('starter catalogue loads with every level one piece', () => {
  assert.ok(SHOP.length >= 60);
  for (const p of LEVEL_ONE) assert.ok(SHOP.some((s) => s.pieceId === p.id), p.id);
  assert.ok(SHOP.every((s) => s.example));
});

test('a broken catalogue never replaces good items', async () => {
  const { parseFeed } = await import('./feedFormat');
  assert.equal(parseFeed(null), null);
  assert.equal(parseFeed({ items: 'nope' }), null);
  assert.equal(parseFeed({ items: [{ id: 'x', pieceId: 'hat', name: 'Hat', colour: 'red', price: 5 }] }), null);
  const ok = parseFeed({ items: [{ id: 'x', pieceId: 'belt', name: 'Belt', colour: 'black', price: 20, hex: 'bad', url: 'http://x' }] })!;
  assert.equal(ok.length, 1);
  assert.equal(ok[0].hex, undefined);
  assert.equal(ok[0].url, null);
  assert.equal(ok[0].fitInfo, 'generic');
});

test('items in his palette come before ones outside it', async () => {
  const { paletteFit } = await import('./logic');
  const winter = PALETTES['Deep Winter'];
  const base = { id: 'a', pieceId: 'crewneck', name: 'A', colour: 'c', style: 'classic', fit: 'regular', price: 10 };
  assert.equal(paletteFit({ ...base, hex: '#7a1f3d' }, winter.colours, winter.avoid), 1);
  assert.equal(paletteFit({ ...base, hex: '#c8873a' }, winter.colours, winter.avoid), 0);
  assert.equal(paletteFit({ ...base, hex: '#6b6b6b' }, winter.colours, winter.avoid), 1);
  assert.equal(paletteFit({ ...base, pieceId: 'white-tee', hex: '#ffffff' }, winter.colours, winter.avoid), 1);
  const tops = Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 1000]));
  const next = nextItem({ seen: new Set(), owned: {}, topPrices: tops, taste: { colour: {}, style: {} }, onlyPiece: 'crewneck', palette: winter.colours, avoid: winter.avoid })!;
  assert.equal(paletteFit(next, winter.colours, winter.avoid), 1);
});

test('listings that show their fit come first', () => {
  const tops = Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 1000]));
  const next = nextItem({ seen: new Set(), owned: {}, topPrices: tops, taste: { colour: {}, style: {} }, onlyPiece: 'chinos' })!;
  assert.equal(next.fitInfo, 'chart');
});

test('lists saved before the new catalogue still find their items', async () => {
  const { LEGACY_ITEMS } = await import('./legacyItems');
  assert.equal(Object.keys(LEGACY_ITEMS).length, 27);
  assert.equal(LEGACY_ITEMS.s1.name, 'Heavyweight crew tee');
  assert.equal(LEGACY_ITEMS.s16.name, 'Raw selvedge jeans');
  assert.ok(!SHOP.some((s) => s.id in LEGACY_ITEMS));
});

test('outfit count falls back to level one when he owns nothing', async () => {
  const { worksIn, worksInLevel } = await import('./logic');
  assert.equal(worksIn('crewneck', {}), 0);
  assert.equal(worksInLevel('crewneck'), 4);
  assert.equal(worksInLevel('chinos'), 8);
  assert.equal(worksInLevel('dress-shoes'), 8);
  assert.equal(worksIn('crewneck', { chinos: 'yes', 'dress-shoes': 'yes' }), 1);
});

test('why it works only names checks the item passed', async () => {
  const { whyItWorks } = await import('./logic');
  const winter = PALETTES['Deep Winter'];
  const base = { id: 'a', pieceId: 'crewneck', name: 'A', colour: 'burgundy', style: 'classic', fit: 'slim', price: 40, hex: '#7a1f3d', fitInfo: 'chart' as const };
  const ctx = { paletteName: 'Deep Winter', palette: winter.colours, avoid: winter.avoid, topPrice: 70, owned: { chinos: 'yes', 'dress-shoes': 'yes', belt: 'yes' }, taste: { colour: {}, style: {} } };
  assert.equal(whyItWorks(base, ctx), 'Suits your Deep Winter palette. Under your $70 top price. Goes with your chinos and dress shoes in 1 outfit.');
  const off = whyItWorks({ ...base, hex: '#c8873a', price: 80 }, { ...ctx, owned: {} });
  assert.ok(!off.includes('palette') && !off.includes('top price'));
  assert.ok(off.startsWith('Fits 4 level one outfits.'));
});

test('streak: only a finished daily session meets the day, and days in a row add up', async () => {
  const { EMPTY_STREAK, recordAction, liveStreak, missedYesterday, goalMet } = await import('./game');
  let s = EMPTY_STREAK;
  const d1 = new Date(2026, 11, 14, 9);
  for (let i = 0; i < 12; i++) s = recordAction(s, 'swipe', d1).streak;
  s = recordAction(s, 'outfit', d1).streak;
  assert.equal(goalMet(s, '2026-12-14'), false);
  const first = recordAction(s, 'session', d1);
  assert.equal(first.goalJustMet, true);
  assert.equal(first.streak.count, 1);
  s = recordAction(first.streak, 'session', d1).streak;
  assert.equal(s.count, 1);
  const out = recordAction(s, 'session', new Date(2026, 11, 15, 20));
  assert.equal(out.goalJustMet, true);
  assert.equal(out.streak.count, 2);
  assert.equal(out.streak.best, 2);
  assert.equal(liveStreak(out.streak, '2026-12-16'), 2);
  assert.equal(liveStreak(out.streak, '2026-12-17'), 0);
  assert.equal(missedYesterday(out.streak, '2026-12-17'), true);
  const restart = recordAction(out.streak, 'session', new Date(2026, 11, 18, 8));
  assert.equal(restart.streak.count, 1);
  assert.equal(restart.streak.best, 2);
});

test('streak crosses a month end', async () => {
  const { EMPTY_STREAK, recordAction } = await import('./game');
  const a = recordAction(EMPTY_STREAK, 'session', new Date(2026, 11, 31, 12)).streak;
  const b = recordAction(a, 'session', new Date(2027, 0, 1, 12)).streak;
  assert.equal(b.count, 2);
});

test('two tracks: lessons open on Style IQ alone, the wardrobe level comes from owning the pieces', async () => {
  const { lessonLevel, wardrobeLevel } = await import('./game');
  // Learning: Style IQ opens each level's lessons, whatever he owns.
  assert.equal(lessonLevel(0), 0);
  assert.equal(lessonLevel(599), 0);
  assert.equal(lessonLevel(600), 1);
  assert.equal(lessonLevel(5000), 3);
  // Wardrobe: owning every Level One piece reaches Range, with any Style IQ; levels without pieces yet hold him there.
  assert.equal(wardrobeLevel([{ have: 8, need: 9 }]).level.name, 'Foundation');
  assert.equal(wardrobeLevel([{ have: 9, need: 9 }]).level.name, 'Range');
  assert.equal(wardrobeLevel([{ have: 9, need: 9 }]).wardrobe, null);
  assert.deepEqual(wardrobeLevel([{ have: 3, need: 9 }]).wardrobe, { have: 3, need: 9 });
});

test('mascot nudges after a missed day and cheers a met goal', async () => {
  const { mascotLine } = await import('./game');
  const streak = { count: 3, best: 3, lastDay: '2026-12-13', today: '2026-12-13', todaySwipes: 10, todayOutfits: 0 };
  assert.match(mascotLine({ streak, today: '2026-12-16', xp: 0 }), /missed a day/);
  assert.match(mascotLine({ streak, today: '2026-12-14', xp: 0 }), /keeps your 3 day streak/);
  assert.match(mascotLine({ streak: { ...streak, lastDay: '2026-12-16', today: '2026-12-16', count: 4 }, today: '2026-12-16', xp: 0 }, 'goal'), /4 days in a row/);
});

test('streak freeze: earned every 7 days, covers a missed day, capped at 2', async () => {
  const { EMPTY_STREAK, recordAction, liveStreak, freezeCovers, MAX_FREEZES } = await import('./game');
  let s = EMPTY_STREAK;
  let earned = 0;
  for (let d = 1; d <= 7; d++) {
    const r = recordAction(s, 'session', new Date(2026, 11, d, 12));
    if (r.freezeEarned) earned++;
    s = r.streak;
  }
  assert.equal(s.count, 7);
  assert.equal(earned, 1);
  assert.equal(s.freezes, 1);
  // Missed Dec 8: the freeze holds the streak on Dec 9 and is spent when the goal is met.
  assert.equal(freezeCovers(s, '2026-12-09'), true);
  assert.equal(liveStreak(s, '2026-12-09'), 7);
  const back = recordAction(s, 'session', new Date(2026, 11, 9, 12));
  assert.equal(back.freezeUsed, true);
  assert.equal(back.streak.count, 8);
  assert.equal(back.streak.freezes, 0);
  // Two missed days with one freeze: the streak starts over.
  const two = recordAction({ ...s, freezes: 1 }, 'session', new Date(2026, 11, 10, 12));
  assert.equal(two.freezeUsed, false);
  assert.equal(two.streak.count, 1);
  // Never more than the cap.
  const full = recordAction({ ...s, count: 13, lastDay: '2026-12-13', freezes: MAX_FREEZES }, 'session', new Date(2026, 11, 14, 12));
  assert.equal(full.streak.count, 14);
  assert.equal(full.freezeEarned, false);
  assert.equal(full.streak.freezes, MAX_FREEZES);
});

test('streaks saved before freezes still work', async () => {
  const { recordAction, liveStreak } = await import('./game');
  const old = { count: 3, best: 3, lastDay: '2026-12-13', today: '2026-12-13', todaySwipes: 10, todayOutfits: 0 };
  assert.equal(liveStreak(old, '2026-12-15'), 0);
  assert.equal(recordAction(old, 'session', new Date(2026, 11, 14, 9)).streak.count, 4);
});

test('Style IQ has value: answers up and down by level, outfits from his own clothes, wearing; nothing for the warm-up or the session', async () => {
  const { bonusFor, XP_FOR, ANSWER_IQ, recordAction } = await import('./game');
  assert.equal(bonusFor('swipe', 0.01), 0);
  assert.equal(XP_FOR.session, 0);
  assert.equal(XP_FOR.swipe, 0);
  assert.ok(ANSWER_IQ.foundation < ANSWER_IQ.range && ANSWER_IQ.range < ANSWER_IQ.elevate && ANSWER_IQ.elevate < ANSWER_IQ.signature);
  assert.ok(XP_FOR.outfit > ANSWER_IQ.signature && XP_FOR.wear > XP_FOR.outfit);
  // Finishing the session still grows the streak.
  const fresh = { count: 0, best: 0, lastDay: null, today: null, todaySwipes: 0, todayOutfits: 0 };
  assert.equal(recordAction(fresh, 'session', new Date(2026, 11, 19, 9)).streak.count, 1);
  assert.equal(recordAction(fresh, 'answer', new Date(2026, 11, 19, 9)).streak.count, 0);
});

test('mascot tint: palette accent, or the deepest colour when the accent is pale on cream', async () => {
  const { mascotTint, slacksTint, CREAM, MASCOT_FRAMES, SLACKS_DARK, SLACKS_LIGHT } = await import('./mascot');
  assert.equal(mascotTint('#7a2e42', ['#e8d9c8', '#7a2e42', '#2b2f45']), '#7a2e42');
  assert.equal(mascotTint('#f2e3c9', ['#f2e3c9', '#9fb3c8', '#2b2f45']), '#2b2f45');
  assert.equal(mascotTint('#f2e3c9'), '#f2e3c9');
  // On a dark card the fallback is the lightest colour instead.
  assert.equal(mascotTint('#2a2c30', ['#2a2c30', '#f2e3c9', '#7a2e42'], '#1d1f21'), '#f2e3c9');
  // A gold accent would hide the yellow tape on the polo, so the deepest other colour is used.
  assert.equal(mascotTint('#e0a83a', ['#e0a83a', '#9fb3c8', '#4a2f2a']), '#4a2f2a');
  assert.equal(mascotTint('#c98fa0', ['#c98fa0', '#2b2f45'], '#1d1f21'), '#c98fa0');
  // Slacks: the palette colour that stands apart most from the polo, else charcoal, or stone under a dark polo.
  assert.equal(slacksTint('#7a2e42', ['#e8d9c8', '#7a2e42', '#2b2f45']), '#e8d9c8');
  assert.equal(slacksTint('#9fb3c8', ['#9fb3c8', '#2b2f45', '#e8d9c8']), '#2b2f45');
  assert.equal(slacksTint('#9fb3c8'), SLACKS_DARK);
  assert.equal(slacksTint('#2b2f45', ['#2b2f45', '#30344a']), SLACKS_LIGHT);
  assert.equal(CREAM, '#f5f0e6');
  assert.equal(MASCOT_FRAMES.length, 9);
});

test('item ring keeps the approved look and spaces cards for his capsule', async () => {
  const { ringRadius, cardPose, cardAt, RING_REF } = await import('./ring');
  assert.equal(Math.round(ringRadius(12)), RING_REF.radius);
  for (const n of [3, 5, 9, 20]) {
    const r = ringRadius(n);
    const next = cardPose(1, n, r);
    assert.ok(2 * r * Math.sin(Math.PI / n) >= RING_REF.width, `cards overlap at ${n}`);
    assert.ok(next.scale < 1 && next.opacity <= 1);
  }
  const front = cardPose(0, 9, ringRadius(9));
  assert.deepEqual([front.x, front.scale, front.opacity, front.turn], [0, 1, 1, 0]);
  assert.equal(cardPose(4.5, 9, ringRadius(9)).opacity, 0);
  assert.ok(cardPose(-1, 9, 180).x < 0 && cardPose(1, 9, 180).x > 0);
  assert.equal(cardAt(-1, 9), 8);
  assert.equal(cardAt(9.4, 9), 0);
});

test('every rig reaction stays inside the joint limits and settles back to the everyday pose', async () => {
  const { REACTIONS, LIMITS, BASE, tracksFor, facesFor, baseValue, POSE_REACTION } = await import('./rig');
  for (const [name, r] of Object.entries(REACTIONS)) {
    const poses = [BASE, ...r.keys.map((k) => k.pose ?? {})];
    for (const p of poses) {
      for (const L of LIMITS) {
        const v = p[L.bone]?.[L.ch];
        if (v === undefined) continue;
        assert.ok(v >= L.min && v <= L.max, `${name}: ${L.bone}.${L.ch} ${v} (${L.why})`);
      }
    }
    const times = r.keys.map((k) => k.at);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), `${name} keys in order`);
    for (const t of tracksFor(name as keyof typeof REACTIONS)) {
      assert.ok(t.segs.every((s) => s.dur > 0));
      if (!r.hold) assert.equal(t.segs[t.segs.length - 1].to, baseValue(t.bone, t.ch), `${name} ${t.bone}.${t.ch} returns`);
    }
    const faces = facesFor(name as keyof typeof REACTIONS);
    if (!r.hold && faces.length) assert.deepEqual(faces[faces.length - 1].face, { eyes: 'open', mouth: 'smile' });
  }
  for (const pose of ['wave', 'points', 'celebrate', 'nudge', 'thinking']) assert.ok(POSE_REACTION[pose] in REACTIONS);
});

test('milestone cheers fire once at the right marks, and the comeback line is kind', async () => {
  const g = await import('./game');
  assert.equal(g.iqMilestoneCrossed(95, 102), 100);
  assert.equal(g.iqMilestoneCrossed(100, 110), null);
  assert.equal(g.iqMilestoneCrossed(240, 410), 400);
  for (const m of g.IQ_MILESTONES) assert.ok(!g.LEVELS.some((l) => l.xp === m), `IQ mark ${m} clashes with a level`);
  const today = '2026-12-18';
  const streak = { count: 7, best: 7, lastDay: today, today, todaySwipes: 10, todayOutfits: 0, freezes: 0 };
  assert.equal(g.streakMilestone(streak, today, true), true);
  assert.equal(g.streakMilestone({ ...streak, count: 8 }, today, true), false);
  assert.equal(g.streakMilestone(streak, today, false), false);
  const line = g.mascotLine({ streak, today, xp: 120, mark: 100 }, 'iqMilestone');
  assert.equal(line, 'Style IQ 100. Your eye is getting sharper.');
  assert.match(g.mascotLine({ streak, today, xp: 0 }, 'comeback'), /^Welcome back\./);
});

test('the curriculum: four levels, real colours, warm-ups that preview each rule, a path gated by level', async () => {
  const L = await import('./lessons');
  assert.equal(L.CURRICULUM.length, 27);
  const names = new Set(Object.keys(L.C));
  const colours = (look: Record<string, unknown>) =>
    (['top', 'bottom', 'shoes', 'belt', 'layer', 'tie'] as const).map((k) => look[k]).filter((c): c is string => typeof c === 'string');
  L.CURRICULUM.forEach((stub, i) => {
    const lesson = L.lessonAt(i, []);
    assert.equal(lesson.day, i + 1, lesson.title);
    // Fix it: five outfits (four for Your Palette), each with one piece to swap and one or two wrong pieces.
    assert.ok(lesson.fix.rounds.length >= (lesson.personal ? 3 : 5), lesson.title);
    for (const r of lesson.fix.rounds) assert.ok(r.wrong.length >= 1 && r.wrong.length <= 2, lesson.title);
    assert.ok(lesson.build.prompt.length > 0, lesson.title);
    const looks = [lesson.check.right, lesson.check.wrong, ...lesson.fix.rounds.flatMap((r) => [r.look, { ...r.look, ...r.right }, ...r.wrong.map((w) => ({ ...r.look, ...w }))])];
    for (const look of looks) for (const c of colours(look)) assert.ok(names.has(c), `${lesson.title}: ${c}`);
    assert.ok(stub.level === lesson.level);
  });
  for (const level of L.LEVEL_ORDER) assert.ok(L.CURRICULUM.some((l) => l.level === level), level);
  // Foundation's belt lessons onward keep belt and shoes matching in every right answer.
  for (const lesson of L.CURRICULUM.slice(3, 8)) {
    const r = lesson.check.right;
    if (r.belt && r.shoes) assert.equal(r.belt, r.shoes, lesson.title);
  }
  // The path: lesson 1 first; a locked level gives a review instead of moving on.
  assert.equal(L.lessonFor(0, [], 0).day, 1);
  assert.equal(L.lessonFor(9, [], 1).title, 'Add a Layer');
  const locked = L.lessonFor(9, [], 0, 3);
  assert.equal(locked.review, true);
  assert.equal(locked.level, 'foundation');
  assert.equal(L.lessonFor(40, [], 3, 0).review, true);
  const picks = [
    { day: 1, label: 'Burgundy', look: { top: 'burgundy', bottom: 'charcoal' } },
    { day: 4, label: 'Black pair', look: { top: 'burgundy', bottom: 'charcoal', shoes: 'black', belt: 'black' } },
    { day: 7, label: 'Burgundy', look: { top: 'burgundy', bottom: 'charcoal', shoes: 'burgundy', belt: 'burgundy' } },
  ] as const;
  const pal = L.lessonAt(8, [...picks]);
  assert.equal(pal.title, 'Your Palette');
  assert.equal(pal.check.right.top, 'burgundy');
  assert.equal(pal.check.right.bottom, 'charcoal');
  assert.ok(L.palette([]).fix.rounds.length >= 3);
  const text = L.timingText([{ at: '2026-12-18 14:00', day: 1, title: 'Your Anchor', warmup: 20000, lesson: 50000, apply: 30000, finish: 30000 }]);
  assert.match(text, /total 130\.0s \(over 2 min\)/);
});

test('For you picks: one missing piece each, within his budget, dearest first', async () => {
  const { forYouPicks } = await import('./logic');
  const { SHOP } = await import('./catalog');
  const all = forYouPicks(SHOP, {}, {}, ['#26345A']);
  assert.ok(all.length > 0 && all.length <= 6);
  assert.equal(new Set(all.map((p) => p.pieceId)).size, all.length);
  const some = forYouPicks(SHOP, { 'white-tee': true }, {}, []);
  assert.ok(!some.some((p) => p.pieceId === 'white-tee'));
  assert.equal(forYouPicks(SHOP, {}, { 'white-tee': 1 }, []).some((p) => p.pieceId === 'white-tee'), false);
  for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].price >= all[i].price);
  const tee = forYouPicks(SHOP, {}, { 'white-tee': 40 }, [], 9).find((p) => p.pieceId === 'white-tee')!;
  const tees = SHOP.filter((s) => s.pieceId === 'white-tee' && s.price <= 40);
  assert.equal(tee.price, Math.max(...tees.map((s) => s.price)));
});

test('Style IQ titles follow the score', () => {
  assert.equal(iqTitle(0), 'Style Builder');
  assert.equal(iqTitle(119), 'Style Builder');
  assert.equal(iqTitle(300), 'Style Sculptor');
  assert.equal(iqTitle(950), 'Style Pro');
  assert.equal(iqTitle(5000), 'Style Genius');
});

test('the Level One wardrobe counts owned pieces', async () => {
  const { levelWardrobes } = await import('./logic');
  const owned = { 'white-tee': 'a', chinos: 'b' };
  assert.deepEqual(levelWardrobes(owned), [{ have: 2, need: 9 }]);
});

test('game outfits use the garment drawings, fully recoloured, with the right pieces', async () => {
  const { outfitXml } = await import('../components/outfitXml');
  const { CURRICULUM: lessons, hex: toHex } = await import('./lessons');
  const h = (c?: string) => (c ? toHex(c as never) : undefined);
  for (const l of lessons) {
    // The palette lesson is built from his own picks, so it has no fixed looks to check here.
    if (!l.check) continue;
    for (const look of [l.check.right, l.check.wrong, ...(l.warmup?.cards ?? []).map((c) => c.look)]) {
      const xml = outfitXml({ top: h(look.top)!, bottom: h(look.bottom)!, belt: h(look.belt), shoes: h(look.shoes), topKind: look.topKind, layer: h(look.layer), layerKind: look.layerKind, tie: h(look.tie), shoeKind: look.shoeKind, fit: look.fit, hem: look.hem });
      assert.ok(!xml.includes('var(--'), `${l.title}: every colour filled in`);
      assert.ok(xml.startsWith('<svg') && xml.includes('viewBox="0 0 100 156"'));
    }
  }
  const white = '#F7F6F2';
  const sneakers = outfitXml({ top: white, bottom: '#26345A', shoes: white, topKind: 'tee' });
  const shoes = outfitXml({ top: white, bottom: '#26345A', shoes: '#4A3226' });
  assert.notEqual(sneakers.length, shoes.length, 'white shoes draw as sneakers');
  const belted = outfitXml({ top: white, bottom: '#26345A', belt: '#4A3226' });
  const blazer = outfitXml({ top: white, bottom: '#26345A', belt: '#4A3226', layer: '#26345A', layerKind: 'blazer' });
  assert.ok(belted.includes('#4A3226') || belted.includes('#4a3226'));
  assert.ok(blazer.length > belted.length);
});

test('Fix it and Make it yours agree: each broken outfit fails its rule, the fix passes, wrong pieces fail', async () => {
  const L = await import('./lessons');
  const B = await import('./build');
  const toB = (l: import('./lessons').Look): import('./build').Built => ({
    top: L.hex(l.top)!, topKind: l.topKind ?? 'shirt', topStripe: l.topStripe, bottom: L.hex(l.bottom)!, fit: l.fit, hem: l.hem,
    shoes: L.hex(l.shoes ?? 'chocolate')!, belt: L.hex(l.belt), layer: L.hex(l.layer), layerKind: l.layer ? (l.layerKind ?? 'cardigan') : undefined, tie: L.hex(l.tie), tieStripe: l.tieStripe,
  });
  for (let i = 0; i < 27; i++) {
    const lesson = L.lessonAt(i, []);
    const ok = (look: import('./lessons').Look) => B.checkBuilt(lesson.day, toB(look)).ok;
    // Lesson 5's practice asks for the bold, flipped direction on purpose, which its everyday rule doesn't allow.
    if (lesson.day !== 5) {
      assert.ok(ok(lesson.check.right), `${lesson.title}: practice right`);
      assert.ok(!ok(lesson.check.wrong), `${lesson.title}: practice wrong`);
    }
    lesson.fix.rounds.forEach((r, k) => {
      assert.ok(ok({ ...r.look, ...r.right }), `${lesson.title} round ${k + 1}: the fix`);
      // Three in One's rounds hang on the work look named in the prompt, which a built outfit doesn't have.
      if (lesson.day === 15) return;
      assert.ok(!ok(r.look), `${lesson.title} round ${k + 1}: the broken outfit`);
      for (const w of r.wrong) assert.ok(!ok({ ...r.look, ...w }), `${lesson.title} round ${k + 1}: a wrong piece`);
    });
  }
});

test('Make it yours: his own pieces first, his palette where he owns none, the next piece to buy', async () => {
  const L = await import('./lessons');
  const B = await import('./build');
  const winter = ['#1b2236', '#c2185b', '#f4f6fb', '#00897b', '#283593'];
  const spec = L.lessonAt(0, []).build;
  const owned = { oxford: 'yes', 'dark-jeans': 'file:///jeans.jpg' };
  const tops = B.optionsFor('top', spec, owned, {}, winter, false);
  assert.equal(tops.fromWardrobe, true);
  assert.deepEqual(tops.opts.map((o) => o.piece), ['oxford']);
  assert.equal(tops.opts[0].hex, null);
  assert.equal(B.optionsFor('top', spec, owned, { oxford: '#A9C1DC' }, winter, false).opts[0].hex, '#A9C1DC');
  assert.ok(B.optionsFor('top', spec, owned, {}, winter, true).opts.length > 1);
  const shoes = B.optionsFor('shoes', spec, owned, {}, winter, false);
  assert.equal(shoes.fromWardrobe, false);
  assert.ok(shoes.opts.every((o) => !o.owned));
  const chosen = {
    top: { ...tops.opts[0], hex: '#c2185b' },
    bottom: B.optionsFor('bottom', spec, owned, {}, winter, false).opts[0],
    shoes: shoes.opts.find((o) => o.label === 'Black leather')!,
    belt: B.optionsFor('belt', spec, owned, {}, winter, false).opts.find((o) => o.label === 'Black belt')!,
  };
  const built = B.assemble(chosen)!;
  assert.equal(built.bottomKind, 'jeans');
  assert.equal(B.checkBuilt(1, built).ok, true);
  assert.equal(B.checkBuilt(1, { ...built, top: '#f4f6fb' }).ok, false);
  assert.equal(B.nextToBuy(chosen, owned)?.piece, 'dress-shoes');
  assert.equal(B.toLook(built).bottom, 'navy');
  // Lessons with a layer or tie get those slots, from the palette, with a way to wear none where it's a choice.
  assert.deepEqual(B.slotsFor(L.lessonAt(25, []).build), ['top', 'bottom', 'shoes', 'belt', 'layer', 'tie']);
  assert.ok(B.optionsFor('layer', L.lessonAt(26, []).build, owned, {}, winter, false).opts.some((o) => o.hex === null));
});

test('the wardrobe check: Replace pieces stop counting, colour fit and the buying order', async () => {
  const { keptOwned, colourFit } = await import('./logic');
  const { fitSuggestion, FIT_LESSONS, gapOrder } = await import('./fit');
  const owned = { chinos: 'a', 'white-tee': 'b' };
  assert.deepEqual(Object.keys(keptOwned(owned, { chinos: { verdict: 'replace' } })), ['white-tee']);
  assert.deepEqual(Object.keys(keptOwned(owned, { chinos: { verdict: 'alter', note: 'hem' } })).sort(), ['chinos', 'white-tee']);
  const pal = { colours: ['#7A2E3A', '#2F4F4F'], avoid: ['#FF8C00'] };
  assert.equal(colourFit('#7B2F3B', pal, 'top').kind, 'palette');
  assert.equal(colourFit('#FF8D02', pal, 'top').kind, 'avoid');
  assert.equal(colourFit('#1F2A44', pal, 'bottom').kind, 'neutral');
  assert.equal(colourFit('#000000', pal, 'shoes').kind, 'leather');
  const chinos = FIT_LESSONS.chinos;
  assert.equal(fitSuggestion(chinos, chinos.checks.map(() => true)).verdict, 'keep');
  const hemOnly = chinos.checks.map((_, i) => i !== chinos.checks.length - 1);
  assert.deepEqual(fitSuggestion(chinos, hemOnly), { verdict: 'alter', note: 'Hem the chinos to just touch the shoe' });
  assert.equal(fitSuggestion(chinos, [true, false, true, true, true]).verdict, 'replace');
  // Nothing owned in January: an outfit's pieces first, a sweater before a tee.
  const gaps = [{ id: 'belt', category: 'extra' }, { id: 'white-tee', category: 'top' }, { id: 'crewneck', category: 'top' }, { id: 'chinos', category: 'bottom' }];
  const order = gapOrder(gaps, [], 0);
  assert.equal(order[order.length - 1], 'belt');
  assert.ok(order.indexOf('crewneck') < order.indexOf('white-tee'));
  assert.ok(gapOrder(gaps, [], 6).indexOf('white-tee') < gapOrder(gaps, [], 6).indexOf('crewneck'));
});
