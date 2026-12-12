import { StyleSheet, View } from 'react-native';

import { usePalette } from '@/state/theme';

/**
 * The plain background behind every screen. It used to be a video's paused last frame,
 * blurred. That is gone now: the background is the app's base colour only.
 * The source is still accepted so the screens that pass one don't need changing.
 */
export function Backdrop(_: { source?: number }) {
  const p = usePalette();
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: p.base }]} />;
}
