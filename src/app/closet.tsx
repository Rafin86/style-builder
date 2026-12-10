import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';

import { GarmentThumb, useSharedLibrary } from '@/components/GarmentPhoto';
import { Body, Button, Card, Chip, Practice, Screen, Title } from '@/components/ui';
import { EXAMPLE_CLOSET_SCAN, LEVEL_ONE } from '@/logic/catalog';
import { type Garment, photoFor } from '@/logic/library';
import { itemById, levelProgress } from '@/logic/logic';
import type { ClosetFinding } from '@/logic/types';
import { getPhoto } from '@/services/camera';
import { OFFLINE_NOTE } from '@/services/config';
import { library } from '@/services/library';
import { type PieceReading, vision } from '@/services/vision';
import { useStyle } from '@/state/store';
import { radius, space, usePalette } from '@/state/theme';

/** Sent with each photo so the reading can name the staple it matches. */
const STAPLES = LEVEL_ONE.map((i) => `${i.id}: ${i.name}`).join('\n');

type Mode = 'menu' | 'film' | 'filming' | 'snap' | 'snapping' | 'tick';

const BUCKETS: { id: ClosetFinding['bucket']; label: string }[] = [
  { id: 'keep', label: 'Keep for level one' },
  { id: 'not-right', label: 'Not right for you' },
  { id: 'later', label: 'Save for a later level' },
];

