import * as Haptics from 'expo-haptics';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { SERIF, useTheme } from '@/state/theme';

export function Screen({ children, style, edges }: { children: ReactNode; style?: StyleProp<ViewStyle>; edges?: ('top' | 'bottom')[] }) {
  const t = useTheme();
  return (
    <SafeAreaView edges={edges ?? ['top', 'bottom']} style={[{ flex: 1, backgroundColor: t.bg }, style]}>
      {children}
    </SafeAreaView>
  );
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: SERIF, fontSize: 28, lineHeight: 34, color: t.ink }, style]}>{children}</Text>;
}

export function Label({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: t.mute }, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontSize: 15, lineHeight: 22, color: t.ink }, style]}>{children}</Text>;
}

/** Sharp-edged button that hovers on a thin shadow and sinks when pressed. */
export function Button({ title, onPress, outline, disabled, style }: { title: string; onPress?: () => void; outline?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  // 0 resting, 1 held. Held, it sinks onto its shadow and squashes wide; let go, it springs back past
  // full size and settles, with a light tap you can feel.
  const y = useRef(new Animated.Value(0)).current;
  const to = (v: number) =>
    Animated.spring(y, v ? { toValue: 1, useNativeDriver: true, speed: 60, bounciness: 0 } : { toValue: 0, useNativeDriver: true, speed: 16, bounciness: 16 }).start();
  const bg = outline ? t.bg : t.hasPalette ? t.a1 : t.btn;
  const fg = outline ? (t.hasPalette ? t.a1 : t.ink) : t.hasPalette ? t.a1ink : t.btnInk;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      onPressIn={() => to(1)}
      onPressOut={() => to(0)}
      style={style}>
      <Animated.View
        style={{
          backgroundColor: bg,
          paddingVertical: 15,
          paddingHorizontal: 18,
          borderRadius: 2,
          alignItems: 'center',
          borderWidth: outline ? 1.5 : 0,
          borderColor: t.hasPalette ? t.a1 : t.ink,
          opacity: disabled ? 0.4 : 1,
          shadowColor: '#000',
          shadowOpacity: 0.18,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 4 },
          elevation: y.interpolate({ inputRange: [0, 1], outputRange: [4, 0], extrapolate: 'clamp' }) as unknown as number,
          transform: [
            { translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 4] }) },
            { scaleX: y.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) },
            { scaleY: y.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) },
          ],
        }}>
        <Text style={{ color: fg, fontSize: 12, fontWeight: '600', letterSpacing: 1.7, textTransform: 'uppercase' }}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function Card({ children, style, edge }: { children: ReactNode; style?: StyleProp<ViewStyle>; edge?: string }) {
  const t = useTheme();
  return (
    <View
      style={[
        { backgroundColor: t.surface, borderRadius: 3, padding: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
        edge ? { borderLeftWidth: 3, borderLeftColor: edge } : null,
        style,
      ]}>
      {children}
    </View>
  );
}

export function Field({ label, value, onChange, hint, prefix }: { label: string; value: string; onChange: (v: string) => void; hint?: string; prefix?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      {hint ? <Text style={{ color: t.mute, fontSize: 13, lineHeight: 18 }}>{hint}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: t.surface, borderRadius: 2, paddingHorizontal: 12 }}>
        {prefix ? <Text style={{ color: t.mute, fontSize: 16 }}>{prefix}</Text> : null}
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          placeholder="—"
          placeholderTextColor={t.mute}
          style={{ flex: 1, color: t.ink, fontSize: 16, paddingVertical: 12, paddingHorizontal: 6 }}
        />
      </View>
    </View>
  );
}

/** A heart filled with the palette gradient. Every heart in the app uses this. */
export function GradientHeart({ size = 22 }: { size?: number }) {
  const t = useTheme();
  const n = t.grad.length;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
          {t.grad.map((c, i) => (
            <Stop key={i} offset={n === 1 ? 0 : i / (n - 1)} stopColor={c} />
          ))}
        </LinearGradient>
      </Defs>
      <Path d="M12 21.3 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5L12 21.3z" fill="url(#hg)" />
    </Svg>
  );
}

/** A thin bar in the palette gradient, used for progress and the selected tab line. */
export function GradientBar({ height = 3, progress = 1, track }: { height?: number; progress?: number; track?: boolean }) {
  const t = useTheme();
  const n = t.grad.length;
  // The fill springs to its new length, so every gain is seen sliding up rather than jumping.
  const target = Math.max(0, Math.min(1, progress));
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: target, friction: 7, tension: 60, useNativeDriver: true }).start();
  }, [target, v]);
  return (
    <View style={{ height, backgroundColor: track ? t.line : 'transparent', borderRadius: height, overflow: 'hidden' }}>
      <Animated.View style={{ width: '100%', height, transformOrigin: 'left', transform: [{ scaleX: v }] }}>
        <Svg width="100%" height={height} preserveAspectRatio="none" viewBox="0 0 100 1">
          <Defs>
            <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="0">
              {t.grad.map((c, i) => (
                <Stop key={i} offset={n === 1 ? 0 : i / (n - 1)} stopColor={c} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="1" fill="url(#bg)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

/** Accent speech bubble with a small tail, popping in. Just the words. */
export function Bubble({ text, tail = 'up' }: { text: string; tail?: 'up' | 'down' }) {
  const t = useTheme();
  const s = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(s, { toValue: 1, useNativeDriver: true, bounciness: 12 }).start();
  }, [s]);
  return (
    <Animated.View style={{ transform: [{ scale: s }], opacity: s, alignItems: 'flex-end' }}>
      {tail === 'up' ? <View style={[styles.tail, { backgroundColor: t.a1, marginBottom: -7 }]} /> : null}
      <View
        style={{
          backgroundColor: t.a1,
          borderRadius: 14,
          paddingVertical: 10,
          paddingHorizontal: 14,
          maxWidth: 230,
          elevation: 6,
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 6 },
        }}>
        <Text style={{ color: t.a1ink, fontSize: 14, fontWeight: '500' }}>{text}</Text>
      </View>
      {tail === 'down' ? <View style={[styles.tail, { backgroundColor: t.a1, marginTop: -7 }]} /> : null}
    </Animated.View>
  );
}

export function Hint({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View style={{ backgroundColor: t.a1soft, borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10, alignSelf: 'flex-start' }}>
      <Text style={{ color: t.a1, fontSize: 11, fontWeight: '600' }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tail: { width: 14, height: 14, transform: [{ rotate: '45deg' }], marginRight: 18, borderRadius: 2 },
});
