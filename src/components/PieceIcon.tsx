import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Slot } from '@/logic/types';

const SHAPES: Record<Slot, { vb: string; d: string }> = {
  tee: { vb: '50 82 100 122', d: 'M70 90 Q100 82 130 90 L146 100 L140 128 L129 124 L129 200 L71 200 L71 124 L60 128 L54 100 Z' },
  bottom: { vb: '58 194 84 150', d: 'M71 199 L129 199 L131 338 L105 338 L100 232 L95 338 L69 338 Z' },
  jacket: { vb: '44 82 112 138', d: 'M64 96 L94 90 L97 140 L90 214 L66 214 L62 110 Z M136 96 L106 90 L103 140 L110 214 L134 214 L138 110 Z M54 98 L64 96 L62 196 L50 196 Z M146 98 L136 96 L138 196 L150 196 Z' },
  shoes: { vb: '54 326 92 40', d: 'M66 338 L96 338 L98 352 Q98 358 92 358 L62 358 Q58 358 60 352 Z M104 338 L134 338 L140 352 Q142 358 138 358 L108 358 Q102 358 102 352 Z' },
  belt: { vb: '64 180 72 38', d: 'M71 194 L129 194 L129 204 L71 204 Z M95 192 L105 192 L105 206 L95 206 Z' },
  watch: { vb: '50 170 32 32', d: 'M56 182 L76 182 L76 190 L56 190 Z M60 178 L72 178 Q74 178 74 180 L74 192 Q74 194 72 194 L60 194 Q58 194 58 192 L58 180 Q58 178 60 178 Z' },
};

/** A small moving picture of one piece, for the tick-through list. */
export function PieceIcon({ slot, colour, outline, size = 48 }: { slot: Slot; colour: string; outline: string; size?: number }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);
  const s = SHAPES[slot];
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) },
          { rotate: bob.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] }) },
        ],
      }}>
      <Svg width={size} height={size} viewBox={s.vb}>
        <Path d={s.d} fill={colour} stroke={outline} strokeWidth={1.5} />
      </Svg>
    </Animated.View>
  );
}
