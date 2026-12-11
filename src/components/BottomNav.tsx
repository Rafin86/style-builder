import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { usePalette } from '@/state/theme';

export type Tab = 'figure' | 'wardrobe' | 'outfits' | 'today';

const TABS: { id: Tab; label: string; href: '/home' | '/wardrobe' | '/outfits' | '/today'; icon: string }[] = [
  { id: 'figure', label: 'Figure', href: '/home', icon: 'M12 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z M7.5 10.5h9l1.5 6h-2.5l-.5 5h-6l-.5-5H6Z' },
  { id: 'wardrobe', label: 'Wardrobe', href: '/wardrobe', icon: 'M12 3a2 2 0 0 1 2 2c0 1-1 1.6-2 2.2V8l9 6.5c.7.5.4 1.5-.5 1.5h-17c-.9 0-1.2-1-.5-1.5L12 8' },
  { id: 'outfits', label: 'Outfits', href: '/outfits', icon: 'M8 3 4 5.5 5.5 10 7 9.5V21h10V9.5l1.5.5L20 5.5 16 3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3Z' },
  { id: 'today', label: 'Today', href: '/today', icon: 'M5 5h14v15H5Z M5 9h14 M9 3v4 M15 3v4 M9.5 14.5l2 2 3.5-4' },
];

/** The four main screens, along the bottom. */
export function BottomNav({ active }: { active: Tab }) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { backgroundColor: p.surface, borderTopColor: p.surfaceRaised, paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const on = t.id === active;
        const colour = on ? p.accent : p.textMuted;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t.label}
            style={styles.tab}
            onPress={() => {
              if (on) return;
              Haptics.selectionAsync().catch(() => {});
              router.replace(t.href);
            }}>
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path d={t.icon} fill="none" stroke={colour} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
            </Svg>
            <Text style={{ color: colour, fontSize: 12, fontWeight: on ? '700' : '500' }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Height of the bar without the safe-area inset, for laying out what sits above it. */
export const NAV_HEIGHT = 58;

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 2, minHeight: 44 },
});
