import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { LEVEL_CELEBRATIONS, type Level } from '@/logic/celebrations';

interface Props {
  /** The level just finished. Nothing shows while it is null. */
  level: Level | null;
  /** Called once, when the video ends or he taps Skip. */
  onDone: () => void;
}

/**
 * Full-screen level-up celebration: the plain suit silhouette walks into the spotlight
 * and turns into the level's outfit. Videos by Bizz; see ASSET-LICENSES.md.
 */
export function LevelCelebration({ level, onDone }: Props) {
  return (
    <Modal visible={level !== null} animationType="fade" statusBarTranslucent onRequestClose={onDone}>
      {level !== null && <Celebration key={level} level={level} onDone={onDone} />}
    </Modal>
  );
}

function Celebration({ level, onDone }: { level: Level; onDone: () => void }) {
  const { video, name } = LEVEL_CELEBRATIONS[level];
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };
  const player = useVideoPlayer(video, (p) => {
    p.loop = false;
    p.play();
  });
  useEventListener(player, 'playToEnd', finish);
  // If the video can't play, don't leave him stuck on a black screen.
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'error') finish();
  });
  useEffect(() => () => void (finished.current = true), []);

  return (
    <View style={styles.fill} accessible accessibilityLabel={`Level ${level}, ${name}, complete`}>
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
