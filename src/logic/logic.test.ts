import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEVEL_ONE, SHOP } from './catalog';
import { decodeDc, sampleAt } from './jpegDc';
import { contrast, themeColours } from './themeColours';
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
