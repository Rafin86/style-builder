import { router } from 'expo-router';
import { Image, Text, View } from 'react-native';

import { CoachIcon } from '@/components/Coach';
import { PIECE_IMAGE, photoBg } from '@/components/images';
import { Ring } from '@/components/ItemRing';
import { Breathe, HeartButton } from '@/components/Juice';
import { PaletteSvg } from '@/components/PaletteSvg';
import { StreakCard, TopStats } from '@/components/StreakCard';
import { Label, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { dayKey, goalMet } from '@/logic/game';
import { lessonFor } from '@/logic/lessons';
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
  const unlocked = outfitUnlocked(owned);
  const small = { flex: 1, backgroundColor: t.surface, borderRadius: 3, padding: 10, borderLeftWidth: 3, gap: 4, alignItems: 'center' as const };
  const big = { flex: 1, backgroundColor: t.surface, borderRadius: 3, padding: 16, justifyContent: 'flex-end' as const, gap: 4, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } };
  return (
    <Screen edges={['top']}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12, gap: 14 }}>
        {/* No page title: the tab bar already says where he is. The top strip holds his streak and level, the heart keeps its corner. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: -4 }}>
          <TopStats />
          <HeartButton onPress={() => go.push('/lists')} />
        </View>
        <StreakCard />
        <Breathe on={!done} style={{ flex: 1.3 }}>
          <Tap
            onPress={() => go.push('/session')}
            accessibilityLabel={done ? 'Try the next lesson early' : "Start today's style coaching lesson"}
            style={[big, { borderLeftWidth: 3, borderLeftColor: t.a1, justifyContent: 'space-between' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <CoachIcon size={40} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.a1, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 }}>STYLE COACHING · LESSON {lesson.day}</Text>
                <Text numberOfLines={1} style={{ fontFamily: SERIF, fontSize: 22, color: t.ink }}>
                  {lesson.title}
                </Text>
              </View>
            </View>
            {/* The coach's first line, as a chat bubble, so the tile reads as a lesson and not a game. */}
            <View style={{ backgroundColor: t.bg, borderRadius: 14, borderTopLeftRadius: 4, paddingVertical: 8, paddingHorizontal: 12, marginLeft: 50 }}>
              <Text numberOfLines={2} style={{ color: t.ink, fontSize: 14 }}>
                {lesson.takeaway}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: SERIF, fontSize: 20, color: t.ink }}>{done ? 'Today is done' : "Start today's lesson"}</Text>
              <Text style={{ color: t.mute, fontSize: 12 }}>{done ? 'Tap to try the next early (test)' : 'About 2 minutes'}</Text>
            </View>
          </Tap>
        </Breathe>
        <View style={{ flex: 1, flexDirection: 'row', gap: 10 }}>
          <Tap
            onPress={() => {
              set({ bubbleSeen: true });
              go.navigate('/shop');
            }}
            style={[small, { borderLeftColor: t.a2 }]}>
            <View style={{ flex: 1, minHeight: 50, alignSelf: 'stretch', alignItems: 'center' }}>
              <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1 }}>
                <PaletteSvg name="shop" background={t.surface} />
              </View>
            </View>
            <Text style={{ fontFamily: SERIF, fontSize: 18, color: t.ink }}>Browse</Text>
          </Tap>
          <Tap disabled={!unlocked} onPress={() => go.push('/build')} style={[small, { borderLeftColor: unlocked ? t.a3 : 'transparent' }]}>
            <View style={{ flex: 1, minHeight: 50, alignSelf: 'stretch', alignItems: 'center', opacity: unlocked ? 1 : 0.5 }}>
              <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1 }}>
                <PaletteSvg name="outfit" muted={!unlocked} background={t.surface} />
              </View>
            </View>
            <Text style={{ fontFamily: SERIF, fontSize: 18, color: t.ink, opacity: unlocked ? 1 : 0.42 }}>Build an outfit</Text>
            {!unlocked ? <Text style={{ fontSize: 10, color: t.mute }}>Needs a top, bottom and shoes</Text> : null}
          </Tap>
        </View>
        <View style={{ gap: 2, paddingBottom: 8 }}>
          <Label>Level one wardrobe</Label>
          <Ring
            count={LEVEL_ONE.length}
            width={64}
            height={84}
            label={(i) => LEVEL_ONE[i]?.name}
            onPick={(i) => router.push({ pathname: '/piece/[id]', params: { id: LEVEL_ONE[i].id } })}
            cardStyle={(i) => {
              const o = owned[LEVEL_ONE[i].id];
              return {
                backgroundColor: o && o !== 'yes' ? '#000' : photoBg(LEVEL_ONE[i].id),
                borderWidth: 2,
                borderStyle: o ? 'solid' : 'dashed',
                borderColor: o ? t.a1 : t.mute,
                overflow: 'hidden',
              };
            }}
            renderCard={(i) => {
              const id = LEVEL_ONE[i].id;
              const o = owned[id];
              const photo = o && o !== 'yes';
              return <Image source={photo ? { uri: o } : PIECE_IMAGE[id]} style={{ flex: 1, opacity: o ? 1 : 0.75 }} resizeMode={photo ? 'cover' : 'contain'} />;
            }}
          />
        </View>
      </View>
    </Screen>
  );
}
