import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, Text, View, type GestureResponderEvent, type ImageSourcePropType } from 'react-native';

import { cardAt, cardPose, ringRadius, RING_REF, TURN_MS, type CardPose } from '@/logic/ring';
import { useTheme } from '@/state/theme';

export type RingItem = { id: string; name: string; image: ImageSourcePropType; marked?: boolean };

const W = RING_REF.width;
const H = RING_REF.height;
const EASE = Easing.bezier(0.2, 0.8, 0.25, 1);
/** How far a finger drags to turn the ring by one card. */
const DRAG_PER_CARD = W * 0.9;
/** Points along the ring that each card's pose is worked out at; the app blends between them. */
const SAMPLES_PER_CARD = 12;

/** The card's place round the ring from the front, from -count/2 to count/2. */
const offsetOf = (i: number, pos: number, n: number) => ((((i - pos) % n) + n + n / 2) % n) - n / 2;

/**
 * The items carousel: his capsule's pieces on a 3D ring that turns like a merry-go-round. The front card
 * faces him full size; the rest curve away, shrinking and fading round the back, and come back round the
 * other side. Drag to spin it, and it settles on the nearest card. Tap a side card to bring it to the front.
 * Tapping the front card picks it (onPick), and its name shows under the ring.
 */
export function ItemRing({ items, onPick }: { items: RingItem[]; onPick: (id: string, e: GestureResponderEvent) => void }) {
  const t = useTheme();
  const n = items.length;
  const radius = ringRadius(n);
  const pos = useRef(new Animated.Value(0)).current;
  const now = useRef(0);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      now.current = value;
      const f = cardAt(value, n);
      setFront((old) => (old === f ? old : f));
    });
    return () => pos.removeListener(id);
  }, [pos, n]);

  const turnTo = (target: number) => {
    const from = cardAt(now.current, n);
    Animated.timing(pos, { toValue: target, duration: TURN_MS, easing: EASE, useNativeDriver: false }).start(({ finished }) => {
      if (!finished) return;
      // Keep the number small after a long spin; the ring looks the same at every whole turn.
      pos.setValue(cardAt(target, n));
      if (cardAt(target, n) !== from) Haptics.selectionAsync().catch(() => {});
    });
  };

  const drag = useRef({ start: 0 });
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: () => {
          pos.stopAnimation((v) => (drag.current.start = v));
        },
        onPanResponderMove: (_, g) => pos.setValue(drag.current.start - g.dx / DRAG_PER_CARD),
        onPanResponderRelease: (_, g) => {
          // A quick flick carries on a little before it settles, as a real wheel would.
          const fling = (-g.vx * 260) / DRAG_PER_CARD;
          turnTo(Math.round(now.current + Math.max(-n, Math.min(n, fling))));
        },
        onPanResponderTerminate: () => turnTo(Math.round(now.current)),
      }),
    // turnTo only reads refs and n.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos, n],
  );

  // Each card's look is sampled round the whole ring once, then follows the ring's position.
  const cards = useMemo(() => {
    const steps = Math.max(n, 1) * SAMPLES_PER_CARD;
    const input: number[] = [];
    const poses: CardPose[] = [];
    for (let s = 0; s <= steps; s++) {
      input.push(s / SAMPLES_PER_CARD);
      poses.push(cardPose(s / SAMPLES_PER_CARD - n / 2, n, radius));
    }
    return items.map((_, i) => {
      // 0 to n round the ring, with this card in front at n/2.
      const phase = Animated.modulo(Animated.add(Animated.multiply(pos, -1), i + n / 2 + n * 1000), Math.max(n, 1));
      const at = <T extends number | string>(out: T[]) => phase.interpolate({ inputRange: input, outputRange: out as never });
      return {
        x: at(poses.map((p) => p.x)),
        scale: at(poses.map((p) => p.scale)),
        opacity: at(poses.map((p) => p.opacity)),
        turn: at(poses.map((p) => `${p.turn}deg`)),
      };
    });
  }, [items, n, radius, pos]);

  if (!n) return null;

  return (
    <View style={{ gap: 6 }}>
      <View {...pan.panHandlers} style={{ height: H + 26, justifyContent: 'center' }}>
        {items.map((it, i) => {
          const away = Math.abs(offsetOf(i, front, n));
          const c = cards[i];
          return (
            <Animated.View
              key={it.id}
              pointerEvents={away <= n / 4 + 0.5 ? 'auto' : 'none'}
              style={{
                position: 'absolute',
                left: '50%',
                top: 13,
                marginLeft: -W / 2,
                width: W,
                height: H,
                zIndex: n - Math.round(away * 2),
                opacity: c.opacity,
                backfaceVisibility: 'hidden',
                transform: [{ perspective: RING_REF.perspective }, { translateX: c.x }, { scale: c.scale }, { rotateY: c.turn }],
              }}>
              <Pressable
                onPress={(e) => {
                  const off = offsetOf(i, now.current, n);
                  if (Math.abs(off) < 0.5) onPick(it.id, e);
                  else turnTo(Math.round(now.current + off));
                }}
                style={{
                  flex: 1,
                  borderRadius: 6,
                  backgroundColor: '#f3f2ef',
                  borderWidth: 2,
                  borderColor: it.marked ? t.a1 : 'transparent',
                  shadowColor: '#000',
                  shadowOpacity: 0.22,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 6,
                }}>
                <Image source={it.image} style={{ flex: 1, borderRadius: 4 }} resizeMode="contain" />
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
      <Text numberOfLines={1} style={{ textAlign: 'center', color: t.ink, fontSize: 14, fontWeight: '600' }}>
        {items[front]?.name}
      </Text>
    </View>
  );
}
