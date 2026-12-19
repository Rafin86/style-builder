/**
 * The daily session's lessons, built from the curriculum in the design doc (Dec 18): four levels, one new idea a
 * lesson, and earlier rules reused in practice. Each lesson's warm-up previews its idea before the coach explains it.
 * Plain data and logic, so it can be tested. The curriculum itself never shows as a screen: it is what the game runs on.
 */

/** Named colours for the lessons, tuned to read well on the drawn garments. */
export const C = {
  navy: '#26345A',
  charcoal: '#3B4148',
  red: '#B3322E',
  green: '#3F7A4A',
  forest: '#2F5A3C',
  burgundy: '#7A2235',
  yellow: '#E2B33A',
  rust: '#B4572F',
  cream: '#EFE4CC',
  sage: '#9DB08A',
  olive: '#6E7442',
  gray: '#8C8F94',
  brown: '#6B4A33',
  white: '#F7F6F2',
  sky: '#A9C1DC',
  tan: '#C4A57B',
  camel: '#C08A52',
  chocolate: '#4A3226',
  black: '#222226',
} as const;

export type ColourName = keyof typeof C;

/** The outfit shown. Shoes stay a dark brown when not given; no belt, tie or layer unless given. */
export type Look = {
  top: ColourName;
  bottom: ColourName;
  shoes?: ColourName;
  belt?: ColourName;
  topKind?: 'tee' | 'crew' | 'shirt';
  topStripe?: boolean;
  layer?: ColourName;
  layerKind?: 'cardigan' | 'blazer';
  tie?: ColourName;
  tieStripe?: boolean;
  shoeKind?: 'shoe' | 'boot';
  fit?: 'slim' | 'loose';
  hem?: 'clean' | 'long';
};

export type LevelId = 'foundation' | 'range' | 'elevate' | 'signature';
export const LEVEL_ORDER: LevelId[] = ['foundation', 'range', 'elevate', 'signature'];
export const LEVEL_NAME: Record<LevelId, string> = { foundation: 'Foundation', range: 'Range', elevate: 'Elevate', signature: 'Signature' };

/** A piece of the outfit, as the warm-up and the drawings name them. */
export type Part = 'top' | 'bottom' | 'shoes' | 'belt' | 'layer' | 'tie';

/**
 * Fix it, the warm-up (Daniel, Dec 19: the sorting warm-up felt like flash cards). Each round shows a whole outfit
 * with one piece breaking today's rule. He swaps that piece for one of two or three options; the right one snaps in
 * with a reason, a wrong one shakes and gives the hint.
 */
export type FixRound = { look: Look; part: Part; right: Partial<Look>; wrong: Partial<Look>[]; why: string };
export type Fix = { prompt?: string; hint: string; rounds: FixRound[] };

/**
 * Make it yours: he builds an outfit that follows the rule from his own wardrobe, or from his palette where he
 * doesn't own the piece (Daniel, Dec 19). layer adds a cardigan or blazer slot, tie a tie slot; tees offers tees and
 * sweaters as well as shirts; colourLeather offers shoes and belts in his palette colours too; stripes offers
 * striped shirts and ties; variant offers each pair of trousers in two fits or two lengths.
 */
export type BuildSpec = {
  prompt: string;
  layer?: 'cardigan' | 'blazer' | 'any';
  tie?: boolean;
  tees?: boolean;
  colourLeather?: boolean;
  stripes?: boolean;
  variant?: 'fit' | 'hem';
};

export type Check = { prompt: string; right: Look; wrong: Look; why: string; whyNot: string };

export type Lesson = {
  /** Its place on the whole path, from 1. */
  day: number;
  level: LevelId;
  /** Its place within its level, from 1. */
  n: number;
  title: string;
  /** The concept, read in the coach's chat bubble. */
  rule: string;
  /** One short example of the rule, in the bubble after it. */
  example: string;
  /** Fix it: whole outfits with one piece to swap, previewing the rule before the coach explains it. */
  fix: Fix;
  /** The practice question: one look follows the rule, one doesn't, and each says why. */
  check: Check;
  /** Make it yours: he builds an outfit that follows the rule from his wardrobe and palette. */
  build: BuildSpec;
  takeaway: string;
  /** A hint of the next lesson, shown on the finish screen. */
  tomorrow: string;
  /** Lesson 9 is built from his own picks. */
  personal?: boolean;
  /** A review session replays an earlier lesson while the next level is still locked. */
  review?: boolean;
};

const lk = (top: ColourName, bottom: ColourName, x: Partial<Look> = {}): Look => ({ top, bottom, ...x });
const fix = (prompt: string | undefined, hint: string, rounds: [Look, Part, Partial<Look>, Partial<Look>[], string][]): Fix => ({
  ...(prompt ? { prompt } : {}),
  hint,
  rounds: rounds.map(([look, part, right, wrong, why]) => ({ look, part, right, wrong, why })),
});

/** The curriculum, built into the game: four levels, one new idea a lesson, earlier rules reused in practice. */
const B = { shoes: 'chocolate', belt: 'chocolate' } as const;
const BK = { shoes: 'black', belt: 'black' } as const;

