import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { Flame, Pop } from '@/components/Juice';
import { GradientBar, Label, Screen } from '@/components/ui';
import { Padlock } from '@/components/Padlock';
import { LEVEL_ONE } from '@/logic/catalog';
import { ANSWER_IQ, dayKey, FREEZE_EVERY, iqTitle, lessonLevel, LEVELS, liveStreak, MAX_FREEZES, wardrobeLevel, XP_FOR } from '@/logic/game';
import { keptOwned, levelWardrobes } from '@/logic/logic';
import { CURRICULUM, LEVEL_NAME } from '@/logic/lessons';
import { Tap } from '@/components/Tap';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { go } from '@/components/Iris';

/** The flame that marks where he is on the path. */
const MARK_SIZE = 46;

/** The four levels as a path, from Foundation at the top to Signature, with a flame flickering at his level. */
export default function Path() {
  const t = useTheme();
  const xp = useStore((s) => s.xp);
  const streak = useStore((s) => s.streak);
  const allOwned = useStore((s) => s.owned);
  const fitCheck = useStore((s) => s.fitCheck);
  // A piece marked Replace doesn't count until he replaces it (Daniel, Dec 30).
  const owned = keptOwned(allOwned, fitCheck);
  const lessonStep = useStore((s) => s.lessonStep);
  const [info, setInfo] = useState(false);
  // Two tracks (Daniel, Dec 19): lessons open on Style IQ alone; the wardrobe levels come from owning the pieces.
  const lv = wardrobeLevel(levelWardrobes(owned));
  const ll = lessonLevel(xp);
  const have = LEVEL_ONE.filter((p) => owned[p.id]).length;
  const live = liveStreak(streak, dayKey(new Date()));
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, gap: 18 }}>
        <Text onPress={() => go.back()} style={{ color: t.mute, fontSize: 14 }}>
          ‹ Back
        </Text>
        <Text style={{ fontFamily: SERIF, fontSize: 28, color: t.ink }}>Your path</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            [`${xp}`, 'Style IQ'],
            [`${live}`, 'day streak'],
            [`${streak.best}`, 'best streak'],
          ].map(([n, l]) => (
            <Tap
              key={l}
              onPress={l === 'Style IQ' ? () => setInfo(true) : undefined}
              disabled={l !== 'Style IQ'}
              haptic={l === 'Style IQ'}
              accessibilityLabel={l === 'Style IQ' ? 'Style IQ: how it works' : l}
              style={{ flex: 1, backgroundColor: t.surface, borderRadius: 3, padding: 12, alignItems: 'center' }}>
              <Text style={{ fontFamily: SERIF, fontSize: 22, color: t.ink }}>{n}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: t.mute }}>{l}</Text>
                {l === 'Style IQ' ? <Text style={{ fontSize: 10, color: t.mute }}>ⓘ</Text> : null}
              </View>
            </Tap>
          ))}
        </View>
        <Text style={{ color: t.mute, fontSize: 13, lineHeight: 19, marginTop: -6 }}>
          {(streak.freezes ?? 0) > 0
            ? `You hold ${streak.freezes} streak freeze${streak.freezes === 1 ? '' : 's'}. Each one covers a missed day.`
            : `Every ${FREEZE_EVERY} days in a row earns a streak freeze, which covers a missed day. You can hold ${MAX_FREEZES}.`}
        </Text>
        <View style={{ backgroundColor: t.surface, borderRadius: 3, padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 1, color: t.ink }}>YOUR LESSONS</Text>
            <Text style={{ fontSize: 12, color: t.a1, fontWeight: '700' }}>{iqTitle(xp)}</Text>
          </View>
          <Text style={{ color: t.mute, fontSize: 12, lineHeight: 17 }}>{'Style IQ opens each level\u2019s lessons. You don\u2019t need to own the clothes to learn.'}</Text>
          {LEVELS.map((L, i) => {
            const open = i <= ll;
            const nextUp = i === ll + 1;
            return (
              <View key={L.id} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {open ? <Text style={{ color: t.a1, fontSize: 13, fontWeight: '800' }}>{'\u2713'}</Text> : <Padlock colour={t.mute} size={11} />}
                    <Text style={{ fontSize: 14, color: open ? t.ink : t.mute }}>{`${L.name} lessons`}</Text>
                  </View>
                  <Text style={{ fontSize: 12, color: open ? t.a1 : t.mute }}>{open ? 'Open' : `Style IQ ${L.xp.toLocaleString()}`}</Text>
                </View>
                {nextUp ? <GradientBar height={6} progress={Math.min(1, xp / L.xp)} track /> : null}
              </View>
            );
          })}
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 1, color: t.ink }}>YOUR WARDROBE</Text>
          <Text style={{ color: t.mute, fontSize: 12, lineHeight: 17 }}>The goal of the app: you reach each level by owning every piece of the one before it.</Text>
        </View>
        <View>
          {LEVELS.map((L, i) => {
            const reached = i <= lv.index;
            const here = i === lv.index;
            const last = i === LEVELS.length - 1;
            // The path zigzags: stops alternate left and right, joined by a line.
            const side = i % 2 === 0 ? 'flex-start' : 'flex-end';
            return (
              <View key={L.id} style={{ alignItems: side }}>
                <View style={{ width: here ? '96%' : '78%', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 27,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: reached ? t.a1 : t.surface,
                      borderWidth: here ? 3 : 0,
                      borderColor: t.a3,
                    }}>
                    <Text style={{ fontFamily: SERIF, fontSize: 20, color: reached ? t.a1ink : t.mute }}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontFamily: SERIF, fontSize: 19, color: reached ? t.ink : t.mute }}>{L.name}</Text>
                      {reached ? null : <Padlock colour={t.mute} size={12} />}
                    </View>
                    <Text style={{ fontSize: 12, color: t.mute, lineHeight: 16 }}>
                      {i === 0 ? `${have} of ${LEVEL_ONE.length} pieces owned. ` : ''}
                      {reached ? L.blurb : i === lv.index + 1 && lv.wardrobe ? `Locked. Own every ${LEVELS[i - 1].name === 'Foundation' ? 'Level One' : LEVELS[i - 1].name} piece to reach it.` : 'Locked. Its pieces come in a later version.'}
                    </Text>
                  </View>
                  {here ? (
                    <Pop bump="here" from={0.3}>
                      <View style={{ alignItems: 'center' }}>
                        <Flame size={MARK_SIZE} colour={t.a1} grow={live} />
                        <Text style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1, color: t.a1 }}>YOU</Text>
                      </View>
                    </Pop>
                  ) : null}
                </View>
                {here && lv.next && lv.wardrobe ? <NextLevel next={lv.next.name} have={lv.wardrobe.have} need={lv.wardrobe.need} levelName={L.name} /> : null}
                {!last ? <View style={{ alignSelf: 'center', width: 2, height: 34, backgroundColor: reached && i < lv.index ? t.a1 : t.line, marginVertical: 6 }} /> : null}
              </View>
            );
          })}
        </View>
        {/* Any finished lesson can be reopened to replay or re-read it (Daniel, Dec 19). Replays earn no Style IQ. */}
        {lessonStep > 0 ? (
          <View style={{ gap: 8 }}>
            <Label>Finished lessons</Label>
            <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18, marginTop: -2 }}>Tap one to play it again. Replays don’t add Style IQ or count toward your streak.</Text>
            {CURRICULUM.slice(0, lessonStep).map((l) => (
              <Tap
                key={l.day}
                onPress={() => go.push(`/session?lesson=${l.day}&replay=1`)}
                accessibilityLabel={`Replay lesson ${l.day}, ${l.title}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.surface, borderRadius: 3, paddingVertical: 10, paddingHorizontal: 12 }}>
                <Text style={{ fontFamily: SERIF, fontSize: 16, color: t.a1, width: 24 }}>{l.day}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, color: t.ink }}>{l.title}</Text>
                  <Text style={{ fontSize: 11, color: t.mute }}>{`${LEVEL_NAME[l.level]} · lesson ${l.n}`}</Text>
                </View>
                <Text style={{ fontSize: 13, color: t.a1, fontWeight: '700' }}>Replay ›</Text>
              </Tap>
            ))}
          </View>
        ) : null}
        {/* The points rules are for the few who want them, so they open in a pop-up (Daniel, Dec 19). */}
        <Tap onPress={() => setInfo(true)} accessibilityLabel="How Style IQ works" style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 }}>
          <InfoDot />
          <Text style={{ color: t.mute, fontSize: 13, fontWeight: '600' }}>How Style IQ works</Text>
        </Tap>
      </ScrollView>
      <IqInfo open={info} onClose={() => setInfo(false)} />
    </Screen>
  );
}

/** A small round "i", marking something that opens more detail. */
function InfoDot() {
  const t = useTheme();
  return (
    <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: t.mute, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: t.mute, fontSize: 10, fontWeight: '800', lineHeight: 12 }}>i</Text>
    </View>
  );
}

/** How Style IQ is earned, in a pop-up that closes with the × or a tap outside it. */
function IqInfo({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTheme();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} accessibilityLabel="Close" style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 }}>
        <Pressable onPress={() => {}} style={{ backgroundColor: t.bg, borderRadius: 6, padding: 20, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: SERIF, fontSize: 22, color: t.ink }}>How Style IQ works</Text>
            <Tap onPress={onClose} accessibilityLabel="Close" hitSlop={12}>
              <Text style={{ color: t.mute, fontSize: 24, marginTop: -4 }}>×</Text>
            </Tap>
          </View>
          <Text style={{ color: t.ink, fontSize: 14, lineHeight: 22 }}>
            {`A right practice answer: +${ANSWER_IQ.foundation} in Foundation, +${ANSWER_IQ.range} in Range, +${ANSWER_IQ.elevate} in Elevate, +${ANSWER_IQ.signature} in Signature`}
            {'\n'}A wrong answer takes the same away
            {'\n'}{`An outfit built from clothes you own: +${XP_FOR.outfit}`}
            {'\n'}{`Wearing an outfit: +${XP_FOR.wear}, once a day for each outfit`}
          </Text>
          <Text style={{ color: t.mute, fontSize: 12, lineHeight: 18 }}>
            The warm-up and finishing the session keep your streak going but add no Style IQ. Replays add nothing. Style IQ never drops for days away. Style IQ opens each level{'\u2019'}s lessons and earns your title. Your wardrobe level comes from owning the pieces.
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** What the next wardrobe level needs: every piece of this level's wardrobe, with its progress. */
function NextLevel({ next, have, need, levelName }: { next: string; have: number; need: number; levelName: string }) {
  const t = useTheme();
  const ok = have >= need;
  return (
    <View style={{ width: '90%', marginLeft: 66, marginTop: 8, backgroundColor: t.surface, borderRadius: 3, padding: 12, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Padlock colour={t.ink} size={13} />
        <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 1, color: t.ink }}>TO REACH {next.toUpperCase()}</Text>
      </View>
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 13, color: t.ink }}>{`${ok ? '\u2713 ' : ''}Own every ${levelName === 'Foundation' ? 'Level One' : levelName} piece`}</Text>
          <Text style={{ fontSize: 13, color: ok ? t.a1 : t.mute }}>{`${have} / ${need}`}</Text>
        </View>
        <GradientBar height={6} progress={need ? have / need : 1} track />
      </View>
    </View>
  );
}
