import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { Move, Palette, Slot } from '@/logic/types';

/** How one piece shows on him. */
export type PieceState = { state: 'owned' | 'trying'; colour: string } | { state: 'ghost' } | { state: 'none' };

/** True when the piece is actually worn (not an outline and not left off). */
const worn = (p: PieceState) => p.state === 'owned' || p.state === 'trying';
export type Outfit = Record<Slot, PieceState>;

export interface AvatarHandle {
  walkIn: () => Promise<void>;
  walkOff: () => Promise<void>;
  doMove: (move: Move | 'turn') => Promise<void>;
  photoShoot: () => Promise<void>;
}

interface Props {
  palette: Palette;
  outfit: Outfit;
  /** Width in px; height is twice this. */
  size: number;
  /** Start off-stage and walk into the spotlight on mount. */
  walkInOnMount?: boolean;
  /** Small mirror moves every few seconds while nothing else happens. */
  idle?: boolean;
  /** Slot whose piece pulses in the accent colour (store alert or a highlight). */
  pulseSlot?: Slot | null;
  onSlotPress?: (slot: Slot) => void;
}

// Drawing space is 200 x 400.
const VB_W = 200;
const VB_H = 400;
const L_SHOULDER = { x: 66, y: 98 };
const R_SHOULDER = { x: 134, y: 98 };

const PATHS: Record<Slot, string> = {
  tee: 'M70 90 Q100 82 130 90 L136 102 L129 200 L71 200 L64 102 Z',
  bottom: 'M71 199 L129 199 L131 338 L105 338 L100 232 L95 338 L69 338 Z',
  jacket: 'M64 96 L94 90 L97 140 L90 214 L66 214 L62 110 Z M136 96 L106 90 L103 140 L110 214 L134 214 L138 110 Z',
  shoes: 'M66 338 L96 338 L98 352 Q98 358 92 358 L62 358 Q58 358 60 352 Z M104 338 L134 338 L140 352 Q142 358 138 358 L108 358 Q102 358 102 352 Z',
  belt: 'M71 194 L129 194 L129 204 L71 204 Z',
  watch: 'M58 182 L74 182 L74 191 L58 191 Z',
};

const LEFT_ARM = 'M58 100 Q66 92 74 100 L73 196 Q66 202 59 196 Z';
const RIGHT_ARM = 'M126 100 Q134 92 142 100 L141 196 Q134 202 127 196 Z';
const LEFT_TEE_SLEEVE = 'M55 99 Q66 88 77 99 L77 132 L56 132 Z';
const RIGHT_TEE_SLEEVE = 'M123 99 Q134 88 145 99 L144 132 L123 132 Z';
const LEFT_JACKET_SLEEVE = 'M54 98 Q66 86 78 98 L77 198 L57 198 Z';
const RIGHT_JACKET_SLEEVE = 'M122 98 Q134 86 146 98 L143 198 L123 198 Z';

/** Tap targets, in drawing units, checked in this order. */
const ZONES: { slot: Slot; x: number; y: number; w: number; h: number }[] = [
  { slot: 'belt', x: 72, y: 190, w: 56, h: 18 },
  { slot: 'tee', x: 82, y: 96, w: 36, h: 94 },
  { slot: 'jacket', x: 50, y: 92, w: 32, h: 120 },
  { slot: 'jacket', x: 118, y: 92, w: 32, h: 120 },
  { slot: 'bottom', x: 68, y: 208, w: 64, h: 128 },
  { slot: 'shoes', x: 56, y: 336, w: 90, h: 26 },
  // Last, so it sits above the jacket zone on his left wrist.
  { slot: 'watch', x: 50, y: 176, w: 30, h: 22 },
];

