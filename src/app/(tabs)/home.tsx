import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Animated, Image, Platform, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import { CoachIcon } from '@/components/Coach';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Padlock } from '@/components/Padlock';
import { PIECE_IMAGE, photoBg } from '@/components/images';
import { Ring } from '@/components/ItemRing';
import { SentenceBreak } from '@/components/SentenceBreak';
import { Breathe, HeartButton } from '@/components/Juice';
import { PaletteSvg } from '@/components/PaletteSvg';
import { StreakCard, TopStats } from '@/components/StreakCard';
import { Label, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { dayKey, goalMet, lessonLevel } from '@/logic/game';
import { LEVEL_NAME, lessonFor } from '@/logic/lessons';
import type { Category } from '@/logic/types';
import { outfitUnlocked } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

export default function Home() {
  const { width: screenW } = useWindowDimensions();
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const sessionsDone = useStore((s) => s.sessionsDone);
  const picks = useStore((s) => s.picks);
  const streak = useStore((s) => s.streak);
  const done = goalMet(streak, dayKey(new Date()));
  const lessonStep = useStore((s) => s.lessonStep);
  const xp = useStore((s) => s.xp);
  const lesson = lessonFor(lessonStep, picks, lessonLevel(xp), sessionsDone);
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
                <Text style={{ color: t.a1, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 }}>{lesson.review ? 'REVIEW · ' : ''}{LEVEL_NAME[lesson.level].toUpperCase()} · LESSON {lesson.n}</Text>
                <Text numberOfLines={1} style={{ fontFamily: SERIF, fontSize: 22, color: t.ink }}>
                  {lesson.title}
                </Text>
              </View>
            </View>
            {/* The coach's first line, as a chat bubble, so the tile reads as a lesson and not a game. */}
            <View style={{ backgroundColor: t.bg, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 14, alignSelf: 'center', maxWidth: '100%' }}>
              <SentenceBreak text={lesson.takeaway} numberOfLines={2} style={{ color: t.ink, fontSize: 14, textAlign: 'center' }} />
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
          {unlocked ? (
            <Tap onPress={() => go.push('/build')} style={[small, { borderLeftColor: t.a3 }]}>
              <View style={{ flex: 1, minHeight: 50, alignSelf: 'stretch', alignItems: 'center' }}>
                <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1 }}>
                  <PaletteSvg name="outfit" background={t.surface} />
                </View>
              </View>
              <Text style={{ fontFamily: SERIF, fontSize: 18, color: t.ink }}>Build an outfit</Text>
            </Tap>
          ) : (
            <LockedBuild owned={owned} style={[small, { borderLeftColor: 'transparent', alignItems: 'flex-start' }]} />
          )}
        </View>
        <View style={{ gap: 2, paddingBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Label>Level one wardrobe</Label>
            {/* The wardrobe check (Daniel, Dec 30): Keep, Alter or Replace each piece he owns. */}
            <Text onPress={() => go.push('/wardrobe-check')} style={{ color: t.a1, fontSize: 14, fontWeight: '700' }}>
              Check your wardrobe ›
            </Text>
          </View>
          {/* The ring stops at the page's margins, in line with the cards above (Daniel, Dec 19): anything past them is
              cut off, with a short fade into the page just inside each edge. The dimmed cards further back stay. */}
          <View style={{ overflow: 'hidden' }}>
            <Ring
              count={LEVEL_ONE.length}
              width={82}
              height={RING_H}
              stretch={1.3}
              solid
              slots={18}
              radius={225}
              fadeAt={(screenW - 40) / 2}
              label={(i) => LEVEL_ONE[i]?.name}
              onPick={(i) => router.push({ pathname: '/piece/[id]', params: { id: LEVEL_ONE[i].id } })}
              cardStyle={(i) => {
                const o = owned[LEVEL_ONE[i].id];
                // Every photo at full strength (Daniel). Owned: thin accent border. Not added yet: no border.
                return {
                  backgroundColor: o && o !== 'yes' ? '#000' : photoBg(LEVEL_ONE[i].id),
                  borderWidth: 2,
                  borderColor: o ? t.a1 : 'transparent',
                  overflow: 'hidden',
                };
              }}
              renderCard={(i) => {
                const id = LEVEL_ONE[i].id;
                const o = owned[id];
                const photo = o && o !== 'yes';
                // Real items here (drawings are for the game only): his own photo when he added one, otherwise the example photo.
                return <Image source={photo ? { uri: o } : PIECE_IMAGE[id]} style={{ width: '100%', height: '100%' }} resizeMode={photo ? 'cover' : 'contain'} />;
              }}
            />
            <EdgeFade side="left" colour={t.bg} height={RING_H + 26} />
            <EdgeFade side="right" colour={t.bg} height={RING_H + 26} />
          </View>
        </View>
      </View>
    </Screen>
  );
}

