import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, Text, View, type LayoutChangeEvent } from 'react-native';

import { Confetti } from '@/components/GameFx';
import { go } from '@/components/Iris';
import { CoachBubble, CoachIcon, LookCard } from '@/components/Coach';
import { SentenceBreak } from '@/components/SentenceBreak';
import { Ring } from '@/components/ItemRing';
import { CountUp, Flame, Pop, PopText } from '@/components/Juice';
import { RiseIn, Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { useLocalSearchParams } from 'expo-router';

import { dayKey, levelFor, liveStreak } from '@/logic/game';
import { hex, LEVEL_NAME, lessonAt, lessonFor, type Choice, type Lesson, type Look, type SessionTiming, type Warmup as WarmupSpec } from '@/logic/lessons';
import { levelWardrobes } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

type Step = 'warmup' | 'lesson' | 'apply' | 'finish';
// The warm-up comes first and previews the lesson's idea by sorting cards (Daniel, Dec 18); the coach then explains
// the rule in a chat bubble, and practice puts it to work.
const STEPS: Step[] = ['warmup', 'lesson', 'apply', 'finish'];
const STEP_NAMES: Record<Step, string> = { lesson: 'Lesson', warmup: 'Warm-up', apply: 'Practice', finish: 'Done' };


/** One segment of the progress bar: it springs full and glows in the palette colour. */
function StepBar({ on, now, name, colour, track }: { on: boolean; now: boolean; name: string; colour: string; track: string }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 7, tension: 70, useNativeDriver: true }).start();
  }, [on, v]);
  return (
    <View style={{ flex: 1, gap: 4 }}>
    <View style={{ height: 8, borderRadius: 4, backgroundColor: track }}>
      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          right: 0,
          borderRadius: 4,
          backgroundColor: colour,
          boxShadow: `0 0 8px ${colour}`,
          opacity: v.interpolate({ inputRange: [0, 0.05, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
          transformOrigin: 'left',
          transform: [{ scaleX: v }],
        }}
      />
    </View>
      <Pop bump={now} from={now ? 0.7 : 1}>
        <Text style={{ fontSize: 11, textAlign: 'center', fontWeight: now ? '800' : '600', color: now ? colour : on ? t.ink : t.mute, letterSpacing: 0.4 }}>
          {name}
        </Text>
      </Pop>
    </View>
  );
}

/**
 * The daily session, as style coaching: the coach's lesson in a chat bubble, warm-up swipes, practice on the
 * lesson's rule, his own pick, and a finish screen that repeats the rule.
 * Self-paced: nothing moves on by itself, and the lesson can be re-read at any time. Each step's time is logged for tuning the lessons.
 */
