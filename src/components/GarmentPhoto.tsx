import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';

import { type Garment, creditLine, photoFor } from '@/logic/library';
import { library } from '@/services/library';
import { useStyle } from '@/state/store';
import { radius, usePalette } from '@/state/theme';

let sharedCache: Garment[] | null = null;
let sharedLoading: Promise<Garment[]> | null = null;

/** Approved photos from the shared library, loaded once per app run (none until Supabase is connected). */
export function useSharedLibrary(): Garment[] {
  const [shared, setShared] = useState<Garment[]>(sharedCache ?? []);
  useEffect(() => {
    if (sharedCache) return;
    sharedLoading ??= library.listShared().catch(() => []);
    let live = true;
    sharedLoading.then((g) => {
      sharedCache = g;
      if (live) setShared(g);
    });
    return () => {
      live = false;
    };
  }, []);
  return shared;
}

/** The photo for a level one staple: his own if he has one, else an approved shared one, else null. */
export function useStaplePhoto(itemId: string): Garment | null {
  const mine = useStyle((s) => s.garments);
  const shared = useSharedLibrary();
  return photoFor(itemId, mine, shared);
}

/** A real garment photo, or a plain colour tile while there is none yet. */
export function GarmentThumb({ garment, colour, size = 56, dashed }: { garment: Garment | null; colour?: string; size?: number; dashed?: boolean }) {
  const p = usePalette();
  if (garment) {
    return <Image source={{ uri: garment.image }} style={{ width: size, height: size, borderRadius: radius.sm, backgroundColor: p.surfaceRaised }} accessibilityLabel={garment.name} />;
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.sm,
        backgroundColor: dashed ? 'transparent' : colour ?? p.surfaceRaised,
        borderWidth: dashed ? 1.5 : 1,
        borderStyle: dashed ? 'dashed' : 'solid',
        borderColor: p.textMuted,
      }}
    />
  );
}

/** The credit a licence asks for, under a photo. Nothing for his own photos. */
export function PhotoCredit({ garment }: { garment: Garment | null }) {
  const p = usePalette();
  const line = garment ? creditLine(garment) : null;
  return line ? <Text style={{ color: p.textMuted, fontSize: 11 }}>{line}</Text> : null;
}
