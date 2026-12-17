import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { SERIF } from '@/state/theme';
import { Tap } from './Tap';

const INK = '#ffffff';

/**
 * How to play the swipe game, drawn on a see-through layer over the Browse screen:
 * hand-drawn arrows from the card out to each corner, with a short label at each end.
 * Tap anywhere to close it.
 */
export function SwipeTutorial({ onClose }: { onClose: () => void }) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { w, h } = size;
  // The card fills roughly the middle of the screen; arrows start inside it and curve out.
  const cx = w / 2;
  const top = h * 0.38;
  const bottom = h * 0.64;
  // A slightly wobbly curve with a two-stroke arrowhead, like a marker on glass.
  const arrow = (x0: number, y0: number, x1: number, y1: number, bend: number) => {
    const mx = (x0 + x1) / 2 + bend;
    const my = (y0 + y1) / 2 - Math.abs(bend) * 0.6;
    const ang = Math.atan2(y1 - my, x1 - mx);
    const head = 16;
    const a1 = ang + Math.PI * 0.82;
    const a2 = ang - Math.PI * 0.82;
    return (
      `M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}` +
      ` M${x1 + head * Math.cos(a1)} ${y1 + head * Math.sin(a1)} L${x1} ${y1} L${x1 + head * Math.cos(a2)} ${y1 + head * Math.sin(a2)}`
    );
  };
  const label = (text: string, sub: string, pos: object, align: 'left' | 'right') => (
    <View style={[{ position: 'absolute', maxWidth: w * 0.42 }, pos]}>
      <Text style={{ fontFamily: SERIF, fontStyle: 'italic', fontSize: 22, color: INK, textAlign: align }}>{text}</Text>
      <Text style={{ fontSize: 12, color: INK, opacity: 0.85, textAlign: align }}>{sub}</Text>
    </View>
  );
  const note = (title: string, text: string, pos: object, align: 'left' | 'right') => (
    <View style={[{ position: 'absolute', width: w * 0.44 }, pos]}>
      <Text style={{ fontSize: 12, fontWeight: '700', color: INK, textAlign: align }}>{title}</Text>
      <Text style={{ fontSize: 12, lineHeight: 16, color: INK, opacity: 0.85, textAlign: align }}>{text}</Text>
    </View>
  );
  return (
    <Tap
      onPress={onClose}
      accessibilityRole="button"
      accessibilityLabel="How to play. The See out of budget items switch also shows pieces up to 25% over the most you said you'd pay. Swipe the card up and left for too pricey, up and right for wish list, down and left for don't love it, down and right for I like this. Tap to close."
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(12,8,6,0.8)', zIndex: 20 }}>
      {w ? (
        <>
          <Svg width={w} height={h} style={{ position: 'absolute' }}>
            <Path d={arrow(cx - 20, top + 30, w * 0.12, top - 70, -30)} stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d={arrow(cx + 20, top + 30, w * 0.88, top - 70, 30)} stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d={arrow(cx - 20, bottom, w * 0.12, bottom + 70, -30)} stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Path d={arrow(cx + 20, bottom, w * 0.88, bottom + 70, 30)} stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* a short arrow up to the See out of budget items switch */}
            <Path d={arrow(w * 0.86, 44, w * 0.9, 22, 6)} stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* the two dashed lines mark where a swipe starts: near the top, or near the bottom */}
            <Path d={`M${w * 0.18} ${top + 34} L${w * 0.82} ${top + 34}`} stroke={INK} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.6} />
            <Path d={`M${w * 0.18} ${bottom - 4} L${w * 0.82} ${bottom - 4}`} stroke={INK} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.6} />
          </Svg>
          {note('See out of budget items', "Turn on to also see pieces up to 25% over the most you said you'd pay.", { right: 18, top: 50 }, 'right')}
          {label('Too pricey', 'start high, swipe left', { left: 18, top: top - 130 }, 'left')}
          {label('Wish list', 'start high, swipe right', { right: 18, top: top - 130 }, 'right')}
          {label("Don't love it", 'start low, swipe left', { left: 18, top: bottom + 80 }, 'left')}
          {label('I like this', 'start low, swipe right', { right: 18, top: bottom + 80 }, 'right')}
          <View style={{ position: 'absolute', left: 0, right: 0, top: (top + bottom) / 2 - 14, alignItems: 'center' }}>
            <Text style={{ fontFamily: SERIF, fontSize: 18, color: INK, textAlign: 'center' }}>Swipe the card to play</Text>
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 28, alignItems: 'center' }}>
            <Text style={{ color: INK, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>Tap anywhere to start</Text>
          </View>
        </>
      ) : null}
    </Tap>
  );
}
