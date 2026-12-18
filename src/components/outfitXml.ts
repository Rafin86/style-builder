import { darken, lighten } from '@/logic/tint';

import { GARMENT_SVG, type GarmentName } from './garmentSources';

/** One part of an outfit, for warm-up cards that show a single garment. */
export type OutfitPart = 'top' | 'bottom' | 'shoes' | 'belt' | 'layer' | 'tie';

export type OutfitDraw = {
  top: string;
  bottom: string;
  belt?: string;
  shoes?: string;
  /** A tee, a crewneck sweater, or a collared shirt (the default). */
  topKind?: 'tee' | 'crew' | 'shirt';
  topStripe?: boolean;
  /** A cardigan or a blazer over the top. */
  layer?: string;
  layerKind?: 'cardigan' | 'blazer';
  tie?: string;
  tieStripe?: boolean;
  shoeKind?: 'shoe' | 'boot';
  /** How the trousers fit: slim (default) or loose, and whether they end clean at the shoe or pool over it. */
  fit?: 'slim' | 'loose';
  hem?: 'clean' | 'long';
  /** Draw just this part, cropped to fill the card. */
  only?: OutfitPart;
};

/** Where each part sits on the shared 100 x 180 canvas, for warm-up cards that show one part filling the card. */
const CROP: Record<OutfitPart, string> = {
  top: '8 8 84 86',
  layer: '12 8 76 90',
  tie: '36 10 28 68',
  bottom: '18 78 64 86',
  belt: '24 70 52 28',
  shoes: '20 134 60 42',
};

/** Half the width of each top and layer, so a top worn under a layer can be narrowed to sit inside it. */
const HALF: Partial<Record<GarmentName, number>> = { tee: 39, sweater: 34.5, 'oxford-shirt': 33, 'dress-shirt': 31.2, cardigan: 34.5, blazer: 30.9 };

const OUTLINE = '#24242a';
const luma = (hex: string) => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};

/** The four colours a garment drawing takes, from one colour: folds a step darker, stitching and buttons in contrast. */
function garmentVars(hex?: string): Record<string, string> | undefined {
  if (!hex) return undefined;
  const c = hex.slice(0, 7);
  return { garment: c, 'garment-shade': darken(c, 0.25), 'garment-detail': luma(c) < 110 ? lighten(c, 0.3) : darken(c, 0.45), outline: OUTLINE };
}

/** One garment, recoloured (or in its own real-item colours when no colour is given). */
function garment(name: GarmentName, hex?: string, wrap?: string): string {
  const vars = garmentVars(hex);
  const body = GARMENT_SVG[name]
    .replace(/var\(--([a-z-]+),\s*(#[0-9a-fA-F]{3,8})\)/g, (_m, k: string, d: string) => vars?.[k] ?? d)
    .replace(/<path /g, '<path fill-rule="evenodd" ');
  return wrap ? `<g transform="${wrap}">${body}</g>` : body;
}

/**
 * Stripes for "one pattern at a time": a copy of the garment's main-colour shapes filled with a stripe pattern,
 * laid over the garment. The pattern is sized in the drawing's own units, so the stripes come out a few units apart.
 */
function stripes(name: GarmentName, hex: string, id: string, diagonal: boolean, wrap?: string): string {
  const src = GARMENT_SVG[name];
  const open = src.match(/^<g [^>]*>/)?.[0] ?? '<g>';
  const scale = parseFloat(open.match(/scale\(([\d.]+)/)?.[1] ?? '1');
  const gap = 6 / scale;
  const ink = luma(hex) < 110 ? lighten(hex, 0.55) : darken(hex, 0.4);
  const main = (src.match(/<path [^>]*var\(--garment,[^>]*>/g) ?? []).map((p) => p.replace(/fill="var\(--garment,\s*#[0-9a-fA-F]+\)"/, `fill="url(#${id})"`)).join('');
  const pattern =
    `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${gap}" height="${gap}"${diagonal ? ' patternTransform="rotate(40)"' : ''}>` +
    `<rect x="0" y="0" width="${gap * 0.32}" height="${gap}" fill="${ink}"/></pattern></defs>`;
  const g = `${pattern}${open}${main}</g>`;
  return wrap ? `<g transform="${wrap}">${g}</g>` : g;
}

/**
 * The SVG for a whole outfit for the game, built from Bizz's garment drawings (approved by Daniel Dec 18) in the
 * lesson's colours: trousers, shoes, a top (tee, sweater, oxford, or a dress shirt with a tie or blazer), the belt
 * over a tucked top, the tie, and a cardigan or blazer. The drawings share one canvas, so they stack without lining up.
 */
export function outfitXml(o: OutfitDraw): string {
    const { top, bottom, belt, layer, tie, only } = o;
    const show = (p: OutfitPart) => !only || only === p;
    const kind = o.topKind ?? 'shirt';
    const blazer = !!layer && o.layerKind === 'blazer';
    const layerName: GarmentName = blazer ? 'blazer' : 'cardigan';
    const topName: GarmentName = kind === 'tee' ? 'tee' : kind === 'crew' ? 'sweater' : tie || blazer ? 'dress-shirt' : 'oxford-shirt';
    const trousers: GarmentName = o.fit === 'loose' ? 'trousers-loose' : o.fit === 'slim' ? 'trousers-slim' : 'chinos';
    const shoeHex = o.shoes ?? '#4a3226';
    const shoeName: GarmentName = o.shoeKind === 'boot' ? 'boots' : luma(shoeHex) > 215 ? 'sneakers' : 'dress-shoes';
    // A top worn under a layer is narrowed to sit inside it, so its sleeves don't stick out.
    const narrow = layer && !only ? Math.min(1, ((HALF[layerName] ?? 34) - 1) / (HALF[topName] ?? 34)) : 1;
    const topWrap = narrow < 1 ? `translate(50,0) scale(${narrow.toFixed(3)},1) translate(-50,0)` : undefined;
    // A long hem pools over the shoes: the trousers are drawn after the shoes and run a little longer.
    const long = o.hem === 'long';
    const parts: string[] = [];
    const legs = show('bottom') ? garment(trousers, bottom, long ? 'translate(0,82) scale(1,1.09) translate(0,-82)' : undefined) : '';
    const feet = show('shoes') ? garment(shoeName, shoeHex) : '';
    parts.push(long ? feet + legs : legs + feet);
    if (show('top')) {
      parts.push(garment(topName, top, topWrap));
      if (o.topStripe) parts.push(stripes(topName, top, 'topStripe', false, topWrap));
    }
    // The belt goes over a tucked top; a buttoned blazer covers it.
    if (belt && show('belt') && !(blazer && !only)) parts.push(garment('belt', belt));
    if (tie && (show('tie') || only === 'top')) {
      parts.push(garment('tie', tie));
      if (o.tieStripe) parts.push(stripes('tie', tie, 'tieStripe', true));
    }
    if (layer && (show('layer') || only === 'top')) parts.push(garment(layerName, layer));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${only ? CROP[only] : '6 6 88 170'}">${parts.join('')}</svg>`;
}
