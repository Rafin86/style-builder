import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Avatar, outfitFrom } from '@/components/Avatar';
import { PieceIcon } from '@/components/PieceIcon';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { EXAMPLE_CLOSET_SCAN, EXAMPLE_SNAP, LEVEL_ONE } from '@/logic/catalog';
import { itemById, levelProgress } from '@/logic/logic';
import type { ClosetFinding } from '@/logic/types';
import { useStyle } from '@/state/store';
import { radius, space, usePalette } from '@/state/theme';

type Mode = 'menu' | 'film' | 'filming' | 'snap' | 'snapping' | 'tick';

const BUCKETS: { id: ClosetFinding['bucket']; label: string }[] = [
  { id: 'keep', label: 'Keep for level one' },
  { id: 'not-right', label: 'Not right for you' },
  { id: 'later', label: 'Save for a later level' },
];

export default function Closet() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const [mode, setMode] = useState<Mode>('menu');
  const [filmed, setFilmed] = useState(false);
  const [snapped, setSnapped] = useState(false);
  const owned = useStyle((s) => s.owned);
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
    if (mode === 'snapping') {
      const id = setTimeout(() => {
        setSnapped(true);
        setMode('snap');
      }, 1400);
      return () => clearTimeout(id);
    }
  }, [mode]);

  const progress = levelProgress(owned);
  const addFinding = (f: ClosetFinding) => {
    const item = f.itemId ? itemById(f.itemId) : undefined;
    if (item) setOwned(item.id, item.colour, false);
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center' }}>
        <Avatar palette={p} outfit={outfitFrom(owned, LEVEL_ONE)} size={Math.min(width * 0.3, 120)} />
        <Body muted>
          Level one: {progress.owned} of {progress.total} pieces
        </Body>
      </View>

      {mode === 'menu' && (
        <>
          <Title>What do you already have?</Title>
          <Body muted>Pick any way in. Everything you add goes on him.</Body>
          <Card onPress={() => setMode('film')}>
            <Practice />
            <Body>Film your closet</Body>
            <Body muted>Pan across your rails and shelves. The app sorts what it sees.</Body>
          </Card>
          <Card onPress={() => setMode('snap')}>
            <Practice />
            <Body>Snap single pieces</Body>
            <Body muted>One photo per item.</Body>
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
          <Practice />
          {!filmed ? (
            <>
              <Body muted>The real camera scan isn&apos;t live yet. Tap to run an example scan of a made-up closet.</Body>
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
          <Title>Snap single pieces</Title>
          <Practice />
          {!snapped ? (
            <>
              <Body muted>The real camera isn&apos;t live yet. Tap to use an example photo.</Body>
              <Button label="Use the example photo" onPress={() => setMode('snapping')} />
            </>
          ) : (
            <>
              <Card>
                <Body>Found: {EXAMPLE_SNAP.name}</Body>
                <Body muted>{EXAMPLE_SNAP.reason}. It fits level one.</Body>
              </Card>
              <Button
                label="Add it"
                onPress={() => {
                  addFinding(EXAMPLE_SNAP);
                  setMode('menu');
                }}
              />
            </>
          )}
          <Button label="Back" kind="secondary" onPress={() => setMode('menu')} />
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
                <PieceIcon slot={i.slot} colour={i.colour} outline={p.textMuted} />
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
});
