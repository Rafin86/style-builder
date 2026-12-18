/**
 * The items carousel is a ring of cards seen from the front, like a merry-go-round: the front card faces
 * you full size, and the rest curve away on both sides, shrinking and fading round the back.
 * React Native can't nest 3D views, so each card is placed by these numbers instead: where its spot on
 * the ring lands on screen, how big it looks there, and how far it is turned.
 */

/** The look Daniel approved: 12 cards of 76 by 110 on a ring of radius 230, seen with perspective 800. */
export const RING_REF = { count: 12, width: 76, height: 110, radius: 230, perspective: 800 };

/** How long a turn to the next card takes, with the ease cubic-bezier(.2,.8,.25,1). */
export const TURN_MS = 650;

/**
 * The ring's radius for this many cards: the approved spacing, scaled to his capsule's size, and never
 * so tight that neighbours overlap.
 */
export function ringRadius(count: number, width: number = RING_REF.width): number {
  const n = Math.max(count, 1);
  const scaled = (RING_REF.radius * n * width) / (RING_REF.count * RING_REF.width);
  const apart = n > 1 ? (width * 1.2) / (2 * Math.sin(Math.PI / n)) : 0;
  return Math.max(scaled, apart, width * 0.9);
}

export type CardPose = { x: number; scale: number; opacity: number; turn: number; depth: number };

/**
 * Where a card sits when it is `offset` cards round from the front (0 is the front, 1 the next to the right,
 * negative to the left). `turn` is its rotateY in degrees and `depth` how far back it is, for stacking.
 */
export function cardPose(offset: number, count: number, radius: number, perspective: number = RING_REF.perspective): CardPose {
  const a = (offset * 2 * Math.PI) / Math.max(count, 1);
  const back = radius * (1 - Math.cos(a));
  const scale = perspective / (perspective + back);
  const facing = Math.cos(a); // 1 at the front, 0 side on, -1 at the very back
  // Full strength in front, fading as the card turns away, and gone once its back would show.
  const opacity = facing <= 0 ? 0 : Math.min(1, 0.15 + facing * 0.95);
  return { x: radius * Math.sin(a) * scale, scale, opacity, turn: (a * 180) / Math.PI, depth: back };
}

/** Wraps a ring position to the nearest card from 0 to count - 1. */
export function cardAt(position: number, count: number): number {
  const n = Math.max(count, 1);
  return ((Math.round(position) % n) + n) % n;
}
