import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { PaletteSvg } from '@/components/PaletteSvg';
import { hex, type Lesson, type Look } from '@/logic/lessons';
import { SERIF, useTheme } from '@/state/theme';

/** True for a light colour, so the label on it can turn dark. */
function light(colour: string) {
  const n = parseInt(colour.slice(1, 7), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
}

/**
 * A look as clean colour blocks, top to toe: top, belt, pants, shoes.
 * Each block is labelled, so the lesson talks about the colours and nothing else.
 */
export function LookCard({ look, style, small }: { look: Look; style?: StyleProp<ViewStyle>; small?: boolean }) {
  const t = useTheme();
  const rows: { label: string; colour: string; flex: number }[] = [
    { label: 'Top', colour: hex(look.top)!, flex: 4 },
    ...(look.belt ? [{ label: 'Belt', colour: hex(look.belt)!, flex: 0.9 }] : []),
    { label: 'Pants', colour: hex(look.bottom)!, flex: 4.4 },
    ...(look.shoes ? [{ label: 'Shoes', colour: hex(look.shoes)!, flex: 1.3 }] : []),
  ];
  return (
    <View style={[{ backgroundColor: t.surface, borderRadius: 14, padding: small ? 5 : 8, gap: small ? 3 : 5 }, style]}>
      {rows.map((r) => (
        <View
          key={r.label}
          style={{
            flex: r.flex,
            minHeight: small ? 10 : 18,
            backgroundColor: r.colour,
            borderRadius: small ? 6 : 9,
            borderWidth: 1,
            borderColor: t.line,
            justifyContent: 'center',
            paddingHorizontal: 10,
          }}>
          {small ? null : (
            <Text style={{ color: light(r.colour) ? '#2a2a2a' : '#ffffff', fontSize: 12, fontWeight: '700', letterSpacing: 0.6, opacity: 0.85 }}>
              {r.label.toUpperCase()}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}

/** Daniel's own outfit icon in a round badge: the coach's face in the chat. */
export function CoachIcon({ size = 44 }: { size?: number }) {
  const t = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: t.surface,
        borderWidth: 2,
        borderColor: t.a1,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View style={{ width: size * 0.78, height: size * 0.78 }}>
        <PaletteSvg name="outfit" background={t.surface} />
      </View>
    </View>
  );
}

/** Three dots bouncing in turn, like someone typing. */
function Typing() {
  const t = useTheme();
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.stagger(
        140,
        dots.map((d) =>
          Animated.sequence([
            Animated.timing(d, { toValue: 1, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(d, { toValue: 0, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          ]),
        ),
      ),
    );
    loop.start();
    return () => loop.stop();
  }, [dots]);
  return (
    <View style={{ flexDirection: 'row', gap: 6, paddingVertical: 14, paddingHorizontal: 18, backgroundColor: t.bg, borderRadius: 18, alignSelf: 'flex-start' }}>
      {dots.map((d, i) => (
        <Animated.View
          key={i}
          style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: t.mute, transform: [{ translateY: d.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}
        />
      ))}
    </View>
  );
}

/**
 * The lesson, as a message from the coach that pops up when the session opens.
 * It types for a moment, then the bubble springs in with the rule and an example.
 * A tap anywhere outside the bubble closes it and starts the game.
 */
export function CoachBubble({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const t = useTheme();
  const [typed, setTyped] = useState(false);
  const dim = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const hint = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  useEffect(() => {
    Animated.timing(dim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    const id = setTimeout(() => {
      setTyped(true);
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
      // The hint breathes in once the bubble has landed.
      Animated.sequence([
        Animated.delay(900),
        Animated.loop(
          Animated.sequence([
            Animated.timing(hint, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(hint, { toValue: 0.45, duration: 700, useNativeDriver: true }),
          ]),
        ),
      ]).start();
    }, 850);
    return () => clearTimeout(id);
  }, [dim, pop, hint]);

  const close = () => {
    // Only once the lesson is showing, so a tap while it types can't skip it unread.
    if (!typed || closing.current) return;
    closing.current = true;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    Animated.parallel([
      Animated.timing(dim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(pop, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => onClose());
  };

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      <Pressable onPress={close} accessibilityLabel="Close the lesson and start" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', opacity: dim }} />
      </Pressable>
      <View pointerEvents="box-none" style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 18, gap: 10 }}>
        {typed ? (
          <Animated.View
            style={{
              opacity: pop,
              transformOrigin: 'left bottom',
              transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
            }}>
            {/* The bubble takes its own taps, so reading it never closes it. */}
            <Pressable onPress={() => {}} style={{ backgroundColor: t.bg, borderRadius: 22, borderBottomLeftRadius: 6, padding: 20, gap: 10, boxShadow: '0 10px 30px rgba(0,0,0,0.35)' }}>
              <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.3 }}>STYLE COACHING · LESSON {lesson.day}</Text>
              <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{lesson.title}</Text>
              <Text style={{ fontSize: 18, lineHeight: 25, color: t.ink }}>{lesson.rule}</Text>
              <View style={{ height: 1, backgroundColor: t.line, marginVertical: 2 }} />
              <Text style={{ color: t.mute, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 }}>FOR EXAMPLE</Text>
              <Text style={{ fontSize: 15, lineHeight: 21, color: t.mute }}>{lesson.example}</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: dim }}>
            <Typing />
          </Animated.View>
        )}
        <Animated.View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: dim }}>
          <CoachIcon />
          <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '600' }}>Your style coach</Text>
        </Animated.View>
        <Animated.Text pointerEvents="none" style={{ color: '#ffffff', fontSize: 15, textAlign: 'center', marginTop: 18, opacity: hint }}>
          Tap anywhere outside to start
        </Animated.Text>
      </View>
    </View>
  );
}