export default function Session() {
  const t = useTheme();
  // A test can open any lesson on the path (from the Session timing screen) without moving him along it.
  const params = useLocalSearchParams<{ lesson?: string }>();
  const testing = params.lesson != null && params.lesson !== '';
  // The lesson is fixed when the session opens, so finishing (which moves the count on) doesn't change it mid-screen.
  const [lesson] = useState<Lesson>(() => {
    const s = useStore.getState();
    if (testing) return lessonAt(Number(params.lesson) - 1, s.picks);
    return lessonFor(s.lessonStep, s.picks, levelFor(s.xp, levelWardrobes(s.owned)).index, s.sessionsDone);
  });
  const [step, setStep] = useState<Step>('warmup');
  const [pick, setPick] = useState<Choice | null>(null);
  const [reread, setReread] = useState(false);

  // Timing: when each step started, and how long each took.
  const stepStart = useRef(0);
  const times = useRef<Partial<Record<Step, number>>>({});
  const logged = useRef(false);
  const counted = useRef(false);
  const stepRef = useRef<Step>('warmup');
  stepRef.current = step;

  const writeLog = (left?: Step) => {
    if (logged.current) return;
    logged.current = true;
    times.current[stepRef.current] = (times.current[stepRef.current] ?? 0) + Date.now() - stepStart.current;
    const r = times.current;
    const timing: SessionTiming = {
      at: new Date().toISOString().slice(0, 16).replace('T', ' '),
      day: lesson.day,
      title: left ? `${lesson.title} (left during ${left})` : lesson.title,
      warmup: r.warmup ?? 0,
      lesson: r.lesson ?? 0,
      apply: r.apply ?? 0,
      finish: r.finish ?? 0,
    };
    useStore.setState((s) => ({ sessionLog: [timing, ...s.sessionLog].slice(0, 100) }));
  };

  const goTo = (next: Step) => {
    times.current[stepRef.current] = (times.current[stepRef.current] ?? 0) + Date.now() - stepStart.current;
    stepStart.current = Date.now();
    setStep(next);
  };

  // Finishing counts the session at once, so the points fly and the streak flame lights as the screen opens.
  useEffect(() => {
    if (step !== 'finish' || counted.current) return;
    counted.current = true;
    const s = useStore.getState();
    // A finished lesson moves him one place along the path; a review or a test leaves his place as it is.
    const moves = !testing && !lesson.review && s.lessonStep === lesson.day - 1;
    s.set({
      sessionsDone: s.sessionsDone + 1,
      lessonStep: moves ? s.lessonStep + 1 : s.lessonStep,
      picks: pick && !lesson.review ? [...s.picks.filter((p) => p.day !== lesson.day), { day: lesson.day, label: pick.label, look: pick.look }] : s.picks,
    });
    s.award('session');
  }, [step, pick, lesson, testing]);

  // Self-paced (Daniel, Dec 18): no time limit moves him on. The log still records how long each step took.
  useEffect(() => {
    stepStart.current = Date.now();
  }, []);

  // Leaving early still logs where he got to, which is the useful part for trimming lessons.
  useEffect(
    () => () => {
      if (!logged.current) writeLog(stepRef.current === 'finish' ? undefined : stepRef.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const done = () => {
    writeLog();
    go.back();
  };

  const index = STEPS.indexOf(step);
  return (
    <Screen>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <Tap onPress={() => go.back()} accessibilityLabel="Leave the session" hitSlop={12}>
              <Text style={{ color: t.mute, fontSize: 22, marginTop: -6 }}>×</Text>
            </Tap>
            <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
              {STEPS.map((s, i) => (
                <StepBar key={s} on={i <= index} now={i === index} name={STEP_NAMES[s]} colour={t.a1} track={t.line} />
              ))}
            </View>
          </View>
          <Text numberOfLines={1} style={{ color: t.mute, fontSize: 12, fontWeight: '700', letterSpacing: 1.1, textAlign: 'center' }}>
            {lesson.review ? 'REVIEW · ' : ''}
            {LEVEL_NAME[lesson.level].toUpperCase()} · LESSON {lesson.n}: {lesson.title.toUpperCase()}
          </Text>
          {step === 'apply' ? (
            <Tap onPress={() => setReread(true)} accessibilityLabel="Read the lesson again" style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4 }}>
              <CoachIcon size={22} />
              <Text style={{ color: t.a1, fontSize: 13, fontWeight: '700' }}>‹ Re-read the lesson</Text>
            </Tap>
          ) : null}
          {step === 'warmup' ? <Warmup spec={lesson.warmup} onDone={() => goTo('lesson')} /> : null}
          {step === 'apply' || step === 'lesson' ? <Practice lesson={lesson} pick={pick} onPick={setPick} onDone={() => goTo('finish')} /> : null}
          {step === 'finish' ? <Finish lesson={lesson} pick={pick} onDone={done} /> : null}
        </View>
        {step === 'lesson' ? <CoachBubble lesson={lesson} onClose={() => goTo('apply')} /> : null}
        {reread ? <CoachBubble lesson={lesson} again onClose={() => setReread(false)} /> : null}
      </View>
    </Screen>
  );
}

/**
 * Step 1, the warm-up: sorting cards that preview today's idea before the coach explains it (Daniel, Dec 18: the
 * warm-up should tie into the lesson; taste swipes belong in Browse). Each card is one outfit, or one garment from it,
 * to sort left or right. A guess is fine: every answer gets a one-line reason, and the lesson comes next.
 */
function Warmup({ spec, onDone }: { spec: WarmupSpec; onDone: () => void }) {
  const t = useTheme();
  const cards = spec.cards;
  const [i, setI] = useState(0);
  const [said, setSaid] = useState<{ ok: boolean; note: string; n: number; side: 0 | 1 } | null>(null);
  const [right, setRight] = useState(0);
  const pos = useRef(new Animated.ValueXY()).current;
  const enter = useRef(new Animated.Value(0.86)).current;
  const iRef = useRef(0);
  // True while a card is answered and until the next one is on screen.
  const busy = useRef(true);
  // Which cards he got right, by card, so a card can only ever count once.
  const gotRight = useRef(new Set<number>());
  const finished = i >= cards.length;
  // Each card springs up from a little smaller as it arrives. Only once the new card is on screen does the deck
  // take answers again, so an answer can never be judged against the card that just left.
  useEffect(() => {
    pos.setValue({ x: 0, y: 0 });
    enter.setValue(0.86);
    Animated.spring(enter, { toValue: 1, friction: 5, tension: 160, useNativeDriver: false }).start();
    busy.current = false;
  }, [i, enter, pos]);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (hold.current) clearTimeout(hold.current); }, []);
  // After an answer the same card stays on screen with its reason under it, then moves on. A tap moves on sooner.
  const next = (side: 0 | 1) => {
    if (hold.current) clearTimeout(hold.current);
    hold.current = null;
    Animated.timing(pos, { toValue: { x: (side ? 1 : -1) * 600, y: -60 }, duration: 190, easing: Easing.in(Easing.quad), useNativeDriver: false }).start(() => {
      // Move the count on at once; the deck stays busy until the next card has drawn (see the effect above).
      iRef.current += 1;
      setSaid(null);
      setI(iRef.current);
    });
  };
  const answer = (side: 0 | 1) => {
    if (iRef.current >= cards.length) return;
    if (busy.current) {
      // Already answered: a second tap or swipe just moves on.
      if (hold.current) next(said?.side ?? side);
      return;
    }
    busy.current = true;
    const card = cards[iRef.current];
    const ok = side === card.side;
    if (ok) gotRight.current.add(iRef.current);
    setRight(gotRight.current.size);
    setSaid({ ok, note: card.note, n: iRef.current, side });
    // Points, chime and buzz the moment he lets go; the card leans to his side and waits with its reason.
    useStore.getState().award('swipe');
    if (Platform.OS !== 'web') void Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    Animated.spring(pos, { toValue: { x: (side ? 1 : -1) * 36, y: 0 }, friction: 6, tension: 140, useNativeDriver: false }).start();
    hold.current = setTimeout(() => next(side), 1800);
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6,
      onPanResponderMove: (_e, g) => pos.setValue({ x: g.dx, y: g.dy * 0.3 }),
      onPanResponderRelease: (_e, g) => {
        if (Math.abs(g.dx) > 70 || Math.abs(g.vx) > 0.6) answerRef.current(g.dx > 0 ? 1 : 0);
        else if (busy.current) Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 5, tension: 140, useNativeDriver: false }).start();
        else Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 5, tension: 140, useNativeDriver: false }).start();
      },
    }),
  ).current;
  const card = cards[i];
  const rotate = pos.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-16deg', '0deg', '16deg'] });
  const toRight = pos.x.interpolate({ inputRange: [0, 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const toLeft = pos.x.interpolate({ inputRange: [-80, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const stamp = (colour: string) =>
    ({ position: 'absolute', top: 18, borderWidth: 3, borderColor: colour, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: 'rgba(245,241,234,0.9)' }) as const;
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' }}>WARM-UP</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink, textAlign: 'center' }}>{spec.prompt}</Text>
      <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>
        {finished ? 'Now the coach explains the idea behind these.' : 'Swipe or tap. Guess if you are not sure: today\u2019s lesson explains it next.'}
      </Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {card ? (
          <Animated.View
            {...pan.panHandlers}
            style={{
              height: '100%',
              maxWidth: '86%',
              aspectRatio: card.only && card.only !== 'bottom' ? 0.95 : 0.62,
              transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate }, { scale: enter }],
            }}>
            <LookCard look={card.look} only={card.only} style={{ flex: 1, elevation: 4 }} />
            <Animated.View style={[stamp(t.a1), { right: 14, opacity: toRight, transform: [{ rotate: '12deg' }] }]}>
              <Text style={{ color: t.a1, fontSize: 18, fontWeight: '900', letterSpacing: 1.2 }}>{spec.sides[1].toUpperCase()}</Text>
            </Animated.View>
            <Animated.View style={[stamp('#6E6E6E'), { left: 14, opacity: toLeft, transform: [{ rotate: '-12deg' }] }]}>
              <Text style={{ color: '#6E6E6E', fontSize: 18, fontWeight: '900', letterSpacing: 1.2 }}>{spec.sides[0].toUpperCase()}</Text>
            </Animated.View>
          </Animated.View>
        ) : (
          <Pop bump="warm-done" from={0.7} style={{ alignItems: 'center', gap: 6 }}>
            <Text style={{ fontFamily: SERIF, fontSize: 40, color: t.ink }}>{`${right} of ${cards.length}`}</Text>
            <Text style={{ color: t.mute, fontSize: 15, textAlign: 'center' }}>sorted right</Text>
          </Pop>
        )}
      </View>
      <View style={{ minHeight: 44, justifyContent: 'center' }}>
        {said ? (
          <PopText key={said.n} style={{ fontSize: 15, color: said.ok ? t.ink : t.mute, textAlign: 'center' }}>
            {`${said.ok ? 'Right.' : 'Not quite.'} ${said.note}`}
          </PopText>
        ) : null}
      </View>
      {finished ? (
        <Button title="See today's rule" onPress={onDone} style={{ marginBottom: 8 }} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Button title={`‹ ${spec.sides[0]}`} outline onPress={() => answer(0)} style={{ flex: 1 }} />
            <Button title={`${spec.sides[1]} ›`} outline onPress={() => answer(1)} style={{ flex: 1 }} />
          </View>
          <PopText style={{ color: t.mute, fontSize: 13, textAlign: 'center', fontWeight: '600', marginBottom: 4 }}>{`${i + 1} of ${cards.length}`}</PopText>
        </>
      )}
    </View>
  );
}

/** The size of an outfit card on the session's rings. */
const CARD_W = 116;
const CARD_H = 178;
/** Outfit cards are this much wider than tall, like a full-length look. */
const CARD_RATIO = 0.64;

/**
 * Sizes the practice cards to the space they have (Daniel, Dec 18: they sat small in a lot of empty space).
 * The front card fills the height left once the ring's margins and its label are taken out, and stays narrow
 * enough for the side cards to show either side of it.
 */
function useCardFit(labelH: number) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) => (b && Math.abs(b.w - width) < 1 && Math.abs(b.h - height) < 1 ? b : { w: width, h: height }));
  };
  if (!box) return { onLayout, w: CARD_W, h: CARD_H };
  const h = Math.max(CARD_H, Math.min(box.h - 26 - labelH - 6, (box.w * 0.5) / CARD_RATIO));
  return { onLayout, w: Math.round(h * CARD_RATIO), h: Math.round(h) };
}

