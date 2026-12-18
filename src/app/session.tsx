import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Platform, Text, View } from 'react-native';

import { Confetti } from '@/components/GameFx';
import { go } from '@/components/Iris';
import { CountUp, Flame, OutfitFlat, Pop, PopText, type OutfitColours } from '@/components/Juice';
import { PIECE_IMAGE, photoBg } from '@/components/images';
import { RiseIn, Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { DAILY_SWIPES, dayKey, liveStreak } from '@/logic/game';
import { hex, lessonFor, SESSION_CAP_MS, type Choice, type Lesson, type Look, type SessionTiming } from '@/logic/lessons';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

type Step = 'warmup' | 'lesson' | 'apply' | 'finish';
const STEPS: Step[] = ['warmup', 'lesson', 'apply', 'finish'];

const tick = () => {
  if (Platform.OS !== 'web') void Haptics.selectionAsync();
};

/** Warm-up cards: pieces he owns first, topped up with the starter garments when his capsule is short. */
function warmupCards(owned: Record<string, string>) {
  const mine = LEVEL_ONE.filter((p) => owned[p.id]);
  const rest = LEVEL_ONE.filter((p) => !owned[p.id]);
  return [...mine, ...rest].slice(0, DAILY_SWIPES).map((p) => {
    const o = owned[p.id];
    return { id: p.id, name: p.name, image: o && o !== 'yes' ? { uri: o } : PIECE_IMAGE[p.id] };
  });
}

/** A lesson look as garment colours. */
function lookColours(look: Look): OutfitColours {
  return { top: hex(look.top)!, bottom: hex(look.bottom)!, shoes: hex(look.shoes), belt: hex(look.belt) };
}

/**
 * The outfit laid flat, as tall as the space allows. Each change of colour flows down the garments,
 * and the whole outfit gives a small bounce.
 */
function BigOutfit({ look, bump, max = 440 }: { look: Look; bump?: number; max?: number }) {
  const [h, setH] = useState(0);
  const key = `${look.top}.${look.bottom}.${look.shoes ?? ''}.${look.belt ?? ''}.${bump ?? 0}`;
  return (
    <View style={{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }} onLayout={(e) => setH(e.nativeEvent.layout.height)}>
      {h > 0 ? (
        <Pop bump={key} from={0.93}>
          <OutfitFlat colours={lookColours(look)} height={Math.min(h * 0.94, max)} />
        </Pop>
      ) : null}
    </View>
  );
}

/** One segment of the progress bar: it springs full and glows in the palette colour. */
function StepBar({ on, colour, track }: { on: boolean; colour: string; track: string }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 7, tension: 70, useNativeDriver: true }).start();
  }, [on, v]);
  return (
    <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: track }}>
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
  );
}

/**
 * The daily session: warm-up swipes, one lesson shown on the outfit, one pick, and a finish screen.
 * Capped at two minutes; each step's time is logged for tuning the lessons.
 */
