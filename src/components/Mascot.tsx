import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, View, type ImageSourcePropType } from 'react-native';

import { CREAM, mascotTint, POSE_FRAMES, type MascotPose } from '@/logic/mascot';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

/**
 * Bizz's robot, in two layers per frame: a white shell tinted with his palette colour, and the shading on top.
 * The files in assets/mascot are placeholders until Bizz's art lands; swap them in with the same names and
 * nothing else changes.
 */
const LAYERS: Record<string, { shell: ImageSourcePropType; detail: ImageSourcePropType }> = {
  wave: { shell: require('../../assets/mascot/mascot-wave-shell.png'), detail: require('../../assets/mascot/mascot-wave-detail.png') },
  'wave-2': { shell: require('../../assets/mascot/mascot-wave-2-shell.png'), detail: require('../../assets/mascot/mascot-wave-2-detail.png') },
  'wave-3': { shell: require('../../assets/mascot/mascot-wave-3-shell.png'), detail: require('../../assets/mascot/mascot-wave-3-detail.png') },
  points: { shell: require('../../assets/mascot/mascot-points-shell.png'), detail: require('../../assets/mascot/mascot-points-detail.png') },
  celebrate: { shell: require('../../assets/mascot/mascot-celebrate-shell.png'), detail: require('../../assets/mascot/mascot-celebrate-detail.png') },
  'celebrate-2': {
    shell: require('../../assets/mascot/mascot-celebrate-2-shell.png'),
    detail: require('../../assets/mascot/mascot-celebrate-2-detail.png'),
  },
  'celebrate-3': {
    shell: require('../../assets/mascot/mascot-celebrate-3-shell.png'),
    detail: require('../../assets/mascot/mascot-celebrate-3-detail.png'),
  },
  nudge: { shell: require('../../assets/mascot/mascot-nudge-shell.png'), detail: require('../../assets/mascot/mascot-nudge-detail.png') },
  thinking: { shell: require('../../assets/mascot/mascot-thinking-shell.png'), detail: require('../../assets/mascot/mascot-thinking-detail.png') },
};

/** How long each animation frame shows. */
const FRAME_MS = 140;

const MOOD_POSE: Record<'cheer' | 'nudge' | 'idle', MascotPose> = { cheer: 'celebrate', nudge: 'nudge', idle: 'wave' };

export function Mascot({
  size = 72,
  pose,
  mood = 'cheer',
  loops = 3,
}: {
  size?: number;
  pose?: MascotPose;
  /** Older name for a pose: cheer celebrates, nudge leans in, idle waves. */
  mood?: 'cheer' | 'nudge' | 'idle';
  /** How many times an animated pose plays through before it rests on its first frame. */
  loops?: number;
}) {
  const t = useTheme();
  const palette = useStore((s) => s.palette?.colours);
  const frames = POSE_FRAMES[pose ?? MOOD_POSE[mood]];
  const drawn = useMemo(() => [...new Set(frames)], [frames]);
  const tint = mascotTint(t.a1, t.hasPalette ? palette : undefined, t.dark ? t.surface : CREAM);

  // Step through the frames. Every frame is drawn at once and only one is shown, so no frame waits to load.
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (frames.length < 2) return;
    let n = 0;
    const total = frames.length * loops;
    const timer = setInterval(() => {
      n += 1;
      if (n >= total) clearInterval(timer);
      setStep(n >= total ? 0 : n % frames.length);
    }, FRAME_MS);
    return () => {
      clearInterval(timer);
      setStep(0);
    };
  }, [frames, loops]);
  const current = frames[step] ?? frames[0];

  // A small hop for the poses that hold still, so they still feel alive.
  const hop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (frames.length > 1) return;
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
      { iterations: 2 },
    );
    a.start();
    return () => a.stop();
  }, [frames, hop]);
  const ty = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.06] });

  const box = { position: 'absolute' as const, left: 0, top: 0, width: size, height: size };
  return (
    <Animated.View
      style={{ width: size, height: size, transform: [{ translateY: ty }] }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {drawn.map((name) => (
        <View key={name} style={[box, { opacity: name === current ? 1 : 0 }]}>
          <Image source={LAYERS[name].shell} style={[box, { tintColor: tint }]} resizeMode="contain" fadeDuration={0} />
          <Image source={LAYERS[name].detail} style={box} resizeMode="contain" fadeDuration={0} />
        </View>
      ))}
    </Animated.View>
  );
}
