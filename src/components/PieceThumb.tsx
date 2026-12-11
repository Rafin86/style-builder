import { Image, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Zone } from '@/logic/pieces';
import { useStyle } from '@/state/store';

import { FIGURE_PANEL } from './Figure';

/** A flat drawing of each kind of piece, filled with the piece's colour. */
const SHAPES: Record<Zone, { vb: string; d: string }> = {
  top: { vb: '48 80 104 124', d: 'M70 90 Q100 82 130 90 L146 100 L140 128 L129 124 L129 200 L71 200 L71 124 L60 128 L54 100 Z' },
  bottom: { vb: '50 194 100 150', d: 'M71 199 L129 199 L131 338 L105 338 L100 232 L95 338 L69 338 Z' },
  jacket: { vb: '44 82 112 138', d: 'M64 96 L94 90 L97 140 L90 214 L66 214 L62 110 Z M136 96 L106 90 L103 140 L110 214 L134 214 L138 110 Z M54 98 L64 96 L62 196 L50 196 Z M146 98 L136 96 L138 196 L150 196 Z' },
  shoes: { vb: '54 318 92 56', d: 'M66 338 L96 338 L98 352 Q98 358 92 358 L62 358 Q58 358 60 352 Z M104 338 L134 338 L140 352 Q142 358 138 358 L108 358 Q102 358 102 352 Z' },
  belt: { vb: '64 170 72 58', d: 'M71 194 L129 194 L129 204 L71 204 Z M95 192 L105 192 L105 206 L95 206 Z' },
  watch: { vb: '48 168 36 36', d: 'M56 182 L76 182 L76 190 L56 190 Z M60 178 L72 178 Q74 178 74 180 L74 192 Q74 194 72 194 L60 194 Q58 194 58 192 L58 180 Q58 178 60 178 Z' },
  tie: { vb: '-20 0 80 100', d: 'M14 2 L26 2 L23 14 L30 70 L20 96 L10 70 L17 14 Z' },
  pocket: { vb: '0 -10 60 66', d: 'M6 22 L54 22 L50 48 L10 48 Z M14 22 L20 6 L28 20 L36 4 L44 22 Z' },
  glasses: { vb: '0 -30 100 100', d: 'M4 10 L44 10 Q44 34 26 34 Q8 34 6 16 Z M56 10 L96 10 Q94 34 74 34 Q56 34 56 16 Z M44 13 L56 13 L56 17 L44 17 Z' },
};

/**
 * The picture on a piece's card: his own photo of it when he took one, otherwise a drawing
 * in the piece's colour on the same light panel the figures sit on.
 */
export function PieceThumb({ pieceId, zone, colour, size, dim = false, photoUri }: { pieceId: string; zone: Zone; colour: string; size: number; dim?: boolean; photoUri?: string | null }) {
  const own = useStyle((s) => s.photos.items[pieceId]);
  const photo = photoUri ?? own;
  const s = SHAPES[zone];
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: FIGURE_PANEL, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.55 : 1 }}>
      {photo ? (
        <Image source={{ uri: photo }} style={{ width: size, height: size }} resizeMode="cover" />
      ) : (
        <Svg width={size * 0.72} height={size * 0.72} viewBox={s.vb}>
          <Path d={s.d} fill={colour} stroke="#5A5048" strokeWidth={1.5} />
        </Svg>
      )}
    </View>
  );
}