export default function Session() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  // The lesson is fixed when the session opens, so finishing (which moves the count on) doesn't change it mid-screen.
  const [lesson] = useState<Lesson>(() => {
    const s = useStore.getState();
    return lessonFor(s.sessionsDone, s.picks);
  });
  const cards = useMemo(() => warmupCards(owned), [owned]);
  const [step, setStep] = useState<Step>('warmup');
  const [pick, setPick] = useState<Choice | null>(null);
  const [overTime, setOverTime] = useState(false);

  // Timing: when each step started, and how long each took.
  const started = useRef(0);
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
    s.set({
      sessionsDone: s.sessionsDone + 1,
      picks: pick && lesson.day <= 6 ? [...s.picks.filter((p) => p.day !== lesson.day), { day: lesson.day, label: pick.label, look: pick.look }] : s.picks,
    });
    s.award('session');
  }, [step, pick, lesson]);

  // The two-minute cap: past it, he goes straight to the finish.
  useEffect(() => {
    started.current = Date.now();
    stepStart.current = Date.now();
    const id = setInterval(() => {
      if (stepRef.current === 'finish') return;
      if (Date.now() - started.current > SESSION_CAP_MS) {
        setOverTime(true);
        goTo('finish');
      }
    }, 1000);
    return () => clearInterval(id);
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
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 8, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Tap onPress={() => go.back()} accessibilityLabel="Leave the session" hitSlop={12}>
            <Text style={{ color: t.mute, fontSize: 22 }}>×</Text>
          </Tap>
          <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
            {STEPS.map((s, i) => (
              <StepBar key={s} on={i <= index} colour={t.a1} track={t.line} />
            ))}
          </View>
        </View>
        {step === 'warmup' ? <Warmup cards={cards} onDone={() => goTo('lesson')} /> : null}
        {step === 'lesson' ? <LessonDemo lesson={lesson} onDone={() => goTo('apply')} /> : null}
        {step === 'apply' ? <Apply lesson={lesson} pick={pick} onPick={setPick} onDone={() => goTo('finish')} /> : null}
        {step === 'finish' ? <Finish lesson={lesson} pick={pick} overTime={overTime} onDone={done} /> : null}
      </View>
    </Screen>
  );
}

