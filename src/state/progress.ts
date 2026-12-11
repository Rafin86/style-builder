import type { Level } from '@/logic/celebrations';
import { laneFor, reachedLevel, type Lane } from '@/logic/pieces';

import { useStyle } from './store';

/** Which way his style leans, for the level four pieces. */
export function useLane(): Lane {
  const styles = useStyle((s) => s.levelTwo.styles);
  return laneFor(styles);
}

/** The level he is on now. */
export function useReachedLevel(): Level {
  const owned = useStyle((s) => s.owned);
  const levelTwo = useStyle((s) => s.levelTwo);
  const lane = useLane();
  return reachedLevel(owned, lane, levelTwo.unlocked, Boolean(levelTwo.templateId));
}
