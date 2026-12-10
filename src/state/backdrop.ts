import { stillFor } from '@/logic/celebrations';

import { useStyle } from './store';

/** How many levels he has finished: one once level two is unlocked, two once he has picked a style. */
export function useLevelsDone(): number {
  const levelTwo = useStyle((s) => s.levelTwo);
  if (levelTwo.templateId) return 2;
  if (levelTwo.unlocked) return 1;
  return 0;
}

/** The still behind every screen: the last frame of the last video he saw. */
export function useBackdropStill(): number {
  return stillFor(useLevelsDone());
}
