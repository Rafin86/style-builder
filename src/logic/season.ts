/**
 * Turns three colours he taps on his photo (cheek, hair, eye) into one of 12 seasonal palettes.
 *
 * Three scores, each from -1 to 1:
 * - warmth: yellow/golden skin and warm, coloured hair score warm; pink skin and ash or black hair score cool
 * - value: light hair, skin and eyes score light; dark ones score deep
 * - clarity: strong contrast between skin and hair or eyes, and clear colour, score bright; low contrast and greyed colour score soft
 * The strongest score picks the family (light/deep, warm/cool, bright/soft) and the next one picks the side.
 *
 * The cut-off numbers are a first guess and have not been tested on real photos yet.
 */
import { SAMPLE_PALETTE, type Palette } from './palette';

export type Rgb = [number, number, number];
export type Lab = { L: number; a: number; b: number };

export type Season =
  | 'Light Spring'
  | 'Warm Spring'
  | 'Bright Spring'
  | 'Light Summer'
  | 'True Summer'
  | 'Soft Summer'
  | 'Soft Autumn'
  | 'Warm Autumn'
  | 'Deep Autumn'
  | 'Deep Winter'
  | 'True Winter'
  | 'Bright Winter';

const lin = (c: number) => {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);

export function toLab([r, g, b]: Rgb): Lab {
  const R = lin(r);
  const G = lin(g);
  const B = lin(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047;
  const Y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  const Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const fx = f(X);
  const fy = f(Y);
  const fz = f(Z);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

const unlin = (x: number) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const byte = (x: number) => Math.max(0, Math.min(255, Math.round(x)));

/** Lab back to sRGB, for tests and previews. */
export function fromLab({ L, a, b }: Lab): Rgb {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inv = (t: number) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
  const X = inv(fx) * 0.95047;
  const Y = inv(fy);
  const Z = inv(fz) * 1.08883;
  const R = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  const G = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  const B = 0.0557 * X - 0.204 * Y + 1.057 * Z;
  return [byte(unlin(R)), byte(unlin(G)), byte(unlin(B))];
}

/**
 * Lighting correction from the white paper in the photo. The paper should be neutral white, so whatever
 * tint it has (yellow from a lamp, blue from shade) is the light's tint. Each colour channel is scaled so
 * the paper comes out neutral, keeping its brightness, and the same scaling is applied to the other taps.
 * Gains are capped so a mis-tap on something that isn't the paper can't swing the colours wildly.
 */
export function paperGains(paper: Rgb): [number, number, number] {
  const [r, g, b] = paper.map(lin);
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const cap = (x: number) => Math.max(0.5, Math.min(2, x));
  return [cap(y / Math.max(r, 1e-4)), cap(y / Math.max(g, 1e-4)), cap(y / Math.max(b, 1e-4))];
}

export function correct(rgb: Rgb, gains: [number, number, number]): Rgb {
  return rgb.map((c, i) => byte(unlin(Math.min(1, lin(c) * gains[i])))) as Rgb;
}

/** True when a paper tap looks too dark or too coloured to be the white paper. */
export function paperLooksOff(paper: Rgb): boolean {
  const p = toLab(paper);
  return p.L < 40 || Math.hypot(p.a, p.b) > 35;
}

const chroma = (c: Lab) => Math.hypot(c.a, c.b);
const hue = (c: Lab) => {
  const h = (Math.atan2(c.b, c.a) * 180) / Math.PI;
  return h < 0 ? h + 360 : h;
};
const clamp = (x: number) => Math.max(-1, Math.min(1, x));

export type Scores = { warmth: number; value: number; clarity: number };

export function scores(skin: Lab, hair: Lab, eye: Lab): Scores {
  // Skin hue near 55 degrees is neutral; more yellow is warm, more pink is cool.
  const skinWarm = clamp((hue(skin) - 55) / 12);
  // Ash, grey and black hair have little colour; golden, red and auburn hair have a lot.
  const hairWarm = clamp((chroma(hair) - 10) / 10);
  const warmth = 0.7 * skinWarm + 0.3 * hairWarm;
  const value = clamp((0.45 * hair.L + 0.35 * skin.L + 0.2 * eye.L - 45) / 20);
  const contrast = clamp((Math.max(Math.abs(skin.L - hair.L), Math.abs(skin.L - eye.L)) - 35) / 20);
  const colour = (clamp((chroma(skin) - 20) / 8) + clamp((chroma(eye) - 15) / 10)) / 2;
  const clarity = 0.6 * contrast + 0.4 * colour;
  return { warmth, value, clarity };
}

export function seasonFromScores({ warmth, value, clarity }: Scores): Season {
  const w = Math.abs(warmth);
  const v = Math.abs(value);
  const c = Math.abs(clarity);
  if (v >= w && v >= c) {
    if (value >= 0) return warmth >= 0 ? 'Light Spring' : 'Light Summer';
    return warmth >= 0 ? 'Deep Autumn' : 'Deep Winter';
  }
  if (w >= c) {
    if (warmth >= 0) return clarity + value >= 0 ? 'Warm Spring' : 'Warm Autumn';
    return clarity >= 0 ? 'True Winter' : 'True Summer';
  }
  if (clarity >= 0) return warmth >= 0 ? 'Bright Spring' : 'Bright Winter';
  return warmth >= 0 ? 'Soft Autumn' : 'Soft Summer';
}

export const hex = ([r, g, b]: Rgb) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

export function pickPalette(skin: Rgb, hair: Rgb, eye: Rgb, paper?: Rgb): Palette & { season: Season; scores: Scores } {
  const g = paper ? paperGains(paper) : null;
  const fix = (c: Rgb) => (g ? correct(c, g) : c);
  const [s2, h2, e2] = [fix(skin), fix(hair), fix(eye)];
  const s = scores(toLab(s2), toLab(h2), toLab(e2));
  const season = seasonFromScores(s);
  return {
    ...PALETTES[season],
    season,
    scores: s,
    from: { skin: hex(s2), hair: hex(h2), eye: hex(e2), ...(paper ? { paper: hex(paper) } : {}) },
  };
}

export const PALETTES: Record<Season, Palette> = {
  'Light Spring': {
    name: 'Light Spring',
    colours: ['#9c6b4e', '#e8a87c', '#f3dcb8', '#4f9b85', '#7a9cc6'],
    avoid: ['#111111', '#4a0e2e', '#2b2b4f'],
    why: 'Your colouring is light and a little warm, so clear, light, sunny shades look fresh on you while black and very dark colours take over.',
  },
  'Warm Spring': {
    name: 'Warm Spring',
    colours: ['#8b4a2b', '#e07a3f', '#f2c879', '#5f9e57', '#2f8f9d'],
    avoid: ['#111111', '#c2185b', '#9aa6c2'],
    why: 'Golden warmth runs through your skin and hair, so warm, lively colours light you up and icy or cool tones look flat.',
  },
  'Bright Spring': {
    name: 'Bright Spring',
    colours: ['#7a3b2e', '#ff6b4a', '#ffd23f', '#21a179', '#1f7ae0'],
    avoid: ['#a3828c', '#8a8173', '#5d6470'],
    why: 'You have strong contrast with a warm lean, so clear, saturated colours match your energy and dusty, greyed shades dull you.',
  },
  'Light Summer': {
    name: 'Light Summer',
    colours: ['#6c7a99', '#c79bb0', '#e6e1ef', '#5d8aa3', '#9aa6c2'],
    avoid: ['#111111', '#e07a3f', '#8b4a2b'],
    why: 'Your colouring is light and cool, so soft, cool pastels and greyed blues suit you while black and orange overpower you.',
  },
  'True Summer': {
    name: 'True Summer',
    colours: ['#4a5878', '#a05d7a', '#d7dbe8', '#5a8fa8', '#2f4f6f'],
    avoid: ['#e07a3f', '#c28a3c', '#ffd23f'],
    why: 'Cool undertones lead in your colouring, so cool blues, roses and slate look natural and golden or orange tones clash.',
  },
  'Soft Summer': {
    name: 'Soft Summer',
    colours: ['#5d6470', '#a3828c', '#d6cdd1', '#7d9a92', '#4d5d6e'],
    avoid: ['#ff6b4a', '#e6007e', '#111111'],
    why: 'Your colouring is gentle, low in contrast and slightly cool, so muted, smoky colours blend with you and bright ones shout over you.',
  },
  'Soft Autumn': SAMPLE_PALETTE,
  'Warm Autumn': {
    name: 'Warm Autumn',
    colours: ['#6b3a1f', '#c46a2c', '#d9b26f', '#6b7d3a', '#2f5d5a'],
    avoid: ['#e6007e', '#9aa6c2', '#ffffff'],
    why: 'Rich warmth runs through your skin and hair, so spice, olive and rust tones look at home on you and icy colours look cold.',
  },
  'Deep Autumn': {
    name: 'Deep Autumn',
    colours: ['#3d2418', '#8c3b23', '#c28a3c', '#3f5a36', '#1f3d4a'],
    avoid: ['#e6e1ef', '#c79bb0', '#9aa6c2'],
    why: 'Your colouring is deep with a warm lean, so dark, rich earth colours hold their own next to you and pale pastels wash out.',
  },
  'Deep Winter': {
    name: 'Deep Winter',
    colours: ['#1c1c2e', '#7a1f3d', '#e8e8ef', '#1f6f5c', '#24356b'],
    avoid: ['#e8a87c', '#d9b26f', '#a3828c'],
    why: 'Your colouring is deep and cool, so dark, strong colours with crisp white look sharp on you and warm, muddy shades look dull.',
  },
  'True Winter': {
    name: 'True Winter',
    colours: ['#1b2236', '#c2185b', '#f4f6fb', '#00897b', '#283593'],
    avoid: ['#e07a3f', '#c28a3c', '#8b4a2b'],
    why: 'Cool undertones lead with clear contrast, so cool, vivid colours and true white suit you and orange or golden browns clash.',
  },
  'Bright Winter': {
    name: 'Bright Winter',
    colours: ['#141826', '#e6007e', '#ffffff', '#00a3a3', '#2448d8'],
    avoid: ['#a3828c', '#8a8173', '#c9a77c'],
    why: 'You have high contrast with a cool lean, so bold, clear colours next to black and white look striking and soft muted shades fade.',
  },
};
