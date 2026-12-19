import { create } from 'zustand';

import type { GameAction } from '@/logic/game';

/** One reward moment for the screen to react to: a buzz, a sound, a "+XP" and, for bigger wins, the mascot. Not saved. */
export type Fx = {
  id: number;
  action: GameAction;
  /** Points from this action, bonus included. */
  xp: number;
  /** Extra points from a bonus burst, or 0. */
  bonus: number;
  /** His Style IQ (total points) before and after, so the badge can count up. */
  before: number;
  total: number;
  goalJustMet: boolean;
  levelUp: boolean;
  /** Style IQ just opened the next level's lessons. */
  lessonsOpen?: boolean;
  freezeEarned: boolean;
  freezeUsed: boolean;
};

export const useFx = create<{ fx: Fx | null }>(() => ({ fx: null }));

let next = 1;
export function pushFx(f: Omit<Fx, 'id'>) {
  useFx.setState({ fx: { ...f, id: next++ } });
}
