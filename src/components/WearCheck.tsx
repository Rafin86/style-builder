import * as Haptics from 'expo-haptics';
import { Text, View } from 'react-native';

import { pieceById } from '@/logic/pieces';
import { useStyle } from '@/state/store';
import { space, usePalette } from '@/state/theme';

import { PieceThumb } from './PieceThumb';
import { Body, Button, Card } from './ui';

/** After enough wears: how is this piece holding up? */
export function WearCheck({ pieceId }: { pieceId: string }) {
  const p = usePalette();
  const piece = pieceById(pieceId);
  const wears = useStyle((s) => s.wears[pieceId] ?? 0);
  const colour = useStyle((s) => s.owned[pieceId]);
  const markChecked = useStyle((s) => s.markChecked);
  const tagReplace = useStyle((s) => s.tagReplace);
  if (!piece) return null;
  return (
    <Card style={{ borderColor: p.accent }}>
      <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
        <PieceThumb pieceId={piece.id} zone={piece.zone} colour={colour?.startsWith('#') ? colour : piece.colour} size={52} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: p.text, fontWeight: '800' }}>How is your {piece.name.toLowerCase()} holding up?</Text>
          <Text style={{ color: p.textMuted }}>Worn {wears} times</Text>
        </View>
      </View>
      <Body muted>Your most-worn pieces wear out first. Tag it and the app shops for a replacement; you keep wearing it until then.</Body>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Button label="Still good" kind="secondary" onPress={() => markChecked(piece.id)} />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label="Needs replacing"
            onPress={() => {
              tagReplace(piece.id, 'worn-out');
              Haptics.selectionAsync().catch(() => {});
            }}
          />
        </View>
      </View>
    </Card>
  );
}
