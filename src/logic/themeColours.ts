/**
 * The app's own colours, worked out from his palette, so the whole app changes when his palette does.
 *
 * - Buttons and links use his palette's most colourful shade; the next two go to card edges and the tab highlight.
 * - Each is made lighter (dark mode) or darker (light mode) until it is easy to read, keeping its hue,
 *   so a deep burgundy turns into a readable raspberry on black instead of a washed-out pink.
 * - The background and cards pick up a faint tint from his darkest (dark mode) or lightest (light mode) colour.
 */
import { fromLab, toLab, type Lab, type Rgb } from './season';

export type ThemeColours = {
  bg: string;
  surface: string;
  line: string;
  a1: string;
  a1ink: string;
  a1soft: string;
  a2: string;
  a3: string;
  grad: string[];
};

const rgbOf = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
const hexOf = (c: Rgb) => '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('');
const chroma = (l: Lab) => Math.hypot(l.a, l.b);

/** WCAG contrast ratio between two colours (1 to 21). */
export function contrast(x: string, y: string): number {
  const lum = (h: string) => {
    const [r, g, b] = rgbOf(h).map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (a + 0.05) / (b + 0.05);
}

/** The colour at lightness L with the given hue and as much of the colourfulness as the screen can show. */
function atLightness(l: Lab, L: number, maxC = chroma(l)): string {
  const h = Math.atan2(l.b, l.a);
  for (let C = Math.min(chroma(l), maxC); C >= 0; C -= 1) {
    const want = { L, a: C * Math.cos(h), b: C * Math.sin(h) };
    const got = fromLab(want);
    const back = toLab(got);
    if (Math.hypot(back.L - want.L, back.a - want.a, back.b - want.b) < 2.5) return hexOf(got);
  }
  return hexOf(fromLab({ L, a: 0, b: 0 }));
}

/** Lighten (dark mode) or darken (light mode) until text in this colour reads well on the background. */
function readable(hex: string, bg: string, dark: boolean, min = 4.5): string {
  const l = toLab(rgbOf(hex));
  if (contrast(hex, bg) >= min) return hex;
  for (let step = 1; step <= 100; step++) {
    const L = dark ? l.L + step : l.L - step;
    if (L < 0 || L > 100) break;
    const c = atLightness(l, L);
    if (contrast(c, bg) >= min) return c;
  }
  return dark ? '#ffffff' : '#000000';
}

export function themeColours(colours: string[], dark: boolean): ThemeColours {
  const labs = colours.map((c) => ({ hex: c, lab: toLab(rgbOf(c)) }));
  const darkest = [...labs].sort((p, q) => p.lab.L - q.lab.L)[0].lab;
  const lightest = [...labs].sort((p, q) => q.lab.L - p.lab.L)[0].lab;
  const tintFrom = dark ? darkest : lightest;
  const bg = dark ? atLightness(tintFrom, 6.5, 3) : atLightness(tintFrom, 99.5, 1.5);
  const surface = dark ? atLightness(tintFrom, 12, 5) : atLightness(tintFrom, 95.5, 3);
  const line = dark ? atLightness(tintFrom, 18, 5) : atLightness(tintFrom, 91, 3);

  // Each usable shade, made readable, then ranked by how colourful it stays minus how far it had to move,
  // so a bright yellow that would turn olive in light mode loses to a red that barely moves.
  // Near-white and near-black shades can't carry a button or a link.
  const usable = labs.filter((c) => c.lab.L > 8 && c.lab.L < 92);
  const ranked = (usable.length ? usable : labs)
    .map((c) => {
      const r = readable(c.hex, surface, dark);
      const rl = toLab(rgbOf(r));
      return { r, src: c.hex, score: chroma(rl) - 0.5 * Math.abs(rl.L - c.lab.L) };
    })
    .sort((p, q) => q.score - p.score);
  const pick = (i: number) => ranked[Math.min(i, ranked.length - 1)];
  const a1 = pick(0).r;
  const a2 = readable(pick(1).src, surface, dark, 3);
  const a3 = pick(2).r;
  const a1ink = contrast(a1, '#111111') >= contrast(a1, '#ffffff') ? '#111111' : '#ffffff';
  const a1lab = toLab(rgbOf(a1));
  const a1soft = dark ? atLightness(a1lab, 20, 12) : atLightness(a1lab, 94, 10);
  const grad = colours.map((c) => {
    const l = toLab(rgbOf(c));
    if (dark && l.L < 40) return atLightness(l, 40);
    if (!dark && l.L > 88) return atLightness(l, 88);
    return c;
  });
  return { bg, surface, line, a1, a1ink, a1soft, a2, a3, grad };
}
