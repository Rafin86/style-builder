import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/state/theme';

/**
 * Right fit beside wrong fit, drawn simply, for the fit lesson in the wardrobe check (Daniel, Dec 30). One drawing
 * per kind of piece: shoulders for tops, the hem for trousers, toe room for shoes, the holes for a belt.
 */
function Top({ right, ink, mark }: { right: boolean; ink: string; mark: string }) {
  // The shoulder seam on the shoulder bone, or dropping down the arm.
  const seam = right ? 'M38 34 L44 50 M102 34 L96 50' : 'M30 52 L36 66 M110 52 L104 66';
  return (
    <Svg width={140} height={120} viewBox="0 0 140 120">
      <Circle cx={70} cy={16} r={10} fill="none" stroke={ink} strokeWidth={2} />
      <Path d={right ? 'M58 28 L38 34 L26 70 L38 72 L44 50 L44 112 L96 112 L96 50 L102 72 L114 70 L102 34 L82 28' : 'M58 28 L30 40 L16 88 L30 90 L36 64 L36 112 L104 112 L104 64 L110 90 L124 88 L110 40 L82 28'} fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
      <Path d={seam} stroke={mark} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

function Bottom({ right, ink, mark }: { right: boolean; ink: string; mark: string }) {
  // The hem just touching the shoe, or pooling over it.
  return (
    <Svg width={140} height={120} viewBox="0 0 140 120">
      <Path d={right ? 'M48 6 L44 92 L64 92 L68 6' : 'M46 6 L40 100 L68 100 L70 6'} fill="none" stroke={ink} strokeWidth={2} />
      {right ? null : <Path d="M40 84 Q54 90 68 84 M40 92 Q54 98 68 92" fill="none" stroke={mark} strokeWidth={2} />}
      <Path d="M36 104 Q38 94 50 94 L66 94 Q92 96 96 104 Z" fill={ink} />
      {right ? <Line x1={40} y1={93} x2={70} y2={93} stroke={mark} strokeWidth={3} /> : null}
    </Svg>
  );
}

function Shoes({ right, ink, mark }: { right: boolean; ink: string; mark: string }) {
  // A thumb's width past the longest toe, or toes pressed to the front.
  const toeX = right ? 96 : 112;
  return (
    <Svg width={140} height={120} viewBox="0 0 140 120">
      <Path d="M18 78 Q18 50 44 50 L92 52 Q124 56 124 76 L124 84 L18 84 Z" fill="none" stroke={ink} strokeWidth={2} />
      <Path d={`M26 74 Q28 60 46 60 L${toeX - 8} 62 Q${toeX} 64 ${toeX} 72 L${toeX} 78 L26 78 Z`} fill="none" stroke={ink} strokeWidth={1.5} strokeDasharray="3 3" />
      {right ? <Rect x={toeX + 2} y={66} width={22} height={6} fill={mark} rx={2} /> : <Circle cx={118} cy={72} r={5} fill={mark} />}
    </Svg>
  );
}

function Belt({ right, ink, mark }: { right: boolean; ink: string; mark: string }) {
  // Buckled on the middle of five holes, or on the last one.
  const hole = right ? 2 : 4;
  return (
    <Svg width={140} height={120} viewBox="0 0 140 120">
      <Rect x={8} y={50} width={124} height={18} fill="none" stroke={ink} strokeWidth={2} rx={3} />
      <Rect x={30} y={44} width={18} height={30} fill="none" stroke={ink} strokeWidth={2.5} rx={2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Circle key={i} cx={64 + i * 14} cy={59} r={2.5} fill={i === hole ? mark : ink} />
      ))}
      <Line x1={39} y1={59} x2={64 + hole * 14} y2={59} stroke={mark} strokeWidth={2} />
    </Svg>
  );
}

export function FitDrawing({ category }: { category: string }) {
  const t = useTheme();
  const Draw = category === 'top' ? Top : category === 'bottom' ? Bottom : category === 'shoes' ? Shoes : Belt;
  const side = (right: boolean) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
      <Draw right={right} ink={t.ink} mark={right ? t.a1 : '#C0392B'} />
      <Text style={{ color: right ? t.ink : t.mute, fontSize: 13, fontWeight: '700' }}>{right ? 'Right' : 'Wrong'}</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.surface, borderRadius: 3, paddingVertical: 10 }}>
      {side(true)}
      {side(false)}
    </View>
  );
}
