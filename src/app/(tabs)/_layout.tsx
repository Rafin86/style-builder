import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientBar } from '@/components/ui';
import { useTheme } from '@/state/theme';
import { go } from '@/components/Iris';
import { Tap } from '@/components/Tap';

const NAMES: Record<string, string> = { home: 'Home', outfits: 'Outfits', shop: 'Browse', profile: 'Profile' };

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}
      tabBar={({ state, navigateToTab }) => (
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, paddingBottom: insets.bottom + 6 }}>
          {state.routes.map((r, i) => {
            const on = state.index === i;
            return (
              <Tap key={r.key} onPress={() => (on ? null : go.run(() => navigateToTab(r.key)))} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ alignSelf: 'stretch', marginHorizontal: 14, height: 2, marginTop: -1 }}>{on ? <GradientBar height={2} /> : null}</View>
                <Text style={{ paddingTop: 12, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', fontWeight: on ? '700' : '400', color: on ? t.a3 : t.mute }}>
                  {NAMES[r.name] ?? r.name}
                </Text>
              </Tap>
            );
          })}
        </View>
      )}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="outfits" />
      <Tabs.Screen name="shop" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
