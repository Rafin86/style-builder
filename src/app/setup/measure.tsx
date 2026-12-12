import { router } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { INSTRUCTION_RATIO, POSE_FRONT, POSE_SIDE } from '@/components/images';
import { Body, Button, Card, H1, Label } from '@/components/ui';
import { takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

// Test version: the photos are kept, and these sample numbers stand in until measuring from a photo is built.
const SAMPLE = { chest: '40', waist: '33', hips: '39', inseam: '31', neck: '15.5', sleeve: '33', shoulders: '18' };

const FRONT_LABEL = 'Front silhouette: standing straight, facing the camera, arms slightly out from the body';
const SIDE_LABEL = 'Side silhouette: standing straight, side on to the camera, arms down';

export default function Measure() {
  const t = useTheme();
  const set = useStore((s) => s.set);
  const [step, setStep] = useState<'front' | 'side'>('front');

  const takeFront = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    set({ measurePhoto: uri });
    setStep('side');
  };
  const takeSide = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    set({ measureSidePhoto: uri, measurements: SAMPLE });
    setStep('front');
    router.push({ pathname: '/setup/enter', params: { mode: 'check' } });
  };
  const figure = (src: number, label: string, width: `${number}%`) => (
    <View style={{ width, backgroundColor: '#ffffff', borderRadius: 3, overflow: 'hidden' }}>
      <Image source={src} style={{ width: '100%', aspectRatio: INSTRUCTION_RATIO }} resizeMode="contain" accessibilityLabel={label} />
    </View>
  );

  if (step === 'side') {
    return (
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }}>
        <Label>Photo 2 of 2</Label>
        <H1>Now one from the side</H1>
        <View style={{ alignItems: 'center' }}>{figure(POSE_SIDE, SIDE_LABEL, '62%')}</View>
        <Body>Turn side on to the camera, stand tall and let your arms hang naturally.</Body>
        <Button title="Open camera" onPress={takeSide} />
        <Text onPress={() => setStep('front')} style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>
          Retake the front photo
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }}>
      <H1>Your measurements</H1>
      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
        {figure(POSE_FRONT, FRONT_LABEL, '46%')}
        {figure(POSE_SIDE, SIDE_LABEL, '46%')}
      </View>
      <View style={{ gap: 10 }}>
        {['Wear fitted clothes', 'Front photo: stand straight, arms slightly out', 'Side photo: turn side on, arms down'].map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Text style={{ color: t.mute, fontSize: 13, width: 16 }}>{i + 1}</Text>
            <Body>{s}</Body>
          </View>
        ))}
      </View>
      <Button title="Open camera" onPress={takeFront} />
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
