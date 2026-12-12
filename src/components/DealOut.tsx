import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { collageOrder, dealTargets } from '@/logic/outfits';
import { pieceById } from '@/logic/pieces';
import { cardDealt } from '@/state/feedback';
import { useStyle } from '@/state/store';

import { PieceThumb } from './PieceThumb';

const GAP = 10;
const STEP = 190;

/**
 * The worn-outfit collage: the pieces start stacked in the centre, then flip out from the
 * centre into their places in the grid, one after another, like dealing cards.
 */
export function DealOut({ pieceIds, width }: { pieceIds: string[]; width: number }) {
  const owned = useStyle((s) => s.owned);
  const pieces = collageOrder(pieceIds.map((id) => pieceById(id)).filter((x) => x !== undefined));
  const columns = pieces.length <= 4 ? 2 : 3;
  const cell = Math.min(130, (width - GAP * (columns - 1)) / columns);
  const rows = Math.ceil(pieces.length / columns);
  const height = rows * cell + (rows - 1) * GAP;
  const targets = dealTargets(pieces.length, columns, cell, GAP);

  useEffect(() => {
    const timers = pieces.map((_, i) => setTimeout(cardDealt, 450 + i * STEP));
    return () => timers.forEach(clearTimeout);
    // Deal once, when the collage first shows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ width, height, alignSelf: 'center' }}>
      {pieces.map((piece, i) => {
        const c = owned[piece.id];
        return (
          <Dealt key={piece.id} index={i} count={pieces.length} to={targets[i]} cell={cell} width={width} height={height}>
            <PieceThumb pieceId={piece.id} zone={piece.zone} colour={c && c.startsWith('#') ? c : piece.colour} size={cell} />
          </Dealt>
        );
      })}
    </View>
  );
}

function Dealt({ index, count, to, cell, width, height, children }: { index: number; count: number; to: { x: number; y: number }; cell: number; width: number; height: number; children: React.ReactNode }) {
  // 0 is stacked in the centre, 1 is in its place.
  const t = useSharedValue(0);
  const flip = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(450 + index * STEP, withSpring(1, { damping: 14, stiffness: 140 })));
    flip.set(withDelay(450 + index * STEP, withTiming(1, { duration: 320 })));
  }, [index, t, flip]);
  const style = useAnimatedStyle(() => {
    const v = t.get();
    // In the stack, each card sits a little offset and turned, like a pile.
    const stackTilt = (index - (count - 1) / 2) * 3;
    return {
      zIndex: v > 0.02 ? 100 + index : count - index,
      transform: [
        { translateX: to.x * v },
        { translateY: to.y * v - (1 - v) * index * 2 },
        { rotate: `${stackTilt * (1 - v)}deg` },
        { perspective: 600 },
        { rotateY: `${(1 - flip.get()) * 90 * (v > 0.02 ? 1 : 0)}deg` },
        { scale: 0.9 + 0.1 * v },
      ],
    };
  });
  return <Animated.View style={[{ position: 'absolute', left: width / 2 - cell / 2, top: height / 2 - cell / 2 }, style]}>{children}</Animated.View>;
}
