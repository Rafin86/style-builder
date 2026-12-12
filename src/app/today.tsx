import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Card, Title } from '@/components/ui';
import { affirmationFor } from '@/logic/logic';
import { OCCASIONS } from '@/logic/pieces';
import { shoppingList } from '@/logic/taste';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

/** Today's outfit, picked from what he owns, and what he has worn lately. */
export default function Today() {
  const p = usePalette();
  const wearLog = useStyle((s) => s.wearLog);
  const swipes = useStyle((s) => s.tasteSwipes);
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const listCount = shoppingList(swipes, owned, budget.perPiece).length;
  const now = new Date();
  const today = now.toDateString();
  const wornToday = wearLog.find((w) => new Date(w.at).toDateString() === today);

  return (
    <TabScreen tab="today">
      <Title>Today</Title>
      <Text style={{ color: p.textMuted, fontSize: font.md }}>{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
      <Text style={{ color: p.accent, fontSize: font.md, fontStyle: 'italic' }}>{affirmationFor(now)}</Text>
      {wornToday && <Body>You&apos;re wearing {wornToday.name.toLowerCase()} today.</Body>}
      {/* The two actions, side by side. Outfit suggestions now live inside "Design today's outfit". */}
      <View style={styles.pair}>
        <View style={{ flex: 1 }}>
          <Button label="Design today's outfit" onPress={() => router.push('/build')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Browse suggestions in your level" kind="secondary" onPress={() => router.push('/taste')} />
        </View>
      </View>
      {listCount > 0 && <Button label={`Shopping list · ${listCount}`} kind="secondary" onPress={() => router.push('/shopping')} />}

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
  pair: { flexDirection: 'row', gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 2 },
});
