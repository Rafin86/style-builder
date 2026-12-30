import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { PIECE_IMAGE, photoBg } from '@/components/images';
import { ItemView } from '@/components/ItemView';
import { SwipeGame } from '@/components/SwipeGame';
import { Tap } from '@/components/Tap';
import { Screen } from '@/components/ui';
import { SHOP } from '@/logic/catalog';
import { forYouPicks, keptOwned } from '@/logic/logic';
import { useStore, samplePalette } from '@/state/store';
import { useTheme } from '@/state/theme';

/**
 * Where recommendations live (Daniel, Dec 18): a For you row at the top of Browse. Each pick is meant to be ready to
 * buy, chosen from what the app knows (the pieces he's missing, within the most he'd pay for each, dearest first,
 * then his palette; sizing once measuring is in). The catalogue is still example items, so Buy explains that until real store links arrive.
 * A tap on a card grows it to fill the screen; swipe there through the other picks (Daniel, Dec 18).
 */
function ForYou() {
  const t = useTheme();
  // Pieces he marked Replace in the wardrobe check come back as picks (Daniel, Dec 30).
  const owned = keptOwned(useStore((s) => s.owned), useStore((s) => s.fitCheck));
  const topPrices = useStore((s) => s.topPrices);
  const palette = useStore((s) => s.palette) ?? samplePalette;
  const picks = forYouPicks(SHOP, owned, topPrices, palette.colours);
  const [open, setOpen] = useState<number | null>(null);
  if (!picks.length) return null;
  return (
    <View style={{ marginBottom: 8, gap: 6 }}>
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 }}>FOR YOU</Text>
        <Text style={{ color: t.mute, fontSize: 12, flexShrink: 1 }} numberOfLines={1}>
          Ready to buy, within your budget
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {picks.map((p, i) => (
          <Tap key={p.id} onPress={() => setOpen(i)} accessibilityLabel={`${p.name}, $${p.price}`} style={{ width: 112, backgroundColor: t.surface, borderRadius: 6, overflow: 'hidden' }}>
            <View style={{ width: 112, height: 64, backgroundColor: photoBg(p.pieceId) }}>
              <Image source={PIECE_IMAGE[p.pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
            </View>
            <View style={{ padding: 6, gap: 2 }}>
              <Text numberOfLines={1} style={{ color: t.ink, fontSize: 12 }}>
                {p.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: t.ink, fontSize: 12, fontWeight: '700' }}>${p.price}</Text>
                <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800' }}>View ›</Text>
              </View>
            </View>
          </Tap>
        ))}
      </ScrollView>
      {open !== null ? <ItemView items={picks} start={open} title="FOR YOU" back="Browse" onClose={() => setOpen(null)} /> : null}
    </View>
  );
}

export default function Shop() {
  return (
    <Screen edges={['top']} style={{ paddingTop: 14 }}>
      <ForYou />
      <SwipeGame />
    </Screen>
  );
}
