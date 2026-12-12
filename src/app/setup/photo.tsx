import { router } from 'expo-router';
import { Image, ScrollView, Text, View } from 'react-native';

import { INSTRUCTION_RATIO, PALETTE_PHOTO } from '@/components/images';
import { Body, Button, H1 } from '@/components/ui';
import { takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

export default function PalettePhoto() {
  const t = useTheme();
  const set = useStore((s) => s.set);
  const open = async () => {
    const uri = await takePhoto();
    if (!uri) return;
    set({ colourPhoto: uri });
    router.replace('/setup/finding');
  };
  const steps = ['Get a white piece of paper', 'Open your camera', 'Take a picture'];
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 22 }}>
      <H1>{"Let's determine your colour palette"}</H1>
      <View style={{ borderRadius: 3, overflow: 'hidden', alignSelf: 'center', width: '78%' }}>
        <Image
          source={PALETTE_PHOTO}
          style={{ width: '100%', aspectRatio: INSTRUCTION_RATIO }}
          resizeMode="cover"
          accessibilityLabel="Silhouette of a man by a window holding white paper under his chin and a phone up for a selfie"
        />
      </View>
      <View style={{ gap: 12 }}>
        {steps.map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Text style={{ color: t.mute, fontSize: 13, width: 16 }}>{i + 1}</Text>
            <Body>{s}</Body>
          </View>
        ))}
      </View>
      <Text style={{ color: t.mute, fontSize: 13, lineHeight: 19 }}>Stand near a window in daylight and hold the paper just under your chin.</Text>
      <Button title="Open camera" onPress={open} />
    </ScrollView>
  );
}
