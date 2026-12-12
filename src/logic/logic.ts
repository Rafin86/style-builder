import { LEVEL_ONE, SHOP, pieceById } from './catalog';
import type { Category, ShopItem, SwipeKind } from './types';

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
export function nextItem(opts: {
  seen: Set<string>;
  owned: Record<string, unknown>;
  topPrices: Record<string, number>;
  taste: Taste;
  last?: { item: ShopItem; kind: SwipeKind };
  overBudget?: boolean;
  onlyPiece?: string;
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
    const otherColour = same.find((s) => s.colour !== last.item.colour && s.style === last.item.style);
    if (otherColour) return otherColour;
    const otherStyle = same.find((s) => s.style !== last.item.style);
    if (otherStyle) return otherStyle;
  }
  const score = (s: ShopItem) => (opts.taste.colour[s.colour] ?? 0) + (opts.taste.style[s.style] ?? 0);
  const order = LEVEL_ONE.map((p) => p.id);
  return [...pool].sort((a, b) => score(b) - score(a) || order.indexOf(a.pieceId) - order.indexOf(b.pieceId))[0];
}

/** "Works in N outfits": how many outfits this piece makes with what he owns. */
export function worksIn(pieceId: string, owned: Record<string, unknown>): number {
  const cat = pieceById(pieceId)?.category;
  const count = (c: Category) => LEVEL_ONE.filter((p) => p.category === c && (owned[p.id] || p.id === pieceId)).length;
  if (cat === 'extra') return count('top') * count('bottom') * count('shoes');
  return count('top') * count('bottom') * count('shoes');
}
