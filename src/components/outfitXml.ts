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
  /** Jeans in place of chinos, for his own dark jeans. */
  bottomKind?: 'chinos' | 'jeans';
  /** Draw just this part, cropped to fill the card. */
  only?: OutfitPart;
  /** A heading for the flat lay, like "CAMEL + FOREST". */
  title?: string;
  /** The outfit's colours with their names, shown as a column of circles down the right. */
  swatches?: { hex: string; name: string }[];
};

/** Where each drawing sits on the shared 100 x 180 canvas: x0, y0, x1, y1. Each piece is cut out by this box for its tile. */
const BOX: Record<GarmentName, [number, number, number, number]> = {
  tee: [11, 12, 89, 90],
  sweater: [15.3, 12.3, 84.3, 84.3],
  'oxford-shirt': [17, 12.7, 82.7, 89.3],
  'dress-shirt': [18.7, 12.3, 81, 89.3],
  cardigan: [15.3, 12.3, 84.3, 89],
  blazer: [19, 11.7, 80.7, 95],
  tie: [44, 13.7, 55.7, 75],
  chinos: [33.3, 81.7, 66.7, 160],
  jeans: [32.7, 81.7, 67, 160],
  'trousers-slim': [32.3, 82, 67.7, 159.7],
  'trousers-loose': [25.3, 82.3, 74.3, 159.7],
  belt: [28, 80, 71.7, 87.7],
  'dress-shoes': [27, 149, 72.7, 171.7],
  sneakers: [27.3, 149, 72.7, 171.7],
  boots: [24, 138, 75.7, 171.3],
};

/** The outfit card's canvas: the shape of the practice cards. */
const CW = 100;
const CH = 156;
/** The flat lay's backdrop: one soft warm surface with light falling from the top left. */
const BACKDROP =
  '<defs><radialGradient id="light" cx="0.3" cy="0.2" r="0.95"><stop offset="0" stop-color="#f7f1e8"/><stop offset="1" stop-color="#e6dccd"/></radialGradient></defs>' +
  `<rect x="0" y="0" width="${100}" height="${156}" fill="url(#light)"/>`;
const SHADOW = '#5b4a3a';
const INK = '#3a2f28';

type Cell = [number, number, number, number];

/** The transform that fits a box into a cell, centred, with a little room round it. */
function fit(box: [number, number, number, number], [cx, cy, cw, ch]: Cell, room = 0.86): string {
  const [x0, y0, x1, y1] = box;
  const k = Math.min((cw * room) / (x1 - x0), (ch * room) / (y1 - y0));
  const tx = cx + (cw - (x1 - x0) * k) / 2 - x0 * k;
  const ty = cy + (ch - (y1 - y0) * k) / 2 - y0 * k;
  return `translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(4)})`;
}

