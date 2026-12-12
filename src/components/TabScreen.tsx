import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { space, usePalette } from '@/state/theme';

import { BottomNav, useTabSwipe, type Tab } from './BottomNav';
import { StyleBar } from './StyleBar';

/** A main screen with the bottom nav: a plain background, the content scrolling above the bar, and a sideways swipe to the next tab. */
export function TabScreen({ tab, children }: { tab: Tab; children: ReactNode }) {
  const p = usePalette();
  const swipe = useTabSwipe(tab);
  return (
    <View style={{ flex: 1, backgroundColor: p.base }}>
      <GestureDetector gesture={swipe}>
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
          <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm }}>
            <StyleBar />
          </View>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }}>{children}</ScrollView>
        </SafeAreaView>
      </GestureDetector>
      <BottomNav active={tab} />
    </View>
  );
}
