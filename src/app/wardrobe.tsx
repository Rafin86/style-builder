import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScrollView as SideScroll } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PieceThumb } from '@/components/PieceThumb';
import { Zoomable } from '@/components/Zoomable';
import { TabScreen } from '@/components/TabScreen';
import { Body, Button, Card, Title } from '@/components/ui';
import { WearCheck } from '@/components/WearCheck';
import { captureProblem, choosePhoto, takePhoto } from '@/logic/camera';
import { allPieces, type Piece, type Zone } from '@/logic/pieces';
import { dueForCheck } from '@/logic/styleiq';
import { pieceAdded } from '@/state/feedback';
import { useLane } from '@/state/progress';
import { useStyle } from '@/state/store';
import { font, radius, space, usePalette } from '@/state/theme';

/** Categories, top of the body down. */
const CATEGORIES: { zone: Zone; label: string }[] = [
  { zone: 'top', label: 'Tops' },
  { zone: 'bottom', label: 'Trousers' },
  { zone: 'jacket', label: 'Jackets' },
  { zone: 'shoes', label: 'Shoes' },
  { zone: 'belt', label: 'Belts' },
  { zone: 'tie', label: 'Ties' },
  { zone: 'pocket', label: 'Pocket squares' },
  { zone: 'watch', label: 'Watches and accessories' },
  { zone: 'glasses', label: 'Sunglasses' },
];

const CARD_W = 260;
const TALL = 470;

/**
 * Wardrobe, from the Dec 11 notes: only what he owns. A carousel of categories first, then a
 * carousel of his pieces in the one he taps, big cards, no grids. Each piece has a clean check;
 * a worn piece shows grayed out. Tapping a piece offers Select (build an outfit with it) or Modify.
 */
