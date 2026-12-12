import { useColorScheme } from 'react-native';

import { useStore } from './store';

export type Theme = {
  dark: boolean;
  bg: string;
  surface: string;
  ink: string;
  mute: string;
  line: string;
  btn: string;
  btnInk: string;
  /** first accent: buttons, progress, chips, owned outlines, Shop edge, bubbles */
  a1: string;
  a1ink: string;
  a1soft: string;
  /** second accent: card edges */
  a2: string;
  /** third accent: selected tab text */
  a3: string;
  /** all five palette colours, for the gradient (or greys before the burst) */
  grad: string[];
  hasPalette: boolean;
};

const lighten = (hex: string, t: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const palette = useStore((s) => s.palette);
  const base = dark
    ? { bg: '#111213', surface: '#1d1f21', ink: '#f2f1ee', mute: '#9a9c9e', line: '#2a2c2e', btn: '#f2f1ee', btnInk: '#111213' }
    : { bg: '#ffffff', surface: '#f3f2ef', ink: '#141414', mute: '#6c6e70', line: '#ececea', btn: '#111111', btnInk: '#ffffff' };
  if (!palette) {
    return { dark, ...base, a1: base.btn, a1ink: base.btnInk, a1soft: base.surface, a2: base.mute, a3: base.ink, grad: [base.ink, base.mute], hasPalette: false };
  }
  const [c1, c2, c3, c4, c5] = palette.colours;
  const lift = (h: string) => (dark ? lighten(h, 0.35) : h);
  return {
    dark,
    ...base,
    a1: lift(c4),
    a1ink: dark ? '#111111' : '#ffffff',
    a1soft: dark ? '#2a2f26' : lighten(c4, 0.88),
    a2: lift(c1),
    a3: lift(c5),
    grad: [c1, c2, c3, c4, c5].map(lift),
    hasPalette: true,
  };
}

export const SERIF = 'serif';
