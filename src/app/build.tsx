import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { CleanCheck } from '@/components/CleanCheck';
import { FigureStage } from '@/components/FigureStage';
import { OutfitPicker } from '@/components/OutfitPicker';
import { PieceThumb } from '@/components/PieceThumb';
import { Body, Button, Card, Screen, Title } from '@/components/ui';
import { WornCelebration } from '@/components/WornCelebration';
import { LEVEL_FIGURES } from '@/logic/figures';
import { collageOrder } from '@/logic/outfits';
import { allPieces, pieceById, type Piece } from '@/logic/pieces';
import { BUILD_ORDER, dotColour, IQ_UNLOCK, rate, type Rating, type Worn } from '@/logic/styleiq';
import { outfitFinished, outfitWorn } from '@/state/feedback';
import { useLane, useReachedLevel, useStyleIq } from '@/state/progress';
import { useStyle } from '@/state/store';
import { radius, space, usePalette } from '@/state/theme';

const RULES_NOTE = 'Rules are meant to be broken. Wear what makes you feel good.';

/**
 * "Design today's outfit": he builds it himself, from the bottom up, from pieces he owns.
 * Every piece shows a dot from green to red against what he has picked so far, with a faded
 * note on why that comes forward when he presses it. A red pick can be worn as an intentional clash.
 */
export default function Build() {
  const p = usePalette();
  // Opened from a piece in Wardrobe ("Select"): that piece goes on first.
  const { start } = useLocalSearchParams<{ start?: string }>();
  const owned = useStyle((s) => s.owned);
  const dirty = useStyle((s) => s.dirty);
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

  const startPiece = start ? pieceById(start) : undefined;
  const [mode, setMode] = useState<'choose' | 'build' | 'suggestions'>(startPiece ? 'build' : 'choose');
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>(() => (startPiece && !dirty[startPiece.id] ? { [startPiece.zone]: startPiece.id } : {}));
  // A worn piece waiting on "Is this clean?" before it goes on.
  const [checking, setChecking] = useState<{ piece: Piece; rating: Rating | null } | null>(() => (startPiece && dirty[startPiece.id] ? { piece: startPiece, rating: null } : null));
  const [finished, setFinished] = useState(false);
  const [clashes, setClashes] = useState<string[]>([]);
  const [asking, setAsking] = useState<string | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);
  const [done, setDone] = useState<{ pieceIds: string[]; clashIds: string[] } | null>(null);
  // How many outfits counted before this one, to tell when this one unlocks Style IQ.
  const [countAtStart] = useState(before.count);

  if (mode === 'choose') {
    return (
      <Screen>
        <Title>Let&apos;s build an outfit</Title>
        <Body muted>From the pieces you own.</Body>
        <Button label="Build it myself" onPress={() => setMode('build')} />
        <Button label="Scroll outfit suggestions" kind="secondary" onPress={() => setMode('suggestions')} />
        <Button label="Cancel" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (mode === 'suggestions') {
    return (
      <Screen>
        <Title>Outfit suggestions</Title>
        <Body muted>Made from the pieces you own.</Body>
        <OutfitPicker onWorn={outfitWorn} />
        <Button label="Build it myself instead" kind="secondary" onPress={() => setMode('build')} />
        <Button label="Back" kind="secondary" onPress={() => setMode('choose')} />
      </Screen>
    );
  }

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
    // A worn piece: "Is this clean?" comes first.
    if (dirty[piece.id]) {
      setChecking({ piece, rating });
      return;
    }
    putOn(piece, rating);
  };

  const putOn = (piece: Piece, rating: Rating | null) => {
    Haptics.selectionAsync().catch(() => {});
    setPicks((x) => ({ ...x, [piece.zone]: piece.id }));
    setClashes((c) => c.filter((id) => pieceById(id)?.zone !== piece.zone));
    setAsking(rating?.dot === 'red' ? piece.id : null);
  };

  const wear = () => {
    const pieceIds = outfit.map((w) => w.id);
    logWear({ at: new Date().toISOString(), name: 'My own outfit', pieceIds, occasion: null, built: true, clashIds: clashes });
    setDone({ pieceIds, clashIds: clashes });
  };

  const cleanCheck = (
    <CleanCheck
      pieceIds={checking ? [checking.piece.id] : null}
      onYes={() => {
        if (checking) putOn(checking.piece, checking.rating);
        setChecking(null);
      }}
      onNo={() => setChecking(null)}
    />
  );

  if (finished || done) {
    return (
      <>
        <Runway pieceIds={outfit.map((w) => w.id)} onWear={wear} onChange={() => setFinished(false)} />
        <WornCelebration outfit={done} countBefore={countAtStart} onDone={() => router.replace('/outfits')} />
      </>
    );
  }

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
              <View style={[styles.card, { backgroundColor: p.surface, borderColor: on ? p.accent : p.surfaceRaised, opacity: dirty[piece.id] && !on ? 0.45 : 1 }]}>
                <View>
                  <PieceThumb pieceId={piece.id} zone={piece.zone} colour={colourOf(piece)} size={140} />
                  <View style={[styles.dot, { backgroundColor: dotColour(rating.value), borderColor: p.surface }]} />
                </View>
                <Text style={{ color: p.text, fontWeight: '800' }} numberOfLines={2}>
                  {piece.name}
                </Text>
                {dirty[piece.id] && <Text style={{ color: p.textMuted, fontSize: 12, fontWeight: '700' }}>Worn, not washed yet</Text>}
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
            <Button
              label="Finish outfit"
              disabled={!steps.every((s) => s.optional || picks[s.zone]) || Boolean(asking)}
              onPress={() => {
                outfitFinished();
                setFinished(true);
              }}
            />
          ) : (
            <Button label={chosen ? 'Next' : current.optional ? 'Skip' : 'Next'} disabled={(!chosen && !current.optional) || Boolean(asking)} onPress={() => setStep(step + 1)} />
          )}
        </View>
      </View>
      {cleanCheck}
      {before.iq === null && (
        <Body muted>
          Every outfit you wear counts toward your Style IQ. It shows after {IQ_UNLOCK}; you&apos;re at {before.count}.
        </Body>
      )}
    </Screen>
  );
}

