import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { OutfitPicker } from '@/components/OutfitPicker';
import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Card, Title } from '@/components/ui';
import { affirmationFor } from '@/logic/logic';
import { OCCASIONS } from '@/logic/pieces';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

/** Today's outfit, picked from what he owns, and what he has worn lately. */
export default function Today() {
  const p = usePalette();
  const wearLog = useStyle((s) => s.wearLog);
  const now = new Date();
  const day = Math.floor(now.getTime() / 86_400_000);
  const today = now.toDateString();
  const wornToday = wearLog.find((w) => new Date(w.at).toDateString() === today);

  return (
    <TabScreen tab="today">
      <Title>Today</Title>
      <Text style={{ color: p.textMuted, fontSize: font.md }}>{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
      <Text style={{ color: p.accent, fontSize: font.md, fontStyle: 'italic' }}>{affirmationFor(now)}</Text>
      {wornToday && <Body>You&apos;re wearing {wornToday.name.toLowerCase()} today.</Body>}
      <Button label="Design today's outfit" onPress={() => router.push('/build')} />
      <Button label="Browse pieces in your level" kind="secondary" onPress={() => router.push('/taste')} />
      <Text style={[styles.label, { color: p.textMuted, marginTop: space.sm }]}>OR WEAR A READY OUTFIT</Text>
      {/* A different starting outfit each day. */}
      <OutfitPicker startAt={day} />

      {wearLog.length > 0 && (
        <Card>
          <Text style={[styles.label, { color: p.textMuted }]}>WORN LATELY</Text>
          {wearLog.slice(0, 5).map((w) => (
            <View key={w.at} style={styles.row}>
              <Text style={{ color: p.text, flex: 1, fontWeight: '600' }}>{w.name}</Text>
              {w.match !== undefined && <Text style={{ color: p.accent, fontWeight: '700' }}>{w.match}%</Text>}
              <Text style={{ color: p.textMuted }}>
                {w.occasion ? `${OCCASIONS.find((o) => o.id === w.occasion)?.label} · ` : ''}
                {new Date(w.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 2 },
});