function pieceProps(p: PieceState, palette: Palette, basic: boolean) {
  if (p.state === 'none') {
    // Not part of this look at all (for example no jacket): draw nothing.
    return { fill: 'none', fillOpacity: 0, stroke: 'none', strokeOpacity: 0, strokeWidth: 0, strokeDasharray: undefined };
  }
  if (p.state === 'owned' || p.state === 'trying') {
    return { fill: p.colour, fillOpacity: 1, stroke: '#000', strokeOpacity: 0.25, strokeWidth: 1, strokeDasharray: undefined };
  }
  // Missing piece: translucent outline, so he is never undressed.
  return {
    fill: palette.text,
    fillOpacity: basic ? 0.16 : 0.06,
    stroke: palette.text,
    strokeOpacity: 0.55,
    strokeWidth: 1.5,
    strokeDasharray: '5 4',
  };
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const run = (a: Animated.CompositeAnimation) => new Promise<void>((r) => a.start(() => r()));

export const Avatar = forwardRef<AvatarHandle, Props>(function Avatar(
  { palette, outfit, size, walkInOnMount, idle, pulseSlot, onSlotPress },
  ref,
) {
  const W = size;
  const H = size * 2;
  const k = W / VB_W;

  const x = useRef(new Animated.Value(walkInOnMount ? -W * 1.3 : 0)).current;
  const y = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const turn = useRef(new Animated.Value(1)).current;
  const lArm = useRef(new Animated.Value(0)).current;
  const rArm = useRef(new Animated.Value(0)).current;
  const flash = useRef(new Animated.Value(0)).current;
  const sparkle = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);
  const sparkleAt = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const t = (v: Animated.Value, to: number, ms: number, easing = Easing.inOut(Easing.quad)) =>
    Animated.timing(v, { toValue: to, duration: ms, easing, useNativeDriver: true });

  const arms = (l: number, r: number, ms: number) => Animated.parallel([t(lArm, l, ms), t(rArm, r, ms)]);

  const steps = (n: number, ms: number) =>
    Animated.sequence(
      Array.from({ length: n }, (_, i) =>
        Animated.parallel([
          Animated.sequence([t(y, -5, ms / 2), t(y, 0, ms / 2)]),
          arms(i % 2 ? 14 : -14, i % 2 ? 14 : -14, ms),
        ]),
      ),
    );

  const walkIn = useCallback(async () => {
    busy.current = true;
    x.setValue(-W * 1.3);
    await run(Animated.parallel([t(x, 0, 1500, Easing.out(Easing.quad)), steps(6, 250)]));
    await run(arms(0, 0, 200));
    // Strikes a pose: a quarter turn and back, then settles.
    await run(Animated.sequence([t(turn, 0.6, 260), t(turn, 1, 260)]));
    await run(Animated.parallel([arms(-10, 10, 300), t(scale, 1.03, 300)]));
    await wait(350);
    await run(Animated.parallel([arms(0, 0, 300), t(scale, 1, 300)]));
    busy.current = false;
  }, [W]); // eslint-disable-line react-hooks/exhaustive-deps

  const walkOff = useCallback(async () => {
    busy.current = true;
    await run(Animated.parallel([t(x, W * 1.3, 1300, Easing.in(Easing.quad)), steps(5, 260)]));
    await run(arms(0, 0, 100));
    busy.current = false;
  }, [W]); // eslint-disable-line react-hooks/exhaustive-deps

  const showSparkle = async (sx: number, sy: number) => {
    sparkleAt.current = { x: sx, y: sy };
    await run(Animated.sequence([t(sparkle, 1, 180), t(sparkle, 0.3, 160), t(sparkle, 1, 160), t(sparkle, 0, 300)]));
  };

  const doMove = useCallback(async (move: Move | 'turn') => {
    busy.current = true;
    switch (move) {
      case 'shoulders':
        // Brushes his shoulders off: right hand up to the left shoulder, two quick brushes.
        await run(arms(0, 128, 320));
        await run(Animated.sequence([t(rArm, 112, 110), t(rArm, 132, 110), t(rArm, 112, 110), t(rArm, 132, 110)]));
        await run(arms(-128, 0, 360));
        await run(Animated.sequence([t(lArm, -112, 110), t(lArm, -132, 110)]));
        await run(arms(0, 0, 320));
        break;
      case 'collar':
        await run(arms(-150, 150, 380));
        await run(Animated.sequence([t(y, -3, 150), t(y, 0, 150)]));
        await wait(250);
        await run(arms(0, 0, 360));
        break;
      case 'pockets':
        await run(Animated.parallel([arms(-9, 9, 300), t(turn, 0.85, 300)]));
        await wait(900);
        await run(Animated.parallel([arms(0, 0, 300), t(turn, 1, 300)]));
        break;
      case 'shine':
        await run(Animated.parallel([t(y, 10, 300), arms(-24, 24, 300)]));
        await showSparkle(84, 350);
        await run(Animated.parallel([t(y, 0, 300), arms(0, 0, 300)]));
        break;
      case 'watch':
        // Raises his left wrist and checks the time.
        await run(arms(-62, 0, 360));
        await run(Animated.sequence([t(y, -2, 150), t(y, 0, 150)]));
        await wait(500);
        await run(arms(0, 0, 320));
        await showSparkle(66, 188);
        break;
      case 'belt':
        await run(arms(-20, 20, 300));
        await showSparkle(100, 199);
        await run(arms(0, 0, 300));
        break;
      case 'turn':
        await run(Animated.sequence([t(turn, 0.55, 380), t(turn, 1, 380)]));
        break;
    }
    busy.current = false;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const photoShoot = useCallback(async () => {
    busy.current = true;
    const pop = () => Animated.sequence([t(flash, 0.85, 60), t(flash, 0, 260)]);
    // Step forward.
    await run(Animated.parallel([t(scale, 1.14, 600), t(y, 14, 600), pop()]));
    // Turn to show the angles.
    await run(Animated.sequence([t(turn, 0.5, 420), pop(), t(turn, 1, 420)]));
    await run(Animated.sequence([t(turn, 0.5, 420), t(turn, 1, 420), pop()]));
    // Step back and hold the pose, hands in pockets.
    await run(Animated.parallel([t(scale, 1, 600), t(y, 0, 600)]));
    await run(arms(-9, 9, 300));
    await run(Animated.sequence([pop(), pop(), pop()]));
    await wait(700);
    await run(arms(0, 0, 300));
    busy.current = false;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(ref, () => ({ walkIn, walkOff, doMove, photoShoot }), [walkIn, walkOff, doMove, photoShoot]);

  useEffect(() => {
    if (walkInOnMount) walkIn();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Idle: now and then he does what a man does in front of a mirror.
  useEffect(() => {
    if (!idle) return;
    const moves: (Move | 'turn')[] = ['pockets', 'turn', 'collar', 'pockets'];
    let i = 0;
    const id = setInterval(() => {
      if (busy.current) return;
      doMove(moves[i++ % moves.length]);
    }, 7000);
    return () => clearInterval(id);
  }, [idle, doMove]);

  useEffect(() => {
    if (!pulseSlot) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(Animated.sequence([t(pulse, 1, 650), t(pulse, 0.25, 650)]));
    loop.start();
    return () => loop.stop();
  }, [pulseSlot]); // eslint-disable-line react-hooks/exhaustive-deps

  const deg = (v: Animated.Value) => v.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });

  const silhouette = palette.surfaceRaised;
  const rim = palette.textMuted;
  const jacket = outfit.jacket;
  const jacketOn = worn(jacket);
  const jacketOpacity = jacketOn ? 1 : jacket.state === 'none' ? 0 : 0.04;

  const sleeves = (side: 'l' | 'r') => {
    const teeSleeve = side === 'l' ? LEFT_TEE_SLEEVE : RIGHT_TEE_SLEEVE;
    const jacketSleeve = side === 'l' ? LEFT_JACKET_SLEEVE : RIGHT_JACKET_SLEEVE;
    return (
      <>
        <Path d={teeSleeve} {...pieceProps(outfit.tee, palette, true)} />
        <Path d={jacketSleeve} {...pieceProps(jacket, palette, false)} fillOpacity={jacketOpacity} />
      </>
    );
  };

  const armLayer = (side: 'l' | 'r') => {
    const pivot = side === 'l' ? L_SHOULDER : R_SHOULDER;
    const hand = side === 'l' ? { x: 66, y: 204 } : { x: 134, y: 204 };
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { transformOrigin: `${pivot.x * k}px ${pivot.y * k}px`, transform: [{ rotate: deg(side === 'l' ? lArm : rArm) }] },
        ]}>
        <Svg width={W} height={H} viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Path d={side === 'l' ? LEFT_ARM : RIGHT_ARM} fill={silhouette} stroke={rim} strokeOpacity={0.35} />
          <Circle cx={hand.x} cy={hand.y} r={8} fill={silhouette} stroke={rim} strokeOpacity={0.35} />
          {sleeves(side)}
          {side === 'l' && (
            <>
              <Path d={PATHS.watch} {...pieceProps(outfit.watch, palette, false)} />
              {worn(outfit.watch) && <Circle cx={66} cy={186.5} r={3.2} fill="#C9A86A" />}
            </>
          )}
        </Svg>
      </Animated.View>
    );
  };

  const zones = useMemo(
    () =>
      ZONES.map((z, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          accessibilityLabel={`Shop ${z.slot}`}
          onPress={() => onSlotPress?.(z.slot)}
          style={{ position: 'absolute', left: z.x * k, top: z.y * k, width: z.w * k, height: z.h * k }}
        />
      )),
    [k, onSlotPress],
  );

  return (
    <View style={{ width: W, height: H }}>
      {/* The spotlight and the floor. */}
      <Svg width={W} height={H} viewBox={`0 0 ${VB_W} ${VB_H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.text} stopOpacity="0.02" />
            <Stop offset="1" stopColor={palette.text} stopOpacity="0.13" />
          </LinearGradient>
          <RadialGradient id="pool" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={palette.text} stopOpacity="0.35" />
            <Stop offset="1" stopColor={palette.text} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Path d="M80 0 L120 0 L190 372 L10 372 Z" fill="url(#cone)" />
        <Ellipse cx={100} cy={364} rx={92} ry={22} fill="url(#pool)" />
      </Svg>

      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateX: x }, { translateY: y }, { scale }, { scaleX: turn }] },
        ]}>
        {/* His shadow on the floor. */}
        <Svg width={W} height={H} viewBox={`0 0 ${VB_W} ${VB_H}`} style={StyleSheet.absoluteFill}>
          <Ellipse cx={100} cy={362} rx={48} ry={7} fill="#000" fillOpacity={0.45} />
          {/* Head and neck: a shadow, no face. */}
          <Rect x={92} y={68} width={16} height={18} fill={silhouette} />
          <Circle cx={100} cy={52} r={20} fill={silhouette} stroke={rim} strokeOpacity={0.35} />
          <Path d={PATHS.bottom} {...pieceProps(outfit.bottom, palette, true)} />
          <Path d={PATHS.shoes} {...pieceProps(outfit.shoes, palette, false)} />
          <Path d={PATHS.tee} {...pieceProps(outfit.tee, palette, true)} />
          <Path d="M90 87 Q100 96 110 87" fill="none" stroke={rim} strokeOpacity={0.5} />
          <G>
            <Path d={PATHS.belt} {...pieceProps(outfit.belt, palette, false)} />
            {worn(outfit.belt) && <Rect x={96} y={194} width={8} height={10} fill="#C9A86A" />}
          </G>
          <Path d={PATHS.jacket} {...pieceProps(jacket, palette, false)} fillOpacity={jacketOpacity} />
          {jacketOn && (
            <>
              <Path d="M94 90 L86 128 L97 140" fill="none" stroke="#000" strokeOpacity={0.35} />
              <Path d="M106 90 L114 128 L103 140" fill="none" stroke="#000" strokeOpacity={0.35} />
              <Circle cx={95} cy={168} r={2.2} fill="#000" fillOpacity={0.4} />
            </>
          )}
        </Svg>

        {armLayer('l')}
        {armLayer('r')}

        {/* Accent outline: the store alert, or the piece being celebrated. */}
        {pulseSlot ? (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pulse }]}>
            <Svg width={W} height={H} viewBox={`0 0 ${VB_W} ${VB_H}`}>
              <Path d={PATHS[pulseSlot]} fill={palette.accent} fillOpacity={0.18} stroke={palette.accent} strokeWidth={4} />
            </Svg>
          </Animated.View>
        ) : null}

        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: sparkle }]}>
          <Sparkle k={k} at={sparkleAt} colour={palette.white} />
        </Animated.View>

        {onSlotPress ? zones : null}
      </Animated.View>

      {/* Camera flashes for the photo shoot. */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: flash, borderRadius: 16 }]} />
    </View>
  );
});

function Sparkle({ k, at, colour }: { k: number; at: { current: { x: number; y: number } }; colour: string }) {
  const { x, y } = at.current;
  const s = 26 * k;
  return (
    <Svg width={s} height={s} viewBox="0 0 26 26" style={{ position: 'absolute', left: x * k - s / 2, top: y * k - s / 2 }}>
      <Path d="M13 0 L15.5 10.5 L26 13 L15.5 15.5 L13 26 L10.5 15.5 L0 13 L10.5 10.5 Z" fill={colour} />
    </Svg>
  );
}

/** Builds the outfit he wears from what is owned, what is being tried on, and the rest as outlines. */
export function outfitFrom(
  owned: Record<string, string>,
  itemSlots: { id: string; slot: Slot }[],
  trying?: { slot: Slot; colour: string } | null,
): Outfit {
  const o: Outfit = { tee: { state: 'ghost' }, bottom: { state: 'ghost' }, jacket: { state: 'ghost' }, shoes: { state: 'ghost' }, belt: { state: 'ghost' }, watch: { state: 'ghost' } };
  for (const { id, slot } of itemSlots) {
    if (owned[id]) o[slot] = { state: 'owned', colour: owned[id] };
  }
  if (trying) o[trying.slot] = { state: 'trying', colour: trying.colour };
  return o;
}
