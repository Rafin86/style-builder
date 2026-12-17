import { router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { SwipeGame } from '@/components/SwipeGame';
import { Screen } from '@/components/ui';
import { useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

export default function Swipe() {
  const t = useTheme();
  const { piece } = useLocalSearchParams<{ piece?: string }>();
  return (
    <Screen style={{ paddingTop: 8 }}>
      <Text onPress={() => go.back()} style={{ color: t.mute, paddingHorizontal: 20, paddingBottom: 8, fontSize: 14 }}>
        ‹ Back
      </Text>
      <SwipeGame onlyPiece={piece} onClearPiece={() => router.setParams({ piece: undefined })} />
    </Screen>
  );
}
