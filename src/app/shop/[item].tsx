import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { PieceIcon } from '@/components/PieceIcon';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { SOURCES } from '@/logic/catalog';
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
  const params = useLocalSearchParams<{ item: string; product?: string }>();
  const item = itemById(params.item ?? '');
  const budget = useStyle((s) => s.budget);
  const setOwned = useStyle((s) => s.setOwned);
  const [picked, setPicked] = useState<string | null>(params.product ?? null);
  const [showOver, setShowOver] = useState(false);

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
  const near = hidden.filter((x) => x.price <= budget.perPiece * 1.25);
  const choice = [...ordered, ...near].find((x) => x.id === picked) ?? null;
  const authors = [...new Set(item.sources.map((s) => SOURCES[s].author))].join(' and ');

  return (
    <Screen>
      <Practice text="Practice store" />
      <Title>{item.name}</Title>
      <Body muted>{item.why}</Body>
      <Text style={{ color: p.textMuted, fontSize: 12 }}>On the staples list from {authors}</Text>

      <View style={{ alignItems: 'center' }}>
        <PieceIcon key={choice?.id ?? 'none'} slot={item.slot} colour={choice ? choice.colour : p.surfaceRaised} outline={p.textMuted} size={96} />
        <Text style={{ color: p.textMuted, fontSize: font.sm }}>{choice ? `Picked: ${choice.name}` : 'Tap a card to see it in its colour'}</Text>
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

      {/* Picks just outside the budget (up to about 25% over) wait behind a quiet button. */}
      {near.length > 0 && (
        <Pressable accessibilityRole="button" onPress={() => setShowOver((v) => !v)} style={[styles.over, { borderColor: p.textMuted }]}>
          <Text style={{ color: p.textMuted, fontWeight: '700', fontSize: font.sm }}>
            Out of budget · {near.length} {showOver ? '▲' : '▼'}
          </Text>
        </Pressable>
      )}
      {showOver && (
        <View style={styles.row}>
          {near.map((prod) => (
            <ProductCard key={prod.id} product={prod} selected={picked === prod.id} highlighted={false} onPress={() => setPicked(prod.id)} />
          ))}
        </View>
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
  over: { alignSelf: 'flex-end', borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  cardWrap: { width: '47%', minHeight: 190 },
  card: { flex: 1, borderRadius: radius.md, borderWidth: 1.5, padding: space.md, gap: 6, backfaceVisibility: 'hidden' },
  swatch: { height: 44, borderRadius: radius.sm },
});