export default function Closet() {
  const p = usePalette();
  const [mode, setMode] = useState<Mode>('menu');
  const [filmed, setFilmed] = useState(false);
  const [snap, setSnap] = useState<{ garment: Garment; reading: PieceReading } | null>(null);
  const [staple, setStaple] = useState<string | null>(null);
  const [share, setShare] = useState(false);
  const [snapNote, setSnapNote] = useState<string | null>(null);
  const owned = useStyle((s) => s.owned);
  const garments = useStyle((s) => s.garments);
  const addGarment = useStyle((s) => s.addGarment);
  const shareGarment = useStyle((s) => s.shareGarment);
  const shared = useSharedLibrary();
  const setOwned = useStyle((s) => s.setOwned);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const finishCloset = useStyle((s) => s.finishCloset);

  useEffect(() => {
    if (mode === 'filming') {
      const id = setTimeout(() => {
        setFilmed(true);
        setMode('film');
      }, 2600);
      return () => clearTimeout(id);
    }
  }, [mode]);

  /** One piece: a photo with the camera (or from his photos), read, then kept in his garment library. */
  const snapPiece = async (camera: boolean) => {
    setSnapNote(null);
    const got = await getPhoto({ camera });
    if (!got) return;
    if ('error' in got) {
      setSnapNote(got.error);
      return;
    }
    setMode('snapping');
    try {
      const reading = await vision.readPiece(got.photo, STAPLES);
      const garment = await library.addFromPhoto(got.photo, reading);
      setSnap({ garment, reading });
      setStaple(garment.itemId);
      setShare(false);
    } catch (e) {
      setSnapNote(e instanceof Error ? e.message : 'That photo did not work. Try again.');
    }
    setMode('snap');
  };

  const keepSnap = () => {
    if (!snap) return;
    const item = staple ? itemById(staple) : undefined;
    const g: Garment = { ...snap.garment, itemId: item?.id ?? null, slot: item?.slot ?? snap.garment.slot, name: item && !snap.garment.itemId ? item.name : snap.garment.name };
    addGarment(g);
    if (share) {
      shareGarment(g.id, true);
      library.syncStatus({ ...g, status: 'pending' }).catch(() => {});
    }
    if (item) setOwned(item.id, g.colourHex ?? item.colour, false);
    setSnap(null);
  };

  const dropSnap = () => {
    if (snap) library.remove(snap.garment).catch(() => {});
    setSnap(null);
  };

  const progress = levelProgress(owned);
  const addFinding = (f: ClosetFinding) => {
    const item = f.itemId ? itemById(f.itemId) : undefined;
    if (item) setOwned(item.id, item.colour, false);
  };

  return (
    <Screen>
      <Body muted>
        Level one: {progress.owned} of {progress.total} pieces · {garments.length} {garments.length === 1 ? 'photo' : 'photos'} in your library
      </Body>

      {mode === 'menu' && (
        <>
          <Title>What do you already have?</Title>
          <Body muted>Pick any way in. Photos you take go in your garment library.</Body>
          <Card onPress={() => setMode('film')}>
            <Practice />
            <Body>Film your closet</Body>
            <Body muted>Pan across your rails and shelves. The app sorts what it sees.</Body>
          </Card>
          <Card onPress={() => setMode('snap')}>
            <Body>Photograph single pieces</Body>
            <Body muted>One photo per item, laid flat or on a hanger. Each one goes in your garment library.</Body>
          </Card>
          <Card onPress={() => setMode('tick')}>
            <Body>Tick through level one</Body>
            <Body muted>Tap each piece you already own.</Body>
          </Card>
          <Button
            label={progress.complete ? 'See my level one' : 'Done, show me what’s missing'}
            onPress={() => {
              finishCloset();
              router.replace('/home');
            }}
          />
        </>
      )}

      {mode === 'filming' && (
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.xl }}>
          <View style={[styles.rec, { borderColor: p.accent }]} />
          <ActivityIndicator color={p.text} />
          <Body center>Recording your closet… sorting what it sees</Body>
        </View>
      )}

      {mode === 'film' && (
        <>
          <Title>Film your closet</Title>
          <Practice />
          {!filmed ? (
            <>
              <Body muted>Filming isn&apos;t live yet. Tap to run an example scan of a made-up closet, or photograph single pieces for real.</Body>
              <Button label="Run the example scan" onPress={() => setMode('filming')} />
            </>
          ) : (
            <>
              {BUCKETS.map((b) => (
                <Card key={b.id}>
                  <Body>{b.label}</Body>
                  {EXAMPLE_CLOSET_SCAN.filter((f) => f.bucket === b.id).map((f) => (
                    <Body key={f.name} muted>
                      • {f.name}: {f.reason}
                    </Body>
                  ))}
                </Card>
              ))}
              <Button
                label="Add the keepers"
                onPress={() => {
                  EXAMPLE_CLOSET_SCAN.filter((f) => f.bucket === 'keep').forEach(addFinding);
                  setMode('menu');
                }}
              />
            </>
          )}
          <Button label="Back" kind="secondary" onPress={() => setMode('menu')} />
        </>
      )}

      {mode === 'snapping' && (
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.xl }}>
          <ActivityIndicator color={p.text} />
          <Body center>Looking at the photo…</Body>
        </View>
      )}

      {mode === 'snap' && (
        <>
          <Title>Photograph single pieces</Title>
          {!snap ? (
            <>
              <Body muted>Lay the piece flat or hang it up, in good light, with nobody in the shot.</Body>
              <Button label="Take a photo" onPress={() => snapPiece(true)} />
              <Button label="Pick a photo" kind="secondary" onPress={() => snapPiece(false)} />
              {snapNote && <Body muted>{snapNote}</Body>}
              {vision.mode === 'sample' && (
                <Card>
                  <Practice />
                  <Body muted>Until the AI service is connected, the app guesses with a sample answer. Pick the right piece below the photo and it&apos;s saved with your photo.</Body>
                </Card>
              )}
            </>
          ) : (
            <>
              <Card>
                <Image source={{ uri: snap.garment.image }} style={styles.snap} accessibilityLabel={snap.garment.name} />
                <Body>{snap.garment.name}</Body>
                <Body muted>{vision.mode === 'sample' ? OFFLINE_NOTE : snap.reading.reason}</Body>
              </Card>
              <Body>Which level one piece is it?</Body>
              <View style={styles.chips}>
                {LEVEL_ONE.map((i) => (
                  <Chip key={i.id} label={i.name} selected={staple === i.id} onPress={() => setStaple(staple === i.id ? null : i.id)} />
                ))}
                <Chip label="None of these" selected={staple === null} onPress={() => setStaple(null)} />
              </View>
              {snap.garment.garmentOnly ? (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: share }}
                  onPress={() => setShare(!share)}
                  style={[styles.tick, { backgroundColor: p.surface, borderColor: share ? p.accent : p.surfaceRaised }]}>
                  <View style={{ flex: 1 }}>
                    <Body>Offer it to the shared library</Body>
                    <Body muted>Other people could see this photo once it&apos;s reviewed. Off by default.</Body>
                  </View>
                  <View style={[styles.box, { borderColor: share ? p.accent : p.textMuted, backgroundColor: share ? p.accent : 'transparent' }]} />
                </Pressable>
              ) : (
                <Body muted>This photo stays private, because it may show a person.</Body>
              )}
              <Button label="Keep it" onPress={keepSnap} />
              <Button label="Retake" kind="secondary" onPress={dropSnap} />
            </>
          )}
          <Button
            label="Back"
            kind="secondary"
            onPress={() => {
              dropSnap();
              setMode('menu');
            }}
          />
        </>
      )}

      {mode === 'tick' && (
        <>
          <Title>Tick what you own</Title>
          {LEVEL_ONE.map((i) => {
            const have = Boolean(owned[i.id]);
            return (
              <Pressable
                key={i.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: have }}
                onPress={() => (have ? unsetOwned(i.id) : setOwned(i.id, i.colour, false))}
                style={[styles.tick, { backgroundColor: p.surface, borderColor: have ? p.accent : p.surfaceRaised }]}>
                <GarmentThumb garment={photoFor(i.id, garments, shared)} colour={i.colour} size={48} />
                <View style={{ flex: 1 }}>
                  <Body>{i.name}</Body>
                  <Body muted>{i.why}</Body>
                </View>
                <View style={[styles.box, { borderColor: have ? p.accent : p.textMuted, backgroundColor: have ? p.accent : 'transparent' }]} />
              </Pressable>
            );
          })}
          <Button label="Done" onPress={() => setMode('menu')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tick: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1.5 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2 },
  rec: { width: 18, height: 18, borderRadius: 9, borderWidth: 6 },
  snap: { width: '100%', aspectRatio: 1, borderRadius: radius.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
