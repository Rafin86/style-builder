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
    body: require('../../assets/mascot/mascot-wave-body.png'),
    top: require('../../assets/mascot/mascot-wave-top.png'),
    bottom: require('../../assets/mascot/mascot-wave-bottom.png'),
    detail: require('../../assets/mascot/mascot-wave-detail.png'),
  },
  'wave-2': {
    body: require('../../assets/mascot/mascot-wave-2-body.png'),
    top: require('../../assets/mascot/mascot-wave-2-top.png'),
    bottom: require('../../assets/mascot/mascot-wave-2-bottom.png'),
    detail: require('../../assets/mascot/mascot-wave-2-detail.png'),
  },
  'wave-3': {
    body: require('../../assets/mascot/mascot-wave-3-body.png'),
    top: require('../../assets/mascot/mascot-wave-3-top.png'),
    bottom: require('../../assets/mascot/mascot-wave-3-bottom.png'),
    detail: require('../../assets/mascot/mascot-wave-3-detail.png'),
  },
  'points': {
    body: require('../../assets/mascot/mascot-points-body.png'),
    top: require('../../assets/mascot/mascot-points-top.png'),
    bottom: require('../../assets/mascot/mascot-points-bottom.png'),
    detail: require('../../assets/mascot/mascot-points-detail.png'),
  },
  'celebrate': {
    body: require('../../assets/mascot/mascot-celebrate-body.png'),
    top: require('../../assets/mascot/mascot-celebrate-top.png'),
    bottom: require('../../assets/mascot/mascot-celebrate-bottom.png'),
    detail: require('../../assets/mascot/mascot-celebrate-detail.png'),
  },
  'celebrate-2': {
    body: require('../../assets/mascot/mascot-celebrate-2-body.png'),
    top: require('../../assets/mascot/mascot-celebrate-2-top.png'),
    bottom: require('../../assets/mascot/mascot-celebrate-2-bottom.png'),
    detail: require('../../assets/mascot/mascot-celebrate-2-detail.png'),
  },
  'celebrate-3': {
    body: require('../../assets/mascot/mascot-celebrate-3-body.png'),
    top: require('../../assets/mascot/mascot-celebrate-3-top.png'),
    bottom: require('../../assets/mascot/mascot-celebrate-3-bottom.png'),
    detail: require('../../assets/mascot/mascot-celebrate-3-detail.png'),
  },
  'nudge': {
    body: require('../../assets/mascot/mascot-nudge-body.png'),
    top: require('../../assets/mascot/mascot-nudge-top.png'),
    bottom: require('../../assets/mascot/mascot-nudge-bottom.png'),
    detail: require('../../assets/mascot/mascot-nudge-detail.png'),
  },
  'thinking': {
    body: require('../../assets/mascot/mascot-thinking-body.png'),
    top: require('../../assets/mascot/mascot-thinking-top.png'),
    bottom: require('../../assets/mascot/mascot-thinking-bottom.png'),
    detail: require('../../assets/mascot/mascot-thinking-detail.png'),
  },
};
