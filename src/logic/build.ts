/**
 * Make it yours (Daniel, Dec 19): he builds an outfit that follows today's rule. Each slot offers the pieces he owns
 * from his Level One wardrobe; where he owns none, it offers drawn pieces in his palette colours. The finished
 * outfit is checked against the lesson's rule, saved to Outfits, and names the next piece to buy.
 * Plain data and logic, so it can be tested.
 */
import { LEVEL_ONE } from './catalog';
import { C, type BuildSpec, type ColourName, type Look } from './lessons';
import { colourName } from './palette';

export type Slot = 'top' | 'bottom' | 'shoes' | 'belt' | 'layer' | 'tie';

/** The outfit he is building, in hex colours, in the shape the flat-lay drawing takes. */
export type Built = {
  top: string;
  topKind: 'tee' | 'crew' | 'shirt';
  topStripe?: boolean;
  bottom: string;
  bottomKind?: 'chinos' | 'jeans';
  fit?: 'slim' | 'loose';
  hem?: 'clean' | 'long';
  shoes: string;
  belt?: string;
  layer?: string;
  layerKind?: 'cardigan' | 'blazer';
  tie?: string;
  tieStripe?: boolean;
};

/** One choice for a slot: a piece he owns, or a drawn piece in a colour. hex is null for "none" (no layer, no tie). */
export type Opt = {
  key: string;
  slot: Slot;
  label: string;
  hex: string | null;
  /** The Level One piece this is, or would be once bought. */
  piece?: string;
  owned: boolean;
  topKind?: Built['topKind'];
  layerKind?: Built['layerKind'];
  bottomKind?: Built['bottomKind'];
  stripe?: boolean;
  fit?: Built['fit'];
  hem?: Built['hem'];
};

/** Plain names for the game's colours, the words a shop would use. */
export const COLOUR_WORD: Partial<Record<ColourName, string>> = {
  chocolate: 'Dark brown',
  sky: 'Light blue',
};
const word = (c: ColourName) => COLOUR_WORD[c] ?? c.charAt(0).toUpperCase() + c.slice(1);

/** A colour's name: the game's own name when it is one of its colours, else the shop name for the nearest palette colour. */
export function nameOf(hex: string): string {
  const k = (Object.keys(C) as ColourName[]).find((c) => C[c].toLowerCase() === hex.toLowerCase());
  return k ? word(k) : colourName(hex);
}

/** Colours a piece he owns might be, to ask once when the colour isn't known. */
export const OWN_COLOURS: Record<'top' | 'bottom' | 'leather', ColourName[]> = {
  top: ['white', 'sky', 'navy', 'gray', 'charcoal', 'black', 'cream', 'burgundy', 'forest', 'olive'],
  bottom: ['tan', 'cream', 'navy', 'charcoal', 'gray', 'olive', 'black', 'brown'],
  leather: ['black', 'chocolate', 'brown', 'tan', 'burgundy'],
};

/** Level One pieces whose colour is in their name. */
const KNOWN: Record<string, string> = { 'white-tee': C.white, 'white-dress-shirt': C.white, 'white-sneakers': C.white, 'dark-jeans': '#2B3A55' };

/** Which list of colours to ask for, for a piece he owns. */
export const askList = (piece: string): ColourName[] =>
  piece === 'dress-shoes' || piece === 'belt' ? OWN_COLOURS.leather : piece === 'chinos' ? OWN_COLOURS.bottom : OWN_COLOURS.top;

const TOP_KIND: Record<string, Built['topKind']> = { 'white-tee': 'tee', crewneck: 'crew', oxford: 'shirt', 'white-dress-shirt': 'shirt' };
const SLOT_CATEGORY: Partial<Record<Slot, string>> = { top: 'top', bottom: 'bottom', shoes: 'shoes', belt: 'extra' };
const LEATHERS: ColourName[] = ['black', 'chocolate', 'tan'];
const KIND_WORD = { tee: 'tee', crew: 'sweater', shirt: 'oxford' } as const;

/** The slots a lesson's outfit has. */
export function slotsFor(spec: BuildSpec): Slot[] {
  return ['top', 'bottom', 'shoes', 'belt', ...(spec.layer ? (['layer'] as const) : []), ...(spec.tie ? (['tie'] as const) : [])];
}

