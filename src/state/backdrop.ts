import { create } from 'zustand';

/**
 * When a video ends, the screen behind it "arrives": the video's last frame is
 * shown sharp, then it softens and darkens while the options fade in over it.
 * Anything that ends a video calls arrive().
 */
interface BackdropState {
  /** When the last video ended (ms since epoch), 0 if none yet. */
  arrivedAt: number;
  arrive: () => void;
}

export const useBackdrop = create<BackdropState>((set) => ({
  arrivedAt: 0,
  arrive: () => set({ arrivedAt: Date.now() }),
}));

/** How long the handover from a video to its screen takes. */
export const ARRIVAL = { hold: 450, settle: 900, contentDelay: 650, content: 600 };

/** True while a screen that mounts now should still play the arrival. */
export function arriving(arrivedAt: number, now = Date.now()): boolean {
  return arrivedAt > 0 && now - arrivedAt < ARRIVAL.hold + ARRIVAL.settle;
}
