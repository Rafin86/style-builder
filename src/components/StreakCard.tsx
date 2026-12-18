import { Text, View } from 'react-native';

import { dayKey, goalMet, levelFor, liveStreak } from '@/logic/game';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

import { Flame, PopText } from './Juice';
import { GradientBar } from './ui';
import { Tap } from './Tap';
import { go } from './Iris';

/**
 * Home's top strip, Duolingo style: the streak flame and its count, then his level, Style IQ and how far
 * to the next level. Tapping it opens the level path. Wording is kept short so it fits one line on a narrow phone.
 */
export function TopStats() {
  const t = useTheme();
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const live = liveStreak(streak, dayKey(new Date()));
  const lv = levelFor(xp);
  return (
    <Tap onPress={() => go.push('/path')} accessibilityLabel="Your streak, level and Style IQ" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
        <Flame size={26} colour={live ? t.a1 : t.line} inner={live ? '#FFD27A' : t.surface} grow={live} />
        <PopText style={{ fontFamily: SERIF, fontSize: 20, color: live ? t.ink : t.mute }}>{String(live)}</PopText>
      </View>
      <Text numberOfLines={1} style={{ flex: 1, color: t.ink, fontSize: 14, fontWeight: '600' }}>
        {lv.level.name} · IQ {xp}
        {lv.next ? <Text style={{ color: t.mute, fontWeight: '400' }}>{` · ${lv.toNext} to ${lv.next.name}`}</Text> : null}
      </Text>
    </Tap>
  );
}

/** Home card: today's goal and its bar. Tapping it opens the level path. */
export function StreakCard() {
  const t = useTheme();
  const streak = useStore((s) => s.streak);
  const today = dayKey(new Date());
  const done = goalMet(streak, today);
  const freezes = streak.freezes ?? 0;
  return (
    <Tap
      onPress={() => go.push('/path')}
      accessibilityLabel="Today's goal and level path"
      style={{ backgroundColor: t.surface, borderRadius: 3, paddingVertical: 10, paddingHorizontal: 14, gap: 6, borderLeftWidth: 3, borderLeftColor: t.a3 }}>
      <Text style={{ color: t.ink, fontSize: 14 }}>{done ? 'Today is done. Streak kept.' : "Today's 2-minute session keeps your streak"}</Text>
      <GradientBar height={6} progress={done ? 1 : 0} track />
      {freezes ? <Text style={{ color: t.mute, fontSize: 12 }}>{`${freezes} streak freeze${freezes === 1 ? '' : 's'} saved`}</Text> : null}
    </Tap>
  );
}
