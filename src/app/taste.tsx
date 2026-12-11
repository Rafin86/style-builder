import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PieceThumb } from '@/components/PieceThumb';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { formatMoney } from '@/logic/logic';
import { pieceById, piecesThrough } from '@/logic/pieces';
import { lovedColours, nextCard, type Verdict } from '@/logic/taste';
import { useLane, useReachedLevel } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const FLING = 110;

/**
 * The taste game from the Dec 11 UX notes. One example piece at a time.
 * Right: love it. Left from the top half: too expensive. Left from the bottom half: not for me.
 */
export default function Taste() {
  const p = usePalette();
  const lane = useLane();
  const reached = useReachedLevel();
  const swipes = useStyle((s) => s.tasteSwipes);
  const removed = useStyle((s) => s.removedColours);
  const tutorialDone = useStyle((s) => s.tasteTutorialDone);
  const tasteSwipe = useStyle((s) => s.tasteSwipe);
  const undoTaste = useStyle((s) => s.undoTaste);
  const removeColour = useStyle((s) => s.removeColour);
  const restoreColours = useStyle((s) => s.restoreColours);
  const finishTutorial = useStyle((s) => s.finishTasteTutorial);
  const [showStyle, setShowStyle] = useState(false);
  const [flash, setFlash] = useState<Verdict | null>(null);

  const ids = piecesThrough(reached, lane).map((x) => x.id);
  const card = nextCard(ids, swipes, removed);
  const loved = lovedColours(swipes, removed);
  const piece = card ? pieceById(card.itemId) : undefined;

  const x = useSharedValue(0);
  const startY = useSharedValue(0);
  const height = useSharedValue(400);

  const decide = (verdict: Verdict) => {
    if (!card) return;
    tasteSwipe(card.id, verdict);
    setFlash(verdict);
    Haptics.selectionAsync().catch(() => {});
    x.set(0);
  };

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    onBegin: (e) => {
      'worklet';
      startY.set(e.y);
    },
    onUpdate: (e) => {
      'worklet';
      x.set(e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      const dx = e.translationX;
      if (dx > FLING) {
        x.set(withTiming(600, { duration: 160 }, () => scheduleOnRN(decide, 'love')));
      } else if (dx < -FLING) {
        const verdict: Verdict = startY.get() < height.get() / 2 ? 'price' : 'style';
        x.set(withTiming(-600, { duration: 160 }, () => scheduleOnRN(decide, verdict)));
      } else {
        x.set(withSpring(0));
      }
    },
  });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { rotate: `${x.get() / 25}deg` }],
  }));
  const loveStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, x.get() / FLING)) }));
  const noStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, -x.get() / FLING)) }));

  if (!tutorialDone) {
    return (
      <Screen>
        <Title>Find your taste</Title>
        <Card>
          <Body>One piece at a time. Just swipe, no questions.</Body>
          <Text style={[styles.rule, { color: p.text }]}>→ Swipe right: I love it</Text>
          <Text style={[styles.rule, { color: p.text }]}>← Swipe left from the top half: too expensive</Text>
          <Text style={[styles.rule, { color: p.text }]}>← Swipe left from the bottom half: not for me</Text>
          <Body muted>Too expensive shows you something cheaper. Not for me tries another colour first, then another style. Colours you love carry over to everything.</Body>
        </Card>
        <Button label="Start" onPress={finishTutorial} />
        <Button label="Back" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View style={styles.head}>
        <Title>Your level&apos;s pieces</Title>
        <Practice text="Example stores" />
      </View>

      <Pressable onPress={() => setShowStyle((v) => !v)} style={[styles.chip, { borderColor: p.accent }]}>
        <Text style={{ color: p.accent, fontWeight: '700' }}>Your style {loved.length ? `· ${loved.length} colours` : ''}</Text>
      </Pressable>
      {showStyle && (
        <Card>
          {loved.length === 0 ? (
            <Body muted>Love a few pieces and your colours show up here.</Body>
          ) : (
            <>
              <View style={styles.swatches}>
                {loved.map((c) => (
                  <Pressable
                    key={c.name}
                    onLongPress={() => {
                      removeColour(c.name);
                      Haptics.selectionAsync().catch(() => {});
                    }}
                    style={styles.swatchWrap}
                  >
                    <View style={[styles.swatch, { backgroundColor: c.hex, borderColor: p.textMuted }]} />
                    <Text style={{ color: p.text, fontSize: font.sm }}>{c.name}</Text>
                  </Pressable>
                ))}
              </View>
              <Body muted>Press and hold a colour to take it out.</Body>
            </>
          )}
          {removed.length > 0 && <Button label={`Bring back ${removed.length} removed`} kind="secondary" onPress={restoreColours} />}
        </Card>
      )}

      {card && piece ? (
        <GestureDetector gesture={pan}>
          <Animated.View
            key={card.id}
            entering={FadeIn.duration(180)}
            onLayout={(e) => height.set(e.nativeEvent.layout.height)}
            style={[styles.card, { backgroundColor: p.surfaceRaised, borderColor: p.textMuted }, cardStyle]}
          >
            <Animated.Text style={[styles.stamp, styles.love, { color: p.accent, borderColor: p.accent }, loveStyle]}>LOVE IT</Animated.Text>
            <Animated.Text style={[styles.stamp, styles.no, { color: p.textMuted, borderColor: p.textMuted }, noStyle]}>NOT THIS</Animated.Text>
            <PieceThumb pieceId={piece.id} zone={piece.zone} colour={card.colour} size={200} />
            <Text style={{ color: p.text, fontWeight: '800', fontSize: font.md, textAlign: 'center' }}>{card.name}</Text>
            <Text style={{ color: p.textMuted, textAlign: 'center' }}>
              {card.store} · {card.note}
            </Text>
            <Text style={{ color: p.accent, fontWeight: '800', fontSize: font.lg }}>{formatMoney(card.price)}</Text>
            <View style={[styles.split, { borderColor: p.textMuted }]} />
            <View style={styles.halves}>
              <Text style={{ color: p.textMuted, fontSize: 12 }}>← top half: too expensive</Text>
              <Text style={{ color: p.textMuted, fontSize: 12 }}>← bottom half: not for me</Text>
            </View>
          </Animated.View>
        </GestureDetector>
      ) : (
        <Card>
          <Body>You&apos;ve seen every piece in your level for now.</Body>
        </Card>
      )}

      {flash && (
        <Text style={{ color: p.textMuted, textAlign: 'center' }}>
          {flash === 'love' ? 'Loved it.' : flash === 'price' ? 'Showing something cheaper.' : 'Trying something different.'}
        </Text>
      )}

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Button label="Back" kind="secondary" onPress={() => router.back()} />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="Undo"
            kind="secondary"
            disabled={swipes.length === 0}
            onPress={() => {
              undoTaste();
              setFlash(null);
            }}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rule: { fontWeight: '700', fontSize: font.md },
  chip: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  swatchWrap: { alignItems: 'center', gap: 4 },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 1 },
  card: { flex: 1, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, alignItems: 'center', justifyContent: 'center', gap: space.sm },
  stamp: { position: 'absolute', top: 20, borderWidth: 2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, fontWeight: '900', fontSize: 18 },
  love: { left: 20, transform: [{ rotate: '-12deg' }] },
  no: { right: 20, transform: [{ rotate: '12deg' }] },
  split: { position: 'absolute', left: 16, right: 16, top: '50%', borderTopWidth: 1, borderStyle: 'dashed', opacity: 0.5 },
  halves: { position: 'absolute', bottom: 12, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: space.md },
});
