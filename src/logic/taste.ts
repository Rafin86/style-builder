import { PRODUCTS } from './catalog';
import { pieceById } from './pieces';
import { hexToHsl, isNeutral } from './styleiq';
import type { Product } from './types';

/*
 * The taste game, from Daniel's Dec 11 UX notes: one example piece at a time.
 * Swipe right: love it. Swipe left starting on the top half of the card: too expensive.
 * Swipe left starting on the bottom half: not for me. No buttons, no questions after a no.
 * After "too expensive" the next card is about 15 percent cheaper. After "not for me" the next
 * card changes colour; a second "not for me" after a colour change means it's the style, so the
 * next keeps that colour and changes the style. A colour he loves carries over to other categories.
 */

export type Verdict = 'love' | 'price' | 'style';

export interface Swipe {
  productId: string;
  verdict: Verdict;
}

/** A plain colour name for a swatch, for "Your style". */
export function colourName(hex: string): string {
  const { h, s, l } = hexToHsl(hex);
  if (l > 0.9) return 'White';
  if (l > 0.8 && s < 0.5) return 'Cream';
  if (l < 0.14) return 'Black';
  if (s < 0.12) return 'Grey';
  if (h >= 200 && h <= 250) return l < 0.4 ? 'Navy' : 'Blue';
  if (h >= 15 && h <= 50) return l < 0.45 ? 'Brown' : s < 0.5 ? 'Tan' : 'Orange';
  if (h >= 50 && h <= 75) return s < 0.45 ? 'Olive' : 'Yellow';
  if (h > 75 && h < 170) return 'Green';
  if (h >= 170 && h < 200) return 'Teal';
  if (h > 250 && h < 300) return 'Purple';
  if (h >= 300 && h < 345) return 'Pink';
  return l < 0.4 ? 'Burgundy' : 'Red';
}

function hueGap(a: string, b: string): number {
  const d = Math.abs(hexToHsl(a).h - hexToHsl(b).h) % 360;
  return d > 180 ? 360 - d : d;
}

/** Same colour family: the same name, or two colours close in hue and lightness. */
function sameColour(a: string, b: string): boolean {
  if (colourName(a) === colourName(b)) return true;
  if (isNeutral(a) !== isNeutral(b)) return false;
  return hueGap(a, b) < 25 && Math.abs(hexToHsl(a).l - hexToHsl(b).l) < 0.15;
}

function zoneOf(p: Product) {
  return pieceById(p.itemId)?.zone;
}

/** Colours he loves, most loved first, leaving out any he removed. */
export function lovedColours(swipes: Swipe[], removed: string[] = []): { name: string; hex: string; count: number }[] {
  const out = new Map<string, { name: string; hex: string; count: number }>();
  for (const s of swipes) {
    if (s.verdict !== 'love') continue;
    const p = PRODUCTS.find((x) => x.id === s.productId);
    if (!p) continue;
    const name = colourName(p.colour);
    if (removed.includes(name)) continue;
    const e = out.get(name) ?? { name, hex: p.colour, count: 0 };
    e.count += 1;
    out.set(name, e);
  }
  return [...out.values()].sort((a, b) => b.count - a.count);
}

/** The next card to show, from the pieces his level offers, or null when he's seen them all. */
export function nextCard(itemIds: string[], swipes: Swipe[], removedColours: string[] = []): Product | null {
  const seen = new Set(swipes.map((s) => s.productId));
  const pool = PRODUCTS.filter((p) => itemIds.includes(p.itemId) && !seen.has(p.id));
  if (pool.length === 0) return null;
  const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
  const last = swipes.length ? swipes[swipes.length - 1] : null;
  const lastP = last ? byId(last.productId) : undefined;

  if (last && lastP) {
    if (last.verdict === 'price') {
      // About 15 percent cheaper: the same piece first, then the same kind of piece.
      const cheaper = (p: Product) => p.price <= lastP.price * 0.85;
      const pick =
        pool.filter((p) => p.itemId === lastP.itemId && cheaper(p)).sort((a, b) => b.price - a.price)[0] ??
        pool.filter((p) => zoneOf(p) === zoneOf(lastP) && cheaper(p)).sort((a, b) => b.price - a.price)[0];
      if (pick) return pick;
    }
    if (last.verdict === 'style') {
      const before = swipes.length > 1 ? swipes[swipes.length - 2] : null;
      const beforeP = before ? byId(before.productId) : undefined;
      const colourChanged = before?.verdict === 'style' && beforeP && !sameColour(beforeP.colour, lastP.colour);
      if (colourChanged) {
        // Two no's across two colours: it's the style. Same colour, different piece.
        const pick =
          pool.find((p) => sameColour(p.colour, lastP.colour) && p.itemId !== lastP.itemId && zoneOf(p) === zoneOf(lastP)) ??
          pool.find((p) => sameColour(p.colour, lastP.colour) && p.itemId !== lastP.itemId) ??
          pool.find((p) => p.itemId !== lastP.itemId);
        if (pick) return pick;
      } else {
        // First no: try another colour of the same kind of piece.
        const pick =
          pool.find((p) => p.itemId === lastP.itemId && !sameColour(p.colour, lastP.colour)) ??
          pool.find((p) => zoneOf(p) === zoneOf(lastP) && !sameColour(p.colour, lastP.colour));
        if (pick) return pick;
      }
    }
  }

  // Otherwise move to another kind of piece, favouring colours he loves.
  const loved = lovedColours(swipes, removedColours).map((c) => c.name);
  const lastZone = lastP ? zoneOf(lastP) : undefined;
  const scoreOf = (p: Product) => (loved.includes(colourName(p.colour)) ? 2 : 0) + (zoneOf(p) !== lastZone ? 1 : 0);
  return [...pool].sort((a, b) => scoreOf(b) - scoreOf(a))[0];
}

/** A loved suggestion on the shopping list. */
export interface ListItem {
  product: Product;
  /** Within his per-piece budget now, or one to save up for. */
  inBudget: boolean;
}

/**
 * The shopping list: every piece he swiped "love it" on and doesn't own yet, sorted by budget
 * tier. Within budget comes first, the pricier ones on top, because when there's extra
 * money the more expensive piece gets priority. Then the ones to save up for, cheapest first.
 */
export function shoppingList(swipes: Swipe[], owned: Record<string, string>, perPiece: number): ListItem[] {
  const loved = new Set(swipes.filter((s) => s.verdict === 'love').map((s) => s.productId));
  const items = PRODUCTS.filter((p) => loved.has(p.id) && !owned[p.itemId]);
  // One per piece: the last one he loved for it wins a place, the others are the same need.
  const byPiece = new Map<string, Product>();
  for (const p of items) if (!byPiece.has(p.itemId) || p.price <= perPiece) byPiece.set(p.itemId, p);
  const list = [...byPiece.values()].map((product) => ({ product, inBudget: product.price <= perPiece }));
  return [...list.filter((x) => x.inBudget).sort((a, b) => b.product.price - a.product.price), ...list.filter((x) => !x.inBudget).sort((a, b) => a.product.price - b.product.price)];
}
