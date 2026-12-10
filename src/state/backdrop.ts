import { create } from 'zustand';

import type { Shot } from '@/logic/backdrops';

/**
 * When a video ends, the screen behind it "arrives": the video's last frame is
 * shown sharp, then it softens and darkens while the options fade in over it.
 * Anything that ends a video calls arrive() with that video's shot, so the
 * background is always the last video he saw.
 */
interface BackdropState {
  /** When the last video ended (ms since epoch), 0 if none yet. */
  arrivedAt: number;
  /** The video that ended last in this session, if any. */
  seen: Shot | null;
  arrive: (shot: Shot) => void;
}

export const useBackdrop = create<BackdropState>((set) => ({
  arrivedAt: 0,
  seen: null,
  arrive: (shot) => set({ arrivedAt: Date.now(), seen: shot }),
}));

/** How long the handover from a video to its screen takes. */
export const ARRIVAL = { hold: 450, settle: 900, contentDelay: 650, content: 600 };

/** True while a screen that mounts now should still play the arrival. */
export function arriving(arrivedAt: number, now = Date.now()): boolean {
  return arrivedAt > 0 && now - arrivedAt < ARRIVAL.hold + ARRIVAL.settle;
}
