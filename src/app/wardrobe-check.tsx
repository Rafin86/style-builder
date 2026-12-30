import { File } from 'expo-file-system';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, TextInput, View, type GestureResponderEvent } from 'react-native';

import { FitDrawing } from '@/components/FitDrawing';
import { PIECE_IMAGE, photoBg } from '@/components/images';
import { go } from '@/components/Iris';
import { Tap } from '@/components/Tap';
import { Button, Screen } from '@/components/ui';
import { choosePhoto, takePhoto } from '@/logic/camera';
import { LEVEL_ONE } from '@/logic/catalog';
import { FIT_LESSONS, FIT_VIDEOS, fitSuggestion, gapOrder, gapReason } from '@/logic/fit';
import { decodeDc, sampleAt, type DcImage } from '@/logic/jpegDc';
import { colourFit, WARDROBE_NEUTRALS, type ColourFit, type Verdict } from '@/logic/logic';
import { hex } from '@/logic/season';
import { samplePalette, useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';

/**
 * The wardrobe check (Daniel, Dec 30): a Level One step that needs nothing bought. The app names each Level One
 * piece, he photographs the one he owns (or says he doesn't have one), the app reads its colour against his palette,
 * and he makes the call: Keep, Alter (a tailor note, still counts) or Replace (back on the shopping list).
 */
const FIT_LINE: Record<ColourFit['kind'], (match?: string) => string> = {
  leather: () => 'Shoes and belts aren\u2019t judged by your palette. Plain, clean leather or white sneakers go with all of it.',
  palette: () => 'In your palette.',
  neutral: (m) => `${m}, a classic neutral that works with your palette.`,
  near: () => 'Close to your palette, so it can still work.',
  avoid: () => 'This colour is on your list to avoid, so Replace may be the better call. It\u2019s your decision.',
  outside: () => 'Outside your palette. Replace may be the better call, but it\u2019s your decision.',
};

const CALLS: { v: Verdict; label: string; line: string }[] = [
  { v: 'keep', label: 'Keep', line: 'It fits well and looks sharp.' },
  { v: 'alter', label: 'Alter', line: 'A good piece that needs a tailor. It still counts toward your wardrobe.' },
  { v: 'replace', label: 'Replace', line: 'Worn out, the wrong fit or the wrong colour. It goes on your shopping list.' },
];

function PieceStep({ index, onNext, onBack }: { index: number; onNext: () => void; onBack: () => void }) {
  const t = useTheme();
  const piece = LEVEL_ONE[index];
  const owned = useStore((s) => s.owned[piece.id]);
  const call = useStore((s) => s.fitCheck[piece.id]);
  const colour = useStore((s) => s.pieceColours[piece.id]);
  const palette = useStore((s) => s.palette) ?? samplePalette;
  const own = useStore((s) => s.own);
  const disown = useStore((s) => s.disown);
  const judge = useStore((s) => s.judge);
  const set = useStore((s) => s.set);
  const pieceColours = useStore((s) => s.pieceColours);
  const [img, setImg] = useState<DcImage | null>(null);
  const [reading, setReading] = useState(false);
  const [w, setW] = useState(0);
  const [note, setNote] = useState(call?.note ?? '');
  const lesson = FIT_LESSONS[piece.id];
  const [answers, setAnswers] = useState<(boolean | undefined)[]>([]);
  const answered = !!lesson && lesson.checks.every((_, i) => answers[i] !== undefined);
  const suggestion = lesson && answered ? fitSuggestion(lesson, answers) : null;
  const video = FIT_VIDEOS[piece.id];
  const photo = owned && owned !== 'yes' ? owned : null;

  const setColour = (h: string) => set({ pieceColours: { ...pieceColours, [piece.id]: h } });

  // Read the photo on the phone itself, then take the middle of it as a first guess at the piece's colour.
  useEffect(() => {
    let live = true;
    if (!photo) return;
    (async () => {
      setReading(true);
      try {
        const out = decodeDc(await new File(photo).bytes());
        if (!live) return;
        setImg(out);
        if (!useStore.getState().pieceColours[piece.id]) setColour(hex(sampleAt(out, 0.5, 0.5, 0.06)));
      } catch {
        // Not a photo it can read: he picks the colour from the swatches instead.
      } finally {
        if (live) setReading(false);
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo]);

  const tapPhoto = (e: GestureResponderEvent) => {
    if (!img || !w) return;
    const h = w * (img.shownHeight / img.shownWidth);
    setColour(hex(sampleAt(img, e.nativeEvent.locationX / w, e.nativeEvent.locationY / h, 0.03)));
  };
  const addPhoto = async (camera: boolean) => {
    const uri = await (camera ? takePhoto() : choosePhoto());
    if (!uri) return;
    set({ pieceColours: Object.fromEntries(Object.entries(pieceColours).filter(([k]) => k !== piece.id)) });
    own(piece.id, uri);
  };
  const fit = colour ? colourFit(colour, palette, piece.category) : piece.category === 'shoes' || piece.category === 'extra' ? colourFit('#000000', palette, piece.category) : null;
  const swatches = [...palette.colours, ...WARDROBE_NEUTRALS.map((n) => n.hex)];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 14 }}>
      <Text style={{ color: t.mute, fontSize: 13, fontWeight: '700' }}>
        Piece {index + 1} of {LEVEL_ONE.length}
      </Text>
      <Text style={{ fontFamily: SERIF, fontSize: 30, color: t.ink, lineHeight: 34 }}>{piece.name}</Text>
      <Text style={{ color: t.mute, fontSize: 15, lineHeight: 21 }}>{piece.why}</Text>

      {photo ? (
        <Pressable onPress={tapPhoto} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityLabel="Tap the piece to read its colour">
          <Image
            source={{ uri: photo }}
            style={{ width: '100%', aspectRatio: img ? img.shownWidth / img.shownHeight : 3 / 4, borderRadius: 3, backgroundColor: t.surface }}
            resizeMode="contain"
          />
          {reading ? <ActivityIndicator style={{ position: 'absolute', top: 12, right: 12 }} color={t.ink} /> : null}
        </Pressable>
      ) : (
        <View style={{ gap: 10 }}>
          <View style={{ width: '62%', aspectRatio: 1, alignSelf: 'center', backgroundColor: photoBg(piece.id), borderRadius: 3, overflow: 'hidden' }}>
            <Image source={PIECE_IMAGE[piece.id]} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
          </View>
          <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>
            {owned === 'yes' ? 'You marked this as owned. Add a photo so the app can check its colour.' : 'Example image. Photograph yours if you have one.'}
          </Text>
          <Text style={{ color: t.mute, fontSize: 13, textAlign: 'center' }}>Lay it flat or hang it against a plain wall, in daylight.</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button style={{ flex: 1 }} title="Take a photo" onPress={() => addPhoto(true)} />
            <Button style={{ flex: 1 }} outline title="Choose a photo" onPress={() => addPhoto(false)} />
          </View>
          {!owned ? (
            <Text
              onPress={() => {
                disown(piece.id);
                onNext();
              }}
              style={{ color: t.ink, fontSize: 15, textAlign: 'center', textDecorationLine: 'underline', paddingVertical: 6 }}
            >
              {"I don't have one"}
            </Text>
          ) : null}
        </View>
      )}

      {owned ? (
        <>
          {piece.category !== 'shoes' && piece.category !== 'extra' ? (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colour ?? t.surface, borderWidth: 1, borderColor: t.line }} />
                <Text style={{ flex: 1, color: t.ink, fontSize: 15, lineHeight: 21 }}>{fit ? FIT_LINE[fit.kind](fit.match) : 'Pick its colour below.'}</Text>
              </View>
              <Text style={{ color: t.mute, fontSize: 13 }}>
                {photo ? 'Not the right colour? Tap the piece in the photo, or pick the closest swatch.' : 'Pick the closest swatch.'}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {swatches.map((h) => (
                  <Tap
                    key={h}
                    onPress={() => setColour(h)}
                    accessibilityLabel={`Colour ${h}`}
                    style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: h, borderWidth: colour === h ? 3 : 1, borderColor: colour === h ? t.a1 : t.line }}
                  />
                ))}
              </View>
            </View>
          ) : fit ? (
            <Text style={{ color: t.ink, fontSize: 15, lineHeight: 21 }}>{FIT_LINE[fit.kind]()}</Text>
          ) : null}

          {lesson ? (
            <View style={{ gap: 10, marginTop: 4 }}>
              <Text style={{ color: t.ink, fontSize: 16, fontWeight: '700' }}>How it should fit</Text>
              <Text style={{ color: t.ink, fontSize: 15, lineHeight: 22 }}>{lesson.rule}</Text>
              <FitDrawing category={piece.category} />
              {video ? (
                <Text onPress={() => void Linking.openURL(video.url)} style={{ color: t.a1, fontSize: 15, fontWeight: '600' }}>
                  {`Watch: how to check the fit (${video.minutes} min) \u203a`}
                </Text>
              ) : null}
              <Text style={{ color: t.mute, fontSize: 13 }}>Put it on in front of a mirror and answer each one.</Text>
              {lesson.checks.map((c, i) => (
                <View key={c.q} style={{ gap: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: t.line }}>
                  <Text style={{ color: t.ink, fontSize: 15, lineHeight: 21 }}>{c.q}</Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    {[true, false].map((yes) => (
                      <Tap
                        key={String(yes)}
                        onPress={() => setAnswers((a) => { const n = [...a]; n[i] = yes; return n; })}
                        accessibilityLabel={yes ? 'Yes' : 'No'}
                        style={{ paddingVertical: 8, paddingHorizontal: 22, borderRadius: 3, borderWidth: 1, borderColor: answers[i] === yes ? t.a1 : t.line, backgroundColor: answers[i] === yes ? t.a1 : 'transparent' }}
                      >
                        <Text style={{ color: answers[i] === yes ? t.a1ink : t.ink, fontSize: 14, fontWeight: '700' }}>{yes ? 'Yes' : 'No'}</Text>
                      </Tap>
                    ))}
                  </View>
                  {answers[i] === false ? (
                    <Text style={{ color: t.mute, fontSize: 13 }}>{c.fail.fix === 'alter' ? `A tailor can fix this: ${c.fail.note.toLowerCase()}.` : c.fail.why}</Text>
                  ) : null}
                </View>
              ))}
              {suggestion ? (
                <View style={{ backgroundColor: t.surface, borderRadius: 3, padding: 12, gap: 8 }}>
                  <Text style={{ color: t.ink, fontSize: 15, lineHeight: 21 }}>
                    {suggestion.verdict === 'keep'
                      ? 'Your answers point to Keep. It fits.'
                      : suggestion.verdict === 'alter'
                        ? `Your answers point to Alter: ${suggestion.note}.`
                        : `Your answers point to Replace. ${suggestion.why}`}
                  </Text>
                  <Button
                    outline
                    title={`Mark it ${suggestion.verdict === 'keep' ? 'Keep' : suggestion.verdict === 'alter' ? 'Alter' : 'Replace'}`}
                    onPress={() => {
                      if (suggestion.note) setNote(suggestion.note);
                      judge(piece.id, suggestion.verdict, suggestion.note);
                    }}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={{ gap: 8, marginTop: 4 }}>
            <Text style={{ color: t.ink, fontSize: 16, fontWeight: '700' }}>Your call</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {CALLS.map((c) => (
                <Tap
                  key={c.v}
                  onPress={() => judge(piece.id, c.v, note)}
                  accessibilityLabel={c.label}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 3,
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: call?.verdict === c.v ? t.a1 : t.line,
                    backgroundColor: call?.verdict === c.v ? t.a1 : 'transparent',
                  }}
                >
                  <Text style={{ color: call?.verdict === c.v ? t.a1ink : t.ink, fontSize: 15, fontWeight: '700' }}>{c.label}</Text>
                </Tap>
              ))}
            </View>
            {call ? <Text style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>{CALLS.find((c) => c.v === call.verdict)?.line}</Text> : null}
            {call?.verdict === 'alter' ? (
              <TextInput
                value={note}
                onChangeText={setNote}
                onEndEditing={() => judge(piece.id, 'alter', note)}
                placeholder="What needs changing, like hem the trousers"
                placeholderTextColor={t.mute}
                style={{ borderBottomWidth: 1, borderBottomColor: t.line, color: t.ink, paddingVertical: 8, fontSize: 16 }}
              />
            ) : null}
          </View>
          <Text
            onPress={() => {
              disown(piece.id);
            }}
            style={{ color: t.mute, fontSize: 13, textDecorationLine: 'underline' }}
          >
            {"I don't have this after all"}
          </Text>
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
        <Button style={{ flex: 1 }} outline title={index === 0 ? 'Exit' : 'Back'} onPress={onBack} />
        <Button
          style={{ flex: 1 }}
          title={index + 1 === LEVEL_ONE.length ? 'See my results' : 'Next piece'}
          disabled={!!owned && !call}
          onPress={() => {
            if (call?.verdict === 'alter') judge(piece.id, 'alter', note);
            onNext();
          }}
        />
      </View>
    </ScrollView>
  );
}

function Results({ onRedo }: { onRedo: () => void }) {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const fitCheck = useStore((s) => s.fitCheck);
  const keep = LEVEL_ONE.filter((p) => owned[p.id] && fitCheck[p.id]?.verdict === 'keep');
  const alter = LEVEL_ONE.filter((p) => owned[p.id] && fitCheck[p.id]?.verdict === 'alter');
  const replace = LEVEL_ONE.filter((p) => owned[p.id] && fitCheck[p.id]?.verdict === 'replace');
  const missing = LEVEL_ONE.filter((p) => !owned[p.id]);
  // Buy in this order (Daniel, Dec 30): what finishes one outfit, then what goes with the most, then the season.
  const order = gapOrder([...replace, ...missing], [...keep, ...alter], new Date().getMonth());
  const shopping = order.map((id) => LEVEL_ONE.find((p) => p.id === id)!);
  const counts = keep.length + alter.length;
  const row = (label: string, line: string, k: string) => (
    <View key={k} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.line, gap: 2 }}>
      <Text style={{ color: t.ink, fontSize: 15, fontWeight: '600' }}>{label}</Text>
      {line ? <Text style={{ color: t.mute, fontSize: 14 }}>{line}</Text> : null}
    </View>
  );
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 14 }}>
      <Text style={{ fontFamily: SERIF, fontSize: 30, color: t.ink, lineHeight: 34 }}>Your wardrobe check</Text>
      <Text style={{ color: t.ink, fontSize: 16, lineHeight: 23 }}>
        {counts === LEVEL_ONE.length
          ? 'All nine Level One pieces count. Your foundation is complete.'
          : `${counts} of ${LEVEL_ONE.length} Level One pieces count toward your wardrobe.`}
      </Text>
      {alter.length ? (
        <View>
          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '700', marginBottom: 4 }}>Tailor list</Text>
          {alter.map((p) => row(p.name, fitCheck[p.id]?.note ?? 'No note yet', p.id))}
        </View>
      ) : null}
      {replace.length || missing.length ? (
        <View>
          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '700', marginBottom: 4 }}>Shopping list</Text>
          <Text style={{ color: t.mute, fontSize: 13, marginBottom: 4 }}>In the order to buy them: first what finishes an outfit, in season, then what goes with the most.</Text>
          {shopping.map((p, i) => row(`${i + 1}. ${p.name}`, `${replace.includes(p) ? 'To replace' : 'Still to get'} · ${gapReason(p.id, p.category, [...keep, ...alter], new Date().getMonth())}`, p.id))}
        </View>
      ) : null}
      {keep.length ? (
        <View>
          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '700', marginBottom: 4 }}>Keeping</Text>
          <Text style={{ color: t.mute, fontSize: 14, lineHeight: 20 }}>{keep.map((p) => p.name).join(', ')}</Text>
        </View>
      ) : null}
      {replace.length || missing.length ? <Button title="See recommendations" onPress={() => go.navigate('/shop')} /> : null}
      <Button outline title="Check again" onPress={onRedo} />
      <Button outline title="Done" onPress={() => go.back()} />
    </ScrollView>
  );
}

export default function WardrobeCheck() {
  const t = useTheme();
  const owned = useStore((s) => s.owned);
  const fitCheck = useStore((s) => s.fitCheck);
  // Back to the results if he's checked every piece before; otherwise start at the first piece he hasn't settled.
  const settled = (i: number) => !owned[LEVEL_ONE[i].id] ? false : !!fitCheck[LEVEL_ONE[i].id];
  const allDone = LEVEL_ONE.every((p, i) => settled(i));
  const [index, setIndex] = useState(() => (allDone ? LEVEL_ONE.length : Math.max(0, LEVEL_ONE.findIndex((p, i) => !settled(i)))));
  return (
    <Screen>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 }}>
        <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
          ‹ Back
        </Text>
      </View>
      {index >= LEVEL_ONE.length ? (
        <Results onRedo={() => setIndex(0)} />
      ) : (
        <PieceStep key={index} index={index} onNext={() => setIndex((i) => i + 1)} onBack={() => (index === 0 ? go.back() : setIndex((i) => i - 1))} />
      )}
    </Screen>
  );
}
