import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { go } from '@/components/Iris';
import { Mascot } from '@/components/Mascot';
import { MascotRig } from '@/components/MascotRig';
import { PIECE_IMAGE, photoBg } from '@/components/images';
import { Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { DAILY_SWIPES, dayKey, liveStreak } from '@/logic/game';
import { hex, lessonFor, SESSION_CAP_MS, type Choice, type Lesson, type Look, type SessionTiming } from '@/logic/lessons';
import type { ReactionName } from '@/logic/rig';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

type Step = 'warmup' | 'lesson' | 'apply' | 'finish';
const STEPS: Step[] = ['warmup', 'lesson', 'apply', 'finish'];

/** Warm-up cards: pieces he owns first, topped up with the starter garments when his capsule is short. */
function warmupCards(owned: Record<string, string>) {
  const mine = LEVEL_ONE.filter((p) => owned[p.id]);
  const rest = LEVEL_ONE.filter((p) => !owned[p.id]);
  return [...mine, ...rest].slice(0, DAILY_SWIPES).map((p) => {
    const o = owned[p.id];
    return { id: p.id, name: p.name, image: o && o !== 'yes' ? { uri: o } : PIECE_IMAGE[p.id] };
  });
}

/**
 * The tailor as large as the space allows: his figure is about 83% of the rig's square canvas,
 * so the canvas is sized to the space's height and left to spill into the empty margins.
 */
function BigTailor({ look, reaction, play, max = 560 }: { look: Look; reaction?: ReactionName; play?: number; max?: number }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const size = Math.min(box.h / 0.86, box.w * 2.2, max);
  return (
    <View
      style={{ flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size > 0 ? <Tailor look={look} size={size} reaction={reaction} play={play} /> : null}
    </View>
  );
}

/** The tailor wearing a lesson look. */
function Tailor({ look, size, reaction, play }: { look: Look; size: number; reaction?: ReactionName; play?: number }) {
  return <MascotRig size={size} top={hex(look.top)!} bottom={hex(look.bottom)!} shoes={hex(look.shoes)} belt={hex(look.belt)} reaction={reaction} play={play} />;
}

function Flame({ size = 28, colour }: { size?: number; colour: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.4 1.2-4 2.6-5.2-.1 1.6.5 2.9 1.6 3.4C11 8.6 11.4 5.2 12 2z" fill={colour} />
    </Svg>
  );
}

/**
 * The daily session: warm-up swipes, one lesson the tailor shows on himself, one pick, and a finish screen.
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
              <View key={s} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= index ? t.a1 : t.line }} />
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
  const [nod, setNod] = useState(0);
  const pos = useRef(new Animated.ValueXY()).current;
  const iRef = useRef(0);
  iRef.current = i;
  const answer = (dir: 1 | -1) => {
    // Points, chime and buzz on release; the robot nods at once.
    useStore.getState().award('swipe');
    setNod((n) => n + 1);
    Animated.timing(pos, { toValue: { x: dir * 600, y: -40 }, duration: 180, useNativeDriver: false }).start(() => {
      pos.setValue({ x: 0, y: 0 });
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
        else Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
      },
    }),
  ).current;
  const card = cards[i];
  const rotate = pos.x.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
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
              transform: [{ translateX: pos.x }, { translateY: pos.y }, { rotate }],
            }}>
            <Image source={card.image} style={{ flex: 1, width: '100%' }} resizeMode="contain" />
            <Text style={{ position: 'absolute', bottom: 10, left: 12, color: '#222', fontSize: 15, fontWeight: '600' }}>{card.name}</Text>
          </Animated.View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Button title="Not this week" outline onPress={() => answer(-1)} style={{ flex: 1 }} />
        <Mascot size={56} reaction={nod ? 'nod' : 'idle'} play={nod} />
        <Button title="Yes" onPress={() => answer(1)} style={{ flex: 1 }} />
      </View>
      <Text style={{ color: t.mute, fontSize: 12, textAlign: 'center' }}>
        {i + 1} of {cards.length}
      </Text>
    </View>
  );
}

/** Step 2: the tailor shows the idea on himself, one change at a time. */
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
  const shown = lesson.demo[Math.max(frame, 0)];
  const last = frame >= lesson.demo.length - 1;
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ color: t.mute, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' }}>Day {lesson.day}</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{lesson.title}</Text>
      <View style={{ flex: 1 }}>
        <BigTailor look={shown.look} reaction={frame < 0 ? 'hello' : last ? 'smallWin' : 'nod'} play={frame + 1} />
        {lesson.day === 4 ? (
          <View style={{ position: 'absolute', right: 0, top: '30%' }}>
            <Bars frame={frame} />
          </View>
        ) : null}
      </View>
      <Text style={{ fontFamily: SERIF, fontSize: 19, color: t.ink, textAlign: 'center', minHeight: 50 }}>{frame < 0 ? lesson.intro : shown.caption}</Text>
      <Button title="Got it" disabled={!last} onPress={onDone} style={{ opacity: last ? 1 : 0.4, marginBottom: 8 }} />
    </View>
  );
}

