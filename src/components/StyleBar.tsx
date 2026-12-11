import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStyleIq } from '@/state/progress';
import { usePalette } from '@/state/theme';

/**
 * Always at the top: his Style IQ title in small text across the top, and his Style IQ
 * number in a badge in the top right. Tapping either opens the breakdown.
 */
export function StyleBar() {
  const p = usePalette();
  const iq = useStyleIq();
  const open = () => router.push('/style-iq');
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Your title: ${iq.title}`} onPress={open} hitSlop={8} style={{ flex: 1 }}>
        <Text style={[styles.title, { color: p.textMuted }]} numberOfLines={1}>
          {iq.title.toUpperCase()}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={iq.iq === null ? 'Style IQ, not shown yet' : `Style IQ ${iq.iq}`}
        onPress={open}
        hitSlop={8}
        style={({ pressed }) => [styles.badge, { borderColor: p.accent, backgroundColor: p.surface, opacity: pressed ? 0.7 : 1 }]}>
        <Text style={[styles.iq, { color: p.text }]}>{iq.iq ?? '?'}</Text>
        <Text style={[styles.small, { color: p.accent }]}>IQ</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34 },
  title: { fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  badge: { minWidth: 48, height: 34, borderRadius: 17, borderWidth: 1.5, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 3, paddingTop: 5 },
  iq: { fontSize: 17, fontWeight: '800' },
  small: { fontSize: 10, fontWeight: '800' },
});
