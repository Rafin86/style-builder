/** The four levels, in order. The practice build has screens for one and two so far. */
export type Level = 1 | 2 | 3 | 4;

/**
 * The video that plays when each level is finished. Bizz made all four as one series with
 * the opening video: the plain black suit silhouette walks into the spotlight and turns into
 * the level's outfit. These are the small copies (under 1 MB each) to keep the app light.
 */
export const LEVEL_CELEBRATIONS: Record<Level, { name: string; outfit: string; video: number; still: number }> = {
  1: {
    name: 'Foundation',
    outfit: 'Open oxford over a white tee, dark jeans, belt, white sneakers',
    video: require('../../assets/videos/celebrate-foundation.mp4'),
    /** The video's last frame, the background once this level is done. */
    still: require('../../assets/images/still-foundation.jpg'),
  },
  2: {
    name: 'Range',
    outfit: 'Sport coat, polo, chinos, boots, overcoat over one arm',
    video: require('../../assets/videos/celebrate-range.mp4'),
    /** The video's last frame, the background once this level is done. */
    still: require('../../assets/images/still-range.jpg'),
  },
  3: {
    name: 'Elevate',
    outfit: 'Navy suit with a tie, pocket square, watch, loafers. The tie only comes off at Signature',
    video: require('../../assets/videos/celebrate-elevate.mp4'),
    /** The video's last frame, the background once this level is done. */
    still: require('../../assets/images/still-elevate.jpg'),
  },
  4: {
    name: 'Signature',
    outfit: 'Charcoal patterned suit, aviator sunglasses, scarf',
    video: require('../../assets/videos/celebrate-signature.mp4'),
    /** The video's last frame, the background once this level is done. */
    still: require('../../assets/images/still-signature.jpg'),
  },
};

/** The opening catwalk video, and its last frame, which stays as the background until level one is done. */
export const OPENING_VIDEO: number = require('../../assets/videos/opening-catwalk.mp4');
export const OPENING_STILL: number = require('../../assets/images/still-opening.jpg');

/**
 * The background a screen shows: the last frame of the most recent video he has seen.
 * Before any level is done that is the opening video; after that, the last level he finished.
 */
export function stillFor(levelsDone: number): number {
  if (levelsDone >= 1 && levelsDone <= 4) return LEVEL_CELEBRATIONS[levelsDone as Level].still;
  return OPENING_STILL;
}
