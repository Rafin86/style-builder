/**
 * The mascot's image files, one entry per frame. Written by scripts/mascot_manifest.py from what is in
 * assets/mascot: when Bizz's split files (body, top, bottom) are there, each frame lists them; until then it
 * lists the older one-piece shell. Run the script again after adding or removing mascot files.
 */
import type { ImageSourcePropType } from 'react-native';

export type MascotLayers = {
  detail: ImageSourcePropType;
  shell?: ImageSourcePropType;
  body?: ImageSourcePropType;
  top?: ImageSourcePropType;
  bottom?: ImageSourcePropType;
};

export const LAYERS: Record<string, MascotLayers> = {
  'wave': {
    shell: require('../../assets/mascot/mascot-wave-shell.png'),
    detail: require('../../assets/mascot/mascot-wave-detail.png'),
  },
  'wave-2': {
    shell: require('../../assets/mascot/mascot-wave-2-shell.png'),
    detail: require('../../assets/mascot/mascot-wave-2-detail.png'),
  },
  'wave-3': {
    shell: require('../../assets/mascot/mascot-wave-3-shell.png'),
    detail: require('../../assets/mascot/mascot-wave-3-detail.png'),
  },
  'points': {
    shell: require('../../assets/mascot/mascot-points-shell.png'),
    detail: require('../../assets/mascot/mascot-points-detail.png'),
  },
  'celebrate': {
    shell: require('../../assets/mascot/mascot-celebrate-shell.png'),
    detail: require('../../assets/mascot/mascot-celebrate-detail.png'),
  },
  'celebrate-2': {
    shell: require('../../assets/mascot/mascot-celebrate-2-shell.png'),
    detail: require('../../assets/mascot/mascot-celebrate-2-detail.png'),
  },
  'celebrate-3': {
    shell: require('../../assets/mascot/mascot-celebrate-3-shell.png'),
    detail: require('../../assets/mascot/mascot-celebrate-3-detail.png'),
  },
  'nudge': {
    shell: require('../../assets/mascot/mascot-nudge-shell.png'),
    detail: require('../../assets/mascot/mascot-nudge-detail.png'),
  },
  'thinking': {
    shell: require('../../assets/mascot/mascot-thinking-shell.png'),
    detail: require('../../assets/mascot/mascot-thinking-detail.png'),
  },
};
