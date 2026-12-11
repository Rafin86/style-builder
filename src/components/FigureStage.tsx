import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { FIGURE_ASPECT } from '@/logic/figures';
import type { Zone } from '@/logic/pieces';

import { FIGURE_PANEL } from './Figure';

/** One mask per zone, the same size and position as Bizz's figures (made by make_zones.py from the sport jacket cutout). */
const ZONES: Record<Zone, number> = {
  top: require('../../assets/images/zones/zone-top.png'),
  jacket: require('../../assets/images/zones/zone-jacket.png'),
  bottom: require('../../assets/images/zones/zone-bottom.png'),
  shoes: require('../../assets/images/zones/zone-shoes.png'),
  belt: require('../../assets/images/zones/zone-belt.png'),
  watch: require('../../assets/images/zones/zone-watch.png'),
  tie: require('../../assets/images/zones/zone-tie.png'),
  pocket: require('../../assets/images/zones/zone-pocket.png'),
  glasses: require('../../assets/images/zones/zone-glasses.png'),
};

interface Props {
  source: number;
  /** Changes when the level changes, so the new figure fades in. */
  figureKey: string;
  /** Room the figure has; it fills the height and centres. */
  width: number;
  height: number;
  /** The piece in the roller's centre: its dotted outline glows. */
  zone: Zone | null;
  highlight: string;
}

/**
 * The cutout as the background layer of the Figure screen, standing in a soft spotlight
 * (the silhouette is black, so it needs light behind it), with the focused piece glowing.
 */
export function FigureStage({ source, figureKey, width, height, zone, highlight }: Props) {
  const figH = height;
  const figW = figH * FIGURE_ASPECT;
  const left = (width - figW) / 2;

  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.value = 0;
    pulse.value = withSequence(withTiming(0.7, { duration: 220 }), withRepeat(withSequence(withTiming(0.28, { duration: 750 }), withTiming(0.62, { duration: 750 })), -1, true));
    return () => cancelAnimation(pulse);
  }, [zone, figureKey, pulse]);
  const glow = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View pointerEvents="none" style={{ width, height }}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="spot" cx="50%" cy="46%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={FIGURE_PANEL} stopOpacity={0.95} />
            <Stop offset="0.55" stopColor={FIGURE_PANEL} stopOpacity={0.55} />
            <Stop offset="1" stopColor={FIGURE_PANEL} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width / 2} cy={height * 0.48} rx={Math.min(width * 0.62, figW * 1.25)} ry={height * 0.56} fill="url(#spot)" />
      </Svg>
      <Animated.Image
        key={figureKey}
        entering={FadeIn.duration(260)}
        source={source}
        accessibilityIgnoresInvertColors
        style={{ position: 'absolute', left, top: 0, width: figW, height: figH }}
        resizeMode="contain"
      />
      {zone && (
        <Animated.Image
          key={`${figureKey}-${zone}`}
          source={ZONES[zone]}
          tintColor={highlight}
          style={[{ position: 'absolute', left, top: 0, width: figW, height: figH }, glow]}
          resizeMode="contain"
        />
      )}
    </View>
  );
}
