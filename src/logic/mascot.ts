/**
 * The mascot is a white robot drawn in two layers: a flat white shell the app tints, and a detail layer
 * (shading, visor, eyes) stacked on top as it is. This file holds the plain choices, so they can be tested.
 */
import { contrast } from './themeColours';

/** The cream the tint is checked against, the warm off-white the mascot art is designed on. */
export const CREAM = '#f5f0e6';

/** Below this contrast against cream, the accent is too pale to show the robot's shape. */
export const MIN_TINT_CONTRAST = 2;

export type MascotPose = 'wave' | 'points' | 'celebrate' | 'nudge' | 'thinking';

/** The frames each pose plays, in order. Wave and celebrate loop through their extra frames; the rest hold still. */
export const POSE_FRAMES: Record<MascotPose, string[]> = {
  wave: ['wave', 'wave-2', 'wave-3', 'wave-2'],
  points: ['points'],
  celebrate: ['celebrate', 'celebrate-2', 'celebrate-3', 'celebrate-2'],
  nudge: ['nudge'],
  thinking: ['thinking'],
};

/** Every file name stem the app expects, without "-shell.png" or "-detail.png". */
export const MASCOT_FRAMES = [...new Set(Object.values(POSE_FRAMES).flat())];

/**
 * The colour for the shell: the palette's accent, or, when the accent is too pale against cream,
 * the deepest colour in his palette. With no palette the accent is used as it is.
 * In dark mode the app checks against the dark card instead, and the fallback is then his lightest colour:
 * the rule is the same, the palette colour that stands out most from what the robot sits on.
 */
export function mascotTint(accent: string, palette?: string[], against: string = CREAM): string {
  if (contrast(accent, against) >= MIN_TINT_CONTRAST || !palette?.length) return accent;
  return palette.reduce((best, c) => (contrast(c, against) > contrast(best, against) ? c : best), palette[0]);
}
