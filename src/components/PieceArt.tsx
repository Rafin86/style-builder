import { useMemo, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect, SvgXml } from 'react-native-svg';

import { useTheme } from '@/state/theme';

import { outfitXml, type OutfitDraw } from './outfitXml';

export type { OutfitDraw, OutfitPart } from './outfitXml';

/** The card the drawings sit on: the warm paper of Daniel's Browse and Build art. */
export const ART_PAPER = '#f5f1ea';
const LINE = '#2a2730';

type Draw = (a: string) => ReactNode;

const stroke = { stroke: LINE, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const longSleeves = 'L14 40 L9 82 L20 84 L27 50 L27 88 L73 88 L73 50 L80 84 L91 82 L86 40';
const pants = 'M28 10 L72 10 L77 90 L57 90 L50 38 L43 90 L23 90 Z';
const shirt = (fill: string, a: string, pocket: boolean) => (
  <>
    <Path d={`M38 16 L22 22 ${longSleeves} L78 22 L62 16 Z`} fill={fill} {...stroke} />
    <Path d="M38 16 L40 29 L50 26 Z" fill={fill} {...stroke} />
    <Path d="M62 16 L60 29 L50 26 Z" fill={fill} {...stroke} />
    <Path d="M50 26 L50 88" {...stroke} fill="none" />
    {[38, 50, 62, 74].map((y) => (
      <Circle key={y} cx={53} cy={y} r={1.7} fill={a} />
    ))}
    {pocket ? <Path d="M58 40 h11 v11 h-11 Z" fill="none" {...stroke} /> : null}
    <Path d="M10 78 L20 80 M80 80 L90 78" stroke={a} strokeWidth={3} strokeLinecap="round" />
  </>
);

/** Line drawings of the Level One pieces, in the style of Daniel's own SVGs: dark outline, light fill, accent details. */
const ART: Record<string, Draw> = {
  'white-tee': (a) => (
    <>
      <Path d="M36 20 L22 25 L9 39 L19 50 L28 43 L28 86 Q50 89 72 86 L72 43 L81 50 L91 39 L78 25 L64 20 Q50 31 36 20 Z" fill="#ffffff" {...stroke} />
      <Path d="M37 21 Q50 31 63 21" stroke={a} strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M31 80 Q50 83 69 80" stroke={a} strokeWidth={2} fill="none" strokeLinecap="round" />
    </>
  ),
  crewneck: (a) => (
    <>
      <Path d={`M36 18 L22 23 ${longSleeves} L78 23 L64 18 Q50 28 36 18 Z`} fill="#e7e2f0" {...stroke} />
      <Path d="M37 19 Q50 30 63 19" stroke={a} strokeWidth={3.2} fill="none" strokeLinecap="round" />
      <Path d="M28 82 L72 82 M10 78 L20 80 M80 80 L90 78" stroke={a} strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  oxford: (a) => shirt('#dfe8f5', a, true),
  'white-dress-shirt': (a) => shirt('#ffffff', a, false),
  chinos: (a) => (
    <>
      <Path d={pants} fill="#d9c59e" {...stroke} />
      <Path d="M28 17 L72 17 M50 17 L50 34" {...stroke} fill="none" />
      <Path d="M31 17 Q37 26 32 31 M69 17 Q63 26 68 31" stroke={a} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  'dark-jeans': (a) => (
    <>
      <Path d={pants} fill="#34415f" {...stroke} />
      <Path d="M28 17 L72 17 M50 17 L50 34" {...stroke} fill="none" />
      <Path d="M31 18 Q37 26 32 31 M69 18 Q63 26 68 31 M25 85 L43 85 M57 85 L75 85" stroke={a} strokeWidth={1.8} strokeDasharray="3 2.5" fill="none" />
    </>
  ),
  'dress-shoes': (a) => (
    <>
      <Path d="M8 62 C8 53 20 51 32 49 L50 42 C58 39 65 42 69 49 C79 51 91 53 92 62 L92 67 L8 67 Z" fill="#5a3a2c" {...stroke} />
      <Path d="M8 67 L92 67 L92 72 L8 72 Z" fill={LINE} />
      <Path d="M51 46 L58 51 M55 44 L62 49" stroke={a} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M76 52 Q81 57 80 62" stroke="#c9a989" strokeWidth={1.6} fill="none" />
    </>
  ),
  'white-sneakers': (a) => (
    <>
      <Path d="M8 58 C8 50 18 48 28 46 L48 38 C56 35 62 38 66 45 C78 48 90 50 92 58 L92 64 L8 64 Z" fill="#ffffff" {...stroke} />
      <Path d="M8 64 L92 64 Q92 72 84 72 L14 72 Q8 72 8 64 Z" fill="#e6e2dc" {...stroke} />
      <Path d="M49 42 L56 48 M53 40 L60 46 M57 39 L63 44" stroke={a} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M10 52 L16 50 L16 60" stroke={a} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  belt: (a) => (
    <>
      <Rect x={6} y={44} width={88} height={12} rx={2} fill="#6b4630" {...stroke} />
      <Rect x={22} y={39} width={17} height={22} rx={3} fill="none" stroke="#c9a76a" strokeWidth={3.4} />
      <Path d="M30 50 L44 50" stroke="#c9a76a" strokeWidth={2.4} strokeLinecap="round" />
      <Rect x={46} y={42} width={5} height={16} rx={1} fill={a} />
      {[66, 74, 82].map((x) => (
        <Circle key={x} cx={x} cy={50} r={1.6} fill={LINE} />
      ))}
    </>
  ),
};

/**
 * A Level One piece drawn as line art on paper, for wardrobe tiles, rings and outfits.
 * `dim` greys it back for a piece he hasn't added yet, so it still shows clearly what's missing.
 */
export function PieceArt({ pieceId, dim, style, pad = 8 }: { pieceId: string; dim?: boolean; style?: StyleProp<ViewStyle>; pad?: number }) {
  const t = useTheme();
  const draw = ART[pieceId];
  return (
    <View style={[{ flex: 1, backgroundColor: ART_PAPER, padding: pad, opacity: dim ? 0.45 : 1 }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        {draw ? draw(t.a1) : <Rect x={20} y={20} width={60} height={60} rx={8} fill="none" {...stroke} />}
      </Svg>
    </View>
  );
}



/**
 * A whole outfit for the game, drawn from Bizz's garments in the lesson's colours (see outfitXml).
 * For the game only: the wardrobe, Build and Browse show real photos.
 */
export function OutfitArt(o: OutfitDraw) {
  const swatchKey = JSON.stringify(o.swatches ?? null);
  const xml = useMemo(
    () => outfitXml(o),
    // The look's fields are the inputs; the object itself is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [o.top, o.bottom, o.belt, o.shoes, o.topKind, o.topStripe, o.layer, o.layerKind, o.tie, o.tieStripe, o.shoeKind, o.fit, o.hem, o.bottomKind, o.only, o.title, swatchKey],
  );
  return <SvgXml xml={xml} width="100%" height="100%" />;
}
