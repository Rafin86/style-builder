import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Linking, Modal, ScrollView, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PIECE_IMAGE, photoBg } from '@/components/images';
import { SwipeGame } from '@/components/SwipeGame';
import { Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { pieceById, SHOP } from '@/logic/catalog';
import { forYouPicks } from '@/logic/logic';
import type { ShopItem } from '@/logic/types';
import { useStore, samplePalette } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

/**
 * Where recommendations live (Daniel, Dec 18): a For you row at the top of Browse. Each pick is meant to be ready to
 * buy, chosen from what the app knows (the pieces he's missing, within the most he'd pay for each, dearest first,
 * then his palette; sizing once measuring is in). The catalogue is still example items, so Buy explains that until real store links arrive.
 * A tap on a card grows it to fill the screen; swipe there through the other picks (Daniel, Dec 18).
 */
function ForYou() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const topPrices = useStore((s) => s.topPrices);
  const palette = useStore((s) => s.palette) ?? samplePalette;
  const picks = forYouPicks(SHOP, owned, topPrices, palette.colours);
  const [open, setOpen] = useState<number | null>(null);
  if (!picks.length) return null;
  return (
    <View style={{ marginBottom: 8, gap: 6 }}>
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 }}>FOR YOU</Text>
        <Text style={{ color: t.mute, fontSize: 12, flexShrink: 1 }} numberOfLines={1}>
          Ready to buy, within your budget
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {picks.map((p, i) => (
          <Tap key={p.id} onPress={() => setOpen(i)} accessibilityLabel={`${p.name}, $${p.price}`} style={{ width: 112, backgroundColor: t.surface, borderRadius: 6, overflow: 'hidden' }}>
            <View style={{ width: 112, height: 64, backgroundColor: photoBg(p.pieceId) }}>
              <Image source={PIECE_IMAGE[p.pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
            </View>
            <View style={{ padding: 6, gap: 2 }}>
              <Text numberOfLines={1} style={{ color: t.ink, fontSize: 12 }}>
                {p.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: t.ink, fontSize: 12, fontWeight: '700' }}>${p.price}</Text>
                <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800' }}>View ›</Text>
              </View>
            </View>
          </Tap>
        ))}
      </ScrollView>
      {open !== null ? <ItemView items={picks} start={open} onClose={() => setOpen(null)} /> : null}
    </View>
  );
}

/**
 * For you, full screen: the tapped card grows to fill the screen, then a swipe left or right moves through the other
 * picks in place. Each page has a big photo, name and price, colour and fit, why it's in a capsule, and Buy.
 * The minimize button (or Back) shrinks it back to Browse.
 */
function ItemView({ items, start, onClose }: { items: ShopItem[]; start: number; onClose: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [at, setAt] = useState(start);
  const [noted, setNoted] = useState<string | null>(null);
  const grow = useRef(new Animated.Value(0)).current;
  const pager = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    Animated.spring(grow, { toValue: 1, friction: 7, tension: 90, useNativeDriver: true }).start();
  }, [grow]);
  const close = () => {
    Animated.timing(grow, { toValue: 0, duration: 170, useNativeDriver: true }).start(() => onClose());
  };
  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={close}>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: t.bg,
          opacity: grow.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
          transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }],
        }}>
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Tap onPress={close} accessibilityLabel="Back to Browse" style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ color: t.ink, fontSize: 15, fontWeight: '700' }}>⌄ Browse</Text>
          </Tap>
          <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 }}>FOR YOU</Text>
          <Text style={{ color: t.mute, fontSize: 13, paddingHorizontal: 10 }}>{`${at + 1} of ${items.length}`}</Text>
        </View>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={pager}
          contentOffset={{ x: start * width, y: 0 }}
          // Android can ignore contentOffset, so jump to the tapped pick once the pager has a size.
          onLayout={() => pager.current?.scrollTo({ x: start * width, animated: false })}
          onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
          style={{ flex: 1 }}>
          {items.map((item) => {
            const piece = pieceById(item.pieceId);
            return (
              <ScrollView key={item.id} style={{ width }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 20, gap: 12 }}>
                <View style={{ width: '100%', aspectRatio: 1.05, backgroundColor: photoBg(item.pieceId), borderRadius: 10, overflow: 'hidden' }}>
                  <Image source={PIECE_IMAGE[item.pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                  <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink, flexShrink: 1 }}>{item.name}</Text>
                  <Text style={{ fontSize: 22, color: t.ink, fontWeight: '700' }}>${item.price}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {item.hex ? <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: item.hex, borderWidth: 1, borderColor: t.line }} /> : null}
                  <Text style={{ color: t.mute, fontSize: 15 }}>{[item.colour, item.fit ? `${item.fit} fit` : null].filter(Boolean).join(' · ')}</Text>
                </View>
                {piece ? <Text style={{ color: t.ink, fontSize: 16, lineHeight: 23 }}>{piece.why}</Text> : null}
                {item.sizes?.length ? <Text style={{ color: t.mute, fontSize: 14 }}>Sizes: {item.sizes.join(', ')}</Text> : null}
                <Text style={{ color: t.mute, fontSize: 14 }}>
                  Within the most you said you&apos;d pay for {piece ? piece.name.toLowerCase() : 'this piece'}.
                </Text>
                {noted === item.id ? (
                  <Text style={{ color: t.a1, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>
                    This is an example item for now. Buy opens the store once real products are in.
                  </Text>
                ) : null}
                <Button
                  title="Buy"
                  onPress={() => {
                    if (item.url) void Linking.openURL(item.url);
                    else setNoted(item.id);
                  }}
                />
                {items.length > 1 ? <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Swipe for your next pick</Text> : null}
              </ScrollView>
            );
          })}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

export default function Shop() {
  return (
    <Screen edges={['top']} style={{ paddingTop: 14 }}>
      <ForYou />
      <SwipeGame />
    </Screen>
  );
}
