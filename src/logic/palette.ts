export type Palette = {
  name: string;
  colours: string[]; // five, in the order used by the gradient
  avoid: string[];
  why: string;
  /** The colours read from his photo (after the paper's lighting correction), when the palette came from his photo. */
  from?: { skin: string; hair: string; eye: string; paper?: string };
};

// Used when the photo can't be read, and as the palette before he takes one.
export const SAMPLE_PALETTE: Palette = {
  name: 'Soft Autumn',
  colours: ['#7a4b3a', '#a8744f', '#c9a77c', '#5f6f52', '#3e4c5e'],
  avoid: ['#ff2fa0', '#00e5ff', '#111111'],
  why: 'Warm, muted earth tones sit closest to your skin and hair, so they look rich on you instead of washing you out.',
};

/**
 * Shop-friendly names for every palette colour, the words a clothing store would use, so he knows what to
 * look for. Colours not listed get the name of the nearest listed one.
 */
const COLOUR_NAMES: Record<string, string> = {
  // Soft Autumn
  '#7a4b3a': 'Chestnut', '#a8744f': 'Caramel', '#c9a77c': 'Camel', '#5f6f52': 'Olive', '#3e4c5e': 'Slate blue',
  // Light Spring
  '#9c6b4e': 'Light brown', '#e8a87c': 'Peach', '#f3dcb8': 'Cream', '#4f9b85': 'Jade', '#7a9cc6': 'Periwinkle',
  // Warm Spring
  '#8b4a2b': 'Cinnamon', '#e07a3f': 'Tangerine', '#f2c879': 'Butter yellow', '#5f9e57': 'Leaf green', '#2f8f9d': 'Teal',
  // Bright Spring
  '#7a3b2e': 'Brick', '#ff6b4a': 'Coral', '#ffd23f': 'Sunflower', '#21a179': 'Kelly green', '#1f7ae0': 'Bright blue',
  // Light Summer
  '#6c7a99': 'Dusty blue', '#c79bb0': 'Dusty rose', '#e6e1ef': 'Lavender grey', '#5d8aa3': 'Steel blue', '#9aa6c2': 'Powder blue',
  // True Summer
  '#4a5878': 'Denim', '#a05d7a': 'Raspberry', '#d7dbe8': 'Pale grey', '#5a8fa8': 'Cadet blue', '#2f4f6f': 'Navy',
  // Soft Summer
  '#5d6470': 'Charcoal grey', '#a3828c': 'Mauve', '#d6cdd1': 'Dove grey', '#7d9a92': 'Sage', '#4d5d6e': 'Blue grey',
  // Warm Autumn
  '#6b3a1f': 'Chocolate', '#c46a2c': 'Rust', '#d9b26f': 'Mustard', '#6b7d3a': 'Moss', '#2f5d5a': 'Deep teal',
  // Deep Autumn
  '#3d2418': 'Espresso', '#8c3b23': 'Burnt orange', '#c28a3c': 'Bronze', '#3f5a36': 'Forest green', '#1f3d4a': 'Petrol blue',
  // Deep Winter
  '#1c1c2e': 'Midnight', '#7a1f3d': 'Burgundy', '#e8e8ef': 'Icy white', '#1f6f5c': 'Emerald', '#24356b': 'Navy',
  // True Winter
  '#1b2236': 'Midnight navy', '#c2185b': 'Raspberry pink', '#f4f6fb': 'Optic white', '#00897b': 'Emerald teal', '#283593': 'Royal blue',
  // Bright Winter
  '#141826': 'Black', '#e6007e': 'Fuchsia', '#ffffff': 'Pure white', '#00a3a3': 'Turquoise', '#2448d8': 'Cobalt',
};

const rgbOf = (h: string) => {
  const n = parseInt(h.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** The shop-friendly name of a palette colour, or of the nearest named colour. */
export function colourName(hex: string): string {
  const key = hex.toLowerCase();
  if (COLOUR_NAMES[key]) return COLOUR_NAMES[key];
  const [r, g, b] = rgbOf(key);
  let best = 'Colour';
  let far = Infinity;
  for (const [h, name] of Object.entries(COLOUR_NAMES)) {
    const [r2, g2, b2] = rgbOf(h);
    const d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2;
    if (d < far) [far, best] = [d, name];
  }
  return best;
}
