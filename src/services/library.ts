import { Directory, File, Paths } from 'expo-file-system';

import { type Garment, libraryProblem, newGarmentId } from '@/logic/library';
import { isHex } from '@/logic/pro';
import { itemById } from '@/logic/logic';

import { isOnline } from './config';
import { supabase } from './supabase';
import type { PieceReading, Photo } from './vision';

/**
 * The garment library, behind one interface:
 * - his own photos are always kept on the phone, so they show with no account;
 * - with Supabase connected and signed in, each photo is also backed up to his
 *   private storage folder, and the shared library (approved photos only) is read
 *   from the cloud. See supabase/garments.sql and PRO.md.
 */
export interface LibraryService {
  mode: 'phone' | 'cloud';
  /** Saves a photo he took as one of his garments. */
  addFromPhoto(photo: Photo, reading: PieceReading): Promise<Garment>;
  /** Deletes the phone copy and, when online, the cloud copy. */
  remove(g: Garment): Promise<void>;
  /** Approved photos everyone can see: other people's shared photos and licensed catalogue photos. */
  listShared(): Promise<Garment[]>;
  /** Tells the cloud he offered a photo to the shared library, or took it back. */
  syncStatus(g: Garment): Promise<void>;
}

function folder(): Directory {
  const dir = new Directory(Paths.document, 'garments');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

function fromReading(id: string, image: string, r: PieceReading): Garment {
  const item = r.itemId ? itemById(r.itemId) : undefined;
  return {
    id,
    name: r.name?.trim() || item?.name || 'Garment',
    slot: item?.slot ?? null,
    itemId: item ? item.id : null,
    colourName: r.colourName ?? null,
    colourHex: isHex(r.colourHex) ? r.colourHex.toUpperCase() : null,
    image,
    source: 'mine',
    license: 'Own photo',
    credit: null,
    sourceUrl: null,
    status: 'private',
    garmentOnly: r.showsPerson === false,
    remotePath: null,
    addedAt: new Date().toISOString(),
  };
}

function savePhone(id: string, photo: Photo): string {
  const ext = photo.mediaType === 'image/png' ? 'png' : 'jpg';
  const dest = new File(folder(), `${id}.${ext}`);
  new File(photo.uri).copy(dest);
  return dest.uri;
}

function deletePhone(g: Garment) {
  try {
    const f = new File(g.image);
    if (g.image.startsWith('file:') && f.exists) f.delete();
  } catch {
    // Already gone.
  }
}

export const phoneLibrary: LibraryService = {
  mode: 'phone',
  addFromPhoto: async (photo, reading) => {
    const id = newGarmentId();
    return fromReading(id, savePhone(id, photo), reading);
  },
  remove: async (g) => deletePhone(g),
  listShared: async () => [],
  syncStatus: async () => {},
};

function decode(base64: string): Uint8Array {
  const bin = globalThis.atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

interface Row {
  id: string;
  name: string;
  slot: string | null;
  item_id: string | null;
  colour_name: string | null;
  colour_hex: string | null;
  source: Garment['source'];
  license: Garment['license'];
  credit: string | null;
  source_url: string | null;
  status: Garment['status'];
  public_url: string | null;
  added_at: string;
}

export const cloudLibrary: LibraryService = {
  mode: 'cloud',
  addFromPhoto: async (photo, reading) => {
    const g = await phoneLibrary.addFromPhoto(photo, reading);
    const sb = supabase();
    const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
    const user = data.user;
    if (!sb || !user) return g; // not signed in: phone copy only
    const path = `${user.id}/${g.id}.${photo.mediaType === 'image/png' ? 'png' : 'jpg'}`;
    const up = await sb.storage.from('garments').upload(path, decode(photo.base64), { contentType: photo.mediaType, upsert: true });
    if (up.error) return g; // stays on the phone; it can be backed up later
    const { error } = await sb.from('garments').insert({
      id: g.id,
      name: g.name,
      slot: g.slot,
      item_id: g.itemId,
      colour_name: g.colourName,
      colour_hex: g.colourHex,
      photo_path: path,
      source: g.source,
      license: g.license,
      status: g.status,
      garment_only: g.garmentOnly,
    });
    return error ? g : { ...g, remotePath: path };
  },
  remove: async (g) => {
    deletePhone(g);
    const sb = supabase();
    if (!sb || !g.remotePath) return;
    await sb.from('garments').delete().eq('id', g.id);
    await sb.storage.from('garments').remove([g.remotePath]);
  },
  listShared: async () => {
    const sb = supabase();
    if (!sb) return [];
    const { data, error } = await sb.from('garments').select('*').eq('status', 'approved').not('public_url', 'is', null).limit(500);
    if (error || !data) return [];
    return (data as Row[])
      .map(
        (r): Garment => ({
          id: r.id,
          name: r.name,
          slot: (r.slot as Garment['slot']) ?? null,
          itemId: r.item_id,
          colourName: r.colour_name,
          colourHex: r.colour_hex,
          image: r.public_url ?? '',
          source: r.source,
          license: r.license,
          credit: r.credit,
          sourceUrl: r.source_url,
          status: r.status,
          garmentOnly: true,
          remotePath: null,
          addedAt: r.added_at,
        }),
      )
      .filter((g) => g.image.startsWith('https://') && libraryProblem(g) === null);
  },
  syncStatus: async (g) => {
    const sb = supabase();
    if (!sb || !g.remotePath || g.status === 'approved' || g.status === 'rejected') return;
    await sb.from('garments').update({ status: g.status }).eq('id', g.id);
  },
};

export const library: LibraryService = isOnline ? cloudLibrary : phoneLibrary;
