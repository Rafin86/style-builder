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

/** A warm-up card: one outfit, or one garment from it, to sort to the left or right before the lesson explains why. */
export type WarmCard = { look: Look; only?: 'top' | 'bottom' | 'shoes' | 'belt' | 'layer' | 'tie'; side: 0 | 1; note: string };
export type Warmup = { prompt: string; sides: [string, string]; cards: WarmCard[] };

export type Choice = { label: string; look: Look; line: string };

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
  /** Sorting swipes that preview the rule before the coach explains it. */
  warmup: Warmup;
  /** The practice question: one look follows the rule, one doesn't, and each says why. */
  check: Check;
  /** Make it yours: the question and the looks to choose from. */
  question: string;
  choices: Choice[];
  takeaway: string;
  /** A hint of the next lesson, shown on the finish screen. */
  tomorrow: string;
  /** Lesson 9 is built from his own picks. */
  personal?: boolean;
  /** A review session replays an earlier lesson while the next level is still locked. */
  review?: boolean;
};

const lk = (top: ColourName, bottom: ColourName, x: Partial<Look> = {}): Look => ({ top, bottom, ...x });
const warm = (prompt: string, left: string, right: string, cards: [Look, 0 | 1, string, WarmCard['only']?][]): Warmup => ({
  prompt,
  sides: [left, right],
  cards: cards.map(([look, side, note, only]) => ({ look, side, note, ...(only ? { only } : {}) })),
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
    warmup: warm('Is this piece an anchor, or a calm base?', 'Calm base', 'Anchor', [
      [lk('burgundy', 'charcoal'), 1, 'Burgundy pulls the eye. That is an anchor.', 'top'],
      [lk('burgundy', 'charcoal'), 0, 'Charcoal stays quiet. That is a base.', 'bottom'],
      [lk('forest', 'tan', { topKind: 'tee' }), 1, 'A forest tee has colour to lead with.', 'top'],
      [lk('forest', 'cream'), 0, 'Cream sits back. It supports.', 'bottom'],
      [lk('rust', 'navy', { topKind: 'crew' }), 1, 'Rust is a colour that leads.', 'top'],
    ]),
    check: { prompt: 'Which outfit has one anchor over a calm base?', right: lk('burgundy', 'charcoal', B), wrong: lk('red', 'green', B), why: 'Burgundy leads. Charcoal stays calm underneath.', whyNot: 'Red and green both shout. Neither one is the base.' },
    question: 'Choose your anchor over charcoal trousers.',
    choices: [
      { label: 'Navy', look: lk('navy', 'charcoal', B), line: 'Calm and sharp. A classic.' },
      { label: 'Burgundy', look: lk('burgundy', 'charcoal', B), line: 'Rich. The charcoal keeps it grounded.' },
      { label: 'Forest', look: lk('forest', 'charcoal', B), line: 'Earthy and easy.' },
    ],
    takeaway: 'One anchor. Everything else supports it.',
    tomorrow: 'Next: the neutral base.',
  },
  {
    day: 2, level: 'foundation', n: 2, title: 'The Neutral Base',
    rule: 'Put a neutral on the bottom: navy, charcoal, gray, olive, tan or cream. A neutral base goes with any anchor you pick.',
    example: 'Tan chinos work under a forest, navy or burgundy top.',
    warmup: warm('Neutral, or not?', 'Not neutral', 'Neutral', [
      [lk('white', 'navy'), 1, 'Navy is the most useful neutral there is.', 'bottom'],
      [lk('white', 'red'), 0, 'Red is a loud colour, not a base.', 'bottom'],
      [lk('white', 'olive'), 1, 'Olive is a warm neutral.', 'bottom'],
      [lk('white', 'tan'), 1, 'Tan goes with almost anything.', 'bottom'],
      [lk('white', 'yellow'), 0, 'Yellow wants attention. That is an accent.', 'bottom'],
    ]),
    check: { prompt: 'Which outfit sits on a neutral base?', right: lk('forest', 'tan', B), wrong: lk('forest', 'red', B), why: 'Tan is a neutral, so the forest top gets to lead.', whyNot: 'Red trousers fight the top for attention.' },
    question: 'Choose the base under a forest top.',
    choices: [
      { label: 'Charcoal', look: lk('forest', 'charcoal', B), line: 'Strong and simple.' },
      { label: 'Tan', look: lk('forest', 'tan', B), line: 'Warm and relaxed.' },
      { label: 'Navy', look: lk('forest', 'navy', B), line: 'Clean. Never wrong.' },
    ],
    takeaway: 'A neutral base goes with any anchor.',
    tomorrow: 'Next: shoes that ground the outfit.',
  },
  {
    day: 3, level: 'foundation', n: 3, title: 'Shoes That Ground It',
    rule: 'Shoes come third. Choose ones that ground the outfit: dark brown or black leather with a collared shirt, clean white sneakers with a tee. They should never compete with your anchor.',
    example: 'Burgundy shirt, charcoal trousers, dark brown shoes.',
    warmup: warm('Do the shoes ground the outfit, or compete?', 'Compete', 'Ground it', [
      [lk('burgundy', 'charcoal', { shoes: 'chocolate' }), 1, 'Dark brown keeps the eye on the burgundy.'],
      [lk('burgundy', 'charcoal', { shoes: 'yellow' }), 0, 'Yellow shoes fight the burgundy.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 1, 'White sneakers keep a tee look clean.'],
      [lk('forest', 'tan', { shoes: 'red' }), 0, 'Red shoes pull the eye down and away.'],
      [lk('navy', 'cream', { shoes: 'chocolate' }), 1, 'Dark leather under a light base. Grounded.'],
    ]),
    check: { prompt: 'Which outfit has shoes that ground it?', right: lk('burgundy', 'charcoal', { shoes: 'chocolate' }), wrong: lk('burgundy', 'charcoal', { shoes: 'green' }), why: 'Dark brown sits quietly under the anchor.', whyNot: 'Green shoes start a second conversation.' },
    question: 'Choose shoes for navy over tan.',
    choices: [
      { label: 'Dark brown', look: lk('navy', 'tan', { shoes: 'chocolate' }), line: 'Warm and classic.' },
      { label: 'Black', look: lk('navy', 'tan', { shoes: 'black' }), line: 'Sharper. A touch more formal.' },
      { label: 'White sneakers', look: lk('navy', 'tan', { topKind: 'tee', shoes: 'white' }), line: 'With a tee instead. Easy weekend.' },
    ],
    takeaway: 'Anchor, neutral, then shoes that ground it.',
    tomorrow: 'Next: the belt.',
  },
  {
    day: 4, level: 'foundation', n: 4, title: 'Belt Matches Shoes',
    rule: 'The belt is the fourth piece. Match it to your shoes: brown with brown, black with black. With white sneakers, a brown or tan belt is fine.',
    example: 'Navy shirt, charcoal trousers, dark brown belt and dark brown shoes.',
    warmup: warm('Do the belt and shoes match?', 'No match', 'Match', [
      [lk('navy', 'charcoal', B), 1, 'Brown and brown. Tied together.'],
      [lk('navy', 'charcoal', { shoes: 'black', belt: 'tan' }), 0, 'Black shoes and a tan belt pull apart.'],
      [lk('forest', 'cream', BK), 1, 'Black and black. Clean.'],
      [lk('sky', 'navy', { shoes: 'chocolate', belt: 'black' }), 0, 'Brown shoes need a brown belt.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white', belt: 'tan' }), 1, 'A tan belt is fine with white sneakers.'],
    ]),
    check: { prompt: 'Which outfit has the belt matching the shoes?', right: lk('navy', 'charcoal', B), wrong: lk('navy', 'charcoal', { shoes: 'black', belt: 'tan' }), why: 'Same leather top and bottom. It looks planned.', whyNot: 'Black shoes and a tan belt look like an accident.' },
    question: 'Choose the belt and shoes for burgundy over charcoal.',
    choices: [
      { label: 'Dark brown pair', look: lk('burgundy', 'charcoal', B), line: 'Warm. The safe, smart choice.' },
      { label: 'Black pair', look: lk('burgundy', 'charcoal', BK), line: 'Crisp and a little dressier.' },
      { label: 'Tan pair', look: lk('burgundy', 'charcoal', { shoes: 'tan', belt: 'tan' }), line: 'Lighter and more relaxed.' },
    ],
    takeaway: 'Belt matches shoes. Every time.',
    tomorrow: 'Next: which way your contrast goes.',
  },
  {
    day: 5, level: 'foundation', n: 5, title: 'Light Top, Dark Bottom',
    rule: 'Contrast has a direction. A light top over a dark bottom feels grounded and easy. Flip it on purpose and it feels bolder.',
    example: 'Cream over navy works any day. Navy over cream says summer.',
    warmup: warm('Light on top, or dark on top?', 'Dark on top', 'Light on top', [
      [lk('cream', 'navy', B), 1, 'Cream above navy. Grounded.'],
      [lk('navy', 'cream', B), 0, 'Navy above cream. That is the bold way round.'],
      [lk('sky', 'charcoal', B), 1, 'Sky blue over charcoal. Easy.'],
      [lk('charcoal', 'tan', B), 0, 'Dark charcoal over light tan.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 1, 'White tee, dark jeans. The classic.'],
    ]),
    check: { prompt: 'Which outfit is light on top and dark below?', right: lk('cream', 'navy', B), wrong: lk('navy', 'cream', B), why: 'Cream above navy. Grounded and easy.', whyNot: 'That one is flipped: dark on top, light below.' },
    question: 'Which way does your contrast go today?',
    choices: [
      { label: 'Cream over navy', look: lk('cream', 'navy', B), line: 'Light top, dark bottom. Easy everywhere.' },
      { label: 'Navy over cream', look: lk('navy', 'cream', B), line: 'Flipped on purpose. Bold.' },
      { label: 'Sky over charcoal', look: lk('sky', 'charcoal', B), line: 'Cool and calm.' },
    ],
    takeaway: 'Contrast has a direction. Choose it on purpose.',
    tomorrow: 'Next: the 60-30-10 split.',
  },
  {
    day: 6, level: 'foundation', n: 6, title: 'The 60-30-10',
    rule: 'Split the outfit about 60-30-10: most of it in one colour, about a third in a second, and a small pop of a third, which your belt and shoes can carry together.',
    example: 'Sage top is the 60, cream trousers the 30, a rust belt and rust shoes the 10.',
    warmup: warm('Is there a calm main colour?', 'Too loud', 'Calm 60', [
      [lk('sage', 'cream', { shoes: 'rust', belt: 'rust' }), 1, 'Sage leads, cream supports, rust pops.'],
      [lk('yellow', 'rust', { shoes: 'sage', belt: 'sage' }), 0, 'Yellow and rust both shout.'],
      [lk('navy', 'tan', B), 1, 'Navy, tan, then a little brown.'],
      [lk('red', 'green', BK), 0, 'Two loud colours. Nothing is calm.'],
      [lk('cream', 'olive', { shoes: 'brown', belt: 'brown' }), 1, 'Quiet colours with a small brown finish.'],
    ]),
    check: { prompt: 'Which outfit follows 60-30-10?', right: lk('sage', 'cream', { shoes: 'rust', belt: 'rust' }), wrong: lk('yellow', 'rust', { shoes: 'sage', belt: 'sage' }), why: 'Sage leads, cream supports, rust is the small pop.', whyNot: 'Yellow and rust both shout. Nothing is the calm 60.' },
    question: 'Choose the 10% for sage over cream.',
    choices: [
      { label: 'Rust', look: lk('sage', 'cream', { shoes: 'rust', belt: 'rust' }), line: 'Warm against the sage.' },
      { label: 'Navy', look: lk('sage', 'cream', { shoes: 'navy', belt: 'navy' }), line: 'Crisp. A cool finish.' },
      { label: 'Dark brown', look: lk('sage', 'cream', B), line: 'Quiet and safe.' },
    ],
    takeaway: '60 main, 30 support, 10 pop.',
    tomorrow: 'Next: repeat one colour.',
  },
  {
    day: 7, level: 'foundation', n: 7, title: 'Repeat One Colour',
    rule: 'Echo your top colour once, lower down, in the shoes and belt together. One repeat makes the whole outfit look planned.',
    example: 'Burgundy shirt, charcoal trousers, burgundy shoes and a burgundy belt.',
    warmup: warm('Does a colour repeat?', 'No echo', 'Echo', [
      [lk('burgundy', 'charcoal', { shoes: 'burgundy', belt: 'burgundy' }), 1, 'The burgundy comes back at the feet.'],
      [lk('burgundy', 'charcoal', { shoes: 'gray', belt: 'gray' }), 0, 'Gray echoes nothing up top.'],
      [lk('navy', 'tan', { shoes: 'navy', belt: 'navy' }), 1, 'Navy top, navy shoes and belt.'],
      [lk('rust', 'charcoal', BK), 0, 'Black does not repeat the rust.'],
      [lk('rust', 'cream', { shoes: 'rust', belt: 'rust' }), 1, 'Rust above and below.'],
    ]),
    check: { prompt: 'Which outfit repeats one colour?', right: lk('burgundy', 'charcoal', { shoes: 'burgundy', belt: 'burgundy' }), wrong: lk('burgundy', 'charcoal', { shoes: 'gray', belt: 'gray' }), why: 'The shoes and belt echo the burgundy. Planned.', whyNot: 'Gray echoes nothing. The link is gone.' },
    question: 'Choose your echo.',
    choices: [
      { label: 'Burgundy', look: lk('burgundy', 'charcoal', { shoes: 'burgundy', belt: 'burgundy' }), line: 'Top to toe. Intentional.' },
      { label: 'Rust', look: lk('rust', 'charcoal', { shoes: 'rust', belt: 'rust' }), line: 'Warm and confident.' },
      { label: 'Navy', look: lk('navy', 'tan', { shoes: 'navy', belt: 'navy' }), line: 'Quiet, but it ties together.' },
    ],
    takeaway: 'Repeat one colour. Instant intention.',
    tomorrow: 'Next: dress one step up.',
  },
  {
    day: 8, level: 'foundation', n: 8, title: 'One Step Up',
    rule: 'Whatever the plan, dress one step above it. A tee is casual, a sweater is a step up, and a collared shirt is another. Sneakers are casual; leather shoes are a step up.',
    example: 'Friends in tees at a bar? Wear an oxford and leather shoes.',
    warmup: warm('Casual, or a step up?', 'Casual', 'Step up', [
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 0, 'Tee and sneakers. The casual baseline.'],
      [lk('sky', 'tan', B), 1, 'Collared shirt and leather. A step up.'],
      [lk('gray', 'navy', { topKind: 'crew', ...B }), 1, 'A sweater and leather shoes step up from a tee.'],
      [lk('navy', 'navy', { topKind: 'tee', shoes: 'white' }), 0, 'Still a tee look.'],
      [lk('white', 'charcoal', BK), 1, 'White shirt, black leather. Dressier.'],
    ]),
    check: { prompt: 'Friends will wear tees. Which is one step up?', right: lk('sky', 'navy', B), wrong: lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), why: 'A collared shirt and leather sit one step above the room.', whyNot: 'That matches the room. It does not step above it.' },
    question: 'Choose your step up for a casual night out.',
    choices: [
      { label: 'Sweater', look: lk('gray', 'navy', { topKind: 'crew', ...B }), line: 'Relaxed, but put together.' },
      { label: 'Oxford', look: lk('sky', 'tan', B), line: 'The easy step up.' },
      { label: 'White shirt', look: lk('white', 'navy', B), line: 'Sharp with dark jeans.' },
    ],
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
    warmup: warm('Does the layer fit in, or add a new voice?', 'New voice', 'Fits in', [
      [lk('burgundy', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Navy sits between the two. Depth, no noise.'],
      [lk('burgundy', 'charcoal', { ...B, layer: 'yellow', layerKind: 'cardigan' }), 0, 'Yellow starts a new conversation.'],
      [lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Navy over sky blue. Calm.'],
      [lk('forest', 'cream', { ...B, layer: 'red', layerKind: 'cardigan' }), 0, 'Red over forest fights.'],
      [lk('white', 'navy', { ...B, layer: 'gray', layerKind: 'cardigan' }), 1, 'Gray over white. Easy.'],
    ]),
    check: { prompt: 'Which layer adds depth without a new voice?', right: lk('burgundy', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('burgundy', 'charcoal', { ...B, layer: 'green', layerKind: 'cardigan' }), why: 'Navy is neutral. The burgundy still leads.', whyNot: 'Green and burgundy now compete.' },
    question: 'Choose a cardigan for sky blue over tan.',
    choices: [
      { label: 'Navy', look: lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Classic and crisp.' },
      { label: 'Charcoal', look: lk('sky', 'tan', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), line: 'Cool and serious.' },
      { label: 'Olive', look: lk('sky', 'tan', { ...B, layer: 'olive', layerKind: 'cardigan' }), line: 'Warm and a bit different.' },
    ],
    takeaway: 'A layer adds depth, not a new voice.',
    tomorrow: 'Next: darker on the outside.',
  },
  {
    day: 11, level: 'range', n: 2, title: 'Darker on the Outside',
    rule: 'Make your layer darker than the shirt under it. Dark outside and light inside frames your face and looks deliberate.',
    example: 'A navy cardigan over a white oxford.',
    warmup: warm('Is the layer darker than the shirt?', 'Lighter', 'Darker', [
      [lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Navy over white. Framed.'],
      [lk('navy', 'charcoal', { ...B, layer: 'cream', layerKind: 'cardigan' }), 0, 'Cream over navy looks inside out.'],
      [lk('sky', 'charcoal', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), 1, 'Charcoal over sky blue.'],
      [lk('burgundy', 'tan', { ...B, layer: 'sky', layerKind: 'cardigan' }), 0, 'Light blue over burgundy is backwards.'],
      [lk('cream', 'olive', { topKind: 'crew', ...B, layer: 'forest', layerKind: 'cardigan' }), 1, 'Forest over cream.'],
    ]),
    check: { prompt: 'Which outfit is darker on the outside?', right: lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('navy', 'tan', { ...B, layer: 'sky', layerKind: 'cardigan' }), why: 'Navy outside, sky blue inside. Framed.', whyNot: 'Light outside, dark inside looks inside out.' },
    question: 'Choose the layer over a white oxford.',
    choices: [
      { label: 'Navy', look: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'The classic frame.' },
      { label: 'Charcoal', look: lk('white', 'tan', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), line: 'Strong and calm.' },
      { label: 'Forest', look: lk('white', 'tan', { ...B, layer: 'forest', layerKind: 'cardigan' }), line: 'Rich. A little different.' },
    ],
    takeaway: 'Dark outside, light inside.',
    tomorrow: 'Next: the blazer.',
  },
  {
    day: 12, level: 'range', n: 3, title: 'The Blazer',
    rule: 'A blazer is the big step up. Wear it with trousers that clearly differ from it, so it looks chosen and not like half of a suit. Navy over gray or tan is the classic.',
    example: 'Navy blazer, white shirt, gray trousers, dark brown shoes and belt.',
    warmup: warm('Are the blazer and trousers different enough?', 'Too close', 'Different', [
      [lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'blazer' }), 1, 'Navy over gray. The classic.'],
      [lk('white', 'charcoal', { ...BK, layer: 'black', layerKind: 'blazer' }), 0, 'Black and charcoal look like a mismatched suit.'],
      [lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'blazer' }), 1, 'Navy over tan. Easy contrast.'],
      [lk('white', 'olive', { ...B, layer: 'forest', layerKind: 'blazer' }), 0, 'Forest and olive are too close.'],
      [lk('sky', 'cream', { ...B, layer: 'charcoal', layerKind: 'blazer' }), 1, 'Charcoal over cream. Clear.'],
    ]),
    check: { prompt: 'Which blazer looks chosen, not half a suit?', right: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'charcoal', { ...BK, layer: 'black', layerKind: 'blazer' }), why: 'Navy and gray clearly differ. It looks chosen.', whyNot: 'Black over charcoal looks like a suit that does not match.' },
    question: 'Choose the blazer for a white shirt and tan trousers.',
    choices: [
      { label: 'Navy', look: lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'blazer' }), line: 'The one to own first.' },
      { label: 'Charcoal', look: lk('white', 'tan', { ...BK, layer: 'charcoal', layerKind: 'blazer' }), line: 'Sharper and cooler.' },
      { label: 'Olive', look: lk('white', 'tan', { ...B, layer: 'olive', layerKind: 'blazer' }), line: 'Warm and relaxed.' },
    ],
    takeaway: 'Blazer and trousers should clearly differ.',
    tomorrow: 'Next: shoes set the level.',
  },
  {
    day: 13, level: 'range', n: 4, title: 'Shoes Set the Level',
    rule: 'Shoes have levels: sneakers, then boots, then leather dress shoes. Match your shoes to your dressiest piece. A blazer wants boots or dress shoes, not sneakers.',
    example: 'Oxford, dark jeans and brown boots. Add a blazer and switch to dress shoes.',
    warmup: warm('Do the shoes match the outfit\u2019s level?', 'Mismatch', 'Match', [
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 1, 'Tee and sneakers. Same level.'],
      [lk('white', 'gray', { shoes: 'white', belt: 'tan', layer: 'navy', layerKind: 'blazer' }), 0, 'A blazer with sneakers drops a level.'],
      [lk('sky', 'navy', { shoes: 'chocolate', belt: 'chocolate', shoeKind: 'boot' }), 1, 'Oxford, jeans, boots. Matched.'],
      [lk('gray', 'navy', { topKind: 'crew', shoes: 'brown', belt: 'brown', shoeKind: 'boot' }), 1, 'Sweater and boots. Matched.'],
      [lk('white', 'charcoal', { topKind: 'tee', ...BK }), 0, 'Dress shoes are too formal for a tee.'],
    ]),
    check: { prompt: 'Which blazer outfit has the right shoes?', right: lk('white', 'gray', { ...B, layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'gray', { shoes: 'white', belt: 'tan', layer: 'navy', layerKind: 'blazer' }), why: 'Leather shoes match the blazer\u2019s level.', whyNot: 'Sneakers pull the blazer down a level.' },
    question: 'Choose shoes for an oxford, dark jeans and a cardigan.',
    choices: [
      { label: 'Brown boots', look: lk('sky', 'navy', { ...B, shoeKind: 'boot', layer: 'charcoal', layerKind: 'cardigan' }), line: 'Right in the middle. Easy.' },
      { label: 'Dress shoes', look: lk('sky', 'navy', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), line: 'Smarter. Good for work.' },
      { label: 'White sneakers', look: lk('sky', 'navy', { shoes: 'white', belt: 'tan', layer: 'charcoal', layerKind: 'cardigan' }), line: 'Relaxed weekend version.' },
    ],
    takeaway: 'Shoes match your dressiest piece.',
    tomorrow: 'Next: the tie.',
  },
  {
    day: 14, level: 'range', n: 5, title: 'The Tie',
    rule: 'A tie adds one more piece of colour. Make it darker than your shirt, and let it be your accent or echo your anchor.',
    example: 'White shirt, burgundy tie, navy blazer, gray trousers.',
    warmup: warm('Is the tie darker than the shirt?', 'Lighter', 'Darker', [
      [lk('white', 'gray', { ...B, tie: 'navy' }), 1, 'Navy on white. Clear.'],
      [lk('sky', 'navy', { ...B, tie: 'cream' }), 0, 'Cream on sky blue fades away.'],
      [lk('white', 'charcoal', { ...BK, tie: 'burgundy' }), 1, 'Burgundy on white. Rich.'],
      [lk('navy', 'tan', { ...B, tie: 'yellow' }), 0, 'A light tie on a dark shirt looks backwards.'],
      [lk('sky', 'charcoal', { ...B, tie: 'forest' }), 1, 'Forest on sky blue.'],
    ]),
    check: { prompt: 'Which tie is darker than the shirt?', right: lk('sky', 'charcoal', { ...B, tie: 'navy' }), wrong: lk('sky', 'charcoal', { ...B, tie: 'white' }), why: 'Navy on sky blue stands out cleanly.', whyNot: 'A white tie on a light shirt disappears.' },
    question: 'Choose the tie for a white shirt, navy blazer and gray trousers.',
    choices: [
      { label: 'Burgundy', look: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'Warm. The most versatile tie.' },
      { label: 'Forest', look: lk('white', 'gray', { ...B, tie: 'forest', layer: 'navy', layerKind: 'blazer' }), line: 'Quietly different.' },
      { label: 'Navy', look: lk('white', 'gray', { ...B, tie: 'navy', layer: 'navy', layerKind: 'blazer' }), line: 'Tonal and serious.' },
    ],
    takeaway: 'The tie goes darker than the shirt.',
    tomorrow: 'Next: one outfit, three plans.',
  },
  {
    day: 15, level: 'range', n: 6, title: 'Three in One',
    rule: 'One base outfit can cover work, drinks after work and a date. Keep the shirt, trousers and shoes. Change only what goes over them: a cardigan for work, the blazer for drinks, then add the tie for dinner.',
    example: 'Sky oxford, charcoal trousers, brown shoes. Cardigan at work, blazer for drinks, tie for the date.',
    warmup: warm('Work version, or night out?', 'Work', 'Night out', [
      [lk('sky', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), 0, 'The cardigan is the work layer.'],
      [lk('sky', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 1, 'Blazer and tie. Dinner.'],
      [lk('white', 'tan', { ...B, layer: 'gray', layerKind: 'cardigan' }), 0, 'Cardigan. Work.'],
      [lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'blazer' }), 1, 'Blazer, no tie. Drinks.'],
      [lk('white', 'tan', { ...B, tie: 'forest', layer: 'navy', layerKind: 'blazer' }), 1, 'Add the tie. Date.'],
    ]),
    check: { prompt: 'Work look: sky oxford, charcoal trousers. Which night version keeps that base?', right: lk('sky', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('white', 'navy', { topKind: 'tee', shoes: 'white', layer: 'navy', layerKind: 'blazer' }), why: 'Same shirt, trousers and shoes. Only the layer and tie changed.', whyNot: 'That swapped the base. Three in one keeps it.' },
    question: 'Choose tonight\u2019s version of the work look.',
    choices: [
      { label: 'Work', look: lk('sky', 'charcoal', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Cardigan on. Office ready.' },
      { label: 'Drinks', look: lk('sky', 'charcoal', { ...B, layer: 'navy', layerKind: 'blazer' }), line: 'Blazer on. Instantly sharper.' },
      { label: 'Date', look: lk('sky', 'charcoal', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'Add the tie. Dressed for dinner.' },
    ],
    takeaway: 'Same base. Layer up, don\u2019t swap.',
    tomorrow: 'Next: one pattern at a time.',
  },
  {
    day: 16, level: 'range', n: 7, title: 'One Pattern at a Time',
    rule: 'Patterns are the spice. Wear one at a time, and keep the colours around it plain.',
    example: 'A striped sky shirt with a plain navy tie and a plain blazer.',
    warmup: warm('One pattern, or two?', 'Two patterns', 'One pattern', [
      [lk('sky', 'navy', { ...B, topStripe: true }), 1, 'One striped shirt. Plenty.'],
      [lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), 0, 'Striped shirt and striped tie fight.'],
      [lk('white', 'tan', { ...B, topStripe: true, layer: 'navy', layerKind: 'blazer' }), 1, 'Stripes under a plain blazer.'],
      [lk('white', 'gray', { ...B, tie: 'burgundy', tieStripe: true }), 1, 'Plain shirt, striped tie.'],
      [lk('cream', 'olive', { ...B, topStripe: true, tie: 'forest', tieStripe: true }), 0, 'Two patterns again.'],
    ]),
    check: { prompt: 'Which outfit has one pattern?', right: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy' }), wrong: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy', tieStripe: true }), why: 'Stripes on the shirt, a plain tie. Clean.', whyNot: 'Two sets of stripes compete.' },
    question: 'Choose the tie for a striped sky shirt.',
    choices: [
      { label: 'Navy', look: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'navy' }), line: 'Plain and sharp.' },
      { label: 'Burgundy', look: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'burgundy' }), line: 'Warm against the blue.' },
      { label: 'Forest', look: lk('sky', 'charcoal', { ...B, topStripe: true, tie: 'forest' }), line: 'Quietly different.' },
    ],
    takeaway: 'One pattern at a time.',
    tomorrow: 'Next: Elevate, where fit comes first.',
  },

  // ELEVATE: fit, hem, proportion, tonal dressing, shoe depth, editing.
  {
    day: 17, level: 'elevate', n: 1, title: 'Fit Comes First',
    rule: 'Good fit beats an expensive label. Trousers should follow your leg without clinging: slim, not tight, and never baggy.',
    example: 'The same navy chinos, slim and loose. The slim pair looks more expensive.',
    warmup: warm('Good fit, or too loose?', 'Too loose', 'Good fit', [
      [lk('sky', 'navy', { ...B, fit: 'slim' }), 1, 'Follows the leg. Clean.'],
      [lk('sky', 'navy', { ...B, fit: 'loose' }), 0, 'Extra fabric everywhere.'],
      [lk('white', 'tan', { ...B, fit: 'loose' }), 0, 'Baggy chinos look borrowed.'],
      [lk('burgundy', 'charcoal', { ...B, fit: 'slim' }), 1, 'Slim and sharp.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white', fit: 'loose' }), 0, 'Loose jeans undo a simple look.'],
    ]),
    check: { prompt: 'Which outfit fits better?', right: lk('sky', 'navy', { ...B, fit: 'slim' }), wrong: lk('sky', 'navy', { ...B, fit: 'loose' }), why: 'The trousers follow the leg. It looks tailored.', whyNot: 'Same colours, but the loose fit looks careless.' },
    question: 'Choose the fitted look you\u2019d wear.',
    choices: [
      { label: 'Sky and navy', look: lk('sky', 'navy', B), line: 'Simple, sharp.' },
      { label: 'Burgundy and charcoal', look: lk('burgundy', 'charcoal', B), line: 'Rich and fitted.' },
      { label: 'White and tan', look: lk('white', 'tan', B), line: 'Light and clean.' },
    ],
    takeaway: 'Fit first. Then everything else.',
    tomorrow: 'Next: the clean hem.',
  },
  {
    day: 18, level: 'elevate', n: 2, title: 'The Clean Hem',
    rule: 'Trousers should just touch the top of your shoe, with little or no fold. Fabric pooling at the ankle makes you look shorter and messier.',
    example: 'Charcoal trousers that end cleanly on dark brown shoes.',
    warmup: warm('Clean hem, or pooling?', 'Pooling', 'Clean hem', [
      [lk('white', 'charcoal', B), 1, 'Ends right on the shoe.'],
      [lk('white', 'charcoal', { ...B, hem: 'long' }), 0, 'Folds bunch up at the ankle.'],
      [lk('sky', 'tan', { ...B, hem: 'long' }), 0, 'Too long. It pools.'],
      [lk('navy', 'gray', B), 1, 'Clean line to the shoe.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 1, 'Jeans that end at the sneaker.'],
    ]),
    check: { prompt: 'Which trousers end cleanly?', right: lk('white', 'charcoal', B), wrong: lk('white', 'charcoal', { ...B, hem: 'long' }), why: 'The hem meets the shoe. Longer, cleaner line.', whyNot: 'The extra length pools and cuts your height.' },
    question: 'Choose the clean-hem look you\u2019d wear.',
    choices: [
      { label: 'White and charcoal', look: lk('white', 'charcoal', B), line: 'Crisp.' },
      { label: 'Navy and gray', look: lk('navy', 'gray', B), line: 'Cool and calm.' },
      { label: 'Sky and tan', look: lk('sky', 'tan', B), line: 'Easy and light.' },
    ],
    takeaway: 'The hem just meets the shoe.',
    tomorrow: 'Next: the column.',
  },
  {
    day: 19, level: 'elevate', n: 3, title: 'The Column',
    rule: 'Wear your layer and trousers in the same or a close colour, and leave the layer open. That unbroken column makes you look taller and leaner.',
    example: 'An open navy cardigan over a white shirt, with navy trousers.',
    warmup: warm('Column, or cut in half?', 'Cut in half', 'Column', [
      [lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Navy runs top to bottom.'],
      [lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 0, 'Navy on top, tan below: the line breaks.'],
      [lk('sky', 'charcoal', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), 1, 'One charcoal column.'],
      [lk('cream', 'olive', { topKind: 'crew', ...B, layer: 'forest', layerKind: 'cardigan' }), 1, 'Forest and olive are close enough.'],
      [lk('white', 'cream', { ...BK, layer: 'black', layerKind: 'cardigan' }), 0, 'Black over cream cuts you in two.'],
    ]),
    check: { prompt: 'Which outfit makes a column?', right: lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), wrong: lk('white', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'Navy layer, navy trousers. One long line.', whyNot: 'The colour changes at the waist and cuts the line.' },
    question: 'Choose your column.',
    choices: [
      { label: 'Navy', look: lk('white', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Long and lean.' },
      { label: 'Charcoal', look: lk('sky', 'charcoal', { ...BK, layer: 'charcoal', layerKind: 'cardigan' }), line: 'Cool and tall.' },
      { label: 'Olive', look: lk('cream', 'olive', { ...B, layer: 'olive', layerKind: 'cardigan' }), line: 'Warm and easy.' },
    ],
    takeaway: 'One colour column looks taller.',
    tomorrow: 'Next: tonal dressing.',
  },
  {
    day: 20, level: 'elevate', n: 4, title: 'Tonal Dressing',
    rule: 'Pick one colour family and wear it in light, medium and dark shades. It looks calm and expensive, and it can\u2019t clash.',
    example: 'Cream shirt, tan trousers, a brown cardigan and dark brown shoes.',
    warmup: warm('One colour family, or mixed?', 'Mixed', 'Tonal', [
      [lk('cream', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), 1, 'Cream, tan, brown. One family.'],
      [lk('sky', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Light blue to navy.'],
      [lk('cream', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 0, 'Navy steps out of the browns.'],
      [lk('sage', 'olive', { ...B, layer: 'forest', layerKind: 'cardigan' }), 1, 'Greens, light to dark.'],
      [lk('red', 'tan', { ...B, layer: 'forest', layerKind: 'cardigan' }), 0, 'Three families at once.'],
    ]),
    check: { prompt: 'Which outfit is tonal?', right: lk('cream', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), wrong: lk('cream', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), why: 'Cream, tan and brown are one family in three shades.', whyNot: 'Navy breaks out of the brown family.' },
    question: 'Choose your colour family.',
    choices: [
      { label: 'Browns', look: lk('cream', 'tan', { ...B, layer: 'brown', layerKind: 'cardigan' }), line: 'Warm and rich.' },
      { label: 'Blues', look: lk('sky', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Cool and clean.' },
      { label: 'Greens', look: lk('sage', 'olive', { ...B, layer: 'forest', layerKind: 'cardigan' }), line: 'Earthy and different.' },
    ],
    takeaway: 'One family, three shades.',
    tomorrow: 'Next: shoes darker than trousers.',
  },
  {
    day: 21, level: 'elevate', n: 5, title: 'Shoes Darker Than Trousers',
    rule: 'With leather shoes, keep them darker than your trousers. Light shoes under dark trousers pull the eye to your feet. White sneakers are the casual exception.',
    example: 'Tan chinos with dark brown shoes, not the other way round.',
    warmup: warm('Are the shoes darker than the trousers?', 'Lighter', 'Darker', [
      [lk('white', 'tan', B), 1, 'Dark brown under tan.'],
      [lk('white', 'charcoal', { shoes: 'tan', belt: 'tan' }), 0, 'Tan shoes under charcoal pull the eye down.'],
      [lk('sky', 'gray', BK), 1, 'Black under gray.'],
      [lk('white', 'navy', { shoes: 'camel', belt: 'camel' }), 0, 'Light shoes under navy.'],
      [lk('cream', 'olive', B), 1, 'Dark brown under olive.'],
    ]),
    check: { prompt: 'Which shoes sit right under the trousers?', right: lk('white', 'gray', BK), wrong: lk('white', 'charcoal', { shoes: 'tan', belt: 'tan' }), why: 'Darker shoes keep the eye moving up.', whyNot: 'Light shoes under dark trousers grab attention.' },
    question: 'Choose shoes for charcoal trousers.',
    choices: [
      { label: 'Black', look: lk('white', 'charcoal', BK), line: 'The sharpest pairing.' },
      { label: 'Dark brown', look: lk('white', 'charcoal', B), line: 'Warmer, still correct.' },
      { label: 'Burgundy', look: lk('white', 'charcoal', { shoes: 'burgundy', belt: 'burgundy' }), line: 'Dark and a little special.' },
    ],
    takeaway: 'Leather shoes go darker than trousers.',
    tomorrow: 'Next: less, but better.',
  },
  {
    day: 22, level: 'elevate', n: 6, title: 'Less, But Better',
    rule: 'Elegance is editing. Before you leave, check that the outfit says one thing. If the tie, the pattern and the accent all compete, take one away.',
    example: 'White shirt, navy blazer, burgundy tie. Nothing else needs to speak.',
    warmup: warm('Edited, or too much?', 'Too much', 'Edited', [
      [lk('sky', 'charcoal', { topStripe: true, tie: 'red', tieStripe: true, layer: 'forest', layerKind: 'blazer', shoes: 'yellow', belt: 'yellow' }), 0, 'Stripes, red, forest and yellow at once.'],
      [lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 1, 'One idea: the burgundy tie.'],
      [lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Calm and complete.'],
      [lk('red', 'green', { shoes: 'yellow', belt: 'yellow', tie: 'navy' }), 0, 'Everything is talking.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 1, 'Simple can be the best edit.'],
    ]),
    check: { prompt: 'Which outfit is edited?', right: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('sky', 'charcoal', { topStripe: true, tie: 'red', tieStripe: true, layer: 'forest', layerKind: 'blazer', shoes: 'yellow', belt: 'yellow' }), why: 'One idea, and everything else supports it.', whyNot: 'Too many voices. Take two away.' },
    question: 'Choose the one thing that speaks.',
    choices: [
      { label: 'The tie', look: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'Burgundy at the centre.' },
      { label: 'The stripes', look: lk('sky', 'gray', { ...B, topStripe: true, layer: 'navy', layerKind: 'blazer' }), line: 'Pattern, and quiet around it.' },
      { label: 'The shoes', look: lk('white', 'gray', { shoes: 'burgundy', belt: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'A rich finish at the feet.' },
    ],
    takeaway: 'Say one thing. Edit the rest.',
    tomorrow: 'Next: Signature, where it becomes yours.',
  },

  // SIGNATURE: what people remember you by.
  {
    day: 23, level: 'signature', n: 1, title: 'Your Signature Colour',
    rule: 'Pick one colour that\u2019s yours and let it show up most days, in a small place: a tie, a cardigan or the shoes. People start to remember you by it.',
    example: 'A burgundy tie on Monday, a burgundy cardigan on Thursday.',
    warmup: warm('A small dose, or too much?', 'Too much', 'Just right', [
      [lk('white', 'gray', { ...B, tie: 'burgundy' }), 1, 'One burgundy tie. Memorable.'],
      [lk('burgundy', 'burgundy', { layer: 'burgundy', layerKind: 'cardigan', shoes: 'burgundy', belt: 'burgundy' }), 0, 'Burgundy everywhere drowns it.'],
      [lk('sky', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), 1, 'A burgundy layer. Just enough.'],
      [lk('burgundy', 'burgundy', B), 0, 'Head to knee is too much.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'burgundy', belt: 'burgundy' }), 1, 'Burgundy at the feet.'],
    ]),
    check: { prompt: 'Which outfit uses a signature colour well?', right: lk('sky', 'navy', { ...B, layer: 'burgundy', layerKind: 'cardigan' }), wrong: lk('burgundy', 'burgundy', { layer: 'burgundy', layerKind: 'cardigan', shoes: 'burgundy', belt: 'burgundy' }), why: 'A small dose, and people notice it.', whyNot: 'All burgundy, and the signature is lost.' },
    question: 'Choose your signature colour.',
    choices: [
      { label: 'Burgundy', look: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'Rich and grown up.' },
      { label: 'Forest', look: lk('white', 'gray', { ...B, tie: 'forest', layer: 'navy', layerKind: 'blazer' }), line: 'Quietly distinctive.' },
      { label: 'Rust', look: lk('white', 'gray', { ...B, tie: 'rust', layer: 'navy', layerKind: 'blazer' }), line: 'Warm and confident.' },
    ],
    takeaway: 'A small dose of your colour, most days.',
    tomorrow: 'Next: one statement piece.',
  },
  {
    day: 24, level: 'signature', n: 2, title: 'One Statement Piece',
    rule: 'Let one piece be bold and keep everything else quiet, so it can stand out.',
    example: 'A rust blazer over a white shirt, gray trousers and dark brown shoes.',
    warmup: warm('One statement, or a crowd?', 'Crowd', 'One statement', [
      [lk('white', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), 1, 'The rust blazer speaks. The rest listens.'],
      [lk('yellow', 'red', { ...B, layer: 'rust', layerKind: 'blazer' }), 0, 'Three bold pieces at once.'],
      [lk('white', 'charcoal', { ...BK, tie: 'yellow' }), 1, 'One yellow tie.'],
      [lk('red', 'green', { ...B, topStripe: true, tie: 'yellow' }), 0, 'A crowd.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'red', belt: 'tan' }), 1, 'Red sneakers, quiet everything else.'],
    ]),
    check: { prompt: 'Which outfit has one statement?', right: lk('white', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), wrong: lk('yellow', 'red', { ...B, layer: 'rust', layerKind: 'blazer' }), why: 'The blazer is bold. Everything else is calm.', whyNot: 'Three loud pieces cancel each other out.' },
    question: 'Choose your statement piece.',
    choices: [
      { label: 'Rust blazer', look: lk('white', 'gray', { ...B, layer: 'rust', layerKind: 'blazer' }), line: 'Bold and warm.' },
      { label: 'Yellow tie', look: lk('white', 'charcoal', { ...BK, tie: 'yellow', layer: 'charcoal', layerKind: 'blazer' }), line: 'A bright point of light.' },
      { label: 'Forest blazer', look: lk('white', 'tan', { ...B, layer: 'forest', layerKind: 'blazer' }), line: 'Rich and unexpected.' },
    ],
    takeaway: 'One bold piece. Everything else quiet.',
    tomorrow: 'Next: break one rule on purpose.',
  },
  {
    day: 25, level: 'signature', n: 3, title: 'Break One Rule on Purpose',
    rule: 'Once you know the rules, you can break one on purpose, as long as every other rule still holds. Then it looks confident, not accidental.',
    example: 'Navy top over cream trousers, flipped on purpose, with a matching brown belt and shoes.',
    warmup: warm('On purpose, or by accident?', 'Accident', 'On purpose', [
      [lk('navy', 'cream', B), 1, 'Flipped contrast, everything else right.'],
      [lk('navy', 'cream', { shoes: 'yellow', belt: 'red' }), 0, 'Flipped, and the belt and shoes clash too.'],
      [lk('sky', 'rust', B), 1, 'A bold trouser, with a calm top and matching leather.'],
      [lk('red', 'green', { topKind: 'tee', shoes: 'white' }), 0, 'Two loud colours with nothing holding them.'],
      [lk('charcoal', 'cream', { topKind: 'crew', ...B }), 1, 'Dark over light, planned.'],
    ]),
    check: { prompt: 'Which outfit breaks one rule on purpose?', right: lk('navy', 'cream', B), wrong: lk('navy', 'cream', { shoes: 'yellow', belt: 'red' }), why: 'One rule bent. Every other rule holds.', whyNot: 'Too many rules broken. It looks like an accident.' },
    question: 'Choose the rule you\u2019d break.',
    choices: [
      { label: 'Dark on top', look: lk('navy', 'cream', B), line: 'Bold and summery.' },
      { label: 'Bold trousers', look: lk('sky', 'rust', B), line: 'The trousers lead for once.' },
      { label: 'All one colour', look: lk('navy', 'navy', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Monochrome on purpose.' },
    ],
    takeaway: 'Break one rule. Keep the rest.',
    tomorrow: 'Next: dress for the room.',
  },
  {
    day: 26, level: 'signature', n: 4, title: 'Dress for the Room',
    rule: 'Read where you\u2019re going and who will be there, then go one step above it. The dressier the room, the more the details count: fit, hem and matching leather.',
    example: 'A work dinner where most wear blazers: blazer, tie, clean hem, matching shoes and belt.',
    warmup: warm('Which room is this outfit for?', 'Casual room', 'Dressy room', [
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 0, 'Tee and sneakers. Casual.'],
      [lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), 1, 'Blazer and tie. Dressy.'],
      [lk('sky', 'navy', { ...B, shoeKind: 'boot', layer: 'charcoal', layerKind: 'cardigan' }), 0, 'Smart, but casual.'],
      [lk('white', 'charcoal', { ...BK, tie: 'navy', layer: 'charcoal', layerKind: 'blazer' }), 1, 'Dark and formal.'],
      [lk('gray', 'tan', { topKind: 'crew', ...B }), 0, 'Relaxed and easy.'],
    ]),
    check: { prompt: 'A dinner where most wear blazers. Which is one step up?', right: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), wrong: lk('sky', 'navy', { ...B, layer: 'charcoal', layerKind: 'cardigan' }), why: 'Blazer and tie, one step above the room.', whyNot: 'A cardigan sits below a room of blazers.' },
    question: 'Choose your look for that dinner.',
    choices: [
      { label: 'Navy and burgundy', look: lk('white', 'gray', { ...B, tie: 'burgundy', layer: 'navy', layerKind: 'blazer' }), line: 'Classic and warm.' },
      { label: 'Charcoal and navy', look: lk('white', 'charcoal', { ...BK, tie: 'navy', layer: 'charcoal', layerKind: 'blazer' }), line: 'Serious and sharp.' },
      { label: 'Navy and forest', look: lk('sky', 'tan', { ...B, tie: 'forest', layer: 'navy', layerKind: 'blazer' }), line: 'Relaxed but correct.' },
    ],
    takeaway: 'Read the room, then go one step up.',
    tomorrow: 'Next: your uniform.',
  },
  {
    day: 27, level: 'signature', n: 5, title: 'Your Uniform',
    rule: 'Stylish people repeat a formula. Settle on the shape you like best, such as oxford, chinos, leather shoes and a cardigan, and change only the colours day to day.',
    example: 'Sky, tan and navy on Monday. White, charcoal and burgundy on Wednesday. Same shape.',
    warmup: warm('Same formula: oxford, chinos, cardigan?', 'Different shape', 'Same formula', [
      [lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), 1, 'Oxford, chinos, cardigan.'],
      [lk('white', 'charcoal', { ...BK, layer: 'burgundy', layerKind: 'cardigan' }), 1, 'Same shape, new colours.'],
      [lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), 0, 'A tee look is a different shape.'],
      [lk('sky', 'gray', { ...B, tie: 'navy', layer: 'navy', layerKind: 'blazer' }), 0, 'Blazer and tie: another formula.'],
      [lk('cream', 'olive', { ...B, layer: 'forest', layerKind: 'cardigan' }), 1, 'Same formula, earthy colours.'],
    ]),
    check: { prompt: 'Which outfit keeps the oxford, chinos and cardigan formula?', right: lk('white', 'charcoal', { ...BK, layer: 'burgundy', layerKind: 'cardigan' }), wrong: lk('white', 'navy', { topKind: 'tee', shoes: 'white' }), why: 'Same shape, new colours. That is a uniform.', whyNot: 'A tee and sneakers is a different formula.' },
    question: 'Choose today\u2019s colours for your formula.',
    choices: [
      { label: 'Sky, tan, navy', look: lk('sky', 'tan', { ...B, layer: 'navy', layerKind: 'cardigan' }), line: 'Fresh and easy.' },
      { label: 'White, charcoal, burgundy', look: lk('white', 'charcoal', { ...BK, layer: 'burgundy', layerKind: 'cardigan' }), line: 'Sharp and rich.' },
      { label: 'Cream, olive, forest', look: lk('cream', 'olive', { ...B, layer: 'forest', layerKind: 'cardigan' }), line: 'Warm and earthy.' },
    ],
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

/** Lesson 9, Your Palette, built from his own Foundation picks: his favourite top, base and belt and shoes. */
export function palette(picks: Pick[]): Lesson {
  const mine = picks.filter((p) => p.day >= 1 && p.day <= 8);
  const top = favourite(mine, 'top', 'navy');
  const bottomPick = favourite(mine, 'bottom', 'charcoal');
  const bottom = bottomPick === top ? (top === 'charcoal' ? 'cream' : 'charcoal') : bottomPick;
  const leather = favourite(mine, 'shoes', 'chocolate');
  const best: Look = { top, bottom, shoes: leather, belt: leather };
  const swapTop: ColourName = top === 'burgundy' ? 'forest' : 'burgundy';
  const last = mine.length ? mine[mine.length - 1].look : lk('forest', 'tan', B);
  return {
    day: 9,
    level: 'foundation',
    n: 9,
    title: 'Your Palette',
    personal: true,
    rule: 'Every pick you made in Foundation pointed somewhere. Put the rules together: your anchor, a neutral base, grounding shoes, a matching belt.',
    example: `Your picks point to a ${top} top, a ${bottom} base and ${leather} leather.`,
    warmup: warm('Does this follow your Foundation rules?', 'Breaks them', 'Follows them', [
      [best, 1, 'Anchor, base, shoes and belt, all in line.'],
      [lk('red', 'green', { shoes: 'yellow', belt: 'navy' }), 0, 'Two anchors and a belt that ignores the shoes.'],
      [last, 1, 'One of your own picks.'],
      [lk(top, bottom, { shoes: 'black', belt: 'tan' }), 0, 'Belt and shoes don\u2019t match.'],
      [lk('sky', 'navy', B), 1, 'Light over dark, matching leather.'],
    ]),
    check: { prompt: 'Which outfit is your palette?', right: best, wrong: lk('red', 'green', { shoes: 'yellow', belt: 'navy' }), why: 'Your anchor, your base and your leather.', whyNot: 'Red, green and yellow at once. Too many voices.' },
    question: 'Keep your palette, or change one thing?',
    choices: [
      { label: 'Keep it', look: best, line: 'That one is yours.' },
      { label: 'Swap the top', look: { ...best, top: swapTop }, line: 'Same base, a new anchor.' },
      { label: 'A favourite', look: last, line: 'One of your picks from Foundation.' },
    ],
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
