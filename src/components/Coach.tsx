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
 * The lesson, as messages from the coach that pop up when the session opens. Self-paced (Daniel, Dec 18: "If it's
 * moving too fast, it defeats the purpose"): the coach types once, then nothing moves on until he taps. Each bubble
 * has Back and Next, so he can re-read; on the last one, Start (or a tap outside) begins the game.
 * The session can open it again at any time from "Re-read the lesson".
 */
export function CoachBubble({ lesson, onClose, again }: { lesson: Lesson; onClose: () => void; again?: boolean }) {
  const t = useTheme();
  const pages = [
    { kicker: `STYLE COACHING · LESSON ${lesson.day}`, title: lesson.title, body: lesson.rule, big: true },
    { kicker: 'FOR EXAMPLE', title: null, body: lesson.example, big: false },
  ];
  const [typed, setTyped] = useState(!!again);
  const [page, setPage] = useState(0);
  const dim = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(again ? 1 : 0)).current;
  const turn = useRef(new Animated.Value(1)).current;
  const closing = useRef(false);
  const last = page === pages.length - 1;

  useEffect(() => {
    Animated.timing(dim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    if (again) return;
    const id = setTimeout(() => {
      setTyped(true);
      if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 110, useNativeDriver: true }).start();
    }, 850);
    return () => clearTimeout(id);
  }, [dim, pop, again]);

  const goPage = (to: number) => {
    if (to < 0 || to >= pages.length || to === page) return;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    turn.setValue(0);
    setPage(to);
    Animated.spring(turn, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }).start();
  };

  const close = () => {
    // Only from the last bubble, so a stray tap can't skip the lesson unread.
    if (!typed || !last || closing.current) return;
    closing.current = true;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    Animated.parallel([
      Animated.timing(dim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(pop, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => onClose());
  };

  const p = pages[page];
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      <Pressable onPress={close} accessibilityLabel="Close the lesson" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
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
            <Pressable onPress={() => {}} style={{ backgroundColor: t.bg, borderRadius: 22, borderBottomLeftRadius: 6, padding: 20, gap: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.35)' }}>
              <Animated.View
                style={{
                  gap: 10,
                  minHeight: 150,
                  opacity: turn,
                  transform: [{ translateY: turn.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
                }}>
                <Text style={{ color: page === 0 ? t.a1 : t.mute, fontSize: 12, fontWeight: '800', letterSpacing: 1.3 }}>{p.kicker}</Text>
                {p.title ? <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{p.title}</Text> : null}
                <Text style={{ fontSize: p.big ? 18 : 17, lineHeight: p.big ? 25 : 24, color: t.ink }}>{p.body}</Text>
              </Animated.View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <Pressable onPress={() => goPage(page - 1)} disabled={page === 0} hitSlop={12} accessibilityLabel="Back to the last bubble">
                  <Text style={{ fontSize: 16, fontWeight: '700', color: page === 0 ? t.line : t.ink }}>‹ Back</Text>
                </Pressable>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {pages.map((_, i) => (
                    <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === page ? t.a1 : t.line }} />
                  ))}
                </View>
                <Pressable
                  onPress={() => (last ? close() : goPage(page + 1))}
                  hitSlop={12}
                  accessibilityLabel={last ? 'Start' : 'Next bubble'}
                  style={{ backgroundColor: t.a1, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: t.a1ink }}>{last ? (again ? 'Back to it' : 'Start') : 'Next ›'}</Text>
                </Pressable>
              </View>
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
        {typed ? (
          <Text pointerEvents="none" style={{ color: '#ffffff', fontSize: 14, textAlign: 'center', marginTop: 14, opacity: 0.8 }}>
            {last ? 'Take your time. Tap Start, or anywhere outside, when you are ready.' : 'Take your time. Tap Next when you are ready.'}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
