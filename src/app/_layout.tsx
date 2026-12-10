import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { shotFor } from '@/logic/backdrops';
import { useBackdrop } from '@/state/backdrop';
import { useStyle } from '@/state/store';
import { useAutoSave } from '@/state/sync';

export default function RootLayout() {
  useAutoSave();
  const levelTwoUnlocked = useStyle((s) => s.levelTwo.unlocked);
  const seen = useBackdrop((s) => s.seen);
  const styleChosen = useStyle((s) => s.levelTwo.templateId !== null);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <Backdrop shot={shotFor({ levelTwoUnlocked, styleChosen, seen })} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' }, animation: 'fade' }} />
      </View>
    </SafeAreaProvider>
  );
}
