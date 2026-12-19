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
const GUTTER = 2;
const TILE = '#ebe5d9';

type Cell = [number, number, number, number];

/** The transform that fits a box into a cell, centred, with a little room round it. */
function fit(box: [number, number, number, number], [cx, cy, cw, ch]: Cell, room = 0.86): string {
  const [x0, y0, x1, y1] = box;
  const k = Math.min((cw * room) / (x1 - x0), (ch * room) / (y1 - y0));
  const tx = cx + (cw - (x1 - x0) * k) / 2 - x0 * k;
  const ty = cy + (ch - (y1 - y0) * k) / 2 - y0 * k;
  return `translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${k.toFixed(4)})`;
}

const tile = ([x, y, w, h]: Cell) => `<rect x="${x + GUTTER / 2}" y="${y + GUTTER / 2}" width="${w - GUTTER}" height="${h - GUTTER}" rx="4" fill="${TILE}"/>`;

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
 * The SVG for a whole outfit for the game, as a collage (Daniel, Dec 19: "like we see in Pinterest"): each piece
 * in its own tile, nothing overlapping. The top (or the layer, when there is one) takes the big square, the trousers
 * run down the right-hand side, and the rest (shoes, then the top under a layer, the tie and the belt) fill smaller
 * tiles under the big square. Pieces come from Bizz's garment drawings, in the lesson's colours.
 * A single part (warm-up cards) fills the card on its own.
 */
export function outfitXml(o: OutfitDraw): string {
  const { top, bottom, belt, layer, tie, only } = o;
  const kind = o.topKind ?? 'shirt';
  const blazer = !!layer && o.layerKind === 'blazer';
  const layerName: GarmentName = blazer ? 'blazer' : 'cardigan';
  const topName: GarmentName = kind === 'tee' ? 'tee' : kind === 'crew' ? 'sweater' : tie || blazer ? 'dress-shirt' : 'oxford-shirt';
  const trousers: GarmentName = o.fit === 'loose' ? 'trousers-loose' : o.fit === 'slim' ? 'trousers-slim' : 'chinos';
  const shoeHex = o.shoes ?? '#4a3226';
  const shoeName: GarmentName = o.shoeKind === 'boot' ? 'boots' : luma(shoeHex) > 215 ? 'sneakers' : 'dress-shoes';
  const long = o.hem === 'long';

  type Piece = { box: [number, number, number, number]; draw: (wrap: string) => string };
  const topPiece: Piece = {
    box: BOX[topName],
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
    : // Every pair of trousers shares one frame (the loose pair's), so they come out the same length and a loose fit reads wider, not shorter.
      { box: [25.3, 82, 74.3, 160], draw: (w) => garment(trousers, bottom, w) };
  const feet: Piece = { box: BOX[shoeName], draw: (w) => garment(shoeName, shoeHex, w) };
  const beltPiece: Piece | null = belt ? { box: BOX.belt, draw: (w) => garment('belt', belt, w) } : null;
  const tiePiece: Piece | null = tie
    ? { box: BOX.tie, draw: (w) => garment('tie', tie, w) + (o.tieStripe ? stripes('tie', tie, 'tieStripe', true, w) : '') }
    : null;
  const layerPiece: Piece | null = layer ? { box: BOX[layerName], draw: (w) => garment(layerName, layer, w) } : null;

  if (only) {
    const one = only === 'top' ? topPiece : only === 'bottom' ? legs : only === 'shoes' ? feet : only === 'belt' ? beltPiece : only === 'tie' ? tiePiece : layerPiece;
    if (!one) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"></svg>';
    const [x0, y0, x1, y1] = one.box;
    const pad = Math.max(x1 - x0, y1 - y0) * 0.08;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(x0 - pad).toFixed(1)} ${(y0 - pad).toFixed(1)} ${(x1 - x0 + 2 * pad).toFixed(1)} ${(y1 - y0 + 2 * pad).toFixed(1)}">${one.draw('translate(0,0)')}</svg>`;
  }

  const LEFT = 58;
  const BIG = 72;
  const big = layerPiece ?? topPiece;
  const rest = [feet, layerPiece ? topPiece : null, tiePiece, beltPiece].filter((p): p is Piece => !!p);
  const cells: [Piece, Cell][] = [
    [big, [0, 0, LEFT, BIG]],
    [legs, [LEFT, 0, CW - LEFT, CH]],
  ];
  // Under the big square: one tile fills the space, two stack, and three or four go one wide then pairs.
  const below = CH - BIG;
  if (rest.length === 1) cells.push([rest[0], [0, BIG, LEFT, below]]);
  else if (rest.length === 2) rest.forEach((p, i) => cells.push([p, [0, BIG + (i * below) / 2, LEFT, below / 2]]));
  else {
    const rowH = below / 2;
    cells.push([rest[0], [0, BIG, LEFT, rowH]]);
    const pair = rest.slice(1);
    const w = LEFT / pair.length;
    pair.forEach((p, i) => cells.push([p, [i * w, BIG + rowH, w, rowH]]));
  }
  const body = cells.map(([p, c]) => tile(c) + p.draw(fit(p.box, c, p === legs ? 0.94 : 0.86))).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW} ${CH}">${body}</svg>`;
}
