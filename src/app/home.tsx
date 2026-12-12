import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/Backdrop';
import { BottomNav, useTabSwipe } from '@/components/BottomNav';
import { FigureStage } from '@/components/FigureStage';
import { LevelCelebration } from '@/components/LevelCelebration';
import { Roller, type RollerItem } from '@/components/Roller';
import { StyleBar } from '@/components/StyleBar';
import { usePinchZoom } from '@/components/Zoomable';
import { MOVE_CAPTION } from '@/logic/catalog';
import { LEVEL_CELEBRATIONS, type Level } from '@/logic/celebrations';
import { LEVEL_FIGURES } from '@/logic/figures';
import { itemById } from '@/logic/logic';
import { LANE_NAMES, levelCount, pieceById, piecesThrough, statusesFor } from '@/logic/pieces';
import { useBackdropStill } from '@/state/backdrop';
import { useLane, useReachedLevel } from '@/state/progress';
import { pieceAdded } from '@/state/feedback';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

const LEVELS: Level[] = [1, 2, 3, 4];

/** Used for the glow on the figure before his palette is read (the grey accent is too faint on the figures). */
const MONO_HIGHLIGHT = '#E8B04A';

/**
 * The Figure screen: his cutout fills the top of the screen as the background layer, with the
 * level and piece count over it, and the piece roller floating over the bottom. Turning the
 * roller lights up that piece on the figure; tapping the centre card opens it.
 */
