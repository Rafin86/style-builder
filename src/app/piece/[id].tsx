import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PieceThumb } from '@/components/PieceThumb';
import { Zoomable } from '@/components/Zoomable';
import { WearCheck } from '@/components/WearCheck';
import { Body, Button, Card, Practice, Screen, Title } from '@/components/ui';
import { FOUR_OUTFITS } from '@/logic/catalog';
import { LEVEL_CELEBRATIONS } from '@/logic/celebrations';
import { formatMoney, itemById } from '@/logic/logic';
import { OCCASIONS, picksFor, pieceById, piecesThrough, STATUS_LABEL, statusesFor } from '@/logic/pieces';
import { dueForCheck } from '@/logic/styleiq';
import type { Product } from '@/logic/types';
import { useLane, useReachedLevel } from '@/state/progress';
import { pieceAdded } from '@/state/feedback';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

/** One piece, opened from the roller or the wardrobe: whether he owns it, how it should fit, where to wear it, and what to buy. */
export default function PieceDetail() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const piece = pieceById(id);
  const owned = useStyle((s) => s.owned);
  const budget = useStyle((s) => s.budget);
  const setOwned = useStyle((s) => s.setOwned);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const lane = useLane();
  const reached = useReachedLevel();
  const wears = useStyle((s) => (id ? s.wears[id] ?? 0 : 0));
  const checkedAt = useStyle((s) => (id ? s.checkedAt[id] ?? 0 : 0));
  const why = useStyle((s) => (id ? s.replace[id] : undefined));
  const tagReplace = useStyle((s) => s.tagReplace);
  const replaced = useStyle((s) => s.replaced);

  if (!piece) {
    return (
      <Screen>
        <Body>That piece isn&apos;t in the app.</Body>
        <Button label="Back" onPress={() => router.back()} />
      </Screen>
    );
  }

  const list = piecesThrough(4, lane);
  const status = statusesFor(list, owned, reached)[list.findIndex((x) => x.id === piece.id)] ?? (owned[piece.id] ? 'owned' : 'locked');
  const have = Boolean(owned[piece.id]);
  const picks = picksFor(piece.id, budget);
  const outfits = FOUR_OUTFITS.filter((o) => o.itemIds.includes(piece.id));
  const shoppable = Boolean(itemById(piece.id));

  return (
    <Screen>
      <View style={styles.top}>
        <Zoomable>
          <PieceThumb pieceId={piece.id} zone={piece.zone} colour={piece.colour} size={120} />
        </Zoomable>
        <View style={{ flex: 1, gap: 4 }}>
          <Title>{piece.name}</Title>
          <Text style={{ color: status === 'owned' ? p.accent : p.textMuted, fontWeight: '700' }}>
            {STATUS_LABEL[status]} · Level {piece.level}, {LEVEL_CELEBRATIONS[piece.level].name}
          </Text>
        </View>
      </View>

      <Button
        label={have ? 'I don’t have this' : 'I have this'}
        kind={have ? 'secondary' : 'primary'}
        onPress={() => {
          if (have) unsetOwned(piece.id);
          else {
            setOwned(piece.id, piece.colour, false);
            pieceAdded();
          }
        }}
      />

      {have && (
        <Text style={{ color: p.textMuted, fontWeight: '600' }}>
          Worn {wears} {wears === 1 ? 'time' : 'times'}
          {why === 'worn-out' ? ' · worn out, replacing' : why === 'replace' ? ' · replacing' : ''}
        </Text>
      )}

      {have && !why && dueForCheck(piece.id, wears, checkedAt) && <WearCheck pieceId={piece.id} />}

      {have && why && (
        <Card style={{ borderColor: p.accent }}>
          <Text style={[styles.label, { color: p.textMuted }]}>REPLACING IT</Text>
          <Body>
            {why === 'worn-out'
              ? 'Get the same piece again, or move up a step. When the new one arrives, tap below: the old one goes to your Hall of Fame and the new one starts fresh.'
              : 'Pick a replacement below. When it arrives, tap below and the new one starts fresh.'}
          </Body>
          <Button
            label="I replaced it"
            onPress={() => {
              replaced(piece.id);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            }}
          />
          <Button label="Keep wearing it, no replacement" kind="secondary" onPress={() => tagReplace(piece.id, null)} />
        </Card>
      )}

      {have && !why && (
        <Button label="Tag it to replace" kind="secondary" onPress={() => tagReplace(piece.id, 'replace')} />
      )}

      <Card>
        <Text style={[styles.label, { color: p.textMuted }]}>HOW IT SHOULD FIT</Text>
        <Body>{piece.why}</Body>
      </Card>

      <Card>
        <Text style={[styles.label, { color: p.textMuted }]}>WHERE TO WEAR IT</Text>
        <View style={styles.tags}>
          {OCCASIONS.filter((o) => piece.occasions.includes(o.id)).map((o) => (
            <View key={o.id} style={[styles.tag, { borderColor: p.accent }]}>
              <Text style={{ color: p.text, fontWeight: '600' }}>{o.label}</Text>
            </View>
          ))}
        </View>
        {outfits.map((o) => (
          <Body key={o.id} muted>
            Part of the {o.name.toLowerCase()} outfit: {o.when.toLowerCase()}.
          </Body>
        ))}
      </Card>

      <Card>
        <View style={styles.pickHead}>
          <Text style={[styles.label, { color: p.textMuted }]}>WHAT TO BUY</Text>
          <Practice text="Example stores" />
        </View>
        {picks.budget && <Pick title={why ? 'Same piece again' : picks.budget.price <= budget.perPiece ? 'Budget pick' : 'Cheapest option'} product={picks.budget} />}
        {picks.upgrade && <Pick title={why ? 'Or upgrade' : 'Upgrade pick'} product={picks.upgrade} />}
        {!picks.budget && <Body muted>Picks for this piece come in a later version.</Body>}
        <Text style={{ color: p.textMuted, fontSize: font.sm }}>Your budget: {formatMoney(budget.perPiece)} a piece</Text>
        {shoppable && (!have || why) && <Button label="See every option" kind="secondary" onPress={() => router.push({ pathname: '/shop/[item]', params: { item: piece.id } })} />}
      </Card>

      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

function Pick({ title, product }: { title: string; product: Product }) {
  const p = usePalette();
  return (
    <View style={[styles.pick, { backgroundColor: p.surfaceRaised }]}>
      <View style={[styles.swatch, { backgroundColor: product.colour }]} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: p.textMuted, fontSize: 12, fontWeight: '700' }}>{title.toUpperCase()}</Text>
        <Text style={{ color: p.text, fontWeight: '700' }}>{product.name}</Text>
        <Text style={{ color: p.textMuted }}>
          {product.store} · {product.note}
        </Text>
      </View>
      <Text style={{ color: p.accent, fontWeight: '800', fontSize: font.md }}>{formatMoney(product.price)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  tags: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  tag: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  pickHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pick: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md },
  swatch: { width: 28, height: 28, borderRadius: 14 },
});
