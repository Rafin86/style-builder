import { LEVEL_ONE, PRODUCTS } from './catalog';
import type { Level } from './celebrations';
import type { Budget, Product } from './types';

/**
 * Where a piece sits on the cutout. Each zone has a mask the same size and position as
 * Bizz's figures, so rolling to a piece lights up its dotted outline on whichever figure shows.
 */
export type Zone = 'top' | 'jacket' | 'bottom' | 'shoes' | 'belt' | 'watch' | 'tie' | 'pocket' | 'glasses';

/** The three occasions outfits are tagged with. */
export type Occasion = 'work' | 'drinks' | 'date';
export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'date', label: 'Date' },
];

/** Level four depends on which way his style leans (design doc, "Level four"). */
export type Lane = 'sartorial' | 'smart' | 'rugged' | 'street';
export const LANE_NAMES: Record<Lane, string> = {
  sartorial: 'Sartorial and classic',
  smart: 'Smart and business casual',
  rugged: 'Rugged and heritage',
  street: 'Street and edgy',
};
const LANE_OF_STYLE: Record<string, Lane> = {
  classic: 'sartorial', formal: 'sartorial', 'old-money': 'sartorial', mediterranean: 'sartorial', dandy: 'sartorial', 'dark-academia': 'sartorial', vintage: 'sartorial',
  'business-casual': 'smart', 'smart-casual': 'smart', preppy: 'smart', nautical: 'smart', minimalist: 'smart', normcore: 'smart', bohemian: 'smart',
  rugged: 'rugged', western: 'rugged', military: 'rugged', biker: 'rugged',
  streetwear: 'street', skater: 'street', techwear: 'street', athleisure: 'street', grunge: 'street', hipster: 'street',
};

/** His lane: from the first style he picked, smart and business casual until he picks one. */
export function laneFor(styles: string[]): Lane {
  for (const s of styles) if (LANE_OF_STYLE[s]) return LANE_OF_STYLE[s];
  return 'smart';
}

export interface Piece {
  id: string;
  name: string;
  level: Level;
  zone: Zone;
  /** Fit notes, in our own words. */
  why: string;
  colour: string;
  occasions: Occasion[];
}

const ZONE_OF_SLOT = { tee: 'top', bottom: 'bottom', jacket: 'jacket', shoes: 'shoes', belt: 'belt', watch: 'watch' } as const;

/** Which level each existing piece sits at, from the level table in the design doc. */
const LEVEL_OF: Record<string, Level> = { 'navy-blazer': 2, 'white-sneakers': 2, boots: 2, 'dress-shoes': 2, watch: 3 };

const OCCASIONS_OF: Record<string, Occasion[]> = {
  'white-tee': ['drinks', 'date'],
  'crew-sweater': ['work', 'drinks', 'date'],
  'oxford-shirt': ['work', 'drinks', 'date'],
  'white-dress-shirt': ['work'],
  chinos: ['work', 'drinks', 'date'],
  'dark-jeans': ['drinks', 'date'],
  'casual-jacket': ['drinks', 'date'],
  overcoat: ['work', 'date'],
  'charcoal-suit': ['work'],
  'navy-blazer': ['work', 'drinks', 'date'],
  'white-sneakers': ['drinks', 'date'],
  boots: ['drinks', 'date'],
  'dress-shoes': ['work'],
  'brown-belt': ['work', 'drinks', 'date'],
  watch: ['work', 'drinks', 'date'],
};

const FROM_LEVEL_ONE: Piece[] = LEVEL_ONE.map((i) => ({
  id: i.id,
  name: i.name,
  level: LEVEL_OF[i.id] ?? 1,
  zone: ZONE_OF_SLOT[i.slot],
  why: i.why,
  colour: i.colour,
  occasions: OCCASIONS_OF[i.id] ?? ['drinks'],
}));

/** Level three, Elevate: the step-ups that turn one outfit into three. */
const ELEVATE: Piece[] = [
  { id: 'loafers', name: 'Leather loafers', level: 3, zone: 'shoes', why: 'Brown leather penny loafers. Dress up chinos, dress down a suit.', colour: '#5A3A25', occasions: ['work', 'drinks', 'date'] },
  { id: 'ties', name: 'More ties', level: 3, zone: 'tie', why: 'Plain silk or knit ties in your palette. Tip of the tie ends at the belt.', colour: '#7A1F2B', occasions: ['work'] },
  { id: 'pocket-square', name: 'Pocket square', level: 3, zone: 'pocket', why: 'White linen to start. It should not match the tie exactly.', colour: '#F3EAD8', occasions: ['work', 'date'] },
  { id: 'sunglasses', name: 'Sunglasses', level: 3, zone: 'glasses', why: 'A classic shape that suits your face. Dark tortoise or black.', colour: '#2A2420', occasions: ['drinks', 'date'] },
  { id: 'second-suit', name: 'A second dark suit', level: 3, zone: 'jacket', why: 'Navy or another dark colour from your palette, never black. Tailored like the first.', colour: '#22304A', occasions: ['work', 'date'] },
];