export default function Wardrobe() {
  const p = usePalette();
  const lane = useLane();
  const owned = useStyle((s) => s.owned);
  const wears = useStyle((s) => s.wears);
  const checkedAt = useStyle((s) => s.checkedAt);
  const replace = useStyle((s) => s.replace);
  const dirty = useStyle((s) => s.dirty);
  const notes = useStyle((s) => s.notes);
  const setClean = useStyle((s) => s.setClean);
  const allClean = useStyle((s) => s.allClean);
  const tagReplace = useStyle((s) => s.tagReplace);
  const setOwned = useStyle((s) => s.setOwned);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const resetPractice = useStyle((s) => s.resetPractice);
  const hallCount = useStyle((s) => s.hallOfFame.length);
  const logged = useStyle((s) => s.wearLog.length);
  const practiceWears = useStyle((s) => s.practiceWears);
  const practiceOutfits = useStyle((s) => s.practiceOutfits);

  const [category, setCategory] = useState<Zone | null>(null);
  const [tall, setTall] = useState(false);
  const [menu, setMenu] = useState<Piece | null>(null);
  const [adding, setAdding] = useState(false);
  const [tools, setTools] = useState(false);
  const [keptLeast, setKeptLeast] = useState<string | null>(null);

  const all = allPieces(lane);
  const mine = all.filter((x) => owned[x.id]);
  const cats = CATEGORIES.filter((c) => mine.some((x) => x.zone === c.zone));
  const open = category && cats.some((c) => c.zone === category) ? category : (cats[0]?.zone ?? null);
  const inCat = mine.filter((x) => x.zone === open);
  const colourOf = (x: Piece) => (owned[x.id]?.startsWith('#') ? owned[x.id] : x.colour);

  const due = mine.filter((x) => !replace[x.id] && dueForCheck(x.id, wears[x.id] ?? 0, checkedAt[x.id] ?? 0));
  const byWear = [...mine].sort((a, b) => (wears[b.id] ?? 0) - (wears[a.id] ?? 0));
  const avg = mine.length ? mine.reduce((n, x) => n + (wears[x.id] ?? 0), 0) / mine.length : 0;
  const least = byWear.length > 3 ? byWear[byWear.length - 1] : undefined;
  const askLeast = least && logged >= 10 && avg >= 3 && (wears[least.id] ?? 0) <= avg / 4 && keptLeast !== least.id && !replace[least.id];
  const dirtyCount = mine.filter((x) => dirty[x.id]).length;

  const card = (x: Piece, width: number) => {
    const worn = Boolean(dirty[x.id]);
    return (
      <Pressable key={x.id} accessibilityRole="button" accessibilityLabel={`${x.name}${worn ? ', worn' : ', clean'}`} onPress={() => setMenu(x)}>
        <View style={[styles.card, { width, backgroundColor: p.surface, borderColor: replace[x.id] ? p.accent : p.surfaceRaised }]}>
          <Zoomable style={{ opacity: worn ? 0.4 : 1 }}>
            <PieceThumb pieceId={x.id} zone={x.zone} colour={colourOf(x)} size={width - space.lg * 2} />
          </Zoomable>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !worn }}
            accessibilityLabel="Clean"
            hitSlop={10}
            onPress={() => {
              setClean(x.id, worn);
              Haptics.selectionAsync().catch(() => {});
            }}
            style={[styles.check, { backgroundColor: worn ? p.surfaceRaised : p.accent, borderColor: p.accent }]}>
            <Text style={{ color: worn ? p.textMuted : p.base, fontWeight: '900', fontSize: 18 }}>✓</Text>
          </Pressable>
          <Text style={{ color: p.text, fontWeight: '800', fontSize: font.md }} numberOfLines={2}>
            {x.name}
          </Text>
          <Text style={{ color: worn ? p.accent : p.textMuted, fontWeight: '600' }}>
            {worn ? 'Worn, not washed yet' : 'Clean'}
            {wears[x.id] ? ` · worn ${wears[x.id]}×` : ''}
          </Text>
          {replace[x.id] && <Text style={{ color: p.accent, fontWeight: '700', fontSize: font.sm }}>Tagged to replace</Text>}
          {notes[x.id] && <Text style={{ color: p.text, fontStyle: 'italic', fontSize: font.sm }}>“{notes[x.id]}”</Text>}
        </View>
      </Pressable>
    );
  };

  return (
    <TabScreen tab="wardrobe">
      <View style={styles.head}>
        <Title>Wardrobe</Title>
        <Text style={{ color: p.textMuted, fontWeight: '600' }}>{mine.length} pieces</Text>
      </View>

      {mine.length === 0 ? (
        <Card>
          <Body>Your wardrobe is what you already own. Add your pieces and they show up here.</Body>
        </Card>
      ) : (
        <>
          {/* Categories first. */}
          <SideScroll horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
            {cats.map((c) => {
              const first = mine.find((x) => x.zone === c.zone)!;
              const n = mine.filter((x) => x.zone === c.zone).length;
              const on = c.zone === open;
              return (
                <Pressable key={c.zone} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setCategory(c.zone)}>
                  <View style={[styles.cat, { backgroundColor: on ? p.surfaceRaised : p.surface, borderColor: on ? p.accent : p.surfaceRaised }]}>
                    <PieceThumb pieceId={first.id} zone={first.zone} colour={colourOf(first)} size={64} />
                    <Text style={{ color: p.text, fontWeight: '700', fontSize: font.sm, textAlign: 'center' }} numberOfLines={2}>
                      {c.label}
                    </Text>
                    <Text style={{ color: p.textMuted, fontSize: 12 }}>{n}</Text>
                  </View>
                </Pressable>
              );
            })}
          </SideScroll>

          <View style={styles.head}>
            <Text style={[styles.label, { color: p.textMuted }]}>{CATEGORIES.find((c) => c.zone === open)?.label.toUpperCase()}</Text>
            <Pressable accessibilityRole="button" onPress={() => setTall((v) => !v)} hitSlop={8}>
              <Text style={{ color: p.accent, fontWeight: '700' }}>{tall ? 'Side by side' : 'One at a time'}</Text>
            </Pressable>
          </View>

          {tall ? (
            <ScrollView nestedScrollEnabled pagingEnabled snapToInterval={TALL} decelerationRate="fast" style={{ height: TALL }} showsVerticalScrollIndicator={false}>
              {inCat.map((x) => (
                <View key={x.id} style={{ height: TALL, alignItems: 'center' }}>
                  {card(x, 320)}
                </View>
              ))}
            </ScrollView>
          ) : (
            <SideScroll horizontal showsHorizontalScrollIndicator={false} snapToInterval={CARD_W + space.md} decelerationRate="fast" contentContainerStyle={{ gap: space.md }}>
              {inCat.map((x) => card(x, CARD_W))}
            </SideScroll>
          )}

          {dirtyCount > 1 && <Button label={`Laundry done: mark all ${dirtyCount} clean`} kind="secondary" onPress={allClean} />}
        </>
      )}

      <Button label="Add a piece you own" kind={mine.length ? 'secondary' : 'primary'} onPress={() => setAdding(true)} />

      {due.map((x) => (
        <WearCheck key={x.id} pieceId={x.id} />
      ))}

      {askLeast && least && (
        <Card>
          <Text style={{ color: p.text, fontWeight: '800' }}>You hardly wear your {least.name.toLowerCase()}</Text>
          <Body muted>Worn {wears[least.id] ?? 0} times. Do you still have it, or is it time to replace it?</Body>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <View style={{ flex: 1 }}>
              <Button label="Keep it" kind="secondary" onPress={() => setKeptLeast(least.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Replace" kind="secondary" onPress={() => tagReplace(least.id, 'replace')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Gone" kind="secondary" onPress={() => unsetOwned(least.id)} />
            </View>
          </View>
        </Card>
      )}

      <Button label={hallCount ? `Hall of Fame (${hallCount})` : 'Hall of Fame'} kind="secondary" onPress={() => router.push('/hall-of-fame')} />

      <Pressable accessibilityRole="button" onPress={() => setTools((v) => !v)} hitSlop={8}>
        <Text style={[styles.label, { color: p.textMuted, marginTop: space.sm }]}>PRACTICE TOOLS {tools ? '▲' : '▼'}</Text>
      </Pressable>
      {tools && (
        <>
          <Body muted>Try the later features without weeks of wear.</Body>
          <Button label="Add 10 wears to everything you own" kind="secondary" onPress={() => practiceWears(10)} />
          <Button label="Log 5 practice outfits" kind="secondary" onPress={() => practiceOutfits(5)} />
          <Button label="Scan your closet again" kind="secondary" onPress={() => router.push('/closet')} />
          <Button
            label="Start the practice over"
            kind="secondary"
            onPress={() => {
              resetPractice();
              router.replace('/onboarding');
            }}
          />
        </>
      )}

      <PieceMenu piece={menu} onClose={() => setMenu(null)} />

      <Modal visible={adding} animationType="slide" onRequestClose={() => setAdding(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: p.base }}>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.sm }}>
            <Title>Add a piece you own</Title>
            <Body muted>Tap everything you already have. Tap again to take it off.</Body>
            {all.map((x) => {
              const have = Boolean(owned[x.id]);
              return (
                <Pressable
                  key={x.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: have }}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    if (have) unsetOwned(x.id);
                    else {
                      setOwned(x.id, x.colour, false);
                      pieceAdded();
                    }
                  }}>
                  <View style={[styles.row, { backgroundColor: p.surface, borderColor: have ? p.accent : p.surfaceRaised }]}>
                    <PieceThumb pieceId={x.id} zone={x.zone} colour={x.colour} size={44} />
                    <Text style={{ color: p.text, flex: 1, fontWeight: '600' }}>{x.name}</Text>
                    <Text style={{ color: have ? p.accent : p.textMuted, fontWeight: '800', fontSize: font.lg }}>{have ? '✓' : '+'}</Text>
                  </View>
                </Pressable>
              );
            })}
            <Button label="Done" onPress={() => setAdding(false)} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </TabScreen>
  );
}