/**
 * Step 3, practice: the question names the lesson's rule, and the ring holds one outfit that follows it and
 * one that doesn't. He spins and taps the one he means; either way the coach says why. Then he makes it his
 * own, spinning the ring of choices to the one he'd wear.
 */
function Practice({ lesson, pick, onPick, onDone }: { lesson: Lesson; pick: Choice | null; onPick: (c: Choice) => void; onDone: () => void }) {
  const t = useTheme();
  const checkFit = useCardFit(0);
  const pickFit = useCardFit(26);
  const [phase, setPhase] = useState<'check' | 'pick'>('check');
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [missed, setMissed] = useState(false);
  const [play, setPlay] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;
  const check = lesson.check;
  // Which side the right outfit starts on changes from day to day, so it can't be learned by place.
  const looks: Look[] = lesson.day % 2 ? [check.wrong, check.right] : [check.right, check.wrong];
  const isRight = (i: number) => looks[i] === check.right;

  const answer = (i: number) => {
    if (result === 'right') return;
    if (isRight(i)) {
      setResult('right');
      setPlay((p) => p + 1);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setResult('wrong');
      setMissed(true);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shake.setValue(0);
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0.6, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  if (phase === 'check') {
    const look = pick?.look ?? check.right;
    return (
      <View style={{ flex: 1, gap: 10 }}>
        <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink, textAlign: 'center' }}>{check.prompt}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 8 }}>
          <CoachIcon size={28} />
          <Text style={{ flexShrink: 1, color: t.mute, fontSize: 14, textAlign: 'center' }}>Rule: {lesson.takeaway}</Text>
        </View>
        <View onLayout={checkFit.onLayout} style={{ flex: 1, justifyContent: 'center' }}>
          {/* Two outfits to choose between sit side by side, both in full view: a ring of two would only repeat them (Daniel, Dec 19). */}
          <Animated.View
            style={{
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 12,
              transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-14, 14] }) }],
            }}>
            {looks.map((l, i) => (
              <Tap key={i} onPress={() => answer(i)} accessibilityLabel={`Outfit ${i + 1}`} style={{ flex: 1, maxWidth: checkFit.w, aspectRatio: CARD_RATIO }}>
                <Pop bump={result === 'right' && isRight(i) ? play : 'still'} from={0.85} style={{ flex: 1 }}>
                  <LookCard
                    look={l}
                    style={{ flex: 1, borderWidth: 3, borderColor: result === 'right' && isRight(i) ? t.a1 : 'transparent', opacity: missed && result === 'right' && !isRight(i) ? 0.5 : 1 }}
                  />
                </Pop>
              </Tap>
            ))}
          </Animated.View>
          {result === 'right' ? (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
              <Confetti key={play} colours={[hex(look.top)!, hex(look.bottom)!, t.a1, t.a2]} count={24} reach={1.8} style={{ left: '50%', top: '45%' }} />
            </View>
          ) : null}
        </View>
        <View style={{ minHeight: 56, justifyContent: 'center' }}>
          {result ? (
            <PopText style={{ fontFamily: SERIF, fontSize: 18, color: result === 'right' ? t.ink : t.mute, textAlign: 'center' }}>
              {result === 'right' ? `Right. ${check.why}` : `Not quite. ${check.whyNot} Try the other one.`}
            </PopText>
          ) : (
            <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>Tap the outfit that follows the rule.</Text>
          )}
        </View>
        <Pop bump={result === 'right'} from={result === 'right' ? 0.8 : 1}>
          <Button title="Next: make it yours" disabled={result !== 'right'} onPress={() => setPhase('pick')} style={{ marginBottom: 8 }} />
        </Pop>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' }}>MAKE IT YOURS</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink, textAlign: 'center' }}>{lesson.question}</Text>
      <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>Every look here follows the rule. Spin to the one you would actually wear.</Text>
      <View onLayout={pickFit.onLayout} style={{ flex: 1, justifyContent: 'center' }}>
        <Ring
          count={lesson.choices.length}
          width={pickFit.w}
          height={pickFit.h}
          label={(i) => lesson.choices[i]?.label}
          onFront={(i) => {
            const ch = lesson.choices[i];
            if (ch && ch.label !== pick?.label) onPick(ch);
          }}
          onPick={() => {
            setPlay((p) => p + 1);
            if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          renderCard={(i, front) => (
            <Pop bump={front ? play : 'still'} from={0.86} style={{ flex: 1 }}>
              <LookCard look={lesson.choices[i].look} style={{ flex: 1, borderWidth: 3, borderColor: front ? t.a1 : 'transparent' }} />
            </Pop>
          )}
        />
        {play ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
            <Confetti key={play} colours={[hex(pick?.look.top)!, hex(pick?.look.bottom)!, t.a1, t.a2]} count={22} reach={1.7} style={{ left: '50%', top: '42%' }} />
          </View>
        ) : null}
      </View>
      <View style={{ minHeight: 26, justifyContent: 'center' }}>
        {pick ? <PopText style={{ fontFamily: SERIF, fontSize: 18, color: t.ink, textAlign: 'center' }}>{pick.line}</PopText> : null}
      </View>
      <Tap onPress={() => setPhase('check')} accessibilityLabel="Back to the rule check" style={{ alignSelf: 'center' }}>
        <Text style={{ color: t.mute, fontSize: 14 }}>‹ Back to the rule check</Text>
      </Tap>
      <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Wear it saves this look as your pick. Your picks build your own palette.</Text>
      <Pop bump={pick?.label ?? ''} from={0.92}>
        <Button title="Wear it" disabled={!pick} onPress={onDone} style={{ marginBottom: 8 }} />
      </Pop>
    </View>
  );
}

