import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GameFx } from '@/components/GameFx';
import { startFeed } from '@/logic/feed';
import { useTheme } from '@/state/theme';

export default function RootLayout() {
  const t = useTheme();
  useEffect(() => {
    startFeed();
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={t.dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg }, animation: 'fade' }}>
          <Stack.Screen name="piece/[id]" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        </Stack>
        <GameFx />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