/** Tapping a piece: Select puts it into a new outfit; Modify deletes it, adds a note, or updates its photo. */
function PieceMenu({ piece, onClose }: { piece: Piece | null; onClose: () => void }) {
  const p = usePalette();
  const notes = useStyle((s) => s.notes);
  const setNote = useStyle((s) => s.setNote);
  const unsetOwned = useStyle((s) => s.unsetOwned);
  const setItemPhoto = useStyle((s) => s.setItemPhoto);
  const [modify, setModify] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setModify(false);
    setDraft(null);
    setConfirmDelete(false);
    setProblem(null);
    onClose();
  };
  const photo = async (camera: boolean) => {
    if (!piece) return;
    const c = camera ? await takePhoto() : await choosePhoto();
    if (c.ok) {
      setItemPhoto(piece.id, c.uri);
      setProblem(null);
    } else setProblem(captureProblem(c));
  };

  return (
    <Modal visible={piece !== null} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close}>
        <Pressable style={[styles.sheet, { backgroundColor: p.surface }]} onPress={() => {}}>
          {piece && (
            <>
              <Text style={{ color: p.text, fontWeight: '800', fontSize: font.lg }}>{piece.name}</Text>
              {!modify ? (
                <View style={styles.pair}>
                  <View style={{ flex: 1 }}>
                    <Button
                      label="Select"
                      onPress={() => {
                        const id = piece.id;
                        close();
                        router.push({ pathname: '/build', params: { start: id } });
                      }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button label="Modify" kind="secondary" onPress={() => setModify(true)} />
                  </View>
                </View>
              ) : (
                <>
                  <Text style={[styles.label, { color: p.textMuted }]}>NOTE</Text>
                  <TextInput
                    value={draft ?? notes[piece.id] ?? ''}
                    onChangeText={setDraft}
                    placeholder="For example: needs tailoring"
                    placeholderTextColor={p.textMuted}
                    style={[styles.input, { color: p.text, borderColor: p.surfaceRaised }]}
                  />
                  {draft !== null && (
                    <Button
                      label="Save note"
                      onPress={() => {
                        setNote(piece.id, draft);
                        setDraft(null);
                      }}
                    />
                  )}
                  <Text style={[styles.label, { color: p.textMuted }]}>PHOTO</Text>
                  <Body muted>If it looks different now, update its photo.</Body>
                  <View style={styles.pair}>
                    <View style={{ flex: 1 }}>
                      <Button label="Take a photo" kind="secondary" onPress={() => photo(true)} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Button label="Choose one" kind="secondary" onPress={() => photo(false)} />
                    </View>
                  </View>
                  {problem && <Body muted>{problem}</Body>}
                  <Button
                    label="See fit notes and replacing"
                    kind="secondary"
                    onPress={() => {
                      const id = piece.id;
                      close();
                      router.push({ pathname: '/piece/[id]', params: { id } });
                    }}
                  />
                  <Button
                    label={confirmDelete ? 'Tap again to delete it' : 'Delete from wardrobe'}
                    kind="secondary"
                    onPress={() => {
                      if (!confirmDelete) return setConfirmDelete(true);
                      unsetOwned(piece.id);
                      close();
                    }}
                  />
                </>
              )}
              <Button label="Close" kind="secondary" onPress={close} />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  cat: { width: 104, alignItems: 'center', gap: 4, padding: space.sm, borderRadius: radius.md, borderWidth: 1.5 },
  card: { padding: space.lg, gap: space.xs, borderRadius: radius.lg, borderWidth: 1.5 },
  check: { position: 'absolute', top: space.lg + 8, right: space.lg + 8, width: 36, height: 36, borderRadius: 18, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1.5 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { padding: space.lg, gap: space.sm, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: space.xxl },
  pair: { flexDirection: 'row', gap: space.md },
  input: { borderWidth: 1.5, borderRadius: radius.md, padding: space.md, fontSize: font.md },
});
