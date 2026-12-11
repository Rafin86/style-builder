import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PieceThumb } from '@/components/PieceThumb';
import { WearCheck } from '@/components/WearCheck';
import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Card, Title } from '@/components/ui';
import { LEVEL_CELEBRATIONS, type Level } from '@/logic/celebrations';
import { formatMoney } from '@/logic/logic';
import { allPieces, levelPieces, picksFor, STATUS_LABEL, statusesFor } from '@/logic/pieces';
import { dueForCheck } from '@/logic/styleiq';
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
  const wears = useStyle((s) => s.wears);
  const checkedAt = useStyle((s) => s.checkedAt);
  const replace = useStyle((s) => s.replace);
  const tagReplace = useStyle((s) => s.tagReplace);
  const hallCount = useStyle((s) => s.hallOfFame.length);
  const logged = useStyle((s) => s.wearLog.length);
  const practiceWears = useStyle((s) => s.practiceWears);
  const practiceOutfits = useStyle((s) => s.practiceOutfits);
  const [keptLeast, setKeptLeast] = useState<string | null>(null);

  const all = allPieces(lane);
  const statuses = statusesFor(all, owned, reached);
  const statusOf = (id: string) => statuses[all.findIndex((x) => x.id === id)];
  const mine = all.filter((x) => owned[x.id]);
  const due = mine.filter((x) => !replace[x.id] && dueForCheck(x.id, wears[x.id] ?? 0, checkedAt[x.id] ?? 0));
  const byWear = [...mine].sort((a, b) => (wears[b.id] ?? 0) - (wears[a.id] ?? 0));
  const most = byWear.slice(0, 3).filter((x) => (wears[x.id] ?? 0) > 0);
  const avg = mine.length ? mine.reduce((n, x) => n + (wears[x.id] ?? 0), 0) / mine.length : 0;
  const least = byWear.length > 3 ? byWear[byWear.length - 1] : undefined;
  // Every once in a while, ask about a piece he hardly wears.
  const askLeast = least && logged >= 10 && avg >= 3 && (wears[least.id] ?? 0) <= avg / 4 && keptLeast !== least.id && !replace[least.id];

  return (
    <TabScreen tab="wardrobe">
      <Title>Wardrobe</Title>
      <Button label="Add a piece you own" onPress={() => setAdding(true)} />

      {due.map((x) => (
        <WearCheck key={x.id} pieceId={x.id} />
      ))}

      {askLeast && least && (
        <Card>
          <Text style={{ color: p.text, fontWeight: '800' }}>You hardly wear your {least.name.toLowerCase()}</Text>
          <Body muted>Worn {wears[least.id] ?? 0} times. Do you still have it, or is it time to replace it?</Body>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Button label="Keep it" kind="secondary" onPress={() => setKeptLeast(least.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Replace" kind="secondary" onPress={() => tagReplace(least.id, 'replace')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Gone" kind="secondary" onPress={() => unsetOwned(least.id)} />
            </View>
          </View>
        </Card>
      )}

      {most.length > 0 && (
        <Card>
          <Text style={[styles.group, { color: p.textMuted, marginTop: 0 }]}>MOST WORN</Text>
          {most.map((x) => (
            <View key={x.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: p.text, fontWeight: '600' }}>{x.name}</Text>
              <Text style={{ color: p.accent, fontWeight: '700' }}>{wears[x.id]}×</Text>
            </View>
          ))}
          <Body muted>What you wear most is your real style, so it shapes your next suggestions.</Body>
        </Card>
      )}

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
                      <Text style={{ color: st === 'owned' ? p.accent : st === 'next' ? p.text : p.textMuted, fontSize: font.sm, fontWeight: '600' }}>
                        {STATUS_LABEL[st]}
                        {owned[x.id] && wears[x.id] ? ` · worn ${wears[x.id]}×` : ''}
                        {replace[x.id] ? ' · to replace' : ''}
                      </Text>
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
      <Button label={hallCount ? `Hall of Fame (${hallCount})` : 'Hall of Fame'} kind="secondary" onPress={() => router.push('/hall-of-fame')} />
      <Text style={[styles.group, { color: p.textMuted }]}>PRACTICE TOOLS</Text>
      <Body muted>Try the later features without weeks of wear.</Body>
      <Button label="Add 10 wears to everything you own" kind="secondary" onPress={() => practiceWears(10)} />
      <Button label="Log 5 practice outfits" kind="secondary" onPress={() => practiceOutfits(5)} />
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
