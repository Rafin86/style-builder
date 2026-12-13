import type { Piece, ShopItem } from './types';

// Level one (Foundation): the same essentials for every man. Wording is our own.
export const LEVEL_ONE: Piece[] = [
  { id: 'white-tee', name: 'White tees', category: 'top', suggestedTop: 30, why: 'The plainest top there is, and it goes under everything from jeans to a blazer.' },
  { id: 'crewneck', name: 'Crewneck sweater', category: 'top', suggestedTop: 70, why: 'One knit layer turns a tee or an oxford into a finished look when it gets cool.' },
  { id: 'oxford', name: 'Oxford shirt', category: 'top', suggestedTop: 60, why: 'Smart enough for work, relaxed enough with jeans, so it gets worn the most.' },
  { id: 'white-dress-shirt', name: 'White dress shirt', category: 'top', suggestedTop: 70, why: 'The shirt for interviews, weddings and anything with a tie.' },
  { id: 'chinos', name: 'Chinos', category: 'bottom', suggestedTop: 65, why: 'A step up from jeans that still works on a weekend.' },
  { id: 'dark-jeans', name: 'Dark jeans', category: 'bottom', suggestedTop: 80, why: 'Dark denim dresses up better than light and hides wear.' },
  { id: 'dress-shoes', name: 'Dress shoes', category: 'shoes', suggestedTop: 150, why: 'Leather shoes carry the formal end of the wardrobe and last for years.' },
  { id: 'white-sneakers', name: 'White sneakers', category: 'shoes', suggestedTop: 90, why: 'Clean, minimal sneakers make casual outfits look intentional.' },
  { id: 'belt', name: 'Belt', category: 'extra', suggestedTop: 40, why: 'A simple leather belt ties the top and bottom together.' },
];

export const pieceById = (id: string) => LEVEL_ONE.find((p) => p.id === id);


// Placeholder shop: made-up items and prices, each tagged so the filters and swipes work.
const raw: [string, string, string, string, string, number][] = [
  ['white-tee', 'Heavyweight crew tee', 'white', 'classic', 'regular', 32],
  ['white-tee', 'Pima cotton tee', 'white', 'classic', 'slim', 26],
  ['white-tee', 'Pocket tee', 'off-white', 'relaxed', 'regular', 22],
  ['crewneck', 'Merino crewneck', 'burgundy', 'classic', 'slim', 78],
  ['crewneck', 'Cotton crewneck', 'navy', 'classic', 'regular', 58],
  ['crewneck', 'Lambswool crewneck', 'camel', 'textured', 'regular', 66],
  ['oxford', 'Button-down oxford', 'light blue', 'classic', 'slim', 64],
  ['oxford', 'Washed oxford', 'white', 'relaxed', 'regular', 52],
  ['oxford', 'Striped oxford', 'blue stripe', 'pattern', 'regular', 46],
  ['white-dress-shirt', 'Poplin dress shirt', 'white', 'classic', 'slim', 72],
  ['white-dress-shirt', 'Twill dress shirt', 'white', 'classic', 'regular', 60],
  ['white-dress-shirt', 'Non-iron dress shirt', 'white', 'easy care', 'regular', 50],
  ['chinos', 'Stretch chinos', 'khaki', 'classic', 'slim', 68],
  ['chinos', 'Garment-dyed chinos', 'olive', 'relaxed', 'regular', 58],
  ['chinos', 'Pleated chinos', 'stone', 'tailored', 'relaxed', 74],
  ['dark-jeans', 'Raw selvedge jeans', 'indigo', 'classic', 'slim', 96],
  ['dark-jeans', 'Rinse wash jeans', 'dark indigo', 'classic', 'regular', 72],
  ['dark-jeans', 'Black-blue jeans', 'deep blue', 'modern', 'tapered', 62],
  ['dress-shoes', 'Cap-toe oxfords', 'dark brown', 'classic', 'regular', 165],
  ['dress-shoes', 'Plain-toe derbies', 'brown', 'classic', 'wide', 128],
  ['dress-shoes', 'Suede derbies', 'chocolate', 'textured', 'regular', 110],
  ['white-sneakers', 'Leather court sneakers', 'white', 'minimal', 'regular', 98],
  ['white-sneakers', 'Canvas low-tops', 'white', 'casual', 'regular', 60],
  ['white-sneakers', 'Retro runners', 'white and grey', 'sporty', 'regular', 84],
  ['belt', 'Smooth leather belt', 'dark brown', 'classic', 'regular', 45],
  ['belt', 'Suede belt', 'brown', 'textured', 'regular', 36],
  ['belt', 'Reversible belt', 'brown and black', 'classic', 'regular', 30],
];

export const SHOP: ShopItem[] = raw.map(([pieceId, name, colour, style, fit, price], i) => ({
  id: `s${i + 1}`,
  pieceId,
  name,
  colour,
  style,
  fit,
  price,
}));

export const shopById = (id: string) => SHOP.find((s) => s.id === id);
