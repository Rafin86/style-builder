import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { OCCASIONS, outfitsFrom, type Occasion } from '@/logic/pieces';
import { useStyle } from '@/state/store';
import { space } from '@/state/theme';

import { OutfitCard } from './OutfitCard';
import { Body, Button, Card, Chip } from './ui';

/**
 * One outfit at a time from the pieces he owns. "Another" moves to the next one, "Wear this"
 * logs it. Occasion chips narrow it to work, drinks or a date.
 */
export function OutfitPicker({ startAt = 0, onWorn }: { startAt?: number; onWorn?: () => void }) {
  const owned = useStyle((s) => s.owned);
  const logWear = useStyle((s) => s.logWear);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [index, setIndex] = useState(startAt);
  const [logged, setLogged] = useState<string | null>(null);

  const outfits = outfitsFrom(owned, occasion ?? undefined);
  const outfit = outfits.length ? outfits[index % outfits.length] : null;

  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
        <Chip label="Any" selected={occasion === null} onPress={() => setOccasion(null)} />
        {OCCASIONS.map((o) => (
          <Chip key={o.id} label={o.label} selected={occasion === o.id} onPress={() => setOccasion(o.id)} />
        ))}
      </View>

      {outfit ? (
        <>
          <OutfitCard outfit={outfit} occasion={occasion} />
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Button
                label={logged === outfit.key ? 'Logged ✓' : 'Wear this'}
                disabled={logged === outfit.key}
                onPress={() => {
                  logWear({ at: new Date().toISOString(), name: outfit.name, pieceIds: outfit.pieceIds, occasion });
                  setLogged(outfit.key);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                  onWorn?.();
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Another"
                kind="secondary"
                disabled={outfits.length < 2}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setIndex((i) => i + 1);
                }}
              />
            </View>
          </View>
          <Body muted>
            Outfit {(index % outfits.length) + 1} of {outfits.length} from what you own
          </Body>
        </>
      ) : (
        <Card>
          <Body>{occasion ? `Nothing for ${OCCASIONS.find((o) => o.id === occasion)?.label.toLowerCase()} yet.` : 'No outfits yet.'}</Body>
          <Body muted>An outfit needs a top, trousers and shoes you own. Mark what you have in Wardrobe and they show up here.</Body>
          <Button label="Go to Wardrobe" kind="secondary" onPress={() => router.replace('/wardrobe')} />
        </Card>
      )}
    </View>
  );
}
