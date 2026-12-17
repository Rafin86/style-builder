import * as Haptics from 'expo-haptics';
import { createVideoPlayer, type VideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, mascotLine, missedYesterday } from '@/logic/game';
import { useFx, type Fx } from '@/state/fx';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

import { Mascot } from './Mascot';

/**
 * Sounds play through the video player that is already in the app, so no new package is needed.
 * Each sound is made once and replayed from the start. If a phone can't play one, the app stays quiet.
 */
const SOUND_FILES = {
  swipe: require('../../assets/sounds/swipe.wav'),
  chime: require('../../assets/sounds/chime.wav'),
  levelup: require('../../assets/sounds/levelup.wav'),
};
type SoundName = keyof typeof SOUND_FILES;
const players: Partial<Record<SoundName, VideoPlayer>> = {};
function playSound(name: SoundName) {
  try {
    let p = players[name];
    if (!p) {
      p = createVideoPlayer(SOUND_FILES[name]);
      p.audioMixingMode = 'mixWithOthers';
      p.loop = false;
      players[name] = p;
    }
    p.currentTime = 0;
    p.play();
  } catch {
    // stay quiet
  }
}

function buzz(f: Fx) {
  if (Platform.OS === 'web') return;
  if (f.goalJustMet || f.levelUp) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (f.action === 'swipe') {
    // Two taps close together, a firm one then a light one, so a swipe feels like a little win.
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 90);
  }
  else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

type Moment = { id: number; line: string; mood: 'cheer' | 'nudge' };

/** Sits over every screen: the buzz, the sound, a floating "+XP", and the mascot for bigger moments. */
export function GameFx() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [moment, setMoment] = useState<Moment | null>(null);
  const [gain, setGain] = useState<{ id: number; xp: number } | null>(null);
  const rise = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const show = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showMoment = (m: Moment) => {
    setMoment(m);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    show.setValue(0);
    Animated.spring(show, { toValue: 1, useNativeDriver: true, friction: 6 }).start();
    hideTimer.current = setTimeout(() => {
      Animated.timing(show, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => setMoment(null));
    }, 3200);
  };

  // A nudge from the mascot when he opens the app after missing a day. Once a day at most.
  useEffect(() => {
    const check = () => {
      const s = useStore.getState();
      const today = dayKey(new Date());
      if (s.setupDone && s.nudgedOn !== today && missedYesterday(s.streak, today)) {
        s.set({ nudgedOn: today });
        showMoment({ id: Date.now(), line: mascotLine({ streak: s.streak, today, xp: s.xp }), mood: 'nudge' });
      }
    };
    if (useStore.persist.hasHydrated()) check();
    return useStore.persist.onFinishHydration(check);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const react = (fx: Fx) => {
    const s = useStore.getState();
    buzz(fx);
    if (s.sounds) playSound(fx.levelUp ? 'levelup' : fx.goalJustMet || fx.action !== 'swipe' ? 'chime' : 'swipe');
    setGain({ id: fx.id, xp: fx.xp });
    rise.setValue(0);
    pop.setValue(0);
    Animated.parallel([
      Animated.timing(rise, { toValue: 1, duration: 850, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
    ]).start();
    const today = dayKey(new Date());
    const ctx = { streak: s.streak, today, xp: s.xp };
    const event = fx.levelUp ? 'level' : fx.goalJustMet ? 'goal' : fx.action === 'outfit' ? 'outfit' : fx.action === 'measure' ? 'measure' : null;
    if (event) showMoment({ id: fx.id, line: mascotLine(ctx, event), mood: 'cheer' });
  };
  // React to each reward as it is pushed.
  useEffect(
    () =>
      useFx.subscribe(({ fx }) => {
        if (!fx) return;
        react(fx);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const gainY = rise.interpolate({ inputRange: [0, 1], outputRange: [10, -48] });
  const gainS = pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const gainO = rise.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });
  const cardY = show.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {gain ? (
        <Animated.View
          key={gain.id}
          style={{ position: 'absolute', top: insets.top + 70, alignSelf: 'center', alignItems: 'center', opacity: gainO, transform: [{ translateY: gainY }, { scale: gainS }] }}>
          <Sparks id={gain.id} colours={t.grad} />
          <View style={{ backgroundColor: t.a1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, elevation: 4, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }}>
            <Text style={{ color: t.a1ink, fontWeight: '800', fontSize: 22 }}>+{gain.xp} XP</Text>
          </View>
        </Animated.View>
      ) : null}
      {moment ? (
        <Animated.View
          key={moment.id}
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: insets.bottom + 74,
            opacity: show,
            transform: [{ translateY: cardY }],
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: t.surface,
            borderRadius: 14,
            padding: 12,
            elevation: 6,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
          }}>
          {moment.mood === 'cheer' ? <Confetti colours={t.grad} /> : null}
          <Mascot size={64} mood={moment.mood} />
          <Text style={{ flex: 1, color: t.ink, fontSize: 15, lineHeight: 21 }}>{moment.line}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** A small burst of palette-coloured pieces behind the mascot. */
function Confetti({ colours }: { colours: string[] }) {
  const bits = useRef(
    Array.from({ length: 16 }, (_, i) => ({
      colour: colours[i % colours.length],
      angle: -Math.PI / 2 + ((i / 15) - 0.5) * Math.PI * 1.4,
      dist: 50 + ((i * 29) % 50),
      v: new Animated.Value(0),
    })),
  ).current;
  useEffect(() => {
    Animated.stagger(
      18,
      bits.map((b) => Animated.timing(b.v, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true })),
    ).start();
  }, [bits]);
  return (
    <View style={{ position: 'absolute', left: 44, top: 40 }}>
      {bits.map((b, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: 7,
            height: 11,
            borderRadius: 2,
            backgroundColor: b.colour,
            opacity: b.v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateX: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(b.angle) * b.dist] }) },
              { translateY: b.v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(b.angle) * b.dist] }) },
              { rotate: b.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * 220}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Eight small sparks that fly out from the +XP badge. */
function Sparks({ id, colours }: { id: number; colours: string[] }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [id, v]);
  return (
    <View style={{ position: 'absolute', top: 20, left: '50%' }}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              width: 7,
              height: 7,
              borderRadius: 4,
              backgroundColor: colours[i % colours.length],
              opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * 62] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * 34] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
