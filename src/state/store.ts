import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BUDGET } from '@/logic/catalog';
import type { Level } from '@/logic/celebrations';
import type { Occasion } from '@/logic/pieces';
import type { Budget, StoreAlert } from '@/logic/types';

/** One outfit he wore, logged from Outfits or Today. */
export interface Worn {
  /** ISO date and time it was logged. */
  at: string;
  name: string;
  pieceIds: string[];
  occasion: Occasion | null;
}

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
};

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
          return { owned };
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
      logWear: (w) => set((s) => ({ wearLog: [w, ...s.wearLog].slice(0, 60) })),
      markCelebrated: (level) => set((s) => ({ celebrated: s.celebrated.includes(level) ? s.celebrated : [...s.celebrated, level] })),
      resetPractice: () => set({ ...initial }),
    }),
    { name: 'style-builder-practice-v3', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