/** Day 4's 60-30-10 bars, filling one at a time beside him. */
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
          <View style={{ height: 10, backgroundColor: t.line, borderRadius: 5, overflow: 'hidden' }}>
            <View style={{ height: 10, width: frame >= i ? `${r.pct}%` : '0%', backgroundColor: r.colour }} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Step 3: he picks one look; the tailor wears it and reacts. */
function Apply({ lesson, pick, onPick, onDone }: { lesson: Lesson; pick: Choice | null; onPick: (c: Choice) => void; onDone: () => void }) {
  const t = useTheme();
  const [play, setPlay] = useState(0);
  const look = pick?.look ?? lesson.demo[0].look;
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink }}>{lesson.question}</Text>
      <BigTailor look={look} reaction={pick ? 'smallWin' : 'thinking'} play={play} />
      <Text style={{ fontFamily: SERIF, fontSize: 17, color: t.ink, textAlign: 'center', minHeight: 24 }}>{pick?.line ?? ''}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {lesson.choices.map((c) => {
          const on = pick?.label === c.label;
          return (
            <Tap
              key={c.label}
              onPress={() => {
                onPick(c);
                setPlay((p) => p + 1);
              }}
              accessibilityLabel={c.label}
              style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 8, borderRadius: 4, backgroundColor: t.surface, borderWidth: 2, borderColor: on ? t.a1 : 'transparent' }}>
              <View style={{ flexDirection: 'row', gap: 3 }}>
                {[c.look.top, c.look.bottom, c.look.shoes ?? c.look.belt].filter(Boolean).map((k, j) => (
                  <View key={j} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: hex(k), borderWidth: 1, borderColor: t.line }} />
                ))}
              </View>
              <Text style={{ color: t.ink, fontSize: 13, textAlign: 'center' }}>{c.label}</Text>
            </Tap>
          );
        })}
      </View>
      <Button title="Wear it" disabled={!pick} onPress={onDone} style={{ opacity: pick ? 1 : 0.4, marginBottom: 8 }} />
    </View>
  );
}

/** Step 4: Style IQ goes up, the streak flame, a cheer, the takeaway and tomorrow. */
function Finish({ lesson, pick, overTime, onDone }: { lesson: Lesson; pick: Choice | null; overTime: boolean; onDone: () => void }) {
  const t = useTheme();
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const live = liveStreak(streak, dayKey(new Date()));
  const look = pick?.look ?? lesson.demo[lesson.demo.length - 1].look;
  return (
    <View style={{ flex: 1, gap: 12, alignItems: 'center' }}>
      <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink, alignSelf: 'flex-start' }}>{overTime ? 'Time is up. Nice work.' : 'Session done'}</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Tailor look={look} size={200} reaction="levelUp" play={1} />
      </View>
      <View style={{ flexDirection: 'row', gap: 24, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Flame colour={t.a1} />
          <Text style={{ fontFamily: SERIF, fontSize: 24, color: t.ink }}>{live}</Text>
          <Text style={{ color: t.mute, fontSize: 13 }}>day{live === 1 ? '' : 's'}</Text>
        </View>
        <Text style={{ color: t.ink, fontSize: 15 }}>Style IQ {xp}</Text>
      </View>
      <Text style={{ fontFamily: SERIF, fontSize: 21, color: t.ink, textAlign: 'center' }}>{lesson.takeaway}</Text>
      <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>{lesson.tomorrow}</Text>
      <Button title="Done" onPress={onDone} style={{ alignSelf: 'stretch', marginBottom: 8 }} />
    </View>
  );
}
