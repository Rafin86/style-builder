import type {
  Budget,
  ClosetFinding,
  LevelItem,
  OutfitCheck,
  Palette,
  Product,
  LifeQuestion,
  StyleOption,
  SwipeOutfit,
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
  { id: 'charcoal-suit', group: 'Jackets', slot: 'jacket', name: 'Charcoal suit', why: 'One solid charcoal suit, tailored, never black. Wear the jacket and trousers apart too.', colour: '#3A3C42', move: 'shoulders', sources: ['cr-15', 'cr-less', 'ks-four'] },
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
  // Levels three and four (example products, like the rest).
  { id: 'p-loaf-1', itemId: 'loafers', name: 'Leather penny loafer', store: 'Example Footwear', price: 89, colour: '#5A3A25', note: 'Dark brown, easy with chinos' },
  { id: 'p-loaf-2', itemId: 'loafers', name: 'Hand-sewn penny loafer', store: 'Practice Boutique', price: 345, colour: '#4A2E1E', note: 'Softer leather, lasts for years' },
  { id: 'p-loaf-3', itemId: 'loafers', name: 'Suede loafer', store: 'Example Outlet', price: 52, colour: '#7A5235', note: 'Budget pick, more casual' },
  { id: 'p-tie-1', itemId: 'ties', name: 'Silk tie, burgundy', store: 'Example Outfitters', price: 45, colour: '#7A1F2B', note: 'Plain, works with navy and charcoal' },
  { id: 'p-tie-2', itemId: 'ties', name: 'Seven-fold silk tie', store: 'Practice Tailors', price: 165, colour: '#22304A', note: 'Navy, heavier knot' },
  { id: 'p-tie-3', itemId: 'ties', name: 'Knit tie', store: 'Example Outlet', price: 24, colour: '#3B2A20', note: 'Espresso, budget pick' },
  { id: 'p-psq-1', itemId: 'pocket-square', name: 'White linen pocket square', store: 'Example Outfitters', price: 18, colour: '#F3EAD8', note: 'The one to start with' },
  { id: 'p-psq-2', itemId: 'pocket-square', name: 'Hand-rolled silk pocket square', store: 'Practice Tailors', price: 75, colour: '#B98A55', note: 'Camel, hand-rolled edges' },
  { id: 'p-sun-1', itemId: 'sunglasses', name: 'Acetate sunglasses', store: 'Example Optics', price: 60, colour: '#2A2420', note: 'Dark tortoise, classic shape' },
  { id: 'p-sun-2', itemId: 'sunglasses', name: 'Polarised acetate sunglasses', store: 'Practice Boutique', price: 240, colour: '#1E1A17', note: 'Better lenses, heavier frame' },
  { id: 'p-sun-3', itemId: 'sunglasses', name: 'Plastic sunglasses', store: 'Example Outlet', price: 22, colour: '#222222', note: 'Budget pick' },
  { id: 'p-suit2-1', itemId: 'second-suit', name: 'Wool suit, navy', store: 'Example Outfitters', price: 280, colour: '#22304A', note: 'Budget for tailoring after' },
  { id: 'p-suit2-2', itemId: 'second-suit', name: 'Half-canvas wool suit, navy', store: 'Practice Tailors', price: 690, colour: '#1E2A42', note: 'Built to be tailored' },
  { id: 'p-sig-1', itemId: 'signature-suit', name: 'Three-piece wool suit', store: 'Practice Tailors', price: 780, colour: '#3B3E46', note: 'Charcoal with a waistcoat' },
  { id: 'p-sig-2', itemId: 'signature-suit', name: 'Glen plaid suit', store: 'Example Outfitters', price: 340, colour: '#5C5A55', note: 'Grey pattern, dark enough for work' },
  { id: 'p-ublz-1', itemId: 'unstructured-blazer', name: 'Unstructured wool blazer', store: 'Example Outfitters', price: 130, colour: '#6E6A64', note: 'Grey, soft shoulder' },
  { id: 'p-ublz-2', itemId: 'unstructured-blazer', name: 'Linen-wool blazer', store: 'Practice Boutique', price: 320, colour: '#B98A55', note: 'Camel, light and breathable' },
  { id: 'p-acc-1', itemId: 'signature-accessory', name: 'Silver signet ring', store: 'Example Jewellers', price: 70, colour: '#B8BCC2', note: 'Plain face, everyday' },
  { id: 'p-acc-2', itemId: 'signature-accessory', name: 'Automatic watch', store: 'Practice Boutique', price: 425, colour: '#C9A86A', note: 'The one people ask about' },
  { id: 'p-moto-1', itemId: 'moto-jacket', name: 'Suede moto jacket', store: 'Example Outfitters', price: 220, colour: '#7A5235', note: 'Brown suede, cropped' },
  { id: 'p-moto-2', itemId: 'moto-jacket', name: 'Leather moto jacket', store: 'Practice Boutique', price: 560, colour: '#2A2420', note: 'Heavy leather, ages well' },
  { id: 'p-wboot-1', itemId: 'work-boots', name: 'Welted leather work boot', store: 'Example Footwear', price: 180, colour: '#6B4630', note: 'Resoleable' },
  { id: 'p-wboot-2', itemId: 'work-boots', name: 'Heritage service boot', store: 'Practice Boutique', price: 390, colour: '#4A2E1E', note: 'Made to last a decade' },
  { id: 'p-bold-1', itemId: 'bold-shoes', name: 'Suede sneaker in rust', store: 'Example Footwear', price: 95, colour: '#D2642F', note: 'Your accent colour' },
  { id: 'p-bold-2', itemId: 'bold-shoes', name: 'Leather high-top', store: 'Practice Boutique', price: 260, colour: '#5E6B3A', note: 'Olive, a real statement' },
  { id: 'p-stj-1', itemId: 'statement-jacket', name: 'Corduroy chore jacket', store: 'Example Outfitters', price: 110, colour: '#5E6B3A', note: 'Olive, wide wale' },
  { id: 'p-stj-2', itemId: 'statement-jacket', name: 'Shearling-collar jacket', store: 'Practice Boutique', price: 450, colour: '#7A5235', note: 'Warm and hard to miss' },
  { id: 'p-ring-1', itemId: 'rings-chains', name: 'Two-ring set', store: 'Example Jewellers', price: 48, colour: '#C9A86A', note: 'Matching gold tone' },
  { id: 'p-ring-2', itemId: 'rings-chains', name: 'Solid silver chain', store: 'Practice Boutique', price: 210, colour: '#B8BCC2', note: 'One chain, worn alone' },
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

/**
 * Level two opens with one short "tell us about you" questionnaire: how you spend your days,
 * then how you want to come across. The answers decide which outfits you swipe on and which
 * styles are suggested first.
 */
export const ABOUT_QUESTIONS: LifeQuestion[] = [
  {
    id: 'work',
    prompt: 'What do you wear to work?',
    options: [
      { id: 'suit', label: 'Suit and tie', contexts: ['office-suit'], suggests: ['classic', 'formal', 'old-money'] },
      { id: 'bizcas', label: 'Business casual', contexts: ['office-bizcas'], suggests: ['business-casual', 'smart-casual', 'preppy'] },
      { id: 'casual', label: 'Casual or a uniform', contexts: ['work-casual'], suggests: ['minimalist', 'rugged', 'normcore'] },
      { id: 'home', label: 'I work from home', contexts: ['work-casual', 'weekend'], suggests: ['minimalist', 'athleisure', 'smart-casual'] },
    ],
  },
  {
    id: 'weekends',
    prompt: 'What are your weekends like?',
    options: [
      { id: 'errands', label: 'Errands and family', contexts: ['weekend'], suggests: ['smart-casual', 'minimalist'] },
      { id: 'outdoors', label: 'Outdoors', contexts: ['outdoors'], suggests: ['rugged', 'military', 'western'] },
      { id: 'active', label: 'Gym and sports', contexts: ['gym', 'weekend'], suggests: ['athleisure', 'streetwear'] },
      { id: 'events', label: 'Church, family events', contexts: ['event'], suggests: ['classic', 'dandy'] },
    ],
  },
  {
    id: 'nights',
    prompt: 'What do your nights out look like?',
    options: [
      { id: 'dates', label: 'Dinners and dates', contexts: ['date'], suggests: ['smart-casual', 'mediterranean'] },
      { id: 'parties', label: 'Bars and parties', contexts: ['party'], suggests: ['streetwear', 'biker'] },
      { id: 'culture', label: 'Shows, galleries, live music', contexts: ['culture'], suggests: ['dark-academia', 'hipster', 'bohemian'] },
      { id: 'rarely', label: 'I mostly stay in', contexts: ['weekend'], suggests: ['normcore', 'minimalist'] },
    ],
  },
  {
    id: 'goals',
    prompt: 'How do you want to come across?',
    pick: 2,
    options: [
      { id: 'professional', label: 'More professional', contexts: ['office-suit', 'office-bizcas'], suggests: ['classic', 'business-casual', 'formal'] },
      { id: 'approachable', label: 'Approachable', contexts: ['weekend'], suggests: ['smart-casual', 'minimalist', 'preppy'] },
      { id: 'confident', label: 'Confident', contexts: ['party', 'event'], suggests: ['dandy', 'streetwear', 'biker'] },
      { id: 'dates', label: 'Attractive on dates', contexts: ['date'], suggests: ['smart-casual', 'mediterranean', 'old-money'] },
      { id: 'creative', label: 'Creative', contexts: ['culture'], suggests: ['bohemian', 'hipster', 'dark-academia'] },
      { id: 'rugged', label: 'Rugged and capable', contexts: ['outdoors'], suggests: ['rugged', 'military', 'western'] },
    ],
  },
];

/**
 * Real-world men's styles, from classic to street. High fashion and avant-garde are left out.
 * Gathered from style guides at Suits Expert, Unfinished Man and others; descriptions are ours.
 */
export const STYLES: StyleOption[] = [
  { id: 'classic', name: 'Classic', blurb: 'Tailored suits, crisp shirts, leather shoes. Timeless.', tags: ['classic', 'smart'] },
  { id: 'formal', name: 'Formal', blurb: 'Dark suits and ties for work, black tie for big nights.', tags: ['classic'] },
  { id: 'business-casual', name: 'Business casual', blurb: 'Chinos, button-downs, knits, loafers. No tie.', tags: ['smart', 'casual'] },
  { id: 'smart-casual', name: 'Smart casual', blurb: 'A blazer with jeans, a good tee, clean boots.', tags: ['smart', 'casual'] },
  { id: 'preppy', name: 'Preppy and Ivy', blurb: 'Navy blazers, oxfords, chinos, cable knits, loafers.', tags: ['smart', 'casual', 'classic'] },
  { id: 'old-money', name: 'Old money', blurb: 'Quiet luxury: cashmere, wool trousers, no logos.', tags: ['classic', 'smart'] },
  { id: 'mediterranean', name: 'Mediterranean', blurb: 'Relaxed Italian tailoring, linen, open collars.', tags: ['dandy', 'smart'] },
  { id: 'dandy', name: 'Dandy', blurb: 'Three-piece suits, pocket squares, details that show.', tags: ['dandy', 'classic'] },
  { id: 'minimalist', name: 'Minimalist', blurb: 'Neutral basics, clean lines, nothing extra.', tags: ['smart', 'casual'] },
  { id: 'streetwear', name: 'Streetwear', blurb: 'Hoodies, cargos, statement sneakers, caps.', tags: ['street'] },
  { id: 'skater', name: 'Skater', blurb: 'Loose jeans, graphic tees, skate shoes.', tags: ['street', 'casual'] },
  { id: 'athleisure', name: 'Athleisure', blurb: 'Joggers, track jackets, good sneakers.', tags: ['street', 'casual'] },
  { id: 'rugged', name: 'Rugged and workwear', blurb: 'Chore coats, flannel, raw denim, work boots.', tags: ['casual'] },
  { id: 'western', name: 'Western', blurb: 'Pearl-snap shirts, denim, cowboy boots.', tags: ['casual'] },
  { id: 'military', name: 'Military and utility', blurb: 'Field jackets, cargo trousers, combat boots.', tags: ['casual', 'street'] },
  { id: 'biker', name: 'Biker and rocker', blurb: 'Leather jacket, black jeans, heavy boots.', tags: ['street'] },
  { id: 'dark-academia', name: 'Dark academia', blurb: 'Tweed, turtlenecks, corduroy, old books energy.', tags: ['dandy', 'classic'] },
  { id: 'nautical', name: 'Nautical', blurb: 'Breton stripes, navy and white, boat shoes.', tags: ['casual', 'smart'] },
  { id: 'techwear', name: 'Techwear', blurb: 'Black technical shells, many pockets, high-tops.', tags: ['street'] },
  { id: 'vintage', name: 'Vintage and retro', blurb: 'Rolled jeans, leather jackets, fifties to nineties.', tags: ['dandy', 'street'] },
  { id: 'grunge', name: 'Grunge', blurb: 'Plaid flannel, band tees, worn-in denim.', tags: ['street', 'casual'] },
  { id: 'bohemian', name: 'Bohemian and artsy', blurb: 'Loose linen, patterns, mixed textures.', tags: ['dandy', 'casual'] },
  { id: 'hipster', name: 'Hipster', blurb: 'Denim shirts, desert boots, thrifted finds.', tags: ['dandy', 'street'] },
  { id: 'normcore', name: 'Normcore', blurb: 'Plain on purpose: tee, jeans, simple sneakers.', tags: ['casual'] },
];

/** Most styles you can pick, so the swipe game stays short. */
export const MAX_STYLE_PICKS = 3;

/**
 * Level two swipe game: whole outfits. Swipe right on the ones you'd wear,
 * left on the ones you wouldn't, and the app learns your taste. Example outfits.
 */
export const SWIPE_OUTFITS: SwipeOutfit[] = [
  { id: 'weekend', name: 'Weekend errands', pieces: ['White tee', 'Dark jeans', 'Brown belt', 'White leather sneakers'], styles: ['minimalist', 'normcore'], contexts: ['weekend', 'work-casual'], outfit: { tee: '#F3EAD8', bottom: '#24324D', shoes: '#EFE6D4', belt: '#5A3A25' } },
  { id: 'coffee', name: 'Coffee meeting', pieces: ['Navy knit polo', 'Khaki chinos', 'Brown belt', 'Suede loafers'], styles: ['smart-casual', 'business-casual', 'old-money'], contexts: ['office-bizcas', 'date', 'weekend'], outfit: { tee: '#22304A', bottom: '#A88A64', shoes: '#7A5235', belt: '#5A3A25', watch: '#C9A86A' } },
  { id: 'date-blazer', name: 'Dinner date', pieces: ['Navy blazer', 'White tee', 'Dark jeans', 'Chelsea boots', 'Watch'], styles: ['smart-casual', 'minimalist'], contexts: ['date', 'party'], outfit: { tee: '#F3EAD8', bottom: '#24324D', jacket: '#22304A', shoes: '#4A2E1E', belt: '#4A2E1E', watch: '#C9A86A' } },
  { id: 'blazer-grey', name: 'Navy blazer and grey trousers', pieces: ['Navy blazer', 'White shirt', 'Grey trousers', 'Brown shoes'], styles: ['smart-casual', 'classic'], contexts: ['date', 'office-bizcas'], outfit: { tee: '#F7F3EA', bottom: '#5A6470', jacket: '#1E2A55', shoes: '#7A4A22', belt: '#4A2E1E' } },
  { id: 'big-meeting', name: 'Big meeting', pieces: ['Charcoal suit', 'White dress shirt', 'Burgundy tie', 'Black oxfords'], styles: ['formal', 'classic'], contexts: ['office-suit', 'event'], outfit: { tee: '#F7F3EA', bottom: '#3A3C42', jacket: '#3A3C42', shoes: '#141414', belt: '#141414', watch: '#B8BCC2' } },
  { id: 'office-knit', name: 'Office, business casual', pieces: ['Oxford shirt', 'Navy crewneck over it', 'Olive chinos', 'Chukka boots'], styles: ['business-casual', 'preppy'], contexts: ['office-bizcas'], outfit: { tee: '#3E4A5C', bottom: '#5E6B3A', shoes: '#7A5235', belt: '#6B4630' } },
  { id: 'sunday-best', name: 'Sunday best', pieces: ['Grey sport jacket', 'Light blue shirt', 'Grey trousers', 'Brown brogues', 'Pocket square'], styles: ['classic', 'dandy'], contexts: ['event', 'office-suit'], outfit: { tee: '#B9CBE0', bottom: '#7B7D82', jacket: '#9A9CA1', shoes: '#4A2E1E', belt: '#4A2E1E', watch: '#C9A86A' } },
  { id: 'night-out', name: 'Night out', pieces: ['Black bomber', 'Black tee', 'Black jeans', 'White sneakers'], styles: ['streetwear', 'minimalist'], contexts: ['party', 'weekend'], outfit: { tee: '#1E1E22', bottom: '#1E1E22', jacket: '#2E2E2E', shoes: '#EFE6D4', belt: '#141414' } },
  { id: 'wedding-guest', name: 'Wedding guest', pieces: ['Navy double-breasted suit', 'White shirt', 'Suspenders', 'Dark brown oxfords'], styles: ['dandy', 'formal'], contexts: ['event'], outfit: { tee: '#F7F3EA', bottom: '#1E2A42', jacket: '#1E2A42', shoes: '#3B2A20', watch: '#C9A86A' } },
  { id: 'game-day', name: 'Game day', pieces: ['Olive overshirt', 'Grey tee', 'Dark jeans', 'Leather boots'], styles: ['rugged', 'military'], contexts: ['weekend', 'outdoors'], outfit: { tee: '#7B7D82', bottom: '#24324D', jacket: '#5E6B3A', shoes: '#6B4630', belt: '#6B4630' } },
  { id: 'gallery', name: 'Gallery opening', pieces: ['Black turtleneck', 'Charcoal trousers', 'Black loafers'], styles: ['minimalist', 'dark-academia'], contexts: ['culture', 'date'], outfit: { tee: '#141414', bottom: '#3A3C42', shoes: '#141414', belt: '#141414', watch: '#B8BCC2' } },
  { id: 'black-tie', name: 'Black tie', pieces: ['Black tuxedo', 'White shirt', 'Black bow tie', 'Patent shoes'], styles: ['formal'], contexts: ['event'], outfit: { tee: '#F7F3EA', bottom: '#141414', jacket: '#141414', shoes: '#0E0E0E', watch: '#B8BCC2' } },
  { id: 'ivy', name: 'Ivy classic', pieces: ['Navy blazer', 'Oxford shirt', 'Striped tie', 'Khakis', 'Penny loafers'], styles: ['preppy', 'classic', 'old-money'], contexts: ['office-bizcas', 'event'], outfit: { tee: '#B9CBE0', bottom: '#A88A64', jacket: '#22304A', shoes: '#5A3A25', belt: '#5A3A25', watch: '#C9A86A' } },
  { id: 'rugby', name: 'Saturday rugby shirt', pieces: ['Striped rugby shirt', 'Wide chinos', 'Canvas belt', 'Boat shoes'], styles: ['preppy', 'nautical'], contexts: ['weekend', 'outdoors'], outfit: { tee: '#7A2E2E', bottom: '#D8C8A8', shoes: '#8A6040', belt: '#22304A' } },
  { id: 'quiet-luxury', name: 'Quiet luxury', pieces: ['Cream cashmere crewneck', 'Grey wool trousers', 'Suede loafers', 'Steel watch'], styles: ['old-money', 'mediterranean'], contexts: ['date', 'office-bizcas'], outfit: { tee: '#E9DCC3', bottom: '#7B7D82', shoes: '#7A5235', belt: '#5A3A25', watch: '#B8BCC2' } },
  { id: 'riviera', name: 'Summer evening', pieces: ['Linen shirt, open collar', 'White linen trousers', 'Suede loafers'], styles: ['mediterranean', 'nautical'], contexts: ['date', 'event'], outfit: { tee: '#B9CBE0', bottom: '#F3EAD8', shoes: '#9A7550', belt: '#9A7550', watch: '#C9A86A' } },
  { id: 'italian-suit', name: 'Relaxed suit', pieces: ['Dark brown unstructured suit', 'Open-collar shirt', 'Brown suede loafers'], styles: ['mediterranean', 'dandy'], contexts: ['event', 'date', 'office-suit'], outfit: { tee: '#F3EAD8', bottom: '#4A3528', jacket: '#4A3528', shoes: '#7A5235', belt: '#7A5235', watch: '#C9A86A' } },
  { id: 'hoodie', name: 'Street layers', pieces: ['Oversized hoodie', 'Cargo pants', 'Chunky sneakers', 'Cap'], styles: ['streetwear', 'skater'], contexts: ['weekend', 'party'], outfit: { tee: '#4A4A50', bottom: '#5E6B3A', shoes: '#E0DED8' } },
  { id: 'skate', name: 'Skate park', pieces: ['Graphic tee', 'Loose jeans', 'Skate shoes'], styles: ['skater', 'grunge'], contexts: ['weekend', 'outdoors'], outfit: { tee: '#C2A14A', bottom: '#3A5A80', shoes: '#1E1E22' } },
  { id: 'track', name: 'Track and errands', pieces: ['Zip track jacket', 'Fitted tee', 'Tapered joggers', 'Running sneakers'], styles: ['athleisure', 'normcore'], contexts: ['gym', 'weekend'], outfit: { tee: '#F3EAD8', bottom: '#2E2E2E', jacket: '#22304A', shoes: '#B8BCC2' } },
  { id: 'gym-run', name: 'Gym to coffee', pieces: ['Technical quarter-zip', 'Black joggers', 'White sneakers'], styles: ['athleisure', 'techwear'], contexts: ['gym', 'work-casual'], outfit: { tee: '#3E4A5C', bottom: '#1E1E22', shoes: '#EFE6D4' } },
  { id: 'workwear', name: 'Workwear', pieces: ['Chore coat', 'Henley', 'Raw denim', 'Work boots'], styles: ['rugged', 'vintage'], contexts: ['work-casual', 'outdoors'], outfit: { tee: '#E9DCC3', bottom: '#1C2840', jacket: '#8A6A3A', shoes: '#6B4630', belt: '#5A3A25' } },
  { id: 'flannel', name: 'Flannel and boots', pieces: ['Flannel shirt', 'White tee under it', 'Dark jeans', 'Leather boots'], styles: ['rugged', 'grunge', 'western'], contexts: ['outdoors', 'weekend'], outfit: { tee: '#8A2E2E', bottom: '#24324D', shoes: '#6B4630', belt: '#5A3A25' } },
  { id: 'western', name: 'Western', pieces: ['Pearl-snap denim shirt', 'Bootcut jeans', 'Buckle belt', 'Cowboy boots'], styles: ['western'], contexts: ['outdoors', 'party'], outfit: { tee: '#6E8AAE', bottom: '#2B3956', shoes: '#8A5A35', belt: '#6B4630' } },
  { id: 'field', name: 'Field jacket', pieces: ['Field jacket', 'Olive tee', 'Cargo trousers', 'Combat boots'], styles: ['military', 'techwear'], contexts: ['outdoors', 'work-casual'], outfit: { tee: '#5E6B3A', bottom: '#4A4A3A', jacket: '#6B6A45', shoes: '#2A2420', belt: '#2A2420' } },
  { id: 'biker', name: 'Leather jacket', pieces: ['Black leather jacket', 'White tee', 'Black jeans', 'Engineer boots'], styles: ['biker', 'vintage', 'grunge'], contexts: ['party', 'date'], outfit: { tee: '#F3EAD8', bottom: '#1E1E22', jacket: '#141414', shoes: '#141414', belt: '#141414' } },
  { id: 'tweed', name: 'Tweed and roll-neck', pieces: ['Tweed blazer', 'Roll-neck sweater', 'Corduroy trousers', 'Brown oxfords'], styles: ['dark-academia', 'classic'], contexts: ['culture', 'office-bizcas'], outfit: { tee: '#E9DCC3', bottom: '#5A3A25', jacket: '#7A6A50', shoes: '#4A2E1E', belt: '#4A2E1E', watch: '#C9A86A' } },
  { id: 'breton', name: 'Breton stripes', pieces: ['Breton striped top', 'Navy chinos', 'White sneakers'], styles: ['nautical', 'minimalist'], contexts: ['weekend', 'date'], outfit: { tee: '#DCE3EE', bottom: '#22304A', shoes: '#EFE6D4', belt: '#5A3A25' } },
  { id: 'tech-shell', name: 'All-black techwear', pieces: ['Black shell jacket', 'Black tech tee', 'Black cargo pants', 'High-top sneakers'], styles: ['techwear', 'streetwear'], contexts: ['party', 'work-casual'], outfit: { tee: '#1E1E22', bottom: '#1E1E22', jacket: '#0E0E0E', shoes: '#2E2E2E' } },
  { id: 'rockabilly', name: 'Fifties cool', pieces: ['White tee, sleeves rolled', 'Cuffed jeans', 'Leather jacket', 'Canvas high-tops'], styles: ['vintage', 'biker'], contexts: ['party', 'culture'], outfit: { tee: '#F3EAD8', bottom: '#2B3956', jacket: '#3B2A20', shoes: '#1E1E22', belt: '#3B2A20' } },
  { id: 'grunge', name: 'Grunge', pieces: ['Oversized plaid flannel', 'Band tee', 'Worn jeans', 'Combat boots'], styles: ['grunge'], contexts: ['culture', 'party'], outfit: { tee: '#2E2E2E', bottom: '#4A6080', jacket: '#6A3A30', shoes: '#141414' } },
  { id: 'boho', name: 'Loose linen', pieces: ['Loose linen shirt', 'Patterned vest', 'Relaxed trousers', 'Suede boots'], styles: ['bohemian', 'hipster'], contexts: ['culture', 'date'], outfit: { tee: '#E9DCC3', bottom: '#8A7A60', jacket: '#6A4A3A', shoes: '#9A7550' } },
  { id: 'hipster', name: 'Denim on chinos', pieces: ['Denim shirt', 'Slim chinos', 'Suede desert boots'], styles: ['hipster', 'smart-casual'], contexts: ['culture', 'work-casual'], outfit: { tee: '#5A7AA0', bottom: '#A88A64', shoes: '#B98A55', belt: '#5A3A25' } },
  { id: 'normcore', name: 'Plain on purpose', pieces: ['Grey hoodie', 'Straight jeans', 'Plain sneakers'], styles: ['normcore', 'athleisure'], contexts: ['weekend', 'work-casual'], outfit: { tee: '#9A9CA1', bottom: '#3A5A80', shoes: '#E0DED8' } },
  { id: 'artsy-cardigan', name: 'Cardigan and pattern', pieces: ['Chunky cardigan', 'Patterned shirt', 'Wide trousers', 'Loafers'], styles: ['bohemian', 'dark-academia'], contexts: ['culture', 'date'], outfit: { tee: '#C2A14A', bottom: '#5A3A25', jacket: '#7A5A40', shoes: '#3B2A20', belt: '#3B2A20' } },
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
    keyPieces: ['Charcoal suit', 'Crisp white shirts', 'Black cap-toe oxfords', 'Monk strap shoes'],
    outfit: { tee: '#F7F3EA', bottom: '#1E1E22', jacket: '#1E1E22', shoes: '#141414', belt: '#141414', watch: '#B8BCC2' },
  },
  {
    id: 'parisian-tailored',
    name: 'Parisian Tailored',
    source: 'jacomet',
    summary: 'Classic, high-end tailoring that is built to last decades.',
    tags: ['classic', 'dandy'],
    principles: [
      'Start with a charcoal suit, then a second dark suit in your colour palette, then a sport jacket to wear apart.',
      'Quality over quantity: natural fabrics, good construction, a tailor you trust.',
      'Elegance is quiet. Keep patterns and colours calm and let the cut speak.',
    ],
    keyPieces: ['Charcoal suit', 'A second dark suit in your colour palette', 'Light grey sport jacket', 'Dark brown oxfords'],
    outfit: { tee: '#F7F3EA', bottom: '#3A3C42', jacket: '#3A3C42', shoes: '#3B2A20', belt: '#3B2A20', watch: '#C9A86A' },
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
