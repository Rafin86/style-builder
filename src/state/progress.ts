import { useMemo } from 'react';

import type { Level } from '@/logic/celebrations';
import { laneFor, reachedLevel, type Lane } from '@/logic/pieces';
import { styleIq, type StyleIq } from '@/logic/styleiq';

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

/** His Style IQ and title, from the outfits he has logged. */
export function useStyleIq(): StyleIq {
  const wearLog = useStyle((s) => s.wearLog);
  const owned = useStyle((s) => s.owned);
  return useMemo(() => styleIq(wearLog, owned), [wearLog, owned]);
}
