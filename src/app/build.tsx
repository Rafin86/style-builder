import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { PieceThumb } from '@/components/PieceThumb';
import { Body, Button, Card, Screen, Title } from '@/components/ui';
import { allPieces, pieceById, type Piece } from '@/logic/pieces';
import { BUILD_ORDER, dotColour, IQ_UNLOCK, rate, scoreOutfit, type Rating, type Scored, type Worn } from '@/logic/styleiq';
import { useLane, useStyleIq } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const RULES_NOTE = 'Rules are meant to be broken. Wear what makes you feel good.';

/**
 * "Design today's outfit": he builds it himself, from the bottom up, from pieces he owns.
 * Every piece shows a dot from green to red against what he has picked so far, with a faded
 * note on why that comes forward when he presses it. A red pick can be worn as an intentional clash.
 */
export default function Build() {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const replace = useStyle((s) => s.replace);
  const logWear = useStyle((s) => s.logWear);
  const lane = useLane();
  const before = useStyleIq();

  const colourOf = (piece: Piece) => {
    const c = owned[piece.id];
    return c && c.startsWith('#') ? c : piece.colour;
  };
  const mine = useMemo(() => allPieces(lane).filter((x) => owned[x.id]), [lane, owned]);
  // Only the steps he owns something for.
  const steps = useMemo(() => BUILD_ORDER.filter((s) => mine.some((x) => x.zone === s.zone)), [mine]);

  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [clashes, setClashes] = useState<string[]>([]);
  const [asking, setAsking] = useState<string | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [done, setDone] = useState<Scored | null>(null);
  // How many outfits counted before this one, to tell when this one unlocks Style IQ.
  const [countAtStart] = useState(before.count);

  const missing = BUILD_ORDER.filter((s) => !s.optional && !steps.some((x) => x.zone === s.zone));
  if (missing.length) {
    return (
      <Screen>
        <Title>Design today&apos;s outfit</Title>
        <Body>An outfit needs {missing.map((m) => m.label.toLowerCase()).join(', ')} you own.</Body>
        <Body muted>Mark what you have in Wardrobe and come back.</Body>
        <Button label="Go to Wardrobe" onPress={() => router.replace('/wardrobe')} />
        <Button label="Back" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const current = steps[step];
  const pickedWorn = (except?: string): Worn[] =>
    Object.entries(picks)
      .filter(([zone]) => zone !== except)
      .map(([, id]) => ({ id, colour: colourOf(pieceById(id)!) }));
  const options = mine.filter((x) => x.zone === current.zone);
  const rated: { piece: Piece; rating: Rating }[] = options
    .map((piece) => ({ piece, rating: rate({ id: piece.id, colour: colourOf(piece) }, pickedWorn(current.zone)) }))
    .sort((a, b) => b.rating.value - a.rating.value);
  const chosen = picks[current.zone];
  const last = step === steps.length - 1;
  const outfit = Object.values(picks).map((id) => ({ id, colour: colourOf(pieceById(id)!) }));

  const choose = (piece: Piece, rating: Rating) => {
    Haptics.selectionAsync().catch(() => {});
    setPicks((x) => ({ ...x, [current.zone]: piece.id }));
    setClashes((c) => c.filter((id) => pieceById(id)?.zone !== current.zone));
    setAsking(rating.dot === 'red' ? piece.id : null);
  };

  const wear = () => {
    const s = scoreOutfit(outfit, clashes);
    logWear({ at: new Date().toISOString(), name: 'My own outfit', pieceIds: outfit.map((w) => w.id), occasion: null, built: true, clashIds: clashes });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setDone(s);
  };

  if (done) return <Celebration outfitIds={outfit.map((w) => w.id)} scored={done} countBefore={countAtStart} />;

  return (
    <Screen>
      <Text style={[styles.label, { color: p.textMuted }]}>
        DESIGN TODAY&apos;S OUTFIT · STEP {step + 1} OF {steps.length}
      </Text>
      <Title>{current.label}</Title>

      {/* What he has on so far, bottom up. */}
      <View style={styles.strip}>
        {steps.map((s) => {
          const id = picks[s.zone];
          const piece = id ? pieceById(id) : undefined;
          return (
            <View key={s.zone} style={[styles.slot, { borderColor: s.zone === current.zone ? p.accent : p.surfaceRaised }]}>
              {piece ? <PieceThumb pieceId={piece.id} zone={piece.zone} colour={colourOf(piece)} size={34} /> : <Text style={{ color: p.textMuted, fontSize: 11 }}>{s.optional ? '–' : '?'}</Text>}
            </View>
          );
        })}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md, paddingVertical: space.sm }}>
        {rated.map(({ piece, rating }) => {
          const on = chosen === piece.id;
          const showWhy = pressed === piece.id || on;
          return (
            <Pressable
              key={piece.id}
              accessibilityRole="button"
              accessibilityLabel={`${piece.name}, ${rating.dot}. ${rating.reasons.join(' ')}`}
              onPress={() => choose(piece, rating)}
              onPressIn={() => setPressed(piece.id)}
              onPressOut={() => setPressed(null)}>
              <View style={[styles.card, { backgroundColor: p.surface, borderColor: on ? p.accent : p.surfaceRaised }]}>
                <View>
                  <PieceThumb pieceId={piece.id} zone={piece.zone} colour={colourOf(piece)} size={140} />
                  <View style={[styles.dot, { backgroundColor: dotColour(rating.value), borderColor: p.surface }]} />
                </View>
                <Text style={{ color: p.text, fontWeight: '800' }} numberOfLines={2}>
                  {piece.name}
                </Text>
                {replace[piece.id] && <Text style={{ color: p.accent, fontSize: 12, fontWeight: '700' }}>Tagged to replace</Text>}
                {clashes.includes(piece.id) && <Text style={{ color: p.accent, fontSize: 12, fontWeight: '700' }}>Intentional clash</Text>}
                <Text style={{ color: p.text, fontSize: 13, opacity: showWhy ? 1 : 0.45 }} numberOfLines={showWhy ? 6 : 3}>
                  {rating.reasons.join(' ')}
                </Text>
                {rating.dot !== 'green' && showWhy && <Text style={{ color: p.textMuted, fontSize: 11, fontStyle: 'italic' }}>{RULES_NOTE}</Text>}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {asking && (
        <Card style={{ borderColor: p.accent }}>
          <Body>This one breaks the rules with what you have on. Wear it as an intentional clash?</Body>
          <Body muted>A clash counts as a bold move when it&apos;s one or two pieces, the rest of the outfit works, and it picks up a colour from elsewhere in the outfit.</Body>
          <View style={styles.pair}>
            <View style={{ flex: 1 }}>
              <Button
                label="Yes, on purpose"
                onPress={() => {
                  setClashes((c) => [...c, asking]);
                  setAsking(null);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Pick another"
                kind="secondary"
                onPress={() => {
                  setPicks((x) => {
                    const n = { ...x };
                    delete n[current.zone];
                    return n;
                  });
                  setAsking(null);
                }}
              />
            </View>
          </View>
        </Card>
      )}

      {/* Back on the left, forward on the right. */}
      <View style={styles.pair}>
        <View style={{ flex: 1 }}>
          <Button label={step === 0 ? 'Cancel' : 'Back'} kind="secondary" onPress={() => (step === 0 ? router.back() : setStep(step - 1))} />
        </View>
        <View style={{ flex: 1 }}>
          {last ? (
            <Button label="Wear it" disabled={!steps.every((s) => s.optional || picks[s.zone]) || Boolean(asking)} onPress={wear} />
          ) : (
            <Button label={chosen ? 'Next' : current.optional ? 'Skip' : 'Next'} disabled={(!chosen && !current.optional) || Boolean(asking)} onPress={() => setStep(step + 1)} />
          )}
        </View>
      </View>
      {before.iq === null && (
        <Body muted>
          Every outfit you wear counts toward your Style IQ. It shows after {IQ_UNLOCK}; you&apos;re at {before.count}.
        </Body>
      )}
    </Screen>
  );
}

/** Marking it worn: the pieces deal out into a collage, with a compliment on why it works. */
function Celebration({ outfitIds, scored, countBefore }: { outfitIds: string[]; scored: Scored; countBefore: number }) {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const after = useStyleIq();
  const unlockedNow = countBefore < IQ_UNLOCK && after.iq !== null;
  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', gap: space.sm }}>
        <Text style={[styles.label, { color: p.accent }]}>WORN TODAY</Text>
        <Title>Looking sharp</Title>
      </Animated.View>
      <View style={styles.collage}>
        {outfitIds.map((id, i) => {
          const piece = pieceById(id);
          if (!piece) return null;
          const c = owned[id];
          return (
            <Animated.View key={id} entering={ZoomIn.delay(250 + i * 160).springify().damping(14)} style={{ transform: [{ rotate: `${((i % 3) - 1) * 4}deg` }] }}>
              <PieceThumb pieceId={id} zone={piece.zone} colour={c && c.startsWith('#') ? c : piece.colour} size={96} />
            </Animated.View>
          );
        })}
      </View>
      <Animated.View entering={FadeIn.delay(300 + outfitIds.length * 160)} style={{ gap: space.md }}>
        <Card>
          <Body>{scored.compliment}</Body>
          <Text style={{ color: p.textMuted, fontSize: font.sm }}>
            Match {scored.match} of 100 · {scored.points} Style IQ points
            {scored.strongClash ? ' · a clash that worked' : ''}
          </Text>
        </Card>
        {unlockedNow ? (
          <Card style={{ borderColor: p.accent }}>
            <Body>Your Style IQ is unlocked: {after.iq}. You&apos;re a {after.title}.</Body>
          </Card>
        ) : after.iq !== null ? (
          <Body muted>
            Style IQ {after.iq} · {after.title}
          </Body>
        ) : (
          <Body muted>
            {IQ_UNLOCK - after.count} more outfit{IQ_UNLOCK - after.count === 1 ? '' : 's'} until your Style IQ shows.
          </Body>
        )}
        <Button label="Done" onPress={() => router.replace('/today')} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  strip: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  slot: { width: 40, height: 40, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  card: { width: 172, borderRadius: radius.md, borderWidth: 2, padding: space.md, gap: 6 },
  dot: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, borderWidth: 3 },
  pair: { flexDirection: 'row', gap: space.md },
  collage: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.md, paddingVertical: space.md },
});
