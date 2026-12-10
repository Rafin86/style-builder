import { forwardRef } from 'react';

import type { Palette, Slot } from '@/logic/types';

import { Avatar, type AvatarHandle, type Outfit } from './Avatar';

/**
 * The dressable figure, behind one interface so the drawing engine can change
 * without touching the screens.
 *
 * Today: the SVG figure (Avatar.tsx), every piece recoloured live from code.
 * Next: a Rive file (assets/rive/figure.riv) with the same slots as colour
 * properties and walk/pose animations. See PRO.md, "Moving the figure to Rive",
 * for what that file needs. When it exists, add RiveFigure here and switch
 * FIGURE_ENGINE; the screens stay the same.
 */
export const FIGURE_ENGINE: 'svg' | 'rive' = 'svg';

export interface FigureProps {
  palette: Palette;
  outfit: Outfit;
  size: number;
  walkInOnMount?: boolean;
  idle?: boolean;
  pulseSlot?: Slot | null;
  onSlotPress?: (slot: Slot) => void;
}

export type FigureHandle = AvatarHandle;

export const Figure = forwardRef<FigureHandle, FigureProps>(function Figure(props, ref) {
  return <Avatar ref={ref} {...props} />;
});

/** Dresses every slot: a studio colour where one was picked, else the default, unless the slot is left off. */
export function studioOutfit(
  colours: Partial<Record<Slot, string>>,
  defaults: Record<Slot, string>,
  off: Partial<Record<Slot, boolean>>,
): Outfit {
  const slots: Slot[] = ['tee', 'bottom', 'jacket', 'shoes', 'belt', 'watch'];
  return Object.fromEntries(
    slots.map((s) => [s, off[s] ? { state: 'none' } : { state: 'owned', colour: colours[s] ?? defaults[s] }]),
  ) as Outfit;
}
