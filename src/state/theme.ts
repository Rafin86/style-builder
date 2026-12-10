import { EXAMPLE_PALETTE, MONO } from '@/logic/catalog';
import type { Palette } from '@/logic/types';

import { useStyle } from './store';

/** The app's colours: greys until the palette is revealed, then the person's palette. */
export function usePalette(): Palette {
  const revealed = useStyle((s) => s.revealed);
  const read = useStyle((s) => s.palette);
  if (read) return read;
  return revealed ? EXAMPLE_PALETTE : MONO;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 14, lg: 22 };
export const font = { sm: 13, md: 16, lg: 20, xl: 26, hero: 34 };
