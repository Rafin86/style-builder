/** The four levels, in order. The practice build has screens for one and two so far. */
export type Level = 1 | 2 | 3 | 4;

/**
 * The video that plays when each level is finished. Bizz made all four as one series with
 * the opening video: the plain black suit silhouette walks into the spotlight and turns into
 * the level's outfit. These are the small copies (under 1 MB each) to keep the app light.
 */
export const LEVEL_CELEBRATIONS: Record<Level, { name: string; outfit: string; video: number }> = {
  1: {
    name: 'Foundation',
    outfit: 'Open oxford over a white tee, dark jeans, belt, white sneakers',
    video: require('../../assets/videos/celebrate-foundation.mp4'),
  },
  2: {
    name: 'Range',
    outfit: 'Sport coat, polo, chinos, boots, overcoat over one arm',
    video: require('../../assets/videos/celebrate-range.mp4'),
  },
  3: {
    name: 'Elevate',
    outfit: 'Navy suit with a tie, pocket square, watch, loafers (Bizz is redoing this video with the tie back in)',
    video: require('../../assets/videos/celebrate-elevate.mp4'),
  },
  4: {
    name: 'Signature',
    outfit: 'Charcoal patterned suit, aviator sunglasses, scarf',
    video: require('../../assets/videos/celebrate-signature.mp4'),
  },
};
