import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBackdropStill } from '@/state/backdrop';
import { space, usePalette } from '@/state/theme';

import { Backdrop } from './Backdrop';
import { BottomNav, type Tab } from './BottomNav';
import { StyleBar } from './StyleBar';

/** A main screen with the bottom nav: the same blurred still behind, the content scrolling above the bar. */
export function TabScreen({ tab, children }: { tab: Tab; children: ReactNode }) {
  const p = usePalette();
  const still = useBackdropStill();
  return (
    <View style={{ flex: 1, backgroundColor: p.base }}>
      <Backdrop source={still} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm }}>
          <StyleBar />
        </View>
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }}>{children}</ScrollView>
      </SafeAreaView>
      <BottomNav active={tab} />
    </View>
  );
}
