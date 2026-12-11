import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PieceThumb } from '@/components/PieceThumb';
import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Title } from '@/components/ui';
import { LEVEL_CELEBRATIONS, type Level } from '@/logic/celebrations';
import { formatMoney } from '@/logic/logic';
import { allPieces, levelPieces, picksFor, STATUS_LABEL, statusesFor } from '@/logic/pieces';
import { useLane, useReachedLevel } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const LEVELS: Level[] = [1, 2, 3, 4];

/** Every piece, level by level: owned, next or locked, with a budget pick and an upgrade pick for each. */
export default function Wardrobe() {
  const p = usePalette();
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const setOwned = useStyle((s) => s.setOwned);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const resetPractice = useStyle((s) => s.resetPractice);
  const lane = useLane();
  const reached = useReachedLevel();
  const [adding, setAdding] = useState(false);

  const all = allPieces(lane);
  const statuses = statusesFor(all, owned, reached);
  const statusOf = (id: string) => statuses[all.findIndex((x) => x.id === id)];

  return (
    <TabScreen tab="wardrobe">
      <Title>Wardrobe</Title>
      <Button label="Add a piece you own" onPress={() => setAdding(true)} />

      {LEVELS.map((level) => {
        const pieces = levelPieces(level, lane);
        const have = pieces.filter((x) => owned[x.id]).length;
        return (
          <View key={level} style={{ gap: space.sm }}>
            <Text style={[styles.group, { color: p.textMuted }]}>
              LEVEL {level} · {LEVEL_CELEBRATIONS[level].name.toUpperCase()} · {have} OF {pieces.length}
            </Text>
            {pieces.map((x) => {
              const st = statusOf(x.id);
              const picks = picksFor(x.id, budget);
              return (
                <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/piece/[id]', params: { id: x.id } })}>
                  <View style={[styles.row, { backgroundColor: p.surface, borderColor: st === 'next' ? p.accent : p.surfaceRaised }]}>
                    <PieceThumb pieceId={x.id} zone={x.zone} colour={x.colour} size={52} dim={st === 'locked'} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ color: p.text, fontWeight: '700', fontSize: font.md }}>{x.name}</Text>
                      <Text style={{ color: st === 'owned' ? p.accent : st === 'next' ? p.text : p.textMuted, fontSize: font.sm, fontWeight: '600' }}>{STATUS_LABEL[st]}</Text>
                      {picks.budget && (
                        <Text style={{ color: p.textMuted, fontSize: 12 }}>
                          Budget {formatMoney(picks.budget.price)}
                          {picks.upgrade ? ` · Upgrade ${formatMoney(picks.upgrade.price)}` : ''}
                        </Text>
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        );
      })}

      <Body muted>Prices are from example stores for now.</Body>
      <Button label="Scan your closet again" kind="secondary" onPress={() => router.push('/closet')} />
      <Button
        label="Start the practice over"
        kind="secondary"
        onPress={() => {
          resetPractice();
          router.replace('/onboarding');
        }}
      />

      <Modal visible={adding} animationType="slide" onRequestClose={() => setAdding(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: p.base }}>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.sm }}>
            <Title>Add a piece you own</Title>
            <Body muted>Tap everything you already have. Tap again to take it off.</Body>
            {all.map((x) => {
              const have = Boolean(owned[x.id]);
              return (
                <Pressable
                  key={x.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: have }}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    if (have) unsetOwned(x.id);
                    else setOwned(x.id, x.colour, false);
                  }}>
                  <View style={[styles.row, { backgroundColor: p.surface, borderColor: have ? p.accent : p.surfaceRaised }]}>
                    <PieceThumb pieceId={x.id} zone={x.zone} colour={x.colour} size={44} />
                    <Text style={{ color: p.text, flex: 1, fontWeight: '600' }}>{x.name}</Text>
                    <Text style={{ color: have ? p.accent : p.textMuted, fontWeight: '800', fontSize: font.lg }}>{have ? '✓' : '+'}</Text>
                  </View>
                </Pressable>
              );
            })}
            <Button label="Done" onPress={() => setAdding(false)} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  group: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1.5 },
});
