import { DAILY_AFFIRMATIONS, FOUR_OUTFITS, LEVEL_GROUPS, LEVEL_ONE, PRODUCTS, QUESTIONS, TEMPLATES } from './catalog';
import type { Budget, LevelItem, OutfitCheck, Product, Slot, StoreAlert, StyleTemplate } from './types';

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

/** Ranks style templates against the this-or-that answers (question id -> option id). */
export function rankTemplates(answers: Record<string, string>): StyleTemplate[] {
  const counts = new Map<string, number>();
  for (const q of QUESTIONS) {
    const opt = q.options.find((o) => o.id === answers[q.id]);
    for (const tag of opt?.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const score = (t: StyleTemplate) => t.tags.reduce((s, tag) => s + (counts.get(tag) ?? 0), 0);
  return TEMPLATES.map((t, i) => ({ t, s: score(t), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.t);
}

/** Top three templates to show as cards. */
export function templateChoices(answers: Record<string, string>): StyleTemplate[] {
  return rankTemplates(answers).slice(0, 3);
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
