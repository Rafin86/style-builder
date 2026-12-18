/**
 * The mascot is a pearl white tailor robot. The robot himself is never tinted; only his clothes take his palette:
 * the polo takes the accent and the slacks a second colour that stands apart from it. Bizz draws him in layers:
 * body (pearl white, shaded), top and bottom (flat white, tinted), and detail (fedora, glasses, tape, shoes,
 * outlines and shading) stacked on top as it is.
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

/** The robot's own colour, in every palette. Used to colour the older one-piece shell until the split layers land. */
export const PEARL = '#f3efe7';

/** The slacks' colour when there is no palette to choose from, or nothing in it stands apart from the polo. */
export const SLACKS_DARK = '#3b3d42';
export const SLACKS_LIGHT = '#d9d2c5';

/** Below this contrast against the polo, the slacks would blur into it. */
export const MIN_SLACKS_CONTRAST = 1.8;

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
 * The app checks against cream in both modes, since the polo now sits on his pearl white body, not the card.
 * Another background can still be passed; the fallback is then the palette colour that stands out most from it.
 */
export function mascotTint(accent: string, palette?: string[], against: string = CREAM): string {
  const fits = (c: string) => contrast(c, against) >= MIN_TINT_CONTRAST && !hidesTape(c);
  if (fits(accent) || !palette?.length) return accent;
  // A gold or mustard accent would hide the yellow tape, so those colours step aside when anything else is there.
  const pool = palette.filter((c) => !hidesTape(c));
  const from = pool.length ? pool : palette;
  return from.reduce((best, c) => (contrast(c, against) > contrast(best, against) ? c : best), from[0]);
}

/**
 * The colour for the slacks: the palette colour that stands apart most from the polo, or a plain charcoal
 * (stone, under a dark polo) when there is no palette or nothing in it stands apart enough.
 */
export function slacksTint(top: string, palette?: string[]): string {
  const plain = contrast(SLACKS_DARK, top) >= contrast(SLACKS_LIGHT, top) ? SLACKS_DARK : SLACKS_LIGHT;
  const pool = (palette ?? []).filter((c) => c.toLowerCase() !== top.toLowerCase());
  if (!pool.length) return plain;
  const best = pool.reduce((b, c) => (contrast(c, top) > contrast(b, top) ? c : b), pool[0]);
  return contrast(best, top) >= MIN_SLACKS_CONTRAST ? best : plain;
}
