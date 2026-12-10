import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';

import { type Garment, creditLine, photoFor } from '@/logic/library';
import { STARTER_IMAGES } from '@/components/starterImages';
import { STARTER } from '@/logic/starter';
import { library } from '@/services/library';
import { useStyle } from '@/state/store';
import { radius, usePalette } from '@/state/theme';

let sharedCache: Garment[] | null = null;
let sharedLoading: Promise<Garment[]> | null = null;

/** Where to load a garment photo from: a bundled starter photo, or a file or web address. */
export function garmentSource(g: Garment) {
  const bundled = g.image.startsWith('starter:') ? STARTER_IMAGES[g.image.slice(8)] : undefined;
  return bundled ?? { uri: g.image };
}

/** Approved photos from the shared library (none until Supabase is connected), then the bundled starter set. */
export function useSharedLibrary(): Garment[] {
  const [shared, setShared] = useState<Garment[]>(sharedCache ?? STARTER);
  useEffect(() => {
    if (sharedCache) return;
    sharedLoading ??= library.listShared().catch(() => []);
    let live = true;
    sharedLoading.then((g) => {
      sharedCache = [...g, ...STARTER];
      if (live) setShared(sharedCache);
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
    return <Image source={garmentSource(garment)} style={{ width: size, height: size, borderRadius: radius.sm, backgroundColor: p.surfaceRaised }} accessibilityLabel={garment.name} />;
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
