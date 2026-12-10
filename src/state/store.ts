import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BUDGET } from '@/logic/catalog';
import { type Garment, shareStatus } from '@/logic/library';
import type { Budget, Palette, Slot, StoreAlert } from '@/logic/types';

/** A move queued for the avatar on the next home screen visit (a small win). */
export interface PendingWin {
  itemId: string;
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

  /** Pro: palette read from a photo (AI or sample). Null means the built-in example. */
  palette: Palette | null;
  /** Pro: colours picked in the colour studio, per slot. */
  outfitColours: Partial<Record<Slot, string>>;
  /** Pro: his own garment photos, newest first. */
  garments: Garment[];

  setRevealed: (v: boolean) => void;
  setPalette: (p: Palette | null) => void;
  setOutfitColour: (slot: Slot, hex: string | null) => void;
  addGarment: (g: Garment) => void;
  removeGarment: (id: string) => void;
  /** Offer a photo to the shared library (it waits for review) or keep it private. */
  shareGarment: (id: string, share: boolean) => void;
  /** Replaces saved progress with a copy from the cloud. */
  restore: (data: Record<string, unknown>) => void;
  finishOnboarding: () => void;
  finishCloset: () => void;
  setBudget: (b: Budget) => void;
  setOwned: (itemId: string, colour: string, celebrate: boolean) => void;
  unsetOwned: (itemId: string) => void;
  clearWin: () => void;
  setAlert: (a: StoreAlert | null) => void;
  unlockLevelTwo: () => void;
  setAbout: (questionId: string, optionIds: string[]) => void;
  setStyles: (ids: string[]) => void;
  swipe: (outfitId: string, like: boolean) => void;
  resetSwipes: () => void;
  chooseTemplate: (id: string) => void;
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
  levelTwo: { unlocked: false, about: {}, styles: [], likes: [], passes: [], templateId: null },
  palette: null as Palette | null,
  outfitColours: {} as Partial<Record<Slot, string>>,
  garments: [] as Garment[],
};

export const useStyle = create<StyleState>()(
  persist(
    (set) => ({
      ...initial,
      setRevealed: (v) => set({ revealed: v }),
      setPalette: (palette) => set((s) => ({ palette, revealed: palette ? true : s.revealed })),
      setOutfitColour: (slot, hex) =>
        set((s) => {
          const outfitColours = { ...s.outfitColours };
          if (hex) outfitColours[slot] = hex;
          else delete outfitColours[slot];
          return { outfitColours };
        }),
      addGarment: (g) => set((s) => ({ garments: [g, ...s.garments.filter((x) => x.id !== g.id)] })),
      removeGarment: (id) => set((s) => ({ garments: s.garments.filter((g) => g.id !== id) })),
      shareGarment: (id, share) =>
        set((s) => ({ garments: s.garments.map((g) => (g.id === id ? { ...g, status: shareStatus(g.status, share, g.garmentOnly) } : g)) })),
      restore: (data) =>
        set(() => {
          const keep: Record<string, unknown> = {};
          for (const k of Object.keys(initial)) if (k in data) keep[k] = data[k];
          return keep as Partial<typeof initial>;
        }),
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
      // Starting the practice over keeps his garment photos: they are real.
      resetPractice: () => set((s) => ({ ...initial, garments: s.garments })),
    }),
    { name: 'style-builder-pro-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
