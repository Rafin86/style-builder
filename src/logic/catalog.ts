import type {
  Budget,
  ClosetFinding,
  LevelItem,
  OutfitCheck,
  Palette,
  Product,
  Question,
  Source,
  SourceId,
  StyleTemplate,
} from './types';

/** Before the colour photo: black, white and greys only. */
export const MONO: Palette = {
  name: 'Not read yet',
  season: '',
  white: '#E6E6E6',
  base: '#0E0E0E',
  surface: '#1A1A1A',
  surfaceRaised: '#262626',
  text: '#F2F2F2',
  textMuted: '#9A9A9A',
  accent: '#BDBDBD',
  swatches: [],
};

/** Example palette used in practice mode, in place of a real colour reading. */
export const EXAMPLE_PALETTE: Palette = {
  name: 'Warm and deep',
  season: 'Deep Autumn (example)',
  white: '#F3EAD8',
  base: '#17120E',
  surface: '#241C16',
  surfaceRaised: '#33281F',
  text: '#F6EEDF',
  textMuted: '#BFAE97',
  accent: '#D2642F',
  swatches: [
    { name: 'Your white: warm ivory', hex: '#F3EAD8' },
    { name: 'Espresso', hex: '#3B2A20' },
    { name: 'Olive', hex: '#5E6B3A' },
    { name: 'Camel', hex: '#B98A55' },
    { name: 'Deep navy', hex: '#22304A' },
    { name: 'Rust (your accent)', hex: '#D2642F' },
  ],
};

export const EXAMPLE_MEASUREMENTS: { label: string; value: string }[] = [
  { label: 'Chest', value: '40 in' },
  { label: 'Waist', value: '34 in' },
  { label: 'Inseam', value: '31 in' },
  { label: 'Neck', value: '15.5 in' },
  { label: 'Shoulder', value: '18 in' },
];

