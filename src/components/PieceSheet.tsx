import { router } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

import { pieceById } from '@/logic/catalog';
import { choosePhoto, takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

import { PIECE_IMAGE, photoBg } from './images';
import { Button, Field, Label } from './ui';

/** The full-screen piece: picture, name, why, top price, and for a piece he doesn't own, add a photo or shop for it. */
export function PieceSheet({ pieceId, onDone, onLeave }: { pieceId: string; onDone: () => void; onLeave?: () => void }) {
  const t = useTheme();
  const piece = pieceById(pieceId)!;
  const owned = useStore((s) => s.owned[pieceId]);
  const top = useStore((s) => s.topPrices[pieceId]);
  const set = useStore((s) => s.set);
  const own = useStore((s) => s.own);
  const [price, setPrice] = useState(String(top ?? piece.suggestedTop));
  const save = () => {
    const n = parseFloat(price);
    if (!isNaN(n) && n > 0) set({ topPrices: { ...useStore.getState().topPrices, [pieceId]: Math.round(n) } });
  };
  const addPhoto = async (camera: boolean) => {
    const uri = camera ? await takePhoto() : await choosePhoto();
    if (uri) own(pieceId, uri);
  };
  const isPhoto = owned && owned !== 'yes';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 24, paddingTop: 56, gap: 16 }} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: t.surface, borderRadius: 3, overflow: 'hidden', borderWidth: 2, borderColor: owned ? t.a1 : 'transparent' }}>
        {/* A square frame painted in the photo's own backdrop grey, with the whole photo inside it: nothing is cut off and there are no strips. */}
        <View style={{ width: '100%', aspectRatio: 1, backgroundColor: isPhoto ? '#000' : photoBg(pieceId) }}>
          <Image source={isPhoto ? { uri: owned } : PIECE_IMAGE[pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </View>
        {!isPhoto ? <Text style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 10, color: '#6c6e70' }}>Example image, not a real product</Text> : null}
      </View>
      <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{piece.name}</Text>
      <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{piece.why}</Text>
      <Field label="Top price" hint="The most you'd pay for this piece." prefix="$" value={price} onChange={setPrice} />
      {owned ? (
        <Label style={{ color: t.a1 }}>In your wardrobe</Label>
      ) : (
        <View style={{ gap: 10 }}>
          <Label>Not owned yet</Label>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button style={{ flex: 1 }} outline title="Add my photo" onPress={() => addPhoto(true)} />
            <Button
              style={{ flex: 1 }}
              outline
              title="Browse for it"
              onPress={() => {
                save();
                onLeave?.();
                router.push({ pathname: '/swipe', params: { piece: pieceId } });
              }}
            />
          </View>
          <Text onPress={() => addPhoto(false)} style={{ color: t.mute, fontSize: 13, textDecorationLine: 'underline' }}>
            Or choose a photo you already have
          </Text>
        </View>
      )}
      <Button
        title="Done"
        onPress={() => {
          save();
          onDone();
        }}
      />
    </ScrollView>
  );
}
