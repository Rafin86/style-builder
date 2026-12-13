import { SvgXml } from 'react-native-svg';

import { tint } from '@/logic/tint';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

import { FRONT_SVG, OUTFIT_SVG, SELFIE_SVG, SHOP_SVG, SIDE_SVG } from './svgSources';

const SOURCES = { shop: SHOP_SVG, outfit: OUTFIT_SVG, selfie: SELFIE_SVG, front: FRONT_SVG, side: SIDE_SVG };
export type SvgName = keyof typeof SOURCES;


/** The five colours of the person's palette, or calm greys before it's found. */
function usePaletteColours() {
  const t = useTheme();
  const palette = useStore((s) => s.palette);
  if (palette) {
    const [c1, c2, c3, c4, c5] = palette.colours;
    return { c1, c2, c3, c4, c5, ink: c1, light: c3, dot: c4 };
  }
  return { c1: '#4a4a4a', c2: '#8a8a8a', c3: '#d9d6d0', c4: t.dark ? '#d0d0d0' : '#2a2a2a', c5: '#6a6a6a', ink: '#1a1a1a', light: '#F5D9A8', dot: '#C9A86A' };
}

const GREY = { c1: '#7a7a7a', c2: '#9a9a9a', c3: '#c4c4c4', c4: '#8a8a8a', c5: '#a8a8a8', ink: '#6a6a6a', light: '#d4d4d4', dot: '#9a9a9a' };

/** One of Daniel's SVGs, coloured from the palette. `muted` draws it in greys (a locked card). */
export function PaletteSvg({ name, muted }: { name: SvgName; muted?: boolean }) {
  const own = usePaletteColours();
  const p = muted ? GREY : own;
  const vars: Record<SvgName, Record<string, string>> = {
    // deck of cards: dark faces in the first palette colour, light edges, the shirt in the main accent
    shop: { fill: p.c1, ink: p.c3, accent: p.c4 },
    // outfit cycle: arrows in the main accent, then shirt, trousers and shoe in three other palette colours
    outfit: { arrow: p.c4, accent: p.c2, accent2: p.c5, accent3: p.c3, ink: p.c3 },
    // silhouettes: figure in the first palette colour; the paper stays white, since that's what he holds up
    selfie: { ink: p.ink, paper: '#FFFFFF', light: p.light, accent: p.dot },
    front: { ink: p.ink },
    side: { ink: p.ink },
  };
  const xml = tint(SOURCES[name], vars[name]);
  return <SvgXml xml={xml} width="100%" height="100%" />;
}
