import type { Level } from './celebrations';

/**
 * Bizz's cutout figures (PNG, transparent, 1000x1600, same pose and position in every file,
 * so they line up when swapped). Each clothing piece is traced with a thin dotted outline.
 */
export const FIGURE_ASPECT = 1000 / 1600;

/** The plain black cutout: him before any outfit is chosen. */
export const BASE_FIGURE: number = require('../../assets/images/figures/cutout-base.png');

/** Each level's figure, wearing the same outfit as that level's celebration video. */
export const LEVEL_FIGURES: Record<Level, number> = {
  1: require('../../assets/images/figures/level-1-foundation.png'),
  2: require('../../assets/images/figures/level-2-range.png'),
  3: require('../../assets/images/figures/level-3-elevate.png'),
  4: require('../../assets/images/figures/level-4-signature.png'),
};

/** Outfit cutouts, for the outfits they match. */
export const OUTFIT_FIGURES = {
  'charcoal-suit': require('../../assets/images/figures/cutout-charcoal-suit.png') as number, // charcoal suit, white shirt, burgundy tie, black shoes
  'dark-suit': require('../../assets/images/figures/cutout-dark-suit.png') as number, // dark brown suit, cream shirt, no tie, brown shoes
  'sport-jacket': require('../../assets/images/figures/cutout-sport-jacket.png') as number, // grey sport jacket, light blue shirt, charcoal trousers, brown shoes
  'navy-blazer': require('../../assets/images/figures/cutout-navy-blazer.png') as number, // navy blazer, white shirt, grey trousers, brown shoes
};
export type OutfitFigureId = keyof typeof OUTFIT_FIGURES;

/** Swipe outfits that one of the cutouts shows. The rest keep the piece icons. */
const SWIPE_FIGURES: Record<string, OutfitFigureId> = {
  'big-meeting': 'charcoal-suit',
  'italian-suit': 'dark-suit',
  'sunday-best': 'sport-jacket',
  'blazer-grey': 'navy-blazer',
};

/** Level two styles that one of the cutouts shows. */
const TEMPLATE_FIGURES: Record<string, OutfitFigureId> = {
  'image-is-power': 'charcoal-suit',
  'parisian-tailored': 'charcoal-suit',
};

export function figureForSwipe(outfitId: string): number | undefined {
  const id = SWIPE_FIGURES[outfitId];
  return id ? OUTFIT_FIGURES[id] : undefined;
}

export function figureForTemplate(templateId: string): number | undefined {
  const id = TEMPLATE_FIGURES[templateId];
  return id ? OUTFIT_FIGURES[id] : undefined;
}

/** Ids the lookups use, for the tests. */
export const SWIPE_FIGURE_IDS = Object.keys(SWIPE_FIGURES);
export const TEMPLATE_FIGURE_IDS = Object.keys(TEMPLATE_FIGURES);
