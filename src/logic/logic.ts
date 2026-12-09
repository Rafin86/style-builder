import { ABOUT_QUESTIONS, DAILY_AFFIRMATIONS, FOUR_OUTFITS, LEVEL_GROUPS, LEVEL_ONE, PRODUCTS, STYLES, SWIPE_OUTFITS, TEMPLATES } from './catalog';
import type { Budget, LevelItem, OutfitCheck, Product, Slot, StoreAlert, StyleOption, StyleTemplate, SwipeOutfit } from './types';

/** Products for one level item, split into ones that fit the budget and ones hidden for cost. */
export function productsFor(itemId: string, budget: Budget): { shown: Product[]; hidden: Product[] } {
  const all = PRODUCTS.filter((p) => p.itemId === itemId);
  const shown = all.filter((p) => p.price <= budget.perPiece).sort((a, b) => b.price - a.price);
  const hidden = all.filter((p) => p.price > budget.perPiece);
  return { shown, hidden };
}

export function itemById(id: string): LevelItem | undefined {
  return LEVEL_ONE.find((i) => i.id === id);
}

export function itemForSlot(slot: Slot): LevelItem | undefined {
  return LEVEL_ONE.find((i) => i.slot === slot);
}

export interface Progress {
  owned: number;
  total: number;
  missing: LevelItem[];
  complete: boolean;
}

export function levelProgress(owned: Record<string, string>): Progress {
  const missing = LEVEL_ONE.filter((i) => !owned[i.id]);
  return {
    owned: LEVEL_ONE.length - missing.length,
    total: LEVEL_ONE.length,
    missing,
    complete: missing.length === 0,
  };
}

/** Level one pieces grouped for the checklist, in display order. */
export function levelGroups(): { group: LevelItem['group']; items: LevelItem[] }[] {
  return LEVEL_GROUPS.map((group) => ({ group, items: LEVEL_ONE.filter((i) => i.group === group) }));
}

export interface OutfitStatus {
  outfit: OutfitCheck;
  have: number;
  total: number;
  complete: boolean;
}

/** How far along each of Kevin Samuels' four basic outfits is. */
export function outfitStatus(owned: Record<string, string>): OutfitStatus[] {
  return FOUR_OUTFITS.map((outfit) => {
    const have = outfit.itemIds.filter((id) => owned[id]).length;
    return { outfit, have, total: outfit.itemIds.length, complete: have === outfit.itemIds.length };
  });
}

/** A practice "nearby store" alert: the first missing piece with an in-budget product. */
export function pickStoreAlert(owned: Record<string, string>, budget: Budget): StoreAlert | null {
  for (const item of levelProgress(owned).missing) {
    const { shown } = productsFor(item.id, budget);
    if (shown.length > 0) {
      // The cheapest in-budget option is the one "in stock nearby".
      const product = [...shown].sort((a, b) => a.price - b.price)[0];
      return { itemId: item.id, product, distanceMi: 0.3 };
    }
  }
  return null;
}

/** Answers to the "tell us about you" questionnaire: question id -> picked option ids. */
export type About = Record<string, string[]>;

function picked(about: About) {
  return ABOUT_QUESTIONS.flatMap((q) => q.options.filter((o) => (about[q.id] ?? []).includes(o.id)));
}

/** All styles, the ones your answers point to first. */
export function suggestedStyles(about: About): { style: StyleOption; suggested: boolean }[] {
  const counts = new Map<string, number>();
  for (const o of picked(about)) for (const id of o.suggests) counts.set(id, (counts.get(id) ?? 0) + 1);
  return STYLES.map((style, i) => ({ style, n: counts.get(style.id) ?? 0, i }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map(({ style, n }) => ({ style, suggested: n > 0 }));
}

export const FEED_MIN = 6;
export const FEED_MAX = 12;

/**
 * The whole outfits you swipe on: ones in the styles you picked, ordered so the parts of
 * your life you told us about come first. Kept short so the game never drags.
 */
export function swipeFeed(about: About, styles: string[]): SwipeOutfit[] {
  const contexts = new Set(picked(about).flatMap((o) => o.contexts));
  const scored = SWIPE_OUTFITS.map((o, i) => {
    const styleHits = o.styles.filter((s) => styles.includes(s)).length;
    const contextHits = o.contexts.filter((c) => contexts.has(c)).length;
    return { o, styleHits, score: styleHits * 3 + contextHits, i };
  }).sort((a, b) => b.score - a.score || a.i - b.i);
  const inStyle = scored.filter((x) => x.styleHits > 0);
  const fill = scored.filter((x) => x.styleHits === 0 && x.score > 0);
  const feed = [...inStyle, ...fill].slice(0, Math.max(FEED_MIN, Math.min(FEED_MAX, inStyle.length)));
  return feed.map((x) => x.o);
}

/** Ranks the level two templates from the styles you picked and the outfits you swiped right on. */
export function rankTemplates(styles: string[], likes: string[] = []): StyleTemplate[] {
  const counts = new Map<string, number>();
  const add = (styleId: string) => {
    for (const tag of STYLES.find((s) => s.id === styleId)?.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  };
  styles.forEach(add);
  for (const id of likes) SWIPE_OUTFITS.find((o) => o.id === id)?.styles.forEach(add);
  const score = (t: StyleTemplate) => t.tags.reduce((s, tag) => s + (counts.get(tag) ?? 0), 0);
  return TEMPLATES.map((t, i) => ({ t, s: score(t), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.t);
}

/** Top three templates to show as cards. */
export function templateChoices(styles: string[], likes: string[] = []): StyleTemplate[] {
  return rankTemplates(styles, likes).slice(0, 3);
}

export function formatMoney(n: number): string {
  return `$${n.toLocaleString('en-US')}`;
}

/** The same affirmation all day, a new one each day. */
export function affirmationFor(date: Date): string {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000);
  return DAILY_AFFIRMATIONS[day % DAILY_AFFIRMATIONS.length];
}
