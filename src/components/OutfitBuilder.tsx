import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Animated, Image, Platform, ScrollView, Text, View } from 'react-native';

import { Confetti } from '@/components/GameFx';
import { PIECE_IMAGE } from '@/components/images';
import { go } from '@/components/Iris';
import { Pop, PopText } from '@/components/Juice';
import { ART_PAPER, OutfitArt } from '@/components/PieceArt';
import { Tap } from '@/components/Tap';
import { Button } from '@/components/ui';
import { askList, assemble, checkBuilt, nameOf, nextToBuy, optionsFor, slotsFor, type Built, type Opt, type Slot } from '@/logic/build';
import { pieceById } from '@/logic/catalog';
import { C, type Lesson } from '@/logic/lessons';
import { XP_FOR } from '@/logic/game';
import { SAMPLE_PALETTE } from '@/logic/palette';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

const SLOT_NAME: Record<Slot, string> = { top: 'Top', bottom: 'Trousers', shoes: 'Shoes', belt: 'Belt', layer: 'Layer', tie: 'Tie' };
/** Stands in for a piece he owns until he says what colour it is. */
const UNKNOWN = '#cfc8bd';
const FLATLAY_EDGE = '#e8dfd1';

/** A choice drawn on its own, in its colour, for the palette tiles. */
function OptArt({ o }: { o: Opt }) {
  const h = o.hex ?? '#ffffff';
  return (
    <OutfitArt
      top={o.slot === 'top' ? h : '#ffffff'}
      topKind={o.topKind}
      topStripe={o.slot === 'top' ? o.stripe : undefined}
      bottom={o.slot === 'bottom' ? h : '#ffffff'}
      bottomKind={o.bottomKind}
      fit={o.fit}
      hem={o.hem}
      shoes={o.slot === 'shoes' ? h : C.chocolate}
      belt={o.slot === 'belt' ? h : undefined}
      layer={o.slot === 'layer' ? h : undefined}
      layerKind={o.layerKind}
      tie={o.slot === 'tie' ? h : undefined}
      tieStripe={o.slot === 'tie' ? o.stripe : undefined}
      only={o.slot}
    />
  );
}

export type BuiltResult = { built: Built; next: ReturnType<typeof nextToBuy>; allOwned: boolean };

/**
 * Make it yours (Daniel, Dec 19: "If they have the wardrobe items, it should go from the wardrobe. If they don't
 * have the wardrobe items, it should go from the palette."). He builds today's outfit one slot at a time: his own
 * pieces where he owns them (his photos, with the owned border), drawn pieces in his palette colours where he
 * doesn't. The outfit above is drawn in its colours, so the rule can be seen. Check it says whether it follows the
 * rule or what breaks it; once it does, it saves to Outfits and names the next piece to buy.
 */
