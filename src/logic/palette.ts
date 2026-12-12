export type Palette = {
  name: string;
  colours: string[]; // five, in the order used by the gradient
  avoid: string[];
  why: string;
};

// The test version shows this sample palette after the photo; reading colours from the photo comes later.
export const SAMPLE_PALETTE: Palette = {
  name: 'Soft Autumn',
  colours: ['#7a4b3a', '#a8744f', '#c9a77c', '#5f6f52', '#3e4c5e'],
  avoid: ['#ff2fa0', '#00e5ff', '#111111'],
  why: 'Warm, muted earth tones sit closest to your skin and hair, so they look rich on you instead of washing you out.',
};
