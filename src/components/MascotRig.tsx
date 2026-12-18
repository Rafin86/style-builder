import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, View, type ColorValue } from 'react-native';

import { RIG_PARTS } from '@/components/rigParts';
import {
  BASE,
  BASE_FACE,
  BONES,
  facesFor,
  tracksFor,
  type Bone,
  type Channel,
  type Ease,
  type Eyes,
  type Mouth,
  type ReactionName,
} from '@/logic/rig';

/**
 * Bizz's tailor robot as a rig: each part sits on a bone that turns about its own joint, so he moves
 * smoothly instead of swapping drawings. He breathes, sways and blinks while idle, and a reaction
 * (hello, small win, level up, nudge, thinking, comeback) plays over the idle and eases back into it.
 * The robot stays pearl white; only the polo, sleeves and slacks take colour (and the shoes and belt
 * when a lesson gives them one).
 */
const EASE: Record<Ease, (t: number) => number> = {
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  back: Easing.out(Easing.back(1.8)),
  linear: Easing.linear,
};

const CHANNELS: Channel[] = ['r', 'sx', 'sy', 'dx', 'dy'];
const ALL_BONES = Object.keys(BONES) as Bone[];
const EYES: Eyes[] = ['open', 'blink', 'closed', 'surprised'];
const MOUTHS: Mouth[] = ['smile', 'closed', 'open', 'surprised'];

type Vals = Record<Bone, Record<Channel, Animated.Value>>;

function makeVals(): Vals {
  const v = {} as Vals;
  for (const b of ALL_BONES) {
    v[b] = {} as Record<Channel, Animated.Value>;
    for (const c of CHANNELS) v[b][c] = new Animated.Value(BASE[b]?.[c] ?? (c === 'sx' || c === 'sy' ? 1 : 0));
  }
  return v;
}

export type MascotRigProps = {
  size?: number;
  reaction?: ReactionName;
  /** Change this number to play the reaction again. */
  play?: number;
  top: ColorValue;
  bottom: ColorValue;
  /** Lesson demos colour the shoes and belt; without these they keep Bizz's fixed colours. */
  shoes?: ColorValue;
  belt?: ColorValue;
  /** Turn off the idle breathing and blinking (for a still render). */
  still?: boolean;
};

