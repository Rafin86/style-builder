import level1 from '../../catalog/level1.json';
import { parseFeed } from './feedFormat';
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


// The shop: items come from a catalogue file shaped like a store feed (see catalog/level1.json).
// The app ships with a copy, and replaces it with the online one when that downloads (see feed.ts).
export const SHOP: ShopItem[] = parseFeed(level1) ?? [];

/** Swaps in a newer catalogue. The array is kept, so every reader sees the new items. */
export function setShopItems(items: ShopItem[]) {
  SHOP.splice(0, SHOP.length, ...items);
}

export const shopById = (id: string) => SHOP.find((s) => s.id === id);
