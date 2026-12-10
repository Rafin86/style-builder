import { router } from 'expo-router';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { PhotoCredit, garmentSource, useSharedLibrary } from '@/components/GarmentPhoto';
import { Body, Button, Card, Screen, Title } from '@/components/ui';
import type { Garment } from '@/logic/library';
import { itemById } from '@/logic/logic';
import { library } from '@/services/library';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const STATUS: Record<Garment['status'], string> = {
  private: 'Private',
  pending: 'Offered to the shared library, waiting for review',
  approved: 'In the shared library',
  rejected: 'Not accepted for the shared library',
};

/** His garment library: real photos of his own clothes, plus approved shared photos once the cloud is connected. */
export default function Garments() {
  const p = usePalette();
  const garments = useStyle((s) => s.garments);
  const removeGarment = useStyle((s) => s.removeGarment);
  const shareGarment = useStyle((s) => s.shareGarment);
  const shared = useSharedLibrary();

  const toggleShare = (g: Garment) => {
    const share = g.status === 'private' || g.status === 'rejected';
    shareGarment(g.id, share);
    library.syncStatus({ ...g, status: share ? 'pending' : 'private' }).catch(() => {});
  };

  const remove = (g: Garment) =>
    Alert.alert('Delete this photo?', g.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeGarment(g.id);
          library.remove(g).catch(() => {});
        },
      },
    ]);

  return (
    <Screen>
      <Title>Your garment library</Title>
      <Body muted>Real photos of your clothes. They show in place of the colour tiles across the app.</Body>
      <Button label="Photograph a piece" onPress={() => router.push('/closet')} />

      {garments.length === 0 && (
        <Card>
          <Body>No photos yet.</Body>
          <Body muted>Open your closet and photograph single pieces. Each photo lands here.</Body>
        </Card>
      )}

      {garments.map((g) => (
        <Card key={g.id}>
          <View style={styles.row}>
            <Image source={{ uri: g.image }} style={styles.photo} accessibilityLabel={g.name} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: p.text, fontSize: font.md, fontWeight: '700' }}>{g.name}</Text>
              {g.itemId && <Body muted>Counts as: {itemById(g.itemId)?.name}</Body>}
              {g.colourName && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {g.colourHex && <View style={[styles.dot, { backgroundColor: g.colourHex, borderColor: p.surfaceRaised }]} />}
                  <Body muted>{g.colourName}</Body>
                </View>
              )}
              <Text style={{ color: g.status === 'private' ? p.textMuted : p.accent, fontSize: 12 }}>{STATUS[g.status]}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: space.lg }}>
            {g.garmentOnly && g.status !== 'approved' && (
              <Pressable onPress={() => toggleShare(g)} hitSlop={8}>
                <Text style={{ color: p.accent, fontWeight: '700' }}>{g.status === 'pending' ? 'Keep private' : 'Offer to shared library'}</Text>
              </Pressable>
            )}
            <Pressable onPress={() => remove(g)} hitSlop={8}>
              <Text style={{ color: p.textMuted, fontWeight: '700' }}>Delete</Text>
            </Pressable>
          </View>
        </Card>
      ))}

      {shared.length > 0 && (
        <>
          <Text style={{ color: p.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: space.sm }}>SHARED LIBRARY</Text>
          <View style={styles.grid}>
            {shared.slice(0, 60).map((g) => (
              <View key={g.id} style={{ width: '31%', gap: 2 }}>
                <Image source={garmentSource(g)} style={styles.tile} accessibilityLabel={g.name} />
                <Text numberOfLines={1} style={{ color: p.text, fontSize: 12 }}>
                  {g.name}
                </Text>
                <PhotoCredit garment={g} />
              </View>
            ))}
          </View>
        </>
      )}

      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  photo: { width: 84, height: 84, borderRadius: radius.sm },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: { width: '100%', aspectRatio: 1, borderRadius: radius.sm },
});
