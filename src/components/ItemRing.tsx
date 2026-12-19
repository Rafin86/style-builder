import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Image, PanResponder, Pressable, Text, View, type GestureResponderEvent, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

import { cardAt, cardPose, ringRadius, RING_REF, TURN_MS, type CardPose } from '@/logic/ring';
import { useTheme } from '@/state/theme';

export type RingItem = { id: string; name: string; image: ImageSourcePropType; marked?: boolean };

const EASE = Easing.bezier(0.2, 0.8, 0.25, 1);
/** Points along the ring that each card's pose is worked out at; the app blends between them. */
const SAMPLES_PER_CARD = 12;
/** A ring with fewer cards than this spaces them as if it had this many places, so it keeps its curve. Cards are never repeated (Daniel, Dec 19). */
const MIN_SLOTS = 8;

/** The card's place round the ring from the front, from -count/2 to count/2. */
const offsetOf = (i: number, pos: number, n: number) => ((((i - pos) % n) + n + n / 2) % n) - n / 2;

/**
 * The carousel Daniel approved, for any set of cards: a 3D ring that turns like a merry-go-round. The front
 * card faces him full size; the rest curve away, shrinking and fading round the back, and come back round the
 * other side. Drag to spin it, and it settles on the nearest card; tap a side card to bring it to the front.
 * Tapping the front card picks it. `count` is how many different cards there are; a short set repeats round
 * the ring. `onFront` hears which card is in front, and `label` names it under the ring.
 */
