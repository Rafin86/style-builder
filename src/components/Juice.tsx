import * as Haptics from 'expo-haptics';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Line, Path, Rect } from 'react-native-svg';

import { GradientHeart } from './ui';

/**
 * Small pieces of motion shared across the app so every press, pick and finish answers with some bounce.
 * Everything here is smooth springs and eases, never a jump.
 */

const AnimatedRect = Animated.createAnimatedComponent(Rect);

// ---------------------------------------------------------------------------------------------
// The outfit on its own, laid flat: polo, belt, slacks and shoes, each recolouring live.

/** The lesson's outfit colours. Shoes and belt default to a plain brown. */
export type OutfitColours = { top: string; bottom: string; shoes?: string; belt?: string };

const BROWN = '#5E4330';
const VIEW_W = 200;
const VIEW_H = 300;

// Shapes on a 200 x 300 canvas: polo at the top, belt across the waist, slacks below, shoes at the hem.
const POLO =
  'M84 14 C70 16 60 18 52 22 L26 36 C20 46 15 56 12 66 L40 78 L48 62 L49 124 C82 129 118 129 151 124 L152 62 L160 78 L188 66 C185 56 180 46 174 36 L148 22 C140 18 130 16 116 14 C110 22 90 22 84 14 Z';
const COLLAR_L = 'M84 14 C88 22 94 28 100 32 L92 44 L76 24 Z';
const COLLAR_R = 'M116 14 C112 22 106 28 100 32 L108 44 L124 24 Z';
const SLACKS = 'M52 134 L148 134 L152 272 L108 272 L101 170 L99 170 L92 272 L48 272 Z';
const SHOE_L = 'M44 278 C44 272 52 270 62 271 L90 276 C98 279 100 286 96 292 L50 293 C44 292 43 286 44 278 Z';
const SHOE_R = 'M156 278 C156 272 148 270 138 271 L110 276 C102 279 100 286 104 292 L150 293 C156 292 157 286 156 278 Z';

/**
 * One garment in one colour, changing to a new colour by flowing it down from the top edge
 * over the old one, in about half a second.
 */