const RING_H = 108;

/** A short fade from the page colour to clear, laid over one edge of the wardrobe ring. */
function EdgeFade({ side, colour, height }: { side: 'left' | 'right'; colour: string; height: number }) {
  const id = `edge-${side}`;
  return (
    <Svg pointerEvents="none" width={22} height={height} style={{ position: 'absolute', top: 0, [side]: 0 }}>
      <Defs>
        <LinearGradient id={id} x1={side === 'left' ? '0' : '1'} y1="0" x2={side === 'left' ? '1' : '0'} y2="0">
          <Stop offset="0" stopColor={colour} stopOpacity={1} />
          <Stop offset="1" stopColor={colour} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={22} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

const NEEDED: { cat: Category; label: string }[] = [
  { cat: 'top', label: 'Top' },
  { cat: 'bottom', label: 'Bottom' },
  { cat: 'shoes', label: 'Shoes' },
];

/**
 * Build an outfit while it's locked: a padlock, what unlocks it, and a checklist of top, bottom and shoes
 * with the ones he has ticked. A tap shakes it, buzzes, and opens the first missing piece so he can add it.
 */
function LockedBuild({ owned, style }: { owned: Record<string, string>; style: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const shake = useRef(new Animated.Value(0)).current;
  const [nudge, setNudge] = useState(false);
  const have = (c: Category) => LEVEL_ONE.some((p) => p.category === c && owned[p.id]);
  const press = () => {
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0.6, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
    // Locked means locked: a tap only shakes it and points at what's missing. Pieces are added from the wardrobe ring.
    setNudge(true);
  };
  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
      <Tap onPress={press} accessibilityLabel="Build an outfit is locked. Add a top, bottom and shoes to unlock outfits." style={[style, { flex: 1, overflow: 'hidden' }]}>
        {/* The same outfit art as the open card, greyed while locked. It takes whatever room the text leaves, so everything fits inside the card. */}
        <View style={{ flex: 1, minHeight: 0, alignSelf: 'stretch', alignItems: 'center' }}>
          <View style={{ height: '100%', maxWidth: '100%', aspectRatio: 1, opacity: 0.7 }}>
            <PaletteSvg name="outfit" muted background={t.surface} />
          </View>
        </View>
        <Text style={{ fontFamily: SERIF, fontSize: 17, color: t.ink, opacity: 0.7 }}>Build an outfit</Text>
        {/* The checklist says what unlocks it; after a tap, one line points at the wardrobe below. */}
        {nudge ? (
          <Text numberOfLines={2} style={{ fontSize: 11, lineHeight: 14, color: t.a1, fontWeight: '700' }}>
            Still locked. Add pieces from your wardrobe below.
          </Text>
        ) : null}
        {/* The checklist with the padlock right beside it, in one row, so the lock reads as belonging to the list (Daniel). */}
        <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', gap: 18 }}>
          <View style={{ gap: 1 }}>
            {NEEDED.map((n) => {
              const ok = have(n.cat);
              return (
                <View key={n.cat} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View
                    style={{
                      width: 13,
                      height: 13,
                      borderRadius: 7,
                      backgroundColor: ok ? t.a1 : 'transparent',
                      borderWidth: 1.5,
                      borderColor: ok ? t.a1 : t.mute,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    {ok ? <Text style={{ color: t.a1ink, fontSize: 8, fontWeight: '800' }}>✓</Text> : null}
                  </View>
                  <Text style={{ fontSize: 12, color: ok ? t.ink : t.mute }}>{n.label}</Text>
                </View>
              );
            })}
          </View>
          {/* About as tall as the three checklist rows, centred in the space beside them (Daniel, Dec 19: bigger lock). */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Padlock colour={t.mute} size={42} />
          </View>
        </View>
      </Tap>
    </Animated.View>
  );
}

/** A small padlock, drawn so it matches the app's line icons. */
