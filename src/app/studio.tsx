import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Screen, Title } from '@/components/ui';
import { colourOptions } from '@/logic/pro';
import type { Slot } from '@/logic/types';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const SLOTS: { slot: Slot; label: string }[] = [
  { slot: 'tee', label: 'Shirt' },
  { slot: 'bottom', label: 'Trousers' },
  { slot: 'jacket', label: 'Jacket' },
  { slot: 'shoes', label: 'Shoes' },
  { slot: 'belt', label: 'Belt' },
  { slot: 'watch', label: 'Watch' },
];

const DEFAULTS: Record<Slot, string> = {
  tee: '#F4F4F2',
  bottom: '#1F2A44',
  jacket: '#36373B',
  shoes: '#4A2E1E',
  belt: '#4A2E1E',
  watch: '#B8BCC2',
};

/** Colour studio: pick a colour for each piece and see the whole outfit's colours together, head to toe. */
export default function Studio() {
  const p = usePalette();
  const colours = useStyle((s) => s.outfitColours);
  const setColour = useStyle((s) => s.setOutfitColour);
  const [slot, setSlot] = useState<Slot>('jacket');
  const [off, setOff] = useState<Partial<Record<Slot, boolean>>>({});

  const pick = (hex: string | null) => {
    Haptics.selectionAsync().catch(() => {});
    if (hex === null) {
      setOff((o) => ({ ...o, [slot]: true }));
      return;
    }
    setOff((o) => ({ ...o, [slot]: false }));
    setColour(slot, hex);
  };

  const colourOf = (s: Slot) => (off[s] ? null : colours[s] ?? DEFAULTS[s]);
  const current = colourOf(slot);

  return (
    <Screen>
      <Title>Colour studio</Title>
      <Body muted>Tap a piece, then choose its colour. Your palette comes first.</Body>
      <View style={[styles.outfit, { borderColor: p.surfaceRaised }]}>
        {SLOTS.map((s) => {
          const c = colourOf(s.slot);
          const on = s.slot === slot;
          return (
            <Pressable
              key={s.slot}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setSlot(s.slot)}
              style={[styles.piece, { borderColor: on ? p.accent : 'transparent' }]}>
              <View style={[styles.bar, c ? { backgroundColor: c, borderColor: p.surfaceRaised } : { borderColor: p.textMuted, borderStyle: 'dashed' }]} />
              <Text style={{ color: on ? p.accent : p.text, fontSize: font.md, fontWeight: on ? '700' : '400', width: 84 }}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.grid}>
        {colourOptions(slot, p).map((c) => {
          const selected = current?.toUpperCase() === c.hex.toUpperCase();
          return (
            <Pressable key={c.hex} accessibilityRole="button" accessibilityLabel={c.name} onPress={() => pick(c.hex)} style={styles.cell}>
              <View style={[styles.dot, { backgroundColor: c.hex, borderColor: selected ? p.accent : p.surfaceRaised }]} />
              <Text numberOfLines={1} style={{ color: selected ? p.accent : p.textMuted, fontSize: font.sm }}>
                {c.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable accessibilityRole="button" onPress={() => pick(null)} style={styles.cell}>
          <View style={[styles.dot, { borderColor: current === null ? p.accent : p.textMuted, borderStyle: 'dashed' }]} />
          <Text style={{ color: current === null ? p.accent : p.textMuted, fontSize: font.sm }}>Leave off</Text>
        </Pressable>
      </View>
      <Button label="Done" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  outfit: { borderWidth: 1, borderRadius: radius.md, padding: space.sm, gap: 4 },
  piece: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderWidth: 2, borderRadius: radius.sm, padding: 4 },
  bar: { flex: 1, height: 30, borderRadius: radius.sm, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  cell: { width: 72, alignItems: 'center', gap: 4 },
  dot: { width: 48, height: 48, borderRadius: radius.lg, borderWidth: 3 },
});
