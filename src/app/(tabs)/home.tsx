import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { PaletteSvg } from '@/components/PaletteSvg';
import { StreakCard } from '@/components/StreakCard';
import { Thumb } from '@/components/Thumb';
import { Bubble, GradientHeart, Label, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { outfitUnlocked } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

export default function Home() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const bubbleSeen = useStore((s) => s.bubbleSeen);
  const set = useStore((s) => s.set);
  const unlocked = outfitUnlocked(owned);
  // The wardrobe row shows five whole tiles across the card width; the rest scroll in, one tile at a time.
  const [rowWidth, setRowWidth] = useState(0);
  const GAP = 10;
  const ACROSS = 5;
  const tile = rowWidth ? Math.floor((rowWidth - GAP * (ACROSS - 1)) / ACROSS) : 64;
  const big = { flex: 1, backgroundColor: t.surface, borderRadius: 3, padding: 16, justifyContent: 'flex-end' as const, gap: 4, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } };
  return (
    <Screen edges={['top']}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12, gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Home</Text>
          <Tap onPress={() => go.push('/lists')} accessibilityLabel="Wish list and saved list" hitSlop={12}>
            <GradientHeart size={26} />
          </Tap>
        </View>
        <StreakCard />
        <Tap
          onPress={() => {
            set({ bubbleSeen: true });
            go.navigate('/shop');
          }}
          style={[big, { borderLeftWidth: 3, borderLeftColor: t.a1, zIndex: 2 }]}>
          <View style={{ flex: 1, minHeight: 60, alignItems: 'center' }}>
            <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1 }}>
              <PaletteSvg name="shop" background={t.surface} />
            </View>
          </View>
          <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink }}>Browse</Text>
          {!bubbleSeen ? (
            <View style={{ position: 'absolute', right: 10, bottom: -54 }}>
              <Bubble text="Let's play a game to learn your style" tail="up" />
            </View>
          ) : null}
        </Tap>
        <Tap disabled={!unlocked} onPress={() => go.push('/build')} style={[big, { borderLeftWidth: 3, borderLeftColor: unlocked ? t.a2 : 'transparent' }]}>
          <View style={{ flex: 1, minHeight: 60, alignItems: 'center', opacity: unlocked ? 1 : 0.5 }}>
            <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1 }}>
              <PaletteSvg name="outfit" muted={!unlocked} background={t.surface} />
            </View>
          </View>
          <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink, opacity: unlocked ? 1 : 0.42 }}>Build an outfit</Text>
          {!unlocked ? <Text style={{ fontSize: 11, color: t.mute, opacity: 0.8 }}>Unlocks once you own a top, a bottom and shoes</Text> : null}
        </Tap>
        <View style={{ gap: 8, paddingBottom: 12 }}>
          <Label>Level one wardrobe</Label>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
            snapToInterval={tile + GAP}
            decelerationRate="fast"
            contentContainerStyle={{ gap: GAP }}>
            {LEVEL_ONE.map((p) => (
              <Thumb key={p.id} pieceId={p.id} size={tile} showName={false} onPress={() => router.push({ pathname: '/piece/[id]', params: { id: p.id } })} />
            ))}
          </ScrollView>
        </View>
      </View>
    </Screen>
  );
}
