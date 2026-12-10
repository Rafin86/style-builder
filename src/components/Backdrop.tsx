import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

import type { Shot } from '@/logic/backdrops';
import { ARRIVAL, arriving, useBackdrop } from '@/state/backdrop';
import { usePalette } from '@/state/theme';

/** Each still twice: sharp (the video's last frame) and softened, so the hand-off can blur without a blur effect at run time. */
const STILLS: Record<Shot, { sharp: number; soft: number }> = {
  opening: { sharp: require('../../assets/images/backdrops/opening.jpg'), soft: require('../../assets/images/backdrops/opening-soft.jpg') },
  foundation: { sharp: require('../../assets/images/backdrops/foundation.jpg'), soft: require('../../assets/images/backdrops/foundation-soft.jpg') },
  range: { sharp: require('../../assets/images/backdrops/range.jpg'), soft: require('../../assets/images/backdrops/range-soft.jpg') },
  elevate: { sharp: require('../../assets/images/backdrops/elevate.jpg'), soft: require('../../assets/images/backdrops/elevate-soft.jpg') },
  signature: { sharp: require('../../assets/images/backdrops/signature.jpg'), soft: require('../../assets/images/backdrops/signature-soft.jpg') },
};

/** How dark the shade over the still gets, so text on top reads clearly. */
// 0.86 keeps grey muted text at about 4.8:1 against the brightest still.
const SHADE = 0.86;

/**
 * The level's video still, edge to edge behind every screen. When a video has
 * just ended it holds the sharp frame for a moment, then softens and darkens.
 */
export function Backdrop({ shot }: { shot: Shot }) {
  const p = usePalette();
  const arrivedAt = useBackdrop((s) => s.arrivedAt);
  const [settle] = useState(() => new Animated.Value(arriving(arrivedAt) ? 0 : 1));
  const [swap] = useState(() => new Animated.Value(1));
  const [now, setNow] = useState<Shot>(shot);
  const [before, setBefore] = useState<Shot | null>(null);

  // A new level: the new still fades in over the old one. When a video has just
  // ended on this very frame, switch at once so nothing shows through.
  if (shot !== now) {
    const instant = arriving(arrivedAt);
    swap.setValue(instant ? 1 : 0);
    setBefore(instant ? null : now);
    setNow(shot);
  }
  useEffect(() => {
    if (!before) return;
    Animated.timing(swap, { toValue: 1, duration: 700, useNativeDriver: true }).start(() => setBefore(null));
  }, [before, swap]);

  // A video just ended: hold its frame sharp, then soften and darken it.
  useEffect(() => {
    if (!arriving(arrivedAt)) return;
    settle.setValue(0);
    Animated.timing(settle, { toValue: 1, delay: ARRIVAL.hold, duration: ARRIVAL.settle, useNativeDriver: true }).start();
  }, [arrivedAt, settle]);

  const layer = (s: Shot, opacity?: Animated.Value) => (
    <Animated.View key={s} style={[StyleSheet.absoluteFill, opacity ? { opacity } : null]}>
      <Image source={STILLS[s].sharp} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <Animated.Image source={STILLS[s].soft} style={[StyleSheet.absoluteFill, { opacity: settle }]} resizeMode="cover" />
    </Animated.View>
  );

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]}>
      {before && before !== now && layer(before)}
      {layer(now, before ? swap : undefined)}
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: p.base, opacity: settle.interpolate({ inputRange: [0, 1], outputRange: [0, SHADE] }) }]}
      />
    </View>
  );
}
