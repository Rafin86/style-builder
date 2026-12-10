import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { Backdrop } from '@/components/Backdrop';

interface Props {
  /** A bundled video, from require(). */
  source: number;
  /** What a screen reader says while it plays. */
  label: string;
  /**
   * The video's last frame. When given, the video holds on it and it softens and darkens
   * into the screen's background before onDone, so the hand-off has no jump.
   */
  still?: number;
  /** Called once, when the video ends, can't play, or he taps Skip. */
  onDone: () => void;
}

/** Plays one video once, edge to edge, with a Skip button. */
export function FullScreenVideo({ source, label, still, onDone }: Props) {
  const finished = useRef(false);
  const settle = useRef(new Animated.Value(0)).current;
  const finish = (fadeMs = 700) => {
    if (finished.current) return;
    finished.current = true;
    if (!still) {
      onDone();
      return;
    }
    try {
      player.pause();
    } catch {}
    Animated.timing(settle, { toValue: 1, duration: fadeMs, useNativeDriver: true }).start(() => onDone());
  };
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.play();
  });
  useEventListener(player, 'playToEnd', () => finish());
  // If the video can't play, don't leave him stuck on a black screen.
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'error') finish(0);
  });

  return (
    <View style={styles.fill} accessible accessibilityLabel={label}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
      {still !== undefined && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: settle }]}>
          <Backdrop source={still} />
        </Animated.View>
      )}
      <Pressable accessibilityRole="button" onPress={() => finish(350)} style={styles.skip} hitSlop={12}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  skip: {
    position: 'absolute',
    right: 20,
    bottom: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  skipText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
