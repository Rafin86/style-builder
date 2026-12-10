import { Modal } from 'react-native';

import { FullScreenVideo } from '@/components/FullScreenVideo';
import { LEVEL_CELEBRATIONS, type Level } from '@/logic/celebrations';
import { LEVEL_SHOT } from '@/logic/backdrops';
import { useBackdrop } from '@/state/backdrop';

interface Props {
  /** The level just finished. Nothing shows while it is null. */
  level: Level | null;
  /** Called once, when the video ends or he taps Skip. */
  onDone: () => void;
}

/**
 * Full-screen level-up celebration: the plain suit silhouette walks into the spotlight
 * and turns into the level's outfit. Videos by Bizz; see ASSET-LICENSES.md.
 * When it ends, its last frame stays as the background and the screen fades in over it.
 */
export function LevelCelebration({ level, onDone }: Props) {
  const done = () => {
    if (level !== null) useBackdrop.getState().arrive(LEVEL_SHOT[level]);
    onDone();
  };
  return (
    <Modal visible={level !== null} animationType="none" statusBarTranslucent onRequestClose={done}>
      {level !== null && (
        <FullScreenVideo
          key={level}
          source={LEVEL_CELEBRATIONS[level].video}
          label={`Level ${level}, ${LEVEL_CELEBRATIONS[level].name}, complete`}
          onDone={done}
        />
      )}
    </Modal>
  );
}
