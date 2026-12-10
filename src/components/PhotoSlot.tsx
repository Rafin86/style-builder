import { useState } from 'react';
import { Image, Text, View } from 'react-native';

import { Body, Button, Card } from '@/components/ui';
import { type Capture, captureProblem, choosePhoto, takePhoto } from '@/logic/camera';
import { font, radius, space, usePalette } from '@/state/theme';

interface Props {
  /** What the photo is of, like "Your picture" or "Front". */
  title: string;
  /** A line under the title on how to take it. */
  hint?: string;
  uri: string | null;
  /** The selfie camera rather than the back one. */
  front?: boolean;
  /** Tall for a person, square for a piece of clothing. */
  shape?: 'portrait' | 'square';
  onPhoto: (uri: string) => void;
}

/** One photo to take with the camera, or to pick from the ones he has, with the result shown. */
export function PhotoSlot({ title, hint, uri, front, shape = 'portrait', onPhoto }: Props) {
  const p = usePalette();
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (get: () => Promise<Capture>) => {
    setBusy(true);
    setProblem(null);
    const c = await get();
    setBusy(false);
    if (c.ok) onPhoto(c.uri);
    else setProblem(captureProblem(c));
  };

  const w = shape === 'portrait' ? 150 : 180;
  const h = shape === 'portrait' ? 200 : 180;

  return (
    <Card>
      <Text style={{ color: p.text, fontSize: font.md, fontWeight: '700' }}>{title}</Text>
      {hint && <Body muted>{hint}</Body>}
      <View style={{ alignItems: 'center', paddingVertical: space.sm }}>
        {uri ? (
          <Image source={{ uri }} style={{ width: w, height: h, borderRadius: radius.md }} accessibilityLabel={`${title}, the photo you took`} />
        ) : (
          <View style={{ width: w, height: h, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: p.textMuted, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: p.textMuted }}>No photo yet</Text>
          </View>
        )}
      </View>
      <Button label={uri ? 'Take it again' : 'Open the camera'} kind={uri ? 'secondary' : 'primary'} disabled={busy} onPress={() => run(() => takePhoto({ front }))} />
      <Button label="Choose a photo I have" kind="secondary" disabled={busy} onPress={() => run(choosePhoto)} />
      {problem && <Body muted>{problem}</Body>}
    </Card>
  );
}
