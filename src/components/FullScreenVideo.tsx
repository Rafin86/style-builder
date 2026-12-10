import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  /** A bundled video, from require(). */
  source: number;
  /** What a screen reader says while it plays. */
  label: string;
  /** Called once, when the video ends, can't play, or he taps Skip. */
  onDone: () => void;
}

/** Plays one video once, edge to edge, with a Skip button. */
export function FullScreenVideo({ source, label, onDone }: Props) {
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.play();
  });
  useEventListener(player, 'playToEnd', finish);
  // If the video can't play, don't leave him stuck on a black screen.
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'error') finish();
  });

  return (
    <View style={styles.fill} accessible accessibilityLabel={label}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
      <Pressable accessibilityRole="button" onPress={finish} style={styles.skip} hitSlop={12}>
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
