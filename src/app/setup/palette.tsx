import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Burst } from '@/components/Burst';
import { Body, Button, GradientBar, H1, Label } from '@/components/ui';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

export default function YourPalette() {
  const t = useTheme();
  const palette = useStore((s) => s.palette);
  const setupDone = useStore((s) => s.setupDone);
  const { burst } = useLocalSearchParams<{ burst?: string }>();
  if (!palette) return null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 22 }}>
        <Label>Your palette</Label>
        <H1>{palette.name}</H1>
        <GradientBar height={4} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {palette.colours.map((c) => (
            <View key={c} style={{ flex: 1, aspectRatio: 0.7, backgroundColor: c, borderRadius: 2 }} />
          ))}
        </View>
        <Body>{palette.why}</Body>
        <Label>Colours to avoid</Label>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {palette.avoid.map((c) => (
            <View key={c} style={{ width: 44, height: 44, backgroundColor: c, borderRadius: 2, opacity: 0.85 }} />
          ))}
        </View>
        <Text style={{ color: t.mute, fontSize: 12 }}>Test version: this is a sample palette. Reading your colours from the photo comes in a later build.</Text>
        <Button title={setupDone ? 'Done' : 'Next'} onPress={() => (setupDone ? router.back() : router.replace('/setup/measure'))} />
      </ScrollView>
      {burst ? <Burst colours={palette.colours} /> : null}
    </View>
  );
}
