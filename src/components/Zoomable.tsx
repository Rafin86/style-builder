import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const MAX = 4;

/**
 * Pinch to look closer: two fingers zoom in on the spot between them, and letting go
 * springs it back, like a photo on a social app. Returns the gesture and the style for
 * whatever should grow, so the two can sit on different views.
 */
export function usePinchZoom() {
  const scale = useSharedValue(1);
  const fx = useSharedValue(0);
  const fy = useSharedValue(0);
  const w = useSharedValue(0);
  const h = useSharedValue(0);
  const gesture = usePinchGesture({
    onUpdate: (e) => {
      'worklet';
      scale.set(Math.min(MAX, Math.max(1, e.scale)));
      fx.set(e.focalX);
      fy.set(e.focalY);
    },
    onFinalize: () => {
      'worklet';
      scale.set(withSpring(1, { damping: 15 }));
    },
  });
  const style = useAnimatedStyle(() => {
    const s = scale.get();
    // Keep the point between his fingers under his fingers as it grows.
    return {
      transform: [{ translateX: (fx.get() - w.get() / 2) * (1 - s) }, { translateY: (fy.get() - h.get() / 2) * (1 - s) }, { scale: s }],
      zIndex: s > 1.01 ? 50 : 0,
    };
  });
  const onLayout = (e: { nativeEvent: { layout: { width: number; height: number } } }) => {
    w.set(e.nativeEvent.layout.width);
    h.set(e.nativeEvent.layout.height);
  };
  return { gesture, style, onLayout };
}

/** Wraps a picture so it can be pinched to zoom. */
export function Zoomable({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const zoom = usePinchZoom();
  return (
    <GestureDetector gesture={zoom.gesture}>
      <Animated.View onLayout={zoom.onLayout} style={[style, zoom.style]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
