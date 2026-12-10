/**
 * Which video still sits behind the screens. Each still is the last frame of
 * its video, and a screen shows the last video he saw: the opening catwalk until
 * level one is done, Foundation after that, Range once he has picked a style.
 * Elevate and Signature are ready for when those levels get screens.
 */
export type Shot = 'opening' | 'foundation' | 'range' | 'elevate' | 'signature';

const ORDER: Shot[] = ['opening', 'foundation', 'range', 'elevate', 'signature'];

/** The still for each level's celebration video. */
export const LEVEL_SHOT: Record<1 | 2 | 3 | 4, Shot> = { 1: 'foundation', 2: 'range', 3: 'elevate', 4: 'signature' };

export interface ShotState {
  levelTwoUnlocked: boolean;
  styleChosen: boolean;
  /** The video that ended last in this session, if any. */
  seen: Shot | null;
}

/** The furthest video he has reached, from saved progress or from what just played. */
export function shotFor(s: ShotState): Shot {
  const saved: Shot = s.styleChosen ? 'range' : s.levelTwoUnlocked ? 'foundation' : 'opening';
  if (!s.seen) return saved;
  return ORDER.indexOf(s.seen) > ORDER.indexOf(saved) ? s.seen : saved;
}
