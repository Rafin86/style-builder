import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BUDGET } from '@/logic/catalog';
import type { Level } from '@/logic/celebrations';
import { outfitsFrom, pieceById, type Occasion } from '@/logic/pieces';
import { scoreOutfit } from '@/logic/styleiq';
import type { Swipe, Verdict } from '@/logic/taste';
import type { Budget, StoreAlert } from '@/logic/types';

/** One outfit he wore, logged from Outfits or Today. */
export interface Worn {
  /** ISO date and time it was logged. */
  at: string;
  name: string;
  pieceIds: string[];
  occasion: Occasion | null;
  /** Style IQ scoring: filled in when it's logged. */
  match?: number;
  points?: number;
  tier?: Level;
  additions?: number;
  strongClash?: boolean;
  clashIds?: string[];
  /** He built it himself in "Design today's outfit", rather than taking a suggestion. */
  built?: boolean;
}

/** A retired favourite in the Hall of Fame. */
export interface Retired {
  pieceId: string;
  name: string;
  colour: string;
  wears: number;
  /** ISO date it was replaced. */
  retiredAt: string;
  photo: string | null;
}

/** Why a piece is tagged for replacing: it wore out (asked after heavy wear), or he chose Replace himself. */
export type ReplaceWhy = 'worn-out' | 'replace';

/** A move queued for the avatar on the next home screen visit (a small win). */
export interface PendingWin {
  itemId: string;
}

export interface Photos {
  selfie: string | null;
  front: string | null;
  side: string | null;
  closetVideo: string | null;
  /** Level one item id -> photo of his own piece. */
  items: Record<string, string>;
}

interface StyleState {
  /** The colour palette has been read and washed into the app. */
  revealed: boolean;
  onboarded: boolean;
  closetDone: boolean;
  budget: Budget;
  /** Level one item id -> colour of the piece he owns. */
  owned: Record<string, string>;
  pendingWin: PendingWin | null;
  alert: StoreAlert | null;
  /** Photos and video he took, kept on his phone: his picture, the two measurement shots, his closet, and one per piece. */
  photos: Photos;
  levelTwo: {
    unlocked: boolean;
    /** "Tell us about you" answers: question id -> picked option ids. */
    about: Record<string, string[]>;
    /** Style ids picked (up to three). */
    styles: string[];
    /** Swipe game: outfits he'd wear, and ones he passed on. Together with the answers, his style preferences. */
    likes: string[];
    passes: string[];
    templateId: string | null;
  };
  /** Outfits he wore, newest first. */
  wearLog: Worn[];
  /** Levels three and four whose celebration video has played on the Figure screen. */
  celebrated: Level[];
  /** Piece id -> times worn since he got this copy. */
  wears: Record<string, number>;
  /** Piece id -> wear count when he last said how it's holding up. */
  checkedAt: Record<string, number>;
  /** Pieces tagged to replace. They stay in the wardrobe until replaced. */
  replace: Record<string, ReplaceWhy>;
  hallOfFame: Retired[];
  /** The taste game: every swipe, oldest first. */
  tasteSwipes: Swipe[];
  /** Colour names he removed from "Your style". */
  removedColours: string[];
  tasteTutorialDone: boolean;
  /** Pieces worn since they were last washed. Wearing a piece marks it; he ticks it clean again. */
  dirty: Record<string, boolean>;
  /** Piece id -> his own note, such as "needs tailoring". */
  notes: Record<string, string>;

