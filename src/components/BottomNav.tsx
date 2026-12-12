import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { usePalette } from '@/state/theme';

export type Tab = 'figure' | 'wardrobe' | 'outfits' | 'today';

export const TABS: { id: Tab; label: string; href: '/home' | '/wardrobe' | '/outfits' | '/today'; icon: string }[] = [
  { id: 'figure', label: 'Figure', href: '/home', icon: 'M12 2.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z M7.5 10.5h9l1.5 6h-2.5l-.5 5h-6l-.5-5H6Z' },
  { id: 'wardrobe', label: 'Wardrobe', href: '/wardrobe', icon: 'M12 3a2 2 0 0 1 2 2c0 1-1 1.6-2 2.2V8l9 6.5c.7.5.4 1.5-.5 1.5h-17c-.9 0-1.2-1-.5-1.5L12 8' },
  { id: 'outfits', label: 'Outfits', href: '/outfits', icon: 'M8 3 4 5.5 5.5 10 7 9.5V21h10V9.5l1.5.5L20 5.5 16 3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3Z' },
  { id: 'today', label: 'Today', href: '/today', icon: 'M5 5h14v15H5Z M5 9h14 M9 3v4 M15 3v4 M9.5 14.5l2 2 3.5-4' },
];

/** Moves to the tab beside this one: +1 is the one to the right, -1 the one to the left. */
export function goToTab(from: Tab, dir: 1 | -1) {
  const next = TABS[TABS.findIndex((t) => t.id === from) + dir];
  if (!next) return;
  Haptics.selectionAsync().catch(() => {});
  router.replace(next.href);
}

/**
 * A sideways swipe that moves between Figure, Wardrobe, Outfits and Today. Swiping left
 * brings in the tab to the right, like turning a page. Up-and-down scrolling and the
 * sideways carousels inside a screen still win, because they start moving first.
 */
export function useTabSwipe(tab: Tab) {
  return usePanGesture({
    activeOffsetX: [-24, 24],
    failOffsetY: [-16, 16],
    onDeactivate: (e) => {
      'worklet';
      if (Math.abs(e.translationX) > 70 || Math.abs(e.velocityX) > 600) scheduleOnRN(goToTab, tab, e.translationX < 0 ? 1 : -1);
    },
  });
}

// Where the menu last sat, so a new screen's menu slides from there to its own tab.
let lastIndex = -1;

/**
 * The four main screens along the bottom, as a carousel: whichever section sits in the
 * centre is the one you're in. Tapping a side one, or swiping the bar, moves to it.
 */
export function BottomNav({ active }: { active: Tab }) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const index = TABS.findIndex((t) => t.id === active);
  const [width, setWidth] = useState(0);
  const pos = useSharedValue(lastIndex >= 0 ? lastIndex : index);
  useEffect(() => {
    pos.set(withTiming(index, { duration: 260 }));
    lastIndex = index;
  }, [index, pos]);
  const swipe = useTabSwipe(active);
  const slot = width / 3;

  return (
    <GestureDetector gesture={swipe}>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[styles.bar, { backgroundColor: p.surface, borderTopColor: p.surfaceRaised, paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View style={{ height: NAV_HEIGHT - 8 }}>
          {width > 0 &&
            TABS.map((t, i) => (
              <NavItem
                key={t.id}
                i={i}
                pos={pos}
                slot={slot}
                width={width}
                label={t.label}
                icon={t.icon}
                on={i === index}
                colour={i === index ? p.accent : p.textMuted}
                onPress={() => {
                  if (i === index) return;
                  Haptics.selectionAsync().catch(() => {});
                  router.replace(t.href);
                }}
              />
            ))}
        </View>
      </View>
    </GestureDetector>
  );
}

function NavItem({ i, pos, slot, width, label, icon, on, colour, onPress }: { i: number; pos: SharedValue<number>; slot: number; width: number; label: string; icon: string; on: boolean; colour: string; onPress: () => void }) {
  const style = useAnimatedStyle(() => {
    const d = i - pos.get();
    return {
      transform: [{ translateX: width / 2 - slot / 2 + d * slot }, { scale: Math.max(0.8, 1.12 - Math.abs(d) * 0.2) }],
      opacity: Math.max(0, 1 - Math.abs(d) * 0.4),
    };
  });
  return (
    <Animated.View style={[styles.item, { width: slot }, style]}>
      <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} style={styles.tab} onPress={onPress}>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Path d={icon} fill="none" stroke={colour} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
        <Text style={{ color: colour, fontSize: 12, fontWeight: on ? '800' : '500' }}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Height of the bar without the safe-area inset, for laying out what sits above it. */
export const NAV_HEIGHT = 58;

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, overflow: 'hidden' },
  item: { position: 'absolute', top: 0, left: 0 },
  tab: { alignItems: 'center', gap: 2, minHeight: 44 },
});
