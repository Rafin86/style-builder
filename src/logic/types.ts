export type Category = 'top' | 'bottom' | 'shoes' | 'extra';

export type Piece = {
  id: string;
  name: string;
  category: Category;
  why: string;
  suggestedTop: number;
};

export type SizeChart = { columns: string[]; rows: string[][] };

/** How much a listing says about its fit: garment measurements, a named fit only, or plain S/M/L. Measurements rank first. */
export type FitInfo = 'chart' | 'named' | 'generic';

export type ShopItem = {
  id: string;
  pieceId: string;
  name: string;
  colour: string;
  style: string;
  fit: string;
  price: number;
  /** The item's own colour, for matching against his palette. */
  hex?: string;
  tier?: 'budget' | 'mid' | 'premium';
  fitInfo?: FitInfo;
  sizes?: string[];
  sizeChart?: SizeChart;
  /** True for the starter catalogue: example items, not real products. */
  example?: boolean;
  /** The product page, once items come from a real store feed. */
  url?: string | null;
};

export type SwipeKind = 'wish' | 'saved' | 'pricey' | 'nope';

export type Measurements = {
  chest: string;
  waist: string;
  hips: string;
  inseam: string;
  neck: string;
  sleeve: string;
  shoulders: string;
};

export type Outfit = {
  id: string;
  pieceIds: string[];
  savedAt: number;
  worn: number;
};
