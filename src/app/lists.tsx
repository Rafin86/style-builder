import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { PIECE_IMAGE, photoBg } from '@/components/images';
import { ItemView } from '@/components/ItemView';
import { HeartButton } from '@/components/Juice';
import { GradientHeart, Screen } from '@/components/ui';
import { pieceById, shopById } from '@/logic/catalog';
import type { ShopItem } from '@/logic/types';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { RiseIn, Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

/** One short line on how an item sits against his Level One wardrobe and budget, for the card. */
function shortFit(it: ShopItem, owned: Record<string, string>, topPrices: Record<string, number>) {
  const piece = pieceById(it.pieceId);
  if (!piece) return { text: '', good: false };
  if (owned[piece.id]) return { text: `You have ${piece.name.toLowerCase()}`, good: false };
  const top = topPrices[piece.id] ?? piece.suggestedTop;
  return it.price <= top ? { text: `Level One · in budget`, good: true } : { text: `$${it.price - top} over budget`, good: false };
}

/**
 * The wish list and saved list, in the same card style as For you and Browse: the real photo, name left and
 * price right, a colour swatch, and one line on how the item fits his Level One wardrobe and budget. Cards rise in
 * one after another and squeeze when pressed. A tap opens the item full screen, where he can swipe through the list.
 * On the wish list the heart un-hearts it with the hearts burst; the saved list keeps Edit to remove.
 */
export default function Lists() {
  const t = useTheme();
  const [tab, setTab] = useState<'wish' | 'saved'>('wish');
  const [edit, setEdit] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const wish = useStore((s) => s.wish);
  const savedList = useStore((s) => s.savedList);
  const remove = useStore((s) => s.removeFromList);
  const kept = useStore((s) => s.kept);
  const owned = useStore((s) => s.owned);
  const topPrices = useStore((s) => s.topPrices);
  // Each list shows the copy taken when he swiped, so it survives catalogue changes. Ids with no item are left out of the count too.
  const find = (id: string) => kept[id] ?? shopById(id);
  const wishItems = wish.filter((id) => find(id));
  const savedItems = savedList.filter((id) => find(id));
  const ids = tab === 'wish' ? wishItems : savedItems;
  const items = ids.map((id) => find(id)).filter((x): x is ShopItem => !!x);
  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, gap: 14, flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tap onPress={() => go.back()} accessibilityLabel="Back" style={{ paddingVertical: 4, paddingRight: 10 }}>
            <Text style={{ color: t.mute, fontSize: 14 }}>‹ Back</Text>
          </Tap>
          {tab === 'saved' && items.length ? (
            <Tap onPress={() => setEdit(!edit)} style={{ paddingVertical: 4, paddingLeft: 10 }}>
              <Text style={{ color: t.a1, fontSize: 14, fontWeight: '600' }}>{edit ? 'Done' : 'Edit'}</Text>
            </Tap>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <GradientHeart size={26} />
          <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Your lists</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 20, justifyContent: 'center' }}>
          {(['wish', 'saved'] as const).map((k) => (
            <Tap
              key={k}
              onPress={() => {
                setTab(k);
                setEdit(false);
              }}
              style={{ paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: tab === k ? t.a3 : 'transparent' }}>
              <Text style={{ color: tab === k ? t.a3 : t.mute, fontSize: 14, fontWeight: tab === k ? '700' : '400' }}>
                {k === 'wish' ? `Wish list (${wishItems.length})` : `Saved (${savedItems.length})`}
              </Text>
            </Tap>
          ))}
        </View>
        <ScrollView key={tab} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, paddingBottom: 24 }}>
          {items.length === 0 ? (
            <Text style={{ color: t.mute, fontSize: 14, lineHeight: 21, textAlign: 'center', width: '100%' }}>
              {tab === 'wish' ? 'Swipe right from the top of a card in Browse to add it here.' : 'Swipe right from the bottom of a card in Browse to save it here.'}
            </Text>
          ) : null}
          {items.map((it, i) => {
            const fit = shortFit(it, owned, topPrices);
            return (
              <RiseIn key={it.id} delay={Math.min(i, 8) * 60} style={{ width: '48%' }}>
                <Tap onPress={() => setOpen(i)} accessibilityLabel={`${it.name}, $${it.price}`} style={{ backgroundColor: t.surface, borderRadius: 6, overflow: 'hidden' }}>
                  <View style={{ aspectRatio: 0.9, backgroundColor: photoBg(it.pieceId) }}>
                    <Image source={PIECE_IMAGE[it.pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                  </View>
                  <View style={{ padding: 8, gap: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
                      <Text numberOfLines={1} style={{ color: t.ink, fontSize: 13, flexShrink: 1 }}>
                        {it.name}
                      </Text>
                      <Text style={{ color: t.ink, fontSize: 13, fontWeight: '700' }}>${it.price}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {it.hex ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: it.hex, borderWidth: 1, borderColor: t.line }} /> : null}
                      <Text numberOfLines={1} style={{ color: fit.good ? t.a1 : t.mute, fontSize: 11, fontWeight: fit.good ? '700' : '400', flexShrink: 1 }}>
                        {fit.text}
                      </Text>
                    </View>
                  </View>
                </Tap>
                {tab === 'wish' ? (
                  <View style={{ position: 'absolute', top: 2, right: 2 }}>
                    <HeartButton size={20} label={`Remove ${it.name} from your wish list`} onPress={() => remove(it.id, 'wish')} />
                  </View>
                ) : edit ? (
                  <Tap
                    onPress={() => remove(it.id, 'saved')}
                    accessibilityLabel={`Remove ${it.name}`}
                    style={{ position: 'absolute', top: 6, right: 6, backgroundColor: t.ink, width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: t.bg, fontSize: 15 }}>×</Text>
                  </Tap>
                ) : null}
              </RiseIn>
            );
          })}
        </ScrollView>
      </View>
      {open !== null && items.length ? (
        <ItemView items={items} start={Math.min(open, items.length - 1)} title={tab === 'wish' ? 'WISH LIST' : 'SAVED'} back="Your lists" onClose={() => setOpen(null)} />
      ) : null}
    </Screen>
  );
}
