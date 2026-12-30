import { Alert, ScrollView, Switch, Text, View } from 'react-native';

import { TailorNote } from '@/components/TailorNote';
import { Card, GradientBar, Label, Screen } from '@/components/ui';
import { LEVEL_ONE } from '@/logic/catalog';
import { wardrobeLevel } from '@/logic/game';
import { foundationTotal, keptOwned, levelWardrobes, monthsToGoal } from '@/logic/logic';
import { colourName } from '@/logic/palette';
import { useStore } from '@/state/store';
import { SERIF, useTheme } from '@/state/theme';
import { go } from '@/components/Iris';
import { Tap } from '@/components/Tap';

export default function Profile() {
  const t = useTheme();
  const s = useStore();
  const have = LEVEL_ONE.filter((p) => s.owned[p.id]).length;
  const total = foundationTotal(s.topPrices, keptOwned(s.owned, s.fitCheck));
  const months = monthsToGoal(total, s.monthly, s.saved);
  const m = s.measurements;
  const edit = (text: string, onPress: () => void) => (
    <Text onPress={onPress} style={{ color: t.a1, fontSize: 13, fontWeight: '600' }}>
      {text}
    </Text>
  );
  const row = (title: string, action: React.ReactNode) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Label>{title}</Label>
      {action}
    </View>
  );
  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, gap: 16, paddingBottom: 40 }}>
        <View style={{ gap: 8 }}>
          <Label>Current level</Label>
          <Text style={{ fontFamily: SERIF, fontSize: 22, color: t.ink }}>Level one: Foundation</Text>
          <GradientBar height={10} progress={have / LEVEL_ONE.length} track />
          <Text style={{ color: t.mute, fontSize: 12 }}>
            {have} of {LEVEL_ONE.length} pieces owned
          </Text>
        </View>
        <Card edge={t.a2} style={{ gap: 8 }}>
          {row('Points and path', edit('See your path', () => go.push('/path')))}
          <Text style={{ color: t.ink, fontSize: 14 }}>
            {`Style IQ ${s.xp} · ${wardrobeLevel(levelWardrobes(keptOwned(s.owned, s.fitCheck))).level.name} wardrobe`}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: t.ink, fontSize: 14 }}>Sounds</Text>
            <Switch value={s.sounds} onValueChange={(v) => s.set({ sounds: v })} trackColor={{ true: t.a1, false: t.line }} />
          </View>
          <Tap onPress={() => go.push('/timing')} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: t.ink, fontSize: 14 }}>Session timing (test)</Text>
            <Text style={{ color: t.mute, fontSize: 14 }}>{s.sessionLog.length} ›</Text>
          </Tap>
        </Card>
        <Card edge={t.a2} style={{ gap: 10 }}>
          {row('Your palette', edit('Retake photo', () => go.push('/setup/photo')))}
          <Text style={{ fontFamily: SERIF, fontSize: 18, color: t.ink }}>{s.palette?.name ?? 'Not set yet'}</Text>
          {/* Each swatch is named in plain shop words, so he knows what to look for in a store. */}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {(s.palette?.colours ?? []).map((c) => (
              <View key={c} style={{ flex: 1, gap: 4 }}>
                <View style={{ height: 28, backgroundColor: c, borderRadius: 2, borderWidth: 1, borderColor: t.line }} />
                <Text numberOfLines={2} style={{ color: t.ink, fontSize: 11, lineHeight: 13, textAlign: 'center' }}>
                  {colourName(c)}
                </Text>
              </View>
            ))}
          </View>
          {/* The season's colours to avoid, in the same swatches, struck through so they read as "not these". */}
          {s.palette?.avoid?.length ? (
            <>
              <Text style={{ color: t.mute, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, marginTop: 4 }}>COLOURS TO AVOID</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {s.palette.avoid.map((c) => (
                  <View key={c} style={{ flex: 1, gap: 4, maxWidth: '19%' }}>
                    <View style={{ height: 28, backgroundColor: c, borderRadius: 2, borderWidth: 1, borderColor: t.line, overflow: 'hidden', opacity: 0.8, justifyContent: 'center' }}>
                      <View style={{ height: 2, backgroundColor: t.bg, opacity: 0.85, transform: [{ rotate: '-14deg' }, { scaleX: 1.3 }] }} />
                    </View>
                    <Text numberOfLines={2} style={{ color: t.mute, fontSize: 11, lineHeight: 13, textAlign: 'center' }}>
                      {colourName(c)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}
        </Card>
        <Card edge={t.a2} style={{ gap: 8 }}>
          {row(
            'Measurements',
            <View style={{ flexDirection: 'row', gap: 16 }}>
              {edit('Measure again', () => go.push('/setup/measure'))}
              {edit('Edit', () => go.push('/setup/enter'))}
            </View>,
          )}
          <Text style={{ color: t.ink, fontSize: 14, lineHeight: 22 }}>
            Chest {m.chest || '–'} · Waist {m.waist || '–'} · Hips {m.hips || '–'}
            {'\n'}Inseam {m.inseam || '–'} · Neck {m.neck || '–'} · Sleeve {m.sleeve || '–'} · Shoulders {m.shoulders || '–'}
            {s.heightIn ? `\nHeight ${Math.floor(s.heightIn / 12)} ft ${s.heightIn % 12}` : ''}
          </Text>
          <Text style={{ color: t.mute, fontSize: 11 }}>Inches</Text>
          {s.measuredFrom === 'photo' ? <TailorNote short /> : null}
        </Card>
        <Card edge={t.a2} style={{ gap: 8 }}>
          {row('Budget', edit('Edit', () => go.push('/setup/capsule')))}
          <Text style={{ color: t.ink, fontSize: 14, lineHeight: 22 }}>
            ${s.monthly} a month · ${s.saved} saved
            {'\n'}${total} left to finish level one{months != null ? ` · about ${months} month${months === 1 ? '' : 's'}` : ''}
          </Text>
        </Card>
        {/* Lessons only: back to lesson 1 with no Style IQ, keeping everything he set up (Daniel, Dec 19). */}
        <Text
          onPress={() =>
            Alert.alert('Reset your lesson progress?', 'You go back to lesson 1 with Style IQ 0 and no streak. Your palette, measurements, wardrobe, lists and outfits stay.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset progress', style: 'destructive', onPress: () => s.resetProgress() },
            ])
          }
          style={{ color: t.mute, fontSize: 12, textAlign: 'center', textDecorationLine: 'underline', paddingTop: 10 }}>
          Reset lesson progress
        </Text>
        <Text
          onPress={() =>
            Alert.alert('Start the test over?', 'This clears your palette, measurements, budget, lists and outfits on this phone.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Start over',
                style: 'destructive',
                onPress: () => {
                  s.reset();
                  go.replace('/');
                },
              },
            ])
          }
          style={{ color: t.mute, fontSize: 12, textAlign: 'center', textDecorationLine: 'underline', paddingTop: 10 }}>
          Start the test over
        </Text>
      </ScrollView>
    </Screen>
  );
}
