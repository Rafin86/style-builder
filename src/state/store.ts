import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BUDGET } from '@/logic/catalog';
import type { Budget, StoreAlert } from '@/logic/types';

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
  levelTwo: { unlocked: boolean; answers: Record<string, string>; templateId: string | null };

  setRevealed: (v: boolean) => void;
  finishOnboarding: () => void;
  finishCloset: () => void;
  setBudget: (b: Budget) => void;
  setOwned: (itemId: string, colour: string, celebrate: boolean) => void;
  unsetOwned: (itemId: string) => void;
  clearWin: () => void;
  setAlert: (a: StoreAlert | null) => void;
  unlockLevelTwo: () => void;
  answer: (questionId: string, optionId: string) => void;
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
  levelTwo: { unlocked: false, answers: {}, templateId: null },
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
      clearWin: () => set({ pendingWin: null }),
      setAlert: (a) => set({ alert: a }),
      unlockLevelTwo: () => set((s) => ({ levelTwo: { ...s.levelTwo, unlocked: true } })),
      answer: (questionId, optionId) =>
        set((s) => ({ levelTwo: { ...s.levelTwo, answers: { ...s.levelTwo.answers, [questionId]: optionId } } })),
      chooseTemplate: (id) => set((s) => ({ levelTwo: { ...s.levelTwo, templateId: id } })),
      resetPractice: () => set({ ...initial }),
    }),
    { name: 'style-builder-practice-v2', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