export default function FigureScreen() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const still = useBackdropStill();
  const owned = useStyle((s) => s.owned);
  const revealed = useStyle((s) => s.revealed);
  const levelTwo = useStyle((s) => s.levelTwo);
  const celebrated = useStyle((s) => s.celebrated);
  const markCelebrated = useStyle((s) => s.markCelebrated);
  const pendingWin = useStyle((s) => s.pendingWin);
  const clearWin = useStyle((s) => s.clearWin);
  const lane = useLane();
  const reached = useReachedLevel();
  const swipe = useTabSwipe('figure');
  // Pinch the figure to look closer; swipe sideways for the next tab.
  const zoom = usePinchZoom();
  const figureGestures = useSimultaneousGestures(swipe, zoom.gesture);

  const [level, setLevel] = useState<Level>(reached);
  // Follow him up when he reaches a new level.
  const [seenReached, setSeenReached] = useState<Level>(reached);
  if (seenReached !== reached) {
    setSeenReached(reached);
    setLevel(reached);
  }

  const pieces = useMemo(() => piecesThrough(level, lane), [level, lane]);
  const statuses = useMemo(() => statusesFor(pieces, owned, reached), [pieces, owned, reached]);
  // Start on the next piece, or on the level's own first piece when there is none.
  const startAt = Math.max(0, statuses.indexOf('next') >= 0 ? statuses.indexOf('next') : pieces.findIndex((x) => x.level === level));
  // A piece he just bought: the roller lands on it.
  const [landOn, setLandOn] = useState<{ id: string; n: number } | null>(null);
  const landIndex = landOn ? pieces.findIndex((x) => x.id === landOn.id) : -1;
  const [focus, setFocus] = useState(startAt);
  const [focusLevel, setFocusLevel] = useState<Level>(level);
  if (focusLevel !== level) {
    setFocusLevel(level);
    setFocus(startAt);
  }

  const count = levelCount(level, lane, owned);
  const items: RollerItem[] = pieces.map((x, i) => ({ id: x.id, name: x.name, zone: x.zone, colour: x.colour, status: statuses[i] }));
  const focused = pieces[Math.min(focus, pieces.length - 1)];

  const [stage, setStage] = useState({ w: 0, h: 0 });
  const headerH = 130;
  const rollerH = stage.h * 0.3;
  const figTop = insets.top + headerH;
  const figH = Math.max(0, stage.h - rollerH + 28 - figTop);

  // Levels three and four play their celebration here, the first time everything through them is owned.
  const [celebrating, setCelebrating] = useState<Level | null>(null);
  useFocusEffect(
    useCallback(() => {
      for (const l of [3, 4] as Level[]) {
        if (!celebrated.includes(l) && levelTwo.templateId && piecesThrough(l, lane).every((x) => owned[x.id])) {
          setCelebrating(l);
          return;
        }
      }
    }, [celebrated, levelTwo.templateId, lane, owned]),
  );

  // A piece he just bought: a short line about it.
  const [caption, setCaption] = useState<string | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (!pendingWin) return;
      const item = itemById(pendingWin.itemId);
      const piece = pieceById(pendingWin.itemId);
      clearWin();
      if (!item && !piece) return;
      // The chord and buzz, and the roller lands on the new piece.
      pieceAdded();
      const id = item?.id ?? piece!.id;
      setLandOn((l) => ({ id, n: (l?.n ?? 0) + 1 }));
      const at = pieces.findIndex((x) => x.id === id);
      if (at >= 0) setFocus(at);
      else if (piece) setLevel(piece.level);
      setCaption(item ? `${item.name}: ${MOVE_CAPTION[item.move]}` : `${piece!.name} is in your wardrobe.`);
      const t = setTimeout(() => setCaption(null), 2600);
      return () => clearTimeout(t);
    }, [pendingWin, clearWin, pieces]),
  );

  const step = (dir: -1 | 1) => {
    const next = LEVELS[LEVELS.indexOf(level) + dir];
    if (!next) return;
    Haptics.selectionAsync().catch(() => {});
    setLevel(next);
  };

  const levelOneDone = piecesThrough(1, lane).every((x) => owned[x.id]);
  const action =
    !levelTwo.unlocked && levelOneDone
      ? { label: 'Level up', go: () => router.push('/levelup') }
      : levelTwo.unlocked && !levelTwo.templateId
        ? { label: 'Pick your style', go: () => router.push('/levelup') }
        : null;

  return (
    <View style={{ flex: 1, backgroundColor: p.base }}>
      <Backdrop source={still} />
      <View style={{ flex: 1 }} onLayout={(e) => setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {stage.h > 0 && (
          <>
            <Animated.View onLayout={zoom.onLayout} style={[{ position: 'absolute', top: figTop, left: 0 }, zoom.style]}>
              <FigureStage
                source={LEVEL_FIGURES[level]}
                figureKey={`level-${level}`}
                width={stage.w}
                height={figH}
                zone={focused?.zone ?? null}
                highlight={revealed ? p.accent : MONO_HIGHLIGHT}
              />
            </Animated.View>

            {/* Over the figure: swipe sideways for the next tab, or pinch to look closer. */}
            <GestureDetector gesture={figureGestures}>
              <View style={{ position: 'absolute', top: figTop, left: 0, width: stage.w, height: Math.max(0, stage.h - rollerH - figTop) }} />
            </GestureDetector>

            <View style={[styles.header, { top: insets.top + space.sm }]}>
              <StyleBar />
              <View style={styles.titleRow}>
                <Arrow dir="‹" disabled={level === 1} onPress={() => step(-1)} label="Previous level" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: p.text }]} numberOfLines={1} adjustsFontSizeToFit>
                    Level {level} · {LEVEL_CELEBRATIONS[level].name}
                    <Text style={{ color: p.textMuted, fontWeight: '600' }}>
                      {' '}
                      — {count.owned} of {count.total} pieces
                    </Text>
                  </Text>
                </View>
                <Arrow dir="›" disabled={level === 4} onPress={() => step(1)} label="Next level" />
              </View>
              <View style={[styles.track, { backgroundColor: p.surfaceRaised }]}>
                <View style={[styles.fill, { backgroundColor: p.accent, width: `${count.total ? (count.owned / count.total) * 100 : 0}%` }]} />
              </View>
              <View style={styles.subRow}>
                <Text style={{ color: p.textMuted, fontSize: font.sm }}>
                  {level > reached ? `Opens after level ${level - 1}` : level === 4 ? LANE_NAMES[lane] : level < reached ? 'Done' : 'You are here'}
                </Text>
                {action && level === reached && (
                  <Pressable accessibilityRole="button" onPress={action.go} style={[styles.pill, { backgroundColor: p.accent }]}>
                    <Text style={{ color: p.base, fontWeight: '700', fontSize: font.sm }}>{action.label}</Text>
                  </Pressable>
                )}
              </View>
              {caption && (
                <View style={[styles.caption, { backgroundColor: p.surfaceRaised, borderColor: p.accent }]}>
                  <Text style={{ color: p.text }}>{caption}</Text>
                </View>
              )}
            </View>

            <View style={{ position: 'absolute', left: 0, bottom: 0 }}>
              <Roller
                key={`roller-${level}-${lane}-${landOn?.n ?? 0}`}
                items={items}
                initialIndex={landIndex >= 0 ? landIndex : startAt}
                width={stage.w}
                height={rollerH}
                onFocus={setFocus}
                onOpen={(i) => router.push({ pathname: '/piece/[id]', params: { id: pieces[i].id } })}
              />
            </View>
          </>
        )}
      </View>
      <BottomNav active="figure" />
      <LevelCelebration
        level={celebrating}
        onDone={() => {
          if (celebrating) markCelebrated(celebrating);
          setCelebrating(null);
        }}
      />
    </View>
  );
}

function Arrow({ dir, disabled, onPress, label }: { dir: string; disabled: boolean; onPress: () => void; label: string }) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} hitSlop={10} style={[styles.arrow, { opacity: disabled ? 0.25 : 1 }]}>
      <Text style={{ color: p.text, fontSize: 30, lineHeight: 32 }}>{dir}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', left: space.md, right: space.md, gap: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  title: { fontSize: font.lg, fontWeight: '800', textAlign: 'center' },
  arrow: { width: 32, height: 36, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginHorizontal: 36 },
  fill: { height: 6, borderRadius: 3 },
  subRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.md, minHeight: 28 },
  pill: { borderRadius: radius.lg, paddingHorizontal: 14, paddingVertical: 5 },
  caption: { alignSelf: 'center', borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm },
});
