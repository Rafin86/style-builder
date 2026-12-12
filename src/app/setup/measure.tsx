import { router } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { POSE } from '@/components/images';
import { Button, Card, H1 } from '@/components/ui';
import { takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

// Test version: the photo is kept, and these sample numbers stand in until measuring from a photo is built.
const SAMPLE = { chest: '40', waist: '33', hips: '39', inseam: '31', neck: '15.5', sleeve: '33', shoulders: '18' };

export default function Measure() {
  const t = useTheme();
  const set = useStore((s) => s.set);
  const open = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    set({ measurePhoto: uri, measurements: SAMPLE });
    router.push({ pathname: '/setup/enter', params: { mode: 'check' } });
  };
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }}>
      <H1>Your measurements</H1>
      <View style={{ backgroundColor: '#f3f2ef', borderRadius: 3, alignItems: 'center', paddingVertical: 12 }}>
        <Image source={POSE} style={{ width: 160, height: 256 }} resizeMode="contain" accessibilityLabel="Example pose: standing straight, arms slightly out from the body" />
      </View>
      <Button title="Open camera" onPress={open} />
      <Button title="Enter them myself" outline onPress={() => router.push('/setup/enter')} />
      <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 10 }}>
        <Svg width={54} height={54} viewBox="0 0 54 54">
          <Circle cx="20" cy="12" r="7" fill={t.ink} />
          <Path d="M11 22h18l3 18h-6l-1 12h-10l-1-12h-6z" fill={t.ink} />
          <Circle cx="42" cy="18" r="5" fill={t.mute} />
          <Path d="M36 26h12l-2 12h-8z" fill={t.mute} />
          <Path d="M8 30 Q20 36 32 30" stroke={t.a1} strokeWidth="2" fill="none" strokeDasharray="3 2" />
        </Svg>
        <Text style={{ flex: 1, color: t.ink, fontSize: 13, lineHeight: 19 }}>
          Worth checking: measure yourself with a soft tape, or have someone or a tailor measure you.
        </Text>
      </Card>
    </ScrollView>
  );
}
