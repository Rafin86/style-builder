import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View, type GestureResponderEvent } from 'react-native';

import { Body, Button, H1, Label } from '@/components/ui';
import { decodeDc, sampleAt, type DcImage } from '@/logic/jpegDc';
import { SAMPLE_PALETTE } from '@/logic/palette';
import { hex, paperLooksOff, pickPalette, type Rgb } from '@/logic/season';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

type Spot = 'paper' | 'cheek' | 'hair' | 'eye';
type Tap = { u: number; v: number; rgb: Rgb };

const ORDER: Spot[] = ['paper', 'cheek', 'hair', 'eye'];
const ASK: Record<Spot, { title: string; tip: string; chip: string }> = {
  paper: { title: 'Tap the white paper', tip: 'This lets the app correct for the light in the room. Pick a plain part of the paper, away from shadows and your fingers.', chip: 'Paper' },
  cheek: { title: 'Tap your cheek', tip: 'Pick a plain spot, away from shine, shadow or beard.', chip: 'Cheek' },
  hair: { title: 'Tap your hair', tip: 'Pick the main colour, not a shiny streak or a dark root.', chip: 'Hair' },
  eye: { title: 'Tap the coloured part of your eye', tip: 'Use the close-up below to land right on the iris.', chip: 'Eye' },
};
// The eye is small, so it reads a smaller patch.
const RADIUS: Record<Spot, number> = { paper: 0.02, cheek: 0.015, hair: 0.015, eye: 0.004 };
const ZOOM = 4;