/** Step 1: five quick swipes, right for yes, left for not this week. Every answer is fine. */
function Warmup({ cards, onDone }: { cards: { id: string; name: string; image: number | { uri: string } }[]; onDone: () => void }) {
  const t = useTheme();
  const [i, setI] = useState(0);
  const pos = useRef(new Animated.ValueXY()).current;
  const enter = useRef(new Animated.Value(0.86)).current;
  const iRef = useRef(0);
  iRef.current = i;
  const busy = useRef(false);
  // Each card springs up from a little smaller as it arrives.
  useEffect(() => {
    enter.setValue(0.86);
    Animated.spring(enter, { toValue: 1, friction: 5, tension: 160, useNativeDriver: false }).start();
  }, [i, enter]);
  const answer = (dir: 1 | -1) => {
    if (busy.current) return;
    busy.current = true;
    // Points, chime and buzz the moment he lets go; the card then snaps away.
    useStore.getState().award('swipe');
    Animated.timing(pos, { toValue: { x: dir * 600, y: -60 }, duration: 190, easing: Easing.in(Easing.quad), useNativeDriver: false }).start(() => {
      pos.setValue({ x: 0, y: 0 });
      busy.current = false;
      const next = iRef.current + 1;
      if (next >= cards.length) onDone();
      else setI(next);
    });
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6,
      onPanResponderMove: (_e, g) => pos.setValue({ x: g.dx, y: g.dy * 0.3 }),
      onPanResponderRelease: (_e, g) => {
        if (Math.abs(g.dx) > 70 || Math.abs(g.vx) > 0.6) answerRef.current(g.dx > 0 ? 1 : -1);
        else Animated.spring(pos, { toValue: { x: 0, y: 0 }, friction: 5, tension: 140, useNativeDriver: false }).start();
      },
    }),
  ).current;
  const card = cards[i];
  const rotate = pos.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-16deg', '0deg', '16deg'] });
  const yes = pos.x.interpolate({ inputRange: [0, 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const no = pos.x.interpolate({ inputRange: [-80, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const stamp = (colour: string) =>
    ({ position: 'absolute', top: 18, borderWidth: 3, borderColor: colour, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4 }) as const;
  return (
    <View style={{ flex: 1, gap: 12 }}>
      <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink }}>Warm-up</Text>
      <Text style={{ color: t.mute, fontSize: 14 }}>Would you wear this this week? No wrong answers.</Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {card ? (
          <Animated.View
            {...pan.panHandlers}
            style={{
              width: '82%',
              aspectRatio: 0.8,
              backgroundColor: photoBg(card.id),
              borderRadius: 4,
              overflow: 'hidden',
              elevation: 4,
              transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate }, { scale: enter }],
            }}>
            <Image source={card.image} style={{ flex: 1, width: '100%' }} resizeMode="contain" />
            <Text style={{ position: 'absolute', bottom: 10, left: 12, color: '#222', fontSize: 15, fontWeight: '600' }}>{card.name}</Text>
            <Animated.View style={[stamp(t.a1), { left: 14, opacity: yes, transform: [{ rotate: '-14deg' }] }]}>
              <Text style={{ color: t.a1, fontSize: 22, fontWeight: '900', letterSpacing: 2 }}>YES</Text>
            </Animated.View>
            <Animated.View style={[stamp('#6E6E6E'), { right: 14, opacity: no, transform: [{ rotate: '14deg' }] }]}>
              <Text style={{ color: '#6E6E6E', fontSize: 16, fontWeight: '900', letterSpacing: 1.5 }}>NOT THIS WEEK</Text>
            </Animated.View>
          </Animated.View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Button title="Not this week" outline onPress={() => answer(-1)} style={{ flex: 1 }} />
        <Button title="Yes" onPress={() => answer(1)} style={{ flex: 1 }} />
      </View>
      <PopText style={{ color: t.mute, fontSize: 13, textAlign: 'center', fontWeight: '600' }}>{`${i + 1} of ${cards.length}`}</PopText>
    </View>
  );
}

/** Step 2: the outfit shows the idea, one change at a time, each change flowing down the garments. */
function LessonDemo({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const t = useTheme();
  const [frame, setFrame] = useState(-1);
  const FRAME_MS = 1700;
  useEffect(() => {
    // A beat for the opening line, then one change every FRAME_MS.
    const first = setTimeout(() => setFrame(0), 900);
    return () => clearTimeout(first);
  }, []);
  useEffect(() => {
    if (frame < 0 || frame >= lesson.demo.length - 1) return;
    const id = setTimeout(() => setFrame((f) => f + 1), FRAME_MS);
    return () => clearTimeout(id);
  }, [frame, lesson.demo.length]);
  // A light tick with each change, so the colour change is felt as well as seen.
  useEffect(() => {
    if (frame > 0) tick();
  }, [frame]);
  const shown = lesson.demo[Math.max(frame, 0)];
  const last = frame >= lesson.demo.length - 1;
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ color: t.mute, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' }}>Day {lesson.day}</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{lesson.title}</Text>
      <View style={{ flex: 1 }}>
        <BigOutfit look={shown.look} />
        {lesson.day === 4 ? (
          <View style={{ position: 'absolute', right: 0, top: '30%' }}>
            <Bars frame={frame} />
          </View>
        ) : null}
      </View>
      <View style={{ minHeight: 54, justifyContent: 'center' }}>
        <PopText style={{ fontFamily: SERIF, fontSize: 20, color: t.ink, textAlign: 'center' }}>{frame < 0 ? lesson.intro : shown.caption}</PopText>
      </View>
      <Pop bump={last} from={last ? 0.8 : 1}>
        <Button title="Got it" disabled={!last} onPress={onDone} style={{ marginBottom: 8 }} />
      </Pop>
    </View>
  );
}

/** One of Day 4's bars, springing out to its share. */
function BarFill({ pct, colour, on, track }: { pct: number; colour: string; on: boolean; track: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [on, v]);
  return (
    <View style={{ height: 10, backgroundColor: track, borderRadius: 5, overflow: 'hidden' }}>
      <Animated.View style={{ height: 10, width: `${pct}%`, backgroundColor: colour, borderRadius: 5, transformOrigin: 'left', transform: [{ scaleX: v }] }} />
    </View>
  );
}

/** Day 4's 60-30-10 bars, filling one at a time beside the outfit. */
function Bars({ frame }: { frame: number }) {
  const t = useTheme();
  const rows = [
    { pct: 60, colour: hex('sage')! },
    { pct: 30, colour: hex('cream')! },
    { pct: 10, colour: hex('rust')! },
  ];
  return (
    <View style={{ gap: 8, width: 84 }}>
      {rows.map((r, i) => (
        <View key={r.pct} style={{ gap: 2 }}>
          <Text style={{ color: t.ink, fontSize: 12 }}>{r.pct}%</Text>
          <BarFill pct={r.pct} colour={r.colour} on={frame >= i} track={t.line} />
        </View>
      ))}
    </View>
  );
}

/** Step 3: he picks one look; the outfit changes to it with a pop and a burst of its colours. */
function Apply({ lesson, pick, onPick, onDone }: { lesson: Lesson; pick: Choice | null; onPick: (c: Choice) => void; onDone: () => void }) {
  const t = useTheme();
  const [play, setPlay] = useState(0);
  const look = pick?.look ?? lesson.demo[0].look;
  const c = lookColours(look);
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink }}>{lesson.question}</Text>
      <View style={{ flex: 1 }}>
        <BigOutfit look={look} bump={play} />
        {play ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
            <Confetti key={play} colours={[c.top, c.bottom, t.a1, c.shoes ?? t.a2]} count={22} reach={1.7} style={{ left: '50%', top: '38%' }} />
          </View>
        ) : null}
      </View>
      <View style={{ minHeight: 26, justifyContent: 'center' }}>
        {pick ? <PopText style={{ fontFamily: SERIF, fontSize: 18, color: t.ink, textAlign: 'center' }}>{pick.line}</PopText> : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {lesson.choices.map((ch) => {
          const on = pick?.label === ch.label;
          return (
            <Tap
              key={ch.label}
              depth={0.88}
              onPress={() => {
                onPick(ch);
                setPlay((p) => p + 1);
                if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              accessibilityLabel={ch.label}
              style={{ flex: 1 }}>
              <Pop
                bump={on ? play : 'off'}
                from={on ? 0.82 : 1}
                style={{ alignItems: 'center', gap: 4, paddingVertical: 8, borderRadius: 4, backgroundColor: t.surface, borderWidth: 2, borderColor: on ? t.a1 : 'transparent' }}>
                <View style={{ flexDirection: 'row', gap: 3 }}>
                  {[ch.look.top, ch.look.bottom, ch.look.shoes ?? ch.look.belt].filter(Boolean).map((k, j) => (
                    <View key={j} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: hex(k), borderWidth: 1, borderColor: t.line }} />
                  ))}
                </View>
                <Text style={{ color: t.ink, fontSize: 13, textAlign: 'center' }}>{ch.label}</Text>
              </Pop>
            </Tap>
          );
        })}
      </View>
      <Pop bump={!!pick} from={pick ? 0.8 : 1}>
        <Button title="Wear it" disabled={!pick} onPress={onDone} style={{ marginBottom: 8 }} />
      </Pop>
    </View>
  );
}

/** Step 4: confetti, Style IQ counting up, the streak flame growing, then the takeaway and tomorrow. */
function Finish({ lesson, pick, overTime, onDone }: { lesson: Lesson; pick: Choice | null; overTime: boolean; onDone: () => void }) {
  const t = useTheme();
  // The score before this session's points land, so it can count up to the new one.
  const [from] = useState(() => useStore.getState().xp);
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const live = liveStreak(streak, dayKey(new Date()));
  const look = pick?.look ?? lesson.demo[lesson.demo.length - 1].look;
  const c = lookColours(look);
  return (
    <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
      <RiseIn style={{ alignSelf: 'flex-start' }}>
        <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{overTime ? 'Time is up. Nice work.' : 'Session done'}</Text>
      </RiseIn>
      <View style={{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}>
        <Pop bump="finish" from={0.6}>
          <OutfitFlat colours={c} height={190} />
        </Pop>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
          <Confetti colours={[...t.grad, t.a1, c.top]} count={36} reach={2.3} style={{ left: '50%', top: '45%' }} />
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
      <RiseIn delay={450}>
        <Text style={{ fontFamily: SERIF, fontSize: 21, color: t.ink, textAlign: 'center' }}>{lesson.takeaway}</Text>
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
