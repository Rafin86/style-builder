import Svg, { Path, Rect } from 'react-native-svg';

/** A small closed padlock, for anything still locked. */
export function Padlock({ colour, size = 14 }: { colour: string; size?: number }) {
  return (
    <Svg width={size} height={(size * 16) / 14} viewBox="0 0 14 16">
      <Path d="M3.5 7V4.8a3.5 3.5 0 0 1 7 0V7" stroke={colour} strokeWidth={1.8} fill="none" />
      <Rect x={1} y={7} width={12} height={8.5} rx={2} fill={colour} />
    </Svg>
  );
}
