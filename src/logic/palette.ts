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