const yt = (title: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`;

/** Where the pieces and styles come from. Summaries in the app are in our own words. */
export const SOURCES: Record<SourceId, Source> = {
  'cr-15': { id: 'cr-15', author: 'Courtney Ryan', title: "15 Men's Wardrobe Essentials (2020)", url: yt("Courtney Ryan 15 Men's Wardrobe Essentials") },
  'cr-less': { id: 'cr-less', author: 'Courtney Ryan', title: 'How To Build The Perfect Wardrobe With Less (2021)', url: yt('Courtney Ryan How To Build The Perfect Wardrobe With Less') },
  'cr-put-together': { id: 'cr-put-together', author: 'Courtney Ryan', title: 'How To Look More Put Together & Expensive', url: yt('Courtney Ryan How To Look More Put Together and Expensive') },
  'ks-four': { id: 'ks-four', author: 'Kevin Samuels', title: '4 Must Have Outfits (2017)', url: 'https://www.youtube.com/watch?v=DNuDsHvBbAE' },
  'ks-shoes': { id: 'ks-shoes', author: 'Kevin Samuels', title: '5 Shoes Any Man Should Own', url: 'https://www.youtube.com/watch?v=_yFPNaPtDoA' },
  'modest-man': { id: 'modest-man', author: 'Brock McGoff, The Modest Man', title: 'Style for shorter men', url: 'https://www.themodestman.com/' },
  jacomet: { id: 'jacomet', author: 'Hugo Jacomet, Sartorial Talks', title: 'Classic tailoring', url: yt('Hugo Jacomet Sartorial Talks') },
  sartorialist: { id: 'sartorialist', author: 'Scott Schuman, The Sartorialist', title: 'Street style photography', url: 'https://www.thesartorialist.com/' },
};

/** Rules every level one pick follows, from Courtney Ryan and Kevin Samuels. */
export const LEVEL_ONE_RULES: { rule: string; source: SourceId }[] = [
  { rule: 'Fit comes before fashion. A cheap piece that fits beats an expensive one that does not.', source: 'ks-four' },
  { rule: 'Buy fewer, better pieces. Quality, not the brand name.', source: 'ks-four' },
  { rule: 'Neutral colours first, so every piece works with every other piece.', source: 'cr-less' },
  { rule: 'No big logos or graphics on the basics.', source: 'cr-15' },
  { rule: 'Small details do the work: a tucked shirt, a matching belt, clean shoes.', source: 'cr-put-together' },
];

/**
 * Level one: the capsule staples every man needs. Combined from three Courtney Ryan videos,
 * keeping the pieces they agree on, with Kevin Samuels' notes where he names the same piece.
 */
export const LEVEL_ONE: LevelItem[] = [
  { id: 'white-tee', group: 'Tops', slot: 'tee', name: 'Plain white T-shirts', why: 'In your white, no logo. Fitted at the shoulder, ends mid-zip.', colour: '#F3EAD8', move: 'collar', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'crew-sweater', group: 'Tops', slot: 'tee', name: 'Crewneck sweater', why: 'Navy, grey or camel. Layers over a tee or a collared shirt.', colour: '#3E4A5C', move: 'collar', sources: ['cr-15', 'cr-less'] },
  { id: 'oxford-shirt', group: 'Tops', slot: 'tee', name: 'Oxford button-down shirt', why: 'Light blue or white. The collared shirt that works with jeans or a blazer.', colour: '#B9CBE0', move: 'collar', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'white-dress-shirt', group: 'Tops', slot: 'tee', name: 'Crisp white dress shirt', why: 'For the suit and anything formal. Collar fits with a finger of room.', colour: '#F7F3EA', move: 'collar', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'chinos', group: 'Bottoms', slot: 'bottom', name: 'Chinos', why: 'Khaki, olive or navy. Slim but not tight, little to no break.', colour: '#A88A64', move: 'pockets', sources: ['cr-15', 'cr-less'] },
  { id: 'dark-jeans', group: 'Bottoms', slot: 'bottom', name: 'Dark straight jeans', why: 'Dark rinse, no rips, a clean break at the shoe.', colour: '#24324D', move: 'pockets', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'casual-jacket', group: 'Jackets', slot: 'jacket', name: 'Casual jacket', why: 'Leather, suede, bomber or field jacket. For everything a blazer is too dressy for.', colour: '#5E6B3A', move: 'shoulders', sources: ['cr-15', 'cr-less'] },
  { id: 'overcoat', group: 'Jackets', slot: 'jacket', name: 'Overcoat', why: 'Camel or charcoal wool, long enough to cover a suit jacket.', colour: '#9A7550', move: 'shoulders', sources: ['cr-15', 'cr-less'] },
  { id: 'charcoal-suit', group: 'Jackets', slot: 'jacket', name: 'Charcoal or navy suit', why: 'One solid suit, tailored. Wear the jacket and trousers apart too.', colour: '#3A3C42', move: 'shoulders', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'navy-blazer', group: 'Jackets', slot: 'jacket', name: 'Navy blazer', why: 'Throw it over a tee or an oxford to go from casual to dressy casual.', colour: '#22304A', move: 'shoulders', sources: ['cr-15', 'cr-less', 'ks-four'] },
  { id: 'white-sneakers', group: 'Shoes', slot: 'shoes', name: 'White leather sneakers', why: 'Plain, low, kept clean. Works with jeans, chinos and even a suit.', colour: '#EFE6D4', move: 'shine', sources: ['cr-15', 'cr-less', 'ks-shoes'] },
  { id: 'boots', group: 'Shoes', slot: 'shoes', name: 'Chelsea or chukka boots', why: 'Brown suede or leather. Dresses up jeans in the colder months.', colour: '#6B4630', move: 'shine', sources: ['cr-15', 'cr-less', 'ks-shoes'] },
  { id: 'dress-shoes', group: 'Shoes', slot: 'shoes', name: 'Leather dress shoes', why: 'Lace-up oxfords or loafers in dark brown, polished.', colour: '#4A2E1E', move: 'shine', sources: ['cr-15', 'cr-less', 'ks-shoes'] },
  { id: 'brown-belt', group: 'Extras', slot: 'belt', name: 'Leather belt', why: 'Plain buckle, matched to your shoes.', colour: '#5A3A25', move: 'belt', sources: ['cr-15', 'cr-put-together', 'ks-four'] },
  { id: 'watch', group: 'Extras', slot: 'watch', name: 'A simple watch', why: 'Leather or metal strap, plain face. Not a smartwatch for dressy days.', colour: '#C9A86A', move: 'watch', sources: ['cr-15', 'cr-put-together'] },
];

export const LEVEL_GROUPS: LevelItem['group'][] = ['Tops', 'Bottoms', 'Jackets', 'Shoes', 'Extras'];

/** Kevin Samuels' four basic outfits, each made from level one pieces. */
export const FOUR_OUTFITS: OutfitCheck[] = [
  { id: 'casual', name: 'Casual', when: 'Errands, weekends, hanging out', itemIds: ['white-tee', 'dark-jeans', 'brown-belt', 'white-sneakers'] },
  { id: 'dressy-casual', name: 'Dressy casual', when: 'Happy hour, a date, a casual meeting', itemIds: ['oxford-shirt', 'chinos', 'navy-blazer', 'brown-belt', 'boots'] },
  { id: 'professional', name: 'Professional', when: 'Interviews, work events, church', itemIds: ['white-dress-shirt', 'charcoal-suit', 'brown-belt', 'dress-shoes', 'watch'] },
  { id: 'going-out', name: 'Going out', when: 'The game, a party, a night out', itemIds: ['oxford-shirt', 'dark-jeans', 'casual-jacket', 'boots', 'watch'] },
];

export const MOVE_CAPTION: Record<LevelItem['move'], string> = {
  collar: 'Tugs the collar straight',
  pockets: 'Hands in the pockets',
  shoulders: 'Brushes his shoulders off',
  shine: 'Shines the shoes',
  belt: 'Squares up the buckle',
  watch: 'Checks his watch',
};

/** Example products. Stores and prices are made up for practice mode. */
export const PRODUCTS: Product[] = [
  { id: 'p-tee-1', itemId: 'white-tee', name: 'Heavyweight crew tee, 3-pack', store: 'Example Basics', price: 36, colour: '#F3EAD8', note: 'Warm white, fits your palette' },
  { id: 'p-tee-2', itemId: 'white-tee', name: 'Pima cotton crew tee', store: 'Sample Supply Co.', price: 28, colour: '#F6F0E2', note: 'Softer, holds its shape' },
  { id: 'p-tee-3', itemId: 'white-tee', name: 'Designer logo tee', store: 'Practice Boutique', price: 220, colour: '#FFFFFF', note: 'Stark white and a big logo' },
  { id: 'p-swt-1', itemId: 'crew-sweater', name: 'Merino crewneck', store: 'Example Outfitters', price: 68, colour: '#3E4A5C', note: 'Navy, thin enough to layer' },
  { id: 'p-swt-2', itemId: 'crew-sweater', name: 'Cashmere crewneck', store: 'Practice Boutique', price: 195, colour: '#6E6A64', note: 'Grey, very soft' },
  { id: 'p-swt-3', itemId: 'crew-sweater', name: 'Cotton crewneck', store: 'Example Outlet', price: 32, colour: '#9A7550', note: 'Camel, budget pick' },
  { id: 'p-ocbd-1', itemId: 'oxford-shirt', name: 'Oxford cloth button-down', store: 'Sample Supply Co.', price: 59, colour: '#B9CBE0', note: 'Light blue, slim fit' },
  { id: 'p-ocbd-2', itemId: 'oxford-shirt', name: 'Japanese oxford shirt', store: 'Practice Tailors', price: 140, colour: '#BCD0E6', note: 'Heavier cloth, lasts for years' },
  { id: 'p-ocbd-3', itemId: 'oxford-shirt', name: 'Easy-care oxford', store: 'Example Outlet', price: 29, colour: '#F3EAD8', note: 'White, no ironing' },
  { id: 'p-dress-1', itemId: 'white-dress-shirt', name: 'Poplin dress shirt', store: 'Example Outfitters', price: 49, colour: '#F7F3EA', note: 'Crisp, spread collar' },
  { id: 'p-dress-2', itemId: 'white-dress-shirt', name: 'Two-ply cotton dress shirt', store: 'Practice Tailors', price: 165, colour: '#F9F6EF', note: 'Made to your neck and sleeve' },
  { id: 'p-chino-1', itemId: 'chinos', name: 'Slim stretch chino', store: 'Example Denim', price: 54, colour: '#A88A64', note: 'Khaki, 31 in inseam' },
  { id: 'p-chino-2', itemId: 'chinos', name: 'Garment-dyed chino', store: 'Sample Supply Co.', price: 98, colour: '#5E6B3A', note: 'Olive, softer finish' },
  { id: 'p-chino-3', itemId: 'chinos', name: 'Flat-front chino', store: 'Example Outlet', price: 30, colour: '#22304A', note: 'Navy, budget pick' },
  { id: 'p-jean-1', itemId: 'dark-jeans', name: 'Straight jean, rinse wash', store: 'Example Denim', price: 59, colour: '#24324D', note: 'Dark rinse, 31 in inseam' },
  { id: 'p-jean-2', itemId: 'dark-jeans', name: 'Selvedge straight jean', store: 'Sample Supply Co.', price: 128, colour: '#1C2840', note: 'Holds its shape for years' },
  { id: 'p-jean-3', itemId: 'dark-jeans', name: 'Stretch slim jean', store: 'Example Outlet', price: 34, colour: '#2B3956', note: 'Budget pick, slimmer leg' },
  { id: 'p-cjk-1', itemId: 'casual-jacket', name: 'Cotton field jacket', store: 'Example Outfitters', price: 72, colour: '#5E6B3A', note: 'Olive, four pockets' },
  { id: 'p-cjk-2', itemId: 'casual-jacket', name: 'Suede trucker jacket', store: 'Practice Boutique', price: 290, colour: '#8A6040', note: 'Brown suede, gets better with age' },
  { id: 'p-cjk-3', itemId: 'casual-jacket', name: 'Nylon bomber', store: 'Example Outlet', price: 49, colour: '#2E2E2E', note: 'Black, light and simple' },
  { id: 'p-coat-1', itemId: 'overcoat', name: 'Wool-blend topcoat', store: 'Example Outfitters', price: 149, colour: '#9A7550', note: 'Camel, covers a suit jacket' },
  { id: 'p-coat-2', itemId: 'overcoat', name: 'Italian wool overcoat', store: 'Practice Tailors', price: 395, colour: '#3A3C42', note: 'Charcoal, investment piece' },
  { id: 'p-suit-1', itemId: 'charcoal-suit', name: 'Wool suit, charcoal', store: 'Example Outfitters', price: 260, colour: '#3A3C42', note: 'Budget for tailoring after' },
  { id: 'p-suit-2', itemId: 'charcoal-suit', name: 'Half-canvas wool suit', store: 'Practice Tailors', price: 650, colour: '#22304A', note: 'Navy, built to be tailored' },
  { id: 'p-suit-3', itemId: 'charcoal-suit', name: 'Performance stretch suit', store: 'Example Outlet', price: 179, colour: '#45474D', note: 'Machine washable' },
  { id: 'p-blz-1', itemId: 'navy-blazer', name: 'Unstructured cotton blazer', store: 'Example Outfitters', price: 89, colour: '#22304A', note: 'Soft shoulder, easy with a tee' },
  { id: 'p-blz-2', itemId: 'navy-blazer', name: 'Wool hopsack blazer', store: 'Practice Tailors', price: 245, colour: '#1E2A42', note: 'Investment piece, needs a tailor' },
  { id: 'p-blz-3', itemId: 'navy-blazer', name: 'Knit travel blazer', store: 'Example Outlet', price: 69, colour: '#27344F', note: 'Packs without creasing' },
  { id: 'p-snk-1', itemId: 'white-sneakers', name: 'Low leather court sneaker', store: 'Example Footwear', price: 79, colour: '#EFE6D4', note: 'Off-white, matches your white' },
  { id: 'p-snk-2', itemId: 'white-sneakers', name: 'Italian leather sneaker', store: 'Practice Boutique', price: 310, colour: '#F4EFE6', note: 'Top quality, top price' },
  { id: 'p-snk-3', itemId: 'white-sneakers', name: 'Leather low-top', store: 'Example Outlet', price: 45, colour: '#E8E1D3', note: 'Cheaper, wears faster' },
  { id: 'p-boot-1', itemId: 'boots', name: 'Suede chukka boot', store: 'Example Footwear', price: 70, colour: '#7A5235', note: 'Brown suede, crepe sole' },
  { id: 'p-boot-2', itemId: 'boots', name: 'Goodyear-welted Chelsea boot', store: 'Practice Boutique', price: 280, colour: '#4A2E1E', note: 'Resoleable, lasts a decade' },
  { id: 'p-boot-3', itemId: 'boots', name: 'Leather Chelsea boot', store: 'Example Outlet', price: 95, colour: '#5A3A25', note: 'Dark brown, rubber sole' },
  { id: 'p-shoe-1', itemId: 'dress-shoes', name: 'Leather cap-toe oxford', store: 'Example Footwear', price: 120, colour: '#4A2E1E', note: 'Dark brown, works with a suit' },
  { id: 'p-shoe-2', itemId: 'dress-shoes', name: 'Penny loafer', store: 'Example Outfitters', price: 98, colour: '#5A3A25', note: 'Slip-on, dressy or casual' },
  { id: 'p-shoe-3', itemId: 'dress-shoes', name: 'Hand-welted oxford', store: 'Practice Tailors', price: 425, colour: '#3B2A20', note: 'Top quality, resoleable' },
  { id: 'p-belt-1', itemId: 'brown-belt', name: 'Full-grain leather belt', store: 'Example Leather', price: 45, colour: '#5A3A25', note: 'Dark brown, plain buckle' },
  { id: 'p-belt-2', itemId: 'brown-belt', name: 'Braided leather belt', store: 'Sample Supply Co.', price: 38, colour: '#6B4630', note: 'A little more casual' },
  { id: 'p-watch-1', itemId: 'watch', name: 'Field watch, leather strap', store: 'Example Time Co.', price: 65, colour: '#C9A86A', note: 'Simple face, brown strap' },
  { id: 'p-watch-2', itemId: 'watch', name: 'Steel dress watch', store: 'Practice Boutique', price: 275, colour: '#B8BCC2', note: 'Slim, steel bracelet' },
  { id: 'p-watch-3', itemId: 'watch', name: 'Mesh-strap minimalist watch', store: 'Example Outlet', price: 39, colour: '#B8BCC2', note: 'Budget pick' },
];

/** What a practice closet video "finds". */
export const EXAMPLE_CLOSET_SCAN: ClosetFinding[] = [
  { name: 'Dark jeans', bucket: 'keep', reason: 'Right colour, fits the level one rules', itemId: 'dark-jeans' },
  { name: 'Plain white T-shirts', bucket: 'keep', reason: 'Close to your white', itemId: 'white-tee' },
  { name: 'Brown leather belt', bucket: 'keep', reason: 'Plain buckle, matches brown shoes', itemId: 'brown-belt' },
  { name: 'Neon green polo', bucket: 'not-right', reason: 'Clashes with your warm palette' },
  { name: 'Baggy cargo shorts', bucket: 'not-right', reason: 'Fit works against you' },
  { name: 'Burgundy knit tie', bucket: 'later', reason: 'Good colour for you, saved for a later level' },
  { name: 'Grey suit', bucket: 'later', reason: 'Worth keeping for when you pick a style' },
];

/** What a practice single-piece photo "finds". */
export const EXAMPLE_SNAP: ClosetFinding = {
  name: 'Navy crewneck sweater',
  bucket: 'keep',
  reason: 'Plain knit, a good neutral for you',
  itemId: 'crew-sweater',
};

export const PER_PIECE_CHOICES = [40, 75, 150, 300];
export const MONTHLY_CHOICES = [50, 100, 200, 400];
export const DEFAULT_BUDGET: Budget = { perPiece: 75, monthly: 100 };

/** The "this or that" questions asked when level two unlocks. */
export const QUESTIONS: Question[] = [
  {
    id: 'tie',
    prompt: 'Bow tie or long tie?',
    options: [
      { id: 'bow', label: 'Bow tie', tags: ['classic', 'dandy'] },
      { id: 'long', label: 'Long tie', tags: ['classic', 'smart'] },
      { id: 'none', label: 'No tie', tags: ['casual', 'street'] },
    ],
  },
  {
    id: 'hold',
    prompt: 'Belt or suspenders?',
    options: [
      { id: 'belt', label: 'Belt', tags: ['smart', 'casual'] },
      { id: 'suspenders', label: 'Suspenders', tags: ['dandy', 'classic'] },
    ],
  },
  {
    id: 'trousers',
    prompt: 'Jeans, chinos or slacks?',
    options: [
      { id: 'jeans', label: 'Jeans', tags: ['street', 'casual'] },
      { id: 'chinos', label: 'Chinos', tags: ['smart', 'casual'] },
      { id: 'slacks', label: 'Slacks', tags: ['classic', 'dandy'] },
    ],
  },
  {
    id: 'dress',
    prompt: 'Suit or business casual?',
    options: [
      { id: 'suit', label: 'Suit', tags: ['classic', 'dandy'] },
      { id: 'bizcas', label: 'Business casual', tags: ['smart', 'casual'] },
    ],
  },
];

/**
 * Level two style templates, each drawn from one of Daniel's style influences.
 * Principles are summaries in our own words, with the source credited.
 */
export const TEMPLATES: StyleTemplate[] = [
  {
    id: 'grown-casual',
    name: 'Grown-Man Casual',
    source: 'cr-put-together',
    summary: 'Elevated everyday clothes that look put together without a suit.',
    tags: ['casual', 'smart'],
    principles: [
      'Swap the tee for a knit polo and the sneakers for loafers to look older and sharper.',
      'Buy nice or buy twice: fewer pieces in better fabric.',
      'Small details carry it: matching leathers, a real watch, clothes that fit.',
    ],
    keyPieces: ['Knit polo', 'Suede loafers', 'Quarter-zip sweater', 'Tailored chinos'],
    outfit: { tee: '#22304A', bottom: '#A88A64', jacket: '#9A7550', shoes: '#7A5235', belt: '#6B4630', watch: '#C9A86A' },
  },
  {
    id: 'modern-fit',
    name: 'Fitted Modern',
    source: 'modest-man',
    summary: 'Clean, well-fitted basics that make the most of your proportions.',
    tags: ['smart', 'casual', 'street'],
    principles: [
      'Fit first: shorter jackets, slimmer legs and a slight or no break make you look taller.',
      'Mostly neutrals with one pop of colour, and less contrast between top and bottom.',
      'Brands that cut for your height beat tailoring every piece after.',
    ],
    keyPieces: ['Cropped slim chinos', 'Shorter-length bomber', 'Chukka boots', 'Fitted tees'],
    outfit: { tee: '#3E4A5C', bottom: '#2B3956', jacket: '#2E2E2E', shoes: '#7A5235', belt: '#3B2A20', watch: '#B8BCC2' },
  },
  {
    id: 'image-is-power',
    name: 'Image Is Power',
    source: 'ks-four',
    summary: 'The suit as your everyday uniform. Dress for the outcome you want.',
    tags: ['classic', 'smart'],
    principles: [
      'A well-cut suit is the most commanding thing a man can wear.',
      'Crisp white and light blue shirts, always tucked, belt matched to shoes.',
      'Five shoes cover it all: black oxfords, monk straps, loafers, white sneakers, Chelsea boots.',
    ],
    keyPieces: ['Black or charcoal suit', 'Crisp white shirts', 'Black cap-toe oxfords', 'Monk strap shoes'],
    outfit: { tee: '#F7F3EA', bottom: '#1E1E22', jacket: '#1E1E22', shoes: '#141414', belt: '#141414', watch: '#B8BCC2' },
  },
  {
    id: 'parisian-tailored',
    name: 'Parisian Tailored',
    source: 'jacomet',
    summary: 'Classic, high-end tailoring that is built to last decades.',
    tags: ['classic', 'dandy'],
    principles: [
      'Start with a mid-grey suit and a navy suit, then a sport jacket to wear apart.',
      'Quality over quantity: natural fabrics, good construction, a tailor you trust.',
      'Elegance is quiet. Keep patterns and colours calm and let the cut speak.',
    ],
    keyPieces: ['Mid-grey suit', 'Navy double-breasted suit', 'Light grey sport jacket', 'Dark brown oxfords'],
    outfit: { tee: '#F7F3EA', bottom: '#7B7D82', jacket: '#7B7D82', shoes: '#3B2A20', belt: '#3B2A20', watch: '#C9A86A' },
  },
  {
    id: 'sartorialist-mix',
    name: 'Sartorialist Mix',
    source: 'sartorialist',
    summary: 'Advanced: your own look, mixing tailoring with casual and old with new.',
    tags: ['dandy', 'street'],
    principles: [
      'Personal style beats trends. Wear what feels like you and wear it with ease.',
      'Mix it up: a tailored jacket with denim, a vintage piece with something new.',
      'Notice the small details: a rolled sleeve, an unexpected colour, a well-worn leather.',
    ],
    keyPieces: ['Tailored jacket worn with denim', 'Vintage or heirloom piece', 'Rolled-cuff trousers', 'Well-worn leather boots'],
    outfit: { tee: '#E9DCC3', bottom: '#24324D', jacket: '#7A3B22', shoes: '#4A2E1E', belt: '#4A2E1E', watch: '#C9A86A' },
  },
];

/** The app's core message, in Daniel's words. */
export const TAGLINE = 'Your clothes are making an introduction before you even say a word.';

/** One of these shows each day when the app opens. */
export const DAILY_AFFIRMATIONS: string[] = [
  'You walk into every room already belonging there.',
  'Dressing well is a way of showing up for yourself.',
  'Every piece you add is a promise you kept to yourself.',
  'You do not need more clothes. You need the right ones, and you are building them.',
  'Fit, colour, care. You are getting better at all three.',
  'Today your clothes can speak first, and they will say the right thing.',
  'Small upgrades, done steadily, add up to a whole new man.',
  'You are building a wardrobe that works as hard as you do.',
  'Confidence is something you can put on, and you are learning how.',
  'You chose quality over noise. That shows.',
];

/** Shown full screen when a level is finished. */
export const LEVEL_AFFIRMATIONS: Record<1 | 2, { title: string; line: string }> = {
  1: {
    title: 'You built your foundation.',
    line: 'Every staple, every outfit, ready. Wherever you walk in now, you look like you belong there, because you do.',
  },
  2: {
    title: 'This is your style now.',
    line: 'Not a trend and not a costume. People will see you before you say a word, and they will like the introduction.',
  },
};

/** Example store for the practice nearby alert. */
export const ALERT_STORE = 'Example Outfitters';
