import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { pieceById } from '@/logic/pieces';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

import { PieceThumb } from './PieceThumb';
import { Button } from './ui';

/**
 * "Is this clean?", asked big and first whenever he picks a piece that's marked worn.
 * Yes marks it clean and goes on; No leaves it out.
 */
export function CleanCheck({ pieceIds, onYes, onNo }: { pieceIds: string[] | null; onYes: () => void; onNo: () => void }) {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const setClean = useStyle((s) => s.setClean);
  const pieces = (pieceIds ?? []).map((id) => pieceById(id)).filter((x) => x !== undefined);
  const one = pieces.length === 1;
  return (
    <Modal visible={Boolean(pieceIds?.length)} transparent animationType="fade" onRequestClose={onNo}>
      <View style={[styles.shade, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
        <Animated.View entering={ZoomIn.springify().damping(15)} style={[styles.box, { backgroundColor: p.surface, borderColor: p.accent }]}>
          <View style={styles.row}>
            {pieces.map((x) => {
              const c = owned[x.id];
              return <PieceThumb key={x.id} pieceId={x.id} zone={x.zone} colour={c && c.startsWith('#') ? c : x.colour} size={one ? 150 : 84} />;
            })}
          </View>
          <Text style={[styles.ask, { color: p.text }]}>{one ? 'Is this clean?' : 'Are these clean?'}</Text>
          <Text style={{ color: p.textMuted, textAlign: 'center' }}>
            {one ? `${pieces[0]?.name} is marked as worn since it was washed.` : `${pieces.map((x) => x.name).join(', ')} are marked as worn since they were washed.`}
          </Text>
          <View style={styles.pair}>
            <View style={{ flex: 1 }}>
              <Button label="No" kind="secondary" onPress={onNo} />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label={one ? "Yes, it's clean" : "Yes, they're clean"}
                onPress={() => {
                  pieces.forEach((x) => setClean(x.id, true));
                  onYes();
                }}
              />
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg },
  box: { width: '100%', maxWidth: 420, borderRadius: radius.lg, borderWidth: 2, padding: space.xl, gap: space.md, alignItems: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' },
  ask: { fontSize: font.hero, fontWeight: '900', textAlign: 'center' },
  pair: { flexDirection: 'row', gap: space.md, alignSelf: 'stretch' },
});
