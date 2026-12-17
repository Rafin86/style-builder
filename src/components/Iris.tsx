import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Mask, Rect } from 'react-native-svg';

/**
 * The old movie "iris" transition between screens: a black circle closes in to the centre,
 * the screen changes behind it, then the circle opens back out on the new screen.
 * Under half a second in all, so moving around never feels slow.
 */
const CLOSE_MS = 210;
const OPEN_MS = 270;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// 1 = fully open (nothing covered), 0 = closed to black.
const open = new Animated.Value(1);
let running = false;
let setVisible: ((v: boolean) => void) | null = null;

function close(): Promise<void> {
  setVisible?.(true);
  return new Promise((resolve) => {
    Animated.timing(open, { toValue: 0, duration: CLOSE_MS, easing: Easing.in(Easing.cubic), useNativeDriver: false }).start(() => resolve());
  });
}

function reopen() {
  setVisible?.(true);
  Animated.timing(open, { toValue: 1, duration: OPEN_MS, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => {
    running = false;
    setVisible?.(false);
  });
}

/** Run a screen change inside the iris: close, change, open. */
async function run(change: () => void) {
  if (running) {
    change();
    return;
  }
  running = true;
  await close();
  change();
  // Give the new screen two frames to draw before opening on it.
  requestAnimationFrame(() => requestAnimationFrame(reopen));
}

/** Use these in place of router.push / replace / navigate / back. */
export const go = {
  push: (href: Href) => void run(() => router.push(href)),
  replace: (href: Href) => void run(() => router.replace(href)),
  navigate: (href: Href) => void run(() => router.navigate(href)),
  back: () => void run(() => router.back()),
  run: (change: () => void) => void run(change),
};

/** The black circle over the whole app. Also opens on screen changes that skip the close, such as the phone's back button. */
export function Iris() {
  const [visible, setV] = useState(false);
  const path = usePathname();
  const first = useRef(true);
  const prev = useRef(path);
  useEffect(() => {
    setVisible = setV;
    return () => {
      setVisible = null;
    };
  }, []);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const from = prev.current;
    prev.current = path;
    // The item sheet has its own opening and closing animation.
    if (running || path.startsWith('/piece/') || from.startsWith('/piece/')) return;
    running = true;
    open.setValue(0);
    reopen();
  }, [path]);
  if (!visible) return null;
  const { width, height } = Dimensions.get('window');
  const full = Math.hypot(width, height) / 2 + 4;
  const r = open.interpolate({ inputRange: [0, 1], outputRange: [0, full] });
  return (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <Mask id="iris" x="0" y="0" width={width} height={height}>
          <Rect x="0" y="0" width={width} height={height} fill="#fff" />
          <AnimatedCircle cx={width / 2} cy={height / 2} r={r} fill="#000" />
        </Mask>
      </Defs>
      <Rect x="0" y="0" width={width} height={height} fill="#000" mask="url(#iris)" />
    </Svg>
  );
}