export function Ring({
  count,
  width = RING_REF.width,
  height = RING_REF.height,
  renderCard,
  label,
  onFront,
  onPick,
  cardStyle,
  stretch = 1,
  solid = false,
  slots: slotsIn,
  radius: radiusIn,
  fadeAt,
}: {
  count: number;
  width?: number;
  height?: number;
  renderCard: (i: number, front: boolean) => ReactNode;
  label?: (i: number) => string | undefined;
  onFront?: (i: number) => void;
  onPick?: (i: number, e: GestureResponderEvent) => void;
  cardStyle?: (i: number) => StyleProp<ViewStyle>;
  /** Widens the ring sideways into an oval: side cards sit this much further out. */
  stretch?: number;
  /** Side cards stay at full strength instead of fading as they turn away. */
  solid?: boolean;
  /** How many places the ring has, for spacing: more places than cards sit them closer on an open arc. Each card shows once. */
  slots?: number;
  /** Set the ring's size directly instead of from the card count. */
  radius?: number;
  /** Fade cards out as their centre passes this far from the middle, so the ring ends at the page's margins. */
  fadeAt?: number;
}) {
  const t = useTheme();
  const n = count;
  const slots = Math.max(slotsIn ?? MIN_SLOTS, n);
  const radius = radiusIn ?? ringRadius(slots, width);
  const dragPerCard = width * 0.9;
  const pos = useRef(new Animated.Value(0)).current;
  const now = useRef(0);
  const [front, setFront] = useState(0);
  const onFrontRef = useRef(onFront);
  onFrontRef.current = onFront;

  useEffect(() => {
    const id = pos.addListener(({ value }) => {
      now.current = value;
      const f = cardAt(value, n);
      setFront((old) => (old === f ? old : f));
    });
    return () => pos.removeListener(id);
  }, [pos, n]);

  useEffect(() => {
    if (count) onFrontRef.current?.(front % count);
  }, [front, count]);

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
        onPanResponderMove: (_, g) => pos.setValue(drag.current.start - g.dx / dragPerCard),
        onPanResponderRelease: (_, g) => {
          // A quick flick carries on a little before it settles, as a real wheel would.
          const fling = (-g.vx * 260) / dragPerCard;
          turnTo(Math.round(now.current + Math.max(-n, Math.min(n, fling))));
        },
        onPanResponderTerminate: () => turnTo(Math.round(now.current)),
      }),
    // turnTo only reads refs and n.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pos, n, dragPerCard],
  );

  // Each card's look is sampled round the whole ring once, then follows the ring's position.
  const cards = useMemo(() => {
    const steps = Math.max(n, 1) * SAMPLES_PER_CARD;
    const input: number[] = [];
    const poses: CardPose[] = [];
    for (let s = 0; s <= steps; s++) {
      input.push(s / SAMPLES_PER_CARD);
      const off = s / SAMPLES_PER_CARD - n / 2;
      const p = cardPose(off, slots, radius);
      // With fewer cards than places the ring is an open arc: a card fades out before it wraps to the far end,
      // and (with fadeAt) as it reaches the page's margin.
      const wrap = Math.max(0, Math.min(1, (n / 2 - Math.abs(off)) / 0.5));
      const x = Math.abs(p.x * stretch);
      const edge = fadeAt ? Math.max(0, Math.min(1, (fadeAt + width * 0.15 - x) / (width * 0.6))) : 1;
      poses.push({ ...p, opacity: (solid ? (p.opacity > 0 ? 1 : 0) : p.opacity) * (n < slots ? wrap : 1) * edge });
    }
    return Array.from({ length: n }, (_, i) => {
      // 0 to n round the ring, with this card in front at n/2.
      const phase = Animated.modulo(Animated.add(Animated.multiply(pos, -1), i + n / 2 + n * 1000), Math.max(n, 1));
      const at = <T extends number | string>(out: T[]) => phase.interpolate({ inputRange: input, outputRange: out as never });
      return {
        x: at(poses.map((p) => p.x * stretch)),
        scale: at(poses.map((p) => p.scale)),
        opacity: at(poses.map((p) => p.opacity)),
        turn: at(poses.map((p) => `${p.turn}deg`)),
      };
    });
  }, [n, slots, radius, pos, stretch, solid, fadeAt, width]);

  if (!n) return null;
  const name = label?.(front % count);

  return (
    <View style={{ gap: 6 }}>
      <View {...pan.panHandlers} style={{ height: height + 26, justifyContent: 'center' }}>
        {cards.map((c, i) => {
          const away = Math.abs(offsetOf(i, front, n));
          return (
            <Animated.View
              key={i}
              pointerEvents={away <= n / 4 + 0.5 ? 'auto' : 'none'}
              style={{
                position: 'absolute',
                left: '50%',
                top: 13,
                marginLeft: -width / 2,
                width,
                height,
                zIndex: n - Math.round(away * 2),
                opacity: c.opacity,
                backfaceVisibility: 'hidden',
                transform: [{ perspective: RING_REF.perspective }, { translateX: c.x }, { scale: c.scale }, { rotateY: c.turn }],
              }}>
              <Pressable
                onPress={(e) => {
                  const off = offsetOf(i, now.current, n);
                  if (Math.abs(off) < 0.5) onPick?.(i % count, e);
                  else turnTo(Math.round(now.current + off));
                }}
                style={[
                  {
                    flex: 1,
                    borderRadius: 8,
                    boxShadow: '0 8px 16px rgba(0,0,0,0.22)',
                  },
                  cardStyle?.(i % count),
                ]}>
                {renderCard(i % count, i === front)}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
      {name !== undefined ? (
        <Text numberOfLines={1} style={{ textAlign: 'center', color: t.ink, fontSize: 14, fontWeight: '600' }}>
          {name}
        </Text>
      ) : null}
    </View>
  );
}

/** The items carousel: his capsule's pieces on the ring. Tapping the front card picks it (onPick). */
export function ItemRing({ items, onPick }: { items: RingItem[]; onPick: (id: string, e: GestureResponderEvent) => void }) {
  const t = useTheme();
  return (
    <Ring
      count={items.length}
      label={(i) => items[i]?.name}
      onPick={(i, e) => onPick(items[i].id, e)}
      cardStyle={(i) => ({ backgroundColor: '#f3f2ef', borderWidth: 2, borderColor: items[i]?.marked ? t.a1 : 'transparent' })}
      renderCard={(i) => <Image source={items[i].image} style={{ flex: 1, borderRadius: 4 }} resizeMode="contain" />}
    />
  );
}
