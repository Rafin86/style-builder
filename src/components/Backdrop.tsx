import { Image, StyleSheet, View } from 'react-native';

import { usePalette } from '@/state/theme';

/** How soft and how dark the still is behind the words, so they stay easy to read. */
export const BACKDROP_BLUR = 6;
export const BACKDROP_DIM = 0.86;

/**
 * A video's last frame as a full-screen background: blurred, then darkened with the app's
 * base colour so text and buttons on top keep strong contrast.
 */
export function Backdrop({ source }: { source: number }) {
  const p = usePalette();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" blurRadius={BACKDROP_BLUR} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: p.base, opacity: BACKDROP_DIM }]} />
    </View>
  );
}
