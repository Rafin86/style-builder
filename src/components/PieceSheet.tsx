import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Text, View } from 'react-native';

import { pieceById } from '@/logic/catalog';
import { choosePhoto, takePhoto } from '@/logic/camera';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

import { PIECE_IMAGE, photoBg } from './images';
import { RiseIn } from './Tap';
import { Button, Field, Label } from './ui';
import { go } from './Iris';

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
  // Opening: the photo grows up out of the tile and the rest rises in after it. Closing runs it backwards.
  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, speed: 11, bounciness: 9 }).start();
  }, [enter]);
  const close = (then: () => void) =>
    Animated.timing(enter, { toValue: 0, duration: 190, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => then());
  return (
    <Animated.ScrollView
      style={{ flex: 1, backgroundColor: t.bg, opacity: enter.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }) }}
      contentContainerStyle={{ padding: 24, paddingTop: 56, gap: 16 }}
      keyboardShouldPersistTaps="handled">
      <Animated.View
        style={{
          backgroundColor: t.surface,
          borderRadius: 3,
          overflow: 'hidden',
          borderWidth: 2,
          borderColor: owned ? t.a1 : 'transparent',
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }, { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }) }],
        }}>
        {/* A square frame painted in the photo's own backdrop grey, with the whole photo inside it: nothing is cut off and there are no strips. */}
        <View style={{ width: '100%', aspectRatio: 1, backgroundColor: isPhoto ? '#000' : photoBg(pieceId) }}>
          <Image source={isPhoto ? { uri: owned } : PIECE_IMAGE[pieceId]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </View>
        {!isPhoto ? <Text style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 10, color: '#6c6e70' }}>Example image, not a real product</Text> : null}
      </Animated.View>
      <RiseIn delay={120}>
        <Text style={{ fontFamily: SERIF, fontSize: 26, color: t.ink }}>{piece.name}</Text>
      </RiseIn>
      <RiseIn delay={190}>
        <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{piece.why}</Text>
      </RiseIn>
      <RiseIn delay={260}>
        <Field label="Top price" hint="The most you'd pay for this piece." prefix="$" value={price} onChange={setPrice} />
      </RiseIn>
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
                close(() => {
                  onLeave?.();
                  go.push({ pathname: '/swipe', params: { piece: pieceId } });
                });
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
          close(onDone);
        }}
      />
    </Animated.ScrollView>
  );
}
