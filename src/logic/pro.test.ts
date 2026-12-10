/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { EXAMPLE_PALETTE } from './catalog';
import { colourOptions, isHex, lightness, mix, newer, paletteFromReading, snapshotOf } from './pro';

describe('palette from a reading', () => {
  const reading = {
    name: 'Warm and deep',
    season: 'Deep Autumn',
    white: '#F3EAD8',
    accent: '#D2642F',
    swatches: [
      { name: 'Espresso', hex: '#3B2A20' },
      { name: 'Bad', hex: 'red' },
      { name: 'Camel', hex: '#B98A55' },
    ],
  };

  it('drops colour codes that are not #RRGGBB', () => {
    const p = paletteFromReading(reading);
    assert.deepEqual(
      p.swatches.map((s) => s.name),
      ['Espresso', 'Camel'],
    );
  });

  it('gives a dark background and readable text', () => {
    const p = paletteFromReading(reading);
    for (const hex of [p.base, p.surface, p.surfaceRaised, p.text, p.textMuted, p.accent]) assert.ok(isHex(hex), hex);
    assert.ok(lightness(p.base) < 0.15);
    assert.ok(lightness(p.text) - lightness(p.base) > 0.6);
  });

  it('falls back when the white or accent is bad', () => {
    const p = paletteFromReading({ ...reading, white: 'nope', accent: '' });
    assert.equal(p.white, '#F2F2F2');
    assert.equal(p.accent, '#B98A55');
  });
});

describe('colour helpers', () => {
  it('mixes colours end to end', () => {
    assert.equal(mix('#000000', '#FFFFFF', 0), '#000000');
    assert.equal(mix('#000000', '#FFFFFF', 1), '#FFFFFF');
  });

  it('offers the palette first, with no repeats', () => {
    const opts = colourOptions('jacket', EXAMPLE_PALETTE);
    assert.equal(opts[0].hex, EXAMPLE_PALETTE.swatches[0].hex);
    assert.equal(new Set(opts.map((o) => o.hex.toUpperCase())).size, opts.length);
  });
});

describe('saving', () => {
  it('keeps data and drops functions', () => {
    const s = snapshotOf({ owned: { a: '#000000' }, setOwned: () => {} }, new Date('2026-12-10T00:00:00Z'));
    assert.deepEqual(Object.keys(s.data), ['owned']);
    assert.equal(s.savedAt, '2026-12-10T00:00:00.000Z');
  });

  it('picks the newer save', () => {
    const a = { savedAt: '2026-12-10T00:00:00Z', n: 1 };
    const b = { savedAt: '2026-12-11T00:00:00Z', n: 2 };
    assert.equal(newer(a, b)?.n, 2);
    assert.equal(newer(null, a)?.n, 1);
    assert.equal(newer(null, null), null);
  });
});
