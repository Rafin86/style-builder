import type { ShopItem } from './types';

/** The made-up items from before 0.3.5 (ids s1 to s27). Kept so lists saved then still show what he picked. */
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
export const LEGACY_ITEMS: Record<string, ShopItem> = Object.fromEntries(
  raw.map(([pieceId, name, colour, style, fit, price], i) => [
    `s${i + 1}`,
    { id: `s${i + 1}`, pieceId, name, colour, style, fit, price, example: true },
  ]),
);
