import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { shotFor } from '@/logic/backdrops';
import { useStyle } from '@/state/store';
import { useAutoSave } from '@/state/sync';

export default function RootLayout() {
  useAutoSave();
  const pathname = usePathname();
  const onboarded = useStyle((s) => s.onboarded);
  const levelTwoUnlocked = useStyle((s) => s.levelTwo.unlocked);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <Backdrop shot={shotFor(pathname, { onboarded, levelTwoUnlocked })} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' }, animation: 'fade' }} />
      </View>
    </SafeAreaProvider>
  );
}
