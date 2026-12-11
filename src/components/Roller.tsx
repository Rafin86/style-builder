import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedStyle, useFrameCallback, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { STATUS_LABEL, type PieceStatus, type Zone } from '@/logic/pieces';
import { usePalette } from '@/state/theme';

import { PieceThumb } from './PieceThumb';

export interface RollerItem {
  id: string;
  name: string;
  status: PieceStatus;
  zone: Zone;
  colour: string;
}

interface Props {
  items: RollerItem[];
  initialIndex: number;
  width: number;
  height: number;
  onFocus: (index: number) => void;
  onOpen: (index: number) => void;
}

/** Card size at scale 1. The centre card is drawn at 1.18 times this. */
const CARD = 88;
/** Centre to centre. Wider than any two neighbouring cards at any moment, so they never touch. */
const SPACING = CARD * 1.14;
const FADE = 56;

// The feel: Daniel's reference physics, per 60 Hz frame.
const STIFFNESS = 0.045;
const DAMPING = 0.8;
const THROW = 9;

/**
 * The piece roller: rounded cards that float over the figure and spin like a prize wheel.
 * It follows the finger, keeps going with momentum on release, and always settles exactly
 * on one card. Position is a float in card units; each card's offset from it sets its place,
 * size, lift and fade.
 */
export function Roller({ items, initialIndex, width, height, onFocus, onOpen }: Props) {
  const max = Math.max(0, items.length - 1);
  const pos = useSharedValue(initialIndex);
  const vel = useSharedValue(0);
  const target = useSharedValue(initialIndex);
  const dragging = useSharedValue(false);
  const settled = useSharedValue(true);
  const startPos = useSharedValue(initialIndex);
  const activated = useSharedValue(false);
  /** The wheel was still turning when the finger came down: that touch only stops it. */
  const caught = useSharedValue(false);

  useFrameCallback((frame) => {
    'worklet';
    if (dragging.get() || settled.get()) return;
    const dt = frame.timeSincePreviousFrame ?? 16.67;
    const steps = Math.min(4, Math.max(1, Math.round(dt / 16.67)));
    let p = pos.get();
    let v = vel.get();
    const t = target.get();
    for (let i = 0; i < steps; i++) {
      v += (t - p) * STIFFNESS;
      v *= DAMPING;
      p += v;
    }
    if (Math.abs(t - p) < 0.002 && Math.abs(v) < 0.002) {
      p = t;
      v = 0;
      settled.set(true);
    }
    pos.set(p);
    vel.set(v);
  });

  const release = (velocity: number) => {
    'worklet';
    vel.set(velocity);
    // Lock the destination now, from where it is and how fast it was flicked, then spring to it.
    target.set(Math.min(max, Math.max(0, Math.round(pos.get() + velocity * THROW))));
    dragging.set(false);
    if (Math.abs(target.get() - pos.get()) < 0.002 && Math.abs(velocity) < 0.002) {
      pos.set(target.get());
      vel.set(0);
      settled.set(true);
      return;
    }
    settled.set(false);
  };

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    onBegin: () => {
      'worklet';
      caught.set(!settled.get() && Math.abs(vel.get()) > 0.01);
      dragging.set(true);
      startPos.set(pos.get());
      vel.set(0);
    },
    onActivate: () => {
      'worklet';
      activated.set(true);
    },
    onUpdate: (e) => {
      'worklet';
      let p = startPos.get() - e.translationX / SPACING;
      // Give at the ends, like pulling against a stop.
      if (p < 0) p *= 0.35;
      if (p > max) p = max + (p - max) * 0.35;
      pos.set(p);
    },
    onDeactivate: (e) => {
      'worklet';
      release(-e.velocityX / SPACING / 60);
    },
    onFinalize: () => {
      'worklet';
      // A touch that never became a drag: settle on the nearest card.
      if (!activated.get()) release(0);
      activated.set(false);
    },
  });

  const tick = useCallback(
    (i: number) => {
      Haptics.selectionAsync().catch(() => {});
      onFocus(i);
    },
    [onFocus],
  );
  useAnimatedReaction(
    () => Math.min(max, Math.max(0, Math.round(pos.get()))),
    (cur, prev) => {
      if (prev !== null && cur !== prev) scheduleOnRN(tick, cur);
    },
  );

  const press = (i: number) => {
    if (caught.get()) {
      caught.set(false);
      return;
    }
    if (i === Math.round(pos.get()) && settled.get()) {
      onOpen(i);
      return;
    }
    // A side card: roll it to the centre.
    target.set(i);
    vel.set(0);
    settled.set(false);
  };

  return (
    <GestureDetector gesture={pan}>
      <View style={{ width, height }} accessibilityRole="adjustable" accessibilityLabel="Pieces. Swipe left or right to turn, tap the centre card to open it.">
        {items.map((item, i) => (
          <Card key={item.id} item={item} index={i} pos={pos} width={width} height={height} onPress={() => press(i)} />
        ))}
      </View>
    </GestureDetector>
  );
}

function Card({ item, index, pos, width, height, onPress }: { item: RollerItem; index: number; pos: SharedValue<number>; width: number; height: number; onPress: () => void }) {
  const p = usePalette();
  const half = width / 2;
  const style = useAnimatedStyle(() => {
    const d = index - pos.get();
    const ad = Math.abs(d);
    const scale = Math.max(0.32, 1.18 - Math.pow(ad, 1.2) * 0.5);
    const lift = Math.max(0, 28 - ad * 26);
    const x = d * SPACING;
    let opacity = ad <= 1.1 ? 1 : Math.max(0, 1 - (ad - 1.1) / 0.55);
    // Fade out toward both screen edges.
    const room = half - Math.abs(x) - (CARD * scale) / 2;
    opacity *= Math.max(0, Math.min(1, room / FADE + 0.35));
    return {
      opacity,
      zIndex: Math.round(100 - ad * 10),
      transform: [{ translateX: x }, { translateY: -lift }, { scale }],
    };
  });

  const status = item.status;
  const statusColour = status === 'owned' ? p.accent : status === 'next' ? p.text : p.textMuted;
  return (
    <Animated.View style={[styles.card, { left: half - CARD / 2, top: height / 2 - CARD * 0.62 }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${STATUS_LABEL[status]}`}
        onPress={onPress}
        style={{ alignItems: 'center' }}>
        <View style={[styles.ring, { borderColor: status === 'next' ? p.accent : 'transparent' }]}>
          <PieceThumb pieceId={item.id} zone={item.zone} colour={item.colour} size={CARD - 6} dim={status === 'locked'} />
        </View>
        <Text numberOfLines={2} style={[styles.name, { color: p.text }]}>
          {item.name}
        </Text>
        <Text style={[styles.status, { color: statusColour }]}>{status === 'owned' ? '✓ Owned' : status === 'locked' ? 'Locked' : 'Next piece'}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', width: CARD, alignItems: 'center' },
  ring: { borderRadius: CARD * 0.27, borderWidth: 3, padding: 0 },
  name: { fontSize: 12, fontWeight: '700', textAlign: 'center', marginTop: 6, width: CARD + 4, lineHeight: 15 },
  status: { fontSize: 11, fontWeight: '600', marginTop: 2 },
});
