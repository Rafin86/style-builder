import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';

import { Figure } from '@/components/Figure';
import { PhotoSlot } from '@/components/PhotoSlot';
import { Body, Button, Card, Chip, Practice, Screen, Title } from '@/components/ui';
import { EXAMPLE_MEASUREMENTS, EXAMPLE_PALETTE, MONTHLY_CHOICES, PER_PIECE_CHOICES, TAGLINE } from '@/logic/catalog';
import { BASE_FIGURE } from '@/logic/figures';
import { formatMoney, levelGroups } from '@/logic/logic';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

type Step = 'welcome' | 'colour' | 'reading' | 'measure' | 'gotit' | 'budget' | 'start';

export default function Onboarding() {
  const p = usePalette();
  const [step, setStep] = useState<Step>('welcome');
  const photos = useStyle((s) => s.photos);
  const setPhoto = useStyle((s) => s.setPhoto);
  const budget = useStyle((s) => s.budget);
  const setBudget = useStyle((s) => s.setBudget);
  const setRevealed = useStyle((s) => s.setRevealed);
  const finishOnboarding = useStyle((s) => s.finishOnboarding);

  // The wash: the palette's colour floods in over the greys.
  const wash = useRef(new Animated.Value(0)).current;
  const swatchIn = useRef(EXAMPLE_PALETTE.swatches.map(() => new Animated.Value(0))).current;
  const [washing, setWashing] = useState(false);

  useEffect(() => {
    if (step !== 'reading') return;
    const id = setTimeout(() => setStep('measure'), 1800);
    return () => clearTimeout(id);
  }, [step]);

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
        {/* The background is the last frame of the opening video: him in the spotlight, facing you. */}
        {step === 'welcome' && (
          <>
            <Text style={{ color: p.text, fontSize: font.lg, fontStyle: 'italic', lineHeight: 28 }}>&ldquo;{TAGLINE}&rdquo;</Text>
            <Figure source={BASE_FIGURE} height={260} />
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
            <PhotoSlot title="Your picture" hint="Face the window, paper under your chin." uri={photos.selfie} front onPhoto={(uri) => setPhoto('selfie', uri)} />
            <Card>
              <Practice />
              <Body muted>
                {photos.selfie
                  ? 'Your picture is saved on your phone. Reading your colours from it isn’t built yet, so the palette you see next is an example.'
                  : 'Reading your colours from a photo isn’t built yet. You can skip the picture for now and see an example palette.'}
              </Body>
            </Card>
            <Button label={photos.selfie ? 'Use this picture' : 'Skip for now'} kind={photos.selfie ? 'primary' : 'secondary'} onPress={() => setStep('reading')} />
          </>
        )}

        {step === 'reading' && (
          <View style={{ alignItems: 'center', gap: space.lg, paddingTop: 120 }}>
            <ActivityIndicator color={p.text} size="large" />
            <Body center>Reading your colours against the white paper…</Body>
          </View>
        )}

        {step === 'measure' && (
          <>
            <Title>Now let&apos;s take a couple for your measurements.</Title>
            <Body muted>One from the front, one from the side, standing straight with arms slightly out. It&apos;s easiest if someone else holds the phone.</Body>
            <PhotoSlot title="Front" uri={photos.front} onPhoto={(uri) => setPhoto('front', uri)} />
            <PhotoSlot title="Side" uri={photos.side} onPhoto={(uri) => setPhoto('side', uri)} />
            <Card>
              <Practice />
              {EXAMPLE_MEASUREMENTS.map((m) => (
                <View key={m.label} style={styles.row}>
                  <Body>{m.label}</Body>
                  <Body>{m.value}</Body>
                </View>
              ))}
              <Body muted>Example numbers. Your photos are saved; the measuring tool from Bespoke Measure will read them later.</Body>
            </Card>
            <Button
              label={photos.front && photos.side ? 'Continue' : 'Skip the photos for now'}
              kind={photos.front && photos.side ? 'primary' : 'secondary'}
              onPress={() => {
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
                <Body>Your palette: {EXAMPLE_PALETTE.season}.</Body>
                <View style={styles.swatches}>
                  {EXAMPLE_PALETTE.swatches.map((s, i) => (
                    <Animated.View key={s.hex} style={[styles.swatch, { transform: [{ scale: swatchIn[i] }] }]}>
                      <View style={[styles.dot, { backgroundColor: s.hex, borderColor: p.textMuted }]} />
                      <Text style={{ color: p.textMuted, fontSize: font.sm, textAlign: 'center' }}>{s.name}</Text>
                    </Animated.View>
                  ))}
                </View>
                <Body muted>The whole app now wears your colours. Even the whites changed to your warm ivory.</Body>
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
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: EXAMPLE_PALETTE.accent, opacity: wash.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.55, 0] }) }]} />
      )}
      {washing && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: EXAMPLE_PALETTE.base, opacity: wash }]} />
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
