import { SvgXml } from 'react-native-svg';

import { darken, svgVars, tint } from '@/logic/tint';
import { useStore } from '@/state/store';

import { FRONT_SVG, OUTFIT_SVG, SELFIE_SVG, SHOP_SVG, SIDE_SVG } from './svgSources';

const SOURCES = { shop: SHOP_SVG, outfit: OUTFIT_SVG, selfie: SELFIE_SVG, front: FRONT_SVG, side: SIDE_SVG };
export type SvgName = keyof typeof SOURCES;

/** True for a light colour, by its brightness. */
function isLight(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

/** Calm greys for a locked card. */
const GREY = svgVars(['#6a6a6a', '#8a8a8a', '#b4b4b4', '#9a9a9a', '#7a7a7a']);

/**
 * One of Daniel's traced SVGs, inlined so its CSS colour variables take effect.
 * With a palette, the variables come from the person's colours; before one is found,
 * each variable keeps the default colour written in the file. `muted` draws it in greys.
 * `background` paints the file's background (and the gaps that show it) in the colour it sits on.
 */
export function PaletteSvg({ name, muted, background }: { name: SvgName; muted?: boolean; background?: string }) {
  const palette = useStore((s) => s.palette);
  const base = muted ? GREY[name] : palette ? svgVars(palette.colours)[name] : {};
  // On a card, the file's background takes the card's own colour, so the icon sits straight on the card with no box.
  // The poses paint their backdrop with the paper colour; the icons and the selfie use the background colour.
  const backdrop = name === 'front' || name === 'side' ? 'palette-paper' : 'palette-background';
  const vars: Record<string, string> = background ? { ...base, [backdrop]: background } : { ...base };
  // The outfit icon's lines are light, made for a dark tile; on a light card they turn dark so they still show.
  if (background && name === 'outfit' && isLight(background)) {
    vars['palette-line'] = muted ? '#6a6a6a' : palette ? darken(palette.colours[0], 0.25) : '#4e251d';
  }
  return <SvgXml xml={tint(SOURCES[name], vars)} width="100%" height="100%" />;
}
