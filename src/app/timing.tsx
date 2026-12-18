import { useState } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';

import { go } from '@/components/Iris';
import { Button, Screen } from '@/components/ui';
import { CURRICULUM, LEVEL_NAME, SESSION_CAP_MS, timingText } from '@/logic/lessons';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

const sec = (ms: number) => `${Math.round(ms / 1000)}s`;

/** Test screen: how long each step of each daily session took, with a Share button to send it to Bizz. */
export default function Timing() {
  const t = useTheme();
  const log = useStore((s) => s.sessionLog);
  const step = useStore((s) => s.lessonStep);
  // Test only: play any lesson on the path without moving his place on it.
  const [pick, setPick] = useState(() => Math.min(step, CURRICULUM.length - 1));
  const l = CURRICULUM[pick];
  return (
    <Screen>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 12 }}>
        <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
          ‹ Back
        </Text>
        <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Session timing</Text>
        <View style={{ backgroundColor: t.surface, borderRadius: 3, padding: 10, gap: 8 }}>
          <Text style={{ color: t.mute, fontSize: 12, fontWeight: '700', letterSpacing: 1 }}>TEST A LESSON</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text onPress={() => setPick((p) => Math.max(0, p - 1))} style={{ color: t.ink, fontSize: 22, paddingHorizontal: 6 }}>‹</Text>
            <Text style={{ flex: 1, color: t.ink, fontSize: 14, textAlign: 'center' }}>
              {LEVEL_NAME[l.level]} {l.n}: {l.title}
            </Text>
            <Text onPress={() => setPick((p) => Math.min(CURRICULUM.length - 1, p + 1))} style={{ color: t.ink, fontSize: 22, paddingHorizontal: 6 }}>›</Text>
          </View>
          <Button title="Play this lesson" outline onPress={() => go.push(`/session?lesson=${pick + 1}`)} />
          <Text style={{ color: t.mute, fontSize: 12, textAlign: 'center' }}>Your place on the path stays at lesson {step + 1}.</Text>
        </View>
        <Text style={{ color: t.mute, fontSize: 13 }}>Seconds for warm-up, lesson, apply and finish. Newest first.</Text>
        <ScrollView contentContainerStyle={{ gap: 8 }}>
          {log.length ? (
            log.map((r, i) => {
              const total = r.warmup + r.lesson + r.apply + r.finish;
              return (
                <View key={i} style={{ backgroundColor: t.surface, borderRadius: 3, padding: 10, gap: 2 }}>
                  <Text style={{ color: t.ink, fontSize: 14 }}>
                    Day {r.day} · {r.title}
                  </Text>
                  <Text style={{ color: t.mute, fontSize: 12 }}>
                    {r.at} · {sec(r.warmup)} / {sec(r.lesson)} / {sec(r.apply)} / {sec(r.finish)} ·{' '}
                    <Text style={{ color: total > SESSION_CAP_MS ? t.a1 : t.ink }}>total {sec(total)}</Text>
                  </Text>
                </View>
              );
            })
          ) : (
            <Text style={{ color: t.mute, fontSize: 14 }}>No sessions yet. Finish one from Home and it shows here.</Text>
          )}
        </ScrollView>
        <Button title="Share the log" disabled={!log.length} onPress={() => void Share.share({ message: timingText(log) })} style={{ marginBottom: 8, opacity: log.length ? 1 : 0.4 }} />
      </View>
    </Screen>
  );
}
