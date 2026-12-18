import { useEffect, useRef, useState } from 'react';
import { Animated, Image, Linking, Modal, ScrollView, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PIECE_IMAGE, photoBg } from '@/components/images';
import { Tap } from '@/components/Tap';
import { Button } from '@/components/ui';
import { pieceById } from '@/logic/catalog';
import type { ShopItem } from '@/logic/types';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

/** How an item sits against his Level One wardrobe and the most he said he'd pay for that piece. */
export function fitNote(item: ShopItem, owned: Record<string, string>, topPrices: Record<string, number>): string {
  const piece = pieceById(item.pieceId);
  if (!piece) return '';
  const name = piece.name.toLowerCase();
  if (owned[piece.id]) return `You already have ${name}.`;
  const top = topPrices[piece.id] ?? piece.suggestedTop;
  if (item.price <= top) return `Fills your ${name} slot, within your $${top} budget.`;
  return `Fills your ${name} slot, $${item.price - top} over your $${top} budget.`;
}

/**
 * Items, full screen: the tapped card grows to fill the screen, then a swipe left or right moves through the
 * rest of the list in place. Each page has a big photo, name and price, colour and fit, why the piece belongs
 * in a capsule, how it fits his budget, and Buy. The minimize button (or Back) shrinks it back.
 */
export function ItemView({ items, start, title, back, onClose }: { items: ShopItem[]; start: number; title: string; back: string; onClose: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const owned = useStore((s) => s.owned);
  const topPrices = useStore((s) => s.topPrices);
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
          <Tap onPress={close} accessibilityLabel={`Back to ${back}`} style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
            <Text style={{ color: t.ink, fontSize: 15, fontWeight: '700' }}>{`⌄ ${back}`}</Text>
          </Tap>
          <Text style={{ color: t.a1, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 }}>{title}</Text>
          <Text style={{ color: t.mute, fontSize: 13, paddingHorizontal: 10 }}>{`${at + 1} of ${items.length}`}</Text>
        </View>
        <ScrollView
          ref={pager}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: start * width, y: 0 }}
          // Android can ignore contentOffset, so jump to the tapped item once the pager has a size.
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
                <Text style={{ color: t.mute, fontSize: 14 }}>{fitNote(item, owned, topPrices)}</Text>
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
                {items.length > 1 ? <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Swipe for the next one</Text> : null}
              </ScrollView>
            );
          })}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}