/** Step 4: confetti, Style IQ counting up, the streak flame growing, then today's rule again and tomorrow. */
function Finish({ lesson, pick, onDone }: { lesson: Lesson; pick: Choice | null; onDone: () => void }) {
  const t = useTheme();
  // The score before this session's points land, so it can count up to the new one.
  const [from] = useState(() => useStore.getState().xp);
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const live = liveStreak(streak, dayKey(new Date()));
  const look = pick?.look ?? lesson.check.right;
  return (
    <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
      <RiseIn>
        <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink, textAlign: 'center' }}>Session done</Text>
      </RiseIn>
      <View style={{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
        <Pop bump="finish" from={0.6}>
          <LookCard look={look} small style={{ width: 118, height: 180 }} />
        </Pop>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
          <Confetti colours={[...t.grad, t.a1, hex(look.top)!]} count={36} reach={2.3} style={{ left: '50%', top: '45%' }} />
        </View>
      </View>
      <RiseIn delay={150} style={{ flexDirection: 'row', gap: 28, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Flame size={44} colour={t.a1} grow={live} />
          <PopText style={{ fontFamily: SERIF, fontSize: 30, color: t.ink }}>{String(live)}</PopText>
          <Text style={{ color: t.mute, fontSize: 13 }}>day{live === 1 ? '' : 's'}</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ color: t.mute, fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>STYLE IQ</Text>
          <CountUp from={from} to={xp} style={{ fontFamily: SERIF, fontSize: 30, color: t.ink }} />
        </View>
      </RiseIn>
      <RiseIn delay={450} style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 }}>{"TODAY'S RULE"}</Text>
        <SentenceBreak text={lesson.takeaway} style={{ fontFamily: SERIF, fontSize: 21, color: t.ink, textAlign: 'center' }} />
      </RiseIn>
      <RiseIn delay={650}>
        <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>{lesson.tomorrow}</Text>
      </RiseIn>
      <RiseIn delay={800} style={{ alignSelf: 'stretch' }}>
        <Button title="Done" onPress={onDone} style={{ marginBottom: 8 }} />
      </RiseIn>
    </View>
  );
}
