import { create } from 'zustand';

import type { GameAction } from '@/logic/game';

/** One reward moment for the screen to react to: a buzz, a sound, a "+XP" and, for bigger wins, the mascot. Not saved. */
export type Fx = { id: number; action: GameAction; xp: number; goalJustMet: boolean; levelUp: boolean };

export const useFx = create<{ fx: Fx | null }>(() => ({ fx: null }));

let next = 1;
export function pushFx(f: Omit<Fx, 'id'>) {
  useFx.setState({ fx: { ...f, id: next++ } });
}
