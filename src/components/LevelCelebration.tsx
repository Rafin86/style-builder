import { Modal } from 'react-native';

import { FullScreenVideo } from '@/components/FullScreenVideo';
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
    <Modal visible={level !== null} animationType="none" statusBarTranslucent onRequestClose={onDone}>
      {level !== null && (
        <FullScreenVideo
          key={level}
          source={LEVEL_CELEBRATIONS[level].video}
          still={LEVEL_CELEBRATIONS[level].still}
          label={`Level ${level}, ${LEVEL_CELEBRATIONS[level].name}, complete`}
          onDone={onDone}
        />
      )}
    </Modal>
  );
}
