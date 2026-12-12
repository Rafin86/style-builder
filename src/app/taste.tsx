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
import { outfitsFrom, pieceById, piecesThrough } from '@/logic/pieces';
import { lovedColours, nextCard, shoppingList, type Verdict } from '@/logic/taste';
import { useLane, useReachedLevel } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const FLING = 110;

/** The first time: one practice swipe of each kind on a sample card, before real suggestions start. */
const PRACTICE: { verdict: Verdict; ask: string; done: string }[] = [
  { verdict: 'love', ask: 'Swipe right: you love it.', done: 'That’s a love it.' },
  { verdict: 'price', ask: 'Now swipe left, starting in the top half: too expensive.', done: 'That’s too expensive.' },
  { verdict: 'style', ask: 'Now swipe left, starting in the bottom half: not for me.', done: 'That’s not for me.' },
];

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
  // Which practice swipe he's on, or null when not practising.
  const [practice, setPractice] = useState<number | null>(null);
  const [practiceNote, setPracticeNote] = useState<string | null>(null);

  const ids = piecesThrough(reached, lane).map((x) => x.id);
  const real = nextCard(ids, swipes, removed);
  const sample = nextCard(ids, [], []);
  const card = practice !== null && sample ? { ...sample, name: `Sample: ${sample.name}` } : real;
  const loved = lovedColours(swipes, removed);
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const listCount = shoppingList(swipes, owned, budget.perPiece).length;
  const piece = card ? pieceById(card.itemId) : undefined;
  // "Works in 5 outfits": what it makes with what he already owns.
  const worksIn = card && piece ? outfitsFrom({ ...owned, [piece.id]: card.colour }).filter((o) => o.pieceIds.includes(piece.id)).length : 0;

  const x = useSharedValue(0);
  const startY = useSharedValue(0);
  const height = useSharedValue(400);

  const decide = (verdict: Verdict) => {
    if (!card) return;
    if (practice !== null) {
      x.set(0);
      const want = PRACTICE[practice];
      if (verdict !== want.verdict) {
        setPracticeNote(`Not quite. ${want.ask}`);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (practice + 1 >= PRACTICE.length) {
        setPractice(null);
        setPracticeNote(null);
        finishTutorial();
        return;
      }
      setPractice(practice + 1);
      setPracticeNote(want.done);
      return;
    }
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

  if (!tutorialDone && practice === null) {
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
        <Button label="Practise on a sample card" onPress={() => setPractice(0)} />
        <Button label="Back" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View style={styles.head}>
        <Title>{practice !== null ? `Practice ${practice + 1} of ${PRACTICE.length}` : 'Your level\'s pieces'}</Title>
        <Practice text={practice !== null ? 'Sample card' : 'Example stores'} />
      </View>
      {practice !== null && (
        <Card style={{ borderColor: p.accent }}>
          {practiceNote && <Text style={{ color: p.accent, fontWeight: '700' }}>{practiceNote}</Text>}
          <Body>{PRACTICE[practice].ask}</Body>
        </Card>
      )}

      {practice === null && (
      <Pressable onPress={() => setShowStyle((v) => !v)} style={[styles.chip, { borderColor: p.accent }]}>
        <Text style={{ color: p.accent, fontWeight: '700' }}>Your style {loved.length ? `· ${loved.length} colours` : ''}</Text>
      </Pressable>
      )}
      {showStyle && practice === null && (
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
            <Text style={{ color: p.text, fontSize: font.sm, fontWeight: '700' }}>
              Works in {worksIn} outfit{worksIn === 1 ? '' : 's'} with what you own
            </Text>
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
          {flash === 'love' ? 'Loved it. It’s on your shopping list.' : flash === 'price' ? 'Showing something cheaper.' : 'Trying something different.'}
        </Text>
      )}

      {practice === null && listCount > 0 && <Button label={`Shopping list · ${listCount}`} kind="secondary" onPress={() => router.push('/shopping')} />}
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Button label="Back" kind="secondary" onPress={() => router.back()} />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="Undo"
            kind="secondary"
            disabled={swipes.length === 0 || practice !== null}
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