/** The colour of a piece he owns: known from its name, or what he told us; null until he says. */
export const ownedColour = (piece: string, told: Record<string, string>): string | null => KNOWN[piece] ?? told[piece] ?? null;

/**
 * The choices for a slot. From his wardrobe when he owns pieces for it, from his palette when he doesn't, or when
 * he asks to see the palette too (so his own pieces can never leave him stuck on a rule).
 */
export function optionsFor(slot: Slot, spec: BuildSpec, owned: Record<string, string>, told: Record<string, string>, palette: string[], withPalette: boolean): { opts: Opt[]; fromWardrobe: boolean } {
  const cat = SLOT_CATEGORY[slot];
  const mine: Opt[] = cat
    ? LEVEL_ONE.filter((p) => p.category === cat && owned[p.id]).map((p) => ({
        key: `own-${p.id}`,
        slot,
        label: p.name === 'White tees' ? 'White tee' : p.name,
        hex: ownedColour(p.id, told),
        piece: p.id,
        owned: true,
        topKind: TOP_KIND[p.id],
        bottomKind: p.id === 'dark-jeans' ? 'jeans' : slot === 'bottom' ? 'chinos' : undefined,
      }))
    : [];
  const fromWardrobe = mine.length > 0;
  const variants = (o: Opt): Opt[] =>
    slot !== 'bottom' || !spec.variant
      ? [o]
      : spec.variant === 'fit'
        ? [{ ...o, key: `${o.key}-slim`, fit: 'slim', label: `${o.label}, slim` }, { ...o, key: `${o.key}-loose`, fit: 'loose', label: `${o.label}, loose` }]
        : [{ ...o, key: `${o.key}-clean`, hem: 'clean', label: `${o.label}, clean hem` }, { ...o, key: `${o.key}-long`, hem: 'long', label: `${o.label}, long` }];
  let mineOut = mine.flatMap(variants);
  if (fromWardrobe && !withPalette) return { opts: mineOut, fromWardrobe };
  const p = palette.map((hex) => ({ hex, name: colourName(hex) }));
  let fromPalette: Opt[] = [];
  if (slot === 'top') {
    const kinds: Built['topKind'][] = spec.tees ? ['shirt', 'tee', 'crew'] : ['shirt'];
    fromPalette = kinds.flatMap((k) => p.map((c) => ({ key: `pal-top-${k}-${c.hex}`, slot, label: `${c.name} ${KIND_WORD[k]}`, hex: c.hex, piece: k === 'tee' ? 'white-tee' : k === 'crew' ? 'crewneck' : 'oxford', owned: false, topKind: k })));
    if (spec.stripes) fromPalette.push(...p.map((c) => ({ key: `pal-top-stripe-${c.hex}`, slot, label: `${c.name} stripe`, hex: c.hex, piece: 'oxford', owned: false, topKind: 'shirt' as const, stripe: true })));
  } else if (slot === 'bottom') {
    fromPalette = p.flatMap((c) => variants({ key: `pal-bottom-${c.hex}`, slot, label: `${c.name} chinos`, hex: c.hex, piece: 'chinos', owned: false, bottomKind: 'chinos' }));
  } else if (slot === 'shoes') {
    fromPalette = [
      ...LEATHERS.map((c) => ({ key: `pal-shoes-${c}`, slot, label: `${word(c)} leather`, hex: C[c], piece: 'dress-shoes', owned: false })),
      { key: 'pal-shoes-sneakers', slot, label: 'White sneakers', hex: C.white, piece: 'white-sneakers', owned: false },
      ...(spec.colourLeather ? p.map((c) => ({ key: `pal-shoes-${c.hex}`, slot, label: `${c.name} shoes`, hex: c.hex, piece: 'dress-shoes', owned: false })) : []),
    ];
  } else if (slot === 'belt') {
    fromPalette = [
      ...LEATHERS.map((c) => ({ key: `pal-belt-${c}`, slot, label: `${word(c)} belt`, hex: C[c], piece: 'belt', owned: false })),
      ...(spec.colourLeather ? p.map((c) => ({ key: `pal-belt-${c.hex}`, slot, label: `${c.name} belt`, hex: c.hex, piece: 'belt', owned: false })) : []),
    ];
  } else if (slot === 'layer') {
    const kinds: ('cardigan' | 'blazer')[] = spec.layer === 'any' ? ['cardigan', 'blazer'] : [spec.layer === 'blazer' ? 'blazer' : 'cardigan'];
    fromPalette = [
      ...kinds.flatMap((k) => p.map((c) => ({ key: `pal-layer-${k}-${c.hex}`, slot, label: `${c.name} ${k}`, hex: c.hex, owned: false, layerKind: k }))),
      ...(spec.layer === 'any' ? [{ key: 'none-layer', slot, label: 'No layer', hex: null, owned: false }] : []),
    ];
  } else {
    fromPalette = [
      ...p.map((c) => ({ key: `pal-tie-${c.hex}`, slot, label: `${c.name} tie`, hex: c.hex, owned: false })),
      ...(spec.stripes ? p.map((c) => ({ key: `pal-tie-stripe-${c.hex}`, slot, label: `${c.name} stripe tie`, hex: c.hex, owned: false, stripe: true })) : []),
      { key: 'none-tie', slot, label: 'No tie', hex: null, owned: false },
    ];
  }
  mineOut = [...mineOut, ...fromPalette];
  return { opts: mineOut, fromWardrobe };
}

