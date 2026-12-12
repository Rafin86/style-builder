import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { pieceById } from '@/logic/pieces';
import { IQ_UNLOCK, scoreOutfit } from '@/logic/styleiq';
import { outfitWorn } from '@/state/feedback';
import { useStyleIq } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, space, usePalette } from '@/state/theme';

import { DealOut } from './DealOut';
import { Body, Button, Card, Title } from './ui';

/**
 * Marking an outfit worn: a chime, the pieces dealt out from a stack into the collage,
 * then a compliment on why the outfit works.
 */
export function WornCelebration({ outfit, countBefore, onDone }: { outfit: { pieceIds: string[]; clashIds: string[] } | null; countBefore: number; onDone: () => void }) {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const after = useStyleIq();
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (outfit) outfitWorn();
  }, [outfit]);

  if (!outfit) return null;
  const worn = outfit.pieceIds.map((id) => {
    const c = owned[id];
    return { id, colour: c && c.startsWith('#') ? c : (pieceById(id)?.colour ?? '#888888') };
  });
  const scored = scoreOutfit(worn, outfit.clashIds);
  const unlockedNow = countBefore < IQ_UNLOCK && after.iq !== null;
  const dealtBy = 450 + outfit.pieceIds.length * 190 + 300;

  return (
    <Modal visible animationType="fade" onRequestClose={onDone}>
      <View style={{ flex: 1, backgroundColor: p.base }}>
        <SafeAreaView style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }} onLayout={(e) => setWidth(e.nativeEvent.layout.width - space.lg * 2)}>
            <Animated.View entering={FadeIn.duration(400)} style={{ alignItems: 'center', gap: space.sm }}>
              <Text style={[styles.label, { color: p.accent }]}>WORN TODAY</Text>
              <Title>Looking sharp</Title>
            </Animated.View>
            {width > 0 && <DealOut pieceIds={outfit.pieceIds} width={width} />}
            <Animated.View entering={FadeIn.delay(dealtBy)} style={{ gap: space.md }}>
              <Card>
                <Body>{scored.compliment}</Body>
                <Text style={{ color: p.textMuted, fontSize: font.sm }}>
                  Match {scored.match} of 100 · {scored.points} Style IQ points
                  {scored.strongClash ? ' · a clash that worked' : ''}
                </Text>
              </Card>
              {unlockedNow ? (
                <Card style={{ borderColor: p.accent }}>
                  <Body>
                    Your Style IQ is unlocked: {after.iq}. You&apos;re a {after.title}.
                  </Body>
                </Card>
              ) : after.iq !== null ? (
                <Body muted>
                  Style IQ {after.iq} · {after.title}
                </Body>
              ) : (
                <Body muted>
                  {IQ_UNLOCK - after.count} more outfit{IQ_UNLOCK - after.count === 1 ? '' : 's'} until your Style IQ shows.
                </Body>
              )}
              <Body muted>Its pieces are now marked as worn. Tick them clean in Wardrobe after the wash.</Body>
              <Button label="Done" onPress={onDone} />
            </Animated.View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
});
