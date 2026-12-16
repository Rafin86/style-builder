import type { Measurements } from './types';

/** A tap on a photo, in the photo's own pixels (as shown, after any rotation). */
export type Pt = { x: number; y: number };

export type FrontKey =
  | 'head' | 'heel'
  | 'neckA' | 'neckB'
  | 'shoulderA' | 'shoulderB'
  | 'chestA' | 'chestB'
  | 'waistA' | 'waistB'
  | 'hipsA' | 'hipsB'
  | 'crotch' | 'wrist';
export type SideKey =
  | 'head' | 'heel'
  | 'neckFront' | 'neckBack'
  | 'chestFront' | 'chestBack'
  | 'waistFront' | 'waistBack'
  | 'hipsFront' | 'hipsBack';

export type FrontTaps = Record<FrontKey, Pt>;
export type SideTaps = Record<SideKey, Pt>;

export const FRONT_ORDER: FrontKey[] = ['head', 'heel', 'neckA', 'neckB', 'shoulderA', 'shoulderB', 'chestA', 'chestB', 'waistA', 'waistB', 'hipsA', 'hipsB', 'crotch', 'wrist'];
export const SIDE_ORDER: SideKey[] = ['head', 'heel', 'neckFront', 'neckBack', 'chestFront', 'chestBack', 'waistFront', 'waistBack', 'hipsFront', 'hipsBack'];

/** Raw estimates in inches, before rounding or the tape check. */
export type BodyEstimate = { chest: number; waist: number; hips: number; inseam: number; neck: number; sleeve: number; shoulders: number };

/** Distance round an ellipse with these full width and depth (Ramanujan's formula). */
export function ellipseAround(width: number, depth: number): number {
  const a = width / 2;
  const b = depth / 2;
  return Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
}

/** Pixels per inch, from the top of the head to the heels and his height. */
function scale(head: Pt, heel: Pt, heightIn: number): number {
  return Math.abs(heel.y - head.y) / heightIn;
}

const across = (a: Pt, b: Pt) => Math.abs(a.x - b.x);
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

// A tape across the back runs over the curve of the shoulders, so it reads longer than the straight line between the tips.
const SHOULDER_CURVE = 1.1;
// Trousers end a little above the floor.
const HEM_ABOVE_FLOOR = 1;

/**
 * Works out the seven measurements from taps on a front and a side photo.
 * Each photo has its own scale, from his height, so the two can be taken from different distances.
 */
export function estimateBody(front: FrontTaps, side: SideTaps, heightIn: number): BodyEstimate {
  const fs = scale(front.head, front.heel, heightIn);
  const ss = scale(side.head, side.heel, heightIn);
  const w = (a: Pt, b: Pt) => across(a, b) / fs;
  const d = (a: Pt, b: Pt) => across(a, b) / ss;

  const chest = ellipseAround(w(front.chestA, front.chestB), d(side.chestFront, side.chestBack));
  const waist = ellipseAround(w(front.waistA, front.waistB), d(side.waistFront, side.waistBack));
  const hips = ellipseAround(w(front.hipsA, front.hipsB), d(side.hipsFront, side.hipsBack));
  const neck = ellipseAround(w(front.neckA, front.neckB), d(side.neckFront, side.neckBack));
  const shoulders = w(front.shoulderA, front.shoulderB) * SHOULDER_CURVE;
  const inseam = Math.abs(front.heel.y - front.crotch.y) / fs - HEM_ABOVE_FLOOR;

  // Sleeve: from the middle of the back of the neck, over the shoulder tip on the wrist's side, down to the wrist.
  const neckMid = (front.neckA.x + front.neckB.x) / 2;
  const tip = dist(front.shoulderA, front.wrist) < dist(front.shoulderB, front.wrist) ? front.shoulderA : front.shoulderB;
  const sleeve = (Math.abs(tip.x - neckMid) * SHOULDER_CURVE + dist(tip, front.wrist)) / fs;

  return { chest, waist, hips, inseam, neck, sleeve, shoulders };
}

/**
 * The tape check: one waist measured with a tape sets the waist and corrects the other rounds (chest, hips, neck) by the same factor.
 * Lengths already come from his height, so they stay as they are. The factor is kept between 0.8 and 1.25,
 * so one mistyped number can't throw everything off.
 */
export function withTapeWaist(e: BodyEstimate, tapeWaist: number): BodyEstimate {
  if (!(tapeWaist > 0) || !(e.waist > 0)) return e;
  const k = Math.min(1.25, Math.max(0.8, tapeWaist / e.waist));
  return { ...e, waist: tapeWaist, chest: e.chest * k, hips: e.hips * k, neck: e.neck * k };
}

const half = (n: number) => (Math.round(n * 2) / 2).toString();

export function toMeasurements(e: BodyEstimate): Measurements {
  return {
    chest: half(e.chest),
    waist: half(e.waist),
    hips: half(e.hips),
    inseam: half(e.inseam),
    neck: half(e.neck),
    sleeve: half(e.sleeve),
    shoulders: half(e.shoulders),
  };
}

/** Typical adult ranges, in inches. A number outside its range most likely means a tap landed in the wrong place. */
const RANGE: Record<keyof BodyEstimate, [number, number]> = {
  chest: [26, 64],
  waist: [22, 64],
  hips: [28, 64],
  inseam: [22, 40],
  neck: [11, 22],
  sleeve: [26, 40],
  shoulders: [13, 25],
};
export function looksOff(e: BodyEstimate): (keyof BodyEstimate)[] {
  return (Object.keys(RANGE) as (keyof BodyEstimate)[]).filter((k) => !(e[k] >= RANGE[k][0] && e[k] <= RANGE[k][1]));
}

/** Height from feet and inches as typed. Null unless it's a believable adult height (4 ft to 7 ft 6). */
export function heightFrom(feet: string, inches: string): number | null {
  const f = Number(feet);
  const i = inches.trim() === '' ? 0 : Number(inches);
  if (!Number.isFinite(f) || !Number.isFinite(i) || i < 0 || i >= 12) return null;
  const h = f * 12 + i;
  return h >= 48 && h <= 90 ? h : null;
}

/** The head must sit well above the heels, or the scale would be wrong. */
export function headHeelOk(head: Pt, heel: Pt, photoHeight: number): boolean {
  return heel.y - head.y > photoHeight * 0.3;
}
