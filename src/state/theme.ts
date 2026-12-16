import { useColorScheme } from 'react-native';

import { themeColours } from '@/logic/themeColours';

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


export function useTheme(): Theme {
  const dark = useColorScheme() === 'dark';
  const palette = useStore((s) => s.palette);
  const base = dark
    ? { bg: '#111213', surface: '#1d1f21', ink: '#f2f1ee', mute: '#9a9c9e', line: '#2a2c2e', btn: '#f2f1ee', btnInk: '#111213' }
    : { bg: '#ffffff', surface: '#f3f2ef', ink: '#141414', mute: '#6c6e70', line: '#ececea', btn: '#111111', btnInk: '#ffffff' };
  if (!palette) {
    return { dark, ...base, a1: base.btn, a1ink: base.btnInk, a1soft: base.surface, a2: base.mute, a3: base.ink, grad: [base.ink, base.mute], hasPalette: false };
  }
  // Every colour the app uses is worked out from his palette, so the app changes when his palette does.
  const c = themeColours(palette.colours, dark);
  return { dark, ...base, ...c, hasPalette: true };
}

export const SERIF = 'serif';
