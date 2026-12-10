import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { paletteFromReading } from '@/logic/pro';
import { OFFLINE_NOTE } from '@/services/config';
import { type OutfitRating, type PaletteReading, type Photo, type TagReading, vision } from '@/services/vision';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

type Tool = 'palette' | 'rate' | 'tag';
type Result = { tool: 'palette'; value: PaletteReading } | { tool: 'rate'; value: OutfitRating } | { tool: 'tag'; value: TagReading };

const TOOLS: { id: Tool; title: string; blurb: string; camera: string }[] = [
  { id: 'palette', title: 'Your colours from a photo', blurb: 'A selfie in daylight, no filter. Reads the colours that suit you.', camera: 'Take a selfie' },
  { id: 'rate', title: 'Rate my outfit', blurb: 'A full-length photo of what you have on. A score, what works, and one step up.', camera: 'Take a photo' },
  { id: 'tag', title: 'Read a clothing tag', blurb: 'A close photo of the label. Fabric, size and care, ready to add to your closet.', camera: 'Photograph the tag' },
];

async function getPhoto(fromCamera: boolean): Promise<Photo | null> {
  const perm = fromCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5, base64: true, allowsEditing: false };
  const res = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  const a = res.canceled ? null : res.assets[0];
  if (!a?.base64) return null;
  return { uri: a.uri, base64: a.base64, mediaType: a.mimeType === 'image/png' ? 'image/png' : 'image/jpeg' };
}

/** Style lab: the three AI photo tools. Sample answers until the AI service is connected. */
export default function Lab() {
  const p = usePalette();
  const setPalette = useStyle((s) => s.setPalette);
  const templateId = useStyle((s) => s.levelTwo.templateId);
  const [busy, setBusy] = useState<Tool | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const run = async (tool: Tool, fromCamera: boolean) => {
    setError(null);
    setApplied(false);
    const shot = await getPhoto(fromCamera);
    if (!shot) return;
    setPhoto(shot.uri);
    setResult(null);
    setBusy(tool);
    try {
      if (tool === 'palette') setResult({ tool, value: await vision.readPalette(shot) });
      if (tool === 'rate') setResult({ tool, value: await vision.rateOutfit(shot, templateId ? `Style: ${templateId}` : 'Level one basics') });
      if (tool === 'tag') setResult({ tool, value: await vision.readTag(shot) });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen>
      <Title>Style lab</Title>
      {vision.mode === 'sample' && <Practice text="Sample answers" />}
      {TOOLS.map((t) => (
        <Card key={t.id}>
          <Body>{t.title}</Body>
          <Body muted>{t.blurb}</Body>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Button label={t.camera} disabled={busy !== null} onPress={() => run(t.id, true)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="From photos" kind="secondary" disabled={busy !== null} onPress={() => run(t.id, false)} />
            </View>
          </View>
          {busy === t.id && <ActivityIndicator color={p.accent} />}
          {result?.tool === t.id && (
            <View style={{ gap: space.sm }}>
              {photo && <Image source={{ uri: photo }} style={styles.photo} />}
              {result.tool === 'palette' && (
                <>
                  <Text style={[styles.head, { color: p.text }]}>
                    {result.value.name} · {result.value.season}
                  </Text>
                  <View style={styles.swatches}>
                    {result.value.swatches.map((s) => (
                      <View key={s.hex + s.name} style={{ alignItems: 'center', width: 64 }}>
                        <View style={[styles.swatch, { backgroundColor: s.hex }]} />
                        <Text numberOfLines={1} style={{ color: p.textMuted, fontSize: 11 }}>
                          {s.name}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Body muted>{result.value.why}</Body>
                  <Button
                    label={applied ? 'Your app now wears these colours' : 'Use these colours'}
                    disabled={applied}
                    onPress={() => {
                      setPalette(paletteFromReading(result.value));
                      setApplied(true);
                    }}
                  />
                </>
              )}
              {result.tool === 'rate' && (
                <>
                  <Text style={[styles.score, { color: p.accent }]}>{result.value.score}/10</Text>
                  <Body>{result.value.headline}</Body>
                  {result.value.works.map((w) => (
                    <Body key={w} muted>
                      ✓ {w}
                    </Body>
                  ))}
                  {result.value.change.map((c) => (
                    <Body key={c}>↑ {c}</Body>
                  ))}
                </>
              )}
              {result.tool === 'tag' && (
                <>
                  <Text style={[styles.head, { color: p.text }]}>{result.value.piece}</Text>
                  {[
                    ['Brand', result.value.brand],
                    ['Size', result.value.size],
                    ['Fabric', result.value.fabric],
                    ['Colour', result.value.colourName],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <Body key={k}>
                        {k}: {v}
                      </Body>
                    ))}
                  {result.value.care.map((c) => (
                    <Body key={c} muted>
                      • {c}
                    </Body>
                  ))}
                </>
              )}
              {vision.mode === 'sample' && <Body muted>{OFFLINE_NOTE}</Body>}
            </View>
          )}
        </Card>
      ))}
      {error && <Body>{error}</Body>}
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 220, borderRadius: radius.md },
  head: { fontSize: font.lg, fontWeight: '700' },
  score: { fontSize: font.hero, fontWeight: '800' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  swatch: { width: 44, height: 44, borderRadius: 22 },
});