/** Puts the chosen options together as an outfit. Options without a known colour wait for him to say. */
export function assemble(chosen: Partial<Record<Slot, Opt>>): Built | null {
  const { top, bottom, shoes, belt, layer, tie } = chosen;
  if (!top?.hex || !bottom?.hex || !shoes?.hex) return null;
  if (belt && !belt.hex) return null;
  return {
    top: top.hex,
    topKind: top.topKind ?? 'shirt',
    topStripe: top.stripe || undefined,
    bottom: bottom.hex,
    bottomKind: bottom.bottomKind,
    fit: bottom.fit,
    hem: bottom.hem,
    shoes: shoes.hex,
    belt: belt?.hex ?? undefined,
    layer: layer?.hex ?? undefined,
    layerKind: layer?.hex ? layer.layerKind : undefined,
    tie: tie?.hex ?? undefined,
    tieStripe: tie?.hex ? tie.stripe || undefined : undefined,
  };
}

// Colour reading, on plain RGB.
const rgb = (h: string) => {
  const n = parseInt(h.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};
export const luma = (h: string) => {
  const [r, g, b] = rgb(h);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};
const chroma = (h: string) => Math.max(...rgb(h)) - Math.min(...rgb(h));
const hue = (h: string) => {
  const [r, g, b] = rgb(h);
  const mx = Math.max(r, g, b);
  const d = mx - Math.min(r, g, b);
  if (!d) return 0;
  const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (x * 60 + 360) % 360;
};
const distance = (a: string, b: string) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
};
/** Close enough to read as the same colour. */
export const close = (a: string, b: string, within = 55) => distance(a, b) <= within;

/**
 * A neutral: grays, black, white and cream; the earthy tans, olives and dark browns; and the darkest navies.
 * Everything else is a colour that speaks.
 */
export function isNeutral(h: string): boolean {
  const c = chroma(h);
  if (c < 30) return true;
  const hu = hue(h);
  const sat = c / Math.max(...rgb(h));
  if (hu >= 15 && hu <= 75 && sat < 0.55) return true;
  return hu >= 195 && hu <= 250 && luma(h) < 75 && c < 60;
}

/** A colour that speaks: not a neutral, and not a soft light colour like a pale blue, which reads as calm. */
const speaks = (h: string) => !isNeutral(h) && !(luma(h) > 160 && chroma(h) < 80);
/** Bright enough to shout: fine as a pop, too much for the main colour or the support. */
const loud = (h: string) => !isNeutral(h) && chroma(h) >= 70;

/** Same colour family: both nearly colourless, or hues within a short step of each other. */
function family(a: string, b: string): boolean {
  const ga = chroma(a) < 30;
  const gb = chroma(b) < 30;
  if (ga || gb) return ga && gb;
  const d = Math.abs(hue(a) - hue(b));
  return Math.min(d, 360 - d) <= 25;
}

const sneaker = (b: Built) => luma(b.shoes) > 215;
const n = (h: string) => nameOf(h).toLowerCase();

