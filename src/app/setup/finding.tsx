import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { SAMPLE_PALETTE } from '@/logic/palette';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

export default function Finding() {
  const t = useTheme();
  const set = useStore((s) => s.set);
  useEffect(() => {
    const id = setTimeout(() => {
      set({ palette: SAMPLE_PALETTE });
      go.replace({ pathname: '/setup/palette', params: { burst: '1' } });
    }, 2200);
    return () => clearTimeout(id);
  }, [set]);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <ActivityIndicator size="large" color={t.ink} />
      <Text style={{ color: t.mute, fontSize: 15 }}>Finding your colours</Text>
    </View>
  );
}
