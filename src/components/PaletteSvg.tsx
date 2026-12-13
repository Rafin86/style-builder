import { SvgXml } from 'react-native-svg';

import { svgVars, tint } from '@/logic/tint';
import { useStore } from '@/state/store';

import { FRONT_SVG, OUTFIT_SVG, SELFIE_SVG, SHOP_SVG, SIDE_SVG } from './svgSources';

const SOURCES = { shop: SHOP_SVG, outfit: OUTFIT_SVG, selfie: SELFIE_SVG, front: FRONT_SVG, side: SIDE_SVG };
export type SvgName = keyof typeof SOURCES;

/** Calm greys for a locked card. */
const GREY = svgVars(['#6a6a6a', '#8a8a8a', '#b4b4b4', '#9a9a9a', '#7a7a7a']);

/**
 * One of Daniel's traced SVGs, inlined so its CSS colour variables take effect.
 * With a palette, the variables come from the person's colours; before one is found,
 * each variable keeps the default colour written in the file. `muted` draws it in greys.
 */
export function PaletteSvg({ name, muted }: { name: SvgName; muted?: boolean }) {
  const palette = useStore((s) => s.palette);
  const vars = muted ? GREY[name] : palette ? svgVars(palette.colours)[name] : {};
  return <SvgXml xml={tint(SOURCES[name], vars)} width="100%" height="100%" />;
}
