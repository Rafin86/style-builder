import type { FitInfo, ShopItem, SizeChart } from './types';

const PIECES = new Set(['white-tee', 'crewneck', 'oxford', 'white-dress-shirt', 'chinos', 'dark-jeans', 'dress-shoes', 'white-sneakers', 'belt']);
const FIT_INFO = new Set<FitInfo>(['chart', 'named', 'generic']);
const TIERS = new Set(['budget', 'mid', 'premium']);

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);

function chartOf(v: unknown): SizeChart | undefined {
  if (!v || typeof v !== 'object') return undefined;
  const c = v as { columns?: unknown; rows?: unknown };
  if (!Array.isArray(c.columns) || !Array.isArray(c.rows)) return undefined;
  const columns = c.columns.filter((x): x is string => typeof x === 'string');
  const rows = c.rows.filter((r): r is string[] => Array.isArray(r) && r.every((x) => typeof x === 'string'));
  return columns.length && rows.length ? { columns, rows } : undefined;
}

/**
 * Reads a catalogue file into shop items, skipping any item that's missing what the game needs.
 * Returns null when the file isn't a catalogue at all, so a broken download never replaces good items.
 */
export function parseFeed(doc: unknown): ShopItem[] | null {
  if (!doc || typeof doc !== 'object') return null;
  const items = (doc as { items?: unknown }).items;
  if (!Array.isArray(items)) return null;
  const out: ShopItem[] = [];
  const ids = new Set<string>();
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const id = str(r.id);
    const pieceId = str(r.pieceId);
    const name = str(r.name);
    const colour = str(r.colour);
    const price = typeof r.price === 'number' && r.price > 0 ? r.price : null;
    if (!id || !pieceId || !PIECES.has(pieceId) || !name || !colour || !price || ids.has(id)) continue;
    ids.add(id);
    const hex = str(r.hex);
    const url = str(r.url);
    out.push({
      id,
      pieceId,
      name,
      colour,
      price,
      style: str(r.style) ?? 'classic',
      fit: str(r.fit) ?? 'regular',
      hex: hex && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : undefined,
      tier: TIERS.has(r.tier as string) ? (r.tier as ShopItem['tier']) : undefined,
      fitInfo: FIT_INFO.has(r.fitInfo as FitInfo) ? (r.fitInfo as FitInfo) : 'generic',
      sizes: Array.isArray(r.sizes) ? r.sizes.filter((x): x is string => typeof x === 'string') : undefined,
      sizeChart: chartOf(r.sizeChart),
      example: r.example !== false,
      url: url && url.startsWith('https://') ? url : null,
    });
  }
  return out.length ? out : null;
}
