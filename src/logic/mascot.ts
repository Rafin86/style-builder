/**
 * The mascot is a tailor robot drawn in two layers: a flat white shell (head, arms, hands and polo) the app tints,
 * and a detail layer (fedora, glasses, tape, slacks, shoes, outlines and shading) stacked on top as it is.
 * This file holds the plain choices, so they can be tested.
 */
import { contrast } from './themeColours';

/** The cream the tint is checked against, the warm off-white the mascot art is designed on. */
export const CREAM = '#f5f0e6';

/** Below this contrast against cream, the accent is too pale to show the robot's shape. */
export const MIN_TINT_CONTRAST = 2;

/** The yellow of the tailor's tape measure, which sits on the polo and is not tinted. */
export const TAPE = '#dcad50';

/** Colours this close to the tape (straight-line distance in RGB) would hide it against the polo. */
export const TAPE_CLASH = 60;

function rgb(hex: string): number[] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** True when a shell colour is so close to the tape's yellow that the tape would disappear on the polo. */
export function hidesTape(colour: string): boolean {
  const a = rgb(colour);
  const b = rgb(TAPE);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < TAPE_CLASH;
}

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
 * the deepest colour in his palette. A gold accent close to the tape's yellow also falls back. With no palette the accent is used as it is.
 * In dark mode the app checks against the dark card instead, and the fallback is then his lightest colour:
 * the rule is the same, the palette colour that stands out most from what the robot sits on.
 */
export function mascotTint(accent: string, palette?: string[], against: string = CREAM): string {
  const fits = (c: string) => contrast(c, against) >= MIN_TINT_CONTRAST && !hidesTape(c);
  if (fits(accent) || !palette?.length) return accent;
  // A gold or mustard accent would hide the yellow tape, so those colours step aside when anything else is there.
  const pool = palette.filter((c) => !hidesTape(c));
  const from = pool.length ? pool : palette;
  return from.reduce((best, c) => (contrast(c, against) > contrast(best, against) ? c : best), from[0]);
}
