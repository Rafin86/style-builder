import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAutoSave } from '@/state/sync';
import { usePalette } from '@/state/theme';

export default function RootLayout() {
  const p = usePalette();
  useAutoSave();
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: p.base }, animation: 'fade' }} />
    </SafeAreaProvider>
  );
}
