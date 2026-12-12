import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { CleanCheck } from '@/components/CleanCheck';
import { PieceThumb } from '@/components/PieceThumb';
import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Card, Title } from '@/components/ui';
import { WornCelebration } from '@/components/WornCelebration';
import { collageOrder, savedOutfits, type SavedOutfit } from '@/logic/outfits';
import { pieceById } from '@/logic/pieces';
import { useStyleIq } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

/**
 * The outfits he has worn, as a grid of collages, like Pinterest, made from each piece's
 * photo. Tapping one offers "Wear today", which marks its pieces as worn. The worn mark
 * lives on each piece, not on the outfit, so pieces still mix and match.
 */
export default function Outfits() {
  const p = usePalette();
  const { width } = useWindowDimensions();
  const wearLog = useStyle((s) => s.wearLog);
  const owned = useStyle((s) => s.owned);
  const logWear = useStyle((s) => s.logWear);
  const iq = useStyleIq();
  // Only outfits whose pieces he still owns.
  const outfits = savedOutfits(wearLog).filter((o) => o.pieceIds.every((id) => owned[id]));
  const [open, setOpen] = useState<SavedOutfit | null>(null);
  const [checking, setChecking] = useState<string[] | null>(null);
  const [worn, setWorn] = useState<{ pieceIds: string[]; clashIds: string[] } | null>(null);
  const [countAtWear, setCountAtWear] = useState(0);
  const dirty = useStyle((s) => s.dirty);

  const col = (width - space.lg * 2 - space.md) / 2;
  // Two columns of different heights, like a Pinterest board.
  const columns: SavedOutfit[][] = [[], []];
  const heights = [0, 0];
  for (const o of outfits) {
    const c = heights[0] <= heights[1] ? 0 : 1;
    columns[c].push(o);
    heights[c] += collageHeight(o.pieceIds.length, col);
  }

  const wearToday = (o: SavedOutfit) => {
    setCountAtWear(iq.count);
    logWear({ at: new Date().toISOString(), name: o.name, pieceIds: o.pieceIds, occasion: null, built: true, clashIds: o.clashIds });
    setOpen(null);
    setWorn({ pieceIds: o.pieceIds, clashIds: o.clashIds });
  };

  return (
    <TabScreen tab="outfits">
      <Title>Outfits</Title>
      <Button label="Build an outfit" onPress={() => router.push('/build')} />
      {outfits.length === 0 ? (
        <Card>
          <Body>Outfits you build and wear show up here.</Body>
          <Body muted>Build one from the pieces you own, mark it worn, and it&apos;s saved.</Body>
        </Card>
      ) : (
        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
          {columns.map((list, c) => (
            <View key={c} style={{ width: col, gap: space.md }}>
              {list.map((o, i) => (
                <Animated.View key={o.key} entering={FadeIn.delay(i * 60)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${o.name}, worn ${o.times} time${o.times === 1 ? '' : 's'}`}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setOpen(o);
                    }}>
                    <View style={[styles.tile, { backgroundColor: p.surface, borderColor: p.surfaceRaised }]}>
                      <Collage pieceIds={o.pieceIds} width={col - 12} />
                      <Text style={{ color: p.text, fontWeight: '700', fontSize: font.sm }} numberOfLines={1}>
                        {o.name}
                      </Text>
                      <Text style={{ color: p.textMuted, fontSize: 12 }}>
                        Worn {o.times}× · {new Date(o.lastWorn).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </Text>
                    </View>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          ))}
        </View>
      )}

      <Modal visible={open !== null} transparent animationType="slide" onRequestClose={() => setOpen(null)}>
        <Pressable style={styles.shade} onPress={() => setOpen(null)} accessibilityLabel="Close">
          <Pressable style={[styles.sheet, { backgroundColor: p.surface }]} onPress={() => {}}>
            {open && (
              <>
                <Collage pieceIds={open.pieceIds} width={Math.min(width - space.lg * 4, 360)} />
                <Text style={{ color: p.text, fontWeight: '800', fontSize: font.lg }}>{open.name}</Text>
                <Body muted>
                  Worn {open.times} time{open.times === 1 ? '' : 's'}, last on {new Date(open.lastWorn).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}.
                </Body>
                <Button
                  label="Wear today"
                  onPress={() => {
                    const worn = open.pieceIds.filter((id) => dirty[id]);
                    if (worn.length) setChecking(worn);
                    else wearToday(open);
                  }}
                />
                <Button label="Close" kind="secondary" onPress={() => setOpen(null)} />
              </>
            )}
          </Pressable>
        </Pressable>
        <CleanCheck
          pieceIds={checking}
          onYes={() => {
            setChecking(null);
            if (open) wearToday(open);
          }}
          onNo={() => setChecking(null)}
        />
      </Modal>

      <WornCelebration outfit={worn} countBefore={countAtWear} onDone={() => setWorn(null)} />
    </TabScreen>
  );
}

const collageHeight = (n: number, width: number) => {
  const cols = n <= 4 ? 2 : 3;
  const cell = (width - (cols - 1) * 4) / cols;
  return Math.ceil(n / cols) * (cell + 4) + 40;
};

/** An outfit's pieces in a small grid, head to feet. */
function Collage({ pieceIds, width }: { pieceIds: string[]; width: number }) {
  const owned = useStyle((s) => s.owned);
  const pieces = collageOrder(pieceIds.map((id) => pieceById(id)).filter((x) => x !== undefined));
  const cols = pieces.length <= 4 ? 2 : 3;
  const cell = (width - (cols - 1) * 4) / cols;
  return (
    <View style={{ width, flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignSelf: 'center' }}>
      {pieces.map((x) => {
        const c = owned[x.id];
        return <PieceThumb key={x.id} pieceId={x.id} zone={x.zone} colour={c && c.startsWith('#') ? c : x.colour} size={cell} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.md, borderWidth: 1, padding: 6, gap: 4 },
  shade: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.xl, gap: space.md, alignItems: 'stretch' },
});