  setRevealed: (v: boolean) => void;
  finishOnboarding: () => void;
  finishCloset: () => void;
  setBudget: (b: Budget) => void;
  setOwned: (itemId: string, colour: string, celebrate: boolean) => void;
  unsetOwned: (itemId: string) => void;
  clearWin: () => void;
  setPhoto: (which: 'selfie' | 'front' | 'side' | 'closetVideo', uri: string | null) => void;
  setItemPhoto: (itemId: string, uri: string) => void;
  setAlert: (a: StoreAlert | null) => void;
  unlockLevelTwo: () => void;
  setAbout: (questionId: string, optionIds: string[]) => void;
  setStyles: (ids: string[]) => void;
  swipe: (outfitId: string, like: boolean) => void;
  resetSwipes: () => void;
  chooseTemplate: (id: string) => void;
  logWear: (w: Worn) => void;
  markCelebrated: (level: Level) => void;
  /** "Still good": he checked the piece at its current wear count. */
  markChecked: (pieceId: string) => void;
  tagReplace: (pieceId: string, why: ReplaceWhy | null) => void;
  /** He replaced the piece: a worn-out favourite goes to the Hall of Fame, and the new copy starts at zero wears. */
  replaced: (pieceId: string) => void;
  tasteSwipe: (productId: string, verdict: Verdict) => void;
  undoTaste: () => void;
  removeColour: (name: string) => void;
  restoreColours: () => void;
  finishTasteTutorial: () => void;
  setClean: (pieceId: string, clean: boolean) => void;
  allClean: () => void;
  setNote: (pieceId: string, note: string) => void;
  /** Practice tools, so the late features can be tried without weeks of wear. */
  practiceWears: (n: number) => void;
  practiceOutfits: (n: number) => void;
  resetPractice: () => void;
}

const initial = {
  revealed: false,
  onboarded: false,
  closetDone: false,
  budget: DEFAULT_BUDGET,
  owned: {} as Record<string, string>,
  pendingWin: null,
  alert: null,
  photos: { selfie: null, front: null, side: null, closetVideo: null, items: {} } as Photos,
  levelTwo: { unlocked: false, about: {}, styles: [], likes: [], passes: [], templateId: null },
  wearLog: [] as Worn[],
  celebrated: [] as Level[],
  wears: {} as Record<string, number>,
  checkedAt: {} as Record<string, number>,
  replace: {} as Record<string, ReplaceWhy>,
  hallOfFame: [] as Retired[],
  tasteSwipes: [] as Swipe[],
  removedColours: [] as string[],
  tasteTutorialDone: false,
  dirty: {} as Record<string, boolean>,
  notes: {} as Record<string, string>,
};

/** Fill in an outfit's Style IQ scoring from the colours of his own pieces. */
function scored(w: Worn, owned: Record<string, string>): Worn {
  if (typeof w.points === 'number') return w;
  const pieces = w.pieceIds.map((id) => ({ id, colour: owned[id] ?? pieceById(id)?.colour ?? '#888888' }));
  const s = scoreOutfit(pieces, w.clashIds ?? []);
  return { ...w, match: s.match, points: s.points, tier: s.tier, additions: s.additions, strongClash: s.strongClash };
}

function addWears(wears: Record<string, number>, ids: string[], n = 1): Record<string, number> {
  const out = { ...wears };
  for (const id of ids) out[id] = (out[id] ?? 0) + n;
  return out;
}