/** A soft shadow for a piece lying on the backdrop: its silhouette, a touch down and right, faint. */
function shadow(name: GarmentName, wrap: string): string {
  const src = GARMENT_SVG[name];
  const open = src.match(/^<g [^>]*>/)?.[0] ?? '<g>';
  const shapes = (src.match(/<path [^>]*var\(--(?:garment|outline),[^>]*>/g) ?? [])
    .map((p) => p.replace(/fill="var\(--[a-z-]+,\s*#[0-9a-fA-F]+\)"/, `fill="${SHADOW}"`).replace('<path ', '<path fill-rule="evenodd" '))
    .join('');
  return `<g opacity="0.16" transform="translate(0.9,1.4)"><g transform="${wrap}">${open}${shapes}</g></g></g>`;
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
 * The SVG for a whole outfit for the game, as a styled flat lay (Daniel, Dec 19, from his "Camel + Forest" pick:
 * "this is your outfit. These are the individual items that make up your outfit."). One soft backdrop, each piece
 * lying flat with a soft shadow and nothing overlapping: the biggest piece (the layer, or the top) tall on the left,
 * the top and the trousers to its right, the shoes and small accessories grouped bottom left, the outfit's colours
 * as named circles down the right, and an optional title across the top. A single part (warm-up cards) fills the
 * card on its own. Pieces come from Bizz's garment drawings, in the lesson's colours.
 */
export function outfitXml(o: OutfitDraw): string {
  const { top, bottom, belt, layer, tie, only } = o;
  const kind = o.topKind ?? 'shirt';
  const blazer = !!layer && o.layerKind === 'blazer';
  const layerName: GarmentName = blazer ? 'blazer' : 'cardigan';
  const topName: GarmentName = kind === 'tee' ? 'tee' : kind === 'crew' ? 'sweater' : tie || blazer ? 'dress-shirt' : 'oxford-shirt';
  const trousers: GarmentName = o.fit === 'loose' ? 'trousers-loose' : o.fit === 'slim' ? 'trousers-slim' : o.bottomKind === 'jeans' ? 'jeans' : 'chinos';
  const shoeHex = o.shoes ?? '#4a3226';
  const shoeName: GarmentName = o.shoeKind === 'boot' ? 'boots' : luma(shoeHex) > 215 ? 'sneakers' : 'dress-shoes';
  const long = o.hem === 'long';

  type Piece = { box: [number, number, number, number]; draw: (wrap: string) => string; shadowOf?: GarmentName };
  const topPiece: Piece = {
    box: BOX[topName],
    shadowOf: topName,
    draw: (w) => garment(topName, top, w) + (o.topStripe ? stripes(topName, top, 'topStripe', false, w) : ''),
  };
  // Trousers that are too long are shown over the shoes, longer, so the pooling hem reads; otherwise they stand alone.
  const [bx0, , bx1] = BOX[trousers];
  const [sx0, , sx1, sy1] = BOX[shoeName];
  const legs: Piece = long
    ? {
        box: [Math.min(bx0, sx0), 81, Math.max(bx1, sx1), Math.max(sy1, 82 + (BOX[trousers][3] - 82) * 1.09)],
        draw: (w) => `<g transform="${w}">${garment(shoeName, shoeHex)}${garment(trousers, bottom, 'translate(0,82) scale(1,1.09) translate(0,-82)')}</g>`,
      }
    : // Where a look sets the fit, slim and loose share one frame (the loose pair's), so they come out the same length and loose reads wider.
      { box: o.fit ? [25.3, 82, 74.3, 160] : BOX[trousers], draw: (w) => garment(trousers, bottom, w), shadowOf: trousers };
  const feet: Piece = { box: BOX[shoeName], draw: (w) => garment(shoeName, shoeHex, w), shadowOf: shoeName };
  const beltPiece: Piece | null = belt ? { box: BOX.belt, draw: (w) => garment('belt', belt, w), shadowOf: 'belt' } : null;
  const tiePiece: Piece | null = tie
    ? { box: BOX.tie, shadowOf: 'tie', draw: (w) => garment('tie', tie, w) + (o.tieStripe ? stripes('tie', tie, 'tieStripe', true, w) : '') }
    : null;
  const layerPiece: Piece | null = layer ? { box: BOX[layerName], draw: (w) => garment(layerName, layer, w), shadowOf: layerName } : null;

  if (only) {
    const one = only === 'top' ? topPiece : only === 'bottom' ? legs : only === 'shoes' ? feet : only === 'belt' ? beltPiece : only === 'tie' ? tiePiece : layerPiece;
    if (!one) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>';
    const [x0, y0, x1, y1] = one.box;
    const pad = Math.max(x1 - x0, y1 - y0) * 0.08;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(x0 - pad).toFixed(1)} ${(y0 - pad).toFixed(1)} ${(x1 - x0 + 2 * pad).toFixed(1)} ${(y1 - y0 + 2 * pad).toFixed(1)}">${one.draw('translate(0,0)')}</svg>`;
  }

  const head = o.title ? 17 : 4;
  const sw = o.swatches?.length ? 18 : 0;
  const right = CW - sw; // the pieces' area ends where the colour column starts
  // With a layer the two columns split evenly; without one the top gets the wider column and the trousers a narrow one.
  const mid = layerPiece ? Math.round(right * 0.5) : Math.round(right * 0.61);
  const cells: [Piece & { name?: GarmentName }, Cell][] = [];
  const acc = [beltPiece, tiePiece].filter((p): p is Piece => !!p);
  if (layerPiece) {
    cells.push([layerPiece, [1, head, mid - 1, 86]]);
    cells.push([topPiece, [mid, head, right - mid, 44]]);
    cells.push([legs, [mid, head + 44, right - mid, CH - head - 46]]);
    cells.push([feet, [1, head + 86, mid - 1, acc.length ? 32 : CH - head - 88]]);
  } else {
    cells.push([topPiece, [1, head, mid - 1, 62]]);
    cells.push([legs, [mid, head, right - mid, CH - head - 2]]);
    cells.push([feet, [1, head + 62, mid - 1, acc.length ? 36 : CH - head - 64]]);
  }
  if (acc.length) {
    const [, fy, , fh] = cells[cells.length - 1][1];
    const y = fy + fh;
    const h = CH - y - 2;
    // The belt is long and the tie is tall and thin, so the belt gets most of the width.
    if (acc.length === 1) cells.push([acc[0], [1, y, mid - 1, h]]);
    else {
      const bw = (mid - 1) * 0.68;
      cells.push([acc[0], [1, y, bw, h]]);
      cells.push([acc[1], [1 + bw, y, mid - 1 - bw, h]]);
    }
  }
  const pieces = cells.map(([p, c]) => {
    const w = fit(p.box, c, p === legs ? 0.92 : 0.86);
    return (p.shadowOf ? shadow(p.shadowOf, w) : '') + p.draw(w);
  });
  const title = o.title
    ? `<text x="${CW / 2}" y="12" text-anchor="middle" font-family="serif" font-size="9" font-weight="bold" letter-spacing="0.6" fill="${INK}">${esc(o.title)}</text>`
    : '';
  const dots = (o.swatches ?? [])
    .slice(0, 5)
    .map((c, i) => {
      const cy = head + 8 + i * 21;
      const cx = right + sw / 2;
      return (
        `<circle cx="${cx}" cy="${cy}" r="5.6" fill="${c.hex}" stroke="${darken(c.hex.slice(0, 7), 0.25)}" stroke-width="0.5"/>` +
        `<text x="${cx}" y="${cy + 10.5}" text-anchor="middle" font-family="serif" font-size="4.2" fill="${INK}">${esc(c.name)}</text>`
      );
    })
    .join('');
  const body = BACKDROP + title + pieces.join('') + dots;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW} ${CH}">${body}</svg>`;
}
