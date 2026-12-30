import { useState } from 'react';
import { Modal, ScrollView, Text, useWindowDimensions, View } from 'react-native';

import { PieceSheet } from '@/components/PieceSheet';
import { Thumb } from '@/components/Thumb';
import { Button, Field, H1, Label } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { foundationTotal, keptOwned, monthsToGoal } from '@/logic/logic';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

export default function Capsule() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const s = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const size = Math.floor((width - 48 - 2 * 12) / 3);
  const total = foundationTotal(s.topPrices, keptOwned(s.owned, s.fitCheck));
  const months = monthsToGoal(total, s.monthly, s.saved);
  const nextAfter = (id: string) => {
    const i = LEVEL_ONE.findIndex((p) => p.id === id);
    const rest = LEVEL_ONE.slice(i + 1).find((p) => !s.tourDone[p.id]);
    return rest?.id ?? 'total';
  };
  const finishPiece = (id: string) => {
    s.set({ tourDone: { ...useStore.getState().tourDone, [id]: true } });
    setOpen(null);
    setTimeout(() => setOpen(nextAfter(id)), 450);
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: 48, paddingHorizontal: 24, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: t.surface }}>
        <Text style={{ color: t.ink, fontSize: 13 }}>{s.monthly ? `$${s.monthly} a month` : 'Monthly amount: —'}</Text>
        <Text style={{ color: t.ink, fontSize: 13 }}>{months === null ? 'Goal: —' : months === 0 ? 'Foundation covered' : `${months} months to your foundation`}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <Label>Your first lesson</Label>
        <H1>Level one: Foundation</H1>
        <Text style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>Tap each piece to see why it&apos;s in your capsule and set the most you&apos;d pay for it.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {LEVEL_ONE.map((p) => (
            <Thumb key={p.id} pieceId={p.id} size={size} done={s.tourDone[p.id]} onPress={() => setOpen(p.id)} />
          ))}
          <View style={{ width: size, gap: 4 }}>
            <Text
              onPress={() => setOpen('total')}
              style={{ width: size, height: size, backgroundColor: t.a1soft, color: t.ink, fontFamily: SERIF, fontSize: 20, textAlign: 'center', textAlignVertical: 'center', borderRadius: 2 }}>
              ${total}
            </Text>
            <Text style={{ color: t.ink, fontSize: 11 }}>Foundation total</Text>
          </View>
        </View>
        {!s.tourDone[LEVEL_ONE[0].id] ? <Button title="Start the tour" onPress={() => setOpen(LEVEL_ONE[0].id)} /> : null}
      </ScrollView>
      <Modal visible={!!open} animationType="fade" onRequestClose={() => setOpen(null)}>
        {open && open !== 'total' ? <PieceSheet pieceId={open} onDone={() => finishPiece(open)} onLeave={() => setOpen(null)} /> : null}
        {open === 'total' ? (
          <TotalSheet
            total={total}
            onDone={() => {
              setOpen(null);
              s.set({ setupDone: true });
              go.replace('/home');
            }}
          />
        ) : null}
      </Modal>
    </View>
  );
}

function TotalSheet({ total, onDone }: { total: number; onDone: () => void }) {
  const t = useTheme();
  const s = useStore();
  const [monthly, setMonthly] = useState(s.monthly ? String(s.monthly) : '');
  const [saved, setSaved] = useState(s.saved ? String(s.saved) : '');
  const m = parseFloat(monthly) || 0;
  const sv = parseFloat(saved) || 0;
  const months = monthsToGoal(total, m, sv);
  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 64, gap: 18 }} keyboardShouldPersistTaps="handled">
      <Label>Foundation total</Label>
      <Text style={{ fontFamily: SERIF, fontSize: 48, color: t.ink }}>${total}</Text>
      <Text style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>That&apos;s your top prices added up for every level one piece you don&apos;t own yet.</Text>
      <Field label="How much can you put towards clothes each month?" prefix="$" value={monthly} onChange={setMonthly} />
      <Field label="How much have you already set aside for clothes?" prefix="$" value={saved} onChange={setSaved} />
      {months !== null ? (
        <Text style={{ color: t.ink, fontSize: 16, lineHeight: 23 }}>
          {months === 0 ? 'You already have enough set aside for your whole foundation.' : `At that pace your foundation is complete in about ${months} month${months === 1 ? '' : 's'}. That's your goal.`}
        </Text>
      ) : null}
      <Button
        title="Go to home"
        disabled={!m}
        onPress={() => {
          s.set({ monthly: m, saved: sv });
          onDone();
        }}
      />
    </ScrollView>
  );
}
