import { type ReactNode, useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { useBackdropStill } from '@/state/backdrop';
import { font, radius, space, usePalette } from '@/state/theme';

/**
 * Every screen sits on the last frame of the last video he saw, blurred and darkened.
 * The words and buttons fade in over it, and stay hidden while a video is playing on top.
 */
export function Screen({ children, scroll = true, background, hidden = false }: { children: ReactNode; scroll?: boolean; background?: number; hidden?: boolean }) {
  const p = usePalette();
  const still = useBackdropStill();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (hidden) {
      fade.setValue(0);
      return;
    }
    Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, [hidden, fade]);

  return (
    <View style={{ flex: 1, backgroundColor: p.base }}>
      <Backdrop source={background ?? still} />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <Animated.View style={{ flex: 1, opacity: fade }} pointerEvents={hidden ? 'none' : 'auto'}>
          {scroll ? (
            <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }}>{children}</ScrollView>
          ) : (
            <View style={{ flex: 1, padding: space.lg, gap: space.md }}>{children}</View>
          )}
        </Animated.View>
      </SafeAreaView>
    </View>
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
  const inner = <View style={[styles.card, { backgroundColor: p.surface, borderColor: p.surfaceRaised }, style]}>{children}</View>;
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
      style={[styles.chip, { borderColor: selected ? p.accent : p.surfaceRaised, backgroundColor: selected ? p.accent : p.surface }]}>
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