export const useStyle = create<StyleState>()(
  persist(
    (set) => ({
      ...initial,
      setRevealed: (v) => set({ revealed: v }),
      finishOnboarding: () => set({ onboarded: true }),
      finishCloset: () => set({ closetDone: true }),
      setBudget: (b) => set({ budget: b }),
      setOwned: (itemId, colour, celebrate) =>
        set((s) => ({
          owned: { ...s.owned, [itemId]: colour },
          pendingWin: celebrate ? { itemId } : s.pendingWin,
          alert: s.alert?.itemId === itemId ? null : s.alert,
        })),
      unsetOwned: (itemId) =>
        set((s) => {
          const owned = { ...s.owned };
          delete owned[itemId];
          const dirty = { ...s.dirty };
          delete dirty[itemId];
          const notes = { ...s.notes };
          delete notes[itemId];
          return { owned, dirty, notes };
        }),
      setPhoto: (which, uri) => set((s) => ({ photos: { ...s.photos, [which]: uri } })),
      setItemPhoto: (itemId, uri) => set((s) => ({ photos: { ...s.photos, items: { ...s.photos.items, [itemId]: uri } } })),
      clearWin: () => set({ pendingWin: null }),
      setAlert: (a) => set({ alert: a }),
      unlockLevelTwo: () => set((s) => ({ levelTwo: { ...s.levelTwo, unlocked: true } })),
      setAbout: (questionId, optionIds) =>
        set((s) => ({ levelTwo: { ...s.levelTwo, about: { ...s.levelTwo.about, [questionId]: optionIds } } })),
      setStyles: (ids) => set((s) => ({ levelTwo: { ...s.levelTwo, styles: ids } })),
      swipe: (outfitId, like) =>
        set((s) => {
          const likes = s.levelTwo.likes.filter((id) => id !== outfitId);
          const passes = s.levelTwo.passes.filter((id) => id !== outfitId);
          return { levelTwo: { ...s.levelTwo, likes: like ? [...likes, outfitId] : likes, passes: like ? passes : [...passes, outfitId] } };
        }),
      resetSwipes: () => set((s) => ({ levelTwo: { ...s.levelTwo, likes: [], passes: [] } })),
      chooseTemplate: (id) => set((s) => ({ levelTwo: { ...s.levelTwo, templateId: id } })),
      logWear: (w) =>
        set((s) => ({
          wearLog: [scored(w, s.owned), ...s.wearLog].slice(0, 60),
          wears: addWears(s.wears, w.pieceIds),
          dirty: { ...s.dirty, ...Object.fromEntries(w.pieceIds.map((id) => [id, true])) },
        })),
      markCelebrated: (level) => set((s) => ({ celebrated: s.celebrated.includes(level) ? s.celebrated : [...s.celebrated, level] })),
      markChecked: (pieceId) => set((s) => ({ checkedAt: { ...s.checkedAt, [pieceId]: s.wears[pieceId] ?? 0 } })),
      tagReplace: (pieceId, why) =>
        set((s) => {
          const replace = { ...s.replace };
          if (why) replace[pieceId] = why;
          else delete replace[pieceId];
          return { replace, checkedAt: { ...s.checkedAt, [pieceId]: s.wears[pieceId] ?? 0 } };
        }),
      replaced: (pieceId) =>
        set((s) => {
          const piece = pieceById(pieceId);
          const earned = s.replace[pieceId] === 'worn-out';
          const replace = { ...s.replace };
          delete replace[pieceId];
          const items = { ...s.photos.items };
          const photo = items[pieceId] ?? null;
          delete items[pieceId];
          return {
            replace,
            wears: { ...s.wears, [pieceId]: 0 },
            checkedAt: { ...s.checkedAt, [pieceId]: 0 },
            photos: { ...s.photos, items },
            hallOfFame: earned && piece
              ? [{ pieceId, name: piece.name, colour: s.owned[pieceId] ?? piece.colour, wears: s.wears[pieceId] ?? 0, retiredAt: new Date().toISOString(), photo }, ...s.hallOfFame]
              : s.hallOfFame,
          };
        }),
      tasteSwipe: (productId, verdict) => set((s) => ({ tasteSwipes: [...s.tasteSwipes, { productId, verdict }] })),
      undoTaste: () => set((s) => ({ tasteSwipes: s.tasteSwipes.slice(0, -1) })),
      removeColour: (name) => set((s) => ({ removedColours: s.removedColours.includes(name) ? s.removedColours : [...s.removedColours, name] })),
      restoreColours: () => set({ removedColours: [] }),
      finishTasteTutorial: () => set({ tasteTutorialDone: true }),
      setClean: (pieceId, clean) =>
        set((s) => {
          const dirty = { ...s.dirty };
          if (clean) delete dirty[pieceId];
          else dirty[pieceId] = true;
          return { dirty };
        }),
      allClean: () => set({ dirty: {} }),
      setNote: (pieceId, note) =>
        set((s) => {
          const notes = { ...s.notes };
          if (note.trim()) notes[pieceId] = note.trim();
          else delete notes[pieceId];
          return { notes };
        }),
      practiceWears: (n) => set((s) => ({ wears: addWears(s.wears, Object.keys(s.owned), n) })),
      practiceOutfits: (n) =>
        set((s) => {
          const options = outfitsFrom(s.owned);
          if (options.length === 0) return {};
          const now = Date.now();
          const made: Worn[] = Array.from({ length: n }, (_, i) => {
            const o = options[(s.wearLog.length + i) % options.length];
            return scored({ at: new Date(now - (n - i) * 60_000).toISOString(), name: o.name, pieceIds: o.pieceIds, occasion: null, built: true }, s.owned);
          }).reverse();
          return { wearLog: [...made, ...s.wearLog].slice(0, 60), wears: made.reduce((w, o) => addWears(w, o.pieceIds), s.wears) };
        }),
      resetPractice: () => set({ ...initial }),
    }),
    { name: 'style-builder-practice-v3', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
