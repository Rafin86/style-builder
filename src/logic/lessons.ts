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
      [lk('burgundy', 'red', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'green' }, { bottom: 'rust' }], 'Charcoal trousers stay quiet, so the burgundy shirt is the one thing people notice.'],
      [lk('gray', 'charcoal', B), 'top', { top: 'forest' }, [{ top: 'cream' }, { top: 'tan' }], 'Gray on charcoal had nothing to lead, and a forest shirt gives the eye one place to go.'],
      [lk('rust', 'yellow', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }, { bottom: 'green' }], 'Navy trousers calm the bottom half, so the rust shirt can lead on its own.'],
      [lk('tan', 'cream', B), 'top', { top: 'burgundy' }, [{ top: 'white' }, { top: 'gray' }], 'Tan and cream are both quiet, so a burgundy shirt gives the eye somewhere to land.'],
      [lk('forest', 'burgundy', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'Tan steps back, so the forest shirt leads instead of fighting the trousers.'],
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
      [lk('forest', 'red', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'yellow' }, { bottom: 'burgundy' }], 'Tan is a neutral, so it goes under any shirt you want to lead with.'],
      [lk('navy', 'yellow', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'rust' }, { bottom: 'green' }], 'Charcoal is a neutral, so the navy shirt has a calm base instead of a rival.'],
      [lk('burgundy', 'green', B), 'bottom', { bottom: 'gray' }, [{ bottom: 'forest' }, { bottom: 'red' }], 'Gray is a neutral, so it sits quietly under the burgundy instead of competing.'],
      [lk('sky', 'rust', B), 'bottom', { bottom: 'olive' }, [{ bottom: 'burgundy' }, { bottom: 'yellow' }], 'Olive is a warm neutral, so it supports the shirt without pulling focus.'],
      [lk('rust', 'burgundy', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }, { bottom: 'forest' }], 'Navy is a neutral, so it calms the outfit and lets the rust shirt lead.'],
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
    fix: fix(undefined, 'Dark leather goes with a collared shirt, and clean white sneakers go with a tee.', [
      [lk('sky', 'charcoal', { shoes: 'white' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'With a collared shirt, dark leather grounds the outfit, while sneakers belong with a tee.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'black' }), 'shoes', { shoes: 'white' }, [{ shoes: 'chocolate' }], 'A tee is casual, so clean white sneakers match it better than dress shoes.'],
      [lk('burgundy', 'charcoal', { shoes: 'tan' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'camel' }], 'Light tan shoes pull the eye down, while dark brown sits quietly under the shirt.'],
      [lk('navy', 'gray', { shoes: 'white' }), 'shoes', { shoes: 'black' }, [{ shoes: 'cream' }], 'Black leather grounds a collared shirt, where sneakers would make it look unfinished.'],
      [lk('white', 'tan', { topKind: 'tee', shoes: 'chocolate' }), 'shoes', { shoes: 'white' }, [{ shoes: 'black' }], 'Dress shoes look stiff with a tee, so white sneakers keep it relaxed and clean.'],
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
      [lk('navy', 'charcoal', { shoes: 'black', belt: 'tan' }), 'belt', { belt: 'black' }, [{ belt: 'chocolate' }, { belt: 'brown' }], 'Black belt with black shoes ties the top and bottom of the outfit together.'],
      [lk('sky', 'navy', { shoes: 'chocolate', belt: 'black' }), 'shoes', { shoes: 'black' }, [{ shoes: 'tan' }, { shoes: 'brown' }], 'Black shoes now match the black belt, so the leather reads as one decision.'],
      [lk('forest', 'cream', { shoes: 'chocolate', belt: 'tan' }), 'belt', { belt: 'chocolate' }, [{ belt: 'black' }, { belt: 'gray' }], 'A brown belt with brown shoes looks planned, where black and brown looks like an accident.'],
      [lk('burgundy', 'charcoal', { shoes: 'tan', belt: 'black' }), 'shoes', { shoes: 'black' }, [{ shoes: 'chocolate' }, { shoes: 'brown' }], 'Matching the shoes to the black belt makes the leather look deliberate.'],
      [lk('white', 'navy', { shoes: 'black', belt: 'chocolate' }), 'belt', { belt: 'black' }, [{ belt: 'tan' }, { belt: 'camel' }], 'A black belt matches the black shoes, so the leather looks planned.'],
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
      [lk('cream', 'tan', B), 'bottom', { bottom: 'navy' }, [{ bottom: 'sky' }, { bottom: 'white' }], 'Navy under cream puts the dark colour below, which grounds the outfit.'],
      [lk('navy', 'navy', B), 'top', { top: 'sky' }, [{ top: 'charcoal' }, { top: 'forest' }], 'A light shirt over navy gives the outfit a direction: light up top, grounded below.'],
      [lk('white', 'cream', { topKind: 'tee', shoes: 'white' }), 'bottom', { bottom: 'navy' }, [{ bottom: 'tan' }, { bottom: 'sky' }], 'Dark jeans under a white tee ground the light top, which is why it is a classic.'],
      [lk('charcoal', 'charcoal', B), 'top', { top: 'white' }, [{ top: 'navy' }, { top: 'burgundy' }], 'A white shirt over charcoal gives a clear light-over-dark contrast that feels grounded.'],
      [lk('sky', 'tan', B), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'cream' }, { bottom: 'white' }], 'Charcoal trousers are darker than the shirt, so the outfit has a solid base.'],
    ]),
    check: { prompt: 'Summer party, and you want a bolder look on purpose. Which one?', right: lk('navy', 'cream', B), wrong: lk('sky', 'charcoal', B), why: 'Dark over light flips the usual direction. That is what reads bold.', whyNot: 'Light over dark is the easy everyday direction. Flipping it is what reads bold.' },
    build: { prompt: 'Build a light top over a dark bottom.' },
    takeaway: 'Contrast has a direction. Choose it on purpose.',
    tomorrow: 'Next: the 60-30-10 split.',
  },
  {
    day: 6, level: 'foundation', n: 6, title: 'The 60-30-10',
    rule: 'Split the outfit about 60-30-10: most of it in one calm colour, about a third in a second, and a small pop of a third in one small piece, like a tie. Shoes and belt stay plain leather.',
    example: 'Charcoal trousers are the 60, a light blue shirt the 30, and a burgundy tie the 10.',
    fix: fix(undefined, 'The pop of colour belongs in one small piece, like the tie. Look for what makes it too big, or missing.', [
      [lk('sky', 'burgundy', { ...B, tie: 'burgundy' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'Charcoal trousers stay calm, so the burgundy tie is a small pop instead of half the outfit.'],
      [lk('red', 'charcoal', { ...B, tie: 'burgundy' }), 'top', { top: 'white' }, [{ top: 'yellow' }, { top: 'rust' }], 'A white shirt is calm, so the burgundy tie can be the one pop.'],
      [lk('white', 'navy', { ...B, tie: 'navy' }), 'tie', { tie: 'burgundy' }, [{ tie: 'gray' }, { tie: 'charcoal' }], 'A burgundy tie adds the small pop of colour the outfit was missing.'],
      [lk('sky', 'gray', { shoes: 'rust', belt: 'rust', tie: 'forest' }), 'shoes', { shoes: 'chocolate', belt: 'chocolate' }, [{ shoes: 'green', belt: 'green' }, { shoes: 'yellow', belt: 'yellow' }], 'Plain brown leather lets the forest tie be the only pop, where coloured shoes would be a second one.'],
      [lk('cream', 'navy', { ...B, tie: 'cream' }), 'tie', { tie: 'rust' }, [{ tie: 'white' }, { tie: 'tan' }], 'A rust tie is a small pop against the calm cream and navy.'],
    ]),
    check: { prompt: 'You want one small pop of colour, not a loud outfit. Which one?', right: lk('sky', 'charcoal', { ...B, tie: 'burgundy' }), wrong: lk('burgundy', 'charcoal', { ...B, tie: 'sky' }), why: 'Burgundy is only the tie, so it reads as a small, deliberate pop.', whyNot: 'The same colours, but burgundy is now the whole shirt, so the pop takes over the outfit.' },
    build: { prompt: 'Build a 60-30-10 outfit, with a small pop in the tie.', tie: true },
    takeaway: '60 calm, 30 support, 10 pop in a small piece.',
    tomorrow: 'Next: repeat one colour.',
  },
  {
    day: 7, level: 'foundation', n: 7, title: 'Repeat One Colour',
    rule: 'Pick one colour and use it twice, in two different pieces, like a navy sweater with a navy tie, or a brown jacket with brown shoes. Keep everything else neutral.',
    example: 'Navy sweater, gray trousers, a navy tie, brown shoes and belt.',
    fix: fix(undefined, 'Find the colour that shows up only once, and give it a partner piece.', [
      [lk('navy', 'gray', { topKind: 'crew', ...B, tie: 'charcoal' }), 'tie', { tie: 'navy' }, [{ tie: 'burgundy' }, { tie: 'forest' }], 'The navy tie picks up the navy sweater, so the look feels planned.'],
      [lk('white', 'navy', { shoes: 'black', belt: 'black', layer: 'brown', layerKind: 'cardigan' }), 'shoes', { shoes: 'brown', belt: 'brown' }, [{ shoes: 'tan', belt: 'tan' }], 'Brown shoes and belt pick up the brown cardigan, so the look feels planned.'],
      [lk('white', 'charcoal', { ...B, tie: 'burgundy', layer: 'forest', layerKind: 'cardigan' }), 'tie', { tie: 'forest' }, [{ tie: 'navy' }, { tie: 'rust' }], 'A forest tie repeats the forest cardigan, and everything else stays neutral.'],
      [lk('white', 'charcoal', { ...B, tie: 'navy', layer: 'tan', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'burgundy' }, { layer: 'forest' }], 'A navy cardigan repeats the navy tie, which ties the outfit together.'],
      [lk('gray', 'charcoal', { topKind: 'crew', ...B, tie: 'forest' }), 'top', { top: 'forest' }, [{ top: 'burgundy' }, { top: 'sky' }], 'A forest sweater picks up the forest tie, so the colour shows twice on purpose.'],
    ]),
    check: { prompt: 'Your outfit feels thrown together. Which version looks planned?', right: lk('navy', 'gray', { topKind: 'crew', ...B, tie: 'navy' }), wrong: lk('navy', 'gray', { topKind: 'crew', ...B, tie: 'burgundy' }), why: 'The navy tie repeats the navy sweater, so the outfit looks put together on purpose.', whyNot: 'Burgundy looks nice, but nothing repeats it. Using the navy twice is what ties the outfit together.' },
    build: { prompt: 'Build an outfit that uses one colour twice, in two different pieces.', layer: 'any', tie: true, tees: true },
    takeaway: 'One colour, twice. Everything else neutral.',
    tomorrow: 'Next: dress one step up.',
  },
  {
    day: 8, level: 'foundation', n: 8, title: 'One Step Up',
    rule: 'Whatever the plan, dress one step above it. A tee is casual, a sweater is a step up, and a collared shirt is another. Sneakers are casual; leather shoes are a step up.',
    example: 'Friends in tees at a bar? Wear an oxford and leather shoes.',
    fix: fix('Friends will wear tees. One piece needs to go a step above.', 'Everyone else is in a tee. Go one step above that.', [
      [lk('white', 'navy', { topKind: 'tee', ...B }), 'top', { topKind: 'shirt', top: 'sky' }, [{ topKind: 'tee', top: 'gray' }, { topKind: 'tee', top: 'navy' }], 'A collared shirt is one step above a tee, so you look a little sharper than the room.'],
      [lk('gray', 'tan', { topKind: 'tee', ...B }), 'top', { topKind: 'crew', top: 'navy' }, [{ topKind: 'tee', top: 'navy' }, { topKind: 'tee', top: 'white' }], 'A sweater is one step above a tee, so you look a little more put together than the room.'],
      [lk('forest', 'charcoal', { topKind: 'tee', ...BK }), 'top', { topKind: 'shirt', top: 'white' }, [{ topKind: 'tee', top: 'white' }, { topKind: 'tee', top: 'burgundy' }], 'A collared oxford is one step above the tees, so it lifts the whole look.'],
      [lk('burgundy', 'cream', { topKind: 'tee', ...B }), 'top', { topKind: 'crew', top: 'burgundy' }, [{ topKind: 'tee', top: 'forest' }, { topKind: 'tee', top: 'red' }], 'The colour stays the same, but a sweater is one step above a tee.'],
      [lk('navy', 'tan', { topKind: 'tee', ...B }), 'top', { topKind: 'shirt', top: 'sky' }, [{ topKind: 'tee', top: 'sky' }, { topKind: 'tee', top: 'white' }], 'The colour was fine; the collar is what takes it one step above a tee.'],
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
      [lk('burgundy', 'charcoal', { ...B, layer: 'green', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'A navy cardigan is neutral, so it adds depth while the burgundy still leads.'],
      [lk('sky', 'tan', { ...B, layer: 'yellow', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'forest' }, { layer: 'red' }], 'A navy cardigan is neutral, so it goes with both the sky shirt and the tan trousers.'],
      [lk('forest', 'gray', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'layer', { layer: 'charcoal' }, [{ layer: 'rust' }, { layer: 'red' }], 'Charcoal is neutral, so it adds depth without adding a colour that competes.'],
      [lk('white', 'navy', { ...B, layer: 'red', layerKind: 'cardigan' }), 'layer', { layer: 'gray' }, [{ layer: 'yellow' }, { layer: 'green' }], 'A gray cardigan is neutral, so it fits with white and navy without a new voice.'],
      [lk('rust', 'charcoal', { ...B, layer: 'forest', layerKind: 'cardigan' }), 'layer', { layer: 'tan' }, [{ layer: 'burgundy' }, { layer: 'green' }], 'Tan is neutral, so the layer adds warmth while the rust shirt still leads.'],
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
      [lk('sky', 'tan', { ...B, layer: 'cream', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'white' }, { layer: 'sky' }], 'A navy cardigan over a sky shirt is darker outside, which frames your face.'],
      [lk('navy', 'gray', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'burgundy' }, { top: 'forest' }], 'A white shirt under charcoal is lighter inside, which draws the eye up to your face.'],
      [lk('sky', 'charcoal', { ...B, layer: 'white', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'cream' }], 'A navy cardigan is darker than the light shirt, so it frames your face.'],
      [lk('cream', 'navy', { ...B, layer: 'white', layerKind: 'cardigan' }), 'layer', { layer: 'brown' }, [{ layer: 'cream' }], 'A brown cardigan over cream is darker outside, which frames your face.'],
      [lk('charcoal', 'tan', { ...B, layer: 'gray', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'navy' }, { top: 'burgundy' }], 'A white shirt under the gray cardigan keeps the light colour near your face.'],
    ]),
    check: { prompt: 'Video call in a cardigan. Which one frames your face?', right: lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('sky', 'tan', { ...B, layer: 'cream', layerKind: 'cardigan' }), why: 'Dark outside, light inside draws the eye up to your face.', whyNot: 'A light cardigan over a light shirt washes out. Darker outside frames your face.' },
    build: { prompt: 'Build an outfit that is darker on the outside.', layer: 'cardigan' },
    takeaway: 'A navy cardigan is darker than the light shirt, so it frames your face.',
    tomorrow: 'Next: the blazer.',
  },
  {
    day: 12, level: 'range', n: 3, title: 'The Blazer',
    rule: 'A blazer is the big step up. Wear it with trousers that clearly differ from it, so it looks chosen and not like half of a suit. Navy over gray or tan is the classic.',
    example: 'Navy blazer, white shirt, gray trousers, dark brown shoes and belt.',
    fix: fix(undefined, 'The blazer and trousers should clearly differ, or it looks like half a suit.', [
      [lk('white', 'charcoal', { ...BK, layer: 'black', layerKind: 'blazer' }), 'layer', { layer: 'tan' }, [{ layer: 'charcoal' }], 'A tan blazer clearly differs from charcoal trousers, so it looks chosen, not like half a suit.'],
      [lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'black' }], 'Gray trousers clearly differ from the navy blazer, so it looks chosen, not like half a suit.'],
      [lk('sky', 'tan', { ...B, layer: 'tan', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'camel' }], 'A navy blazer clearly differs from tan trousers, which is why it is the classic pairing.'],
      [lk('sky', 'tan', { ...B, layer: 'camel', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'tan' }], 'A navy blazer clearly differs from tan trousers, where a tan one looked like half a suit.'],
      [lk('white', 'charcoal', { ...BK, layer: 'charcoal', layerKind: 'blazer' }), 'layer', { layer: 'camel' }, [{ layer: 'black' }], 'A camel blazer clearly differs from charcoal trousers, so it looks chosen.'],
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
      [lk('white', 'gray', { shoes: 'white', belt: 'chocolate', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'A blazer is dressy, so leather shoes match its level where sneakers pull it down.'],
      [lk('sky', 'navy', { shoes: 'white', belt: 'chocolate', layer: 'charcoal', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate', shoeKind: 'boot' }, [{ shoes: 'cream' }], 'Leather boots are dressy enough for a blazer, where sneakers pull it down a level.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'black' }), 'shoes', { shoes: 'white' }, [{ shoes: 'chocolate' }], 'A tee is casual, so clean sneakers match its level better than dress shoes.'],
      [lk('white', 'gray', { shoes: 'white', belt: 'black', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'black' }, [{ shoes: 'cream' }], 'A blazer and tie are the dressiest pieces here, so the shoes need to be dress shoes.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white', layer: 'navy', layerKind: 'blazer' }), 'layer', { layer: 'gray', layerKind: 'cardigan' }, [{ layer: 'charcoal', layerKind: 'blazer' }], 'A cardigan is casual enough to sit at the same level as a tee and sneakers.'],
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
      [lk('sky', 'charcoal', { ...B, tie: 'white' }), 'tie', { tie: 'navy' }, [{ tie: 'cream' }, { tie: 'sky' }], 'A navy tie is darker than the sky shirt, so it stands out cleanly.'],
      [lk('white', 'gray', { ...B, tie: 'cream', layer: 'navy', layerKind: 'blazer' }), 'tie', { tie: 'burgundy' }, [{ tie: 'white' }], 'A burgundy tie is darker than the white shirt, so it stands out instead of fading.'],
      [lk('navy', 'gray', { ...B, tie: 'navy' }), 'top', { top: 'white' }, [{ top: 'charcoal' }, { top: 'burgundy' }], 'A white shirt is lighter than the navy tie, so the tie stands out.'],
      [lk('sky', 'navy', { ...B, tie: 'sky' }), 'tie', { tie: 'burgundy' }, [{ tie: 'white' }, { tie: 'cream' }], 'A burgundy tie is darker than the sky shirt, so it stands out instead of blending in.'],
      [lk('burgundy', 'charcoal', { ...B, tie: 'burgundy' }), 'top', { top: 'sky' }, [{ top: 'red' }], 'A light shirt makes the burgundy tie the darker piece, so the tie stands out.'],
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
      [lk('sky', 'charcoal', { shoes: 'white', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'Three in one keeps the work shoes, and only the layer and tie change for the evening.'],
      [lk('white', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { top: 'sky' }, [{ top: 'cream' }, { top: 'gray' }], 'Three in one keeps the work shirt, so only the blazer and tie are new.'],
      [lk('sky', 'navy', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'tan' }, { bottom: 'gray' }], 'Three in one keeps the work trousers, so only what goes over them changes.'],
      [lk('sky', 'charcoal', { topKind: 'tee', ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'Three in one keeps the work oxford and changes only what goes over it.'],
      [lk('sky', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'navy' }, { bottom: 'tan' }], 'Three in one keeps the charcoal trousers from the work look.'],
    ]),
    check: { prompt: 'Work look: sky oxford, charcoal trousers, brown shoes. Which is the dinner date version?', right: lk('sky', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('sky', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'Same base, with the blazer and the tie. That is the date version.', whyNot: 'That is the work version. For the date, swap to the blazer and add the tie.' },
    build: { prompt: 'Build tonight\u2019s version of a work look, with a blazer and tie.', layer: 'blazer', tie: true },
    takeaway: 'Same base. Layer up, don\u2019t swap.',
    tomorrow: 'Next: one pattern at a time.',
  },
  {
    day: 16, level: 'range', n: 7, title: 'One Pattern at a Time',
    rule: 'Patterns are the spice. Start with one patterned piece and keep the pieces around it plain. Once that feels easy, two patterns can work only if one is much bolder than the other; two of the same size fight.',
    example: 'A striped sky shirt with a plain navy tie and a plain blazer.',
    fix: fix(undefined, 'Only one piece should have a pattern.', [
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), 'tie', { tieStripe: false }, [{ tie: 'burgundy', tieStripe: true }], 'A plain tie lets the striped shirt be the one pattern, so they don\u2019t compete.'],
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'burgundy', tieStripe: true }), 'top', { topStripe: false }, [{ top: 'white', topStripe: true }], 'A plain shirt lets the striped tie be the one pattern, so they don\u2019t compete.'],
      [lk('white', 'gray', { ...B, topStripe: true, tie: 'burgundy', tieStripe: true, layer: 'navy', layerKind: 'blazer' }), 'tie', { tieStripe: false }, [{ tie: 'navy', tieStripe: true }], 'With stripes on the shirt, a plain tie keeps it to one pattern.'],
      [lk('sky', 'navy', { ...B, topStripe: true, tie: 'red', tieStripe: true }), 'top', { top: 'white', topStripe: false }, [{ top: 'white', topStripe: true }], 'A plain white shirt under a striped tie keeps it to one pattern.'],
      [lk('white', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), 'tie', { tie: 'burgundy', tieStripe: false }, [{ tie: 'forest', tieStripe: true }], 'A plain burgundy tie keeps the shirt\u2019s stripes as the one pattern.'],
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
      [lk('sky', 'navy', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'charcoal' }], 'Slim trousers follow the leg, so the outfit looks tailored instead of careless.'],
      [lk('white', 'charcoal', { ...BK, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'gray' }], 'Slim trousers follow the leg without clinging, which looks tailored.'],
      [lk('burgundy', 'tan', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'olive' }], 'The colour was fine; the loose fit was what made it look careless.'],
      [lk('navy', 'gray', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'charcoal' }], 'Good fit matters more than colour, and slim trousers look tailored.'],
      [lk('forest', 'cream', { ...B, fit: 'loose' }), 'bottom', { fit: 'slim' }, [{ fit: 'loose', bottom: 'tan' }], 'Slim trousers look tailored, and tailored looks more expensive than loose.'],
    ]),
    check: { prompt: 'One pair is $200 designer chinos a size too loose. The other is $40 chinos you had taken in. Which outfit looks more expensive?', right: lk('sky', 'navy', { ...B, fit: 'slim' }), wrong: lk('sky', 'navy', { ...B, fit: 'loose' }), why: 'The cheap pair, tailored. Fit beats the label: trousers that follow the leg look expensive whatever they cost.', whyNot: 'The designer label doesn\u2019t show, but the loose fit does. A $40 pair that fits looks more expensive.' },
    build: { prompt: 'Build an outfit that fits.', variant: 'fit' },
    takeaway: 'Good fit matters more than colour, and slim trousers look tailored.',
    tomorrow: 'Next: the clean hem.',
  },
  {
    day: 18, level: 'elevate', n: 2, title: 'The Clean Hem',
    rule: 'Trousers should just touch the top of your shoe, with little or no fold. Fabric pooling at the ankle makes you look shorter and messier.',
    example: 'Charcoal trousers that end cleanly on dark brown shoes.',
    fix: fix(undefined, 'Look where the trousers meet the shoe.', [
      [lk('white', 'charcoal', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'gray' }], 'The hem just meets the shoe, so the leg line stays long and clean.'],
      [lk('sky', 'navy', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'Without fabric pooling at the ankle, the legs look longer and neater.'],
      [lk('burgundy', 'tan', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'olive' }], 'The colour was fine; the extra length pooling at the ankle was the problem.'],
      [lk('cream', 'navy', { ...B, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'A clean hem keeps the leg line unbroken, which makes you look taller.'],
      [lk('navy', 'gray', { ...BK, hem: 'long' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'The hem just meets the shoe, so nothing bunches at the ankle.'],
    ]),
    check: { prompt: 'New trousers came an inch too long. Wear them as they are, or pay a tailor $15 to hem them?', right: lk('white', 'charcoal', B), wrong: lk('white', 'charcoal', { ...B, hem: 'long' }), why: 'Hem them. A clean hem keeps the leg line long, and it is the cheapest upgrade in menswear.', whyNot: 'An inch of extra length pools at the ankle and makes the whole outfit look borrowed. The $15 is worth it.' },
    build: { prompt: 'Build an outfit with a clean hem.', variant: 'hem' },
    takeaway: 'The hem just meets the shoe, so nothing bunches at the ankle.',
    tomorrow: 'Next: the column.',
  },
  {
    day: 19, level: 'elevate', n: 3, title: 'The Column',
    rule: 'Wear your shirt or sweater and your trousers in the same or a close colour, then add an open layer in another colour. The unbroken column down the middle makes you look taller and leaner.',
    example: 'A navy sweater and navy trousers under an open camel cardigan.',
    fix: fix(undefined, 'The top and the trousers should be one colour, so a column runs down the middle.', [
      [lk('white', 'navy', { ...B, layer: 'camel', layerKind: 'cardigan' }), 'top', { top: 'navy', topKind: 'crew' }, [{ top: 'sky' }, { top: 'burgundy' }], 'A navy sweater over navy trousers makes one unbroken column under the open cardigan.'],
      [lk('charcoal', 'tan', { topKind: 'crew', ...B, layer: 'navy', layerKind: 'cardigan' }), 'bottom', { bottom: 'charcoal' }, [{ bottom: 'cream' }, { bottom: 'olive' }], 'Charcoal trousers continue the charcoal sweater, so the line runs from collar to shoe.'],
      [lk('cream', 'navy', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'bottom', { bottom: 'cream' }, [{ bottom: 'gray' }, { bottom: 'olive' }], 'Cream trousers under a cream shirt make one light column inside the brown cardigan.'],
      [lk('gray', 'charcoal', { ...BK, layer: 'navy', layerKind: 'blazer' }), 'top', { top: 'charcoal', topKind: 'crew' }, [{ top: 'white' }, { top: 'sky' }], 'A charcoal sweater matches the charcoal trousers, so the open blazer frames one long column.'],
      [lk('sky', 'charcoal', { ...B, layer: 'camel', layerKind: 'blazer' }), 'top', { top: 'charcoal', topKind: 'crew' }, [{ top: 'white' }, { top: 'burgundy' }], 'Charcoal top and trousers read as one column, which makes you look taller.'],
    ]),
    check: { prompt: 'You want to look taller and leaner. Which outfit?', right: lk('navy', 'navy', { topKind: 'crew', ...B, layer: 'camel', layerKind: 'cardigan' }), wrong: lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'The navy sweater and trousers make one unbroken column, and the open cardigan frames it.', whyNot: 'The white shirt stops at the waist and cuts you in half. Matching the top to the trousers keeps the line unbroken.' },
    build: { prompt: 'Build a column: top and trousers in one colour, with an open layer.', layer: 'any', tees: true },
    takeaway: 'One colour column looks taller.',
    tomorrow: 'Next: tonal dressing.',
  },
  {
    day: 20, level: 'elevate', n: 4, title: 'Tonal Dressing',
    rule: 'Pick one colour family and wear it in light, medium and dark shades. It looks calm and expensive, and it can\u2019t clash.',
    example: 'Cream shirt, tan trousers, a brown cardigan and dark brown shoes.',
    fix: fix(undefined, 'Keep every piece in one colour family.', [
      [lk('cream', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 'layer', { layer: 'brown' }, [{ layer: 'forest' }, { layer: 'gray' }], 'Cream, tan and brown are one colour family in three shades, which looks calm.'],
      [lk('sky', 'navy', { ...BK, layer: 'brown', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'olive' }, { layer: 'camel' }], 'Sky and navy are one blue family, so the outfit looks calm and considered.'],
      [lk('cream', 'navy', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'bottom', { bottom: 'tan' }, [{ bottom: 'charcoal' }, { bottom: 'olive' }], 'Tan joins the cream and brown in one family, so nothing breaks out.'],
      [lk('gray', 'charcoal', { ...BK, layer: 'camel', layerKind: 'cardigan' }), 'layer', { layer: 'black' }, [{ layer: 'tan' }, { layer: 'navy' }], 'Gray, charcoal and black are one family in three shades.'],
      [lk('red', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), 'top', { top: 'cream' }, [{ top: 'sky' }, { top: 'white' }], 'A cream shirt keeps everything in the brown family, where red broke out of it.'],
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
      [lk('white', 'charcoal', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }, { shoes: 'gray' }], 'Black shoes are darker than the trousers, so the eye moves up instead of down.'],
      [lk('sky', 'navy', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }, { shoes: 'brown' }], 'Black shoes sit darker than navy trousers, so they don\u2019t pull the eye down.'],
      [lk('cream', 'gray', { shoes: 'tan' }), 'shoes', { shoes: 'black' }, [{ shoes: 'camel' }], 'Black shoes are darker than the gray trousers, so the outfit feels grounded.'],
      [lk('white', 'black', { shoes: 'brown' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'navy' }, { bottom: 'charcoal' }], 'Gray trousers are lighter than the brown shoes, so the shoes no longer stand out.'],
      [lk('sky', 'charcoal', { shoes: 'camel' }), 'shoes', { shoes: 'black' }, [{ shoes: 'tan' }, { shoes: 'brown' }], 'Black shoes are darker than charcoal, so the eye stays up on the outfit.'],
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
      [lk('white', 'gray', { shoes: 'yellow', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'green' }], 'Plain brown shoes let the burgundy tie be the one thing that speaks.'],
      [lk('white', 'gray', { ...B, tie: 'red', layer: 'forest', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'rust' }, { layer: 'burgundy' }], 'A navy blazer is quiet, so the red tie is the one voice instead of two.'],
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'red', tieStripe: true, layer: 'navy', layerKind: 'blazer' }), 'tie', { tie: 'navy', tieStripe: false }, [{ tie: 'yellow', tieStripe: true }, { tie: 'green' }], 'A plain navy tie lets the striped shirt speak alone instead of adding a second voice.'],
      [lk('white', 'red', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'yellow' }, { bottom: 'green' }], 'Gray trousers are quiet, so the burgundy tie is the only thing that speaks.'],
      [lk('rust', 'charcoal', { ...B, tie: 'yellow', layer: 'navy', layerKind: 'blazer' }), 'top', { top: 'white' }, [{ top: 'red' }, { top: 'green' }], 'A white shirt is quiet, so the yellow tie is the one accent.'],
    ]),
    check: { prompt: 'About to leave the house. Which outfit says one thing?', right: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'gray', { ...B, topStripe: true, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), why: 'The burgundy tie is the one thing that speaks.', whyNot: 'The stripes and the burgundy tie both speak. Make the shirt plain.' },
    build: { prompt: 'Build an outfit that says one thing.', layer: 'blazer', tie: true, stripes: true },
    takeaway: 'Say one thing. Edit the rest.',
    tomorrow: 'Next: Signature, where it becomes yours.',
  },

  // SIGNATURE: what people remember you by.
  {
    day: 23, level: 'signature', n: 1, title: 'Your Signature Colour',
    rule: 'Pick one colour that\u2019s yours and let it show up most days, in a small place: a tie, a cardigan or a sweater. People start to remember you by it.',
    example: 'A burgundy tie on Monday, a burgundy cardigan on Thursday.',
    fix: fix(undefined, 'Your colour should show up once, in a small place.', [
      [lk('sky', 'burgundy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'bottom', { bottom: 'navy' }, [{ bottom: 'red' }], 'Navy trousers leave burgundy in the cardigan only, a small dose people remember.'],
      [lk('burgundy', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'top', { top: 'sky' }, [{ top: 'red' }, { top: 'rust' }], 'A sky shirt leaves burgundy in the cardigan only, a small dose people remember.'],
      [lk('white', 'charcoal', { ...B, tie: 'burgundy', layer: 'burgundy', layerKind: 'blazer' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'A navy blazer leaves burgundy in the tie only, a small dose people remember.'],
      [lk('sky', 'gray', { ...B, tie: 'gray' }), 'tie', { tie: 'burgundy' }, [{ tie: 'navy' }, { tie: 'charcoal' }], 'A burgundy tie is a small dose of your colour, which is how a signature works.'],
      [lk('red', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 'top', { top: 'white' }, [{ top: 'rust' }, { top: 'yellow' }], 'A white shirt keeps burgundy to the cardigan, so the dose stays small.'],
    ]),
    check: { prompt: 'Burgundy is your colour. Which outfit uses it the way people remember?', right: lk('sky', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), wrong: lk('white', 'gray', { tie: 'burgundy', shoes: 'burgundy', belt: 'burgundy' }), why: 'One small dose, in the cardigan.', whyNot: 'Two doses at once, in the tie and the shoes. One small place is what makes it a signature.' },
    build: { prompt: 'Build an outfit with a small dose of your colour.', layer: 'any', tie: true },
    takeaway: 'A small dose of your colour, most days.',
    tomorrow: 'Next: one statement piece.',
  },
  {
    day: 24, level: 'signature', n: 2, title: 'One Statement Piece',
    rule: 'Let one piece be bold and keep everything else quiet, so it can stand out.',
    example: 'A rust blazer over a white shirt, gray trousers and dark brown shoes.',
    fix: fix(undefined, 'Let one piece be bold. Calm the others.', [
      [lk('white', 'red', { ...B, layer: 'rust', layerKind: 'blazer' }), 'bottom', { bottom: 'gray' }, [{ bottom: 'yellow' }, { bottom: 'burgundy' }], 'Gray trousers are quiet, so the rust blazer is the one statement.'],
      [lk('yellow', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), 'top', { top: 'white' }, [{ top: 'red' }, { top: 'green' }], 'A white shirt is quiet, so the rust blazer stands out on its own.'],
      [lk('white', 'gray', { shoes: 'yellow', belt: 'chocolate', layer: 'rust', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'red' }, { shoes: 'green' }], 'Plain brown shoes are quiet, so the rust blazer is the one statement.'],
      [lk('white', 'charcoal', { ...B, tie: 'yellow', layer: 'burgundy', layerKind: 'blazer' }), 'tie', { tie: 'navy' }, [{ tie: 'red' }, { tie: 'rust' }], 'A navy tie is quiet, so the burgundy blazer is the one thing that speaks.'],
      [lk('forest', 'charcoal', { ...B, layer: 'red', layerKind: 'cardigan' }), 'layer', { layer: 'charcoal' }, [{ layer: 'rust' }, { layer: 'yellow' }], 'A charcoal cardigan is quiet, so the forest shirt is the one statement.'],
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
      [lk('navy', 'cream', { shoes: 'chocolate', belt: 'black' }), 'belt', { belt: 'chocolate' }, [{ belt: 'tan' }, { belt: 'gray' }], 'The contrast is flipped on purpose, and a matching belt keeps every other rule.'],
      [lk('navy', 'cream', { shoes: 'red', belt: 'red' }), 'shoes', { shoes: 'chocolate', belt: 'chocolate' }, [{ shoes: 'yellow', belt: 'yellow' }, { shoes: 'green', belt: 'green' }], 'Brown shoes and belt keep the other rules, so only the flipped contrast is bent.'],
      [lk('charcoal', 'yellow', B), 'bottom', { bottom: 'tan' }, [{ bottom: 'red' }, { bottom: 'rust' }], 'Dark on top is bent on purpose, so the trousers need to stay neutral.'],
      [lk('navy', 'cream', { shoes: 'tan', belt: 'chocolate' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'camel' }, { shoes: 'black' }], 'Brown shoes match the brown belt, so only the contrast is bent on purpose.'],
      [lk('forest', 'cream', { ...B, layer: 'yellow', layerKind: 'cardigan' }), 'layer', { layer: 'navy' }, [{ layer: 'red' }, { layer: 'rust' }], 'A navy cardigan fits in, so the flipped contrast is the only rule bent.'],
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
      [lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'cardigan' }), 'layer', { layer: 'navy', layerKind: 'blazer' }, [{ layer: 'charcoal', layerKind: 'cardigan' }], 'In a room of blazers, you need one to go a step above, not below.'],
      [lk('white', 'gray', { shoes: 'white', belt: 'chocolate', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'In a dressy room the shoes count, so leather goes with the blazer and tie.'],
      [lk('white', 'gray', { ...B, topKind: 'tee', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'A tie needs a collared shirt, which a dressy room expects.'],
      [lk('white', 'gray', { shoes: 'black', belt: 'chocolate', tie: 'navy', layer: 'navy', layerKind: 'blazer' }), 'belt', { belt: 'black' }, [{ belt: 'tan' }], 'In a dressy room the details count, so the belt matches the black shoes.'],
      [lk('white', 'gray', { ...B, hem: 'long', tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 'bottom', { hem: 'clean' }, [{ hem: 'long', bottom: 'charcoal' }], 'In a dressy room the details count, and a clean hem looks sharp.'],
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
      [lk('white', 'charcoal', { ...BK, topKind: 'tee', layer: 'burgundy', layerKind: 'cardigan' }), 'top', { topKind: 'shirt' }, [{ topKind: 'crew' }], 'The formula starts with an oxford, so a tee breaks the shape.'],
      [lk('sky', 'tan', { shoes: 'white', belt: 'chocolate', layer: 'navy', layerKind: 'cardigan' }), 'shoes', { shoes: 'chocolate' }, [{ shoes: 'cream' }], 'The formula uses leather shoes, so sneakers break the shape.'],
      [lk('white', 'navy', { ...B, layer: 'forest', layerKind: 'blazer' }), 'layer', { layerKind: 'cardigan' }, [{ layer: 'navy', layerKind: 'blazer' }], 'The formula uses a cardigan, so a blazer changes the shape.'],
      [lk('sky', 'charcoal', { ...B, topKind: 'crew', layer: 'navy', layerKind: 'cardigan' }), 'top', { topKind: 'shirt' }, [{ topKind: 'tee' }], 'The formula puts an oxford under the cardigan, not a sweater.'],
      [lk('sky', 'navy', { shoes: 'white', belt: 'tan', layer: 'burgundy', layerKind: 'cardigan' }), 'shoes', { shoes: 'chocolate', belt: 'chocolate' }, [{ shoes: 'cream', belt: 'tan' }], 'The formula uses leather shoes, with a belt to match.'],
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
    [{ ...best, shoes: 'yellow' }, 'shoes', { shoes: leather }, [{ shoes: 'red' }, { shoes: 'sky' }], 'Your own dark leather grounds the outfit, where yellow shoes pulled focus.'],
    [{ ...best, belt: otherBelt }, 'belt', { belt: leather }, [{ belt: otherBelt === 'tan' ? 'gray' : 'tan' }], 'The belt matches your shoes again, so the leather looks planned.'],
    [{ ...best, bottom: 'yellow' }, 'bottom', { bottom: best.bottom }, [{ bottom: 'red' }, { bottom: 'green' }], 'Your neutral base is back, so the top can lead again.'],
    [{ ...best, shoes: 'green', belt: 'green' }, 'shoes', { shoes: leather, belt: leather }, [{ shoes: 'red', belt: 'red' }, { shoes: 'yellow', belt: 'yellow' }], 'Your matching leather is quiet again, so the outfit stays grounded.'],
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
 * whose lessons Style IQ hasn't opened yet (the wardrobe doesn't count, Daniel, Dec 19), or he has finished the path, he gets a review of an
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
