import { Image, Text, View } from 'react-native';

import { pieceById } from '@/logic/catalog';
import { useStore } from '@/state/store';
import { useTheme } from '@/state/theme';

import { PIECE_IMAGE, photoBg } from './images';
import { Tap } from './Tap';

/** A capsule piece tile: solid border when owned, dotted when still needed. */
export function Thumb({ pieceId, size, onPress, done, showName = true }: { pieceId: string; size: number; onPress?: () => void; done?: boolean; showName?: boolean }) {
  const t = useTheme();
  const owned = useStore((s) => s.owned[pieceId]);
  const isPhoto = owned && owned !== 'yes';
  return (
    <Tap onPress={onPress} depth={0.86} style={{ width: size, gap: 4 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: 2,
          backgroundColor: isPhoto ? '#000' : photoBg(pieceId),
          borderWidth: 2,
          borderStyle: owned ? 'solid' : 'dashed',
          borderColor: owned ? t.a1 : t.mute,
          overflow: 'hidden',
        }}>
        <Image source={isPhoto ? { uri: owned } : PIECE_IMAGE[pieceId]} style={{ width: '100%', height: '100%', opacity: owned ? 1 : 0.75 }} resizeMode={isPhoto ? 'cover' : 'contain'} />
        {done ? (
          <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: t.a1, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.a1ink, fontSize: 11, fontWeight: '700' }}>✓</Text>
          </View>
        ) : null}
      </View>
      {showName ? (
        <Text numberOfLines={1} style={{ color: t.ink, fontSize: 11 }}>
          {pieceById(pieceId)?.name}
        </Text>
      ) : null}
    </Tap>
  );
}
