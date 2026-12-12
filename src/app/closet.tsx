import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';

import { PhotoSlot } from '@/components/PhotoSlot';
import { PieceIcon } from '@/components/PieceIcon';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { captureProblem, recordVideo } from '@/logic/camera';
import { EXAMPLE_CLOSET_SCAN, LEVEL_ONE } from '@/logic/catalog';
import { levelProgress } from '@/logic/logic';
import type { ClosetFinding } from '@/logic/types';
import { pieceAdded } from '@/state/feedback';
import { useStyle } from '@/state/store';
import { radius, space, usePalette } from '@/state/theme';

type Mode = 'menu' | 'film' | 'example' | 'filming' | 'snap' | 'tick';

const BUCKETS: { id: ClosetFinding['bucket']; label: string }[] = [
  { id: 'keep', label: 'Keep for level one' },
  { id: 'not-right', label: 'Not right for you' },
  { id: 'later', label: 'Save for a later level' },
];

/** His closet video, with play controls, to look back at while he ticks what he has. */
function ClosetVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (pl) => {
    pl.loop = false;
  });
  return <VideoView player={player} style={styles.video} contentFit="contain" nativeControls />;
}

export default function Closet() {
  const p = usePalette();
  const [mode, setMode] = useState<Mode>('menu');
  const [filmed, setFilmed] = useState(false);
  const [snapUri, setSnapUri] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const owned = useStyle((s) => s.owned);
  const photos = useStyle((s) => s.photos);
  const setPhoto = useStyle((s) => s.setPhoto);
  const setItemPhoto = useStyle((s) => s.setItemPhoto);
  const setOwned = useStyle((s) => s.setOwned);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const finishCloset = useStyle((s) => s.finishCloset);

  useEffect(() => {
    if (mode === 'filming') {
      const id = setTimeout(() => {
        setFilmed(true);
        setMode('example');
      }, 2600);
      return () => clearTimeout(id);
    }
  }, [mode]);

  const progress = levelProgress(owned);
  const film = async () => {
    setProblem(null);
    const c = await recordVideo();
    if (c.ok) setPhoto('closetVideo', c.uri);
    else setProblem(captureProblem(c));
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <Body muted>
          Level one: {progress.owned} of {progress.total} pieces
        </Body>
      </View>

      {mode === 'menu' && (
        <>
          <Title>What do you already have?</Title>
          <Body muted>Pick any way in. Everything you add counts toward level one.</Body>
          <Card onPress={() => setMode('film')}>
            <Body>Film your closet</Body>
            <Body muted>Pan across your rails and shelves, then tick what you have.</Body>
          </Card>
          <Card
            onPress={() => {
              setSnapUri(null);
              setAdded(null);
              setMode('snap');
            }}>
            <Body>Snap single pieces</Body>
            <Body muted>One photo per piece, then say which piece it is.</Body>
          </Card>
          <Card onPress={() => setMode('tick')}>
            <Body>Tick through level one</Body>
            <Body muted>Tap each piece you already own.</Body>
          </Card>
          <Button
            label={progress.complete ? 'See him dressed' : 'Done, show me what’s missing'}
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
          {photos.closetVideo ? (
            <>
              <ClosetVideo uri={photos.closetVideo} />
              <Button label="Now tick what you saw" onPress={() => setMode('tick')} />
              <Button label="Film it again" kind="secondary" onPress={film} />
            </>
          ) : (
            <>
              <Body muted>Open your closet, then pan slowly across your rails and shelves. Up to a minute.</Body>
              <Button label="Start filming" onPress={film} />
            </>
          )}
          {problem && <Body muted>{problem}</Body>}
          <Card>
            <Practice />
            <Body muted>Sorting the video for you isn&apos;t built yet. Your video is saved on your phone, and you tick what&apos;s in it.</Body>
            <Button label="See an example of the sorting" kind="secondary" onPress={() => setMode(filmed ? 'example' : 'filming')} />
          </Card>
          <Button label="Back" kind="secondary" onPress={() => setMode('menu')} />
        </>
      )}

      {mode === 'example' && (
        <>
          <Title>Example sort</Title>
          <Practice />
          <Body muted>A made-up closet, to show what the sorting will look like.</Body>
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
          <Button label="Back" kind="secondary" onPress={() => setMode('film')} />
        </>
      )}

      {mode === 'snap' && (
        <>
          <Title>Snap single pieces</Title>
          {added && <Body>Added: {added}. Snap the next one, or go back.</Body>}
          <PhotoSlot title="Your piece" hint="Lay it flat or hang it up, in good light." uri={snapUri} shape="square" onPhoto={setSnapUri} />
          {snapUri && (
            <>
              <Title>Which piece is this?</Title>
              <Body muted>The app can&apos;t recognise clothes from a photo yet, so tap the piece it is.</Body>
              {LEVEL_ONE.map((i) => (
                <Pressable
                  key={i.id}
                  accessibilityRole="button"
                  onPress={() => {
                    setOwned(i.id, i.colour, false);
                    pieceAdded();
                    setItemPhoto(i.id, snapUri);
                    setAdded(i.name);
                    setSnapUri(null);
                  }}
                  style={[styles.tick, { backgroundColor: p.surface, borderColor: p.surfaceRaised }]}>
                  <PieceIcon slot={i.slot} colour={i.colour} outline={p.textMuted} />
                  <View style={{ flex: 1 }}>
                    <Body>{i.name}</Body>
                  </View>
                </Pressable>
              ))}
            </>
          )}
          <Button label="Back" kind="secondary" onPress={() => setMode('menu')} />
        </>
      )}

      {mode === 'tick' && (
        <>
          <Title>Tick what you own</Title>
          {photos.closetVideo && <ClosetVideo uri={photos.closetVideo} />}
          {LEVEL_ONE.map((i) => {
            const have = Boolean(owned[i.id]);
            return (
              <Pressable
                key={i.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: have }}
                onPress={() => {
                  if (have) unsetOwned(i.id);
                  else {
                    setOwned(i.id, i.colour, false);
                    pieceAdded();
                  }
                }}
                style={[styles.tick, { backgroundColor: p.surface, borderColor: have ? p.accent : p.surfaceRaised }]}>
                {photos.items[i.id] ? (
                  <Image source={{ uri: photos.items[i.id] }} style={styles.thumb} accessibilityLabel={`Your photo of the ${i.name}`} />
                ) : (
                  <PieceIcon slot={i.slot} colour={i.colour} outline={p.textMuted} />
                )}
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
  video: { width: '100%', aspectRatio: 9 / 16, maxHeight: 420, borderRadius: radius.md, backgroundColor: '#000' },
  thumb: { width: 44, height: 44, borderRadius: radius.sm },
});
