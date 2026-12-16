import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { BodyTap, type TapSpot } from '@/components/BodyTap';
import { PaletteSvg, type SvgName } from '@/components/PaletteSvg';
import { TailorNote } from '@/components/TailorNote';
import { Body, Button, Card, Field, H1, Label } from '@/components/ui';
import {
  estimateBody,
  headHeelOk,
  heightFrom,
  looksOff,
  toMeasurements,
  withTapeWaist,
  type BodyEstimate,
  type FrontKey,
  type FrontTaps,
  type Pt,
  type SideKey,
} from '@/logic/body';
import { choosePhoto, takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

const FRONT_LABEL = 'Front silhouette: standing straight, facing the camera, arms slightly out from the body';
const SIDE_LABEL = 'Side silhouette: standing straight, side on to the camera, arms down';

const FRONT_SPOTS: TapSpot<FrontKey>[] = [
  { key: 'head', title: 'Tap the top of your head', tip: 'The top of your head itself, not the top of your hair if it stands up.' },
  { key: 'heel', title: 'Tap the floor at your heels', tip: 'Where your heels meet the floor.' },
  { key: 'neckA', title: 'Neck: tap one side', tip: 'The edge of your neck, about halfway between your jaw and your collarbone.' },
  { key: 'neckB', title: 'Neck: tap the other side', tip: 'Same height, on the other edge of your neck.' },
  { key: 'shoulderA', title: 'Shoulder: tap one tip', tip: 'The bony point at the outer edge of your shoulder, where the arm starts.' },
  { key: 'shoulderB', title: 'Shoulder: tap the other tip', tip: 'The same point on your other shoulder.' },
  { key: 'chestA', title: 'Chest: tap one side', tip: 'The edge of your body just under the armpit, not your arm.' },
  { key: 'chestB', title: 'Chest: tap the other side', tip: 'Same height, on the other side of your body.' },
  { key: 'waistA', title: 'Waist: tap one side', tip: 'The narrowest part of your middle, just above the belly button.' },
  { key: 'waistB', title: 'Waist: tap the other side', tip: 'Same height, on the other side.' },
  { key: 'hipsA', title: 'Hips: tap one side', tip: 'The widest part around your seat.' },
  { key: 'hipsB', title: 'Hips: tap the other side', tip: 'Same height, on the other side.' },
  { key: 'crotch', title: 'Tap where your legs meet', tip: 'The top of the inside of your legs. This sets your inseam.' },
  { key: 'wrist', title: 'Tap one wrist', tip: 'The bone on the outside of your wrist, on either arm. This sets your sleeve.' },
];
const SIDE_SPOTS: TapSpot<SideKey>[] = [
  { key: 'head', title: 'Tap the top of your head', tip: 'The top of your head itself, not the top of your hair if it stands up.' },
  { key: 'heel', title: 'Tap the floor at your heels', tip: 'Where your heels meet the floor.' },
  { key: 'neckFront', title: 'Neck: tap the front', tip: 'The front of your neck, about halfway between your jaw and your collarbone.' },
  { key: 'neckBack', title: 'Neck: tap the back', tip: 'The back of your neck at the same height.' },
  { key: 'chestFront', title: 'Chest: tap the front', tip: 'The front of your chest at its fullest, level with your armpits.' },
  { key: 'chestBack', title: 'Chest: tap the back', tip: 'Your back at the same height.' },
  { key: 'waistFront', title: 'Waist: tap the front', tip: 'The front of your middle, just above the belly button.' },
  { key: 'waistBack', title: 'Waist: tap the back', tip: 'Your back at the same height.' },
  { key: 'hipsFront', title: 'Hips: tap the front', tip: 'The front of your body, level with the fullest part of your seat.' },
  { key: 'hipsBack', title: 'Hips: tap the back', tip: 'The fullest part of your seat.' },
];

const PAIRS: [string, string][] = [
  ['neckA', 'neckB'],
  ['shoulderA', 'shoulderB'],
  ['chestA', 'chestB'],
  ['waistA', 'waistB'],
  ['hipsA', 'hipsB'],
  ['neckFront', 'neckBack'],
  ['chestFront', 'chestBack'],
  ['waistFront', 'waistBack'],
  ['hipsFront', 'hipsBack'],
];

/** Problems worth fixing before moving on: the scale, or two taps on the same spot. */
function checkTaps(taps: Partial<Record<string, Pt>>, H: number): string | null {
  const { head, heel } = taps;
  if (head && heel && !headHeelOk(head, heel, H)) return 'The top of your head needs to be well above your heels. Try those two points again.';
  for (const [a, b] of PAIRS) {
    const pa = taps[a];
    const pb = taps[b];
    if (pa && pb && Math.abs(pa.x - pb.x) < H * 0.005) return 'Those two taps are on the same spot. Tap the other side.';
  }
  return null;
}

type Step = 'start' | 'height' | 'frontPhoto' | 'frontTap' | 'sidePhoto' | 'sideTap' | 'tape';

export default function Measure() {
  const t = useTheme();
  const s = useStore();
  const [step, setStep] = useState<Step>('start');
  const [feet, setFeet] = useState(s.heightIn ? String(Math.floor(s.heightIn / 12)) : '');
  const [inches, setInches] = useState(s.heightIn ? String(s.heightIn % 12) : '');
  const [front, setFront] = useState<FrontTaps | null>(null);
  const [estimate, setEstimate] = useState<BodyEstimate | null>(null);
  const [tape, setTape] = useState('');
  const [round, setRound] = useState(0);
  const height = heightFrom(feet, inches);

  const getPhoto = async (pick: boolean) => (pick ? choosePhoto() : takePhoto());
  const gotFront = async (pick: boolean) => {
    const uri = await getPhoto(pick);
    if (!uri) return;
    s.set({ measurePhoto: uri });
    setRound(round + 1);
    setStep('frontTap');
  };
  const gotSide = async (pick: boolean) => {
    const uri = await getPhoto(pick);
    if (!uri) return;
    s.set({ measureSidePhoto: uri });
    setRound(round + 1);
    setStep('sideTap');
  };
  const finish = (useTape: boolean) => {
    if (!estimate) return;
    const tapeWaist = Number(tape);
    const final = useTape && tapeWaist > 0 ? withTapeWaist(estimate, tapeWaist) : estimate;
    s.set({ measurements: toMeasurements(final), measuredFrom: 'photo' });
    router.push({ pathname: '/setup/enter', params: { mode: 'check', tape: useTape ? '1' : '0' } });
  };

  const figure = (name: SvgName, label: string, width: `${number}%`) => (
    <View accessible accessibilityLabel={label} style={{ width, aspectRatio: 700 / 1129, borderRadius: 3, overflow: 'hidden' }}>
      <PaletteSvg name={name} background={t.dark ? undefined : t.bg} />
    </View>
  );
  const photoButtons = (onPhoto: (pick: boolean) => void) => (
    <>
      <Button title="Open camera" onPress={() => onPhoto(false)} />
      <Text onPress={() => onPhoto(true)} style={{ color: t.a1, fontSize: 13, textAlign: 'center' }}>
        Someone already took it? Pick it from your photos
      </Text>
    </>
  );
  const wrap = (children: React.ReactNode) => (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );

  if (step === 'height') {
    return wrap(
      <>
        <Label>Before the photos</Label>
        <H1>How tall are you?</H1>
        <Body>Your height sets the scale for both photos, so the closer it is, the better the numbers. Shoes off.</Body>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Feet" value={feet} onChange={setFeet} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Inches" value={inches} onChange={setInches} />
          </View>
        </View>
        {feet !== '' && !height ? <Text style={{ color: t.ink, fontSize: 13 }}>Check that one: feet, then inches from 0 to 11.</Text> : null}
        <Button
          title="Next"
          disabled={!height}
          onPress={() => {
            s.set({ heightIn: height });
            setStep('frontPhoto');
          }}
        />
      </>,
    );
  }

  if (step === 'frontPhoto') {
    return wrap(
      <>
        <Label>Photo 1 of 2</Label>
        <H1>A full-length photo from the front</H1>
        <View style={{ alignItems: 'center' }}>{figure('front', FRONT_LABEL, '58%')}</View>
        <Body>Head to feet in the picture, facing the camera, arms a little out from your sides so there is a gap at your waist.</Body>
        {photoButtons(gotFront)}
      </>,
    );
  }

  if (step === 'frontTap' && s.measurePhoto) {
    return wrap(
      <BodyTap<FrontKey>
        key={`front${round}`}
        uri={s.measurePhoto}
        label="Front photo"
        spots={FRONT_SPOTS}
        check={checkTaps}
        onRetake={() => setStep('frontPhoto')}
        onDone={(taps) => {
          setFront(taps);
          setStep('sidePhoto');
        }}
      />,
    );
  }

  if (step === 'sidePhoto') {
    return wrap(
      <>
        <Label>Photo 2 of 2</Label>
        <H1>Now one from the side</H1>
        <View style={{ alignItems: 'center' }}>{figure('side', SIDE_LABEL, '58%')}</View>
        <Body>Turn side on to the camera, head to feet in the picture, arms hanging naturally.</Body>
        {photoButtons(gotSide)}
      </>,
    );
  }

  if (step === 'sideTap' && s.measureSidePhoto) {
    return wrap(
      <BodyTap<SideKey>
        key={`side${round}`}
        uri={s.measureSidePhoto}
        label="Side photo"
        spots={SIDE_SPOTS}
        check={checkTaps}
        onRetake={() => setStep('sidePhoto')}
        onDone={(taps) => {
          if (!front || !s.heightIn) return;
          setEstimate(estimateBody(front, taps, s.heightIn));
          setStep('tape');
        }}
      />,
    );
  }

  if (step === 'tape' && estimate) {
    const off = looksOff(estimate);
    const tapeOk = Number(tape) >= 20 && Number(tape) <= 70;
    return wrap(
      <>
        <Label>One last check</Label>
        <H1>Got a tape measure?</H1>
        <Body>
          {`From your photos, your waist comes to about ${Math.round(estimate.waist * 2) / 2} inches. If you measure it with a soft tape, the app uses that number and adjusts your chest, hips and neck to match.`}
        </Body>
        {off.length ? (
          <Text style={{ color: t.ink, fontSize: 13, lineHeight: 19 }}>
            {`Your ${off.join(', ')} came out unusual, so a tap may have landed in the wrong spot. You can redo the taps, or fix the number on the next screen.`}
          </Text>
        ) : null}
        <Field label="Waist with a tape, in inches" hint="Around your natural waist, just above the belly button. Snug, not tight." value={tape} onChange={setTape} />
        <Button title="Use my tape number" disabled={!tapeOk} onPress={() => finish(true)} />
        <Button title="Skip, I don't have a tape" outline onPress={() => finish(false)} />
        <Text
          onPress={() => {
            setRound(round + 1);
            setStep('frontTap');
          }}
          style={{ color: t.a1, fontSize: 13, textAlign: 'center' }}>
          Redo the taps
        </Text>
        <TailorNote short />
      </>,
    );
  }

  return wrap(
    <>
      <H1>Your measurements</H1>
      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
        {figure('front', FRONT_LABEL, '46%')}
        {figure('side', SIDE_LABEL, '46%')}
      </View>
      <Body>Two full-length photos, then you tap a few points on each. The app works out your numbers from those taps, right here on your phone.</Body>
      <View style={{ gap: 10 }}>
        {[
          'Wear fitted clothes, shoes off',
          'Stand against a plain wall, head to feet in the picture',
          'Have someone hold the phone at waist height, about 8 feet away, or prop it up and use the timer',
        ].map((line, n) => (
          <View key={line} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <Text style={{ color: t.mute, fontSize: 13, width: 16 }}>{n + 1}</Text>
            <View style={{ flex: 1 }}>
              <Body>{line}</Body>
            </View>
          </View>
        ))}
      </View>
      <Button title="Start" onPress={() => setStep('height')} />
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
          Photo measurements are estimates. For an exact fit, have a tailor measure you, then enter those numbers.
        </Text>
      </Card>
    </>,
  );
}
