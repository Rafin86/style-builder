import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { PIECE_IMAGE, photoBg } from '@/components/images';
import { GradientHeart, Label, Screen } from '@/components/ui';
import { shopById } from '@/logic/catalog';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

export default function Lists() {
  const t = useTheme();
  const [tab, setTab] = useState<'wish' | 'saved'>('wish');
  const [edit, setEdit] = useState(false);
  const wish = useStore((s) => s.wish);
  const savedList = useStore((s) => s.savedList);
  const remove = useStore((s) => s.removeFromList);
  const kept = useStore((s) => s.kept);
  // Each list shows the copy taken when he swiped, so it survives catalogue changes. Ids with no item are left out of the count too.
  const find = (id: string) => kept[id] ?? shopById(id);
  const wishItems = wish.filter((id) => find(id));
  const savedItems = savedList.filter((id) => find(id));
  const ids = tab === 'wish' ? wishItems : savedItems;
  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, gap: 14, flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
            ‹ Back
          </Text>
          <Text onPress={() => setEdit(!edit)} style={{ color: t.a1, fontSize: 14, fontWeight: '600' }}>
            {edit ? 'Done' : 'Edit'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <GradientHeart size={26} />
          <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Your lists</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 20 }}>
          {(['wish', 'saved'] as const).map((k) => (
            <Tap key={k} onPress={() => setTab(k)} style={{ paddingBottom: 6, borderBottomWidth: 2, borderBottomColor: tab === k ? t.a3 : 'transparent' }}>
              <Text style={{ color: tab === k ? t.a3 : t.mute, fontSize: 14, fontWeight: tab === k ? '700' : '400' }}>
                {k === 'wish' ? `Wish list (${wishItems.length})` : `Saved (${savedItems.length})`}
              </Text>
            </Tap>
          ))}
        </View>
        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingBottom: 24 }}>
          {ids.length === 0 ? (
            <Text style={{ color: t.mute, fontSize: 14, lineHeight: 21 }}>
              {tab === 'wish' ? 'Swipe right from the top of a card in Browse to add it here.' : 'Swipe right from the bottom of a card in Browse to save it here.'}
            </Text>
          ) : null}
          {ids.map((id) => {
            const it = find(id);
            if (!it) return null;
            return (
              <View key={id} style={{ width: '47%', gap: 4 }}>
                <View style={{ aspectRatio: 0.8, backgroundColor: photoBg(it.pieceId), borderRadius: 2, overflow: 'hidden' }}>
                  <Image source={PIECE_IMAGE[it.pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                  {edit ? (
                    <Tap
                      onPress={() => remove(id, tab)}
                      accessibilityLabel={`Remove ${it.name}`}
                      style={{ position: 'absolute', top: 6, right: 6, backgroundColor: t.ink, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: t.bg, fontSize: 14 }}>×</Text>
                    </Tap>
                  ) : null}
                </View>
                <Text numberOfLines={1} style={{ color: t.ink, fontSize: 13 }}>
                  {it.name}
                </Text>
                <Label>${it.price}</Label>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Screen>
  );
}
