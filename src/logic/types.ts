export type Category = 'top' | 'bottom' | 'shoes' | 'extra';

export type Piece = {
  id: string;
  name: string;
  category: Category;
  why: string;
  suggestedTop: number;
};

export type ShopItem = {
  id: string;
  pieceId: string;
  name: string;
  colour: string;
  style: string;
  fit: string;
  price: number;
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
