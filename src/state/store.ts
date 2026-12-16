import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LEVEL_ONE } from '@/logic/catalog';
import type { Taste } from '@/logic/logic';
import { SAMPLE_PALETTE, type Palette } from '@/logic/palette';
import type { Measurements, Outfit } from '@/logic/types';

export const EMPTY_MEASUREMENTS: Measurements = { chest: '', waist: '', hips: '', inseam: '', neck: '', sleeve: '', shoulders: '' };

type State = {
  colourPhoto: string | null;
  palette: Palette | null;
  measurePhoto: string | null;
  measureSidePhoto: string | null;
  measurements: Measurements;
  /** Where the numbers came from: estimated from his photos, or measured with a tape. */
  measuredFrom: 'photo' | 'tape' | null;
  /** His height in inches, used as the scale for the measurement photos. */
  heightIn: number | null;
  topPrices: Record<string, number>;
  tourDone: Record<string, boolean>;
  monthly: number;
  saved: number;
  setupDone: boolean;
  bubbleSeen: boolean;
  /** The how-to-play overlay on Shop has been closed. */
  swipeHelpSeen: boolean;
  /** Faint direction labels on the swipe card while a finger is on it. On to start; he can turn them off in Profile. */
  swipeHints: boolean;
  /** pieceId -> photo uri, or 'yes' when marked owned without a photo */
  owned: Record<string, string>;
  wish: string[];
  savedList: string[];
  seen: string[];
  taste: Taste;
  outfits: Outfit[];
  set: (p: Partial<State>) => void;
  own: (pieceId: string, uri: string) => void;
  swipe: (itemId: string, list: 'wish' | 'saved' | null) => void;
  removeFromList: (itemId: string, list: 'wish' | 'saved') => void;
  addOutfit: (pieceIds: string[], wear: boolean) => void;
  reset: () => void;
};

const initial = {
  colourPhoto: null,
  palette: null,
  measurePhoto: null,
  measureSidePhoto: null,
  measurements: EMPTY_MEASUREMENTS,
  measuredFrom: null,
  heightIn: null,
  topPrices: Object.fromEntries(LEVEL_ONE.map((p) => [p.id, p.suggestedTop])),
  tourDone: {},
  monthly: 0,
  saved: 0,
  setupDone: false,
  bubbleSeen: false,
  swipeHelpSeen: false,
  swipeHints: true,
  owned: {},
  wish: [],
  savedList: [],
  seen: [],
  taste: { colour: {}, style: {} },
  outfits: [],
};

export const useStore = create<State>()(
  persist(
    (set) => ({
      ...initial,
      set: (p) => set(p),
      own: (pieceId, uri) => set((s) => ({ owned: { ...s.owned, [pieceId]: uri } })),
      swipe: (itemId, list) =>
        set((s) => ({
          seen: [...s.seen, itemId],
          wish: list === 'wish' && !s.wish.includes(itemId) ? [...s.wish, itemId] : s.wish,
          savedList: list === 'saved' && !s.savedList.includes(itemId) ? [...s.savedList, itemId] : s.savedList,
        })),
      removeFromList: (itemId, list) =>
        set((s) => (list === 'wish' ? { wish: s.wish.filter((i) => i !== itemId) } : { savedList: s.savedList.filter((i) => i !== itemId) })),
      addOutfit: (pieceIds, wear) =>
        set((s) => ({ outfits: [{ id: `o${Date.now()}`, pieceIds, savedAt: Date.now(), worn: wear ? 1 : 0 }, ...s.outfits] })),
      reset: () => set(initial),
    }),
    { name: 'style-builder-v1', storage: createJSONStorage(() => AsyncStorage), version: 1 },
  ),
);

export const samplePalette = SAMPLE_PALETTE;
