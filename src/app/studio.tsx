import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Figure, type FigureHandle, studioOutfit } from '@/components/Figure';
import { Body, Button, Chip, Screen, Title } from '@/components/ui';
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

/** Colour studio: pick a colour for each piece and watch it change on him straight away. */
export default function Studio() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const figure = useRef<FigureHandle>(null);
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
    figure.current?.doMove(slot === 'shoes' ? 'shine' : slot === 'watch' ? 'watch' : slot === 'belt' ? 'belt' : 'shoulders');
  };

  const current = off[slot] ? null : colours[slot] ?? DEFAULTS[slot];

  return (
    <Screen>
      <Title>Colour studio</Title>
      <Body muted>Tap a piece on him or pick one below, then choose a colour. Your palette comes first.</Body>
      <View style={{ alignItems: 'center' }}>
        <Figure ref={figure} palette={p} outfit={studioOutfit(colours, DEFAULTS, off)} size={Math.min(width * 0.45, 190)} pulseSlot={slot} onSlotPress={setSlot} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {SLOTS.map((s) => (
          <Chip key={s.slot} label={s.label} selected={s.slot === slot} onPress={() => setSlot(s.slot)} />
        ))}
      </ScrollView>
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  cell: { width: 72, alignItems: 'center', gap: 4 },
  dot: { width: 48, height: 48, borderRadius: radius.lg, borderWidth: 3 },
});
