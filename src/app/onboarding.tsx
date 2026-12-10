import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Image, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Practice, Screen, Title } from '@/components/ui';
import { EXAMPLE_MEASUREMENTS, EXAMPLE_PALETTE, MONTHLY_CHOICES, PER_PIECE_CHOICES, TAGLINE } from '@/logic/catalog';
import { formatMoney, levelGroups } from '@/logic/logic';
import { paletteFromReading } from '@/logic/pro';
import { getPhoto } from '@/services/camera';
import { OFFLINE_NOTE } from '@/services/config';
import { vision } from '@/services/vision';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

type Step = 'welcome' | 'colour' | 'reading' | 'measure' | 'gotit' | 'budget' | 'start';

export default function Onboarding() {
  const p = usePalette();
  const [step, setStep] = useState<Step>('welcome');
  const [selfie, setSelfie] = useState<string | null>(null);
  const [cameraNote, setCameraNote] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const saved = useStyle((s) => s.palette);
  const setPalette = useStyle((s) => s.setPalette);
  const shown = saved ?? EXAMPLE_PALETTE;
  const budget = useStyle((s) => s.budget);
  const setBudget = useStyle((s) => s.setBudget);
  const setRevealed = useStyle((s) => s.setRevealed);
  const finishOnboarding = useStyle((s) => s.finishOnboarding);

  // The wash: the palette's colour floods in over the greys.
  const wash = useRef(new Animated.Value(0)).current;
  const swatchIn = useRef(Array.from({ length: 8 }, () => new Animated.Value(0))).current;
  const [washing, setWashing] = useState(false);

  // The example photo: a short pause, then the example palette.
  useEffect(() => {
    if (step !== 'reading' || selfie) return;
    const id = setTimeout(() => setStep('measure'), 1800);
    return () => clearTimeout(id);
  }, [step, selfie]);

  /** His own selfie: the front camera, then the palette reading (sample answers until the AI is connected). */
  const takeSelfie = async (camera: boolean) => {
    setCameraNote(null);
    const got = await getPhoto({ camera, selfie: true });
    if (!got) return;
    if ('error' in got) {
      setCameraNote(got.error);
      return;
    }
    setSelfie(got.photo.uri);
    setStep('reading');
    try {
      const r = await vision.readPalette(got.photo);
      setPalette(paletteFromReading(r));
      setWhy(vision.mode === 'sample' ? OFFLINE_NOTE : r.why);
      setStep('measure');
    } catch (e) {
      setSelfie(null);
      setCameraNote(e instanceof Error ? e.message : 'The reading did not work. Try again.');
      setStep('colour');
    }
  };

  useEffect(() => {
    if (step !== 'gotit') return;
    Animated.timing(wash, { toValue: 1, duration: 1600, useNativeDriver: true }).start(() => {
      setRevealed(true);
      setWashing(false);
      wash.setValue(0);
      Animated.stagger(
        180,
        swatchIn.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: true, friction: 5 })),
      ).start();
    });
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        {/* The opening video's last frame sits behind this screen (see Backdrop). */}
        {step === 'welcome' && (
          <>
            <View style={{ height: 180 }} />
            <Text style={{ color: p.text, fontSize: font.lg, fontStyle: 'italic', lineHeight: 28 }}>&ldquo;{TAGLINE}&rdquo;</Text>
            <Title>Welcome.</Title>
            <Body>Let&apos;s build your style one piece at a time. First, let&apos;s take your picture.</Body>
            <Body muted>This test version walks you through the whole experience on example data. Anything marked Practice isn&apos;t live yet.</Body>
            <Button label="Let's take your picture" onPress={() => setStep('colour')} />
          </>
        )}

        {step === 'colour' && (
          <>
            <Title>Let&apos;s take your picture.</Title>
            <Card>
              <PaperTip />
              <Body>Stand near a window in daylight. Hold a plain white sheet of paper under your chin, so the app can tell what true white looks like in your light.</Body>
            </Card>
            <Button label="Take my picture" onPress={() => takeSelfie(true)} />
            <Button label="Pick a photo instead" kind="secondary" onPress={() => takeSelfie(false)} />
            {cameraNote && <Body muted>{cameraNote}</Body>}
            {vision.mode === 'sample' && (
              <Card>
                <Practice />
                <Body muted>The colour reading runs on sample answers until the AI service is connected. Your photo stays on this phone.</Body>
              </Card>
            )}
            <Button label="Use the example photo" kind="secondary" onPress={() => {
                setSelfie(null);
                setPalette(null);
                setWhy(null);
                setStep('reading');
              }}
            />
          </>
        )}

        {step === 'reading' && (
          <View style={{ alignItems: 'center', gap: space.lg, paddingTop: 80 }}>
            {selfie && <Image source={{ uri: selfie }} style={{ width: 160, height: 160, borderRadius: 80 }} />}
            <ActivityIndicator color={p.text} size="large" />
            <Body center>Reading your colours against the white paper…</Body>
          </View>
        )}

        {step === 'measure' && (
          <>
            <Title>Now let&apos;s take a couple for your measurements.</Title>
            <Body muted>One from the front, one from the side, standing straight with arms slightly out.</Body>
            <Card>
              <Practice />
              {EXAMPLE_MEASUREMENTS.map((m) => (
                <View key={m.label} style={styles.row}>
                  <Body>{m.label}</Body>
                  <Body>{m.value}</Body>
                </View>
              ))}
              <Body muted>Example numbers. The measuring tool from Bespoke Measure will fill these in later.</Body>
            </Card>
            <Button label="Use the example measurements" onPress={() => {
                setWashing(true);
                setStep('gotit');
              }}
            />
          </>
        )}

        {step === 'gotit' && (
          <>
            <Title>Alright, we&apos;ve got what we need.</Title>
            {!washing && (
              <>
                <Body>Your palette: {shown.season || shown.name}.</Body>
                {why && <Body muted>{why}</Body>}
                <View style={styles.swatches}>
                  {shown.swatches.slice(0, 8).map((s, i) => (
                    <Animated.View key={s.hex} style={[styles.swatch, { transform: [{ scale: swatchIn[i] }] }]}>
                      <View style={[styles.dot, { backgroundColor: s.hex, borderColor: p.textMuted }]} />
                      <Text style={{ color: p.textMuted, fontSize: font.sm, textAlign: 'center' }}>{s.name}</Text>
                    </Animated.View>
                  ))}
                </View>
                <Body muted>The whole app now wears your colours, whites included.</Body>
                <Button label="Continue" onPress={() => setStep('budget')} />
              </>
            )}
          </>
        )}

        {step === 'budget' && (
          <>
            <Title>What feels right to spend?</Title>
            <Body muted>Nothing over your limit is ever suggested.</Body>
            <Card>
              <Body>Most you&apos;d pay for one piece</Body>
              <View style={styles.chips}>
                {PER_PIECE_CHOICES.map((n) => (
                  <Chip key={n} label={formatMoney(n)} selected={budget.perPiece === n} onPress={() => setBudget({ ...budget, perPiece: n })} />
                ))}
              </View>
            </Card>
            <Card>
              <Body>Monthly clothing budget</Body>
              <View style={styles.chips}>
                {MONTHLY_CHOICES.map((n) => (
                  <Chip key={n} label={formatMoney(n)} selected={budget.monthly === n} onPress={() => setBudget({ ...budget, monthly: n })} />
                ))}
              </View>
            </Card>
            <Card style={{ opacity: 0.6 }}>
              <Practice text="Coming later" />
              <Body>Connect your bank</Body>
              <Body muted>Linking your bank, possibly through Plaid, could set this from your real numbers.</Body>
            </Card>
            <Button label="Continue" onPress={() => setStep('start')} />
          </>
        )}

        {step === 'start' && (
          <>
            <Title>Let&apos;s start building level one.</Title>
            <Body>Level one is the capsule of staples every man needs, judged on fit and colour. These 15 pieces come from Courtney Ryan&apos;s wardrobe videos, with Kevin Samuels&apos; four basic outfits built from them.</Body>
            <Card>
              {levelGroups().map(({ group, items }) => (
                <Body key={group}>
                  <Text style={{ fontWeight: '700' }}>{group}: </Text>
                  {items.map((i) => i.name).join(', ')}
                </Body>
              ))}
            </Card>
            <Button
              label="Start level one"
              onPress={() => {
                finishOnboarding();
                router.replace('/closet');
              }}
            />
          </>
        )}
      </Screen>

      {washing && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: shown.accent, opacity: wash.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.55, 0] }) }]} />
      )}
      {washing && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: shown.base, opacity: wash.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.85, 0] }) }]} />
      )}
    </View>
  );
}

function PaperTip() {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ width: 44, height: 56, backgroundColor: '#FFFFFF', borderRadius: 3, borderWidth: 1, borderColor: p.textMuted }} />
      <Text style={{ color: p.text, fontSize: font.lg, fontWeight: '700' }}>Grab a white sheet of paper</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'center' },
  swatch: { width: 96, alignItems: 'center', gap: 4 },
  dot: { width: 44, height: 44, borderRadius: 22, borderWidth: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