export function OutfitBuilder({ lesson, onBack, onDone }: { lesson: Lesson; onBack: () => void; onDone: (r: BuiltResult) => void }) {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const told = useStore((s) => s.pieceColours);
  const palette = useStore((s) => s.palette ?? SAMPLE_PALETTE).colours;
  const spec = lesson.build;
  const slots = slotsFor(spec);
  const [withPalette, setWithPalette] = useState<Partial<Record<Slot, boolean>>>({});
  const optsOf = (s: Slot) => optionsFor(s, spec, owned, told, palette, !!withPalette[s]);
  // Each slot starts on its first choice, so the outfit is whole from the start and he changes what he wants.
  const [keys, setKeys] = useState<Partial<Record<Slot, string>>>(() => {
    const k: Partial<Record<Slot, string>> = {};
    for (const s of slotsFor(lesson.build)) {
      const { opts } = optionsFor(s, lesson.build, owned, told, palette, false);
      k[s] = (opts.find((o) => o.hex) ?? opts[0])?.key;
    }
    return k;
  });
  const [active, setActive] = useState<Slot>('top');
  const [result, setResult] = useState<{ ok: boolean; why: string } | null>(null);
  const [play, setPlay] = useState(0);
  const shake = useRef(new Animated.Value(0)).current;

  const chosen: Partial<Record<Slot, Opt>> = {};
  for (const s of slots) {
    const { opts } = optsOf(s);
    chosen[s] = opts.find((o) => o.key === keys[s]);
  }
  const built = assemble(chosen);
  const preview: Built =
    built ??
    assemble(Object.fromEntries(slots.map((s) => [s, chosen[s] && chosen[s]!.hex === null && chosen[s]!.owned ? { ...chosen[s]!, hex: UNKNOWN } : chosen[s]])) as Partial<Record<Slot, Opt>>) ?? {
      top: UNKNOWN,
      topKind: 'shirt',
      bottom: UNKNOWN,
      shoes: C.chocolate,
    };
  const asking = slots.map((s) => chosen[s]).find((o) => o?.owned && !o.hex && o.piece);
  const { opts, fromWardrobe } = optsOf(active);
  const next = result?.ok ? nextToBuy(chosen, owned) : null;
  // Only an outfit made entirely of clothes he owns earns Style IQ (Daniel, Dec 19).
  const allOwned = slots.every((s) => !chosen[s] || chosen[s]!.owned || chosen[s]!.hex === null || s === 'layer' || s === 'tie') && (['top', 'bottom', 'shoes'] as Slot[]).every((s) => chosen[s]?.owned);

  const choose = (o: Opt) => {
    setKeys((k) => ({ ...k, [o.slot]: o.key }));
    setResult(null);
  };
  const tell = (piece: string, hex: string) => {
    useStore.setState((s) => ({ pieceColours: { ...s.pieceColours, [piece]: hex } }));
    setResult(null);
  };
  const check = () => {
    if (!built) return;
    const r = checkBuilt(lesson.day, built);
    setResult({ ok: r.ok, why: r.ok ? r.why || lesson.takeaway : r.why });
    if (r.ok) {
      setPlay((p) => p + 1);
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      shake.setValue(0);
      Animated.sequence([
        Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0.6, duration: 60, useNativeDriver: true }),
        Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }
  };

  return (
    <View style={{ flex: 1, gap: 8 }}>
      <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textAlign: 'center' }}>MAKE IT YOURS</Text>
      <Text style={{ fontFamily: SERIF, fontSize: 21, color: t.ink, textAlign: 'center' }}>{spec.prompt}</Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ height: '100%', aspectRatio: 0.64, maxWidth: '70%', transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-14, 14] }) }] }}>
          <Pop bump={result?.ok ? play : 'still'} from={0.88} style={{ flex: 1 }}>
            <View style={{ flex: 1, borderRadius: 14, overflow: 'hidden', backgroundColor: FLATLAY_EDGE, borderWidth: 3, borderColor: result?.ok ? t.a1 : 'transparent' }}>
              <OutfitArt {...preview} />
            </View>
          </Pop>
        </Animated.View>
        {result?.ok ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
            <Confetti key={play} colours={[preview.top, preview.bottom, t.a1, t.a2]} count={24} reach={1.8} style={{ left: '50%', top: '45%' }} />
          </View>
        ) : null}
      </View>
      {/* One tab per piece, each with the colour it has now. */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 }}>
        {slots.map((s) => {
          const o = chosen[s];
          const on = s === active;
          return (
            <Tap key={s} onPress={() => setActive(s)} accessibilityLabel={`Choose the ${SLOT_NAME[s].toLowerCase()}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, backgroundColor: on ? t.a1 : t.surface }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: o?.hex ?? (o ? UNKNOWN : 'transparent'), borderWidth: 1, borderColor: t.line }} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: on ? t.a1ink : t.ink }}>{SLOT_NAME[s]}</Text>
            </Tap>
          );
        })}
      </View>
      <Text style={{ color: t.mute, fontSize: 12, textAlign: 'center' }}>
        {fromWardrobe ? (withPalette[active] ? 'Your own pieces first, then your palette' : 'From your wardrobe') : active === 'layer' || active === 'tie' ? 'From your palette' : 'From your palette, since you don\u2019t own one yet'}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 2 }} style={{ flexGrow: 0 }}>
        {opts.map((o) => {
          const on = o.key === keys[active];
          const photo = o.owned && o.piece ? (owned[o.piece] && owned[o.piece] !== 'yes' ? { uri: owned[o.piece] } : PIECE_IMAGE[o.piece]) : null;
          return (
            <Tap key={o.key} onPress={() => choose(o)} accessibilityLabel={o.label} style={{ width: 70, gap: 3, alignItems: 'center' }}>
              <View
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: 10,
                  overflow: 'hidden',
                  backgroundColor: ART_PAPER,
                  borderWidth: on ? 3 : o.owned ? 2 : 1,
                  borderColor: on ? t.ink : o.owned ? t.a1 : t.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: photo ? 0 : 6,
                }}>
                {photo ? (
                  <Image source={photo} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                ) : o.hex ? (
                  <OptArt o={o} />
                ) : (
                  <Text style={{ fontSize: 12, color: t.mute }}>None</Text>
                )}
                {o.owned ? (
                  <View style={{ position: 'absolute', right: 3, bottom: 3, width: 14, height: 14, borderRadius: 7, backgroundColor: o.hex ?? UNKNOWN, borderWidth: 1, borderColor: '#fff' }} />
                ) : null}
              </View>
              <Text numberOfLines={2} style={{ fontSize: 10, color: on ? t.ink : t.mute, textAlign: 'center' }}>
                {o.label}
              </Text>
            </Tap>
          );
        })}
        {fromWardrobe && !withPalette[active] ? (
          <Tap onPress={() => setWithPalette((w) => ({ ...w, [active]: true }))} accessibilityLabel="Show palette colours too" style={{ width: 70, alignItems: 'center', gap: 3 }}>
            <View style={{ width: 66, height: 66, borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22, color: t.mute }}>+</Text>
            </View>
            <Text style={{ fontSize: 10, color: t.mute, textAlign: 'center' }}>Palette colours</Text>
          </Tap>
        ) : null}
      </ScrollView>
      {asking?.piece ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 13, color: t.ink, textAlign: 'center', fontWeight: '600' }}>{`What colour is your ${(pieceById(asking.piece)?.name ?? 'piece').toLowerCase()}?`}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
            {[...askList(asking.piece).map((c) => C[c]), ...(asking.piece === 'dress-shoes' || asking.piece === 'belt' ? [] : palette)].map((h) => (
              <Tap key={h} onPress={() => tell(asking.piece!, h)} accessibilityLabel={nameOf(h)} style={{ alignItems: 'center', width: 46 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: h, borderWidth: 1, borderColor: t.line }} />
                <Text numberOfLines={1} style={{ fontSize: 9, color: t.mute }}>{nameOf(h)}</Text>
              </Tap>
            ))}
          </View>
        </View>
      ) : null}
      <View style={{ minHeight: 40, justifyContent: 'center' }}>
        {result ? (
          <PopText key={`${result.ok}-${result.why}`} style={{ fontSize: 15, color: result.ok ? t.ink : t.mute, textAlign: 'center' }}>
            {result.ok ? `Right. ${result.why}` : `Not quite. ${result.why}`}
          </PopText>
        ) : null}
        {next ? (
          <Text style={{ fontSize: 13, color: t.mute, textAlign: 'center', marginTop: 4 }}>
            {`To wear it for real, the next piece to buy is a ${next.colour.toLowerCase()} ${next.name.toLowerCase()}. `}
            <Text onPress={() => go.push('/shop')} style={{ color: t.a1, fontWeight: '700' }}>
              See it in Browse
            </Text>
          </Text>
        ) : null}
      </View>
      <Tap onPress={onBack} accessibilityLabel="Back to the rule check" style={{ alignSelf: 'center' }}>
        <Text style={{ color: t.mute, fontSize: 14 }}>‹ Back to the rule check</Text>
      </Tap>
      {result?.ok && built ? (
        <Button title={allOwned ? `Save to Outfits (+${XP_FOR.outfit} Style IQ)` : 'Save to Outfits'} onPress={() => onDone({ built, next, allOwned })} style={{ marginBottom: 8 }} />
      ) : (
        <Button title="Check my outfit" disabled={!built} onPress={check} style={{ marginBottom: 8 }} />
      )}
    </View>
  );
}
