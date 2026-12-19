import * as Haptics from 'expo-haptics';
import { createVideoPlayer, type VideoPlayer } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, iqMilestoneCrossed, mascotLine, missedYesterday, streakMilestone } from '@/logic/game';
import { levelWardrobes } from '@/logic/logic';
import { useFx, type Fx } from '@/state/fx';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

import { MomentIcon } from './Juice';

/**
 * Sounds play through the video player that is already in the app, so no new package is needed.
 * Each sound is made once and replayed from the start. If a phone can't play one, the app stays quiet.
 * chime-points and chime-levelup are Bizz's sounds; until his files land they are copies of the earlier chimes.
 */
const SOUND_FILES = {
  swipe: require('../../assets/sounds/swipe.wav'),
  points: require('../../assets/sounds/chime-points.wav'),
  levelup: require('../../assets/sounds/chime-levelup.wav'),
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

function soundFor(f: Fx): SoundName {
  if (f.levelUp || f.bonus) return 'levelup';
  if (f.action === 'swipe' && !f.goalJustMet) return 'swipe';
  return 'points';
}

function buzz(f: Fx) {
  if (Platform.OS === 'web') return;
  if (f.bonus) {
    // A bonus gets the strongest buzz: a success pattern, then a heavy thump.
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 160);
  } else if (f.goalJustMet || f.levelUp) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (f.action === 'swipe') {
    // Two taps close together, a firm one then a light one, so a swipe feels like a little win.
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 90);
  } else void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/** A bigger moment: a line in a card that springs up, with a popping icon and, for the big ones, confetti. */
type Moment = { id: number; line: string; icon: 'flame' | 'star'; confetti: boolean };

/** Where the Style IQ badge sits: the top right corner, under the status bar. */
const BADGE_W = 104;
const BADGE_H = 34;
const BADGE_RIGHT = 12;

