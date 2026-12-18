import { useState } from 'react';
import { Image, Linking, ScrollView, Text, View } from 'react-native';

import { PIECE_IMAGE } from '@/components/images';
import { SwipeGame } from '@/components/SwipeGame';
import { Tap } from '@/components/Tap';
import { Screen } from '@/components/ui';
import { SHOP } from '@/logic/catalog';
import { forYouPicks } from '@/logic/logic';
import { useStore, samplePalette } from '@/state/store';
import { useTheme } from '@/state/theme';

/**
 * Where recommendations live (Daniel, Dec 18): a For you row at the top of Browse. Each pick is meant to be ready to
 * buy, chosen from what the app knows (the pieces he's missing, within the most he'd pay for each, dearest first,
 * then his palette; sizing once measuring is in). The catalogue is still example items, so Buy explains that until real store links arrive.
 */
function ForYou() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const topPrices = useStore((s) => s.topPrices);
  const palette = useStore((s) => s.palette) ?? samplePalette;
  const picks = forYouPicks(SHOP, owned, topPrices, palette.colours);
  const [note, setNote] = useState<string | null>(null);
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
        {picks.map((p) => (
          <View key={p.id} style={{ width: 112, backgroundColor: t.surface, borderRadius: 6, overflow: 'hidden' }}>
            <Image source={PIECE_IMAGE[p.pieceId]} style={{ width: 112, height: 64 }} resizeMode="cover" />
            <View style={{ padding: 6, gap: 4 }}>
              <Text numberOfLines={1} style={{ color: t.ink, fontSize: 12 }}>
                {p.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: t.ink, fontSize: 12, fontWeight: '700' }}>${p.price}</Text>
                <Tap
                  onPress={() => {
                    if (p.url) void Linking.openURL(p.url);
                    else setNote('These are example items for now. Buy opens the store once real products are in.');
                  }}
                  accessibilityLabel={`Buy ${p.name}`}
                  style={{ backgroundColor: t.a1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
                  <Text style={{ color: t.a1ink, fontSize: 12, fontWeight: '800' }}>Buy</Text>
                </Tap>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
      {note ? <Text style={{ color: t.mute, fontSize: 12, paddingHorizontal: 20 }}>{note}</Text> : null}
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