/**
 * An outfit finished: the runway beat (boom, boom, boom) while the figure strikes a little
 * pose, with the pieces underneath. Wearing it is what saves it as an outfit.
 */
function Runway({ pieceIds, onWear, onChange }: { pieceIds: string[]; onWear: () => void; onChange: () => void }) {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const reached = useReachedLevel();
  const { width, height } = useWindowDimensions();
  const figH = Math.min(height * 0.48, 440);

  // Step in on the first beat, turn on the second, settle into the pose on the third.
  const tilt = useSharedValue(0);
  const lift = useSharedValue(0);
  const zoom = useSharedValue(0.86);
  useEffect(() => {
    zoom.set(withSequence(withSpring(1.02, { damping: 9 }), withDelay(300, withSpring(1, { damping: 12 }))));
    lift.set(withSequence(withTiming(-14, { duration: 140 }), withSpring(0, { damping: 8 }), withDelay(170, withTiming(-10, { duration: 140 })), withSpring(0, { damping: 8 }), withDelay(170, withTiming(-16, { duration: 140 })), withSpring(0, { damping: 7 })));
    tilt.set(withSequence(withDelay(450, withTiming(-5, { duration: 160 })), withDelay(290, withSpring(4, { damping: 6 }))));
  }, [tilt, lift, zoom]);
  const pose = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() }, { rotate: `${tilt.get()}deg` }, { scale: zoom.get() }] }));

  const pieces = collageOrder(pieceIds.map((id) => pieceById(id)).filter((x) => x !== undefined));
  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(300)} style={{ alignItems: 'center', gap: space.xs }}>
        <Text style={[styles.label, { color: p.accent }]}>OUTFIT FINISHED</Text>
        <Title>Strike a pose</Title>
      </Animated.View>
      <Animated.View style={[{ alignItems: 'center' }, pose]}>
        <FigureStage source={LEVEL_FIGURES[reached]} figureKey="runway" width={width - space.lg * 2} height={figH} zone={null} highlight={p.accent} />
      </Animated.View>
      <View style={styles.collage}>
        {pieces.map((x, i) => {
          const c = owned[x.id];
          return (
            <Animated.View key={x.id} entering={FadeIn.delay(900 + i * 90)}>
              <PieceThumb pieceId={x.id} zone={x.zone} colour={c && c.startsWith('#') ? c : x.colour} size={56} />
            </Animated.View>
          );
        })}
      </View>
      <Body muted center>
        Wearing it saves it in Outfits and marks its pieces as worn.
      </Body>
      <View style={styles.pair}>
        <View style={{ flex: 1 }}>
          <Button label="Change a piece" kind="secondary" onPress={onChange} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="Wear it today" onPress={onWear} />
        </View>
      </View>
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
