import { StyleSheet, Text, View } from 'react-native';

import { OCCASIONS, pieceById, type Occasion, type Outfit } from '@/logic/pieces';
import { space, usePalette } from '@/state/theme';

import { PieceThumb } from './PieceThumb';
import { Card } from './ui';

/** One outfit made from pieces he owns, with the occasions it suits. */
export function OutfitCard({ outfit, occasion }: { outfit: Outfit; occasion?: Occasion | null }) {
  const p = usePalette();
  return (
    <Card>
      <Text style={{ color: p.text, fontSize: 20, fontWeight: '800' }}>{outfit.name}</Text>
      <View style={styles.tags}>
        {OCCASIONS.filter((o) => outfit.occasions.includes(o.id)).map((o) => (
          <View key={o.id} style={[styles.tag, { borderColor: p.accent, backgroundColor: o.id === occasion ? p.accent : 'transparent' }]}>
            <Text style={{ color: o.id === occasion ? p.base : p.text, fontWeight: '700', fontSize: 12 }}>{o.label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.grid}>
        {outfit.pieceIds.map((id) => {
          const piece = pieceById(id);
          if (!piece) return null;
          return (
            <View key={id} style={styles.cell}>
              <PieceThumb pieceId={id} zone={piece.zone} colour={piece.colour} size={72} />
              <Text numberOfLines={2} style={{ color: p.text, fontSize: 12, textAlign: 'center', fontWeight: '600' }}>
                {piece.name}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', gap: space.sm },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  cell: { width: 84, alignItems: 'center', gap: 4 },
});
