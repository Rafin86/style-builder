import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/state/theme';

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

/** The colour for stitching and buttons on a garment of this colour: dark on light cloth, light on dark. */
function detailOn(fill: string) {
  const n = parseInt(fill.replace('#', '').slice(0, 6), 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 150 ? 'rgba(42,39,48,0.55)' : 'rgba(255,255,255,0.7)';
}

/** One part of an outfit, for warm-up cards that show a single garment. */
export type OutfitPart = 'top' | 'bottom' | 'shoes' | 'belt' | 'layer' | 'tie';

export type OutfitDraw = {
  top: string;
  bottom: string;
  belt?: string;
  shoes?: string;
  /** A tee, a crewneck sweater, or a collared shirt (the default). */
  topKind?: 'tee' | 'crew' | 'shirt';
  topStripe?: boolean;
  /** A cardigan or a blazer over the top. */
  layer?: string;
  layerKind?: 'cardigan' | 'blazer';
  tie?: string;
  tieStripe?: boolean;
  shoeKind?: 'shoe' | 'boot';
  /** How the trousers fit: slim (default) or loose, and whether they end clean at the shoe or pool over it. */
  fit?: 'slim' | 'loose';
  hem?: 'clean' | 'long';
  /** Draw just this part, cropped to fill the card. */
  only?: OutfitPart;
};

const CROP: Record<OutfitPart, string> = {
  top: '4 0 92 84',
  layer: '4 0 92 88',
  tie: '30 8 40 70',
  bottom: '10 70 80 100',
  belt: '20 62 60 28',
  shoes: '18 128 64 48',
};

const PANTS_SLIM = 'M28 10 L72 10 L77 90 L57 90 L50 38 L43 90 L23 90 Z';
const PANTS_LOOSE = 'M26 10 L74 10 L83 90 L56 90 L50 40 L44 90 L17 90 Z';
const PANTS_SLIM_LONG = 'M28 10 L72 10 L79 101 L56 101 L50 38 L44 101 L21 101 Z';
const PANTS_LOOSE_LONG = 'M26 10 L74 10 L85 101 L55 101 L50 40 L45 101 L15 101 Z';
const TEE = 'M36 20 L22 25 L9 39 L19 50 L28 43 L28 88 L72 88 L72 43 L81 50 L91 39 L78 25 L64 20 Q50 31 36 20 Z';
const CREW = `M36 18 L22 23 ${longSleeves} L78 23 L64 18 Q50 28 36 18 Z`;
const SHIRT = `M38 16 L22 22 ${longSleeves} L78 22 L62 16 Z`;

/**
 * A whole outfit drawn top to toe in the lesson's colours: a top (tee, sweater or shirt), an optional tie and
 * layer, a belt, trousers and shoes. For the game only (Daniel, Dec 18): learning needs no real items, so the
 * colours and shapes do the teaching.
 */
export function OutfitArt(o: OutfitDraw) {
  const { top, bottom, belt, layer, tie, only } = o;
  const kind = o.topKind ?? 'shirt';
  const shoe = o.shoes ?? '#4a3226';
  const td = detailOn(top);
  const bd = detailOn(bottom);
  const show = (p: OutfitPart) => !only || only === p;
  const long = o.hem === 'long';
  const pantsPath = o.fit === 'loose' ? (long ? PANTS_LOOSE_LONG : PANTS_LOOSE) : long ? PANTS_SLIM_LONG : PANTS_SLIM;
  const shoePath = 'M8 62 C8 53 20 51 32 49 L50 42 C58 39 65 42 69 49 C79 51 91 53 92 62 L92 67 L8 67 Z';
  const oneShoe = (transform: string) => (
    <G transform={transform}>
      {o.shoeKind === 'boot' ? <Path d="M36 50 L36 8 L68 8 L68 50 Z" fill={shoe} {...stroke} strokeWidth={4} /> : null}
      <Path d={shoePath} fill={shoe} {...stroke} strokeWidth={4} />
      <Path d="M8 67 L92 67 L92 72 L8 72 Z" fill={LINE} />
    </G>
  );
  const lc = layer ?? '#000';
  const ld = detailOn(lc);
  const blazer = o.layerKind === 'blazer';
  const hemY = blazer ? 96 : 90;
  const leftPanel = blazer
    ? `M38 16 L22 22 L14 40 L9 82 L20 84 L27 50 L27 ${hemY} L50 ${hemY} L50 60 L41 30 Z`
    : `M38 16 L22 22 L14 40 L9 82 L20 84 L27 50 L27 ${hemY} L46 ${hemY} L46 54 L40 30 Z`;
  const rightPanel = blazer
    ? `M62 16 L78 22 L86 40 L91 82 L80 84 L73 50 L73 ${hemY} L50 ${hemY} L50 60 L59 30 Z`
    : `M62 16 L78 22 L86 40 L91 82 L80 84 L73 50 L73 ${hemY} L54 ${hemY} L54 54 L60 30 Z`;
  // Under an open cardigan the belt shows in the gap, so it goes beneath the top; a buttoned blazer hides it.
  const beltArt =
    belt && show('belt') && !(layer && blazer && !only) ? (
      <>
        <Rect x={27.5} y={73} width={45} height={6} rx={1} fill={belt} {...stroke} strokeWidth={1.6} />
        <Rect x={46} y={72} width={8} height={8} rx={1.5} fill="none" stroke="#c9a76a" strokeWidth={2} />
      </>
    ) : null;
  const under = !!layer && !only;
  return (
    <Svg width="100%" height="100%" viewBox={only ? CROP[only] : '4 0 92 178'}>
      {show('shoes') ? (
        <>
          {oneShoe('translate(52,138) scale(-0.45,0.45)')}
          {oneShoe('translate(48,138) scale(0.45)')}
        </>
      ) : null}
      {show('bottom') ? (
        <G transform="translate(0,64)">
          <Path d={pantsPath} fill={bottom} {...stroke} />
          <Path d="M50 14 L50 34" stroke={bd} strokeWidth={1.8} />
          {long ? (
            <Path d="M24 92 Q30 88 36 93 M28 97 Q34 93 40 98 M60 93 Q66 88 72 92 M60 98 Q66 93 72 97" stroke={bd} strokeWidth={1.6} fill="none" />
          ) : (
            <Path d="M25 85 L43 85 M57 85 L75 85" stroke={bd} strokeWidth={1.6} strokeDasharray="3 2.5" />
          )}
        </G>
      ) : null}
      {under ? beltArt : null}
      {show('top') || show('tie') ? (
        <G transform="translate(0,-12)">
          {show('top') ? (
            <>
              <Path d={kind === 'tee' ? TEE : kind === 'crew' ? CREW : SHIRT} fill={top} {...stroke} />
              {o.topStripe
                ? [34, 41, 59, 66].map((x) => <Path key={x} d={`M${x} 32 L${x} 86`} stroke={td} strokeWidth={2.2} />)
                : null}
              {kind === 'shirt' ? (
                <>
                  <Path d="M38 16 L40 29 L50 26 Z" fill={top} {...stroke} />
                  <Path d="M62 16 L60 29 L50 26 Z" fill={top} {...stroke} />
                  {tie ? null : (
                    <>
                      <Path d="M50 26 L50 88" stroke={td} strokeWidth={1.6} />
                      {[38, 50, 62, 74].map((y) => (
                        <Circle key={y} cx={53} cy={y} r={1.7} fill={td} />
                      ))}
                    </>
                  )}
                </>
              ) : (
                <Path d={kind === 'tee' ? 'M37 21 Q50 31 63 21' : 'M37 19 Q50 30 63 19'} stroke={td} strokeWidth={2.4} fill="none" />
              )}
            </>
          ) : null}
          {tie && show('tie') ? (
            <>
              <Path d="M46.5 25 L53.5 25 L52.5 31 L47.5 31 Z" fill={tie} {...stroke} strokeWidth={1.6} />
              <Path d="M47.5 31 L52.5 31 L56 72 L50 79 L44 72 Z" fill={tie} {...stroke} strokeWidth={1.6} />
              {o.tieStripe ? <Path d="M46 42 L54 36 M45.5 52 L55 45 M45 62 L55.5 54 M45 71 L56 63" stroke={detailOn(tie)} strokeWidth={2} /> : null}
            </>
          ) : null}
          {layer && (show('top') || show('layer')) ? (
            <>
              <Path d={leftPanel} fill={lc} {...stroke} />
              <Path d={rightPanel} fill={lc} {...stroke} />
              {blazer ? (
                <>
                  <Path d="M38 16 L34 30 L40 34 L50 60 M62 16 L66 30 L60 34 L50 60" stroke={ld} strokeWidth={1.6} fill="none" />
                  <Circle cx={50} cy={68} r={2} fill={ld} />
                  <Path d="M31 74 L42 74 M58 74 L69 74 M60 42 L68 42" stroke={ld} strokeWidth={1.6} />
                </>
              ) : (
                <>
                  {[58, 68, 78].map((y) => (
                    <Circle key={y} cx={43} cy={y} r={1.8} fill={ld} />
                  ))}
                  <Path d={`M28 ${hemY - 4} L45 ${hemY - 4} M55 ${hemY - 4} L72 ${hemY - 4}`} stroke={ld} strokeWidth={1.4} />
                </>
              )}
            </>
          ) : null}
        </G>
      ) : null}
      {!under ? beltArt : null}
    </Svg>
  );
}
