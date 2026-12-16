import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/state/theme';

/**
 * The mascot: a simple drawn stand-in for Bizz, dressed in the palette colours.
 * "cheer" raises both arms and hops; "nudge" waves one arm. Swap the drawing for Bizz art later.
 */
export function Mascot({ size = 72, mood = 'cheer' }: { size?: number; mood?: 'cheer' | 'nudge' | 'idle' }) {
  const t = useTheme();
  const hop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (mood === 'idle') return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
      { iterations: mood === 'cheer' ? 3 : 2 },
    );
    a.start();
    return () => a.stop();
  }, [hop, mood]);
  const ty = hop.interpolate({ inputRange: [0, 1], outputRange: [0, mood === 'cheer' ? -size * 0.14 : -size * 0.05] });
  const rot = hop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', mood === 'nudge' ? '-6deg' : '0deg'] });
  const jacket = t.hasPalette ? t.a1 : t.ink;
  const tie = t.hasPalette ? t.a2 : t.mute;
  const skin = '#c99a77';
  const arms =
    mood === 'cheer'
      ? 'M30 58 L18 34 M70 58 L82 34'
      : mood === 'nudge'
        ? 'M30 58 L22 80 M70 58 L84 38'
        : 'M30 58 L22 82 M70 58 L78 82';
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY: ty }, { rotate: rot }] }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={arms} stroke={jacket} strokeWidth={9} strokeLinecap="round" fill="none" />
        <Rect x={28} y={50} width={44} height={40} rx={14} fill={jacket} />
        <Path d="M50 52 L45 62 L50 80 L55 62 Z" fill={tie} />
        <Path d="M42 50 L50 58 L58 50 Z" fill="#ffffff" />
        <Circle cx={50} cy={32} r={19} fill={skin} />
        <Path d="M31 30 Q34 12 50 12 Q66 12 69 28 Q60 20 50 22 Q40 20 31 30 Z" fill="#2b2420" />
        <Ellipse cx={43} cy={33} rx={2.2} ry={2.8} fill="#1d1d1d" />
        <Ellipse cx={57} cy={33} rx={2.2} ry={2.8} fill="#1d1d1d" />
        <Path d={mood === 'nudge' ? 'M44 42 Q50 44 56 42' : 'M43 40 Q50 47 57 40'} stroke="#1d1d1d" strokeWidth={2} fill="none" strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}
