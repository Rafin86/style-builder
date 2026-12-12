import Svg, { G, Polygon } from 'react-native-svg';

import { useTheme } from '@/state/theme';

/** Pieces laid out flat: shirt, trousers, shoe. */
export function OutfitArt({ muted }: { muted?: boolean }) {
  const t = useTheme();
  const ink = t.dark ? '#ececec' : '#161616';
  return (
    <Svg width="100%" height="100%" viewBox="-6 -2 146 66" preserveAspectRatio="xMidYMid meet">
      <G opacity={muted ? 0.5 : 1}>
        <Polygon points="20,10 30,6 34,10 38,6 48,10 56,24 49,28 46,22 46,52 22,52 22,22 19,28 12,24" fill={muted ? '#8a8a8a' : ink} />
        <Polygon points="30,6 34,14 38,6 34,10" fill={t.surface} />
        <Polygon points="66,8 88,8 90,56 81,56 77,24 73,56 64,56" fill={muted ? '#a5a5a5' : t.a2} />
        <Polygon points="100,40 108,40 110,46 124,50 126,56 100,56" fill={muted ? '#8a8a8a' : ink} />
      </G>
    </Svg>
  );
}

/** A fanned stack of cards, like the swipe game. */
export function ShopArt() {
  const t = useTheme();
  const st = t.dark ? '#e6e6e6' : '#1a1a1a';
  const fills = t.dark ? ['#4a4c50', '#3a3c3f', '#2e3032'] : ['#bdbab3', '#dcdad5', '#ffffff'];
  return (
    <Svg width="100%" height="100%" viewBox="-4 -8 142 80" preserveAspectRatio="xMidYMid meet">
      <Polygon points="34.0,10.5 72.9,0.8 86.4,55.2 47.6,64.8" fill={fills[0]} stroke={st} strokeWidth={1.2} strokeLinejoin="round" />
      <Polygon points="47,4 87,4 87,60 47,60" fill={fills[1]} stroke={st} strokeWidth={1.2} strokeLinejoin="round" />
      <Polygon points="59.1,1.1 98.2,9.4 86.6,64.2 47.4,55.8" fill={fills[2]} stroke={st} strokeWidth={1.2} strokeLinejoin="round" />
      <Polygon
        points="67.5,21.8 73.3,20.8 75.0,23.4 77.6,21.7 82.5,25.0 85.2,33.4 81.0,34.8 80.1,31.2 76.6,47.3 63.7,44.6 67.2,28.4 64.9,31.3 61.6,28.4"
        fill={t.a1}
      />
    </Svg>
  );
}
