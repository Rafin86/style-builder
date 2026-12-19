import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Text, View } from 'react-native';

import { LookCard } from '@/components/Coach';
import { Confetti } from '@/components/GameFx';
import { Pop, PopText } from '@/components/Juice';
import { Tap } from '@/components/Tap';
import { Button } from '@/components/ui';
import { hex, type Fix, type Look } from '@/logic/lessons';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

/** Outfit cards are this much wider than tall, like a full-length look. */
const CARD_RATIO = 0.64;

/**
 * Step 1, the warm-up, as Fix it (Daniel, Dec 19: sorting cards felt like a preschooler's flash cards). A whole
 * outfit with one piece that breaks today's rule, and two or three pieces to swap in. The right one snaps into the
 * outfit with a one-line reason; a wrong one shakes, stays out, and the hint shows. Cards carry no title or colour
 * names, so he has to look. The score counts the rounds fixed on the first try. A replay earns no Style IQ.
 */
export function FixIt({ fix, day, replay, onDone }: { fix: Fix; day: number; replay?: boolean; onDone: () => void }) {
  const t = useTheme();
  const rounds = fix.rounds;
  const [i, setI] = useState(0);
  const [fixed, setFixed] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const [said, setSaid] = useState<{ ok: boolean; text: string; n: number } | null>(null);
  const [score, setScore] = useState(0);
  const [bump, setBump] = useState(0);
  const firstTry = useRef(true);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakes = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => () => {
    if (hold.current) clearTimeout(hold.current);
  }, []);
  const finished = i >= rounds.length;
  const round = rounds[Math.min(i, rounds.length - 1)];
  // The right piece moves between places from round to round, so it can't be learned by position.
  const patches = [round.right, ...round.wrong];
  const shift = (day + i) % patches.length;
  const order = patches.map((_, k) => (k + shift) % patches.length);
  const look: Look = fixed ? { ...round.look, ...round.right } : round.look;

  const next = () => {
    if (hold.current) clearTimeout(hold.current);
    hold.current = null;
    firstTry.current = true;
    setFixed(false);
    setMissed([]);
    setSaid(null);
    setI((v) => v + 1);
  };
  const choose = (slot: number) => {
    if (fixed || finished || missed.includes(slot)) return;
    const k = order[slot];
    if (k === 0) {
      setFixed(true);
      setBump((b) => b + 1);
      if (firstTry.current) setScore((s) => s + 1);
      if (!replay) useStore.getState().award('swipe');
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSaid({ ok: true, text: `Right. ${round.why}`, n: i * 10 + slot });
      hold.current = setTimeout(next, 1800);
    } else {
      firstTry.current = false;
      setMissed((m) => [...m, slot]);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      const v = shakes[slot];
      v.setValue(0);
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 55, useNativeDriver: true }),
        Animated.timing(v, { toValue: -1, duration: 55, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0.6, duration: 55, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]).start();
      setSaid({ ok: false, text: `Not quite. ${fix.hint}`, n: i * 10 + slot });
    }
  };

  const tall = round.part === 'bottom';
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' }}>WARM-UP · FIX IT</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 22, color: t.ink, textAlign: 'center' }}>
        {finished ? 'Warm-up done' : (fix.prompt ?? 'One piece breaks the look. Swap it.')}
      </Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {finished ? (
          <Pop bump="fix-done" from={0.7} style={{ alignItems: 'center', gap: 6 }}>
            <Text style={{ fontFamily: SERIF, fontSize: 40, color: t.ink }}>{`${score} of ${rounds.length}`}</Text>
            <Text style={{ color: t.mute, fontSize: 15, textAlign: 'center' }}>fixed on the first try</Text>
          </Pop>
        ) : (
          <>
            <Pop bump={fixed ? bump : 'still'} from={0.9} style={{ height: '100%', aspectRatio: CARD_RATIO, maxWidth: '78%' }}>
              <LookCard look={look} plain style={{ flex: 1, borderWidth: 3, borderColor: fixed ? t.a1 : 'transparent' }} />
            </Pop>
            {fixed ? (
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
                <Confetti key={bump} colours={[hex(look.top)!, hex(look.bottom)!, t.a1, t.a2]} count={20} reach={1.6} style={{ left: '50%', top: '45%' }} />
              </View>
            ) : null}
          </>
        )}
      </View>
      {finished ? null : (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 }}>
          {order.map((k, slot) => {
            const out = missed.includes(slot);
            const isRight = k === 0;
            return (
              <Animated.View key={`${i}-${slot}`} style={{ transform: [{ translateX: shakes[slot].interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] }) }] }}>
                <Tap onPress={() => choose(slot)} disabled={out || fixed} accessibilityLabel={`Swap in option ${slot + 1}`}>
                  <LookCard
                    look={{ ...round.look, ...patches[k] }}
                    only={round.part}
                    style={{
                      height: tall ? 116 : 92,
                      aspectRatio: tall ? 0.62 : 0.95,
                      padding: 8,
                      borderWidth: 3,
                      borderColor: fixed && isRight ? t.a1 : 'transparent',
                      opacity: out || (fixed && !isRight) ? 0.35 : 1,
                    }}
                  />
                </Tap>
              </Animated.View>
            );
          })}
        </View>
      )}
      <View style={{ minHeight: 44, justifyContent: 'center' }}>
        {said ? (
          <PopText key={said.n} style={{ fontSize: 15, color: said.ok ? t.ink : t.mute, textAlign: 'center' }}>
            {said.text}
          </PopText>
        ) : finished ? null : (
          <Text style={{ color: t.mute, fontSize: 14, textAlign: 'center' }}>Tap the piece that fixes it.</Text>
        )}
      </View>
      {finished ? (
        <Button title="See today's rule" onPress={onDone} style={{ marginBottom: 8 }} />
      ) : fixed ? (
        <Button title={i + 1 < rounds.length ? 'Next outfit' : 'Finish the warm-up'} outline onPress={next} style={{ marginBottom: 8 }} />
      ) : (
        <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center', fontWeight: '600', marginBottom: 14 }}>{`Outfit ${i + 1} of ${rounds.length}`}</Text>
      )}
    </View>
  );
}
