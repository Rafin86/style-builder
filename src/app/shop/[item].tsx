import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Avatar, outfitFrom } from '@/components/Avatar';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { LEVEL_ONE, SOURCES } from '@/logic/catalog';
import { formatMoney, itemById, productsFor } from '@/logic/logic';
import type { Product } from '@/logic/types';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

/** One example product as a card that flips over to show why it was picked. */
function ProductCard({ product, selected, highlighted, onPress }: { product: Product; selected: boolean; highlighted: boolean; onPress: () => void }) {
  const p = usePalette();
  const flip = useRef(new Animated.Value(0)).current;
  const [back, setBack] = useState(false);

  const turn = () => {
    const to = back ? 0 : 1;
    Animated.timing(flip, { toValue: to, duration: 320, useNativeDriver: true }).start();
    setBack(!back);
  };

  const front = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['0deg', '90deg', '90deg'] });
  const rear = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ['90deg', '90deg', '0deg'] });
  const border = selected || highlighted ? p.accent : p.surfaceRaised;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        onPress();
        Haptics.selectionAsync().catch(() => {});
      }}
      onLongPress={turn}
      style={styles.cardWrap}>
      <Animated.View style={[styles.card, { backgroundColor: p.surface, borderColor: border, transform: [{ perspective: 800 }, { rotateY: front }] }]}>
        {highlighted && <Practice text="Nearby" />}
        <View style={[styles.swatch, { backgroundColor: product.colour }]} />
        <Text style={{ color: p.text, fontSize: font.md, fontWeight: '700' }}>{product.name}</Text>
        <Text style={{ color: p.textMuted }}>{product.store}</Text>
        <Text style={{ color: p.accent, fontSize: font.lg, fontWeight: '700' }}>{formatMoney(product.price)}</Text>
        <Pressable onPress={turn} hitSlop={8}>
          <Text style={{ color: p.textMuted, fontSize: 12 }}>Tap here to flip</Text>
        </Pressable>
      </Animated.View>
      <Animated.View
        pointerEvents={back ? 'auto' : 'none'}
        style={[StyleSheet.absoluteFill, styles.card, { backgroundColor: p.surfaceRaised, borderColor: border, transform: [{ perspective: 800 }, { rotateY: rear }] }]}>
        <Text style={{ color: p.text, fontWeight: '700' }}>Why this one</Text>
        <Text style={{ color: p.text }}>{product.note}</Text>
        <Pressable onPress={turn} hitSlop={8}>
          <Text style={{ color: p.textMuted, fontSize: 12 }}>Flip back</Text>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

export default function Shop() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ item: string; product?: string }>();
  const item = itemById(params.item ?? '');
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const setOwned = useStyle((s) => s.setOwned);
  const [picked, setPicked] = useState<string | null>(params.product ?? null);

  if (!item) {
    return (
      <Screen>
        <Title>That piece isn&apos;t in level one.</Title>
        <Button label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const { shown, hidden } = productsFor(item.id, budget);
  // The alert's product goes first so it is the one he is wearing when the screen opens.
  const ordered = params.product ? [...shown].sort((a, b) => (a.id === params.product ? -1 : b.id === params.product ? 1 : 0)) : shown;
  const choice = ordered.find((x) => x.id === picked) ?? null;
  const outfit = outfitFrom(owned, LEVEL_ONE, choice ? { slot: item.slot, colour: choice.colour } : null);
  const authors = [...new Set(item.sources.map((s) => SOURCES[s].author))].join(' and ');

  return (
    <Screen>
      <Practice text="Practice store" />
      <Title>{item.name}</Title>
      <Body muted>{item.why}</Body>
      <Text style={{ color: p.textMuted, fontSize: 12 }}>On the staples list from {authors}</Text>

      <View style={{ alignItems: 'center' }}>
        <Avatar palette={p} outfit={outfit} size={Math.min(width * 0.36, 150)} pulseSlot={choice ? null : item.slot} />
        <Text style={{ color: p.textMuted, fontSize: font.sm }}>{choice ? `Trying on: ${choice.name}` : 'Tap a card to try it on'}</Text>
      </View>

      {ordered.length > 0 ? (
        <View style={styles.row}>
          {ordered.map((prod) => (
            <ProductCard key={prod.id} product={prod} selected={picked === prod.id} highlighted={params.product === prod.id} onPress={() => setPicked(prod.id)} />
          ))}
        </View>
      ) : (
        <Card>
          <Body>Nothing in your budget yet.</Body>
          <Body muted>
            Every example for this piece costs more than {formatMoney(budget.perPiece)}. The real app will watch for sales and tell you when one drops into range.
          </Body>
        </Card>
      )}

      {hidden.length > 0 && (
        <Body muted>
          {hidden.length} {hidden.length === 1 ? 'option is' : 'options are'} hidden because {hidden.length === 1 ? 'it costs' : 'they cost'} more than your {formatMoney(budget.perPiece)} budget.
        </Body>
      )}

      <Card>
        <Body muted>In the real app, this is where you would buy from the store. Here, marking it as yours shows what happens next.</Body>
        <Button
          label={choice ? 'Mark as mine (practice)' : 'Pick a card first'}
          disabled={!choice}
          onPress={() => {
            if (!choice) return;
            setOwned(item.id, choice.colour, true);
            router.back();
          }}
        />
      </Card>
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  cardWrap: { width: '47%', minHeight: 190 },
  card: { flex: 1, borderRadius: radius.md, borderWidth: 1.5, padding: space.md, gap: 6, backfaceVisibility: 'hidden' },
  swatch: { height: 44, borderRadius: radius.sm },
});
