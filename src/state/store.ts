import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LEVEL_ONE, shopById } from '@/logic/catalog';
import { bonusFor, dayKey, EMPTY_STREAK, lessonLevel, recordAction, wardrobeLevel, XP_FOR, type GameAction, type Streak } from '@/logic/game';
import { LEGACY_ITEMS } from '@/logic/legacyItems';
import { keptOwned, levelWardrobes, type FitCheck, type Taste, type Verdict } from '@/logic/logic';
import { SAMPLE_PALETTE, type Palette } from '@/logic/palette';
import type { Measurements, Outfit, ShopItem } from '@/logic/types';

import type { Pick, SessionTiming } from '@/logic/lessons';

import { pushFx } from './fx';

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
  /** A copy of each item on his lists, taken when he swiped it, so the list keeps it if the online catalogue changes. */
  kept: Record<string, ShopItem>;
  savedList: string[];
  seen: string[];
  taste: Taste;
  outfits: Outfit[];
  /** Version 2: points, the daily streak, sounds on or off, and whether his measurements have earned their points. */
  xp: number;
  streak: Streak;
  sounds: boolean;
  measureRewarded: boolean;
  /** The day the mascot last nudged him about a missed day, so it nudges once a day at most. */
  nudgedOn: string | null;
  /** Version 2.4: the moving rigged robot. Off brings back the older drawn poses (kept until the rig is checked). */
  rigMascot: boolean;
  /** Version 2.5: daily sessions finished (sets today's lesson), his lesson picks for Day 7, and each session's step times. */
  sessionsDone: number;
  /** Version 2.8: his place on the curriculum path, counting from 0. Reviews and tests leave it where it is. */
  lessonStep: number;
  picks: Pick[];
  /** Version 2.10: the colours he gave for pieces he owns (pieceId -> hex), asked once when he builds an outfit in a lesson. */
  pieceColours: Record<string, string>;
  /** Version 2.12: the wardrobe check, his Keep, Alter or Replace on each piece he owns, with a tailor note for Alter. */
  fitCheck: FitCheck;
  sessionLog: SessionTiming[];
  set: (p: Partial<State>) => void;
  own: (pieceId: string, uri: string) => void;
  /** He doesn't have this piece after all: it leaves the wardrobe and its wardrobe-check call goes with it. */
  disown: (pieceId: string) => void;
  /** His Keep, Alter or Replace on a piece he owns. A Replace piece stops counting toward his wardrobe. */
  judge: (pieceId: string, verdict: Verdict, note?: string) => void;
  /** Records a swipe. Pass award false when the screen gives the points itself, at the moment the card leaves. */
  swipe: (item: ShopItem, list: 'wish' | 'saved' | null, award?: boolean) => void;
  removeFromList: (itemId: string, list: 'wish' | 'saved') => void;
  addOutfit: (pieceIds: string[], wear: boolean) => void;
  /** prevOwned: what he owned before this action, when the action itself changed it (so owning the last piece can level him up). */
  /** amount overrides the action's usual points, as for a practice answer (negative when wrong). */
  award: (action: GameAction, prevOwned?: Record<string, string>, amount?: number) => void;
  /** Marks an outfit worn. Wearing earns Style IQ once per outfit per day. */
  wearOutfit: (id: string) => void;
  /** Back to lesson 1 with no Style IQ and no streak; his palette, measurements, wardrobe, lists and outfits stay. */
  resetProgress: () => void;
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
  kept: {},
  savedList: [],
  seen: [],
  taste: { colour: {}, style: {} },
  outfits: [],
  xp: 0,
  streak: EMPTY_STREAK,
  sounds: true,
  measureRewarded: false,
  nudgedOn: null,
  rigMascot: true,
  sessionsDone: 0,
  lessonStep: 0,
  picks: [] as Pick[],
  pieceColours: {} as Record<string, string>,
  fitCheck: {} as FitCheck,
  sessionLog: [] as SessionTiming[],
};

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      set: (p) => set(p),
      own: (pieceId, uri) => {
        const prev = get().owned;
        const had = !!prev[pieceId];
        set((s) => ({ owned: { ...s.owned, [pieceId]: uri } }));
        if (!had) get().award('own', prev);
      },
      disown: (pieceId) =>
        set((s) => {
          const owned = { ...s.owned };
          const fitCheck = { ...s.fitCheck };
          delete owned[pieceId];
          delete fitCheck[pieceId];
          return { owned, fitCheck };
        }),
      judge: (pieceId, verdict, note) => {
        const s = get();
        const before = keptOwned(s.owned, s.fitCheck);
        const fitCheck = { ...s.fitCheck, [pieceId]: { verdict, note: verdict === 'alter' ? note?.trim() || undefined : undefined } };
        set({ fitCheck });
        // Taking a piece off Replace can finish a level; celebrate it like buying the last piece.
        if (wardrobeLevel(levelWardrobes(keptOwned(s.owned, fitCheck))).index > wardrobeLevel(levelWardrobes(before)).index) get().award('own', before);
      },
      award: (action, prevOwned, amount) => {
        const s = get();
        if (action === 'measure' && s.measureRewarded) return;
        const bonus = bonusFor(action, Math.random());
        // Style IQ never drops below 0.
        const gain = Math.max(-s.xp, (amount ?? XP_FOR[action]) + bonus);
        const { streak, goalJustMet, freezeEarned, freezeUsed } = recordAction(s.streak, action, new Date());
        // The wardrobe track levels up by owning pieces; the learning track opens lessons by Style IQ.
        const levelUp =
          wardrobeLevel(levelWardrobes(keptOwned(s.owned, s.fitCheck))).index > wardrobeLevel(levelWardrobes(keptOwned(prevOwned ?? s.owned, s.fitCheck))).index;
        const lessonsOpen = lessonLevel(s.xp + gain) > lessonLevel(s.xp);
        set({ xp: s.xp + gain, streak, measureRewarded: s.measureRewarded || action === 'measure' });
        pushFx({ action, xp: gain, bonus, before: s.xp, total: s.xp + gain, goalJustMet, levelUp, lessonsOpen, freezeEarned, freezeUsed });
      },
      swipe: (item, list, award = true) => {
        set((s) => ({
          seen: [...s.seen, item.id],
          kept: list ? { ...s.kept, [item.id]: item } : s.kept,
          wish: list === 'wish' && !s.wish.includes(item.id) ? [...s.wish, item.id] : s.wish,
          savedList: list === 'saved' && !s.savedList.includes(item.id) ? [...s.savedList, item.id] : s.savedList,
        }));
        if (award) get().award('swipe');
      },
      removeFromList: (itemId, list) =>
        set((s) => (list === 'wish' ? { wish: s.wish.filter((i) => i !== itemId) } : { savedList: s.savedList.filter((i) => i !== itemId) })),
      addOutfit: (pieceIds, wear) => {
        const id = `o${Date.now()}`;
        set((s) => ({ outfits: [{ id, pieceIds, savedAt: Date.now(), worn: 0 }, ...s.outfits] }));
        get().award('outfit');
        if (wear) get().wearOutfit(id);
      },
      wearOutfit: (id) => {
        const today = dayKey(new Date());
        const o = get().outfits.find((x) => x.id === id);
        if (!o) return;
        set((s) => ({ outfits: s.outfits.map((x) => (x.id === id ? { ...x, worn: x.worn + 1, lastWorn: today } : x)) }));
        if (o.lastWorn !== today) get().award('wear');
      },
      resetProgress: () => set({ xp: 0, streak: EMPTY_STREAK, lessonStep: 0, sessionsDone: 0, picks: [] }),
      reset: () => set(initial),
    }),
    {
      name: 'style-builder-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      // Version 2 keeps a copy of each listed item. Lists saved before then hold ids from the old made-up items
      // (s1 to s27), which the new catalogue doesn't have, so copy those items in from the old list.
      migrate: (stored, from) => {
        const st = (stored ?? {}) as Partial<State>;
        if (from < 2) {
          const kept: Record<string, ShopItem> = { ...(st.kept ?? {}) };
          for (const id of [...(st.wish ?? []), ...(st.savedList ?? [])]) {
            const it = LEGACY_ITEMS[id] ?? shopById(id);
            if (it) kept[id] = it;
          }
          st.kept = kept;
        }
        return st as State;
      },
    },
  ),
);

export const samplePalette = SAMPLE_PALETTE;
