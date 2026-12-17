import { useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Burst } from '@/components/Burst';
import { Body, Button, GradientBar, H1, Label } from '@/components/ui';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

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
        {palette.from ? (
          <>
            <Label>What I read from your photo</Label>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              {(['skin', 'hair', 'eye'] as const).map((k) => (
                <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: palette.from![k] }} />
                  <Text style={{ color: t.mute, fontSize: 13 }}>{k === 'skin' ? 'Cheek' : k === 'hair' ? 'Hair' : 'Eye'}</Text>
                </View>
              ))}
            </View>
            {palette.from.paper ? <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18 }}>Corrected for the light in your photo using the white paper.</Text> : null}
            <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18 }}>Test version: lighting changes these colours, so if this looks off, retake the photo in daylight from Profile.</Text>
          </>
        ) : (
          <Text style={{ color: t.mute, fontSize: 12 }}>This is a sample palette. Retake the photo from Profile to read your own colours.</Text>
        )}
        <Button title={setupDone ? 'Done' : 'Next'} onPress={() => (setupDone ? go.back() : go.replace('/setup/measure'))} />
      </ScrollView>
      {burst ? <Burst colours={palette.colours} /> : null}
    </View>
  );
}
