import { useState } from 'react';
import { Image, ScrollView, Text, TextInput, View } from 'react-native';

import { PIECE_IMAGE } from '@/components/images';
import { OutfitArt } from '@/components/PieceArt';
import { Ring } from '@/components/ItemRing';
import { Button, Label, Screen } from '@/components/ui';
import { pieceById } from '@/logic/catalog';
import { outfitUnlocked } from '@/logic/logic';
import type { Outfit } from '@/logic/types';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';
import { Tap } from '@/components/Tap';
import { go } from '@/components/Iris';

function Collage({ outfit, w }: { outfit: Outfit; w: number }) {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const img = (id: string) => (owned[id] && owned[id] !== 'yes' ? { uri: owned[id] } : PIECE_IMAGE[id]);
  // Outfits built in a lesson are drawn in their colours, since some pieces may still be to buy.
  if (outfit.drawn)
    return (
      <View style={{ width: w, height: w * 1.3, borderRadius: 2, overflow: 'hidden', backgroundColor: '#e8dfd1' }}>
        <OutfitArt {...outfit.drawn} />
      </View>
    );
  const main = outfit.pieceIds.slice(0, 3);
  const extra = outfit.pieceIds.slice(3);
  return (
    <View style={{ width: w, height: w * 1.3, flexDirection: 'row', gap: 3, backgroundColor: t.surface, borderRadius: 2, padding: 4 }}>
      <View style={{ flex: 2, gap: 3 }}>
        {main.map((id, i) => (
          <Image key={id} source={img(id)} style={{ flex: i === 1 ? 4 : i === 0 ? 3 : 2, width: '100%' }} resizeMode="contain" />
        ))}
      </View>
      {extra.length ? (
        <View style={{ flex: 1, gap: 3 }}>
          {extra.map((id) => (
            <Image key={id} source={img(id)} style={{ flex: 1, width: '100%' }} resizeMode="contain" />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function Outfits() {
  const t = useTheme();
  const outfits = useStore((s) => s.outfits);
  const owned = useStore((s) => s.owned);
  const [filter, setFilter] = useState<'all' | 'saved' | 'worn'>('all');
  const [q, setQ] = useState('');
  const names = (o: Outfit) => o.pieceIds.map((id) => pieceById(id)?.name ?? '').join(' ').toLowerCase();
  const shown = outfits.filter((o) => (filter === 'saved' ? !o.worn : filter === 'worn' ? o.worn > 0 : true) && (!q.trim() || names(o).includes(q.trim().toLowerCase())));
  const wear = useStore((s) => s.wearOutfit);

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 14, paddingBottom: 30 }}>
        <Tap onPress={() => go.push('/photo-guide')} accessibilityLabel="How to take a great outfit photo" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.surface, borderRadius: 3, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>How to take a great outfit photo</Text>
          <Text style={{ color: t.mute, fontSize: 18 }}>›</Text>
        </Tap>
        {outfitUnlocked(owned) ? (
          <Text onPress={() => go.push('/build')} style={{ alignSelf: 'flex-end', color: t.a1, fontSize: 14, fontWeight: '600' }}>
            + New
          </Text>
        ) : null}
        {outfits.length === 0 ? (
          <View style={{ gap: 12, paddingTop: 20 }}>
            <Text style={{ color: t.mute, fontSize: 15, lineHeight: 22 }}>
              {outfitUnlocked(owned) ? 'No outfits yet. Build your first one.' : 'Your outfits show here once you own a top, a bottom and shoes and build one.'}
            </Text>
            {outfitUnlocked(owned) ? <Button title="Build an outfit" onPress={() => go.push('/build')} /> : null}
          </View>
        ) : (
          <>
            <Label>Recent</Label>
            <Ring
              count={Math.min(outfits.length, 6)}
              width={84}
              height={109}
              label={(i) => (outfits[i]?.worn ? `Worn ${outfits[i].worn}x` : 'Saved')}
              renderCard={(i) => <Collage outfit={outfits[i]} w={84} />}
            />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search by piece, like chinos"
              placeholderTextColor={t.mute}
              style={{ borderBottomWidth: 1, borderBottomColor: t.line, color: t.ink, paddingVertical: 8, fontSize: 15 }}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['all', 'saved', 'worn'] as const).map((f) => (
                <Tap key={f} onPress={() => setFilter(f)} style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 14, backgroundColor: filter === f ? t.a1 : t.surface }}>
                  <Text style={{ color: filter === f ? t.a1ink : t.ink, fontSize: 13 }}>{f === 'all' ? 'All' : f === 'saved' ? 'Saved' : 'Worn'}</Text>
                </Tap>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {shown.map((o) => (
                <View key={o.id} style={{ gap: 4 }}>
                  <Collage outfit={o} w={150} />
                  <Text style={{ color: t.mute, fontSize: 11 }}>
                    {o.worn ? `Worn ${o.worn}x` : 'Saved'} ·{' '}
                    <Text onPress={() => wear(o.id)} style={{ color: t.a1 }}>
                      Wear it
                    </Text>
                  </Text>
                </View>
              ))}
              {shown.length === 0 ? <Text style={{ color: t.mute, fontSize: 14 }}>Nothing matches.</Text> : null}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
