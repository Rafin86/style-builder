/** Pure helpers for the Pro features: palettes from the AI, outfit colours, saving. */
import type { Palette, Slot } from './types';

const HEX = /^#[0-9a-f]{6}$/i;

export function isHex(v: unknown): v is string {
  return typeof v === 'string' && HEX.test(v);
}

function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** Blend two colours; t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const x = toRgb(a);
  const y = toRgb(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

/** Relative brightness, 0 (black) to 1 (white). */
export function lightness(hex: string): number {
  const [r, g, b] = toRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * Turns a palette reading (from the AI or the sample) into the app's colours:
 * a deep background from the darkest swatch, the person's white for text and
 * their accent for buttons. Bad colour codes are dropped, never shown.
 */
export function paletteFromReading(r: {
  name: string;
  season: string;
  white: string;
  accent: string;
  swatches: { name: string; hex: string }[];
}): Palette {
  const swatches = r.swatches.filter((s) => isHex(s.hex) && typeof s.name === 'string').slice(0, 8);
  const white = isHex(r.white) ? r.white : '#F2F2F2';
  const accent = isHex(r.accent) ? r.accent : swatches[swatches.length - 1]?.hex ?? '#BDBDBD';
  const darkest = swatches.reduce<string>((d, s) => (lightness(s.hex) < lightness(d) ? s.hex : d), '#202020');
  const base = mix(darkest, '#000000', 0.55);
  return {
    name: r.name || 'Your palette',
    season: r.season || '',
    white,
    base,
    surface: mix(base, white, 0.06),
    surfaceRaised: mix(base, white, 0.12),
    text: white,
    textMuted: mix(white, base, 0.35),
    accent,
    swatches,
  };
}

/** Classic colours every man can wear, offered beside the palette in the colour studio. */
export const NEUTRALS: Record<Slot, { name: string; hex: string }[]> = {
  tee: [
    { name: 'White', hex: '#F4F4F2' },
    { name: 'Light blue', hex: '#A9C4E2' },
    { name: 'Heather grey', hex: '#9B9B9B' },
    { name: 'Black', hex: '#1C1C1C' },
  ],
  bottom: [
    { name: 'Navy', hex: '#1F2A44' },
    { name: 'Charcoal', hex: '#3A3A3C' },
    { name: 'Khaki', hex: '#BFA77A' },
    { name: 'Dark denim', hex: '#2B3A55' },
  ],
  jacket: [
    { name: 'Navy', hex: '#1E2740' },
    { name: 'Charcoal', hex: '#36373B' },
    { name: 'Camel', hex: '#B98A55' },
    { name: 'Olive', hex: '#5E6B3A' },
  ],
  shoes: [
    { name: 'Dark brown', hex: '#4A2E1E' },
    { name: 'Black', hex: '#141414' },
    { name: 'Tan', hex: '#A0673A' },
    { name: 'White', hex: '#EDEDED' },
  ],
  belt: [
    { name: 'Dark brown', hex: '#4A2E1E' },
    { name: 'Black', hex: '#141414' },
    { name: 'Tan', hex: '#A0673A' },
  ],
  watch: [
    { name: 'Steel', hex: '#B8BCC2' },
    { name: 'Gold', hex: '#C9A24B' },
    { name: 'Black', hex: '#1C1C1C' },
  ],
};

/** Colour choices for one slot: the person's palette first, then the classics, no repeats. */
export function colourOptions(slot: Slot, palette: Palette): { name: string; hex: string }[] {
  const seen = new Set<string>();
  const out: { name: string; hex: string }[] = [];
  for (const c of [...palette.swatches, ...NEUTRALS[slot]]) {
    const key = c.hex.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
  }
  return out;
}

/** Keeps only plain data from the saved state (no functions), ready to save. */
export function snapshotOf(state: Record<string, unknown>, now: Date) {
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(state)) {
    if (typeof v !== 'function') data[k] = v;
  }
  return { version: 1 as const, savedAt: now.toISOString(), data };
}

/** Which of two saves is newer; null when neither exists. */
export function newer<T extends { savedAt: string }>(a: T | null, b: T | null): T | null {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(a.savedAt) >= Date.parse(b.savedAt) ? a : b;
}
