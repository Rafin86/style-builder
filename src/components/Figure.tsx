import { Image, View, type StyleProp, type ViewStyle } from 'react-native';

import { FIGURE_ASPECT } from '@/logic/figures';
import { radius, space } from '@/state/theme';

/** Light panel behind the figure: the cutouts are black, and the app's backgrounds are near black. */
export const FIGURE_PANEL = '#EEE8DE';

/** One of Bizz's cutout figures, kept at its own shape, on a light panel so the black silhouette shows. */
export function Figure({ source, height, style }: { source: number; height: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        { alignSelf: 'center', backgroundColor: FIGURE_PANEL, borderRadius: radius.lg, paddingVertical: space.sm, paddingHorizontal: space.xl },
        style,
      ]}
    >
      <Image source={source} accessibilityIgnoresInvertColors style={{ height, width: height * FIGURE_ASPECT }} resizeMode="contain" />
    </View>
  );
}