export const CURRICULUM: Lesson[] = [
  // FOUNDATION: anchor, neutral, shoes, belt, then how they work together.
  {
    day: 1, level: 'foundation', n: 1, title: 'Your Anchor',
    rule: 'Start every outfit with one anchor: the top, in the colour you want people to notice. Everything else supports it.',
    example: 'A burgundy shirt is the anchor. Charcoal trousers sit quietly underneath.',
    fix: fix(undefined, 'Look for one colour to lead, with calm pieces under it.', [
      [lk('burgundy', 'red', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'green' }, { bottom: 'rust' }], 'Charcoal lets the burgundy lead.'],
      [lk('gray', 'charcoal', B), 'top', { top: 'forest' }, [{ top: 'cream' }, { top: 'tan' }], 'Forest gives the outfit one colour to lead.'],
      [lk('rust', 'yellow', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }, { bottom: 'green' }], 'Navy calms it, so the rust leads.'],
      [lk('tan', 'cream', B), 'top', { top: 'burgundy' }, [{ top: 'white' }, { top: 'gray' }], 'Burgundy gives the eye somewhere to land.'],
      [lk('forest', 'burgundy', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'Tan steps back, so the forest leads.'],
    ]),
    check: { prompt: 'You want people to remember your shirt tonight. Which outfit does that?', right: lk('burgundy', 'charcoal', B), wrong: lk('charcoal', 'burgundy', B), why: 'The colour is up top, so the eye goes to the shirt.', whyNot: 'Same two colours, but the burgundy is in the trousers, so the eye goes down, away from the shirt.' },
    build: { prompt: 'Build an outfit with one colour to lead.' },
    takeaway: 'One anchor. Everything else supports it.',
    tomorrow: 'Next: the neutral base.',
  },
  {
    day: 2, level: 'foundation', n: 2, title: 'The Neutral Base',
    rule: 'Put a neutral on the bottom: navy, charcoal, gray, olive, tan or cream. A neutral base goes with any anchor you pick.',
    example: 'Tan chinos work under a forest, navy or burgundy top.',
    fix: fix(undefined, 'The trousers should be a calm neutral: navy, charcoal, gray, olive, tan or cream.', [
      [lk('forest', 'red', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'yellow' }, { bottom: 'burgundy' }], 'Tan is a neutral. It goes under any anchor.'],
      [lk('navy', 'yellow', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'rust' }, { bottom: 'green' }], 'Charcoal is a neutral base.'],
      [lk('burgundy', 'green', B), 'bottom', { bottom: 'gray' }, [{ bottom: 'forest' }, { bottom: 'red' }], 'Gray sits quietly under the burgundy.'],
      [lk('sky', 'rust', B), 'bottom', { bottom: 'olive' }, [{ bottom: 'burgundy' }, { bottom: 'yellow' }], 'Olive is a warm neutral.'],
      [lk('rust', 'burgundy', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }, { bottom: 'forest' }], 'Navy is the most useful neutral there is.'],
    ]),
    check: { prompt: 'You own forest, burgundy and rust tops. Which trousers go with all three?', right: lk('forest', 'tan', B), wrong: lk('forest', 'sage', B), why: 'Tan is a neutral, so it goes under every one of them.', whyNot: 'Sage looks good with forest, but it fights burgundy and rust. A neutral goes with all three.' },
    build: { prompt: 'Build an outfit on a neutral base.' },
    takeaway: 'A neutral base goes with any anchor.',
    tomorrow: 'Next: shoes that ground the outfit.',
  },
  {
    day: 3, level: 'foundation', n: 3, title: 'Shoes That Ground It',
    rule: 'Shoes come third. Choose ones that ground the outfit: dark brown or black leather with a collared shirt, clean white sneakers with a tee. They should never compete with your anchor.',
    example: 'Burgundy shirt, charcoal trousers, dark brown shoes.',
    fix: fix(undefined, 'The shoes should sit quietly under the outfit, not start a new conversation.', [
      [lk('burgundy', 'charcoal', { shoes: 'yellow' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'sky' }], 'Dark brown keeps the eye on the burgundy.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'green' }), 'shoes', { shoes: 'white' }, [{ shoes: 'rust' }, { shoes: 'yellow' }], 'White sneakers keep a tee look clean.'],
      [lk('forest', 'tan', { shoes: 'red' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'burgundy' }, { shoes: 'green' }], 'Dark leather grounds it.'],
      [lk('navy', 'gray', { shoes: 'sky' }), 'shoes', { shoes: 'black' }, [{ shoes: 'yellow' }, { shoes: 'rust' }], 'Black leather sits quietly under navy.'],
      [lk('sky', 'charcoal', { shoes: 'rust' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'forest' }], 'Dark brown grounds the outfit.'],
    ]),
    check: { prompt: 'Office day in an oxford and charcoal trousers. Which shoes?', right: lk('sky', 'charcoal', { shoes: 'chocolate' }), wrong: lk('sky', 'charcoal', { shoes: 'white' }), why: 'With a collared shirt, dark leather grounds it.', whyNot: 'White sneakers go with a tee. With an oxford at the office, leather grounds it.' },
    build: { prompt: 'Build an outfit with shoes that ground it.' },
    takeaway: 'Anchor, neutral, then shoes that ground it.',
    tomorrow: 'Next: the belt.',
  },
  {
    day: 4, level: 'foundation', n: 4, title: 'Belt Matches Shoes',
    rule: 'The belt is the fourth piece. Match it to your shoes: brown with brown, black with black. With white sneakers, a brown or tan belt is fine.',
    example: 'Navy shirt, charcoal trousers, dark brown belt and dark brown shoes.',
    fix: fix(undefined, 'Check the leather: the belt and shoes should be the same colour.', [
      [lk('navy', 'charcoal', { shoes: 'black', belt: 'tan' }), 'belt', { belt: 'black' }, [{ belt: 'chocolate' }, { belt: 'brown' }], 'Black and black. Tied together.'],
      [lk('sky', 'navy', { shoes: 'chocolate', belt: 'black' }), 'shoes', { shoes: 'black' }, [{ shoes: 'tan' }, { shoes: 'brown' }], 'Black shoes now match the black belt.'],
      [lk('forest', 'cream', { shoes: 'chocolate', belt: 'tan' }), 'belt', { belt: 'chocolate' }, [{ belt: 'black' }, { belt: 'gray' }], 'Brown and brown. It looks planned.'],
      [lk('burgundy', 'charcoal', { shoes: 'tan', belt: 'black' }), 'shoes', { shoes: 'black' }, [{ shoes: 'chocolate' }, { shoes: 'brown' }], 'Black shoes match the black belt.'],
      [lk('white', 'navy', { shoes: 'black', belt: 'chocolate' }), 'belt', { belt: 'black' }, [{ belt: 'tan' }, { belt: 'camel' }], 'Same leather top and bottom.'],
    ]),
    check: { prompt: 'Black shoes tonight. Which belt finishes the outfit?', right: lk('navy', 'charcoal', BK), wrong: lk('navy', 'charcoal', { shoes: 'black', belt: 'chocolate' }), why: 'Black with black. It looks planned.', whyNot: 'Dark brown is close, but it doesn\u2019t match black shoes. Up close it looks like an accident.' },
    build: { prompt: 'Build an outfit with the belt matching the shoes.' },
    takeaway: 'Belt matches shoes. Every time.',
    tomorrow: 'Next: which way your contrast goes.',
  },
  {
    day: 5, level: 'foundation', n: 5, title: 'Light Top, Dark Bottom',
    rule: 'Contrast has a direction. A light top over a dark bottom feels grounded and easy. Flip it on purpose and it feels bolder.',
    example: 'Cream over navy works any day. Navy over cream says summer.',
    fix: fix(undefined, 'Put the lighter colour on top and the darker one below.', [
      [lk('cream', 'tan', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'sky' }, { bottom: 'white' }], 'Navy under cream. Light over dark.'],
      [lk('navy', 'navy', B), 'top', { top: 'sky' }, [{ top: 'charcoal' }, { top: 'forest' }], 'Sky over navy. Light top, dark bottom.'],
      [lk('white', 'cream', { topKind: 'tee', shoes: 'white' }), 'bottom', { bottom: 'navy' }, [{ bottom: 'tan' }, { bottom: 'sky' }], 'White tee, dark jeans. The classic.'],
      [lk('charcoal', 'charcoal', B), 'top', { top: 'white' }, [{ top: 'navy' }, { top: 'burgundy' }], 'White over charcoal. Grounded.'],
      [lk('sky', 'tan', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'cream' }, { bottom: 'white' }], 'Charcoal below gives the sky blue a base.'],
    ]),
    check: { prompt: 'Summer party, and you want a bolder look on purpose. Which one?', right: lk('navy', 'cream', B), wrong: lk('sky', 'charcoal', B), why: 'Dark over light flips the usual direction. That is what reads bold.', whyNot: 'Light over dark is the easy everyday direction. Flipping it is what reads bold.' },
    build: { prompt: 'Build a light top over a dark bottom.' },
    takeaway: 'Contrast has a direction. Choose it on purpose.',
    tomorrow: 'Next: the 60-30-10 split.',
  },
  {
    day: 6, level: 'foundation', n: 6, title: 'The 60-30-10',
    rule: 'Split the outfit about 60-30-10: most of it in one colour, about a third in a second, and a small pop of a third, which your belt and shoes can carry together.',
    example: 'Sage top is the 60, cream trousers the 30, a rust belt and rust shoes the 10.',
    fix: fix(undefined, 'Find the piece that is too loud for its share.', [
      [lk('sage', 'rust', { shoes: 'rust', belt: 'rust' }), 'bottom', { bottom: 'cream' }, [{ bottom: 'red' }, { bottom: 'yellow' }], 'Cream supports, and rust stays the small pop.'],
      [lk('red', 'cream', { shoes: 'rust', belt: 'rust' }), 'top', { top: 'sage' }, [{ top: 'yellow' }, { top: 'burgundy' }], 'A calm sage 60 lets the rust pop.'],
      [lk('navy', 'gray', { shoes: 'gray', belt: 'gray' }), 'shoes', { shoes: 'burgundy', belt: 'burgundy' }, [{ shoes: 'navy', belt: 'navy' }, { shoes: 'charcoal', belt: 'charcoal' }], 'Burgundy shoes and belt are the small pop.'],
      [lk('cream', 'red', { shoes: 'navy', belt: 'navy' }), 'bottom', { bottom: 'tan' }, [{ bottom: 'yellow' }, { bottom: 'rust' }], 'Tan supports the cream, and navy is the pop.'],
      [lk('gray', 'yellow', { shoes: 'burgundy', belt: 'burgundy' }), 'bottom', { bottom: 'white' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'White supports the gray. Burgundy stays small.'],
    ]),
    check: { prompt: 'You want one small pop of colour, not a loud outfit. Which one?', right: lk('sage', 'cream', { shoes: 'rust', belt: 'rust' }), wrong: lk('rust', 'cream', { shoes: 'sage', belt: 'sage' }), why: 'Rust is only the shoes and belt: a small 10.', whyNot: 'The same three colours, but rust is now the biggest piece, so the pop takes over.' },
    build: { prompt: 'Build a 60-30-10 outfit, with the shoes and belt as the pop.', colourLeather: true },
    takeaway: '60 main, 30 support, 10 pop.',
    tomorrow: 'Next: repeat one colour.',
  },
  {
    day: 7, level: 'foundation', n: 7, title: 'Repeat One Colour',
    rule: 'Echo your top colour once, lower down, in the shoes and belt together. One repeat makes the whole outfit look planned.',
    example: 'Burgundy shirt, charcoal trousers, burgundy shoes and a burgundy belt.',
    fix: fix(undefined, 'Repeat the top colour once, lower down.', [
      [lk('burgundy', 'charcoal', { shoes: 'gray', belt: 'gray' }), 'shoes', { shoes: 'burgundy', belt: 'burgundy' }, [{ shoes: 'navy', belt: 'navy' }, { shoes: 'red', belt: 'red' }], 'Burgundy below echoes the shirt.'],
      [lk('forest', 'tan', { shoes: 'black', belt: 'black' }), 'shoes', { shoes: 'forest', belt: 'forest' }, [{ shoes: 'chocolate', belt: 'chocolate' }, { shoes: 'olive', belt: 'olive' }], 'Forest below repeats the top.'],
      [lk('navy', 'gray', { shoes: 'burgundy', belt: 'burgundy' }), 'top', { top: 'burgundy' }, [{ top: 'sky' }, { top: 'red' }], 'Now the shoes and belt echo the top.'],
      [lk('rust', 'cream', { shoes: 'navy', belt: 'navy' }), 'shoes', { shoes: 'rust', belt: 'rust' }, [{ shoes: 'chocolate', belt: 'chocolate' }, { shoes: 'camel', belt: 'camel' }], 'Rust below repeats the top.'],
      [lk('sky', 'navy', { shoes: 'tan', belt: 'tan' }), 'top', { top: 'tan' }, [{ top: 'white' }, { top: 'camel' }], 'Tan up top, tan leather below. One repeat.'],
    ]),
    check: { prompt: 'Your outfit feels thrown together. Which version looks planned?', right: lk('burgundy', 'charcoal', { shoes: 'burgundy', belt: 'burgundy' }), wrong: lk('burgundy', 'charcoal', { shoes: 'rust', belt: 'rust' }), why: 'The shoes and belt repeat the shirt. That one echo ties it together.', whyNot: 'Rust is close, but it is a new colour. Repeating the burgundy is what ties it together.' },
    build: { prompt: 'Build an outfit where the shoes and belt repeat the top.', colourLeather: true },
    takeaway: 'Repeat one colour. Instant intention.',
    tomorrow: 'Next: dress one step up.',
  },
  {
    day: 8, level: 'foundation', n: 8, title: 'One Step Up',
    rule: 'Whatever the plan, dress one step above it. A tee is casual, a sweater is a step up, and a collared shirt is another. Sneakers are casual; leather shoes are a step up.',
    example: 'Friends in tees at a bar? Wear an oxford and leather shoes.',
    fix: fix('Friends will wear tees. One piece needs to go a step above.', 'Everyone else is in a tee. Go one step above that.', [
      [lk('white', 'navy', { topKind: 'tee', ...B }), 'top', { topKind: 'shirt', top: 'sky' }, [{ topKind: 'tee', top: 'gray' }, { topKind: 'tee', top: 'navy' }], 'A collared shirt sits one step above the tees.'],
      [lk('gray', 'tan', { topKind: 'tee', ...B }), 'top', { topKind: 'crew', top: 'navy' }, [{ topKind: 'tee', top: 'navy' }, { topKind: 'tee', top: 'white' }], 'A sweater is one step above a tee.'],
      [lk('forest', 'charcoal', { topKind: 'tee', ...BK }), 'top', { topKind: 'shirt', top: 'white' }, [{ topKind: 'tee', top: 'white' }, { topKind: 'tee', top: 'burgundy' }], 'A white oxford lifts the whole look.'],
      [lk('burgundy', 'cream', { topKind: 'tee', ...B }), 'top', { topKind: 'crew', top: 'burgundy' }, [{ topKind: 'tee', top: 'forest' }, { topKind: 'tee', top: 'red' }], 'Same colour, but a sweater is a step up.'],
      [lk('navy', 'tan', { topKind: 'tee', ...B }), 'top', { topKind: 'shirt', top: 'sky' }, [{ topKind: 'tee', top: 'sky' }, { topKind: 'tee', top: 'white' }], 'The colour was fine. The collar is the step up.'],
    ]),
    check: { prompt: 'Drinks with friends in tees and jeans. Which is one step up, not three?', right: lk('sky', 'navy', B), wrong: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), why: 'A collared shirt and leather: one step above the room.', whyNot: 'A blazer and tie is three steps up. You would be the odd one out.' },
    build: { prompt: 'Friends will wear tees tonight. Build one step up.', tees: true },
    takeaway: 'Always dress one step above the occasion.',
    tomorrow: 'Next: your own palette.',
  },
  // Lesson 9, Your Palette, is built from his own picks: see palette().
  { day: 9, level: 'foundation', n: 9, title: 'Your Palette', personal: true } as unknown as Lesson,

  // RANGE: layers, the blazer, shoe levels, the tie, three-in-one, pattern.
  {
    day: 10, level: 'range', n: 1, title: 'Add a Layer',
    rule: 'A layer is the fifth piece. Choose a neutral that goes with both your anchor and your base, so it adds depth without adding a new voice.',
    example: 'Burgundy shirt, charcoal trousers, a navy cardigan over it.',
    fix: fix(undefined, 'The layer should be a neutral that goes with both pieces.', [
      [lk('burgundy', 'charcoal', { ...B, layer: 'green', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'Navy adds depth. The burgundy still leads.'],
      [lk('sky', 'tan', { ...B, layer: 'yellow', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'forest' }, { layer: 'red' }], 'Navy fits with sky and tan.'],
      [lk('forest', 'gray', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'layer', { layer: 'charcoal' }, [{ layer: 'rust' }, { layer: 'red' }], 'Charcoal adds depth without a new voice.'],
      [lk('white', 'navy', { ...B, layer: 'red', layerKind: 'cardigan' }), 'layer', { layer: 'gray' }, [{ layer: 'yellow' }, { layer: 'green' }], 'Gray fits in with white and navy.'],
      [lk('rust', 'charcoal', { ...B, layer: 'forest', layerKind: 'cardigan' }), 'layer', { layer: 'tan' }, [{ layer: 'burgundy' }, { layer: 'green' }], 'Tan is neutral, so the rust still leads.'],
    ]),
    check: { prompt: 'It turned cold. Which cardigan keeps the burgundy shirt the star?', right: lk('burgundy', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('burgundy', 'charcoal', { ...B, layer: 'forest', layerKind: 'cardigan' }), why: 'Navy is neutral. The burgundy still leads.', whyNot: 'Forest is dark and looks rich, but it is a second colour fighting the burgundy.' },
    build: { prompt: 'Build an outfit with a layer that fits in.', layer: 'cardigan' },
    takeaway: 'A layer adds depth, not a new voice.',
    tomorrow: 'Next: darker on the outside.',
  },
  {
    day: 11, level: 'range', n: 2, title: 'Darker on the Outside',
    rule: 'Make your layer darker than the shirt under it. Dark outside and light inside frames your face and looks deliberate.',
    example: 'A navy cardigan over a white oxford.',
    fix: fix(undefined, 'The layer should be darker than the shirt under it.', [
      [lk('sky', 'tan', { ...B, layer: 'cream', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'white' }, { layer: 'sky' }], 'Navy outside, sky blue inside. Framed.'],
      [lk('navy', 'gray', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'burgundy' }, { top: 'forest' }], 'White under charcoal frames your face.'],
      [lk('sky', 'charcoal', { ...B, layer: 'white', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'cream' }], 'Dark outside, light inside.'],
      [lk('cream', 'navy', { ...B, layer: 'white', layerKind: 'cardigan' }), 'layer', { layer: 'brown' }, [{ layer: 'cream' }], 'Brown outside, cream inside.'],
      [lk('charcoal', 'tan', { ...B, layer: 'gray', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'navy' }, { top: 'burgundy' }], 'White inside, gray outside.'],
    ]),
    check: { prompt: 'Video call in a cardigan. Which one frames your face?', right: lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('sky', 'tan', { ...B, layer: 'cream', layerKind: 'cardigan' }), why: 'Dark outside, light inside draws the eye up to your face.', whyNot: 'A light cardigan over a light shirt washes out. Darker outside frames your face.' },
    build: { prompt: 'Build an outfit that is darker on the outside.', layer: 'cardigan' },
    takeaway: 'Dark outside, light inside.',
    tomorrow: 'Next: the blazer.',
  },
  {
    day: 12, level: 'range', n: 3, title: 'The Blazer',
    rule: 'A blazer is the big step up. Wear it with trousers that clearly differ from it, so it looks chosen and not like half of a suit. Navy over gray or tan is the classic.',
    example: 'Navy blazer, white shirt, gray trousers, dark brown shoes and belt.',
    fix: fix(undefined, 'The blazer and trousers should clearly differ, or it looks like half a suit.', [
      [lk('white', 'charcoal', { ...BK, layer: 'black', layerKind: 'blazer' }), 'layer', { layer: 'tan' }, [{ layer: 'charcoal' }], 'Tan over charcoal looks chosen.'],
      [lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'black' }], 'Gray trousers make the navy blazer look chosen.'],
      [lk('sky', 'tan', { ...B, layer: 'tan', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'camel' }], 'Navy over tan is the classic.'],
      [lk('sky', 'tan', { ...B, layer: 'camel', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'tan' }], 'Navy clearly differs from the tan trousers.'],
      [lk('white', 'charcoal', { ...BK, layer: 'charcoal', layerKind: 'blazer' }), 'layer', { layer: 'camel' }, [{ layer: 'black' }], 'Camel over charcoal looks chosen.'],
    ]),
    check: { prompt: 'You own a navy blazer. Which outfit makes it look chosen?', right: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'blazer' }), why: 'Navy and gray clearly differ. It looks chosen.', whyNot: 'Navy on navy that doesn\u2019t quite match looks like half of a suit.' },
    build: { prompt: 'Build an outfit with a blazer that looks chosen.', layer: 'blazer' },
    takeaway: 'Blazer and trousers should clearly differ.',
    tomorrow: 'Next: shoes set the level.',
  },
  {
    day: 13, level: 'range', n: 4, title: 'Shoes Set the Level',
    rule: 'Shoes have levels: sneakers, then boots, then leather dress shoes. Match your shoes to your dressiest piece. A blazer wants boots or dress shoes, not sneakers.',
    example: 'Oxford, dark jeans and brown boots. Add a blazer and switch to dress shoes.',
    fix: fix(undefined, 'Match the shoes to the dressiest piece.', [
      [lk('white', 'gray', { shoes: 'white', belt: 'chocolate', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'Leather shoes match the blazer.'],
      [lk('sky', 'navy', { shoes: 'white', belt: 'chocolate', layer: 'charcoal', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate', shoeKind: 'boot' }, [{ shoes: 'cream' }], 'Boots work with a blazer too.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'black' }), 'shoes', { shoes: 'white' }, [{ shoes: 'chocolate' }], 'With a tee, clean sneakers match the level.'],
      [lk('white', 'gray', { shoes: 'white', belt: 'black', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'black' }, [{ shoes: 'cream' }], 'Blazer and tie want dress shoes.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white', layer: 'navy', layerKind: 'blazer' }), 'layer', { layer: 'gray', layerKind: 'cardigan' }, [{ layer: 'charcoal', layerKind: 'blazer' }], 'A cardigan sits at the same level as sneakers.'],
    ]),
    check: { prompt: 'Smart-casual birthday in a blazer and chinos. Which shoes?', right: lk('white', 'tan', { shoes: 'chocolate', shoeKind: 'boot', belt: 'chocolate', layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'tan', { shoes: 'white', belt: 'chocolate', layer: 'navy', layerKind: 'blazer' }), why: 'Boots match the blazer\u2019s level.', whyNot: 'Sneakers with a blazer is a trend, but it pulls the blazer down a level.' },
    build: { prompt: 'Build an outfit with shoes that match its dressiest piece.', layer: 'any', tees: true },
    takeaway: 'Shoes match your dressiest piece.',
    tomorrow: 'Next: the tie.',
  },
  {
    day: 14, level: 'range', n: 5, title: 'The Tie',
    rule: 'A tie adds one more piece of colour. Make it darker than your shirt, and let it be your accent or echo your anchor.',
    example: 'White shirt, burgundy tie, navy blazer, gray trousers.',
    fix: fix(undefined, 'The tie should be darker than the shirt.', [
      [lk('sky', 'charcoal', { ...B, tie: 'white' }), 'tie', { tie: 'navy' }, [{ tie: 'cream' }, { tie: 'sky' }], 'Navy on sky blue stands out cleanly.'],
      [lk('white', 'gray', { ...B, tie: 'cream', layer: 'navy', layerKind: 'blazer' }), 'tie', { tie: 'burgundy' }, [{ tie: 'white' }], 'A burgundy tie on a white shirt.'],
      [lk('navy', 'gray', { ...B, tie: 'navy' }), 'top', { top: 'white' }, [{ top: 'charcoal' }, { top: 'burgundy' }], 'A white shirt lets the navy tie stand out.'],
      [lk('sky', 'navy', { ...B, tie: 'sky' }), 'tie', { tie: 'burgundy' }, [{ tie: 'white' }, { tie: 'cream' }], 'Burgundy is darker than the shirt.'],
      [lk('burgundy', 'charcoal', { ...B, tie: 'burgundy' }), 'top', { top: 'sky' }, [{ top: 'red' }], 'A light shirt under the burgundy tie.'],
    ]),
    check: { prompt: 'Interview in a light blue shirt. Which tie looks sharpest?', right: lk('sky', 'charcoal', { ...B, tie: 'navy' }), wrong: lk('sky', 'charcoal', { ...B, tie: 'sage' }), why: 'Navy is darker than the shirt, so it stands out cleanly.', whyNot: 'Sage is about as light as the shirt, so it fades into it. Go darker.' },
    build: { prompt: 'Build an outfit with a tie darker than the shirt.', tie: true },
    takeaway: 'The tie goes darker than the shirt.',
    tomorrow: 'Next: one outfit, three plans.',
  },
  {
    day: 15, level: 'range', n: 6, title: 'Three in One',
    rule: 'One base outfit can cover work, drinks after work and a date. Keep the shirt, trousers and shoes. Change only what goes over them: a cardigan for work, the blazer for drinks, then add the tie for dinner.',
    example: 'Sky oxford, charcoal trousers, brown shoes. Cardigan at work, blazer for drinks, tie for the date.',
    fix: fix('The work look is a sky oxford, charcoal trousers and brown shoes. Tonight\u2019s version changed one piece too many.', 'Keep the work shirt, trousers and shoes. Change only what goes over them.', [
      [lk('sky', 'charcoal', { shoes: 'white', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'The same brown shoes as at work.'],
      [lk('white', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { top: 'sky' }, [{ top: 'cream' }, { top: 'gray' }], 'The same sky oxford, now under a blazer.'],
      [lk('sky', 'navy', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'tan' }, { bottom: 'gray' }], 'The same charcoal trousers as at work.'],
      [lk('sky', 'charcoal', { topKind: 'tee', ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'The work oxford stays on.'],
      [lk('sky', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'navy' }, { bottom: 'tan' }], 'Charcoal, like the work look.'],
    ]),
    check: { prompt: 'Work look: sky oxford, charcoal trousers, brown shoes. Which is the dinner date version?', right: lk('sky', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('sky', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'Same base, with the blazer and the tie. That is the date version.', whyNot: 'That is the work version. For the date, swap to the blazer and add the tie.' },
    build: { prompt: 'Build tonight\u2019s version of a work look, with a blazer and tie.', layer: 'blazer', tie: true },
    takeaway: 'Same base. Layer up, don\u2019t swap.',
    tomorrow: 'Next: one pattern at a time.',
  },
  {
    day: 16, level: 'range', n: 7, title: 'One Pattern at a Time',
    rule: 'Patterns are the spice. Wear one at a time, and keep the colours around it plain.',
    example: 'A striped sky shirt with a plain navy tie and a plain blazer.',
    fix: fix(undefined, 'Only one piece should have a pattern.', [
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), 'tie', { tieStripe: false }, [{ tie: 'burgundy', tieStripe: true }], 'A plain tie lets the shirt be the one pattern.'],
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'burgundy', tieStripe: true }), 'top', { topStripe: false }, [{ top: 'white', topStripe: true }], 'A plain shirt lets the tie be the pattern.'],
      [lk('white', 'gray', { ...B, topStripe: true, tie: 'burgundy', tieStripe: true, layer: 'navy', layerKind: 'blazer' }), 'tie', { tieStripe: false }, [{ tie: 'navy', tieStripe: true }], 'Stripes on the shirt, a plain tie.'],
      [lk('sky', 'navy', { ...B, topStripe: true, tie: 'red', tieStripe: true }), 'top', { top: 'white', topStripe: false }, [{ top: 'white', topStripe: true }], 'A plain white shirt under a striped tie.'],
      [lk('white', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), 'tie', { tie: 'burgundy', tieStripe: false }, [{ tie: 'forest', tieStripe: true }], 'One pattern, on the shirt.'],
    ]),
    check: { prompt: 'Your favourite striped tie is navy. Which shirt goes under it?', right: lk('white', 'charcoal', { ...B, tie: 'navy', tieStripe: true }), wrong: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), why: 'A plain shirt lets the striped tie speak.', whyNot: 'The blues match, but two sets of stripes compete. Go plain under a pattern.' },
    build: { prompt: 'Build an outfit with one pattern.', tie: true, stripes: true },
    takeaway: 'One pattern at a time.',
    tomorrow: 'Next: Elevate, where fit comes first.',
  },

  // ELEVATE: fit, hem, proportion, tonal dressing, shoe depth, editing.
  {
    day: 17, level: 'elevate', n: 1, title: 'Fit Comes First',
    rule: 'Good fit beats an expensive label. Trousers should follow your leg without clinging: slim, not tight, and never baggy.',
    example: 'The same navy chinos, slim and loose. The slim pair looks more expensive.',
    fix: fix(undefined, 'Look at how the trousers follow the leg.', [
      [lk('sky', 'navy', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'charcoal' }], 'The trousers follow the leg. It looks tailored.'],
      [lk('white', 'charcoal', { ...BK, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'gray' }], 'Slim, not tight. Better.'],
      [lk('burgundy', 'tan', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'olive' }], 'The colour was fine. The fit was not.'],
      [lk('navy', 'gray', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'charcoal' }], 'Fit first. Then everything else.'],
      [lk('forest', 'cream', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'tan' }], 'Slim trousers look more expensive.'],
    ]),
    check: { prompt: 'Both pairs cost the same. Which outfit looks more expensive?', right: lk('sky', 'navy', { ...B, fit: 'slim' }), wrong: lk('sky', 'navy', { ...B, fit: 'loose' }), why: 'Trousers that follow the leg look tailored, and tailored looks expensive.', whyNot: 'Loose feels comfortable, but it reads careless, and careless reads cheap.' },
    build: { prompt: 'Build an outfit that fits.', variant: 'fit' },
    takeaway: 'Fit first. Then everything else.',
    tomorrow: 'Next: the clean hem.',
  },
  {
    day: 18, level: 'elevate', n: 2, title: 'The Clean Hem',
    rule: 'Trousers should just touch the top of your shoe, with little or no fold. Fabric pooling at the ankle makes you look shorter and messier.',
    example: 'Charcoal trousers that end cleanly on dark brown shoes.',
    fix: fix(undefined, 'Look where the trousers meet the shoe.', [
      [lk('white', 'charcoal', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'gray' }], 'The hem meets the shoe. A longer, cleaner line.'],
      [lk('sky', 'navy', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'No pooling at the ankle.'],
      [lk('burgundy', 'tan', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'olive' }], 'The colour was fine. The length was not.'],
      [lk('cream', 'navy', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'Clean at the shoe. Taller.'],
      [lk('navy', 'gray', { ...BK, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'The hem just meets the shoe.'],
    ]),
    check: { prompt: 'You want to look taller. Which trousers?', right: lk('white', 'charcoal', B), wrong: lk('white', 'charcoal', { ...B, hem: 'long' }), why: 'A clean hem keeps the leg line long.', whyNot: 'The extra length pools at the ankle and cuts your height.' },
    build: { prompt: 'Build an outfit with a clean hem.', variant: 'hem' },
    takeaway: 'The hem just meets the shoe.',
    tomorrow: 'Next: the column.',
  },
  {
    day: 19, level: 'elevate', n: 3, title: 'The Column',
    rule: 'Wear your layer and trousers in the same or a close colour, and leave the layer open. That unbroken column makes you look taller and leaner.',
    example: 'An open navy cardigan over a white shirt, with navy trousers.',
    fix: fix(undefined, 'The layer and the trousers should make one long line.', [
      [lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 'bottom', { bottom: 'navy' }, [{ bottom: 'gray' }, { bottom: 'cream' }], 'Navy layer, navy trousers. One long line.'],
      [lk('white', 'charcoal', { ...B, layer: 'tan', layerKind: 'cardigan' }), 'layer', { layer: 'charcoal' }, [{ layer: 'camel' }, { layer: 'burgundy' }], 'Charcoal top to bottom.'],
      [lk('sky', 'cream', { ...B, layer: 'gray', layerKind: 'cardigan' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'navy' }, { bottom: 'tan' }], 'Gray layer, gray trousers. A column.'],
      [lk('white', 'navy', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'tan' }, { layer: 'burgundy' }], 'Now the line runs unbroken.'],
      [lk('cream', 'olive', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'tan' }, { bottom: 'gray' }], 'Charcoal layer, charcoal trousers.'],
    ]),
    check: { prompt: 'You want to look taller and leaner in a cardigan. Which outfit?', right: lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'Navy cardigan, navy trousers. One long column.', whyNot: 'Gray breaks the line at the waist. Matching the cardigan and trousers makes one column.' },
    build: { prompt: 'Build a column: layer and trousers in one colour.', layer: 'cardigan' },
    takeaway: 'One colour column looks taller.',
    tomorrow: 'Next: tonal dressing.',
  },
  {
    day: 20, level: 'elevate', n: 4, title: 'Tonal Dressing',
    rule: 'Pick one colour family and wear it in light, medium and dark shades. It looks calm and expensive, and it can\u2019t clash.',
    example: 'Cream shirt, tan trousers, a brown cardigan and dark brown shoes.',
    fix: fix(undefined, 'Keep every piece in one colour family.', [
      [lk('cream', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 'layer', { layer: 'brown' }, [{ layer: 'forest' }, { layer: 'gray' }], 'Cream, tan and brown. One family.'],
      [lk('sky', 'navy', { ...BK, layer: 'brown', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'olive' }, { layer: 'camel' }], 'Sky and navy. One blue family.'],
      [lk('cream', 'navy', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'bottom', { bottom: 'tan' }, [{ bottom: 'charcoal' }, { bottom: 'olive' }], 'Tan joins the cream and brown.'],
      [lk('gray', 'charcoal', { ...BK, layer: 'camel', layerKind: 'cardigan' }), 'layer', { layer: 'black' }, [{ layer: 'tan' }, { layer: 'navy' }], 'Gray, charcoal and black. One family.'],
      [lk('red', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'top', { top: 'cream' }, [{ top: 'sky' }, { top: 'white' }], 'Cream keeps it all in the brown family.'],
    ]),
    check: { prompt: 'Wedding guest, and you want calm and expensive. Which outfit?', right: lk('cream', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), wrong: lk('cream', 'tan', { ...B, layer: 'olive', layerKind: 'cardigan' }), why: 'Cream, tan and brown: one family in three shades.', whyNot: 'Olive is earthy, but it is green. It steps out of the brown family.' },
    build: { prompt: 'Build a tonal outfit in one colour family.', layer: 'cardigan' },
    takeaway: 'One family, three shades.',
    tomorrow: 'Next: shoes darker than trousers.',
  },
  {
    day: 21, level: 'elevate', n: 5, title: 'Shoes Darker Than Trousers',
    rule: 'With leather shoes, keep them darker than your trousers. Light shoes under dark trousers pull the eye to your feet. White sneakers are the casual exception.',
    example: 'Tan chinos with dark brown shoes, not the other way round.',
    fix: fix(undefined, 'Leather shoes should be darker than the trousers.', [
      [lk('white', 'charcoal', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }, { shoes: 'gray' }], 'Darker shoes keep the eye moving up.'],
      [lk('sky', 'navy', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }, { shoes: 'brown' }], 'Black sits darker than the navy.'],
      [lk('cream', 'gray', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }], 'Black under gray. Grounded.'],
      [lk('white', 'black', { shoes: 'brown' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'navy' }, { bottom: 'charcoal' }], 'Gray trousers sit lighter than the brown shoes.'],
      [lk('sky', 'charcoal', { shoes: 'camel' }), 'shoes', { shoes: 'black' }, [{ shoes: 'tan' }, { shoes: 'brown' }], 'Black shoes under charcoal.'],
    ]),
    check: { prompt: 'Light gray trousers today. Which shoes?', right: lk('white', 'gray', BK), wrong: lk('white', 'gray', { shoes: 'camel', belt: 'camel' }), why: 'Black sits darker than the trousers and keeps the eye moving up.', whyNot: 'Camel is about as light as the trousers, which pulls the eye down to your feet.' },
    build: { prompt: 'Build an outfit with shoes darker than the trousers.' },
    takeaway: 'Leather shoes go darker than trousers.',
    tomorrow: 'Next: less, but better.',
  },
  {
    day: 22, level: 'elevate', n: 6, title: 'Less, But Better',
    rule: 'Elegance is editing. Before you leave, check that the outfit says one thing. If the tie, the pattern and the accent all compete, take one away.',
    example: 'White shirt, navy blazer, burgundy tie. Nothing else needs to speak.',
    fix: fix(undefined, 'Something is competing. Take one voice away.', [
      [lk('white', 'gray', { shoes: 'yellow', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'green' }], 'Now the tie is the one thing that speaks.'],
      [lk('white', 'gray', { ...B, tie: 'red', layer: 'forest', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'rust' }, { layer: 'burgundy' }], 'A navy blazer lets the tie be the one voice.'],
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'red', tieStripe: true, layer: 'navy', layerKind: 'blazer' }), 'tie', { tie: 'navy', tieStripe: false }, [{ tie: 'yellow', tieStripe: true }, { tie: 'green' }], 'A plain navy tie. The stripes speak alone.'],
      [lk('white', 'red', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'yellow' }, { bottom: 'green' }], 'Gray trousers. The tie speaks alone.'],
      [lk('rust', 'charcoal', { ...B, tie: 'yellow', layer: 'navy', layerKind: 'blazer' }), 'top', { top: 'white' }, [{ top: 'red' }, { top: 'green' }], 'A white shirt. The tie is the one accent.'],
    ]),
    check: { prompt: 'About to leave the house. Which outfit says one thing?', right: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'gray', { ...B, topStripe: true, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), why: 'The burgundy tie is the one thing that speaks.', whyNot: 'The stripes and the burgundy tie both speak. Make the shirt plain.' },
    build: { prompt: 'Build an outfit that says one thing.', layer: 'blazer', tie: true, stripes: true },
    takeaway: 'Say one thing. Edit the rest.',
    tomorrow: 'Next: Signature, where it becomes yours.',
  },

  // SIGNATURE: what people remember you by.
  {
    day: 23, level: 'signature', n: 1, title: 'Your Signature Colour',
    rule: 'Pick one colour that\u2019s yours and let it show up most days, in a small place: a tie, a cardigan or the shoes. People start to remember you by it.',
    example: 'A burgundy tie on Monday, a burgundy cardigan on Thursday.',
    fix: fix(undefined, 'Your colour should show up once, in a small place.', [
      [lk('sky', 'burgundy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }], 'Navy trousers cut the dose down to the cardigan.'],
      [lk('burgundy', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'top', { top: 'sky' }, [{ top: 'red' }, { top: 'rust' }], 'Now burgundy shows once, in the cardigan.'],
      [lk('white', 'charcoal', { ...B, tie: 'burgundy', layer: 'burgundy', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'Burgundy in the tie only. A small dose.'],
      [lk('sky', 'gray', { ...B, tie: 'gray' }), 'tie', { tie: 'burgundy' }, [{ tie: 'navy' }, { tie: 'charcoal' }], 'A burgundy tie is a small dose of your colour.'],
      [lk('red', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'rust' }, { top: 'yellow' }], 'White under burgundy. The dose stays small.'],
    ]),
    check: { prompt: 'Burgundy is your colour. Which outfit uses it the way people remember?', right: lk('sky', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), wrong: lk('white', 'gray', { tie: 'burgundy', shoes: 'burgundy', belt: 'burgundy' }), why: 'One small dose, in the cardigan.', whyNot: 'Two doses at once, in the tie and the shoes. One small place is what makes it a signature.' },
    build: { prompt: 'Build an outfit with a small dose of your colour.', layer: 'cardigan', colourLeather: true },
    takeaway: 'A small dose of your colour, most days.',
    tomorrow: 'Next: one statement piece.',
  },
  {
    day: 24, level: 'signature', n: 2, title: 'One Statement Piece',
    rule: 'Let one piece be bold and keep everything else quiet, so it can stand out.',
    example: 'A rust blazer over a white shirt, gray trousers and dark brown shoes.',
    fix: fix(undefined, 'Let one piece be bold. Calm the others.', [
      [lk('white', 'red', { ...B, layer: 'rust', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'yellow' }, { bottom: 'burgundy' }], 'The rust blazer is the one statement.'],
      [lk('yellow', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), 'top', { top: 'white' }, [{ top: 'red' }, { top: 'green' }], 'A white shirt lets the blazer stand out.'],
      [lk('white', 'gray', { shoes: 'yellow', belt: 'chocolate', layer: 'rust', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'green' }], 'Quiet shoes. One statement up top.'],
      [lk('white', 'charcoal', { ...B, tie: 'yellow', layer: 'burgundy', layerKind: 'blazer' }), 'tie', { tie: 'navy' }, [{ tie: 'red' }, { tie: 'rust' }], 'A quiet tie lets the burgundy blazer speak.'],
      [lk('forest', 'charcoal', { ...B, layer: 'red', layerKind: 'cardigan' }), 'layer', { layer: 'charcoal' }, [{ layer: 'rust' }, { layer: 'yellow' }], 'Forest is the one statement now.'],
    ]),
    check: { prompt: 'Your new rust blazer is the statement. Which shirt goes under it?', right: lk('white', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), wrong: lk('forest', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), why: 'A white shirt lets the blazer lead.', whyNot: 'Forest looks rich with rust, but now two pieces compete for attention.' },
    build: { prompt: 'Build an outfit with one statement piece.', layer: 'blazer' },
    takeaway: 'One bold piece. Everything else quiet.',
    tomorrow: 'Next: break one rule on purpose.',
  },
  {
    day: 25, level: 'signature', n: 3, title: 'Break One Rule on Purpose',
    rule: 'Once you know the rules, you can break one on purpose, as long as every other rule still holds. Then it looks confident, not accidental.',
    example: 'Navy top over cream trousers, flipped on purpose, with a matching brown belt and shoes.',
    fix: fix(undefined, 'One rule is bent on purpose. Fix the one that looks like an accident.', [
      [lk('navy', 'cream', { shoes: 'chocolate', belt: 'black' }), 'belt', { belt: 'chocolate' }, [{ belt: 'tan' }, { belt: 'gray' }], 'Flipped on purpose, and the leather matches.'],
      [lk('navy', 'cream', { shoes: 'red', belt: 'red' }), 'shoes', { shoes: 'chocolate', belt: 'chocolate' }, [{ shoes: 'yellow', belt: 'yellow' }, { shoes: 'green', belt: 'green' }], 'Grounding shoes. Only the contrast is flipped.'],
      [lk('charcoal', 'yellow', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'Dark on top on purpose, and the base stays neutral.'],
      [lk('navy', 'cream', { shoes: 'tan', belt: 'chocolate' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'camel' }, { shoes: 'black' }], 'Brown shoes now match the brown belt.'],
      [lk('forest', 'cream', { ...B, layer: 'yellow', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'One rule bent. The layer fits in.'],
    ]),
    check: { prompt: 'Navy over cream, flipped on purpose. Which keeps every other rule?', right: lk('navy', 'cream', B), wrong: lk('navy', 'cream', { shoes: 'black', belt: 'chocolate' }), why: 'One rule bent. Every other rule holds.', whyNot: 'The belt and shoes don\u2019t match. A second broken rule makes it look like an accident.' },
    build: { prompt: 'Build an outfit that breaks one rule on purpose.' },
    takeaway: 'Break one rule. Keep the rest.',
    tomorrow: 'Next: dress for the room.',
  },
  {
    day: 26, level: 'signature', n: 4, title: 'Dress for the Room',
    rule: 'Read where you\u2019re going and who will be there, then go one step above it. The dressier the room, the more the details count: fit, hem and matching leather.',
    example: 'A work dinner where most wear blazers: blazer, tie, clean hem, matching shoes and belt.',
    fix: fix('A dinner where most wear blazers. One piece sits below the room.', 'The dressier the room, the more the details count.', [
      [lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'cardigan' }), 'layer', { layer: 'navy', layerKind: 'blazer' }, [{ layer: 'charcoal', layerKind: 'cardigan' }], 'A blazer matches the room.'],
      [lk('white', 'gray', { shoes: 'white', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'Dress shoes for a dressy room.'],
      [lk('white', 'gray', { ...B, topKind: 'tee', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'A collared shirt under the tie.'],
      [lk('white', 'gray', { shoes: 'black', belt: 'chocolate', tie: 'navy', layer: 'navy', layerKind: 'blazer' }), 'belt', { belt: 'black' }, [{ belt: 'tan' }], 'Matching leather. The details count.'],
      [lk('white', 'gray', { ...B, hem: 'long', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'A clean hem for a dressy room.'],
    ]),
    check: { prompt: 'Work dinner where most wear blazers. Which is one step up?', right: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'blazer' }), why: 'Blazer and tie: one step above a room of blazers.', whyNot: 'A blazer only matches the room. One step up adds the tie.' },
    build: { prompt: 'A dinner where most wear blazers. Build one step up.', layer: 'any', tie: true, tees: true },
    takeaway: 'Read the room, then go one step up.',
    tomorrow: 'Next: your uniform.',
  },
  {
    day: 27, level: 'signature', n: 5, title: 'Your Uniform',
    rule: 'Stylish people repeat a formula. Settle on the shape you like best, such as oxford, chinos, leather shoes and a cardigan, and change only the colours day to day.',
    example: 'Sky, tan and navy on Monday. White, charcoal and burgundy on Wednesday. Same shape.',
    fix: fix('Your formula is an oxford, chinos, leather shoes and a cardigan. One piece strays.', 'Keep the shape. Only the colours change.', [
      [lk('white', 'charcoal', { ...BK, topKind: 'tee', layer: 'burgundy', layerKind: 'cardigan' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'Back to the oxford.'],
      [lk('sky', 'tan', { shoes: 'white', belt: 'chocolate', layer: 'navy', layerKind: 'cardigan' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'Leather shoes, as the formula says.'],
      [lk('white', 'navy', { ...B, layer: 'forest', layerKind: 'blazer' }), 'layer', { layerKind: 'cardigan' }, [{ layer: 'navy', layerKind: 'blazer' }], 'A cardigan, not a blazer.'],
      [lk('sky', 'charcoal', { ...B, topKind: 'crew', layer: 'navy', layerKind: 'cardigan' }), 'top', { topKind: 'shirt' }, [{ topKind: 'tee' }], 'The oxford goes under the cardigan.'],
      [lk('sky', 'navy', { shoes: 'white', belt: 'tan', layer: 'burgundy', layerKind: 'cardigan' }), 'shoes', { shoes: 'chocolate', belt: 'chocolate' }, [{ shoes: 'cream', belt: 'tan' }], 'Leather shoes and a matching belt.'],
    ]),
    check: { prompt: 'Your formula is an oxford, chinos, leather and a cardigan. Which is today\u2019s version?', right: lk('white', 'charcoal', { ...BK, layer: 'burgundy', layerKind: 'cardigan' }), wrong: lk('white', 'charcoal', { ...BK, layer: 'burgundy', layerKind: 'blazer' }), why: 'Same shape, new colours. That is a uniform.', whyNot: 'Close, but a blazer changes the shape. The formula keeps the cardigan.' },
    build: { prompt: 'Build your formula: oxford, chinos, leather shoes and a cardigan.', layer: 'any', tees: true },
    takeaway: 'Find your formula. Change the colours.',
    tomorrow: 'You\u2019ve finished the path. Reviews keep it sharp.',
  },
];


/** The colours a pick adds to his palette, saved for the Your Palette lesson. */
export type Pick = { day: number; label: string; look: Look };

/** The colour he picked most often, for a slot of the look. */
function favourite(picks: Pick[], slot: 'top' | 'bottom' | 'belt' | 'shoes', fallback: ColourName): ColourName {
  const counts = new Map<ColourName, number>();
  for (const p of picks) {
    const c = p.look[slot];
    if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  let best = fallback;
  let n = 0;
  for (const [c, k] of counts) if (k > n) [best, n] = [c, k];
  return best;
}

/** Two partial looks name the same pieces in the same colours. */
const same = (a: Partial<Look>, b: Partial<Look>) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)] as (keyof Look)[]);
  return [...keys].every((k) => a[k] === b[k]);
};

/** Fix it for Your Palette: his own outfit with one Foundation rule broken each round. */
export function paletteFix(best: Look): Fix {
  const leather = best.shoes ?? 'chocolate';
  const otherBelt: ColourName = leather === 'black' ? 'tan' : 'black';
  const rounds: [Look, Part, Partial<Look>, Partial<Look>[], string][] = [
    [{ ...best, shoes: 'yellow' }, 'shoes', { shoes: leather }, [{ shoes: 'red' }, { shoes: 'sky' }], 'Your own leather grounds it.'],
    [{ ...best, belt: otherBelt }, 'belt', { belt: leather }, [{ belt: otherBelt === 'tan' ? 'gray' : 'tan' }], 'The belt matches your shoes again.'],
    [{ ...best, bottom: 'yellow' }, 'bottom', { bottom: best.bottom }, [{ bottom: 'red' }, { bottom: 'green' }], 'Your base, back in place.'],
    [{ ...best, shoes: 'green', belt: 'green' }, 'shoes', { shoes: leather, belt: leather }, [{ shoes: 'red', belt: 'red' }, { shoes: 'yellow', belt: 'yellow' }], 'Your leather, matching and quiet.'],
  ];
  return fix(undefined, 'Your Foundation rules: one anchor, a neutral base, grounding shoes, a matching belt.', rounds
    .filter(([look]) => !same(look, best))
    .map(([look, part, right, wrong, why]) => [look, part, right, wrong.filter((w) => !same({ ...look, ...w }, { ...look, ...right }) && !same({ ...look, ...w }, look)), why]));
}

/** Lesson 9, Your Palette, built from his own Foundation picks: his favourite top, base and belt and shoes. */
export function palette(picks: Pick[]): Lesson {
  const mine = picks.filter((p) => p.day >= 1 && p.day <= 8);
  const top = favourite(mine, 'top', 'navy');
  const bottomPick = favourite(mine, 'bottom', 'charcoal');
  const bottom = bottomPick === top ? (top === 'charcoal' ? 'cream' : 'charcoal') : bottomPick;
  const leather = favourite(mine, 'shoes', 'chocolate');
  const best: Look = { top, bottom, shoes: leather, belt: leather };
  return {
    day: 9,
    level: 'foundation',
    n: 9,
    title: 'Your Palette',
    personal: true,
    rule: 'Every pick you made in Foundation pointed somewhere. Put the rules together: your anchor, a neutral base, grounding shoes, a matching belt.',
    example: `Your picks point to a ${top} top, a ${bottom} base and ${leather} leather.`,
    fix: paletteFix(best),
    check: { prompt: 'Packing for a trip with room for one outfit. Which follows every Foundation rule?', right: best, wrong: { ...best, belt: leather === 'black' ? 'chocolate' : 'black' }, why: 'Your anchor, your base and your leather, all in line.', whyNot: 'Close, but the belt doesn\u2019t match the shoes.' },
    build: { prompt: 'Build the outfit that is your palette.' },
    takeaway: 'This is your palette. Foundation, done.',
    tomorrow: 'Next: Range, where layers come in.',
  };
}

const levelIndex = (l: LevelId) => LEVEL_ORDER.indexOf(l);

/** The lesson at this place on the path, counting from 0, with Your Palette built from his picks. */
export function lessonAt(i: number, picks: Pick[]): Lesson {
  const l = CURRICULUM[Math.max(0, Math.min(CURRICULUM.length - 1, i))];
  return l.personal ? palette(picks) : l;
}

/**
 * Today's lesson. He moves along the path one lesson a finished session. When the next lesson belongs to a level
 * he hasn't opened yet (Style IQ and the wardrobe both count), or he has finished the path, he gets a review of an
 * earlier lesson instead, which repeats its rule in a new session without moving him on.
 */
export function lessonFor(step: number, picks: Pick[], level = 0, sessionsDone = 0): Lesson {
  const next = CURRICULUM[step];
  if (next && levelIndex(next.level) <= level) return lessonAt(step, picks);
  const open = CURRICULUM.slice(0, Math.min(step, CURRICULUM.length)).filter((l) => levelIndex(l.level) <= level && !l.personal);
  const pool = open.length ? open : [CURRICULUM[0]];
  const base = pool[((sessionsDone % pool.length) + pool.length) % pool.length];
  return { ...base, review: true, tomorrow: next ? `Next: ${next.title}, once ${LEVEL_NAME[next.level]} opens.` : base.tomorrow };
}

export const hex = (c: ColourName | undefined) => (c ? C[c] : undefined);

/** One finished session's step times, for tuning the lessons. */
export type SessionTiming = {
  at: string;
  day: number;
  title: string;
  /** Milliseconds for each step. */
  warmup: number;
  lesson: number;
  apply: number;
  finish: number;
};

export const SESSION_CAP_MS = 120000;

/** The timing log as plain text, one line a session, for sharing with Bizz. */
export function timingText(log: SessionTiming[]): string {
  const s = (ms: number) => (ms / 1000).toFixed(1);
  const lines = log.map((r) => {
    const total = r.warmup + r.lesson + r.apply + r.finish;
    return `${r.at} | Day ${r.day} ${r.title} | warm-up ${s(r.warmup)}s, lesson ${s(r.lesson)}s, apply ${s(r.apply)}s, finish ${s(r.finish)}s | total ${s(total)}s${total > SESSION_CAP_MS ? ' (over 2 min)' : ''}`;
  });
  return ['Style Builder session timing', ...lines].join('\n');
}