/** Level four, Signature: what makes him stand out, by lane. */
const SIGNATURE: Record<Lane, Piece[]> = {
  sartorial: [
    { id: 'signature-suit', name: 'Signature suit', level: 4, zone: 'jacket', why: 'Three-piece, double-breasted, or a pattern like houndstooth or glen plaid, in a dark colour from your palette.', colour: '#3B3E46', occasions: ['work', 'date'] },
  ],
  smart: [
    { id: 'unstructured-blazer', name: 'Unstructured blazer', level: 4, zone: 'jacket', why: 'Soft shoulders, no padding. The heart of a signature outfit you repeat and riff on.', colour: '#6E6A64', occasions: ['work', 'drinks', 'date'] },
    { id: 'signature-accessory', name: 'Signature accessory', level: 4, zone: 'watch', why: 'One subtle thing that is yours, like a good watch or a signet ring.', colour: '#C9A86A', occasions: ['work', 'drinks', 'date'] },
  ],
  rugged: [
    { id: 'moto-jacket', name: 'Moto jacket', level: 4, zone: 'jacket', why: 'Suede or leather, cropped at the belt, snug in the shoulders.', colour: '#4A2E1E', occasions: ['drinks', 'date'] },
    { id: 'work-boots', name: 'Serious work boots', level: 4, zone: 'shoes', why: 'Leather, welted, made to be resoled.', colour: '#6B4630', occasions: ['drinks', 'date'] },
  ],
  street: [
    { id: 'bold-shoes', name: 'A bold pair of shoes', level: 4, zone: 'shoes', why: 'The shoe people notice first. Colour or shape, one statement at a time.', colour: '#D2642F', occasions: ['drinks', 'date'] },
    { id: 'statement-jacket', name: 'Statement jacket', level: 4, zone: 'jacket', why: 'A colour, texture or cut that stands out, over plain basics.', colour: '#5E6B3A', occasions: ['drinks', 'date'] },
    { id: 'rings-chains', name: 'Rings or a chain', level: 4, zone: 'watch', why: 'Stacked rings or one chain. Keep metals the same colour.', colour: '#C9A86A', occasions: ['drinks', 'date'] },
  ],
};

/** Every piece through level four, in order, for one lane. */
export function allPieces(lane: Lane): Piece[] {
  return [...FROM_LEVEL_ONE, ...ELEVATE, ...SIGNATURE[lane]].sort((a, b) => a.level - b.level);
}

/** Every piece any lane can have, for lookups by id. */
const EVERY_PIECE: Piece[] = [...FROM_LEVEL_ONE, ...ELEVATE, ...Object.values(SIGNATURE).flat()];

export function pieceById(id: string): Piece | undefined {
  return EVERY_PIECE.find((p) => p.id === id);
}

/** The pieces one level adds. */
export function levelPieces(level: Level, lane: Lane): Piece[] {
  return allPieces(lane).filter((p) => p.level === level);
}

/** Everything up to and including a level: what its piece count counts and its roller shows. */
export function piecesThrough(level: Level, lane: Lane): Piece[] {
  return allPieces(lane).filter((p) => p.level <= level);
}

export type PieceStatus = 'owned' | 'next' | 'locked';
export const STATUS_LABEL: Record<PieceStatus, string> = { owned: 'Owned', next: 'Next piece', locked: 'Locked' };

/**
 * Owned pieces are owned. The next piece is the first one he doesn't own yet on the level
 * he has reached; everything else waits its turn.
 */
export function statusesFor(pieces: Piece[], owned: Record<string, string>, reached: Level): PieceStatus[] {
  const next = pieces.findIndex((p) => !owned[p.id] && p.level <= reached);
  return pieces.map((p, i) => (owned[p.id] ? 'owned' : i === next ? 'next' : 'locked'));
}

/** The level he is on. Range opens through the level-up screens, then each level opens once he owns everything below it. */
export function reachedLevel(owned: Record<string, string>, lane: Lane, levelTwoUnlocked: boolean, styleChosen: boolean): Level {
  const ownsAll = (l: Level) => piecesThrough(l, lane).every((p) => owned[p.id]);
  if (!levelTwoUnlocked) return 1;
  if (!styleChosen || !ownsAll(2)) return 2;
  if (!ownsAll(3)) return 3;
  return 4;
}