function FlowFill({ d, colour, top, bottom, delay = 0 }: { d: string | string[]; colour: string; top: number; bottom: number; delay?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [cur, setCur] = useState(colour);
  const [under, setUnder] = useState(colour);
  const [reveal, setReveal] = useState(() => new Animated.Value(1));
  if (colour !== cur) {
    setUnder(cur);
    setCur(colour);
    setReveal(new Animated.Value(0));
  }
  useEffect(() => {
    const a = Animated.timing(reveal, { toValue: 1, delay, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [reveal, delay]);
  const paths = Array.isArray(d) ? d : [d];
  const h = bottom - top;
  return (
    <G>
      <Defs>
        <ClipPath id={`flow${id}`}>
          <AnimatedRect x={0} y={top} width={VIEW_W} height={reveal.interpolate({ inputRange: [0, 1], outputRange: [0, h] })} />
        </ClipPath>
      </Defs>
      {paths.map((p, i) => (
        <Path key={`u${i}`} d={p} fill={under} />
      ))}
      <G clipPath={`url(#flow${id})`}>
        {paths.map((p, i) => (
          <Path key={`n${i}`} d={p} fill={cur} />
        ))}
      </G>
    </G>
  );
}

/** The flat-lay outfit. Size is its height; the width follows. */
export function OutfitFlat({ colours, height }: { colours: OutfitColours; height: number }) {
  const shade = { fill: '#000', opacity: 0.14 };
  const light = { fill: '#fff', opacity: 0.12 };
  const seam = { stroke: '#000', strokeOpacity: 0.22, strokeWidth: 1.2 };
  return (
    <Svg width={(height * VIEW_W) / VIEW_H} height={height} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
      {/* Shoes first, so the slacks' hems sit over them. */}
      <FlowFill d={[SHOE_L, SHOE_R]} colour={colours.shoes ?? BROWN} top={270} bottom={294} delay={300} />
      <Path d="M50 288 L96 288 L96 292 L50 293 Z M104 288 L150 288 L150 293 L104 292 Z" {...shade} />
      <Path d="M58 274 C66 273 76 274 84 277" {...seam} fill="none" />
      <Path d="M142 274 C134 273 124 274 116 277" {...seam} fill="none" />

      <FlowFill d={SLACKS} colour={colours.bottom} top={134} bottom={272} delay={160} />
      <Path d="M52 134 L60 134 L58 272 L48 272 Z M148 134 L140 134 L142 272 L152 272 Z" {...shade} />
      <Line x1={74} y1={150} x2={72} y2={270} {...seam} />
      <Line x1={126} y1={150} x2={128} y2={270} {...seam} />
      <Line x1={52} y1={146} x2={148} y2={146} {...seam} />
      <Path d="M58 150 C64 156 70 158 78 158" {...seam} fill="none" />
      <Path d="M142 150 C136 156 130 158 122 158" {...seam} fill="none" />

      <FlowFill d={POLO} colour={colours.top} top={12} bottom={130} delay={0} />
      <FlowFill d={[COLLAR_L, COLLAR_R]} colour={colours.top} top={12} bottom={46} delay={0} />
      <Path d={COLLAR_L} {...light} />
      <Path d={COLLAR_R} {...light} />
      <Path d="M49 62 L49 124 C54 125 58 125 62 126 L60 64 Z M151 62 L151 124 C146 125 142 125 138 126 L140 64 Z" {...shade} />
      <Path d="M12 66 L40 78 L42 74 L15 61 Z M188 66 L160 78 L158 74 L185 61 Z" {...shade} />
      <Rect x={96} y={34} width={8} height={30} rx={1} {...shade} />
      <Circle cx={100} cy={44} r={1.8} fill="#fff" opacity={0.7} />
      <Circle cx={100} cy={55} r={1.8} fill="#fff" opacity={0.7} />
      <Line x1={52} y1={24} x2={49} y2={62} {...seam} />
      <Line x1={148} y1={24} x2={151} y2={62} {...seam} />

      <FlowFill d="M50 125 L150 125 L150 136 L50 136 Z" colour={colours.belt ?? BROWN} top={125} bottom={136} delay={120} />
      <Rect x={93} y={123} width={14} height={15} rx={2} fill="none" stroke="#D9C9A3" strokeWidth={2} />
    </Svg>
  );
}

// ---------------------------------------------------------------------------------------------

/** A spring-in wrapper: whenever `bump` changes, its contents pop up past full size and settle. */
export function Pop({ bump, children, style, from = 0.85 }: { bump: unknown; children: ReactNode; style?: StyleProp<ViewStyle>; from?: number }) {
  const s = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    s.setValue(from);
    Animated.spring(s, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
  }, [bump, s, from]);
  return <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Text that pops each time it changes. */
export function PopText({ children, style }: { children: string; style?: StyleProp<TextStyle> }) {
  const s = useRef(new Animated.Value(1)).current;
  const o = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    s.setValue(0.8);
    o.setValue(0);
    Animated.parallel([
      Animated.spring(s, { toValue: 1, friction: 5, tension: 200, useNativeDriver: true }),
      Animated.timing(o, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
  }, [children, s, o]);
  return <Animated.Text style={[style, { opacity: o, transform: [{ scale: s }] }]}>{children}</Animated.Text>;
}

/** A gentle, endless breathe in size, for the one thing on a screen he should tap. */
export function Breathe({ children, style, on = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; on?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!on) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, on]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] });
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** The streak flame: it flickers all the time, and grows with a bounce when `grow` changes. */
export function Flame({ size = 28, colour, inner = '#FFD27A', grow }: { size?: number; colour: string; inner?: string; grow?: unknown }) {
  const flick = useRef(new Animated.Value(0)).current;
  const big = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flick, { toValue: 1, duration: 260, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(flick, { toValue: -0.6, duration: 320, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(flick, { toValue: 0.4, duration: 220, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(flick, { toValue: 0, duration: 280, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [flick]);
  useEffect(() => {
    if (grow === undefined) return;
    big.setValue(0.5);
    Animated.spring(big, { toValue: 1, friction: 3, tension: 120, useNativeDriver: true }).start();
  }, [grow, big]);
  const scaleY = Animated.multiply(big, flick.interpolate({ inputRange: [-1, 1], outputRange: [0.93, 1.08] }));
  const rotate = flick.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] });
  return (
    <Animated.View style={{ width: size, height: size, transformOrigin: 'center bottom', transform: [{ scaleX: big }, { scaleY }, { rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M12 1.5c1.2 3.8 5.6 6.4 5.6 11.8a5.6 5.6 0 0 1-11.2 0c0-2.6 1.3-4.4 2.9-5.7-.1 1.8.5 3.2 1.8 3.8C10.9 8.2 11.3 4.5 12 1.5z" fill={colour} />
        <Path d="M12 11c.6 1.7 2.6 2.9 2.6 5.3a2.6 2.6 0 0 1-5.2 0c0-1.3.7-2.2 1.4-2.8.1.8.4 1.3.9 1.5.1-1.6.2-2.8.3-4z" fill={inner} />
      </Svg>
    </Animated.View>
  );
}

/** A star, for reward pop-ups that aren't about the streak. */
export function Star({ size = 28, colour }: { size?: number; colour: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17l-6 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill={colour} />
    </Svg>
  );
}

/** The icon on a reward pop-up: a coloured disc that pops in, overshoots and wiggles. */
export function MomentIcon({ kind, colour, ink }: { kind: 'flame' | 'star'; colour: string; ink: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    v.setValue(0);
    Animated.spring(v, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }).start();
  }, [v]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] });
  const rotate = v.interpolate({ inputRange: [0, 0.6, 1], outputRange: ['-40deg', '12deg', '0deg'] });
  return (
    <Animated.View
      style={{
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colour,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale }, { rotate }],
      }}>
      {kind === 'flame' ? <Flame size={30} colour={ink} inner={colour} /> : <Star size={28} colour={ink} />}
    </Animated.View>
  );
}

/** A number that counts up from `from` to `to` when it mounts or `to` changes. */
export function CountUp({ from, to, style, ms = 900 }: { from: number; to: number; style?: StyleProp<TextStyle>; ms?: number }) {
  const v = useRef(new Animated.Value(from)).current;
  const [n, setN] = useState(from);
  useEffect(() => {
    const id = v.addListener(({ value }) => setN(Math.round(value)));
    Animated.timing(v, { toValue: to, duration: ms, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [to, v, ms]);
  return <Animated.Text style={style}>{n}</Animated.Text>;
}

/**
 * The heart in Home's corner, which opens the wish list and saved list. A press squashes it, it bounces
 * back big, a little bubble of hearts floats up, and the phone gives a buzz; the list opens as the bounce
 * settles, so the press is always seen and felt first.
 */
export function HeartButton({ size = 26, onPress, label = 'Wish list and saved list' }: { size?: number; onPress: () => void; label?: string }) {
  const s = useRef(new Animated.Value(1)).current;
  const [burst, setBurst] = useState(0);
  const busy = useRef(false);
  const press = () => {
    if (busy.current) return;
    busy.current = true;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setBurst((b) => b + 1);
    Animated.sequence([
      Animated.timing(s, { toValue: 0.7, duration: 80, useNativeDriver: true }),
      Animated.spring(s, { toValue: 1.35, friction: 3, tension: 260, useNativeDriver: true }),
      Animated.spring(s, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
    ]).start();
    setTimeout(() => {
      busy.current = false;
      onPress();
    }, 420);
  };
  return (
    <Pressable onPress={press} hitSlop={14} accessibilityRole="button" accessibilityLabel={label} style={{ width: size + 12, height: size + 12, alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        {burst ? <HeartBubbles key={burst} size={size} /> : null}
      </View>
      <Animated.View pointerEvents="none" style={{ transform: [{ scale: s }] }}>
        <GradientHeart size={size} />
      </Animated.View>
    </Pressable>
  );
}

/** Six small hearts that float up and out from the big one and fade. */
function HeartBubbles({ size }: { size: number }) {
  const parts = useRef(
    Array.from({ length: 6 }, (_, i) => ({ v: new Animated.Value(0), dx: (i - 2.5) * 10 + [3, -2, 4, -4, 2, -3][i], rise: 34 + [14, 4, 22, 10, 18, 6][i], small: 0.35 + [0.1, 0.22, 0.05, 0.18, 0.12, 0.25][i] })),
  ).current;
  useEffect(() => {
    Animated.stagger(
      45,
      parts.map((p) => Animated.timing(p.v, { toValue: 1, duration: 620, easing: Easing.out(Easing.quad), useNativeDriver: true })),
    ).start();
  }, [parts]);
  return (
    <>
      {parts.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            opacity: p.v.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 0.9, 0] }),
            transform: [
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, -p.rise] }) },
              { scale: p.v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.2, p.small * 1.2, p.small] }) },
            ],
          }}>
          <GradientHeart size={size} />
        </Animated.View>
      ))}
    </>
  );
}
