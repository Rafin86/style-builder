import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Breathe, OutfitFlat } from '@/components/Juice';
import { StreakCard } from '@/components/StreakCard';
import { Thumb } from '@/components/Thumb';
import { GradientHeart, Label, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { dayKey, goalMet } from '@/logic/game';
import { hex, lessonFor } from '@/logic/lessons';
import { outfitUnlocked } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

export default function Home() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const sessionsDone = useStore((s) => s.sessionsDone);
  const picks = useStore((s) => s.picks);
  const streak = useStore((s) => s.streak);
  const done = goalMet(streak, dayKey(new Date()));
  const lesson = lessonFor(sessionsDone, picks);
  const set = useStore((s) => s.set);
  // The big tile's outfit steps through the lesson's looks, so the colours keep flowing while he decides.
  const [shown, setShown] = useState(0);
  const [tileH, setTileH] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setShown((n) => n + 1), 2200);
    return () => clearInterval(id);
  }, []);
  const look = lesson.demo[shown % lesson.demo.length].look;
  const unlocked = outfitUnlocked(owned);
  // The wardrobe row shows five whole tiles across the card width; the rest scroll in, one tile at a time.
  const [rowWidth, setRowWidth] = useState(0);
  const GAP = 10;
  const ACROSS = 5;
  const tile = rowWidth ? Math.floor((rowWidth - GAP * (ACROSS - 1)) / ACROSS) : 64;
  const small = { flex: 1, backgroundColor: t.surface, borderRadius: 3, paddingVertical: 12, paddingHorizontal: 14, borderLeftWidth: 3, gap: 2 };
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
        <Breathe on={!done} style={{ flex: 2 }}>
        <Tap
          onPress={() => go.push('/session')}
          accessibilityLabel={done ? 'Try the next lesson early' : "Start today's session"}
          style={[big, { borderLeftWidth: 3, borderLeftColor: t.a1, alignItems: 'center' }]}>
          <View style={{ flex: 1, minHeight: 120, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => setTileH(e.nativeEvent.layout.height)}>
            {tileH > 0 ? <OutfitFlat colours={{ top: hex(look.top)!, bottom: hex(look.bottom)!, shoes: hex(look.shoes), belt: hex(look.belt) }} height={Math.min(tileH, 220)} /> : null}
          </View>
          <Text style={{ color: t.mute, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            Day {lesson.day} · {lesson.title}
          </Text>
          <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink, textAlign: 'center' }}>
            {done ? 'Today is done' : "Start today's session"}
          </Text>
          <Text style={{ color: t.mute, fontSize: 12 }}>{done ? 'Tap to try the next lesson early (test)' : 'About 2 minutes'}</Text>
        </Tap>
        </Breathe>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tap
            onPress={() => {
              set({ bubbleSeen: true });
              go.navigate('/shop');
            }}
            style={[small, { borderLeftColor: t.a2 }]}>
            <Text style={{ fontFamily: SERIF, fontSize: 17, color: t.ink }}>Browse</Text>
          </Tap>
          <Tap disabled={!unlocked} onPress={() => go.push('/build')} style={[small, { borderLeftColor: unlocked ? t.a3 : 'transparent' }]}>
            <Text style={{ fontFamily: SERIF, fontSize: 17, color: t.ink, opacity: unlocked ? 1 : 0.42 }}>Build an outfit</Text>
            {!unlocked ? <Text style={{ fontSize: 10, color: t.mute }}>Needs a top, bottom and shoes</Text> : null}
          </Tap>
        </View>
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