type Rule = (b: Built) => string | null;
const baseNeutral: Rule = (b) => (isNeutral(b.bottom) ? null : `The ${n(b.bottom)} trousers compete with the top. Choose a calm neutral base.`);
const anchor: Rule = (b) =>
  [b.top, b.layer, b.tie].some((c) => c && !isNeutral(c)) ? null : 'Nothing leads yet. Choose a top in a colour you want people to notice.';
// Shoes ground the outfit when they are dark leather (black or brown) or clean white sneakers, never a colour.
const grounded: Rule = (b) =>
  sneaker(b) || (isNeutral(b.shoes) && luma(b.shoes) < 110) ? null : `${nameOf(b.shoes)} shoes pull the eye down. Choose dark brown or black leather, or white sneakers.`;
const beltMatch: Rule = (b) => {
  if (!b.belt) return null;
  if (sneaker(b)) return isNeutral(b.belt) ? null : `With white sneakers, keep the belt a plain leather colour.`;
  return close(b.belt, b.shoes, 32) ? null : `The ${n(b.belt)} belt doesn\u2019t match the ${n(b.shoes)} shoes.`;
};
const lightTop: Rule = (b) => (luma(b.bottom) < 125 && luma(b.top) > luma(b.bottom) + 50 ? null : 'Put a light colour on top and a dark one below.');
const leatherWithBlazer: Rule = (b) => (b.layerKind === 'blazer' && sneaker(b) ? 'Sneakers pull a blazer down a level. Choose leather shoes.' : null);

/** The places in the outfit that speak, by colour or by pattern, with the shoes and belt counted as one place. */
function places(b: Built): string[] {
  const out: string[] = [];
  if (speaks(b.top) || b.topStripe) out.push(b.top);
  if (speaks(b.bottom)) out.push(b.bottom);
  if (b.layer && speaks(b.layer)) out.push(b.layer);
  if (b.tie && (speaks(b.tie) || b.tieStripe)) out.push(b.tie);
  if (!sneaker(b) && speaks(b.shoes)) out.push(b.shoes);
  else if (b.belt && speaks(b.belt)) out.push(b.belt);
  return out;
}

