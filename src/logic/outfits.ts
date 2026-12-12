import type { Zone } from './pieces';

/** One outfit he has worn, as the Outfits tab shows it. */
export interface SavedOutfit {
  /** The same pieces in any order make the same outfit. */
  key: string;
  name: string;
  pieceIds: string[];
  clashIds: string[];
  /** ISO time it was last worn. */
  lastWorn: string;
  times: number;
}

interface LogEntry {
  at: string;
  name: string;
  pieceIds: string[];
  clashIds?: string[];
}

export const outfitKey = (pieceIds: string[]) => [...pieceIds].sort().join('+');

/**
 * Every outfit he has worn, once each, most recently worn first. Wearing an outfit is what
 * saves it, so this comes straight from the wear log (newest first).
 */
export function savedOutfits(log: LogEntry[]): SavedOutfit[] {
  const byKey = new Map<string, SavedOutfit>();
  for (const w of log) {
    if (!w.pieceIds.length) continue;
    const key = outfitKey(w.pieceIds);
    const seen = byKey.get(key);
    if (seen) seen.times += 1;
    else byKey.set(key, { key, name: w.name, pieceIds: w.pieceIds, clashIds: w.clashIds ?? [], lastWorn: w.at, times: 1 });
  }
  return [...byKey.values()];
}

/** Where each kind of piece sits in a collage, top of the body to the feet. */
const COLLAGE_ORDER: Zone[] = ['glasses', 'jacket', 'top', 'tie', 'pocket', 'watch', 'belt', 'bottom', 'shoes'];

export function collageOrder<T extends { zone: Zone }>(pieces: T[]): T[] {
  return [...pieces].sort((a, b) => COLLAGE_ORDER.indexOf(a.zone) - COLLAGE_ORDER.indexOf(b.zone));
}

/**
 * Where each card lands in the collage grid, as offsets from the grid's centre, so the
 * worn-outfit celebration can deal them out from a stack in the middle.
 */
export function dealTargets(n: number, columns: number, cell: number, gap: number): { x: number; y: number }[] {
  const rows = Math.ceil(n / columns);
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? n - row * columns : columns;
    const col = i % columns;
    const x = (col - (inRow - 1) / 2) * (cell + gap);
    const y = (row - (rows - 1) / 2) * (cell + gap);
    out.push({ x, y });
  }
  return out;
}
