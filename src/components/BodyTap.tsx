import { File } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';

import { Button, H1, Label } from '@/components/ui';
import type { Pt } from '@/logic/body';
import { decodeDc } from '@/logic/jpegDc';
import { useTheme } from '@/state/theme';

export type TapSpot<K extends string> = { key: K; title: string; tip: string };

const ZOOM = 3;
const LOUPE_H = 130;

/** The photo's size as shown (after rotation). Reads it from the JPEG; falls back to the image loader for other files. */
async function photoSize(uri: string): Promise<{ W: number; H: number }> {
  try {
    const img = decodeDc(await new File(uri).bytes());
    return { W: img.shownWidth, H: img.shownHeight };
  } catch {
    return new Promise((resolve, reject) => Image.getSize(uri, (W, H) => resolve({ W, H }), reject));
  }
}

/**
 * Steps through a list of points to tap on a full-body photo. The photo is sized to fit most of the screen,
 * with a close-up below to fine-tune each tap. Points come back in the photo's own pixels.
 */
export function BodyTap<K extends string>({
  uri,
  label,
  spots,
  check,
  onDone,
  onRetake,
}: {
  uri: string;
  label: string;
  spots: TapSpot<K>[];
  /** Returns a problem to show, or null, given the taps so far and the photo's height. */
  check?: (taps: Partial<Record<K, Pt>>, H: number) => string | null;
  onDone: (taps: Record<K, Pt>, H: number) => void;
  onRetake: () => void;
}) {
  const t = useTheme();
  const win = useWindowDimensions();
  const [size, setSize] = useState<{ W: number; H: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [i, setI] = useState(0);
  const [taps, setTaps] = useState<Partial<Record<K, Pt>>>({});
  const [boxW, setBoxW] = useState(0);
  const [loupeW, setLoupeW] = useState(0);

  useEffect(() => {
    // A new photo gets a new component (the screen gives it a new key), so nothing here needs resetting.
    let live = true;
    (async () => {
      try {
        await new Promise((r) => setTimeout(r, 50));
        const s = await photoSize(uri);
        if (live) setSize(s);
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [uri]);

  if (failed) {
    return (
      <View style={{ gap: 18 }}>
        <H1>{"I couldn't open this photo"}</H1>
        <Button title="Take it again" onPress={onRetake} />
      </View>
    );
  }
  if (!size) {
    return (
      <View style={{ alignItems: 'center', gap: 14, paddingVertical: 60 }}>
        <ActivityIndicator size="large" color={t.ink} />
        <Text style={{ color: t.mute, fontSize: 15 }}>Opening your photo</Text>
      </View>
    );
  }

  // Fit the whole body on screen: no taller than about half the screen, so the close-up and buttons stay in view.
  const maxH = win.height * 0.5;
  const w = boxW ? Math.min(boxW, (maxH * size.W) / size.H) : 0;
  const h = w ? (w * size.H) / size.W : 0;
  const spot = spots[i];
  const current = taps[spot.key];
  const problem = check ? check(taps, size.H) : null;
  const last = i === spots.length - 1;

  const place = (x: number, y: number) => {
    setTaps((p) => ({ ...p, [spot.key]: { x: Math.min(size.W, Math.max(0, x)), y: Math.min(size.H, Math.max(0, y)) } }));
  };
  const onPhoto = (e: GestureResponderEvent) => {
    if (!w) return;
    place((e.nativeEvent.locationX / w) * size.W, (e.nativeEvent.locationY / h) * size.H);
  };

  // Close-up: the photo drawn ZOOM times bigger, slid so the current tap sits in the middle.
  const bigW = w * ZOOM;
  const bigH = h * ZOOM;
  const cu = current ? current.x / size.W : 0;
  const cv = current ? current.y / size.H : 0;
  const left = loupeW / 2 - cu * bigW;
  const top = LOUPE_H / 2 - cv * bigH;
  const onLoupe = (e: GestureResponderEvent) => {
    if (!current || !bigW) return;
    place(((e.nativeEvent.locationX - left) / bigW) * size.W, ((e.nativeEvent.locationY - top) / bigH) * size.H);
  };

  const next = () => {
    if (!current || problem) return;
    if (last) onDone(taps as Record<K, Pt>, size.H);
    else setI(i + 1);
  };

  return (
    <View style={{ gap: 14 }}>
      <Label>{`${label} · point ${i + 1} of ${spots.length}`}</Label>
      <H1>{spot.title}</H1>
      <Text style={{ color: t.mute, fontSize: 13, lineHeight: 19 }}>{spot.tip}</Text>

      <View onLayout={(e) => setBoxW(e.nativeEvent.layout.width)} style={{ width: '100%', alignItems: 'center' }}>
        {w ? (
          <Pressable onPress={onPhoto} accessibilityLabel={`Your photo. ${spot.title}.`} style={{ width: w, height: h, borderRadius: 3, overflow: 'hidden' }}>
            <Image source={{ uri }} style={{ width: w, height: h }} resizeMode="cover" />
            {spots.map((s, n) => {
              const p = taps[s.key];
              if (!p) return null;
              const on = n === i;
              const r = on ? 9 : 6;
              return (
                <View
                  key={s.key}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: (p.x / size.W) * w - r,
                    top: (p.y / size.H) * h - r,
                    width: r * 2,
                    height: r * 2,
                    borderRadius: r,
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    backgroundColor: on ? t.a1 : t.a2,
                    elevation: 3,
                  }}
                />
              );
            })}
          </Pressable>
        ) : null}
      </View>

      {current ? (
        <View style={{ gap: 6 }}>
          <Label>Close-up: tap again to fine-tune</Label>
          <Pressable onLayout={(e) => setLoupeW(e.nativeEvent.layout.width)} onPress={onLoupe} style={{ width: '100%', height: LOUPE_H, overflow: 'hidden', borderRadius: 3, backgroundColor: t.surface }}>
            {loupeW ? <Image source={{ uri }} style={{ position: 'absolute', left, top, width: bigW, height: bigH }} resizeMode="cover" /> : null}
            <View pointerEvents="none" style={{ position: 'absolute', left: loupeW / 2 - 1, top: 0, width: 2, height: LOUPE_H, backgroundColor: '#ffffff', opacity: 0.8 }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: LOUPE_H / 2 - 1, width: loupeW, height: 2, backgroundColor: '#ffffff', opacity: 0.8 }} />
          </Pressable>
        </View>
      ) : null}

      {problem ? <Text style={{ color: t.ink, fontSize: 13, lineHeight: 19 }}>{problem}</Text> : null}

      <Button title={!current ? 'Tap the photo first' : last ? 'Done with this photo' : 'Next point'} disabled={!current || !!problem} onPress={next} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {i > 0 ? (
          <Text onPress={() => setI(i - 1)} style={{ color: t.a1, fontSize: 13 }}>
            Back a point
          </Text>
        ) : (
          <View />
        )}
        <Text onPress={onRetake} style={{ color: t.mute, fontSize: 13 }}>
          Retake this photo
        </Text>
      </View>
    </View>
  );
}
