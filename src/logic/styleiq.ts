import type { Level } from './celebrations';
import { outfitsFrom, pieceById, type Zone } from './pieces';

/*
 * Style IQ, from Daniel's Dec 11 UX notes (the "Style Builder UX notes" doc):
 * - while he builds an outfit, every piece he owns gets a green, yellow or red dot against what he has picked, with the reason;
 * - a red pick can be tagged as an intentional clash, which counts as a bold move only when it is a strong clash;
 * - Style IQ is hidden until about 10 outfits, then it is the average of the last 20, so it drops if he slips;
 * - titles: Style Builder, Style Sculptor, Style Pro or Style Scientist, Style Genius, separate from the levels.
 */

/* ---------- Colour ---------- */

interface Hsl {
  h: number;
  s: number;
  l: number;
}

export function hexToHsl(hex: string): Hsl {
  const m = hex.replace('#', '');
  const n = parseInt(m.length === 3 ? m.split('').map((c) => c + c).join('') : m, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return { h, s, l };
}

function hueGap(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/**
 * Menswear neutrals go with anything: white, black, greys, navy, browns, tan, khaki, olive, cream.
 * Everything else is a colour that has to work with the other colours.
 */
export function isNeutral(hex: string): boolean {
  const { h, s, l } = hexToHsl(hex);
  if (s < 0.2 || l < 0.16 || l > 0.86) return true;
  if (h >= 200 && h <= 245 && l < 0.4) return true; // navy
  if (h >= 15 && h <= 50 && (s < 0.6 || l < 0.4)) return true; // browns, tan, camel, khaki
  if (h >= 50 && h <= 95 && s < 0.45 && l < 0.5) return true; // olive
  return false;
}

/** Leather is brown or black; a belt should match the shoes. */
function leatherTone(hex: string): 'black' | 'brown' | 'other' {
  const { h, s, l } = hexToHsl(hex);
  if (l < 0.14 || s < 0.12) return l < 0.3 ? 'black' : 'other';
  if (h >= 10 && h <= 45) return 'brown';
  return 'other';
}

/* ---------- Pieces ---------- */

/** How dressy a piece is, 1 casual to 3 formal. Belts, watches and sunglasses go either way. */
const FORMALITY: Record<string, number> = {
  'white-tee': 1, 'dark-jeans': 1, 'white-sneakers': 1, 'casual-jacket': 1, 'moto-jacket': 1, 'work-boots': 1, 'bold-shoes': 1, 'statement-jacket': 1, 'rings-chains': 1,
  boots: 1.5,
  'crew-sweater': 2, 'oxford-shirt': 2, chinos: 2, 'navy-blazer': 2, loafers: 2, 'unstructured-blazer': 2,
  overcoat: 2.5, 'pocket-square': 2.5,
  'white-dress-shirt': 3, 'charcoal-suit': 3, 'second-suit': 3, 'signature-suit': 3, 'dress-shoes': 3, ties: 3,
};
const LEATHER_SHOES = new Set(['dress-shoes', 'loafers', 'boots', 'work-boots']);

/** The order an outfit is built in: from the bottom up, then the extras. */
export const BUILD_ORDER: { zone: Zone; label: string; optional: boolean }[] = [
  { zone: 'bottom', label: 'Trousers', optional: false },
  { zone: 'shoes', label: 'Shoes', optional: false },
  { zone: 'belt', label: 'Belt', optional: true },
  { zone: 'top', label: 'Top', optional: false },
  { zone: 'jacket', label: 'Jacket', optional: true },
  { zone: 'tie', label: 'Tie', optional: true },
  { zone: 'pocket', label: 'Pocket square', optional: true },
  { zone: 'watch', label: 'Watch or accessory', optional: true },
  { zone: 'glasses', label: 'Sunglasses', optional: true },
];
/** Pieces past the basics: the "addition" kind of uniqueness (a layer or an accessory). */
const ADDITION_ZONES = new Set<Zone>(['tie', 'pocket', 'watch', 'glasses']);

/** A piece as worn: its id and the colour of his own copy. */
export interface Worn {
  id: string;
  colour: string;
}

export type Dot = 'green' | 'yellow' | 'red';

export interface Rating {
  /** 0 (red) to 1 (green); the dot's colour runs along this. */
  value: number;
  dot: Dot;
  /** Why it got its colour, one line each. */
  reasons: string[];
}

function dotFor(value: number): Dot {
  return value >= 0.75 ? 'green' : value >= 0.4 ? 'yellow' : 'red';
}

/** The dot's colour on a spectrum from red through yellow to green. */
export function dotColour(value: number): string {
  const v = Math.max(0, Math.min(1, value));
  return `hsl(${Math.round(v * 120)}, 70%, 48%)`;
}

function nameOf(id: string): string {
  return (pieceById(id)?.name ?? id).toLowerCase();
}

/** How well one piece goes with the ones already picked. */
export function rate(candidate: Worn, picked: Worn[]): Rating {
  const others = picked.filter((p) => p.id !== candidate.id);
  const problems: { cost: number; why: string }[] = [];
  const good: string[] = [];

  // Dressiness: a suit with sneakers, a tee under a suit.
  const f = FORMALITY[candidate.id];
  if (f !== undefined) {
    let worst: { gap: number; id: string } | null = null;
    for (const o of others) {
      const g = FORMALITY[o.id];
      if (g === undefined) continue;
      const gap = Math.abs(f - g);
      if (!worst || gap > worst.gap) worst = { gap, id: o.id };
    }
    if (worst && worst.gap >= 2) problems.push({ cost: 1, why: `Much ${f > FORMALITY[worst.id] ? 'dressier' : 'more casual'} than the ${nameOf(worst.id)}.` });
    else if (worst && worst.gap >= 1.5) problems.push({ cost: 0.5, why: `A step ${f > FORMALITY[worst.id] ? 'dressier' : 'more casual'} than the ${nameOf(worst.id)}. It can work, on purpose.` });
    else if (worst) good.push('Same level of dressy as the rest.');
  }

  // Belt and leather shoes match.
  const belt = candidate.id === 'brown-belt' ? candidate : others.find((o) => o.id === 'brown-belt');
  const shoes = LEATHER_SHOES.has(candidate.id) ? candidate : others.find((o) => LEATHER_SHOES.has(o.id));
  if (belt && shoes && (candidate === belt || candidate === shoes)) {
    const bt = leatherTone(belt.colour);
    const st = leatherTone(shoes.colour);
    if (bt !== 'other' && st !== 'other' && bt !== st) problems.push({ cost: 1, why: `The belt is ${bt} and the shoes are ${st}. Match your leathers.` });
    else if (bt === st && bt !== 'other') {
      const gap = Math.abs(hexToHsl(belt.colour).l - hexToHsl(shoes.colour).l);
      if (gap > 0.22) problems.push({ cost: 0.5, why: 'Belt and shoes are both brown, but very different shades.' });
      else good.push('Belt and shoes match.');
    }
  }

  // Colours: neutrals go with anything; two colours is plenty.
  if (!isNeutral(candidate.colour)) {
    const colours = others.filter((o) => !isNeutral(o.colour));
    const c = hexToHsl(candidate.colour);
    if (colours.length >= 2) problems.push({ cost: 1, why: 'That makes three colours. Keep it to two at most and let neutrals do the rest.' });
    else if (colours.length === 1) {
      const gap = hueGap(c.h, hexToHsl(colours[0].colour).h);
      if (gap < 35) good.push(`Close in colour to the ${nameOf(colours[0].id)}, an easy match.`);
      else if (gap > 150) good.push(`Opposite colour to the ${nameOf(colours[0].id)}: bold, and it works.`);
      else problems.push({ cost: 0.5, why: `Its colour fights the ${nameOf(colours[0].id)} a little.` });
    } else good.push('The one colour in a neutral outfit.');
  } else if (others.length) {
    good.push('A neutral, so it goes with what you picked.');
  }

  const cost = problems.reduce((sum, p) => sum + p.cost, 0);
  const value = Math.max(0, 1 - cost * 0.6);
  return { value, dot: dotFor(value), reasons: problems.length ? problems.map((p) => p.why) : good.slice(0, 2) };
}

/* ---------- Clashes ---------- */

/**
 * A clash is a strong one when it is kept to one or two clashing pieces, everything else
 * in the outfit is green, and the clash picks up a colour from elsewhere in the outfit.
 * Otherwise it's just a mismatch.
 */
export function strongClash(outfit: Worn[], clashIds: string[]): boolean {
  if (clashIds.length === 0 || clashIds.length > 2) return false;
  const rest = outfit.filter((w) => !clashIds.includes(w.id));
  if (rest.length === 0) return false;
  const restGreen = rest.every((w) => rate(w, rest).dot === 'green');
  if (!restGreen) return false;
  return clashIds.every((id) => {
    const c = outfit.find((w) => w.id === id);
    if (!c) return false;
    const ch = hexToHsl(c.colour);
    return rest.some((w) => {
      const wh = hexToHsl(w.colour);
      const both = !isNeutral(c.colour) && !isNeutral(w.colour);
      return (both && hueGap(ch.h, wh.h) < 25) || (Math.abs(ch.l - wh.l) < 0.08 && hueGap(ch.h, wh.h) < 25);
    });
  });
}

/* ---------- Scoring an outfit ---------- */

export interface Scored {
  /** 0 to 100: how well the pieces go together. */
  match: number;
  /** The highest level any piece comes from. */
  tier: Level;
  /** Pieces past the basics: tie, pocket square, watch or accessory, sunglasses. */
  additions: number;
  strongClash: boolean;
  /** Style IQ points this outfit earns: the match, raised for higher-level pieces and bold moves. */
  points: number;
  /** One line on why it works, for the celebration. */
  compliment: string;
}

const TIER_BONUS: Record<Level, number> = { 1: 1, 2: 1.1, 3: 1.2, 4: 1.3 };

export function scoreOutfit(outfit: Worn[], clashIds: string[] = []): Scored {
  const strong = strongClash(outfit, clashIds);
  const values = outfit.map((w) => {
    if (clashIds.includes(w.id)) return strong ? 1 : 0;
    return rate(w, outfit).value;
  });
  const match = values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) : 0;
  const tier = outfit.reduce<Level>((t, w) => Math.max(t, pieceById(w.id)?.level ?? 1) as Level, 1);
  const additions = outfit.filter((w) => {
    const z = pieceById(w.id)?.zone;
    return z ? ADDITION_ZONES.has(z) : false;
  }).length;
  const bold = (strong ? 6 : 0) + Math.min(additions, 2) * 2;
  const points = Math.round(match * TIER_BONUS[tier] + (match >= 75 ? bold : 0));

  let compliment: string;
  if (strong) compliment = 'A clash that picks up a colour from the rest of the outfit. That is a bold move, done right.';
  else if (match >= 90) compliment = outfit.some((w) => !isNeutral(w.colour))
    ? 'Neutrals carrying one or two colours, all at the same level of dressy. Clean and sharp.'
    : 'All neutrals at the same level of dressy. Effortless, and it all goes together.';
  else if (match >= 75) compliment = 'It works. Every piece goes with the rest.';
  else if (match >= 50) compliment = 'Close. One or two pieces pull against the rest. Rules are meant to be broken, so wear it if it feels good.';
  else compliment = 'A few pieces fight each other here. Rules are meant to be broken, so wear what makes you feel good.';
  return { match, tier, additions, strongClash: strong, points, compliment };
}

/* ---------- Style IQ and titles ---------- */

/** What Style IQ reads from each logged outfit. */
export interface LoggedOutfit {
  pieceIds: string[];
  points?: number;
  match?: number;
  tier?: Level;
  additions?: number;
  strongClash?: boolean;
  /** He built it himself rather than taking a suggestion. */
  built?: boolean;
}

export type Title = 'Style Builder' | 'Style Sculptor' | 'Style Pro' | 'Style Scientist' | 'Style Genius';
export const LADDER: { title: Title; what: string }[] = [
  { title: 'Style Builder', what: 'Just starting out.' },
  { title: 'Style Sculptor', what: 'Building good outfits from a Range (level two) wardrobe.' },
  { title: 'Style Pro', what: 'Knows the rules and adds a finishing touch: a layer or an accessory. Elevate (level three) pieces.' },
  { title: 'Style Scientist', what: 'Knows the rules too, and breaks them on purpose with clashes that work. Elevate pieces.' },
  { title: 'Style Genius', what: 'Effortless: consistently great outfits he builds himself, with the most variety. Signature (level four) pieces.' },
];

export const IQ_UNLOCK = 10;
const WINDOW = 20;

export interface StyleIq {
  /** Outfits logged with a score. */
  count: number;
  /** Hidden (null) until 10 outfits, so one great outfit can't fake it. */
  iq: number | null;
  title: Title;
  /** Average match of the last 20, 0 to 100. */
  match: number;
  /** Outfits he can make from what he owns. */
  versatility: number;
  /** Different outfits among the last 20. */
  variety: number;
  /** Of the last 20: how many used level 2, 3 and 4 pieces. */
  tiers: { two: number; three: number; four: number };
  additions: number;
  strongClashes: number;
  /** Of the last 20: built himself and scoring 80 or more. */
  consistent: number;
  /** Why he holds this title, and what the next one needs. */
  why: string[];
  next: string[];
}

export function styleIq(log: LoggedOutfit[], owned: Record<string, string>): StyleIq {
  const scored = log.filter((o) => typeof o.points === 'number');
  const recent = scored.slice(0, WINDOW);
  const n = recent.length;
  const avg = (f: (o: LoggedOutfit) => number) => (n ? recent.reduce((s, o) => s + f(o), 0) / n : 0);
  const iqRaw = Math.round(avg((o) => o.points ?? 0));
  const match = Math.round(avg((o) => o.match ?? 0));
  const tiers = {
    two: recent.filter((o) => (o.tier ?? 1) >= 2).length,
    three: recent.filter((o) => (o.tier ?? 1) >= 3).length,
    four: recent.filter((o) => (o.tier ?? 1) >= 4).length,
  };
  const additions = recent.filter((o) => (o.additions ?? 0) > 0).length;
  const strongClashes = recent.filter((o) => o.strongClash).length;
  const consistent = recent.filter((o) => o.built && (o.match ?? 0) >= 80).length;
  const variety = new Set(recent.map((o) => [...o.pieceIds].sort().join('+'))).size;
  const versatility = outfitsFrom(owned).length;
  const unlocked = scored.length >= IQ_UNLOCK;
  const iq = unlocked ? iqRaw : null;

  // Titles follow the last 20 outfits, so a dip drops him back.
  const sculptor = unlocked && iqRaw >= 70 && tiers.two >= 5;
  const proOrSci = sculptor && iqRaw >= 85 && tiers.three >= 5;
  const genius = proOrSci && iqRaw >= 100 && tiers.four >= 5 && consistent >= 15 && variety >= 12;
  const scientist = strongClashes >= 3 && strongClashes >= additions / 2;
  const title: Title = genius ? 'Style Genius' : proOrSci ? (scientist ? 'Style Scientist' : 'Style Pro') : sculptor ? 'Style Sculptor' : 'Style Builder';

  const why: string[] = [];
  const next: string[] = [];
  if (!unlocked) {
    why.push(`Style IQ shows after ${IQ_UNLOCK} outfits. You've logged ${scored.length}.`);
    next.push(`Build and wear ${IQ_UNLOCK - scored.length} more outfit${IQ_UNLOCK - scored.length === 1 ? '' : 's'}.`);
  } else {
    why.push(`Your last ${n} outfits average ${match} for how well the pieces go together.`);
    if (tiers.two) why.push(`${tiers.two} of them used Range pieces or higher, which earn more points.`);
    if (additions) why.push(`${additions} had a finishing touch like a tie, pocket square, watch or sunglasses.`);
    if (strongClashes) why.push(`${strongClashes} had a clash that worked.`);
    if (title === 'Style Builder') {
      if (iqRaw < 70) next.push('Reach a Style IQ of 70.');
      if (tiers.two < 5) next.push(`Wear ${5 - tiers.two} more outfits with Range (level two) pieces.`);
      if (next.length === 0) next.push('Keep it up.');
    } else if (title === 'Style Sculptor') {
      if (iqRaw < 85) next.push('Reach a Style IQ of 85.');
      if (tiers.three < 5) next.push(`Wear ${5 - tiers.three} more outfits with Elevate (level three) pieces.`);
      next.push('Finishing touches lead to Style Pro; clashes that work lead to Style Scientist.');
    } else if (title !== 'Style Genius') {
      if (iqRaw < 100) next.push('Reach a Style IQ of 100.');
      if (tiers.four < 5) next.push(`Wear ${5 - tiers.four} more outfits with Signature (level four) pieces.`);
      if (consistent < 15) next.push(`Build ${15 - consistent} more of your own outfits that score 80 or more.`);
      if (variety < 12) next.push(`Wear ${12 - variety} more different outfits.`);
    } else {
      next.push('You are at the top. Keep your last 20 outfits at this level to stay here.');
    }
  }
  return { count: scored.length, iq, title, match, versatility, variety, tiers, additions, strongClashes, consistent, why, next };
}

/* ---------- Wear and tear ---------- */

/** Wears before the first "how is it holding up?", by kind of piece; then again every 18 wears. */
const FIRST_CHECK: Partial<Record<Zone, number>> = { top: 30, bottom: 50, jacket: 50, shoes: 50, belt: 60 };
export const CHECK_EVERY = 18;

/** The wear count at which this piece is next due a check, or null for pieces that don't wear out (watch, glasses). */
export function nextCheckAt(pieceId: string, lastCheckedAt: number): number | null {
  const zone = pieceById(pieceId)?.zone;
  const first = zone ? FIRST_CHECK[zone] : undefined;
  if (!first) return null;
  return lastCheckedAt < first ? first : lastCheckedAt + CHECK_EVERY;
}

export function dueForCheck(pieceId: string, wears: number, lastCheckedAt: number): boolean {
  const at = nextCheckAt(pieceId, lastCheckedAt);
  return at !== null && wears >= at;
}
