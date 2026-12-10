/**
 * The garment library: real photos of real clothes, in place of drawn shapes.
 *
 * Three places a photo can come from, and every entry records which, with its licence:
 * - "mine": a photo the person took with the app. Theirs to keep private or offer to the shared library.
 * - "feed": a retailer's product feed, which licenses the photos for display (accounts opened later).
 * - "free": a photo whose licence allows use in an app (public domain, CC0, or CC BY with credit).
 *
 * No scraped store photos: a photo only goes in with a licence from ALLOWED_LICENSES.
 */
import type { Slot } from './types';

/** mine: taken in the app. feed: a retailer's product feed. free: a free-licence photo. generated: an example image made for the app. */
export type GarmentSource = 'mine' | 'feed' | 'free' | 'generated';

/** Private: only on this person's account. Pending: offered to the shared library, waiting for review. */
export type GarmentStatus = 'private' | 'pending' | 'approved' | 'rejected';

export interface Garment {
  id: string;
  name: string;
  slot: Slot | null;
  /** The level one staple this piece counts as, if any. */
  itemId: string | null;
  colourName: string | null;
  colourHex: string | null;
  /** A file on this phone, a bundled image, or an https address in cloud storage. */
  image: string;
  source: GarmentSource;
  license: License;
  /** Who to credit, where the licence asks for it. */
  credit: string | null;
  /** Where the photo came from, for anything not taken in the app. */
  sourceUrl: string | null;
  status: GarmentStatus;
  /** False when the photo shows any part of a person: those never go to the shared library. */
  garmentOnly: boolean;
  /** Where the photo is kept in cloud storage, once uploaded. */
  remotePath: string | null;
  addedAt: string;
}

export const ALLOWED_LICENSES = ['Own photo', 'Public domain', 'CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0', 'Retailer feed', 'Made for the app'] as const;
export type License = (typeof ALLOWED_LICENSES)[number];

/** Licences that may only be shown with the author's name next to the photo. */
const NEEDS_CREDIT: License[] = ['CC BY 4.0', 'CC BY-SA 4.0', 'Retailer feed'];

/** Why an entry can't go in the library, or null if it can. Used for the seed list and for anything added later. */
export function libraryProblem(g: Pick<Garment, 'name' | 'image' | 'source' | 'license' | 'credit' | 'sourceUrl'>): string | null {
  if (!g.name.trim()) return 'no name';
  if (!g.image) return 'no image';
  if (!(ALLOWED_LICENSES as readonly string[]).includes(g.license)) return `licence "${g.license}" is not one the app may use`;
  if (g.source === 'mine' && g.license !== 'Own photo') return 'a photo taken in the app must be marked Own photo';
  if (g.source !== 'mine' && g.license === 'Own photo') return 'only photos taken in the app can be marked Own photo';
  if ((g.source === 'generated') !== (g.license === 'Made for the app')) return 'example images made for the app, and only those, are marked Made for the app';
  if (g.source !== 'mine' && g.source !== 'generated' && !g.sourceUrl) return 'no source address recorded';
  if (NEEDS_CREDIT.includes(g.license) && !g.credit) return 'this licence needs a credit line';
  if (g.source === 'feed' && g.license !== 'Retailer feed') return 'feed photos must be marked Retailer feed';
  return null;
}

/** The credit line to show under a photo, or null when none is needed. */
export function creditLine(g: Garment): string | null {
  if (g.source === 'generated') return 'Example image, not a real product';
  if (g.source === 'mine' || !g.credit) return null;
  return `Photo: ${g.credit} (${g.license})`;
}

/**
 * The best photo for a level one staple: the person's own photo first (newest),
 * then an approved shared or licensed one. Null when there is none yet.
 */
export function photoFor(itemId: string, mine: Garment[], shared: Garment[] = []): Garment | null {
  const own = mine.filter((g) => g.itemId === itemId && g.status !== 'rejected').sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  if (own[0]) return own[0];
  return shared.find((g) => g.itemId === itemId && g.status === 'approved' && libraryProblem(g) === null) ?? null;
}

/**
 * Offering a private photo to the shared library sends it for review; taking it
 * back makes it private again. A photo that shows a person stays private.
 */
export function shareStatus(current: GarmentStatus, share: boolean, garmentOnly = true): GarmentStatus {
  if (!share || !garmentOnly) return 'private';
  return current === 'approved' ? 'approved' : 'pending';
}

/** A short random id that is fine for file names. */
export function newGarmentId(now = Date.now(), rand = Math.random): string {
  return `g${now.toString(36)}${Math.floor(rand() * 1e8).toString(36)}`;
}
