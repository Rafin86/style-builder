import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, View } from 'react-native';

import { LAYERS } from '@/components/mascotLayers';
import { MascotRig } from '@/components/MascotRig';
import { POSE_REACTION, type ReactionName } from '@/logic/rig';
import { CREAM, mascotTint, PEARL, POSE_FRAMES, slacksTint, type MascotPose } from '@/logic/mascot';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

/**
 * Bizz's tailor robot. The robot stays pearl white in every palette; only his clothes take colour:
 * the polo takes the accent, the slacks a second palette colour that stands apart from it.
 * Each frame stacks, in Bizz's order: body (pearl white, never tinted), bottom (slacks), top (polo), then detail.
 * A frame with only the older one-piece shell still draws, with the shell coloured pearl white.
 */
/** How long each animation frame shows. */
const FRAME_MS = 140;

const MOOD_POSE: Record<'cheer' | 'nudge' | 'idle', MascotPose> = { cheer: 'celebrate', nudge: 'nudge', idle: 'wave' };

export function Mascot({
  size = 72,
  pose,
  mood = 'cheer',
  loops = 3,
  reaction,
  play,
  shoes,
  belt,
}: {
  size?: number;
  pose?: MascotPose;
  /** A rig reaction to play in place of the pose (the rig only). */
  reaction?: ReactionName;
  /** Change to replay the reaction. */
  play?: number;
  shoes?: string;
  belt?: string;
  /** Older name for a pose: cheer celebrates, nudge leans in, idle waves. */
  mood?: 'cheer' | 'nudge' | 'idle';
  /** How many times an animated pose plays through before it rests on its first frame. */
  loops?: number;
}) {
  const rig = useStore((s) => s.rigMascot);
  if (rig) return <RiggedMascot size={size} reaction={reaction ?? POSE_REACTION[pose ?? MOOD_POSE[mood]]} play={play} shoes={shoes} belt={belt} />;
  return <FramedMascot size={size} pose={pose} mood={mood} loops={loops} />;
}

function useClothes() {
  const t = useTheme();
  const palette = useStore((s) => s.palette?.colours);
  const colours = t.hasPalette ? palette : undefined;
  const top = mascotTint(t.a1, colours, CREAM);
  return { top, bottom: slacksTint(top, colours) };
}

function RiggedMascot(p: { size: number; reaction: ReactionName; play?: number; shoes?: string; belt?: string }) {
  const { top, bottom } = useClothes();
  return <MascotRig {...p} top={top} bottom={bottom} />;
}

/** The older renderer: Bizz's drawn poses, swapped frame by frame. Kept as the fallback until the rig is checked. */
function FramedMascot({
  size,
  pose,
  mood,
  loops,
}: {
  size: number;
  pose?: MascotPose;
  mood: 'cheer' | 'nudge' | 'idle';
  loops: number;
}) {
  const t = useTheme();
  const palette = useStore((s) => s.palette?.colours);
  const frames = POSE_FRAMES[pose ?? MOOD_POSE[mood]];
  const drawn = useMemo(() => [...new Set(frames)], [frames]);
  const colours = t.hasPalette ? palette : undefined;
  // The polo is checked against cream in both modes: his pearl white body outlines him on a dark card,
  // so the polo can keep the palette's accent there too.
  const top = mascotTint(t.a1, colours, CREAM);
  const bottom = slacksTint(top, colours);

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
      {drawn.map((name) => {
        const L = LAYERS[name];
        const split = L.body && L.top && L.bottom;
        return (
          <View key={name} style={[box, { opacity: name === current ? 1 : 0 }]}>
            {split ? (
              <>
                <Image source={L.body} style={box} resizeMode="contain" fadeDuration={0} />
                <Image source={L.bottom} style={[box, { tintColor: bottom }]} resizeMode="contain" fadeDuration={0} />
                <Image source={L.top} style={[box, { tintColor: top }]} resizeMode="contain" fadeDuration={0} />
              </>
            ) : (
              <Image source={L.shell} style={[box, { tintColor: PEARL }]} resizeMode="contain" fadeDuration={0} />
            )}
            <Image source={L.detail} style={box} resizeMode="contain" fadeDuration={0} />
          </View>
        );
      })}
    </Animated.View>
  );
}
