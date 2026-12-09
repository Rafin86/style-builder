/** The places on the avatar a piece can sit. */
export type Slot = 'tee' | 'bottom' | 'jacket' | 'shoes' | 'belt' | 'watch';

/** A colour palette read from the colour photo (example data in practice mode). */
export interface Palette {
  name: string;
  season: string;
  /** "Your white": the version of white that suits you. */
  white: string;
  /** Deep base used for the app background. */
  base: string;
  surface: string;
  surfaceRaised: string;
  text: string;
  textMuted: string;
  /** Highlight colour: pulses, buttons, the store alert outline. */
  accent: string;
  /** Swatches shown at the reveal, in order. */
  swatches: { name: string; hex: string }[];
}

export interface LevelItem {
  id: string;
  slot: Slot;
  name: string;
  why: string;
  /** Colour the piece takes on the avatar once you own it. */
  colour: string;
  /** The small move he does when this piece goes solid. */
  move: Move;
  /** Grouping on the checklist. */
  group: 'Tops' | 'Bottoms' | 'Jackets' | 'Shoes' | 'Extras';
  /** Which videos or guides name this piece. */
  sources: SourceId[];
}

export type Move = 'collar' | 'pockets' | 'shoulders' | 'shine' | 'belt' | 'watch';

/** Where a piece or a style comes from. */
export type SourceId =
  | 'cr-15'
  | 'cr-less'
  | 'cr-put-together'
  | 'ks-four'
  | 'ks-shoes'
  | 'modest-man'
  | 'jacomet'
  | 'sartorialist';

export interface Source {
  id: SourceId;
  /** Who made it. */
  author: string;
  /** The video or guide's name. */
  title: string;
  url: string;
}

/** One of Kevin Samuels' four basic outfits, built from level one pieces. */
export interface OutfitCheck {
  id: string;
  name: string;
  when: string;
  itemIds: string[];
}

export interface Product {
  id: string;
  itemId: string;
  name: string;
  store: string;
  price: number;
  colour: string;
  note: string;
}

export interface Budget {
  /** Most they'd spend on one piece, in dollars. */
  perPiece: number;
  /** Monthly clothing budget, in dollars. */
  monthly: number;
}

export interface ClosetFinding {
  name: string;
  bucket: 'keep' | 'not-right' | 'later';
  reason: string;
  /** Level one item this finding fills, when it is a keeper. */
  itemId?: string;
}

/** Where an outfit gets worn. "How do you spend your days" picks these. */
export type Context = 'office-suit' | 'office-bizcas' | 'work-casual' | 'weekend' | 'outdoors' | 'gym' | 'date' | 'party' | 'culture' | 'event';

/** One question in the "tell us about you" questionnaire at the start of level two. */
export interface LifeQuestion {
  id: string;
  prompt: string;
  /** How many options can be picked; one when left out. */
  pick?: number;
  options: { id: string; label: string; contexts: Context[]; suggests: string[] }[];
}

/** A real-world men's style you can pick at level two (no high fashion). */
export interface StyleOption {
  id: string;
  name: string;
  /** One line on what it looks like. */
  blurb: string;
  /** Broad tags that match the level two templates. */
  tags: string[];
}

export interface StyleTemplate {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  /** Whose way of dressing this style is drawn from. */
  source: SourceId;
  /** Two or three rules of the style, in our own words. */
  principles: string[];
  keyPieces: string[];
  /** How the avatar dresses when this style is chosen. */
  outfit: Record<Slot, string>;
}

export interface StoreAlert {
  itemId: string;
  product: Product;
  distanceMi: number;
}

/** A whole outfit shown in the level two swipe game. */
export interface SwipeOutfit {
  id: string;
  name: string;
  /** The pieces, in plain words. */
  pieces: string[];
  /** Style ids this outfit belongs to. */
  styles: string[];
  contexts: Context[];
  /** Colour per slot; a slot left out is not part of the look. */
  outfit: Partial<Record<Slot, string>>;
}
