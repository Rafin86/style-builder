import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PieceThumb } from '@/components/PieceThumb';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { formatMoney } from '@/logic/logic';
import { outfitsFrom, pieceById } from '@/logic/pieces';
import { shoppingList, type ListItem } from '@/logic/taste';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

/**
 * The shopping list: suggestions he loved, sorted by budget tier. "I bought it" moves the
 * piece into his wardrobe and plays the piece-added celebration on the Figure screen.
 */
export default function Shopping() {
  const p = usePalette();
  const swipes = useStyle((s) => s.tasteSwipes);
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const setOwned = useStyle((s) => s.setOwned);
  const list = shoppingList(swipes, owned, budget.perPiece);
  const inBudget = list.filter((x) => x.inBudget);
  const later = list.filter((x) => !x.inBudget);

  const row = (x: ListItem) => {
    const piece = pieceById(x.product.itemId);
    if (!piece) return null;
    const works = outfitsFrom({ ...owned, [piece.id]: x.product.colour }).filter((o) => o.pieceIds.includes(piece.id)).length;
    return (
      <Card key={x.product.id}>
        <View style={styles.row}>
          <PieceThumb pieceId={piece.id} zone={piece.zone} colour={x.product.colour} size={64} photoUri={null} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: p.text, fontWeight: '800' }}>{x.product.name}</Text>
            <Text style={{ color: p.textMuted, fontSize: font.sm }}>
              {x.product.store} · {formatMoney(x.product.price)}
            </Text>
            <Text style={{ color: p.accent, fontSize: font.sm, fontWeight: '700' }}>
              Works in {works} outfit{works === 1 ? '' : 's'} with what you own
            </Text>
          </View>
        </View>
        <Body muted>Example store, so there&apos;s no real buy link yet.</Body>
        <Button
          label="I bought it"
          onPress={() => {
            setOwned(piece.id, x.product.colour, true);
            router.replace('/home');
          }}
        />
      </Card>
    );
  };

  return (
    <Screen>
      <View style={styles.head}>
        <Title>Shopping list</Title>
        <Practice text="Example stores" />
      </View>
      {list.length === 0 ? (
        <Card>
          <Body>Pieces you love in the swipe game go here, with where to buy them.</Body>
          <Button label="Browse suggestions" onPress={() => router.replace('/taste')} />
        </Card>
      ) : (
        <>
          {inBudget.length > 0 && <Text style={[styles.label, { color: p.textMuted }]}>IN YOUR {formatMoney(budget.perPiece)} BUDGET</Text>}
          {inBudget.map(row)}
          {later.length > 0 && <Text style={[styles.label, { color: p.textMuted, marginTop: space.sm }]}>SAVE UP FOR</Text>}
          {later.map(row)}
        </>
      )}
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
});
