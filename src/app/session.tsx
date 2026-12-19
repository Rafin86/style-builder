import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Text, View, type LayoutChangeEvent } from 'react-native';

import { Confetti } from '@/components/GameFx';
import { go } from '@/components/Iris';
import { CoachBubble, CoachIcon, LookCard } from '@/components/Coach';
import { SentenceBreak } from '@/components/SentenceBreak';
import { CountUp, Flame, Pop, PopText } from '@/components/Juice';
import { RiseIn, Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { useLocalSearchParams } from 'expo-router';

import { ANSWER_IQ, dayKey, levelFor, liveStreak } from '@/logic/game';
import { hex, LEVEL_NAME, lessonAt, lessonFor, type Lesson, type Look, type SessionTiming } from '@/logic/lessons';
import { toLook } from '@/logic/build';
import { FixIt } from '@/components/FixIt';
import { OutfitBuilder, type BuiltResult } from '@/components/OutfitBuilder';
import { OutfitArt } from '@/components/PieceArt';
import { levelWardrobes } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

type Step = 'warmup' | 'lesson' | 'apply' | 'finish';
// The warm-up comes first and previews the lesson's idea as Fix it (Daniel, Dec 19); the coach then explains the
// rule in a chat bubble, and practice puts it to work: the rule check, then an outfit of his own.
const STEPS: Step[] = ['warmup', 'lesson', 'apply', 'finish'];
const STEP_NAMES: Record<Step, string> = { lesson: 'Lesson', warmup: 'Warm-up', apply: 'Practice', finish: 'Done' };


/** One segment of the progress bar: it springs full and glows in the palette colour. */
function StepBar({ on, now, name, colour, track, onPress }: { on: boolean; now: boolean; name: string; colour: string; track: string; onPress?: () => void }) {
  const t = useTheme();
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 7, tension: 70, useNativeDriver: true }).start();
  }, [on, v]);
  return (
    <Tap onPress={onPress} disabled={!onPress} haptic={!!onPress} accessibilityLabel={onPress ? `Go to ${name}` : name} style={{ flex: 1, gap: 4 }}>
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
    </Tap>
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
  // A replay (from the path) reopens a finished lesson: it earns no Style IQ and doesn't count toward the streak.
  const params = useLocalSearchParams<{ lesson?: string; replay?: string }>();
  const testing = params.lesson != null && params.lesson !== '';
  const replay = testing && params.replay === '1';
  // The lesson is fixed when the session opens, so finishing (which moves the count on) doesn't change it mid-screen.
  const [lesson] = useState<Lesson>(() => {
    const s = useStore.getState();
    if (testing) return lessonAt(Number(params.lesson) - 1, s.picks);
    return lessonFor(s.lessonStep, s.picks, levelFor(s.xp, levelWardrobes(s.owned)).index, s.sessionsDone);
  });
  const [step, setStep] = useState<Step>('warmup');
  // The furthest step reached: the step bar can go back to any step up to it, and forward again.
  const [reached, setReached] = useState(0);
  const [pick, setPick] = useState<BuiltResult | null>(null);
  // His Style IQ when the session opened, so the finish screen counts up everything the session earned.
  const [startIq] = useState(() => useStore.getState().xp);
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
    setReached((r) => Math.max(r, STEPS.indexOf(next)));
  };

  // Finishing counts the session at once, so the points fly and the streak flame lights as the screen opens.
  useEffect(() => {
    if (step !== 'finish' || counted.current) return;
    counted.current = true;
    const s = useStore.getState();
    // A finished lesson moves him one place along the path; a review or a test leaves his place as it is.
    const moves = !testing && !lesson.review && s.lessonStep === lesson.day - 1;
    s.set({
      sessionsDone: replay ? s.sessionsDone : s.sessionsDone + 1,
      lessonStep: moves ? s.lessonStep + 1 : s.lessonStep,
      picks: pick && !lesson.review ? [...s.picks.filter((p) => p.day !== lesson.day), { day: lesson.day, label: lesson.title, look: toLook(pick.built) }] : s.picks,
    });
    if (!replay) s.award('session');
  }, [step, pick, lesson, testing, replay]);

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

  // Saving his outfit puts it in Outfits, drawn in its colours, with the Level One pieces it uses (owned or to buy).
  const saveBuilt = (r: BuiltResult) => {
    setPick(r);
    const pieces = [r.built.topKind === 'tee' ? 'white-tee' : r.built.topKind === 'crew' ? 'crewneck' : 'oxford', r.built.bottomKind === 'jeans' ? 'dark-jeans' : 'chinos', r.built.shoes.toLowerCase() === '#f7f6f2' ? 'white-sneakers' : 'dress-shoes', ...(r.built.belt ? ['belt'] : [])];
    useStore.setState((s) => ({ outfits: [{ id: `o${Date.now()}`, pieceIds: pieces, savedAt: Date.now(), worn: 0, drawn: r.built, lesson: lesson.day }, ...s.outfits] }));
    // An outfit made only of clothes he owns earns Style IQ; one with pieces still to buy doesn't yet.
    if (r.allOwned && !replay) useStore.getState().award('outfit');
    goTo('finish');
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
            {/* Back one step; the step bar goes to any step already reached, back or forward (Daniel, Dec 19). */}
            <Tap onPress={() => index > 0 && goTo(STEPS[index - 1])} disabled={index === 0} accessibilityLabel="Back one step" hitSlop={12}>
              <Text style={{ color: index > 0 ? t.ink : 'transparent', fontSize: 22, marginTop: -6 }}>‹</Text>
            </Tap>
            <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
              {STEPS.map((s, i) => (
                <StepBar key={s} on={i <= index} now={i === index} name={STEP_NAMES[s]} colour={t.a1} track={t.line} onPress={i <= reached && i !== index ? () => goTo(s) : undefined} />
              ))}
            </View>
          </View>
          <Text numberOfLines={1} style={{ color: t.mute, fontSize: 12, fontWeight: '700', letterSpacing: 1.1, textAlign: 'center' }}>
            {replay ? 'REPLAY · ' : lesson.review ? 'REVIEW · ' : ''}
            {LEVEL_NAME[lesson.level].toUpperCase()} · LESSON {lesson.n}: {lesson.title.toUpperCase()}
          </Text>
          {step === 'apply' ? (
            <Tap onPress={() => setReread(true)} accessibilityLabel="Read the lesson again" style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4 }}>
              <CoachIcon size={22} />
              <Text style={{ color: t.a1, fontSize: 13, fontWeight: '700' }}>‹ Re-read the lesson</Text>
            </Tap>
          ) : null}
          {/* Steps stay mounted once reached, so going back and forward again keeps where he got to. */}
          <View style={{ flex: 1, display: step === 'warmup' ? 'flex' : 'none' }}>
            <FixIt fix={lesson.fix} day={lesson.day} onDone={() => goTo('lesson')} />
          </View>
          {reached >= 1 ? (
            <View style={{ flex: 1, display: step === 'apply' || step === 'lesson' ? 'flex' : 'none' }}>
              <Practice lesson={lesson} replay={replay} onDone={saveBuilt} />
            </View>
          ) : null}
          {step === 'finish' ? <Finish lesson={lesson} pick={pick} replay={replay} from={startIq} onDone={done} /> : null}
        </View>
        {step === 'lesson' ? <CoachBubble lesson={lesson} onClose={() => goTo('apply')} /> : null}
        {reread ? <CoachBubble lesson={lesson} again onClose={() => setReread(false)} /> : null}
      </View>
    </Screen>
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
function Practice({ lesson, replay, onDone }: { lesson: Lesson; replay?: boolean; onDone: (r: BuiltResult) => void }) {
  const t = useTheme();
  const checkFit = useCardFit(0);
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
    // Style IQ: a right answer adds the level's worth, a wrong one takes the same away. Replays earn nothing.
    const worth = ANSWER_IQ[lesson.level];
    if (isRight(i)) {
      if (!replay) useStore.getState().award('answer', undefined, worth);
      setResult('right');
      setPlay((p) => p + 1);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      // Only the first wrong tap costs, so tapping the same outfit again doesn't keep taking points away.
      if (!replay && !missed) useStore.getState().award('answer', undefined, -worth);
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
    const look = check.right;
    return (
      <View style={{ flex: 1, gap: 10 }}>
        <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink, textAlign: 'center' }}>{check.prompt}</Text>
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
                  {/* No title or colour names until he answers, so he has to look (Daniel, Dec 19). */}
                  <LookCard
                    look={l}
                    plain={result !== 'right'}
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
        <View style={{ minHeight: 56, justifyContent: 'center', gap: 6 }}>
          {result ? (
            <PopText style={{ fontFamily: SERIF, fontSize: 18, color: result === 'right' ? t.ink : t.mute, textAlign: 'center' }}>
              {result === 'right' ? `Right. ${check.why}` : `Not quite. ${check.whyNot} Try the other one.`}
            </PopText>
          ) : (
            <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>Tap the outfit you would wear.</Text>
          )}
          {/* The rule shows once he has answered, so the question is his to work out first. */}
          {result === 'right' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 8 }}>
              <CoachIcon size={24} />
              <Text style={{ flexShrink: 1, color: t.mute, fontSize: 13, textAlign: 'center' }}>Rule: {lesson.takeaway}</Text>
            </View>
          ) : null}
        </View>
        <Pop bump={result === 'right'} from={result === 'right' ? 0.8 : 1}>
          <Button title="Next: make it yours" disabled={result !== 'right'} onPress={() => setPhase('pick')} style={{ marginBottom: 8 }} />
        </Pop>
      </View>
    );
  }

  return <OutfitBuilder lesson={lesson} onBack={() => setPhase('check')} onDone={onDone} />;
}

