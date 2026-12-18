import { Text, View } from 'react-native';

import { dayKey, goalMet, levelFor, liveStreak } from '@/logic/game';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

import { Flame, PopText } from './Juice';
import { GradientBar } from './ui';
import { Tap } from './Tap';
import { go } from './Iris';

/** Home card: today's goal, the streak, and points toward the next level. Tapping it opens the level path. */
export function StreakCard() {
  const t = useTheme();
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const today = dayKey(new Date());
  const live = liveStreak(streak, today);
  const done = goalMet(streak, today);
  const lv = levelFor(xp);
  const freezes = streak.freezes ?? 0;
  return (
    <Tap
      onPress={() => go.push('/path')}
      accessibilityLabel="Your streak and level path"
      style={{ backgroundColor: t.surface, borderRadius: 3, padding: 14, gap: 8, borderLeftWidth: 3, borderLeftColor: t.a3 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Flame size={34} colour={live ? t.a1 : t.line} inner={live ? '#FFD27A' : t.surface} grow={live} />
        <View style={{ alignItems: 'center', minWidth: 30 }}>
          <PopText style={{ fontFamily: SERIF, fontSize: 26, color: live ? t.ink : t.mute }}>{String(live)}</PopText>
          <Text style={{ fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: t.mute }}>day{live === 1 ? '' : 's'}</Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: t.ink, fontSize: 14 }}>
            {done ? 'Today is done' : "Today's 2-minute session keeps your streak"}
          </Text>
          <GradientBar height={6} progress={done ? 1 : 0} track />
        </View>
      </View>
      <Text style={{ color: t.mute, fontSize: 12 }}>
        {lv.level.name} · Style IQ {xp}
        {lv.next ? ` · ${lv.toNext} to ${lv.next.name}` : ''}
        {freezes ? ` · ${freezes} streak freeze${freezes === 1 ? '' : 's'}` : ''} ›
      </Text>
    </Tap>
  );
}