/** Progress for one level: only the new pieces that level adds, not the ones carried over from below. */
export function levelCount(level: Level, lane: Lane, owned: Record<string, string>): { owned: number; total: number } {
  const pieces = piecesThrough(level, lane).filter((p) => p.level === level);
  return { owned: pieces.filter((p) => owned[p.id]).length, total: pieces.length };
}

/** A budget pick (the best piece within budget, or the cheapest if none fits) and an upgrade pick (the best piece above it). */
export function picksFor(pieceId: string, budget: Budget): { budget?: Product; upgrade?: Product } {
  const all = PRODUCTS.filter((p) => p.itemId === pieceId).sort((a, b) => a.price - b.price);
  if (all.length === 0) return {};
  const inBudget = all.filter((p) => p.price <= budget.perPiece);
  const budgetPick = inBudget.length ? inBudget[inBudget.length - 1] : all[0];
  const above = all.filter((p) => p.price > budgetPick.price);
  return { budget: budgetPick, upgrade: above.length ? above[above.length - 1] : undefined };
}

/** One outfit recipe: a list of slots, each filled by the first piece he owns from its list. */
interface Recipe {
  id: string;
  name: string;
  occasions: Occasion[];
  needs: string[][];
  extras?: string[][];
}

const RECIPES: Recipe[] = [
  { id: 'suited', name: 'Suited up', occasions: ['work'], needs: [['white-dress-shirt', 'oxford-shirt'], ['charcoal-suit', 'second-suit', 'signature-suit'], ['dress-shoes', 'loafers']], extras: [['ties'], ['brown-belt'], ['watch', 'signature-accessory'], ['pocket-square']] },
  { id: 'blazer-chinos', name: 'Blazer and chinos', occasions: ['work', 'date'], needs: [['oxford-shirt', 'white-dress-shirt', 'crew-sweater'], ['chinos'], ['navy-blazer', 'unstructured-blazer'], ['loafers', 'dress-shoes', 'boots']], extras: [['brown-belt'], ['watch', 'signature-accessory']] },
  { id: 'knit-office', name: 'Knit for the office', occasions: ['work'], needs: [['crew-sweater'], ['oxford-shirt', 'white-dress-shirt'], ['chinos'], ['loafers', 'dress-shoes', 'boots']], extras: [['brown-belt'], ['watch']] },
  { id: 'jacket-jeans', name: 'Jacket and dark jeans', occasions: ['drinks', 'date'], needs: [['oxford-shirt', 'white-tee', 'crew-sweater'], ['dark-jeans'], ['casual-jacket', 'moto-jacket', 'statement-jacket'], ['boots', 'work-boots', 'white-sneakers', 'bold-shoes']], extras: [['brown-belt'], ['watch', 'signature-accessory', 'rings-chains'], ['sunglasses']] },
  { id: 'blazer-jeans', name: 'Blazer over jeans', occasions: ['drinks', 'date'], needs: [['white-tee', 'oxford-shirt'], ['dark-jeans'], ['navy-blazer', 'unstructured-blazer'], ['white-sneakers', 'boots', 'loafers']], extras: [['brown-belt'], ['watch'], ['pocket-square']] },
  { id: 'easy-drinks', name: 'Tee and jeans, done right', occasions: ['drinks'], needs: [['white-tee'], ['dark-jeans', 'chinos'], ['white-sneakers', 'boots', 'bold-shoes']], extras: [['brown-belt'], ['watch', 'rings-chains'], ['sunglasses']] },
  { id: 'date-knit', name: 'Sweater and chinos', occasions: ['date', 'drinks'], needs: [['crew-sweater'], ['chinos', 'dark-jeans'], ['boots', 'loafers', 'white-sneakers']], extras: [['overcoat'], ['watch']] },
];

export interface Outfit {
  key: string;
  name: string;
  occasions: Occasion[];
  pieceIds: string[];
}

/**
 * Every outfit he can make from what he owns, each slot taking one owned piece in turn,
 * optionally only those for one occasion.
 */
export function outfitsFrom(owned: Record<string, string>, occasion?: Occasion): Outfit[] {
  const out: Outfit[] = [];
  for (const r of RECIPES) {
    if (occasion && !r.occasions.includes(occasion)) continue;
    const options = r.needs.map((slot) => slot.filter((id) => owned[id]));
    if (options.some((o) => o.length === 0)) continue;
    const extras = (r.extras ?? []).map((slot) => slot.find((id) => owned[id])).filter((id): id is string => Boolean(id));
    // Every combination, but no more than a dozen per recipe.
    let combos: string[][] = [[]];
    for (const o of options) combos = combos.flatMap((c) => o.map((id) => [...c, id])).slice(0, 12);
    for (const c of combos) out.push({ key: `${r.id}:${c.join('+')}`, name: r.name, occasions: r.occasions, pieceIds: [...c, ...extras] });
  }
  return out;
}