/** Each lesson's own rule, then the earlier rules it keeps. The first problem found is the one he hears. */
const RULES: Record<number, Rule[]> = {
  1: [anchor, baseNeutral],
  2: [baseNeutral],
  3: [
    grounded,
    (b) => (sneaker(b) && b.topKind === 'shirt' ? 'With a collared shirt, leather shoes ground it better. Sneakers go with a tee.' : null),
    (b) => (b.topKind === 'tee' && !sneaker(b) ? 'Dress shoes look stiff with a tee. Clean white sneakers match it better.' : null),
    baseNeutral,
  ],
  4: [beltMatch, baseNeutral, grounded],
  5: [lightTop, grounded, beltMatch],
  6: [
    (b) => (loud(b.top) ? `The ${n(b.top)} shirt is too loud to be a main colour. Keep the big pieces calm.` : null),
    (b) => (loud(b.bottom) ? `The ${n(b.bottom)} trousers are too loud to be a main colour. Keep the big pieces calm.` : null),
    (b) => (!b.tie || !speaks(b.tie) ? 'Add the small pop of colour, in the tie.' : null),
    (b) => (b.tie && (close(b.tie, b.top, 45) || close(b.tie, b.bottom, 45)) ? 'The tie repeats a big colour, so there is no pop. Choose a third colour for it.' : null),
    (b) => (sneaker(b) || isNeutral(b.shoes) ? null : 'Keep the shoes and belt plain leather, so the tie is the only pop.'),
    beltMatch,
  ],
  // Lesson 7, Daniel's rule (Dec 19): one colour used twice, in two different pieces; everything else neutral.
  7: [
    (b) => (echoes(b) ? null : 'Nothing repeats yet. Pick one colour and use it in two different pieces.'),
    (b) => (sneaker(b) || isNeutral(b.shoes) ? null : 'Keep the shoes and belt plain leather. The repeat goes in your clothes.'),
    (b) => {
      const others = [b.top, b.bottom, b.layer, b.tie].filter((c): c is string => !!c && speaks(c) && !echoColours(b).some((e) => close(e, c, 35)));
      return others.length ? `The ${n(others[0])} adds another colour. Keep everything but the repeat neutral.` : null;
    },
    beltMatch,
  ],
  8: [
    (b) => (b.topKind === 'tee' ? 'A tee matches the room. Choose a collared shirt or a sweater.' : null),
    (b) => (b.tie || b.layerKind === 'blazer' ? 'A blazer or a tie is more than one step up. You would be the odd one out.' : null),
    (b) => (b.topKind === 'shirt' && sneaker(b) ? 'The shirt steps up, but sneakers pull it back to the room. Choose leather.' : null),
    beltMatch,
  ],
  9: [baseNeutral, grounded, beltMatch],
  10: [(b) => (!b.layer ? 'Add a layer.' : isNeutral(b.layer) ? null : `A ${n(b.layer)} layer adds a new voice. Choose a neutral one.`), baseNeutral, beltMatch],
  11: [(b) => (!b.layer ? 'Add a layer.' : luma(b.layer) < luma(b.top) - 25 ? null : 'The layer should be darker than the shirt under it.'), beltMatch],
  12: [(b) => (!b.layer || b.layerKind !== 'blazer' ? 'Add a blazer.' : close(b.layer, b.bottom, 70) ? 'The blazer and trousers are too close. It looks like half a suit.' : null), leatherWithBlazer, beltMatch],
  13: [
    leatherWithBlazer,
    (b) => (b.topKind === 'tee' && !b.layer && !sneaker(b) ? 'Dress shoes sit above a tee. Clean sneakers match its level.' : null),
    beltMatch,
  ],
  14: [(b) => (!b.tie ? 'Add a tie.' : luma(b.tie) < luma(b.top) - 30 ? null : 'The tie should be darker than the shirt.'), grounded, beltMatch],
  15: [
    (b) => (b.topKind !== 'shirt' ? 'The work base is a collared shirt. Keep it.' : null),
    (b) => (b.layerKind !== 'blazer' || !b.layer ? 'Tonight\u2019s version adds the blazer.' : null),
    (b) => (!b.tie ? 'Add the tie for the night out.' : luma(b.tie) < luma(b.top) - 30 ? null : 'The tie should be darker than the shirt.'),
    leatherWithBlazer,
    beltMatch,
  ],
  16: [(b) => (!b.tie ? 'Add a tie.' : b.topStripe && b.tieStripe ? 'Two patterns compete. Make the shirt or the tie plain.' : null), grounded, beltMatch],
  17: [(b) => (b.fit === 'loose' ? 'Loose trousers look careless. Choose the slim pair, or have yours taken in.' : null), grounded, beltMatch],
  18: [(b) => (b.hem === 'long' ? 'The long pair pools at the ankle. Choose the clean hem, or have yours shortened.' : null), grounded, beltMatch],
  19: [
    (b) => (close(b.top, b.bottom, 60) ? null : 'Wear the top and the trousers in one colour, so a column runs down the middle.'),
    (b) => (!b.layer ? 'Add an open layer in another colour to frame the column.' : null),
    beltMatch,
  ],
  20: [
    (b) => {
      const pieces = [b.top, b.bottom, b.layer].filter((c): c is string => !!c);
      if (!b.layer) return 'Add a layer in the same colour family.';
      return pieces.every((a) => pieces.every((c) => family(a, c))) ? null : 'One piece steps out of the colour family. Keep all three in one family.';
    },
    beltMatch,
  ],
  21: [(b) => (sneaker(b) || luma(b.shoes) < luma(b.bottom) - 8 ? null : 'Leather shoes should be darker than the trousers.'), beltMatch],
  22: [
    (b) => {
      return places(b).length <= 1 ? null : 'More than one thing is speaking. Take one away.';
    },
    beltMatch,
  ],
  23: [
    (b) => {
      const p = places(b);
      if (!p.length) return 'Add your colour in one small place: the tie, the layer or a sweater.';
      if (p.length > 1) return 'Your colour shows in too many places. Keep it to one small dose.';
      if (!sneaker(b) && !isNeutral(b.shoes)) return 'Keep your colour in your clothes, and the shoes plain leather.';
      return p[0] === b.bottom ? 'That is a big dose. Put your colour in a smaller place: the tie, the layer or a sweater.' : null;
    },
    beltMatch,
  ],
  24: [
    (b) => {
      const p = places(b).length;
      return p === 1 ? null : p === 0 ? 'Nothing is bold yet. Let one piece make a statement.' : 'More than one piece is bold. Calm all but one.';
    },
    beltMatch,
  ],
  26: [
    (b) => (b.layerKind !== 'blazer' || !b.layer ? 'Most of the room wears blazers. Add one.' : null),
    (b) => (b.topKind !== 'shirt' ? 'A blazer and tie want a collared shirt.' : null),
    (b) => (!b.tie ? 'Add a tie to go one step above the room.' : null),
    (b) => (b.hem === 'long' ? 'In a dressy room the hem counts. Choose a clean one.' : null),
    leatherWithBlazer,
    beltMatch,
  ],
  27: [
    (b) => (b.topKind !== 'shirt' ? 'The formula starts with an oxford.' : null),
    (b) => (b.bottomKind === 'jeans' ? 'The formula uses chinos, not jeans.' : null),
    (b) => (sneaker(b) ? 'The formula uses leather shoes.' : null),
    (b) => (b.layerKind !== 'cardigan' || !b.layer ? 'The formula finishes with a cardigan.' : null),
    beltMatch,
  ],
};

