/**
 * The starter set: free-licence garment photos bundled with the app, so a staple
 * he hasn't photographed shows a real garment instead of a colour tile.
 *
 * Do not edit by hand. `node scripts/starter-photos.mjs` writes this file from
 * scripts/starter-photos.json after checking each photo's licence on Wikimedia
 * Commons, and saves the photos to assets/images/library/. Each entry records
 * its source address, licence and credit; see ASSET-LICENSES.md.
 */
import type { Garment } from './library';

/** Bundled images, by garment id. A starter garment's image is "starter:<id>". */
export const STARTER_IMAGES: Record<string, number> = {};

export const STARTER: Garment[] = [];