export function MascotRig({ size = 72, reaction = 'idle', play = 0, top, bottom, shoes, belt, still }: MascotRigProps) {
  const k = size / 1024; // canvas pixels to points for pivots and moves
  const kp = size / 512; // part boxes are stored on the 512 canvas
  const vals = useMemo(() => makeVals(), []);
  const idle = useMemo(
    () => ({ breath: new Animated.Value(0), sway: new Animated.Value(0), head: new Animated.Value(0), tape: new Animated.Value(0) }),
    [],
  );
  const [eyes, setEyes] = useState<Eyes>(BASE_FACE.eyes);
  const [mouth, setMouth] = useState<Mouth>(BASE_FACE.mouth);
  const faceEyes = useRef<Eyes>(BASE_FACE.eyes);

  // Idle: slow breathing in the torso, a gentle sway, the head a beat behind, the tape a beat behind that.
  useEffect(() => {
    if (still) return;
    const swing = (v: Animated.Value, ms: number, delay = 0) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(v, { toValue: -1, duration: ms * 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: ms, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
    const loops = [swing(idle.breath, 600), swing(idle.sway, 1000), swing(idle.head, 750, 200), swing(idle.tape, 900, 350)];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [idle, still]);

  // Blink every 3 to 5 seconds, unless a reaction has the eyes doing something else.
  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        if (faceEyes.current === 'open') {
          setEyes('blink');
          setTimeout(() => setEyes(faceEyes.current), 120);
        }
        next();
      }, 3000 + Math.random() * 2000);
    };
    next();
    return () => clearTimeout(t);
  }, [still]);

  // Reactions: every moving joint eases through its keys, starting from wherever it is now,
  // so a new reaction can cut in without a jump.
  const running = useRef<Animated.CompositeAnimation | null>(null);
  const touched = useRef(new Set<string>());
  useEffect(() => {
    running.current?.stop();
    const tracks = tracksFor(reaction);
    const ids = new Set(tracks.map((t) => `${t.bone}.${t.ch}`));
    const anims: Animated.CompositeAnimation[] = tracks.map((t) =>
      Animated.sequence(
        t.segs.map((s) =>
          Animated.timing(vals[t.bone][t.ch], {
            toValue: s.to,
            duration: s.dur,
            easing: EASE[s.ease],
            useNativeDriver: true,
          }),
        ),
      ),
    );
    // Joints the last reaction moved and this one doesn't go back to the everyday pose.
    for (const id of touched.current) {
      if (ids.has(id)) continue;
      const [b, c] = id.split('.') as [Bone, Channel];
      anims.push(
        Animated.timing(vals[b][c], {
          toValue: BASE[b]?.[c] ?? (c === 'sx' || c === 'sy' ? 1 : 0),
          duration: 220,
          easing: EASE.inOut,
          useNativeDriver: true,
        }),
      );
    }
    touched.current = ids;
    const all = Animated.parallel(anims);
    running.current = all;
    all.start();

    const timers = facesFor(reaction).map(({ at, face }) =>
      setTimeout(() => {
        if (face.eyes) {
          faceEyes.current = face.eyes;
          setEyes(face.eyes);
        }
        if (face.mouth) setMouth(face.mouth);
      }, at),
    );
    return () => {
      timers.forEach(clearTimeout);
      all.stop();
    };
  }, [reaction, play, vals]);

  const deg = (v: Animated.Value | Animated.AnimatedAddition) =>
    (v as Animated.Value).interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });

  // Idle offsets layered on top of the reaction values for a few joints.
  const extra: Partial<Record<Bone, Partial<Record<Channel, Animated.AnimatedInterpolation<number>>>>> = useMemo(
    () => ({
      torso: {
        sy: idle.breath.interpolate({ inputRange: [-1, 1], outputRange: [0, 0.015] }),
        r: idle.sway.interpolate({ inputRange: [-1, 1], outputRange: [-0.8, 0.8] }),
      },
      head: { r: idle.head.interpolate({ inputRange: [-1, 1], outputRange: [-1.6, 1.6] }) },
      tape: { r: idle.tape.interpolate({ inputRange: [-1, 1], outputRange: [-2, 2] }) },
      elR: { r: idle.sway.interpolate({ inputRange: [-1, 1], outputRange: [-2, 2] }) },
    }),
    [idle],
  );

  const boneStyle = (b: Bone) => {
    const v = vals[b];
    const x = extra[b] ?? {};
    const [px, py] = BONES[b].pivot;
    const r = x.r ? Animated.add(v.r, x.r) : v.r;
    const sy = x.sy ? Animated.add(v.sy, x.sy) : v.sy;
    return {
      position: 'absolute' as const,
      left: 0,
      top: 0,
      width: size,
      height: size,
      transformOrigin: [px * k, py * k, 0],
      transform: [
        { translateX: Animated.multiply(v.dx, k) },
        { translateY: Animated.multiply(v.dy, k) },
        { rotate: deg(r) },
        { scaleX: v.sx },
        { scaleY: sy },
      ],
    };
  };

  const part = (name: string, tint?: ColorValue, visible = true) => {
    const p = RIG_PARTS[name];
    if (!p) return null;
    return (
      <Image
        key={name}
        source={p.src}
        fadeDuration={0}
        style={{
          position: 'absolute',
          left: p.x * kp,
          top: p.y * kp,
          width: p.w * kp,
          height: p.h * kp,
          opacity: visible ? 1 : 0,
          ...(tint ? { tintColor: tint } : null),
        }}
      />
    );
  };
  const shoe = (side: 'left' | 'right') =>
    shoes ? [part(`shoe-${side}-tint`, shoes), part(`shoe-${side}-tint-shading`)] : part(`shoe-${side}`);
  const B = (b: Bone, children: React.ReactNode) => (
    <Animated.View key={b} style={boneStyle(b)} pointerEvents="none">
      {children}
    </Animated.View>
  );
  // The head and neck draw in front of the polo, but the neck ball sits behind the collar,
  // so the neck bone appears twice: once behind the polo, once (with the head) in front.
  const neckBack = (
    <Animated.View key="neckBack" style={boneStyle('neck')} pointerEvents="none">
      {part('neck')}
    </Animated.View>
  );

  return (
    <View
      style={{ width: size, height: size, overflow: 'visible' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none">
      {B(
        'root',
        <>
          {B('legR', [part('leg-right', bottom), part('leg-right-shading'), B('shoeR', shoe('right'))])}
          {B('legL', [part('leg-left', bottom), part('leg-left-shading'), B('shoeL', shoe('left'))])}
          {B('torso', [
            neckBack,
            part('polo', top),
            part('polo-shading'),
            ...(belt ? [part('belt-tint', belt), part('belt-tint-shading')] : [part('belt')]),
            B('shL', [
              B('elL', [B('wrL', part('hand-left')), part('forearm-left')]),
              part('upper-arm-left'),
              part('sleeve-left', top),
              part('sleeve-left-shading'),
            ]),
            B('shR', [
              B('elR', [B('wrR', part('hand-right')), part('forearm-right')]),
              part('upper-arm-right'),
              part('sleeve-right', top),
              part('sleeve-right-shading'),
            ]),
            B('tape', part('tape-measure')),
            B(
              'neck',
              B('head', [
                part('head'),
                ...EYES.map((e) => part(`eyes-${e}`, undefined, e === eyes)),
                ...MOUTHS.map((m) => part(`mouth-${m}`, undefined, m === mouth)),
                part('glasses'),
                B('hat', part('fedora')),
              ]),
            ),
          ])}
        </>,
      )}
    </View>
  );
}
