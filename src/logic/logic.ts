import { LEVEL_ONE, SHOP, pieceById } from './catalog';
import { toLab } from './season';
import type { Category, ShopItem, SwipeKind } from './types';

/** His call on a piece he owns, from the wardrobe check (Daniel, Dec 30). */
export type Verdict = 'keep' | 'alter' | 'replace';
export type FitCheck = Record<string, { verdict: Verdict; note?: string }>;

/**
 * What counts toward his wardrobe: everything he owns except pieces he marked Replace, which go back on the gap list
 * (Daniel, Dec 30). A piece to alter still counts, since it stays in the wardrobe once the tailor has it right.
 */
export function keptOwned<T>(owned: Record<string, T>, fitCheck: FitCheck | undefined): Record<string, T> {
  if (!fitCheck) return owned;
  const out: Record<string, T> = {};
  for (const [id, v] of Object.entries(owned)) if (fitCheck[id]?.verdict !== 'replace') out[id] = v;
  return out;
}

/** The classic neutrals a Level One wardrobe is built on, which go with any palette. */
export const WARDROBE_NEUTRALS: { name: string; hex: string }[] = [
  { name: 'White', hex: '#F4F4F1' },
  { name: 'Off-white', hex: '#E9E2D2' },
  { name: 'Light blue', hex: '#AFC6DE' },
  { name: 'Light grey', hex: '#BDBEBE' },
  { name: 'Charcoal', hex: '#3E4247' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Indigo denim', hex: '#2B3A55' },
  { name: 'Khaki', hex: '#C3B091' },
  { name: 'Black', hex: '#1B1B1B' },
];

export type ColourFit = { kind: 'leather' | 'avoid' | 'palette' | 'neutral' | 'near' | 'outside'; match?: string };

/**
 * How a piece's colour sits with his palette, for the wardrobe check (Daniel, Dec 30: "check the items... if the
 * color, that they fit the color palette"). Shoes and belts are judged as leather, not by palette. Otherwise the
 * closest of his colours, his colours to avoid and the classic neutrals decides it.
 */
export function colourFit(hexColour: string, palette: { colours: string[]; avoid: string[] }, category: Category): ColourFit {
  if (category === 'shoes' || category === 'extra') return { kind: 'leather' };
  const lab = (h: string) => {
    const n = parseInt(h.replace('#', '').slice(0, 6), 16);
    return toLab([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  };
  const c = lab(hexColour);
  const dist = (h: string) => {
    const o = lab(h);
    return Math.hypot(c.L - o.L, c.a - o.a, c.b - o.b);
  };
  const best = (list: string[]) => list.reduce<{ hex: string; d: number } | null>((m, h) => (m && m.d <= dist(h) ? m : { hex: h, d: dist(h) }), null);
  const mine = best(palette.colours);
  const avoid = best(palette.avoid);
  const neutral = WARDROBE_NEUTRALS.reduce<{ name: string; d: number } | null>((m, n) => (m && m.d <= dist(n.hex) ? m : { name: n.name, d: dist(n.hex) }), null);
  if (avoid && avoid.d <= 15 && (!mine || avoid.d < mine.d)) return { kind: 'avoid', match: avoid.hex };
  if (mine && mine.d <= 15) return { kind: 'palette', match: mine.hex };
  if (neutral && neutral.d <= 14) return { kind: 'neutral', match: neutral.name };
  if (mine && mine.d <= 25) return { kind: 'near', match: mine.hex };
  return { kind: 'outside', match: mine?.hex };
}

/** How much of each level's wardrobe he owns, by level. Only Level One has its pieces so far. */
export function levelWardrobes(owned: Record<string, unknown>): { have: number; need: number }[] {
  return [{ have: LEVEL_ONE.filter((p) => owned[p.id]).length, need: LEVEL_ONE.length }];
}

/** Sum of his top prices for every level one piece he doesn't own yet. */
export function foundationTotal(topPrices: Record<string, number>, owned: Record<string, unknown>): number {
  return LEVEL_ONE.filter((p) => !owned[p.id]).reduce((sum, p) => sum + (topPrices[p.id] ?? p.suggestedTop), 0);
}

/** Months until the foundation is complete, after what he's already saved. */
export function monthsToGoal(total: number, monthly: number, saved: number): number | null {
  const left = Math.max(0, total - saved);
  if (left === 0) return 0;
  if (!monthly || monthly <= 0) return null;
  return Math.ceil(left / monthly);
}

/** Build an outfit unlocks at one top, one bottom and one pair of shoes. */
export function outfitUnlocked(owned: Record<string, unknown>): boolean {
  const has = (c: Category) => LEVEL_ONE.some((p) => p.category === c && owned[p.id]);
  return has('top') && has('bottom') && has('shoes');
}

/** Which of the four swipes: the side picks yes or no, where the finger started picks which one. */
export function swipeKind(dx: number, startedInTopHalf: boolean): SwipeKind {
  if (dx > 0) return startedInTopHalf ? 'wish' : 'saved';
  return startedInTopHalf ? 'pricey' : 'nope';
}

export type Taste = { colour: Record<string, number>; style: Record<string, number> };

export function learn(taste: Taste, item: ShopItem, kind: SwipeKind): Taste {
  const w = kind === 'wish' ? 2 : kind === 'saved' ? 1 : kind === 'nope' ? -1 : 0;
  return {
    colour: { ...taste.colour, [item.colour]: (taste.colour[item.colour] ?? 0) + w },
    style: { ...taste.style, [item.style]: (taste.style[item.style] ?? 0) + w },
  };
}

/**
 * The next card. Missing pieces first, within his top price, ordered by taste.
 * After "too pricey" it looks for the same piece about 15% cheaper; after "don't love it"
 * it tries the same piece in another colour, then another style.
 */
/** Listings that show garment measurements fit better than a named fit, which beats plain S to XXL. */
const FIT_RANK = { chart: 2, named: 1, generic: 0 } as const;

/** Pieces where the colour is the piece itself, so his palette doesn't decide. */
const COLOUR_IS_THE_PIECE = new Set(['white-tee', 'white-dress-shirt', 'white-sneakers']);

const labOf = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return toLab([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
};
const dE = (x: { L: number; a: number; b: number }, y: { L: number; a: number; b: number }) =>
  Math.hypot(x.L - y.L, x.a - y.a, x.b - y.b);

/**
 * 1 when an item's colour suits his palette (white pieces always do), 0 when it doesn't, and 0.5 when we can't tell.
 * In palette means close to one of his colours, or a quiet neutral that isn't close to a colour to avoid.
 */
export function paletteFit(item: ShopItem, palette?: string[], avoid?: string[]): number {
  if (COLOUR_IS_THE_PIECE.has(item.pieceId)) return 1;
  if (!palette?.length || !item.hex) return 0.5;
  const c = labOf(item.hex);
  if (palette.some((p) => dE(c, labOf(p)) < 30)) return 1;
  const nearAvoid = (avoid ?? []).some((p) => dE(c, labOf(p)) < 15);
  if (!nearAvoid && Math.hypot(c.a, c.b) < 15) return 1;
  return 0;
}

export function nextItem(opts: {
  seen: Set<string>;
  owned: Record<string, unknown>;
  topPrices: Record<string, number>;
  taste: Taste;
  last?: { item: ShopItem; kind: SwipeKind };
  overBudget?: boolean;
  onlyPiece?: string;
  /** His palette's colours and the colours it says to avoid, as hex. */
  palette?: string[];
  avoid?: string[];
}): ShopItem | null {
  const limit = (pieceId: string) => {
    const top = opts.topPrices[pieceId] ?? pieceById(pieceId)?.suggestedTop ?? 0;
    return opts.overBudget ? top * 1.25 : top;
  };
  let pool = SHOP.filter((s) => !opts.seen.has(s.id) && !opts.owned[s.pieceId] && s.price <= limit(s.pieceId));
  if (opts.onlyPiece) pool = pool.filter((s) => s.pieceId === opts.onlyPiece);
  if (!pool.length) return null;
  const last = opts.last;
  if (last?.kind === 'pricey') {
    const cheaper = pool.filter((s) => s.pieceId === last.item.pieceId && s.price <= last.item.price * 0.85);
    if (cheaper.length) return cheaper.sort((a, b) => b.price - a.price)[0];
  }
  if (last?.kind === 'nope') {
    const same = pool.filter((s) => s.pieceId === last.item.pieceId);
    const otherColour = same
      .filter((s) => s.colour !== last.item.colour && s.style === last.item.style)
      .sort((a, b) => paletteFit(b, opts.palette, opts.avoid) - paletteFit(a, opts.palette, opts.avoid))[0];
    if (otherColour) return otherColour;
    const otherStyle = same.find((s) => s.style !== last.item.style);
    if (otherStyle) return otherStyle;
  }
  const score = (s: ShopItem) => (opts.taste.colour[s.colour] ?? 0) + (opts.taste.style[s.style] ?? 0);
  const order = LEVEL_ONE.map((p) => p.id);
  const fitIn = (s: ShopItem) => paletteFit(s, opts.palette, opts.avoid);
  return [...pool].sort(
    (a, b) =>
      fitIn(b) - fitIn(a) ||
      FIT_RANK[b.fitInfo ?? 'generic'] - FIT_RANK[a.fitInfo ?? 'generic'] ||
      score(b) - score(a) ||
      order.indexOf(a.pieceId) - order.indexOf(b.pieceId),
  )[0];
}

/** How many outfits this piece makes once all of level one is in the wardrobe. */
export function worksInLevel(pieceId: string): number {
  return worksIn(pieceId, Object.fromEntries(LEVEL_ONE.map((p) => [p.id, 'yes'])));
}

/** "Works in N outfits": how many outfits this piece makes with what he owns. */
export function worksIn(pieceId: string, owned: Record<string, unknown>): number {
  const cat = pieceById(pieceId)?.category;
  // Its own slot is filled by this piece, so only the other slots count what he owns.
  const count = (c: Category) => (c === cat ? 1 : LEVEL_ONE.filter((p) => p.category === c && owned[p.id]).length);
  if (cat === 'extra') return count('top') * count('bottom') * count('shoes');
  return count('top') * count('bottom') * count('shoes');
}

const listNames = (names: string[]) =>
  names.length <= 1 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

/**
 * The "why it works" line on a swipe card, built only from checks the picker actually made:
 * his palette, his top price, the outfits it makes and what the listing says about fit, then his taste.
 * At most three short sentences, so it stays one faint line or two.
 */
export function whyItWorks(
  item: ShopItem,
  ctx: {
    paletteName?: string;
    palette?: string[];
    avoid?: string[];
    topPrice?: number;
    owned: Record<string, unknown>;
    taste: Taste;
  },
): string {
  const out: string[] = [];
  if (COLOUR_IS_THE_PIECE.has(item.pieceId)) out.push('White goes with every palette.');
  else if (ctx.paletteName && paletteFit(item, ctx.palette, ctx.avoid) === 1) out.push(`Suits your ${ctx.paletteName} palette.`);
  if (ctx.topPrice && item.price <= ctx.topPrice) out.push(`Under your $${ctx.topPrice} top price.`);
  const n = worksIn(item.pieceId, ctx.owned);
  const cat = pieceById(item.pieceId)?.category;
  if (n > 0) {
    const others = LEVEL_ONE.filter((p) => p.category !== cat && p.category !== 'extra' && ctx.owned[p.id]).map((p) => p.name.toLowerCase());
    out.push(`Goes with your ${listNames(others)} in ${n} outfit${n === 1 ? '' : 's'}.`);
  } else {
    out.push(`Fits ${worksInLevel(item.pieceId)} level one outfits.`);
  }
  if (item.fitInfo === 'chart') out.push('Lists garment measurements to check against yours.');
  else if (item.fitInfo === 'named') out.push(`Lists a ${item.fit} fit.`);
  if ((ctx.taste.colour[item.colour] ?? 0) > 0) out.push(`You've liked ${item.colour} before.`);
  return out.slice(0, 3).join(' ');
}

/**
 * For you (Daniel, Dec 18): ready-to-buy picks chosen from what the app already knows. One item for each Level One
 * piece he doesn't own yet, never over the most he said he'd pay for it (his budget for that piece): the dearest
 * item that still fits, closest to his palette on a tie, and the row ordered from the dearest down.
 * Sizing joins the criteria once measuring is in. Today's catalogue is example items, so nothing links to a store yet.
 */
export function forYouPicks(
  shop: ShopItem[],
  owned: Record<string, unknown>,
  topPrices: Record<string, number>,
  palette: string[],
  limit = 6,
): ShopItem[] {
  const lab = (hex: string) => {
    const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
    return toLab([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  };
  const pal = palette.map(lab);
  const near = (hex?: string) => {
    if (!hex || !pal.length) return 0;
    const a = lab(hex);
    return Math.min(...pal.map((b) => Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b)));
  };
  const picks: ShopItem[] = [];
  for (const piece of LEVEL_ONE) {
    if (owned[piece.id]) continue;
    const cap = topPrices[piece.id] ?? piece.suggestedTop;
    const fits = shop.filter((s) => s.pieceId === piece.id && s.price <= cap);
    if (!fits.length) continue;
    // The best he can afford comes first (Daniel, Dec 18): the dearest item within his limit, then the palette.
    fits.sort((x, y) => y.price - x.price || near(x.hex) - near(y.hex));
    picks.push(fits[0]);
  }
  return picks.sort((x, y) => y.price - x.price).slice(0, limit);
}
