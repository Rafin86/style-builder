import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

/**
 * His palette colours pour out of the centre like ink, flood the screen, then drain away
 * and leave the app in his colours. Overlapping soft blobs give the liquid edge.
 */
export function Burst({ colours, onDone }: { colours: string[]; onDone?: () => void }) {
  const { width, height } = Dimensions.get('window');
  const big = Math.hypot(width, height);
  const blobs = useRef(
    Array.from({ length: 14 }, (_, i) => ({
      colour: colours[i % colours.length],
      angle: (i / 14) * Math.PI * 2 + (i % 3) * 0.4,
      dist: 40 + ((i * 37) % 120),
      size: 90 + ((i * 53) % 70),
      delay: i * 70,
      v: new Animated.Value(0),
    })),
  ).current;
  const fade = useRef(new Animated.Value(1)).current;
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const pour = blobs.map((b) =>
      Animated.sequence([
        Animated.delay(b.delay),
        Animated.timing(b.v, { toValue: 1, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    );
    Animated.sequence([
      Animated.parallel(pour),
      Animated.delay(250),
      Animated.timing(fade, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]).start(() => {
      setGone(true);
      onDone?.();
    });
  }, [blobs, fade, onDone]);

  if (gone) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: fade, overflow: 'hidden' }]}>
      {blobs.map((b, i) => {
        const scale = b.v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0.01, 1.2, (big / b.size) * 1.6] });
        const tx = b.v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(b.angle) * b.dist * 2] });
        const ty = b.v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(b.angle) * b.dist * 2] });
        return (
          <View key={i} style={{ position: 'absolute', left: width / 2 - b.size / 2, top: height / 2 - b.size / 2 }}>
            <Animated.View
              style={{
                width: b.size,
                height: b.size * (0.85 + (i % 4) * 0.08),
                borderRadius: b.size,
                backgroundColor: b.colour,
                opacity: 0.92,
                transform: [{ translateX: tx }, { translateY: ty }, { scale }, { rotate: `${i * 25}deg` }],
              }}
            />
          </View>
        );
      })}
    </Animated.View>
  );
}