export default function TapColours() {
  const t = useTheme();
  const uri = useStore((s) => s.colourPhoto);
  const set = useStore((s) => s.set);
  const [img, setImg] = useState<DcImage | null>(null);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState<Spot>('paper');
  const [noPaper, setNoPaper] = useState(false);
  const [taps, setTaps] = useState<Partial<Record<Spot, Tap>>>({});
  const [w, setW] = useState(0);
  const [loupeW, setLoupeW] = useState(0);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (!uri) throw new Error('no photo');
        const data = await new File(uri).bytes();
        // Let the "Reading your photo" message draw before the work starts.
        await new Promise((r) => setTimeout(r, 50));
        const out = decodeDc(data);
        if (live) setImg(out);
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [uri]);

  const sample = () => {
    set({ palette: SAMPLE_PALETTE });
    router.replace({ pathname: '/setup/palette', params: { burst: '1' } });
  };

  if (failed || !uri) {
    return (
      <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 22 }}>
        <H1>{"I couldn't read the colours in this photo"}</H1>
        <Body>Try taking it again with the camera button. {"If it still won't read, you can carry on with the sample palette for now."}</Body>
        <Button title="Retake photo" onPress={() => router.replace('/setup/photo')} />
        <Button outline title="Use the sample palette" onPress={sample} />
      </ScrollView>
    );
  }

  if (!img) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <ActivityIndicator size="large" color={t.ink} />
        <Text style={{ color: t.mute, fontSize: 15 }}>Reading your photo</Text>
      </View>
    );
  }

  const h = w ? (w * img.shownHeight) / img.shownWidth : 0;
  const current = taps[step];

  const place = (spot: Spot, u: number, v: number) => {
    const uu = Math.min(1, Math.max(0, u));
    const vv = Math.min(1, Math.max(0, v));
    setTaps((p) => ({ ...p, [spot]: { u: uu, v: vv, rgb: sampleAt(img, uu, vv, RADIUS[spot]) } }));
  };
  const onPhoto = (e: GestureResponderEvent) => {
    if (!w) return;
    if (step === 'paper') setNoPaper(false);
    place(step, e.nativeEvent.locationX / w, e.nativeEvent.locationY / h);
  };

  // Close-up: the photo drawn ZOOM times bigger, slid so the current tap sits in the middle.
  const loupeH = 150;
  const bigW = w * ZOOM;
  const bigH = h * ZOOM;
  const left = current ? loupeW / 2 - current.u * bigW : 0;
  const top = current ? loupeH / 2 - current.v * bigH : 0;
  const onLoupe = (e: GestureResponderEvent) => {
    if (!current || !bigW) return;
    place(step, (e.nativeEvent.locationX - left) / bigW, (e.nativeEvent.locationY - top) / bigH);
  };

  const next = ORDER.find((s) => !taps[s] && !(s === 'paper' && noPaper));
  const allDone = !next;
  const confirm = () => {
    if (next) setStep(next);
  };
  const finish = () => {
    const { paper, cheek, hair, eye } = taps;
    if (!cheek || !hair || !eye) return;
    const p = pickPalette(cheek.rgb, hair.rgb, eye.rgb, noPaper ? undefined : paper?.rgb);
    set({ palette: { name: p.name, colours: p.colours, avoid: p.avoid, why: p.why, from: p.from } });
    router.replace({ pathname: '/setup/palette', params: { burst: '1' } });
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }}>
      <Label>{allDone ? 'All picked' : `Step ${ORDER.indexOf(step) + 1} of 4`}</Label>
      <H1>{allDone && step === 'eye' && current ? 'Ready to find your palette' : ASK[step].title}</H1>
      <Text style={{ color: t.mute, fontSize: 13, lineHeight: 19 }}>{ASK[step].tip}</Text>
      {step === 'paper' && current && paperLooksOff(current.rgb) ? (
        <Text style={{ color: t.ink, fontSize: 13, lineHeight: 19 }}>That spot looks too dark or too coloured for white paper. Try a brighter part of the paper.</Text>
      ) : null}
      {step === 'paper' && !current ? (
        <Pressable onPress={() => { setNoPaper(true); setStep(ORDER.find((s) => s !== 'paper' && !taps[s]) ?? 'cheek'); }} accessibilityRole="button">
          <Text style={{ color: t.a1, fontSize: 13, textDecorationLine: 'underline' }}>{"There's no paper in my photo"}</Text>
        </Pressable>
      ) : null}

      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ width: '100%' }}>
        {w ? (
          <Pressable onPress={onPhoto} accessibilityLabel={`Your photo. ${ASK[step].title}.`} style={{ width: w, height: h, borderRadius: 3, overflow: 'hidden' }}>
            <Image source={{ uri }} style={{ width: w, height: h }} resizeMode="cover" />
            {ORDER.map((s) => {
              const p = taps[s];
              if (!p) return null;
              const on = s === step;
              return (
                <View
                  key={s}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: p.u * w - 12,
                    top: p.v * h - 12,
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    borderWidth: on ? 3 : 2,
                    borderColor: '#ffffff',
                    backgroundColor: hex(p.rgb),
                    shadowColor: '#000',
                    shadowOpacity: 0.5,
                    shadowRadius: 3,
                    elevation: 3,
                  }}
                />
              );
            })}
          </Pressable>
        ) : null}
      </View>

      {current ? (
        <View style={{ gap: 8 }}>
          <Label>Close-up: tap again to fine-tune</Label>
          <Pressable onLayout={(e) => setLoupeW(e.nativeEvent.layout.width)} onPress={onLoupe} style={{ width: '100%', height: loupeH, overflow: 'hidden', borderRadius: 3, backgroundColor: t.surface }}>
            {loupeW ? <Image source={{ uri }} style={{ position: 'absolute', left, top, width: bigW, height: bigH }} resizeMode="cover" /> : null}
            <View pointerEvents="none" style={{ position: 'absolute', left: loupeW / 2 - 14, top: loupeH / 2 - 14, width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#ffffff' }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: loupeW / 2 - 15, top: loupeH / 2 - 15, width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: '#000000', opacity: 0.5 }} />
          </Pressable>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {ORDER.map((s) => {
          const p = taps[s];
          const on = s === step;
          return (
            <Pressable
              key={s}
              onPress={() => setStep(s)}
              accessibilityRole="button"
              accessibilityLabel={p ? `${ASK[s].chip} picked. Tap to change it.` : `${ASK[s].chip}, not picked yet`}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 7, borderRadius: 2, borderWidth: on ? 2 : 1, borderColor: on ? t.ink : t.line, backgroundColor: t.surface }}>
              <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: p ? hex(p.rgb) : 'transparent', borderWidth: 1, borderColor: t.mute }} />
              <View>
                <Text style={{ color: t.ink, fontSize: 13, fontWeight: '600' }}>{ASK[s].chip}</Text>
                <Text style={{ color: t.mute, fontSize: 11 }}>{p ? 'Re-tap' : s === 'paper' && noPaper ? 'Skipped' : 'To do'}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {allDone ? (
        <Button title="Find my palette" onPress={finish} />
      ) : (
        <Button title={current ? `Next: ${ASK[next!].chip.toLowerCase()}` : 'Tap the photo first'} disabled={!current || next === step} onPress={confirm} />
      )}
      <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18 }}>Your photo stays on your phone. The colours are worked out here, not sent anywhere.</Text>
    </ScrollView>
  );
}