/** Sits over every screen: the buzz, the sound, the points flying into the Style IQ badge, and a pop-up card for bigger moments. */
export function GameFx() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [moment, setMoment] = useState<Moment | null>(null);
  const [gain, setGain] = useState<{ id: number; xp: number; bonus: number } | null>(null);
  const [iq, setIq] = useState<number | null>(null);
  const pop = useRef(new Animated.Value(0)).current;
  const fly = useRef(new Animated.Value(0)).current;
  const badge = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const count = useRef(new Animated.Value(0)).current;
  const show = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const badgeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showMoment = (m: Moment) => {
    setMoment(m);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    show.setValue(0);
    Animated.spring(show, { toValue: 1, useNativeDriver: true, friction: 5, tension: 120 }).start();
    hideTimer.current = setTimeout(() => {
      Animated.timing(show, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => setMoment(null));
    }, 3200);
  };

  // The badge counts up as the points land.
  useEffect(() => {
    const id = count.addListener(({ value }) => setIq(Math.round(value)));
    return () => count.removeListener(id);
  }, [count]);

  // A nudge when he opens the app after missing a day. Once a day at most.
  useEffect(() => {
    const check = () => {
      const s = useStore.getState();
      const today = dayKey(new Date());
      if (s.setupDone && s.nudgedOn !== today && missedYesterday(s.streak, today)) {
        s.set({ nudgedOn: today });
        // A warm welcome back rather than a telling-off, saying how to pick it up again.
        showMoment({
          id: Date.now(),
          line: mascotLine({ streak: s.streak, today, xp: s.xp }, 'comeback'),
          icon: 'flame',
          confetti: false,
        });
      }
    };
    if (useStore.persist.hasHydrated()) check();
    return useStore.persist.onFinishHydration(check);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const react = (fx: Fx) => {
    const s = useStore.getState();
    buzz(fx);
    if (s.sounds) playSound(soundFor(fx));

    // The points pop in at the top, then fly into the Style IQ badge, which counts up and pulses.
    // Actions worth no Style IQ (the session, the warm-up) show no points.
    if (fx.xp !== 0) {
    setGain({ id: fx.id, xp: fx.xp, bonus: fx.bonus });
    if (badgeTimer.current) clearTimeout(badgeTimer.current);
    pop.setValue(0);
    fly.setValue(0);
    count.stopAnimation();
    count.setValue(fx.before);
    setIq(fx.before);
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
      Animated.timing(badge, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    Animated.sequence([
      // Short waits, so the points reach the badge while the swipe still feels fresh.
      Animated.delay(fx.bonus ? 380 : 120),
      Animated.timing(fly, { toValue: 1, duration: 380, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (!finished) return;
      pulse.setValue(1.35);
      // A light tap as the points land, so the bump is felt as well as seen.
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Animated.spring(pulse, { toValue: 1, friction: 3, tension: 180, useNativeDriver: true }).start();
      Animated.timing(count, { toValue: fx.total, duration: 360, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
      badgeTimer.current = setTimeout(() => {
        Animated.timing(badge, { toValue: 0, duration: 260, useNativeDriver: true }).start();
      }, 1300);
    });
    }

    const today = dayKey(new Date());
    const ctx = { streak: s.streak, today, xp: s.xp, wardrobes: levelWardrobes(s.owned) };
    const event = fx.levelUp
      ? 'level'
      : fx.lessonsOpen
        ? 'lessons'
        : fx.freezeUsed
        ? 'saved'
        : fx.freezeEarned
          ? 'freeze'
          : fx.goalJustMet
            ? 'goal'
            : fx.action === 'outfit'
              ? 'outfit'
              : fx.action === 'measure'
                ? 'measure'
                : fx.bonus
                  ? 'bonus'
                  : null;
    // The session's finish screen does its own cheer, so only the points fly for it.
    if (fx.action === 'session') return;
    // Milestones: a streak that just reached 3, 7, 14 or 30 days, or Style IQ passing a round mark.
    const mark = iqMilestoneCrossed(fx.before, fx.total);
    const big = fx.levelUp ? null : streakMilestone(s.streak, today, fx.goalJustMet) ? 'streakMilestone' : mark ? 'iqMilestone' : null;
    if (big) {
      showMoment({ id: fx.id, line: mascotLine({ ...ctx, mark: mark ?? undefined }, big), icon: big === 'streakMilestone' ? 'flame' : 'star', confetti: true });
      return;
    }
    if (!event) return;
    const cheer = event === 'level' || event === 'lessons' || event === 'goal' || event === 'bonus';
    const flame = event === 'goal' || event === 'freeze' || event === 'saved';
    showMoment({ id: fx.id, line: mascotLine(ctx, event), icon: flame ? 'flame' : 'star', confetti: cheer });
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

  // From the middle of the screen to the middle of the badge.
  const startY = insets.top + 70;
  const dx = width - BADGE_RIGHT - BADGE_W / 2 - width / 2;
  const dy = insets.top + 8 + BADGE_H / 2 - (startY + 20);
  const gainX = fly.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });
  const gainY = fly.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });
  const gainS = Animated.multiply(
    pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
    fly.interpolate({ inputRange: [0, 1], outputRange: [1, 0.3] }),
  );
  const gainO = fly.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] });
  const cardY = show.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
  const big = !!gain?.bonus;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {iq !== null ? (
        <Animated.View
          style={{
            position: 'absolute',
            top: insets.top + 8,
            right: BADGE_RIGHT,
            width: BADGE_W,
            height: BADGE_H,
            borderRadius: BADGE_H / 2,
            backgroundColor: t.surface,
            borderWidth: 2,
            borderColor: t.a1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: badge,
            transform: [{ scale: pulse }],
            elevation: 4,
            shadowColor: '#000',
            shadowOpacity: 0.15,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 2 },
          }}>
          <Text style={{ fontSize: 9, fontWeight: '700', letterSpacing: 0.8, color: t.mute }}>STYLE IQ</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: t.ink }}>{iq}</Text>
        </Animated.View>
      ) : null}
      {gain ? (
        <Animated.View
          key={gain.id}
          style={{
            position: 'absolute',
            top: startY,
            alignSelf: 'center',
            alignItems: 'center',
            opacity: gainO,
            transform: [{ translateX: gainX }, { translateY: gainY }, { scale: gainS }],
          }}>
          {big ? <Confetti colours={t.grad} count={28} reach={1.8} style={{ left: '50%', top: 22 }} /> : <Sparks id={gain.id} colours={t.grad} />}
          {big ? <Text style={{ color: t.a1, fontWeight: '900', fontSize: 13, letterSpacing: 2, marginBottom: 2 }}>BONUS</Text> : null}
          <View
            style={{
              backgroundColor: t.a1,
              borderRadius: 20,
              paddingHorizontal: big ? 20 : 16,
              paddingVertical: big ? 8 : 6,
              elevation: 4,
              shadowColor: '#000',
              shadowOpacity: 0.18,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 2 },
            }}>
            <Text style={{ color: t.a1ink, fontWeight: '800', fontSize: big ? 28 : 22 }}>{`${gain.xp < 0 ? '\u2212' : '+'}${Math.abs(gain.xp)} IQ`}</Text>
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
            transform: [{ translateY: cardY }, { scale: show.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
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
          {moment.confetti ? <Confetti colours={t.grad} /> : null}
          <MomentIcon kind={moment.icon} colour={t.a1} ink={t.a1ink} />
          <Text style={{ flex: 1, color: t.ink, fontSize: 15, lineHeight: 21 }}>{moment.line}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** A burst of palette-coloured pieces. The bonus uses a bigger one around the points. */
export function Confetti({
  colours,
  count = 16,
  reach = 1,
  style = { left: 44, top: 40 },
}: {
  colours: string[];
  count?: number;
  reach?: number;
  style?: object;
}) {
  const bits = useRef(
    Array.from({ length: count }, (_, i) => ({
      colour: colours[i % colours.length],
      angle: reach > 1 ? (i / count) * Math.PI * 2 : -Math.PI / 2 + ((i / (count - 1)) - 0.5) * Math.PI * 1.4,
      dist: (50 + ((i * 29) % 50)) * reach,
      v: new Animated.Value(0),
    })),
  ).current;
  useEffect(() => {
    Animated.stagger(
      reach > 1 ? 8 : 18,
      bits.map((b) => Animated.timing(b.v, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true })),
    ).start();
  }, [bits, reach]);
  return (
    <View style={[{ position: 'absolute' }, style]}>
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
export function Sparks({ id, colours }: { id: number; colours: string[] }) {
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