/** Step 4: confetti, Style IQ counting up, the streak flame growing, then today's rule again and tomorrow. */
function Finish({ lesson, pick, replay, from, onDone }: { lesson: Lesson; pick: BuiltResult | null; replay?: boolean; from: number; onDone: () => void }) {
  const t = useTheme();
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const live = liveStreak(streak, dayKey(new Date()));
  const look: Look = lesson.check.right;
  return (
    <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
      <RiseIn>
        <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink, textAlign: 'center' }}>{replay ? 'Lesson replayed' : 'Session done'}</Text>
      </RiseIn>
      <View style={{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
        <Pop bump="finish" from={0.6}>
          {pick ? (
            <View style={{ width: 118, height: 180, borderRadius: 14, overflow: 'hidden', backgroundColor: '#e8dfd1' }}>
              <OutfitArt {...pick.built} />
            </View>
          ) : (
            <LookCard look={look} small style={{ width: 118, height: 180 }} />
          )}
        </Pop>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
          <Confetti colours={[...t.grad, t.a1, pick?.built.top ?? hex(look.top)!]} count={36} reach={2.3} style={{ left: '50%', top: '45%' }} />
        </View>
      </View>
      {pick ? <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center', marginTop: -4 }}>Saved to Outfits.</Text> : null}
      {replay ? (
        <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>{'Replays don\u2019t add Style IQ or count toward your streak.'}</Text>
      ) : (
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
      )}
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