/** The colours that show up in two different pieces: two pieces of clothing, or leather shoes picking up a layer. */
function echoColours(b: Built): string[] {
  const pieces = [b.top, b.bottom, b.layer, b.tie].filter((c): c is string => !!c);
  const out: string[] = [];
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) if (close(pieces[i], pieces[j], 25)) out.push(pieces[i]);
  if (b.layer && !sneaker(b) && close(b.layer, b.shoes, 25)) out.push(b.layer);
  return out;
}
const echoes = (b: Built) => echoColours(b).length > 0;

/** Lesson 25: the Foundation rules, by name, for counting how many are broken. */
const BREAKABLE: [string, Rule][] = [
  ['the neutral base', baseNeutral],
  ['grounding shoes', grounded],
  ['the matching belt', beltMatch],
  ['light top, dark bottom', lightTop],
  ['one voice at a time', (b) => (places(b).length > 1 ? 'More than one piece speaks.' : null)],
];

/** Checks his outfit against the lesson's rule: ok, or what breaks it in one line. */
export function checkBuilt(day: number, b: Built): { ok: boolean; why: string } {
  if (day === 25) {
    const broken = BREAKABLE.filter(([, r]) => r(b));
    if (broken.length > 1) return { ok: false, why: `More than one rule is broken: ${broken.map(([w]) => w).join(' and ')}. Keep it to one.` };
    return { ok: true, why: broken.length ? `You bent ${broken[0][0]} on purpose, and every other rule holds.` : 'Every rule holds. That works too, though nothing is bent yet.' };
  }
  for (const r of RULES[day] ?? RULES[9]) {
    const why = r(b);
    if (why) return { ok: false, why };
  }
  return { ok: true, why: '' };
}

/** The Level One piece to buy next: the first slot filled from his palette, in wardrobe order. */
export function nextToBuy(chosen: Partial<Record<Slot, Opt>>, owned: Record<string, string>): { piece: string; name: string; colour: string } | null {
  for (const s of ['top', 'bottom', 'shoes', 'belt'] as Slot[]) {
    const o = chosen[s];
    if (o?.piece && !o.owned && !owned[o.piece] && o.hex) {
      const p = LEVEL_ONE.find((x) => x.id === o.piece);
      if (p) return { piece: p.id, name: p.name === 'White tees' ? 'White tee' : p.name, colour: nameOf(o.hex) };
    }
  }
  return null;
}

/** The game colour nearest a hex, so a built outfit can join his lesson picks. */
export function nearest(h: string): ColourName {
  let best: ColourName = 'navy';
  let d = Infinity;
  for (const k of Object.keys(C) as ColourName[]) {
    const e = distance(h, C[k]);
    if (e < d) [best, d] = [k, e];
  }
  return best;
}

/** A built outfit as a lesson Look, for the picks that shape Your Palette. */
export function toLook(b: Built): Look {
  return { top: nearest(b.top), bottom: nearest(b.bottom), shoes: nearest(b.shoes), ...(b.belt ? { belt: nearest(b.belt) } : {}) };
}
