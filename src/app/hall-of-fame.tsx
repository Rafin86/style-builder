import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PieceThumb } from '@/components/PieceThumb';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { formatMoney } from '@/logic/logic';
import { picksFor, pieceById } from '@/logic/pieces';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

/**
 * Retired favourites: pieces he wore until the app asked how they were holding up, tagged to
 * replace, and replaced. Each keeps its history, and a way to buy it again.
 */
export default function HallOfFame() {
  const p = usePalette();
  const hall = useStyle((s) => s.hallOfFame);
  const budget = useStyle((s) => s.budget);

  return (
    <Screen>
      <Title>Hall of Fame</Title>
      <Body muted>Favourites you wore out and replaced. Only pieces that earned it get in.</Body>
      {hall.length === 0 && (
        <Card>
          <Body>Nothing here yet.</Body>
          <Body muted>After enough wears, the app asks how a piece is holding up. Tag a worn-out piece to replace, replace it, and the old one comes here with its history.</Body>
        </Card>
      )}
      {hall.map((r) => {
        const piece = pieceById(r.pieceId);
        const again = picksFor(r.pieceId, budget).budget;
        const exact = again && again.colour.toLowerCase() === r.colour.toLowerCase();
        return (
          <Card key={`${r.pieceId}-${r.retiredAt}`}>
            <View style={styles.row}>
              <PieceThumb pieceId={`hall-${r.retiredAt}`} zone={piece?.zone ?? 'top'} colour={r.colour} size={64} photoUri={r.photo} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: p.text, fontWeight: '800', fontSize: font.md }}>{r.name}</Text>
                <Text style={{ color: p.accent, fontWeight: '700' }}>Worn {r.wears} times</Text>
                <Text style={{ color: p.textMuted, fontSize: font.sm }}>Retired {new Date(r.retiredAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</Text>
              </View>
            </View>
            {again && (
              <View style={{ gap: 4 }}>
                <View style={styles.row}>
                  <Text style={{ color: p.text, flex: 1 }}>
                    Buy it again: {again.name}, {again.store}
                  </Text>
                  <Text style={{ color: p.accent, fontWeight: '800' }}>{formatMoney(again.price)}</Text>
                </View>
                {!exact && <Text style={{ color: p.textMuted, fontSize: 12 }}>The closest match we found. It isn&apos;t the exact piece.</Text>}
                <Practice text="Example stores" />
              </View>
            )}
          </Card>
        );
      })}
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
