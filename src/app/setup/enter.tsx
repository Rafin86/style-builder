import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text } from 'react-native';

import { TailorNote } from '@/components/TailorNote';
import { Button, Field, H1 } from '@/components/ui';
import type { Measurements } from '@/logic/types';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

const STEPS: { key: keyof Measurements; label: string; how: string }[] = [
  { key: 'chest', label: 'Chest', how: 'Under the arms, around the fullest part. Arms down, breathing normally.' },
  { key: 'waist', label: 'Waist', how: 'Natural waist, just above the belly button. One finger under the tape.' },
  { key: 'hips', label: 'Hips', how: 'Feet together, around the fullest part of the seat.' },
  { key: 'inseam', label: 'Inseam', how: 'Shoes off, from the top of the inner thigh down to the ankle bone.' },
  { key: 'neck', label: 'Neck', how: "About an inch below the Adam's apple. Two fingers under the tape." },
  { key: 'sleeve', label: 'Sleeve', how: 'From the back of the neck, over the shoulder, down to the wrist bone. Arm relaxed.' },
  { key: 'shoulders', label: 'Shoulders', how: 'From the bony tip of one shoulder across the back to the other, without shrugging.' },
];

export default function Enter() {
  const t = useTheme();
  const { mode, tape } = useLocalSearchParams<{ mode?: string; tape?: string }>();
  const stored = useStore((s) => s.measurements);
  const setupDone = useStore((s) => s.setupDone);
  const set = useStore((s) => s.set);
  const award = useStore((s) => s.award);
  const [m, setM] = useState<Measurements>(stored);
  const filled = STEPS.every((s) => m[s.key].trim() !== '');
  const next = () => {
    set({ measurements: m, measuredFrom: mode === 'check' ? 'photo' : 'tape' });
    award('measure');
    if (setupDone) go.back();
    else go.replace('/setup/capsule');
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 20 }} keyboardShouldPersistTaps="handled">
        <H1>{mode === 'check' ? 'Check your measurements' : 'Enter your measurements'}</H1>
        <Text style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>
          {mode === 'check'
            ? `Worked out from your taps${tape === '1' ? ' and matched to your tape waist' : ''}. Change any number that looks off.`
            : 'In inches. Use a soft tape, stand relaxed, snug not tight. A helper makes shoulders, sleeve and inseam easier.'}
        </Text>
        {mode === 'check' ? <TailorNote /> : null}
        {STEPS.map((s) => (
          <Field key={s.key} label={s.label} hint={s.how} value={m[s.key]} onChange={(v) => setM({ ...m, [s.key]: v })} />
        ))}
        <Button title="Next" disabled={!filled} onPress={next} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
