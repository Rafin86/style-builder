import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ARRIVAL, arriving, useBackdrop } from '@/state/backdrop';
import { font, radius, space, usePalette } from '@/state/theme';

/** A colour with some see-through, so the level's still shows faintly behind cards. */
export function seeThrough(hex: string, alpha: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  return `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
}

/**
 * Every screen sits on the level's video still (see Backdrop). When a video has
 * just ended, the screen's options fade in after the frame has settled.
 */
export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const arrivedAt = useBackdrop((s) => s.arrivedAt);
  const shown = useRef(new Animated.Value(arriving(arrivedAt) ? 0 : 1)).current;
  useEffect(() => {
    if (!arriving(arrivedAt)) return;
    shown.setValue(0);
    Animated.timing(shown, { toValue: 1, delay: ARRIVAL.contentDelay, duration: ARRIVAL.content, useNativeDriver: true }).start();
  }, [arrivedAt, shown]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'bottom']}>
      <Animated.View style={{ flex: 1, opacity: shown }}>
        {scroll ? (
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }}>{children}</ScrollView>
        ) : (
          <View style={{ flex: 1, padding: space.lg, gap: space.md }}>{children}</View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  const p = usePalette();
  return <Text style={{ color: p.text, fontSize: font.xl, fontWeight: '700' }}>{children}</Text>;
}

export function Body({ children, muted, center }: { children: ReactNode; muted?: boolean; center?: boolean }) {
  const p = usePalette();
  return (
    <Text style={{ color: muted ? p.textMuted : p.text, fontSize: font.md, lineHeight: 22, textAlign: center ? 'center' : 'left' }}>
      {children}
    </Text>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
}) {
  const p = usePalette();
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: primary ? p.accent : 'transparent',
          borderColor: primary ? p.accent : p.textMuted,
          opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        },
      ]}>
      <Text style={{ color: primary ? p.base : p.text, fontSize: font.md, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const p = usePalette();
  const inner = <View style={[styles.card, { backgroundColor: seeThrough(p.surface, 0.88), borderColor: p.surfaceRaised }, style]}>{children}</View>;
  if (!onPress) return inner;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      {inner}
    </Pressable>
  );
}

/** Marks anything that runs on example data. */
export function Practice({ text = 'Practice' }: { text?: string }) {
  const p = usePalette();
  return (
    <View style={[styles.badge, { borderColor: p.accent }]}>
      <Text style={{ color: p.accent, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>{text.toUpperCase()}</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, { borderColor: selected ? p.accent : p.surfaceRaised, backgroundColor: selected ? p.accent : seeThrough(p.surface, 0.88) }]}>
      <Text style={{ color: selected ? p.base : p.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: radius.md, borderWidth: 1.5, paddingVertical: 14, alignItems: 'center' },
  card: { borderRadius: radius.md, borderWidth: 1, padding: space.lg, gap: space.sm },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
});
